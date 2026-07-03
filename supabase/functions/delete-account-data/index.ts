/**
 * delete-account-data — RGPD Art. 17 (droit à l'oubli) + conformité fiscale Portugal
 *
 * Suppression atomique du compte utilisateur :
 *   1. Authentification stricte (JWT → user.id) — aucun param accepté
 *   2. Purge des fichiers Storage liés à l'utilisateur
 *   3. **Anonymisation des `credit_transactions`** AVANT auth.admin.deleteUser
 *      (Português Código IRC : conservation comptable obligatoire 10 ans).
 *      → user_id = NULL + metadata.anonymized_at + metadata.anonymization_reason
 *      → couvert par RGPD Art. 17.3.b (exception obligation légale)
 *   4. Suppression du compte auth.users → cascade DB pour les autres tables
 *      (profiles, history, user_identity_profile, user_feedback, etc.)
 *
 * Garantie : effective immédiate (< 30j Art. 12.3 RGPD).
 *
 * Sécurité :
 *   - Le user.id est extrait du JWT via supabase.auth.getUser(token).
 *     Aucun user_id n'est lu depuis le body — pas de privilege escalation possible.
 *   - Service role uniquement pour les opérations admin (Storage list/delete + auth.admin.deleteUser).
 *
 * Migration DB associée :
 *   supabase/migrations/20260426_pt_compliance_anonymize_transactions.sql
 *   - DROP NOT NULL sur credit_transactions.user_id
 *   - FK ON DELETE SET NULL (au lieu de CASCADE)
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

// Buckets Storage legacy à listing plat {userId}/*.
// B2A (2026-07-03): "character-photos" retiré de cette liste — ses paths réels sont
// imbriqués sur 3 niveaux ({userId}/{characterId}/style/{file}) : le listing plat
// renvoyait des dossiers et remove() sur des préfixes-dossiers était un no-op.
// Il est désormais traité par la passe récursive dédiée ci-dessous.
const USER_DATA_BUCKETS = ["photos", "originals", "enhanced", "avatars", "moderation"];

// B2A: buckets réellement écrits par le pipeline (absents de la purge avant 2026-07-03)
const GENERATED_BUCKET = "generated-images";   // {userId}/original-* + {historyId}/variant-*
const LEGACY_IMAGES_BUCKET = "images";          // enhanced/identity_pass_{historyId}_* + bio_pass_*
const CHARACTER_BUCKET = "character-photos";    // {userId}/{characterId}/style/{file} (3 niveaux)
const REMOVE_BATCH_SIZE = 100;
const LIST_PAGE_SIZE = 1000;
const MAX_LIST_PAGES = 20;

interface DeletionReport {
  user_id: string;
  storage_files_removed: number;
  storage_buckets_inspected: number;
  generated_originals_removed: number;
  generated_variants_removed: number;
  legacy_enhanced_removed: number;
  character_photos_removed: number;
  credit_transactions_anonymized: number;
  auth_user_deleted: boolean;
  errors: string[];
  // B2A hardening: échecs non bloquants (buckets legacy fantômes, cleanup optionnel)
  warnings: string[];
}

// deno-lint-ignore no-explicit-any
type SupabaseAdmin = any;

/** Liste paginée d'un préfixe — ne retourne que les FICHIERS (id non-null), jamais les dossiers. */
async function listFilesPaged(
  supabase: SupabaseAdmin,
  bucket: string,
  prefix: string,
  errors: string[],
): Promise<string[]> {
  const names: string[] = [];
  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, {
      limit: LIST_PAGE_SIZE,
      offset: page * LIST_PAGE_SIZE,
    });
    if (error) {
      if (!/(not found|does not exist|404)/i.test(error.message ?? "")) {
        errors.push(`list:${bucket}/${prefix}:${error.message}`);
      }
      return names;
    }
    if (!data || data.length === 0) break;
    for (const entry of data) {
      if (entry.id !== null && entry.name) names.push(entry.name);
    }
    if (data.length < LIST_PAGE_SIZE) break;
  }
  return names;
}

/** Liste paginée retournant fichiers ET dossiers séparés (pour parcours récursif). */
async function listEntriesPaged(
  supabase: SupabaseAdmin,
  bucket: string,
  prefix: string,
  errors: string[],
): Promise<{ files: string[]; folders: string[] }> {
  const files: string[] = [];
  const folders: string[] = [];
  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, {
      limit: LIST_PAGE_SIZE,
      offset: page * LIST_PAGE_SIZE,
    });
    if (error) {
      if (!/(not found|does not exist|404)/i.test(error.message ?? "")) {
        errors.push(`list:${bucket}/${prefix}:${error.message}`);
      }
      return { files, folders };
    }
    if (!data || data.length === 0) break;
    for (const entry of data) {
      if (!entry.name) continue;
      if (entry.id !== null) files.push(entry.name);
      else folders.push(entry.name);
    }
    if (data.length < LIST_PAGE_SIZE) break;
  }
  return { files, folders };
}

/** Suppression par batches de 100 paths max (limite API storage.remove). */
async function removeBatched(
  supabase: SupabaseAdmin,
  bucket: string,
  paths: string[],
  errors: string[],
): Promise<number> {
  let removed = 0;
  for (let i = 0; i < paths.length; i += REMOVE_BATCH_SIZE) {
    const batch = paths.slice(i, i + REMOVE_BATCH_SIZE);
    const { error } = await supabase.storage.from(bucket).remove(batch);
    if (error) {
      errors.push(`remove:${bucket}:${error.message}`);
    } else {
      removed += batch.length;
    }
  }
  return removed;
}

/** Collecte récursive des paths FICHIERS sous un préfixe (profondeur bornée). */
async function collectFilesRecursive(
  supabase: SupabaseAdmin,
  bucket: string,
  prefix: string,
  errors: string[],
  depth = 0,
): Promise<string[]> {
  if (depth > 4) return [];
  const { files, folders } = await listEntriesPaged(supabase, bucket, prefix, errors);
  const paths = files.map((n) => `${prefix}/${n}`);
  for (const folder of folders) {
    paths.push(...await collectFilesRecursive(supabase, bucket, `${prefix}/${folder}`, errors, depth + 1));
  }
  return paths;
}

function serializeError(error: unknown): Record<string, unknown> | null {
  if (!error) return null;
  if (error instanceof Error) {
    return Object.fromEntries(
      Object.getOwnPropertyNames(error).map((k) => [k, (error as Record<string, unknown>)[k]])
    );
  }
  if (typeof error === "object") {
    return Object.fromEntries(
      Object.getOwnPropertyNames(error).map((k) => [k, (error as Record<string, unknown>)[k]])
    );
  }
  return { value: String(error) };
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST" && req.method !== "DELETE") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  if (req.method === "POST" && !validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid Authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("[delete-account-data] Missing Supabase env vars");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      console.error("[delete-account-data] Authentication failed:", userError?.message);
      return new Response(
        JSON.stringify({ error: "Authentication failed" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const userId = user.id;
    console.log(`[delete-account-data] Starting RGPD deletion for user=${userId}`);

    const report: DeletionReport = {
      user_id: userId,
      storage_files_removed: 0,
      storage_buckets_inspected: 0,
      generated_originals_removed: 0,
      generated_variants_removed: 0,
      legacy_enhanced_removed: 0,
      character_photos_removed: 0,
      credit_transactions_anonymized: 0,
      auth_user_deleted: false,
      errors: [],
      warnings: [],
    };

    for (const bucket of USER_DATA_BUCKETS) {
      try {
        const { data: files, error: listError } = await supabase
          .storage
          .from(bucket)
          .list(userId, { limit: 1000 });

        if (listError) {
          if (!/(not found|does not exist|404)/i.test(listError.message ?? "")) {
            // Buckets legacy jamais écrits par le pipeline actuel → non bloquant
            report.warnings.push(`list:${bucket}:${listError.message}`);
          }
          continue;
        }

        report.storage_buckets_inspected += 1;

        if (!files || files.length === 0) continue;

        const paths = files.map((f) => `${userId}/${f.name}`);
        const { error: removeError } = await supabase.storage.from(bucket).remove(paths);

        if (removeError) {
          report.warnings.push(`remove:${bucket}:${removeError.message}`);
          continue;
        }

        report.storage_files_removed += paths.length;
        console.log(`[delete-account-data] Removed ${paths.length} files from bucket=${bucket}`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        report.errors.push(`bucket:${bucket}:${msg}`);
      }
    }

    // ─── Étape 2b — B2A (2026-07-03): buckets RÉELLEMENT écrits par le pipeline ───
    // Exécuté AVANT auth.admin.deleteUser : les rows history sont encore lisibles,
    // ce qui permet de résoudre userId → historyIds → objets Storage.
    // FAIL-CLOSED (hardening): tout échec sur le cleanup REQUIS (originaux, variants,
    // character-photos, fetch history) bloque la suppression du compte — supprimer
    // l'auth user détruirait le mapping d'ownership et rendrait les images orphelines
    // impossibles à nettoyer. Le legacy 'images/enhanced' est OPTIONNEL (warnings).
    const requiredErrors: string[] = [];
    try {
      // 2b.1 — historyIds du user (nécessaires pour les variants et le legacy 'images')
      const { data: historyRows, error: historyError } = await supabase
        .from("history")
        .select("id")
        .eq("user_id", userId)
        .limit(10000);
      if (historyError) {
        requiredErrors.push(`history_fetch:${historyError.message}`);
      }
      const historyIds: string[] = (historyRows ?? []).map((r: { id: string }) => r.id);

      // 2b.2 — generated-images : originaux — filtre STRICT original-* uniquement,
      // pour ne jamais toucher d'éventuelles futures conventions sous {userId}/.
      const userLevelFiles = await listFilesPaged(supabase, GENERATED_BUCKET, userId, requiredErrors);
      const originalPaths = userLevelFiles
        .filter((n) => n.startsWith("original-"))
        .map((n) => `${userId}/${n}`);
      report.generated_originals_removed = await removeBatched(
        supabase, GENERATED_BUCKET, originalPaths, requiredErrors,
      );

      // 2b.3 — generated-images : variants {historyId}/* (REQUIS)
      for (const hid of historyIds) {
        const variantFiles = await listFilesPaged(supabase, GENERATED_BUCKET, hid, requiredErrors);
        if (variantFiles.length === 0) continue;
        report.generated_variants_removed += await removeBatched(
          supabase, GENERATED_BUCKET, variantFiles.map((n) => `${hid}/${n}`), requiredErrors,
        );
      }

      // 2b.4 — legacy 'images' (OPTIONNEL — warnings) : matching STRICT sur les
      // conventions connues identity_pass_{hid}_* / bio_pass_{hid}_* (pas d'includes large).
      if (historyIds.length > 0) {
        const enhancedFiles = await listFilesPaged(supabase, LEGACY_IMAGES_BUCKET, "enhanced", report.warnings);
        const ownedEnhanced = enhancedFiles.filter((name) =>
          historyIds.some((hid) =>
            name.startsWith(`identity_pass_${hid}_`) || name.startsWith(`bio_pass_${hid}_`)
          )
        );
        report.legacy_enhanced_removed = await removeBatched(
          supabase, LEGACY_IMAGES_BUCKET, ownedEnhanced.map((n) => `enhanced/${n}`), report.warnings,
        );
      }

      // 2b.5 — character-photos : parcours RÉCURSIF (REQUIS — biométrie Art. 9).
      // L'ancien listing plat renvoyait des dossiers → remove() était un no-op.
      const characterFilePaths = await collectFilesRecursive(
        supabase, CHARACTER_BUCKET, userId, requiredErrors,
      );
      report.character_photos_removed = await removeBatched(
        supabase, CHARACTER_BUCKET, characterFilePaths, requiredErrors,
      );

      report.storage_files_removed +=
        report.generated_originals_removed +
        report.generated_variants_removed +
        report.legacy_enhanced_removed +
        report.character_photos_removed;

      console.log(
        `[delete-account-data] B2A cleanup: originals=${report.generated_originals_removed} ` +
        `variants=${report.generated_variants_removed} (histories=${historyIds.length}) ` +
        `legacy_enhanced=${report.legacy_enhanced_removed} character_photos=${report.character_photos_removed} ` +
        `required_errors=${requiredErrors.length} warnings=${report.warnings.length}`,
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      requiredErrors.push(`b2a_cleanup:${msg}`);
    }

    // FAIL-CLOSED: on ne supprime PAS le compte si le cleanup requis a échoué —
    // le user et ses rows restent en place, la suppression peut être retentée.
    if (requiredErrors.length > 0) {
      report.errors.push(...requiredErrors);
      console.error(`[delete-account-data] STORAGE_CLEANUP_FAILED — account preserved for retry`, report.errors);
      return new Response(
        JSON.stringify({ success: false, error: "STORAGE_CLEANUP_FAILED", report }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ─── Étape 3 — Anonymisation des transactions financières (Portugal Código IRC 10 ans) ───
    // Doit s'exécuter AVANT auth.admin.deleteUser pour préserver le contexte d'anonymisation
    // dans l'audit trail metadata. Avec ON DELETE SET NULL (migration 20260426), le user_id
    // sera mis à NULL automatiquement par la cascade. On annote ici metadata pour traçabilité
    // comptable (contrôle Autoridade Tributária e Aduaneira possible jusqu'à 10 ans).
    try {
      const anonymizationTimestamp = new Date().toISOString();

      const { count: txCount, error: countError } = await supabase
        .from("credit_transactions")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId);

      if (countError) {
        console.error("[delete-account-data] Count credit_transactions failed:", countError.message);
        report.errors.push(`count_tx:${countError.message}`);
      } else if (txCount && txCount > 0) {
        const { error: anonError } = await supabase
          .from("credit_transactions")
          .update({
            metadata: {
              anonymized_at: anonymizationTimestamp,
              anonymization_reason: "user_account_deleted",
              pt_compliance: "Codigo_IRC_10y_retention",
            },
          })
          .eq("user_id", userId);

        if (anonError) {
          report.errors.push(`anonymize_metadata:${anonError.message}`);
        } else {
          report.credit_transactions_anonymized = txCount;
          console.log(`[delete-account-data] Anonymized ${txCount} credit_transactions metadata`);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      report.errors.push(`anonymize_tx:${msg}`);
    }

    // ─── Étape 4 — Suppression du compte auth.users ───
    // Avec ON DELETE SET NULL sur credit_transactions.user_id, les enregistrements
    // financiers survivent à cette suppression (conservation 10 ans Codigo IRC PT).
    const { error: deleteUserError } = await supabase.auth.admin.deleteUser(userId);

    if (deleteUserError) {
      const serializedError = serializeError(deleteUserError);
      const message =
        typeof deleteUserError.message === "string"
          ? deleteUserError.message
          : JSON.stringify(serializedError);
      const status = (deleteUserError as { status?: number }).status;
      const code = (deleteUserError as { code?: string }).code;
      const isAlreadyDeleted = status === 404 || /not found|user not found/i.test(message ?? "");

      if (isAlreadyDeleted) {
        console.warn("[delete-account-data] auth user already deleted; treating as idempotent success", {
          userId,
          error: serializedError,
        });
        report.auth_user_deleted = true;
      } else {
        console.error("[delete-account-data] auth.admin.deleteUser failed", {
          userId,
          status,
          code,
          message,
          error: serializedError,
        });
        report.errors.push(`auth_delete:${message}`);
        return new Response(
          JSON.stringify({ success: false, error: "AUTH_DELETE_FAILED", report }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    } else {
      report.auth_user_deleted = true;
    }
    console.log(`[delete-account-data] RGPD deletion complete for user=${userId}`, report);

    return new Response(
      JSON.stringify({ success: true, report }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[delete-account-data] Unexpected error", { error: serializeError(error) });
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Deletion failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

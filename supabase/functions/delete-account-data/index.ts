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

// Buckets Storage potentiellement contenant des photos utilisateur.
// Ajouter ici tout nouveau bucket lié à la PII utilisateur.
// C5 LOT 4 (2026-04-27): "character-photos" added — biometric reference photos
// for Character Lock B.2 hybrid (RGPD Art. 9 / Lei 58/2019 Art. 9 PT).
const USER_DATA_BUCKETS = ["photos", "originals", "enhanced", "avatars", "moderation", "character-photos"];

interface DeletionReport {
  user_id: string;
  storage_files_removed: number;
  storage_buckets_inspected: number;
  credit_transactions_anonymized: number;
  auth_user_deleted: boolean;
  errors: string[];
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
      credit_transactions_anonymized: 0,
      auth_user_deleted: false,
      errors: [],
    };

    for (const bucket of USER_DATA_BUCKETS) {
      try {
        const { data: files, error: listError } = await supabase
          .storage
          .from(bucket)
          .list(userId, { limit: 1000 });

        if (listError) {
          if (!/(not found|does not exist|404)/i.test(listError.message ?? "")) {
            report.errors.push(`list:${bucket}:${listError.message}`);
          }
          continue;
        }

        report.storage_buckets_inspected += 1;

        if (!files || files.length === 0) continue;

        const paths = files.map((f) => `${userId}/${f.name}`);
        const { error: removeError } = await supabase.storage.from(bucket).remove(paths);

        if (removeError) {
          report.errors.push(`remove:${bucket}:${removeError.message}`);
          continue;
        }

        report.storage_files_removed += paths.length;
        console.log(`[delete-account-data] Removed ${paths.length} files from bucket=${bucket}`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        report.errors.push(`bucket:${bucket}:${msg}`);
      }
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

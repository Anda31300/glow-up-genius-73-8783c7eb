/**
 * delete-history-entry — B2A RGPD: suppression réelle d'un historique (DB + Storage)
 *
 * Avant B2A, la suppression d'historique côté frontend ne supprimait que les rows
 * `history` — les fichiers Storage (original {userId}/original-*, variants
 * {historyId}/variant-*, sorties Identity/Bio Pass images/enhanced/*_{historyId}_*)
 * devenaient des orphelins définitifs : la policy RLS DELETE de generated-images
 * (20260618005) exige un row history existant, donc après le DELETE DB le client
 * ne peut plus jamais supprimer les objets.
 *
 * Ordre impératif : Storage D'ABORD, row DB EN DERNIER — le mapping d'ownership
 * (historyId → user_id) disparaît avec le row.
 *
 * Sécurité :
 *   - user.id extrait du JWT (supabase.auth.getUser) — jamais du body.
 *   - Aucun path Storage accepté du client : tous les paths sont dérivés
 *     server-side de rows history possédés ou du préfixe {userId}/.
 *   - L'original n'est supprimé que s'il est bien un objet
 *     generated-images/{userId}/original-* ET qu'aucun autre row history du même
 *     user ne référence la même image_url.
 *
 * Body accepté : { historyId: string } OU { deleteAll: true }
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

const GENERATED_BUCKET = "generated-images";
const LEGACY_IMAGES_BUCKET = "images";
const REMOVE_BATCH_SIZE = 100;
const LIST_PAGE_SIZE = 1000;
const MAX_LIST_PAGES = 20;

interface DeletionCounts {
  variants: number;
  originals: number;
  enhanced_legacy: number;
  score_snapshots: number;
  history_rows: number;
}

// deno-lint-ignore no-explicit-any
type SupabaseAdmin = any;

async function listAllPaged(
  supabase: SupabaseAdmin,
  bucket: string,
  prefix: string,
): Promise<{ names: string[]; warnings: string[] }> {
  const names: string[] = [];
  const warnings: string[] = [];
  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, {
      limit: LIST_PAGE_SIZE,
      offset: page * LIST_PAGE_SIZE,
    });
    if (error) {
      if (!/(not found|does not exist|404)/i.test(error.message ?? "")) {
        warnings.push(`list:${bucket}/${prefix}:${error.message}`);
      }
      break;
    }
    if (!data || data.length === 0) break;
    // Storage list renvoie fichiers ET "dossiers" (id null) — ne garder que les fichiers.
    for (const entry of data) {
      if (entry.id !== null && entry.name) names.push(entry.name);
    }
    if (data.length < LIST_PAGE_SIZE) break;
  }
  return { names, warnings };
}

async function removeBatched(
  supabase: SupabaseAdmin,
  bucket: string,
  paths: string[],
  warnings: string[],
): Promise<number> {
  let removed = 0;
  for (let i = 0; i < paths.length; i += REMOVE_BATCH_SIZE) {
    const batch = paths.slice(i, i + REMOVE_BATCH_SIZE);
    const { error } = await supabase.storage.from(bucket).remove(batch);
    if (error) {
      warnings.push(`remove:${bucket}:${error.message}`);
    } else {
      removed += batch.length;
    }
  }
  return removed;
}

/** Parse le path objet d'une URL publique generated-images — n'accepte que {userId}/original-*. */
function parseOwnedOriginalPath(imageUrl: string | null, userId: string): string | null {
  if (!imageUrl) return null;
  const marker = `/storage/v1/object/public/${GENERATED_BUCKET}/`;
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return null;
  const objectPath = decodeURIComponent(imageUrl.slice(idx + marker.length).split("?")[0]);
  const pattern = new RegExp(`^${userId}/original-[A-Za-z0-9._-]+$`);
  return pattern.test(objectPath) ? objectPath : null;
}

/** Supprime les variants generated-images/{historyId}/* — paths dérivés server-side. */
async function deleteVariantsForHistory(
  supabase: SupabaseAdmin,
  historyId: string,
  warnings: string[],
): Promise<number> {
  const { names, warnings: w } = await listAllPaged(supabase, GENERATED_BUCKET, historyId);
  warnings.push(...w);
  if (names.length === 0) return 0;
  return await removeBatched(supabase, GENERATED_BUCKET, names.map((n) => `${historyId}/${n}`), warnings);
}

/**
 * Supprime les fichiers legacy images/enhanced/ liés aux historyIds possédés.
 * Matching STRICT sur les conventions de nom connues (identity_pass_{hid}_*,
 * bio_pass_{hid}_*) — jamais de includes() large, pour exclure toute collision
 * de sous-chaîne avec un fichier non lié.
 */
async function deleteLegacyEnhancedForHistories(
  supabase: SupabaseAdmin,
  historyIds: string[],
  warnings: string[],
): Promise<number> {
  if (historyIds.length === 0) return 0;
  const { names, warnings: w } = await listAllPaged(supabase, LEGACY_IMAGES_BUCKET, "enhanced");
  warnings.push(...w);
  const matches = names.filter((name) =>
    historyIds.some((hid) =>
      name.startsWith(`identity_pass_${hid}_`) || name.startsWith(`bio_pass_${hid}_`)
    )
  );
  if (matches.length === 0) return 0;
  return await removeBatched(supabase, LEGACY_IMAGES_BUCKET, matches.map((n) => `enhanced/${n}`), warnings);
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
  if (!validateContentType(req)) {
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
      console.error("[delete-history-entry] Missing Supabase env vars");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Authentication failed" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const userId = user.id;

    let body: { historyId?: unknown; deleteAll?: unknown } = {};
    try {
      body = await req.json();
    } catch {
      // body vide toléré uniquement si deleteAll explicite manquant → 400 plus bas
    }
    const historyId = typeof body.historyId === "string" ? body.historyId : null;
    const deleteAll = body.deleteAll === true;
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!deleteAll && (!historyId || !UUID_RE.test(historyId))) {
      return new Response(
        JSON.stringify({ error: "Provide a valid historyId or deleteAll:true" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // FAIL-CLOSED (B2A hardening): les échecs sur le cleanup REQUIS (generated-images
    // — variants + original) bloquent la suppression DB : sans le row history, le
    // mapping historyId → owner disparaît et l'orphelin devient impossible à nettoyer.
    // Le legacy bucket 'images' et les snapshots sont OPTIONNELS (warnings non bloquants).
    const requiredIssues: string[] = [];
    const warnings: string[] = [];
    const counts: DeletionCounts = {
      variants: 0,
      originals: 0,
      enhanced_legacy: 0,
      score_snapshots: 0,
      history_rows: 0,
    };

    if (deleteAll) {
      // ─── Mode "tout l'historique" ───────────────────────────────────────────
      const { data: rows, error: rowsError } = await supabase
        .from("history")
        .select("id")
        .eq("user_id", userId)
        .limit(10000);
      if (rowsError) {
        return new Response(
          JSON.stringify({ error: `history_fetch:${rowsError.message}` }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const historyIds: string[] = (rows ?? []).map((r: { id: string }) => r.id);

      // 1. Variants {historyId}/* — Storage AVANT DB (REQUIS)
      for (const hid of historyIds) {
        counts.variants += await deleteVariantsForHistory(supabase, hid, requiredIssues);
      }

      // 2. Tous les originaux {userId}/original-* (REQUIS — filtre strict original-*)
      const { names: originalNames, warnings: w1 } = await listAllPaged(supabase, GENERATED_BUCKET, userId);
      requiredIssues.push(...w1);
      const originalPaths = originalNames
        .filter((n) => n.startsWith("original-"))
        .map((n) => `${userId}/${n}`);
      counts.originals += await removeBatched(supabase, GENERATED_BUCKET, originalPaths, requiredIssues);

      // 3. Legacy images/enhanced (OPTIONNEL — non bloquant)
      counts.enhanced_legacy += await deleteLegacyEnhancedForHistories(supabase, historyIds, warnings);

      // FAIL-CLOSED: tout échec requis → on préserve rows ET snapshots pour retry.
      if (requiredIssues.length > 0) {
        return new Response(
          JSON.stringify({
            success: false,
            storageComplete: false,
            error: "STORAGE_CLEANUP_FAILED",
            counts,
            warnings: [...requiredIssues, ...warnings],
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // 4. Score snapshots du user (HMAC only, liés au contenu supprimé)
      const { error: snapError, count: snapCount } = await supabase
        .from("image_score_snapshots")
        .delete({ count: "exact" })
        .eq("user_id", userId);
      if (snapError) warnings.push(`snapshots:${snapError.message}`);
      else counts.score_snapshots = snapCount ?? 0;

      // 5. Rows history EN DERNIER
      const { error: delError, count: delCount } = await supabase
        .from("history")
        .delete({ count: "exact" })
        .eq("user_id", userId);
      if (delError) {
        return new Response(
          JSON.stringify({ success: false, error: `history_delete:${delError.message}`, counts, warnings }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      counts.history_rows = delCount ?? historyIds.length;
    } else {
      // ─── Mode item unique ───────────────────────────────────────────────────
      // 1. Ownership check + lecture du row AVANT suppression
      const { data: row, error: rowError } = await supabase
        .from("history")
        .select("id, image_url")
        .eq("id", historyId)
        .eq("user_id", userId)
        .maybeSingle();
      if (rowError) {
        return new Response(
          JSON.stringify({ error: `history_fetch:${rowError.message}` }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (!row) {
        return new Response(
          JSON.stringify({ error: "History entry not found or not owned" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // 2. Variants {historyId}/* (REQUIS)
      counts.variants += await deleteVariantsForHistory(supabase, row.id, requiredIssues);

      // 3. Original (REQUIS quand supprimable) — 4 conditions cumulatives:
      //    (a) image_url pointe vers generated-images, (b) path strict {userId}/original-*,
      //    (c) préfixe = user authentifié (garanti par la regex construite sur userId),
      //    (d) aucun autre row history du user ne référence la même image_url.
      const originalPath = parseOwnedOriginalPath(row.image_url as string | null, userId);
      if (originalPath) {
        const { count: sharedCount, error: sharedError } = await supabase
          .from("history")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("image_url", row.image_url)
          .neq("id", row.id);
        if (sharedError) {
          // Impossible de prouver la non-référence → on NE supprime PAS l'original
          // (préservation prudente), mais ce n'est pas bloquant pour le reste.
          warnings.push(`original_share_check:${sharedError.message} — original preserved`);
        } else if ((sharedCount ?? 0) === 0) {
          counts.originals += await removeBatched(supabase, GENERATED_BUCKET, [originalPath], requiredIssues);
        }
      }

      // 4. Legacy images/enhanced pour ce historyId (OPTIONNEL — non bloquant)
      counts.enhanced_legacy += await deleteLegacyEnhancedForHistories(supabase, [row.id], warnings);

      // FAIL-CLOSED: échec requis → row DB préservé pour retry.
      if (requiredIssues.length > 0) {
        return new Response(
          JSON.stringify({
            success: false,
            storageComplete: false,
            error: "STORAGE_CLEANUP_FAILED",
            counts,
            warnings: [...requiredIssues, ...warnings],
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // 5. Score snapshots liés à ce row
      const { error: snapError, count: snapCount } = await supabase
        .from("image_score_snapshots")
        .delete({ count: "exact" })
        .eq("user_id", userId)
        .eq("history_id", row.id);
      if (snapError) warnings.push(`snapshots:${snapError.message}`);
      else counts.score_snapshots = snapCount ?? 0;

      // 6. Row DB EN DERNIER
      const { error: delError } = await supabase
        .from("history")
        .delete()
        .eq("id", row.id)
        .eq("user_id", userId);
      if (delError) {
        return new Response(
          JSON.stringify({ success: false, error: `history_delete:${delError.message}`, counts, warnings }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      counts.history_rows = 1;
    }

    const storageComplete = warnings.length === 0;
    console.log(
      `[delete-history-entry] user=${userId} mode=${deleteAll ? "all" : "single"} ` +
      `variants=${counts.variants} originals=${counts.originals} enhanced=${counts.enhanced_legacy} ` +
      `snapshots=${counts.score_snapshots} rows=${counts.history_rows} warnings=${warnings.length}`,
    );

    return new Response(
      JSON.stringify({ success: true, storageComplete, counts, warnings }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[delete-history-entry] Unexpected error:", error instanceof Error ? error.message : error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Deletion failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

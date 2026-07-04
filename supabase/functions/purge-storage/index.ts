/**
 * purge-storage — B2B2 (2026-07-04) : PRÉVISUALISATION DRY-RUN UNIQUEMENT.
 *
 * Cette fonction NE SUPPRIME RIEN. Elle liste les objets Storage candidats à
 * une purge future (expirés / orphelins) via la RPC read-only
 * public.purge_storage_candidates, et retourne un rapport JSON détaillé.
 *
 * Familles supportées :
 *   - 'originals'       : generated-images/{userId}/original-* > expiredDays
 *                         ET non référencés par un row history vivant
 *                         (image_url, chosen_improved_url, improved_images,
 *                         all_generated_images — les 4 colonnes vérifiées).
 *   - 'orphan-prefixes' : préfixes ∉ history.id ∉ profiles.id ∉ auth.users.id,
 *                         plus vieux que orphanGraceDays.
 *
 * MODE DESTRUCTIF : DÉSACTIVÉ EN B2B2. Tout appel avec dryRun:false est rejeté
 * avec 501 DESTRUCTIVE_MODE_DISABLED_IN_B2B2 — la protection ne repose PAS sur
 * l'absence de CRON_SECRET. Aucun storage.remove(), aucun DELETE, aucune
 * écriture data_purge_audit dans cette version. La suppression réelle (B2B3)
 * exigera : dryRun:false + famille explicite ≠ all + service-role Bearer +
 * x-cron-secret + limites conservatrices + audit — après validation des dry-runs.
 *
 * Auth : Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY> (comparaison exacte).
 * Invocation manuelle uniquement — aucun cron.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

const ALLOWED_FAMILIES = ["originals", "orphan-prefixes"] as const;
type Family = typeof ALLOWED_FAMILIES[number];

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 500;
const DEFAULT_EXPIRED_DAYS = 90;
const MIN_EXPIRED_DAYS = 30;
const DEFAULT_GRACE_DAYS = 30;
const MIN_GRACE_DAYS = 7;
const DEFAULT_SAMPLE_LIMIT = 20;

interface CandidateRow {
  out_object_name: string;
  out_prefix: string;
  out_classification: "expired" | "orphaned" | "skipped";
  out_created_at: string;
  out_reason: string;
}

function jsonResponse(corsHeaders: Record<string, string>, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse(corsHeaders, 405, { ok: false, error: "Method not allowed" });
  }
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(corsHeaders, 500, { ok: false, error: "Server configuration error" });
  }

  // ── Auth : service-role Bearer EXACT — jamais un JWT utilisateur ────────────
  const authHeader = req.headers.get("authorization") ?? "";
  if (authHeader !== `Bearer ${serviceRoleKey}`) {
    return jsonResponse(corsHeaders, 401, { ok: false, error: "Service-role authorization required" });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    // corps vide toléré → tous les défauts s'appliquent (dry-run)
  }

  // ── B2B2 HARD GATE : le mode destructif n'existe pas dans cette version ────
  // Rejet EXPLICITE (et non dépendance à un secret absent) — exigence B2B2.
  if (body.dryRun === false) {
    return jsonResponse(corsHeaders, 501, {
      ok: false,
      code: "DESTRUCTIVE_MODE_DISABLED_IN_B2B2",
      error: "Destructive purge is not implemented in B2B2. This function is dry-run only.",
    });
  }

  const targetFamily = body.targetFamily as Family | undefined;
  if (!targetFamily || !ALLOWED_FAMILIES.includes(targetFamily)) {
    return jsonResponse(corsHeaders, 400, {
      ok: false,
      error: `targetFamily is required and must be one of: ${ALLOWED_FAMILIES.join(", ")}`,
    });
  }

  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(body.limit) || DEFAULT_LIMIT));
  const expiredDays = Math.max(MIN_EXPIRED_DAYS, Number(body.expiredDays) || DEFAULT_EXPIRED_DAYS);
  const orphanGraceDays = Math.max(MIN_GRACE_DAYS, Number(body.orphanGraceDays) || DEFAULT_GRACE_DAYS);
  const includeSamples = body.includeSamples !== false;
  const sampleLimit = Math.min(100, Math.max(1, Number(body.sampleLimit) || DEFAULT_SAMPLE_LIMIT));
  const offset = Math.max(0, Number(body.offset) || 0);

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { data, error } = await supabase.rpc("purge_storage_candidates", {
      p_family: targetFamily,
      p_expired_days: expiredDays,
      p_grace_days: orphanGraceDays,
      p_limit: limit,
      p_offset: offset,
    });

    // FAIL-CLOSED : toute incertitude → zéro candidat, ok:false.
    if (error) {
      console.error(`[purge-storage] RPC error (fail-closed):`, error.message);
      return jsonResponse(corsHeaders, 500, {
        ok: false,
        dryRun: true,
        targetFamily,
        error: `candidate_query_failed: ${error.message}`,
        candidates: { expired: [], orphaned: [], skipped: [] },
        counts: { scanned: 0, expired: 0, orphaned: 0, skipped: 0, wouldDelete: 0, deleted: 0 },
      });
    }

    const rows = (data ?? []) as CandidateRow[];
    const expired = rows.filter((r) => r.out_classification === "expired");
    const orphaned = rows.filter((r) => r.out_classification === "orphaned");
    const skipped = rows.filter((r) => r.out_classification === "skipped");
    const warnings: string[] = [];
    if (skipped.length > 0) {
      warnings.push(`${skipped.length} object(s) skipped (referenced by live history or unknown filename pattern) — never deletable without review`);
    }
    if (rows.length === limit) {
      warnings.push(`result truncated at limit=${limit} — use offset/nextCursor to continue`);
    }

    const toEntry = (r: CandidateRow) => ({ name: r.out_object_name, prefix: r.out_prefix, createdAt: r.out_created_at, reason: r.out_reason });
    const samples = includeSamples
      ? [...expired, ...orphaned].slice(0, sampleLimit).map(toEntry)
      : [];

    console.log(
      `[purge-storage] DRY-RUN family=${targetFamily} scanned=${rows.length} expired=${expired.length} ` +
      `orphaned=${orphaned.length} skipped=${skipped.length} deleted=0 (nothing deleted — B2B2 dry-run only)`,
    );

    return jsonResponse(corsHeaders, 200, {
      ok: true,
      dryRun: true,
      targetFamily,
      limit,
      params: { expiredDays, orphanGraceDays, offset },
      candidates: {
        expired: expired.slice(0, sampleLimit).map(toEntry),
        orphaned: orphaned.slice(0, sampleLimit).map(toEntry),
        skipped: skipped.slice(0, sampleLimit).map(toEntry),
      },
      counts: {
        scanned: rows.length,
        expired: expired.length,
        orphaned: orphaned.length,
        skipped: skipped.length,
        wouldDelete: expired.length + orphaned.length,
        deleted: 0,
      },
      samples,
      warnings,
      nextCursor: rows.length === limit ? String(offset + rows.length) : null,
    });
  } catch (err) {
    console.error(`[purge-storage] Unexpected error (fail-closed):`, err instanceof Error ? err.message : err);
    return jsonResponse(corsHeaders, 500, {
      ok: false,
      dryRun: true,
      targetFamily,
      error: err instanceof Error ? err.message : "Unexpected error",
      candidates: { expired: [], orphaned: [], skipped: [] },
      counts: { scanned: 0, expired: 0, orphaned: 0, skipped: 0, wouldDelete: 0, deleted: 0 },
    });
  }
});

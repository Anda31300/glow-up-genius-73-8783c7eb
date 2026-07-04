/**
 * purge-storage — B2B2 dry-run + B2B3A mode destructif MANUEL (2026-07-04).
 *
 * DRY-RUN (défaut, inchangé depuis B2B2) :
 *   - dryRun défaut true ; liste les candidats via la RPC read-only
 *     public.purge_storage_candidates ; NE SUPPRIME RIEN ; N'ÉCRIT PAS
 *     data_purge_audit ; schéma de réponse rétro-compatible.
 *
 * DESTRUCTIF (B2B3A — invocation MANUELLE uniquement, jamais de cron) :
 *   Autorisé UNIQUEMENT si TOUTES les conditions sont vraies :
 *     1. dryRun === false explicite
 *     2. Authorization Bearer == SUPABASE_SERVICE_ROLE_KEY (exact)
 *     3. header x-cron-secret == env CRON_SECRET (exact)
 *     4. CRON_SECRET existe et est non vide (sinon 403 — mais ce n'est PAS
 *        l'unique protection : toutes les autres gardes restent actives)
 *     5. targetFamily explicite ∈ {originals, orphan-prefixes, legacy-root-analysis}
 *     6. targetFamily ≠ 'all' (rejeté), famille inconnue rejetée
 *     7. limit <= 100 (REJET si supérieur, pas de clamp silencieux)
 *     8. orphanGraceDays >= 30 (REJET sinon)
 *     9. expiredDays >= 90 (REJET sinon)
 *    10. Les candidats sont RE-FETCHÉS au moment T via la RPC (jamais de liste
 *        pré-calculée) ; seuls les candidats à la classification/raison exacte
 *        de la famille sont supprimables ; 'skipped'/inconnu = jamais supprimé.
 *    11. Suppression EXCLUSIVEMENT via supabase.storage.from(bucket).remove(paths)
 *        — jamais de DELETE FROM storage.objects, jamais de SQL destructif.
 *    12. Après la tentative : 1 row data_purge_audit (user_id null,
 *        purge_reason='storage_<famille>', rows_deleted=count réel,
 *        status success/failed). Échec d'audit après suppression → warning
 *        explicite, le résultat de suppression n'est jamais masqué.
 *    13. Fail-closed sur toute incertitude : erreur → zéro suppression.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

const ALLOWED_FAMILIES = ["originals", "orphan-prefixes", "legacy-root-analysis"] as const;
type Family = typeof ALLOWED_FAMILIES[number];

const BUCKET = "generated-images";
const DEFAULT_LIMIT = 100;
const MAX_LIMIT_DRYRUN = 500;
const MAX_LIMIT_DESTRUCTIVE = 100;
const DEFAULT_EXPIRED_DAYS = 90;
const MIN_EXPIRED_DAYS_DRYRUN = 30;
const MIN_EXPIRED_DAYS_DESTRUCTIVE = 90;
const DEFAULT_GRACE_DAYS = 30;
const MIN_GRACE_DAYS_DRYRUN = 7;
const MIN_GRACE_DAYS_DESTRUCTIVE = 30;
const DEFAULT_SAMPLE_LIMIT = 20;

// Par famille : (classification, raison) EXACTES requises pour être supprimable.
// Tout le reste (skipped, raisons inconnues) n'est JAMAIS supprimé.
const DELETABLE_RULES: Record<Family, { classification: string; reason: string }> = {
  "orphan-prefixes": { classification: "orphaned", reason: "orphan_prefix_past_grace" },
  "originals": { classification: "expired", reason: "older_than_retention_unreferenced" },
  "legacy-root-analysis": { classification: "expired", reason: "legacy_root_past_retention" },
};

const AUDIT_REASONS: Record<Family, string> = {
  "orphan-prefixes": "storage_orphan_prefixes",
  "originals": "storage_originals",
  "legacy-root-analysis": "storage_legacy_root_analysis",
};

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

  // ── Auth commune : service-role Bearer EXACT (dry-run ET destructif) ────────
  const authHeader = req.headers.get("authorization") ?? "";
  if (authHeader !== `Bearer ${serviceRoleKey}`) {
    return jsonResponse(corsHeaders, 401, { ok: false, error: "Service-role authorization required" });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    // corps vide toléré → défauts dry-run
  }

  const isDestructive = body.dryRun === false;

  const targetFamily = body.targetFamily as string | undefined;
  if (isDestructive) {
    // ── GARDES DESTRUCTIVES (B2B3A) — toutes obligatoires, rejet explicite ────
    const cronSecret = Deno.env.get("CRON_SECRET");
    if (!cronSecret || cronSecret.trim() === "") {
      return jsonResponse(corsHeaders, 403, {
        ok: false,
        code: "DESTRUCTIVE_BLOCKED_CRON_SECRET_MISSING",
        error: "CRON_SECRET is not configured — destructive mode is impossible until it exists.",
      });
    }
    if ((req.headers.get("x-cron-secret") ?? "") !== cronSecret) {
      return jsonResponse(corsHeaders, 403, {
        ok: false,
        code: "DESTRUCTIVE_BLOCKED_INVALID_CRON_SECRET",
        error: "x-cron-secret header missing or invalid.",
      });
    }
    if (!targetFamily || targetFamily === "all" || !ALLOWED_FAMILIES.includes(targetFamily as Family)) {
      return jsonResponse(corsHeaders, 400, {
        ok: false,
        code: "DESTRUCTIVE_BLOCKED_INVALID_FAMILY",
        error: `Destructive mode requires an explicit targetFamily in [${ALLOWED_FAMILIES.join(", ")}]. 'all' is rejected.`,
      });
    }
    if (body.limit !== undefined && Number(body.limit) > MAX_LIMIT_DESTRUCTIVE) {
      return jsonResponse(corsHeaders, 400, {
        ok: false, code: "DESTRUCTIVE_BLOCKED_LIMIT", error: `limit must be <= ${MAX_LIMIT_DESTRUCTIVE} in destructive mode.`,
      });
    }
    if (body.orphanGraceDays !== undefined && Number(body.orphanGraceDays) < MIN_GRACE_DAYS_DESTRUCTIVE) {
      return jsonResponse(corsHeaders, 400, {
        ok: false, code: "DESTRUCTIVE_BLOCKED_GRACE", error: `orphanGraceDays must be >= ${MIN_GRACE_DAYS_DESTRUCTIVE} in destructive mode.`,
      });
    }
    if (body.expiredDays !== undefined && Number(body.expiredDays) < MIN_EXPIRED_DAYS_DESTRUCTIVE) {
      return jsonResponse(corsHeaders, 400, {
        ok: false, code: "DESTRUCTIVE_BLOCKED_EXPIRED", error: `expiredDays must be >= ${MIN_EXPIRED_DAYS_DESTRUCTIVE} in destructive mode.`,
      });
    }
    // B2B3A: pas de pagination destructive — première release = suppression
    // supervisée, famille par famille, première page uniquement.
    if (body.offset !== undefined && Number(body.offset) > 0) {
      return jsonResponse(corsHeaders, 400, {
        ok: false,
        code: "DESTRUCTIVE_BLOCKED_OFFSET",
        error: "offset must be 0 in B2B3A destructive mode. Destructive pagination is disabled.",
      });
    }
  } else {
    if (!targetFamily || !ALLOWED_FAMILIES.includes(targetFamily as Family)) {
      return jsonResponse(corsHeaders, 400, {
        ok: false,
        error: `targetFamily is required and must be one of: ${ALLOWED_FAMILIES.join(", ")}`,
      });
    }
  }
  const family = targetFamily as Family;

  const maxLimit = isDestructive ? MAX_LIMIT_DESTRUCTIVE : MAX_LIMIT_DRYRUN;
  const limit = Math.min(maxLimit, Math.max(1, Number(body.limit) || DEFAULT_LIMIT));
  const expiredDays = Math.max(
    isDestructive ? MIN_EXPIRED_DAYS_DESTRUCTIVE : MIN_EXPIRED_DAYS_DRYRUN,
    Number(body.expiredDays) || DEFAULT_EXPIRED_DAYS,
  );
  const orphanGraceDays = Math.max(
    isDestructive ? MIN_GRACE_DAYS_DESTRUCTIVE : MIN_GRACE_DAYS_DRYRUN,
    Number(body.orphanGraceDays) || DEFAULT_GRACE_DAYS,
  );
  const includeSamples = body.includeSamples !== false;
  const sampleLimit = Math.min(200, Math.max(1, Number(body.sampleLimit) || DEFAULT_SAMPLE_LIMIT));
  const offset = Math.max(0, Number(body.offset) || 0);

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // ── Candidats RE-FETCHÉS AU MOMENT T (dry-run comme destructif) ───────────
    const { data, error } = await supabase.rpc("purge_storage_candidates", {
      p_family: family,
      p_expired_days: expiredDays,
      p_grace_days: orphanGraceDays,
      p_limit: limit,
      p_offset: offset,
    });

    // FAIL-CLOSED : incertitude → zéro candidat, zéro suppression.
    if (error) {
      console.error(`[purge-storage] RPC error (fail-closed):`, error.message);
      return jsonResponse(corsHeaders, 500, {
        ok: false,
        dryRun: !isDestructive,
        targetFamily: family,
        error: `candidate_query_failed: ${error.message}`,
        candidates: { expired: [], orphaned: [], skipped: [] },
        counts: { scanned: 0, expired: 0, orphaned: 0, skipped: 0, wouldDelete: 0, deleted: 0 },
      });
    }

    const rows = (data ?? []) as CandidateRow[];
    const expired = rows.filter((r) => r.out_classification === "expired");
    const orphaned = rows.filter((r) => r.out_classification === "orphaned");
    const skipped = rows.filter((r) => r.out_classification === "skipped");
    const toEntry = (r: CandidateRow) => ({ name: r.out_object_name, prefix: r.out_prefix, createdAt: r.out_created_at, reason: r.out_reason });

    // ═══ MODE DESTRUCTIF (B2B3A) ═══════════════════════════════════════════════
    if (isDestructive) {
      const rule = DELETABLE_RULES[family];
      // Filtre STRICT : classification ET raison exactes. 'skipped'/inconnu = jamais.
      const deletable = rows.filter(
        (r) => r.out_classification === rule.classification && r.out_reason === rule.reason,
      );
      const paths = deletable.map((r) => r.out_object_name).slice(0, MAX_LIMIT_DESTRUCTIVE);

      // B2B3A no-op hardening : zéro candidat supprimable → ni remove ni audit.
      // data_purge_audit ne représente que de VRAIES tentatives de purge.
      if (deletable.length === 0) {
        console.log(`[purge-storage] DESTRUCTIVE no-op family=${family} scanned=${rows.length} eligible=0 (no remove, no audit)`);
        return jsonResponse(corsHeaders, 200, {
          ok: true,
          dryRun: false,
          targetFamily: family,
          limit,
          params: { expiredDays, orphanGraceDays, offset },
          counts: {
            scanned: rows.length,
            expired: expired.length,
            orphaned: orphaned.length,
            skipped: skipped.length,
            eligible: 0,
            attempted: 0,
            deleted: 0,
            failedPaths: 0,
          },
          deletedPaths: [],
          auditLogged: false,
          warnings: [
            "NO_ELIGIBLE_CANDIDATES",
            ...(skipped.length > 0 ? [`${skipped.length} skipped object(s) were NOT deleted (protected)`] : []),
          ],
        });
      }

      let deletedCount = 0;
      let removeErrorMsg: string | null = null;
      if (paths.length > 0) {
        // SEULE méthode de suppression autorisée : storage API remove (batché ≤100).
        const { error: removeError } = await supabase.storage.from(BUCKET).remove(paths);
        if (removeError) {
          removeErrorMsg = removeError.message;
          console.error(`[purge-storage] ❌ DESTRUCTIVE remove failed:`, removeError.message);
        } else {
          deletedCount = paths.length;
          console.log(`[purge-storage] 🗑️ DESTRUCTIVE family=${family} deleted=${deletedCount}`);
        }
      }

      // Audit APRÈS la tentative — un échec d'audit ne masque jamais le résultat.
      let auditLogged = false;
      let auditWarning: string | null = null;
      try {
        const { error: auditError } = await supabase.from("data_purge_audit").insert({
          user_id: null,
          rows_deleted: deletedCount,
          purge_reason: AUDIT_REASONS[family],
          status: removeErrorMsg ? "failed" : "success",
          error_message: removeErrorMsg,
        });
        if (auditError) auditWarning = `audit_insert_failed: ${auditError.message}`;
        else auditLogged = true;
      } catch (auditErr) {
        auditWarning = `audit_insert_exception: ${auditErr instanceof Error ? auditErr.message : "unknown"}`;
      }
      if (auditWarning) console.warn(`[purge-storage] ⚠️ ${auditWarning}`);

      return jsonResponse(corsHeaders, removeErrorMsg ? 500 : 200, {
        ok: !removeErrorMsg,
        dryRun: false,
        targetFamily: family,
        limit,
        params: { expiredDays, orphanGraceDays, offset },
        counts: {
          scanned: rows.length,
          expired: expired.length,
          orphaned: orphaned.length,
          skipped: skipped.length,
          eligible: deletable.length,
          attempted: paths.length,
          deleted: deletedCount,
          failedPaths: removeErrorMsg ? paths.length : 0,
        },
        deletedPaths: removeErrorMsg ? [] : paths,
        auditLogged,
        warnings: [
          ...(auditWarning ? [auditWarning] : []),
          ...(removeErrorMsg ? [`storage_remove_failed: ${removeErrorMsg}`] : []),
          ...(skipped.length > 0 ? [`${skipped.length} skipped object(s) were NOT deleted (protected)`] : []),
        ],
      });
    }

    // ═══ MODE DRY-RUN (défaut — comportement B2B2 préservé, zéro audit) ═════════
    const warnings: string[] = [];
    if (skipped.length > 0) {
      warnings.push(`${skipped.length} object(s) skipped (referenced by live history or unknown filename pattern) — never deletable without review`);
    }
    if (rows.length === limit) {
      warnings.push(`result truncated at limit=${limit} — use offset/nextCursor to continue`);
    }
    const samples = includeSamples
      ? [...expired, ...orphaned].slice(0, sampleLimit).map(toEntry)
      : [];

    console.log(
      `[purge-storage] DRY-RUN family=${family} scanned=${rows.length} expired=${expired.length} ` +
      `orphaned=${orphaned.length} skipped=${skipped.length} deleted=0 (nothing deleted)`,
    );

    return jsonResponse(corsHeaders, 200, {
      ok: true,
      dryRun: true,
      targetFamily: family,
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
      dryRun: !isDestructive,
      targetFamily,
      error: err instanceof Error ? err.message : "Unexpected error",
      candidates: { expired: [], orphaned: [], skipped: [] },
      counts: { scanned: 0, expired: 0, orphaned: 0, skipped: 0, wouldDelete: 0, deleted: 0 },
    });
  }
});

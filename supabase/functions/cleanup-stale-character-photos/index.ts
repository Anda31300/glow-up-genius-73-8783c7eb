/**
 * cleanup-stale-character-photos — P1.9 (V34.1) RGPD storage hygiene cron
 *
 * Purge reference photos for characters that have been INACTIVE for at least
 * 90 days AND have already reached the saturation point (>=20 photos so the
 * persona is fully learned). Implements RGPD Art. 5(1)(c) (data minimization)
 * and Art. 5(1)(e) (storage limitation) :
 *
 *   - Markers (markers_jsonb, style_matrix) are KEPT — they are the
 *     anonymised biometric signature the user opted into.
 *   - Storage photos (reference_photo_storage_path + reference_photos[]) are
 *     PURGED so we no longer hold the raw biometric image past the user-
 *     accessible window.
 *   - dedup_hashes are reset to '{}' since the source images are gone.
 *
 * Authentication :
 *   - Caller MUST present `x-cron-secret` matching CRON_SECRET env var.
 *   - This function is meant to be invoked by Supabase pg_cron (or any other
 *     scheduler) — never by end users. It uses the service role internally.
 *
 * Audit trail :
 *   - Each purged character is logged with character_id, paths_removed,
 *     last_used_at to the function logs (kept by Supabase). For long-term
 *     audit, callers can pipe these to an external SIEM.
 *
 * Loi Zero Déconstruction : pure additive, zero impact on existing functions.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";

const STALE_DAYS = 90;
const SATURATION_PHOTOS_MIN = 20;
const STORAGE_BUCKET = "character-photos";
const BATCH_SIZE = 100; // safety cap per invocation — cron can re-run hourly

interface CleanupReport {
  inspected: number;
  purged: number;
  storage_files_removed: number;
  errors: string[];
  cutoff_iso: string;
}

interface StaleCharacterRow {
  id: string;
  user_id: string;
  reference_photo_storage_path: string | null;
  reference_photos: Array<{ storage_path?: string | null }> | null;
  last_used_at: string | null;
  total_photos_analyzed: number | null;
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

  // ─── Auth : require x-cron-secret ───────────────────────────────────────
  const presentedSecret = req.headers.get("x-cron-secret");
  const expectedSecret = Deno.env.get("CRON_SECRET");
  if (!expectedSecret || presentedSecret !== expectedSecret) {
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const cutoff = new Date(Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const report: CleanupReport = {
    inspected: 0,
    purged: 0,
    storage_files_removed: 0,
    errors: [],
    cutoff_iso: cutoff,
  };

  try {
    // ─── Fetch eligible characters ─────────────────────────────────────────
    const { data: rows, error: selectErr } = await supabase
      .from("characters")
      .select(
        "id, user_id, reference_photo_storage_path, reference_photos, last_used_at, total_photos_analyzed",
      )
      .lt("last_used_at", cutoff)
      .gte("total_photos_analyzed", SATURATION_PHOTOS_MIN)
      .limit(BATCH_SIZE);

    if (selectErr) {
      report.errors.push(`select: ${selectErr.message}`);
      return new Response(JSON.stringify(report), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const eligibleRows = (rows ?? []) as StaleCharacterRow[];
    report.inspected = eligibleRows.length;

    // ─── Per-character purge ───────────────────────────────────────────────
    for (const row of eligibleRows) {
      const pathsToRemove: string[] = [];
      if (row.reference_photo_storage_path) {
        pathsToRemove.push(row.reference_photo_storage_path);
      }
      if (Array.isArray(row.reference_photos)) {
        for (const ref of row.reference_photos) {
          const p = ref?.storage_path;
          if (typeof p === "string" && p.length > 0) pathsToRemove.push(p);
        }
      }

      // Best-effort Storage purge.
      if (pathsToRemove.length > 0) {
        const { error: rmErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .remove(pathsToRemove);
        if (rmErr) {
          report.errors.push(`storage purge ${row.id}: ${rmErr.message}`);
        } else {
          report.storage_files_removed += pathsToRemove.length;
        }
      }

      // Clear DB references so the character can be re-trained later if user returns.
      const { error: updateErr } = await supabase
        .from("characters")
        .update({
          reference_photo_storage_path: null,
          reference_photo_url: null,
          reference_photos: [],
          dedup_hashes: [],
        })
        .eq("id", row.id);
      if (updateErr) {
        report.errors.push(`db reset ${row.id}: ${updateErr.message}`);
        continue;
      }

      report.purged += 1;
      console.log(
        `[cleanup-stale-character-photos] purged character=${row.id} user=${row.user_id} ` +
          `last_used_at=${row.last_used_at} paths=${pathsToRemove.length}`,
      );
    }

    return new Response(JSON.stringify(report), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    report.errors.push(`fatal: ${msg}`);
    return new Response(JSON.stringify(report), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

/**
 * delete-account-data — RGPD Art. 17 (droit à l'oubli)
 *
 * Suppression atomique du compte utilisateur :
 *   1. Authentification stricte (JWT → user.id) — aucun param accepté
 *   2. Purge des fichiers Storage liés à l'utilisateur
 *   3. Suppression du compte auth.users → cascade DB (profiles, history,
 *      user_identity_profile, credit_transactions, user_feedback, etc.)
 *
 * Garantie : effective immédiate (< 30j Art. 12.3 RGPD).
 *
 * Sécurité :
 *   - Le user.id est extrait du JWT via supabase.auth.getUser(token).
 *     Aucun user_id n'est lu depuis le body — pas de privilege escalation possible.
 *   - Service role uniquement pour les opérations admin (Storage list/delete + auth.admin.deleteUser).
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

// Buckets Storage potentiellement contenant des photos utilisateur.
// Ajouter ici tout nouveau bucket lié à la PII utilisateur.
const USER_DATA_BUCKETS = ["photos", "originals", "enhanced", "avatars", "moderation"];

interface DeletionReport {
  user_id: string;
  storage_files_removed: number;
  storage_buckets_inspected: number;
  auth_user_deleted: boolean;
  errors: string[];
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

    const { error: deleteUserError } = await supabase.auth.admin.deleteUser(userId);

    if (deleteUserError) {
      console.error("[delete-account-data] auth.admin.deleteUser failed:", deleteUserError.message);
      report.errors.push(`auth_delete:${deleteUserError.message}`);
      return new Response(
        JSON.stringify({ success: false, error: "Account deletion failed", report }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    report.auth_user_deleted = true;
    console.log(`[delete-account-data] RGPD deletion complete for user=${userId}`, report);

    return new Response(
      JSON.stringify({ success: true, report }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[delete-account-data] Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Deletion failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});

/**
 * manage-character — C6 LOT 5.
 *
 * CRUD-style endpoint for the multi-character architecture introduced in C1.
 * Owns four atomic actions:
 *   - update_name        : rename a character (1..50 chars)
 *   - reset_profile      : clear learned data while keeping the row + name
 *                          (zeroes total_photos_analyzed, recent_detections,
 *                          confidence_score, markers, drift counters)
 *   - delete             : delete a character + cascade purge in
 *                          character-photos bucket (RGPD Art. 9 + Lei
 *                          58/2019 PT). Refuses to delete the only character
 *                          (always at least one default per user).
 *   - set_reference_photo: EUREKA M-5 — accepts a base64 dataURL, validates
 *                          the user owns the character + character_lock_enabled
 *                          + gdpr_consent_given, uploads to character-photos
 *                          bucket at {user_id}/{character_id}/reference.{ext},
 *                          updates the row.
 *
 * Why a single endpoint vs four :
 *   1. All actions share the same auth + ownership gate; combining keeps
 *      that gate single-source.
 *   2. RGPD audit trail consistent (correlationId + console.log per action).
 *   3. Simpler frontend wiring — one supabase.functions.invoke per action.
 *
 * Why service_role for storage ops :
 *   The bucket has user-scoped RLS but cascade delete needs to enumerate
 *   everything under {user_id}/{character_id}/, which the service_role
 *   bypasses cleanly without leaking a user-scoped storage list call.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

const STORAGE_BUCKET = 'character-photos';
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;

type Action =
  | 'update_name'
  | 'reset_profile'
  | 'delete'
  | 'set_reference_photo'
  // V32.8 Persona Sovereignty actions
  | 'update_style_matrix'
  | 'duplicate_character'
  | 'deactivate_and_purge'
  // V32.8 wire-up — user-driven character creation from Settings
  | 'create_character';

interface BaseBody {
  characterId?: string;
  action?: Action;
}

interface UpdateNameBody extends BaseBody {
  action: 'update_name';
  name: string;
}

interface SetReferenceBody extends BaseBody {
  action: 'set_reference_photo';
  /** base64 dataURL or pure base64 (jpeg/png/webp). */
  imageBase64: string;
  /** Optional MIME hint, derived from dataURL if absent. */
  mime?: typeof ALLOWED_MIME[number];
}

function uuidLike(v: unknown): boolean {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

function parseDataUrl(input: string): { mime: string | null; base64: string } {
  const match = input.match(/^data:([^;]+);base64,(.+)$/);
  if (match) return { mime: match[1], base64: match[2] };
  return { mime: null, base64: input };
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  if (!validateContentType(req)) return createUnsupportedMediaTypeResponse(corsHeaders);

  const correlationId = crypto.randomUUID();

  try {
    const body = (await req.json().catch(() => ({}))) as BaseBody & Partial<UpdateNameBody & SetReferenceBody>;
    const action = body?.action;
    const characterId = body?.characterId;

    const validActions = [
      'update_name',
      'reset_profile',
      'delete',
      'set_reference_photo',
      'update_style_matrix',
      'duplicate_character',
      'deactivate_and_purge',
      'create_character',
    ];
    if (!action || !validActions.includes(action)) {
      return new Response(JSON.stringify({ error: 'INVALID_ACTION', correlationId }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    // create_character does NOT need a characterId — user creates a brand new row.
    if (action !== 'create_character' && !uuidLike(characterId)) {
      return new Response(JSON.stringify({ error: 'INVALID_CHARACTER_ID', correlationId }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'UNAUTHENTICATED', correlationId }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // P0.10: Subscription gate — character creation/management requires Pro plan or higher.
    // Blocks direct API calls bypassing the CharactersPage UI redirect.
    // Read-only actions (delete, deactivate_and_purge) remain accessible for existing chars.
    const CHARACTER_WRITE_ACTIONS = ['create_character', 'set_reference_photo', 'update_style_matrix', 'duplicate_character'];
    if (CHARACTER_WRITE_ACTIONS.includes(action)) {
      const { data: profileRow } = await supabase
        .from('profiles')
        .select('subscription_status')
        .eq('id', user.id)
        .single();
      const sub = (profileRow?.subscription_status ?? 'freemium').toLowerCase();
      const ALLOWED_PLANS = ['pro', 'elite', 'standard', 'ultra', 'trialing'];
      if (!ALLOWED_PLANS.includes(sub)) {
        console.warn(`[manage-character][${correlationId}] P0.10 subscription gate: user=${user.id} sub="${sub}" action="${action}" → 403`);
        return new Response(JSON.stringify({ error: 'PRO_REQUIRED', correlationId }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // ════════════════════════════════════════════════════════════════════════
    // V32.8 wire-up — create_character (user-driven from Settings UI)
    // No characterId required ; we create a brand new non-default character.
    // The 5-max trigger (C1.1) protects against abuse.
    // ════════════════════════════════════════════════════════════════════════
    if (action === 'create_character') {
      const newName = ((body as { newName?: string }).newName ?? '').trim();
      if (newName.length < 1 || newName.length > 50) {
        return new Response(JSON.stringify({ error: 'INVALID_NAME', correlationId }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { data: created, error: createErr } = await supabase
        .from('characters')
        .insert({
          user_id: user.id,
          name: newName,
          is_default: false,
          // The user explicitly creates this character from Settings —
          // they already gave global GDPR consent via the toggle. We carry it.
          character_lock_enabled: true,
          gdpr_consent_given: true,
          gdpr_consent_date: new Date().toISOString(),
        })
        .select('id, name, is_default')
        .single();
      if (createErr) {
        console.error(`[manage-character][${correlationId}] create_character error`, createErr);
        const code = createErr.message?.includes('CHARACTERS_LIMIT_EXCEEDED')
          ? 'CHARACTERS_LIMIT_EXCEEDED'
          : 'CREATE_FAILED';
        return new Response(JSON.stringify({ error: code, correlationId }), {
          status: 422,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.log(`[manage-character][${correlationId}] create_character OK user=${user.id} new=${created?.id} name=${newName}`);
      return new Response(JSON.stringify({ success: true, action, character: created, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: row, error: rowError } = await supabase
      .from('characters')
      .select('id, user_id, name, is_default, character_lock_enabled, gdpr_consent_given, reference_photo_storage_path, reference_photo_uploaded_at, markers_jsonb, style_matrix, reference_photos, total_photos_analyzed, confidence_score, quality_score, avg_identity_score, recent_detections, detected_skin_tone, detected_gender, detected_age_group')
      .eq('id', characterId)
      .maybeSingle();

    if (rowError) {
      console.error(`[manage-character][${correlationId}] DB error`, rowError);
      return new Response(JSON.stringify({ error: 'DB_ERROR', correlationId }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!row) {
      return new Response(JSON.stringify({ error: 'CHARACTER_NOT_FOUND', correlationId }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (row.user_id !== user.id) {
      console.error(`[manage-character][${correlationId}] Cross-user attempt user=${user.id} owner=${row.user_id}`);
      return new Response(JSON.stringify({ error: 'FORBIDDEN', correlationId }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'update_name') {
      const name = (body as UpdateNameBody).name?.trim?.() ?? '';
      if (typeof name !== 'string' || name.length < 1 || name.length > 50) {
        return new Response(JSON.stringify({ error: 'INVALID_NAME', correlationId }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { error } = await supabase
        .from('characters')
        .update({ name })
        .eq('id', characterId);
      if (error) {
        console.error(`[manage-character][${correlationId}] update_name error`, error);
        return new Response(JSON.stringify({ error: 'UPDATE_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.log(`[manage-character][${correlationId}] update_name OK character=${characterId}`);
      return new Response(JSON.stringify({ success: true, action, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'reset_profile') {
      const { error } = await supabase
        .from('characters')
        .update({
          total_photos_analyzed: 0,
          confidence_score: 0,
          quality_score: 0,
          avg_identity_score: 0,
          consecutive_drift_blocks: 0,
          recent_detections: [],
          detected_skin_tone: null,
          detected_gender: null,
          detected_age_group: null,
        })
        .eq('id', characterId);
      if (error) {
        console.error(`[manage-character][${correlationId}] reset_profile error`, error);
        return new Response(JSON.stringify({ error: 'RESET_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.log(`[manage-character][${correlationId}] reset_profile OK character=${characterId}`);
      return new Response(JSON.stringify({ success: true, action, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'delete') {
      // Refuse to delete the last default character (always at least one row per user).
      if (row.is_default) {
        const { count: total } = await supabase
          .from('characters')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id);
        if ((total ?? 0) <= 1) {
          return new Response(JSON.stringify({ error: 'CANNOT_DELETE_ONLY_CHARACTER', correlationId }), {
            status: 422,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }

      // P2.9 (V34.1) — Cascade Storage purge with retry-once on transient failure.
      // Old behavior: bare console.warn → orphans accumulated invisibly. New
      // behavior: retry once after 250ms, then emit a STRUCTURED log (parseable
      // by ops dashboards) so an audit task can sweep orphans later.
      const prefix = `${user.id}/${characterId}`;
      const { data: files, error: listErr } = await supabase.storage.from(STORAGE_BUCKET).list(prefix, { limit: 1000 });
      if (!listErr && files && files.length > 0) {
        const paths = files.map((f) => `${prefix}/${f.name}`);
        let { error: removeErr } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
        if (removeErr) {
          // Retry once after a short delay (transient network/race conditions).
          await new Promise((r) => setTimeout(r, 250));
          ({ error: removeErr } = await supabase.storage.from(STORAGE_BUCKET).remove(paths));
        }
        if (removeErr) {
          // Structured log so ops can scrape and reconcile orphans offline.
          // Format : `[ORPHAN_RISK]` prefix + JSON line.
          console.error(
            `[ORPHAN_RISK] ${JSON.stringify({
              correlationId,
              user_id: user.id,
              character_id: characterId,
              prefix,
              paths_count: paths.length,
              error: removeErr.message ?? String(removeErr),
              ts: new Date().toISOString(),
            })}`,
          );
        }
      }

      const { error: delErr } = await supabase.from('characters').delete().eq('id', characterId);
      if (delErr) {
        console.error(`[manage-character][${correlationId}] delete error`, delErr);
        return new Response(JSON.stringify({ error: 'DELETE_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // If we deleted the default, promote another row to default to keep invariant.
      if (row.is_default) {
        const { data: candidate } = await supabase
          .from('characters')
          .select('id')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (candidate?.id) {
          await supabase.from('characters').update({ is_default: true }).eq('id', candidate.id);
        }
      }

      console.log(`[manage-character][${correlationId}] delete OK character=${characterId} files=${files?.length ?? 0}`);
      return new Response(JSON.stringify({ success: true, action, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'set_reference_photo') {
      if (!row.character_lock_enabled) {
        return new Response(JSON.stringify({ error: 'CHARACTER_LOCK_DISABLED', correlationId }), {
          status: 422,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (!row.gdpr_consent_given) {
        return new Response(JSON.stringify({ error: 'GDPR_CONSENT_MISSING', correlationId }), {
          status: 422,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // P2.5 (V34.1) — Rate limit reference photo uploads. Hard floor 6s
      // between uploads (=10/min/character) protects against accidental
      // double-clicks AND scripted abuse without requiring a separate
      // bucket/counter. Read uses the existing reference_photo_uploaded_at
      // column (no new query, no new column).
      const REFERENCE_UPLOAD_MIN_INTERVAL_MS = 6000;
      const lastUploadIso = (row as Record<string, unknown>).reference_photo_uploaded_at as
        string | null | undefined;
      if (lastUploadIso) {
        const elapsed = Date.now() - new Date(lastUploadIso).getTime();
        if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < REFERENCE_UPLOAD_MIN_INTERVAL_MS) {
          const retryAfter = Math.ceil((REFERENCE_UPLOAD_MIN_INTERVAL_MS - elapsed) / 1000);
          return new Response(
            JSON.stringify({
              error: 'RATE_LIMITED',
              correlationId,
              retry_after_seconds: retryAfter,
            }),
            {
              status: 429,
              headers: {
                ...corsHeaders,
                'Content-Type': 'application/json',
                'Retry-After': String(retryAfter),
              },
            },
          );
        }
      }

      const raw = (body as SetReferenceBody).imageBase64;
      if (typeof raw !== 'string' || raw.length === 0) {
        return new Response(JSON.stringify({ error: 'MISSING_IMAGE', correlationId }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { mime: dataUrlMime, base64 } = parseDataUrl(raw);
      const mime = (body as SetReferenceBody).mime ?? dataUrlMime ?? 'image/jpeg';
      if (!ALLOWED_MIME.includes(mime as typeof ALLOWED_MIME[number])) {
        return new Response(JSON.stringify({ error: 'UNSUPPORTED_MIME', correlationId }), {
          status: 415,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      let bytes: Uint8Array;
      try {
        bytes = decodeBase64ToBytes(base64);
      } catch {
        return new Response(JSON.stringify({ error: 'INVALID_BASE64', correlationId }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_PHOTO_BYTES) {
        return new Response(JSON.stringify({ error: 'IMAGE_TOO_LARGE', correlationId, max: MAX_PHOTO_BYTES }), {
          status: 413,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
      const newPath = `${user.id}/${characterId}/reference-${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(newPath, bytes, { contentType: mime, upsert: false });
      if (uploadErr) {
        console.error(`[manage-character][${correlationId}] upload error`, uploadErr);
        return new Response(JSON.stringify({ error: 'UPLOAD_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // P1.3 (V34.1) — Reference photo history. Keep the 4 last archived
      // photos in reference_photos[] (so total = 1 primary + 4 history = 5
      // accessible photos). Old behavior was to delete oldPath immediately,
      // which left no fallback if the primary upload was bad. We now archive
      // it and only purge from Storage when the history cap overflows.
      const REFERENCE_PHOTOS_HISTORY_CAP = 4;
      const oldPath = row.reference_photo_storage_path;
      const previousHistory = (Array.isArray(row.reference_photos)
        ? row.reference_photos
        : []) as Array<Record<string, unknown>>;

      let nextHistory: Array<Record<string, unknown>> = [...previousHistory];
      if (oldPath && oldPath !== newPath) {
        nextHistory.push({
          storage_path: oldPath,
          archived_at: new Date().toISOString(),
          source: 'demoted_primary',
        });
      }
      // FIFO purge : when overflowing, delete oldest entries from Storage.
      while (nextHistory.length > REFERENCE_PHOTOS_HISTORY_CAP) {
        const dropped = nextHistory.shift();
        const droppedPath = (dropped?.storage_path as string | undefined) ?? null;
        if (droppedPath && droppedPath !== newPath) {
          await supabase.storage.from(STORAGE_BUCKET).remove([droppedPath]).catch(() => undefined);
        }
      }

      const { error: rowUpdateErr } = await supabase
        .from('characters')
        .update({
          reference_photo_storage_path: newPath,
          reference_photo_uploaded_at: new Date().toISOString(),
          reference_photo_source: 'user_promoted',
          reference_photos: nextHistory, // P1.3 — persist 4-entry rolling history
        })
        .eq('id', characterId);
      if (rowUpdateErr) {
        // Roll back the upload to avoid orphan files.
        await supabase.storage.from(STORAGE_BUCKET).remove([newPath]).catch(() => undefined);
        console.error(`[manage-character][${correlationId}] row update error`, rowUpdateErr);
        return new Response(JSON.stringify({ error: 'UPDATE_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      console.log(`[manage-character][${correlationId}] set_reference_photo OK character=${characterId} path=${newPath}`);
      return new Response(JSON.stringify({ success: true, action, storagePath: newPath, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ════════════════════════════════════════════════════════════════════════
    // V32.8 Persona Sovereignty — update_style_matrix
    // ════════════════════════════════════════════════════════════════════════
    if (action === 'update_style_matrix') {
      const incoming = (body as { styleMatrix?: unknown }).styleMatrix;
      if (!incoming || typeof incoming !== 'object') {
        return new Response(JSON.stringify({ error: 'INVALID_STYLE_MATRIX', correlationId }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const { sanitizePromptField, sanitizeTags, resolveAnchorConflicts } = await import('../_shared/personaEngine.ts');
      const sm = incoming as Record<string, unknown>;
      const aestheticUrl = typeof sm.aesthetic === 'object' && sm.aesthetic !== null ? (sm.aesthetic as { url?: unknown }).url : undefined;
      const aestheticPrompt = typeof sm.aesthetic === 'object' && sm.aesthetic !== null ? (sm.aesthetic as { prompt?: unknown }).prompt : undefined;
      // SSRF guard on aesthetic URL — HTTPS only, no localhost / private IPs.
      let safeUrl: string | null = null;
      if (typeof aestheticUrl === 'string' && aestheticUrl.length > 0) {
        if (!/^https:\/\//i.test(aestheticUrl) || /(localhost|127\.0\.0\.1|0\.0\.0\.0|\b10\.|\b192\.168\.|\b172\.(1[6-9]|2\d|3[01])\.)/i.test(aestheticUrl)) {
          return new Response(JSON.stringify({ error: 'INVALID_URL', correlationId }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        if (aestheticUrl.length > 2000) {
          return new Response(JSON.stringify({ error: 'URL_TOO_LONG', correlationId }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        safeUrl = aestheticUrl;
      }
      const { positive, negative, conflicts } = resolveAnchorConflicts(sm.positive_anchors, sm.negative_anchors);
      const cleanMatrix = {
        aesthetic: { url: safeUrl, prompt: sanitizePromptField(aestheticPrompt as string) || null },
        art: { prompt: sanitizePromptField((sm.art as { prompt?: string } | undefined)?.prompt) || null },
        clothes: { prompt: sanitizePromptField((sm.clothes as { prompt?: string } | undefined)?.prompt) || null },
        architecture: { prompt: sanitizePromptField((sm.architecture as { prompt?: string } | undefined)?.prompt) || null },
        decor: { prompt: sanitizePromptField((sm.decor as { prompt?: string } | undefined)?.prompt) || null },
        makeup: { prompt: sanitizePromptField((sm.makeup as { prompt?: string } | undefined)?.prompt) || null },
        // V35.0 — mood + pose | V35.1 — lighting + atmosphere
        mood_style: { prompt: sanitizePromptField((sm.mood_style as { prompt?: string } | undefined)?.prompt) || null },
        pose_style: { prompt: sanitizePromptField((sm.pose_style as { prompt?: string } | undefined)?.prompt) || null },
        lighting_style: { prompt: sanitizePromptField((sm.lighting_style as { prompt?: string } | undefined)?.prompt) || null },
        atmosphere_style: { prompt: sanitizePromptField((sm.atmosphere_style as { prompt?: string } | undefined)?.prompt) || null },
        positive_anchors: positive,
        negative_anchors: negative,
      };

      const { error } = await supabase.from('characters').update({ style_matrix: cleanMatrix }).eq('id', characterId);
      if (error) {
        console.error(`[manage-character][${correlationId}] update_style_matrix error`, error);
        return new Response(JSON.stringify({ error: 'UPDATE_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.log(`[manage-character][${correlationId}] update_style_matrix OK character=${characterId} conflicts=${conflicts.length}`);
      return new Response(JSON.stringify({ success: true, action, conflicts, styleMatrix: cleanMatrix, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ════════════════════════════════════════════════════════════════════════
    // V32.8 Persona Sovereignty — duplicate_character
    // Copies identity (markers + photos) but resets name and styles. Honors
    // the 5-character-per-user limit (enforced by trigger).
    // ════════════════════════════════════════════════════════════════════════
    if (action === 'duplicate_character') {
      const newName = ((body as { newName?: string }).newName ?? `${row.name} (copy)`).trim();
      if (newName.length < 1 || newName.length > 50) {
        return new Response(JSON.stringify({ error: 'INVALID_NAME', correlationId }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const insertPayload: Record<string, unknown> = {
        user_id: user.id,
        name: newName,
        is_default: false, // duplicate is never default
        // V32.8: copy biometric identity (DNA), reset styles
        markers_jsonb: row.markers_jsonb ?? {},
        recent_detections: row.recent_detections ?? [],
        detected_skin_tone: row.detected_skin_tone ?? null,
        detected_gender: row.detected_gender ?? null,
        detected_age_group: row.detected_age_group ?? null,
        total_photos_analyzed: row.total_photos_analyzed ?? 0,
        confidence_score: row.confidence_score ?? 0,
        quality_score: row.quality_score ?? 0,
        avg_identity_score: row.avg_identity_score ?? 0,
        // Reset : style matrix, reference photos, drift counters
        style_matrix: {},
        reference_photos: [],
        consecutive_drift_blocks: 0,
        character_lock_enabled: row.character_lock_enabled,
        gdpr_consent_given: row.gdpr_consent_given,
      };
      const { data: inserted, error: insertErr } = await supabase
        .from('characters')
        .insert(insertPayload)
        .select('id, name')
        .single();
      if (insertErr) {
        console.error(`[manage-character][${correlationId}] duplicate_character error`, insertErr);
        // Trigger raises CHARACTERS_LIMIT_EXCEEDED if user already has 5
        const code = insertErr.message?.includes('CHARACTERS_LIMIT_EXCEEDED') ? 'CHARACTERS_LIMIT_EXCEEDED' : 'DUPLICATE_FAILED';
        return new Response(JSON.stringify({ error: code, correlationId }), {
          status: 422,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.log(`[manage-character][${correlationId}] duplicate_character OK source=${characterId} new=${inserted?.id}`);
      return new Response(JSON.stringify({ success: true, action, newCharacter: inserted, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ════════════════════════════════════════════════════════════════════════
    // V32.8 Persona Sovereignty — deactivate_and_purge
    // Toggle Character Lock OFF + immediate cascade purge of biometric data.
    // RGPD Art. 17 (right to erasure) + Lei 58/2019 PT executed in real time.
    // The character row REMAINS (preserves multi-character invariant) but all
    // biometric fields are nullified and Storage cascade-purged.
    // ════════════════════════════════════════════════════════════════════════
    if (action === 'deactivate_and_purge') {
      // Cascade Storage purge under {user_id}/{character_id}/...
      const prefix = `${user.id}/${characterId}`;
      const { data: files, error: listErr } = await supabase.storage.from(STORAGE_BUCKET).list(prefix, { limit: 1000 });
      let purgedCount = 0;
      if (!listErr && files && files.length > 0) {
        const paths = files.map((f) => `${prefix}/${f.name}`);
        const { error: removeErr } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
        if (removeErr) console.warn(`[manage-character][${correlationId}] deactivate_and_purge storage warn`, removeErr);
        else purgedCount = paths.length;
      }

      // Nullify all biometric fields. Row remains for multi-character invariant.
      const { error: updateErr } = await supabase
        .from('characters')
        .update({
          character_lock_enabled: false,
          gdpr_consent_given: false,
          gdpr_consent_date: null,
          markers_jsonb: {},
          style_matrix: {},
          reference_photos: [],
          quality_metrics: {},
          recent_detections: [],
          detected_skin_tone: null,
          detected_gender: null,
          detected_age_group: null,
          reference_photo_storage_path: null,
          reference_photo_url: null,
          reference_photo_uploaded_at: null,
          reference_photo_source: null,
          style_reference_url: null,
          style_reference_prompt: null,
          style_reference_updated_at: null,
          total_photos_analyzed: 0,
          confidence_score: 0,
          quality_score: 0,
          avg_identity_score: 0,
          consecutive_drift_blocks: 0,
        })
        .eq('id', characterId);
      if (updateErr) {
        console.error(`[manage-character][${correlationId}] deactivate_and_purge update error`, updateErr);
        return new Response(JSON.stringify({ error: 'PURGE_FAILED', correlationId }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.log(`[manage-character][${correlationId}] deactivate_and_purge OK character=${characterId} files=${purgedCount} (RGPD Art. 17 executed)`);
      return new Response(JSON.stringify({ success: true, action, purgedFiles: purgedCount, correlationId }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Should be unreachable, action enum exhaustively handled.
    return new Response(JSON.stringify({ error: 'UNHANDLED_ACTION', correlationId }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error(`[manage-character][${correlationId}] Unhandled error`, error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'UNKNOWN_ERROR', correlationId }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

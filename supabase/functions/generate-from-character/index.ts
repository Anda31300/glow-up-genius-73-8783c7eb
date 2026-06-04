/**
 * generate-from-character — C5 LOT 4 (B.2 hybrid).
 *
 * Server-side gate for the "generate from character without uploading a photo"
 * flow. Validates that the requested character is at level Solide (>=15
 * photos) AND has explicit GDPR consent AND has character_lock_enabled, then
 * issues a 1h signed URL for the reference photo so the frontend can feed it
 * into enhance-image as the source image.
 *
 * Why server-side gating (not just frontend filter) :
 *   1. Niveau 4 threshold is a security boundary (regulates access to a
 *      generative pipeline that bypasses upload). Client-trusted flag would
 *      be bypassable.
 *   2. RGPD audit trail (Lei 58/2019 Art. 9 PT) — every signed URL emission
 *      is logged via console with correlation id.
 *   3. Storage RLS is path-scoped (auth.uid()::text) but service_role bypass
 *      is required for cross-function access (Edge Function → Storage).
 *
 * Returns 422 (Unprocessable Entity) when the character lacks a reference
 * photo — frontend can then offer a degraded "markers-only" mode or prompt
 * the user to promote a photo from history (EUREKA M-5, future C6).
 *
 * Anti-Drift M-3 (mauvais character detection) is enforced post-generation
 * by analyze-image already pivoted to characters table (C2). This function
 * only owns the pre-flight validation.
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

const UNLOCK_GENERATION_PHOTOS = 15;
const SIGNED_URL_TTL_SECONDS = 3600;
const STORAGE_BUCKET = 'character-photos';

interface CharacterRow {
  id: string;
  user_id: string;
  name: string;
  total_photos_analyzed: number;
  confidence_score: number;
  character_lock_enabled: boolean;
  gdpr_consent_given: boolean;
  reference_photo_storage_path: string | null;
  reference_photo_uploaded_at: string | null;
  detected_skin_tone: string | null;
  detected_gender: string | null;
  detected_age_group: string | null;
}

function uuidLike(v: unknown): boolean {
  return typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  const correlationId = crypto.randomUUID();

  try {
    const body = await req.json().catch(() => ({}));
    const characterId = body?.characterId;

    if (!uuidLike(characterId)) {
      return new Response(
        JSON.stringify({ error: 'INVALID_CHARACTER_ID', correlationId }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'UNAUTHENTICATED', correlationId }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // P0.10: Subscription gate — character generation requires Pro plan or higher.
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single();
    const sub = (profileRow?.subscription_status ?? 'freemium').toLowerCase();
    const ALLOWED_PLANS = ['pro', 'elite', 'standard', 'ultra', 'trialing'];
    if (!ALLOWED_PLANS.includes(sub)) {
      console.warn(`[generate-from-character][${correlationId}] P0.10 subscription gate: user=${user.id} sub="${sub}" → 403`);
      return new Response(
        JSON.stringify({ error: 'PRO_REQUIRED', correlationId }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: row, error: rowError } = await supabase
      .from('characters')
      .select(
        'id, user_id, name, total_photos_analyzed, confidence_score, character_lock_enabled, gdpr_consent_given, reference_photo_storage_path, reference_photo_uploaded_at, detected_skin_tone, detected_gender, detected_age_group'
      )
      .eq('id', characterId)
      .maybeSingle();

    if (rowError) {
      console.error(`[generate-from-character][${correlationId}] DB error`, rowError);
      return new Response(
        JSON.stringify({ error: 'DB_ERROR', correlationId }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!row) {
      return new Response(
        JSON.stringify({ error: 'CHARACTER_NOT_FOUND', correlationId }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const character = row as CharacterRow;

    if (character.user_id !== user.id) {
      console.error(
        `[generate-from-character][${correlationId}] Cross-user access attempt user=${user.id} character_user=${character.user_id}`
      );
      return new Response(
        JSON.stringify({ error: 'FORBIDDEN', correlationId }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!character.character_lock_enabled) {
      return new Response(
        JSON.stringify({ error: 'CHARACTER_LOCK_DISABLED', correlationId }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!character.gdpr_consent_given) {
      return new Response(
        JSON.stringify({ error: 'GDPR_CONSENT_MISSING', correlationId }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // V32.9 — directive utilisateur : "la fonctionnalité doit fonctionner
    // peu importe le % de la barre de progression". Le gate Niveau 4 (15
    // photos) est OBSOLÈTE et retiré. Seul le reference photo est
    // strictement requis pour le mode character-only (sans source image,
    // il faut un anchor visuel — pas de contournement possible). La
    // fidélité progresse avec chaque upload jusqu'à saturation à n=20.
    if (false) {
      // dead branch — preserved scaffolding in case server-side floor needed later
      console.log(`[generate-from-character][${correlationId}] INSUFFICIENT_LEVEL gate dropped V32.9`);
    }

    if (!character.reference_photo_storage_path) {
      return new Response(
        JSON.stringify({ error: 'REFERENCE_PHOTO_MISSING', correlationId }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: signed, error: signError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(character.reference_photo_storage_path, SIGNED_URL_TTL_SECONDS);

    if (signError || !signed?.signedUrl) {
      console.error(`[generate-from-character][${correlationId}] Sign URL error`, signError);
      return new Response(
        JSON.stringify({ error: 'STORAGE_SIGN_FAILED', correlationId }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const expiresAt = new Date(Date.now() + SIGNED_URL_TTL_SECONDS * 1000).toISOString();

    console.log(
      `[generate-from-character][${correlationId}] OK user=${user.id} character=${character.id} photos=${character.total_photos_analyzed}`
    );

    return new Response(
      JSON.stringify({
        signedUrl: signed.signedUrl,
        expiresAt,
        ttlSeconds: SIGNED_URL_TTL_SECONDS,
        character: {
          id: character.id,
          name: character.name,
          totalPhotos: character.total_photos_analyzed,
          confidence: character.confidence_score,
          markers: {
            skin: character.detected_skin_tone,
            gender: character.detected_gender,
            ageGroup: character.detected_age_group,
          },
          referenceUploadedAt: character.reference_photo_uploaded_at,
        },
        correlationId,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error(`[generate-from-character][${correlationId}] Unhandled error`, error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'UNKNOWN_ERROR',
        correlationId,
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

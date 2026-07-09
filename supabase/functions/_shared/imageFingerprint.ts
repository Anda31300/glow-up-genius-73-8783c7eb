// _shared/imageFingerprint.ts
// Deterministic scoring memory — Phase 1B
//
// Provides HMAC-keyed image fingerprinting and score snapshot cache helpers.
// HMAC-SHA256 via WebCrypto (crypto.subtle) — proven in this Deno runtime.
//
// Usage rules:
//   - Read SCORING_HMAC_SECRET at call sites via Deno.env.get(). Never inside this module.
//   - If secret is missing: caller must fail open (skip cache, call Gemini normally).
//   - insertScoreSnapshot() must only be called AFTER applyDeterministicScores() — never store raw Gemini output.
//   - canonical_pixel_hmac remains NULL in Phase 1 — column reserved for Phase 2.

import type {
  EvaluationScores,
} from './types/gemini.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type SupabaseClient = ReturnType<typeof createClient>;

// ─── Constants ────────────────────────────────────────────────────────────────

export const HMAC_KEY_VERSION = 'v1';

export const SCORING_VERSION_QUANTUM = 'quantum-v2';
export const SCORING_VERSION_QUANTUM_AFTER = 'quantum-after-v1';
export const SCORING_VERSION_HYBRID_BEFORE = 'hybrid-before-v1';
export const SCORING_VERSION_HYBRID_AFTER = 'hybrid-after-v1';

// ─── Scoring version resolver ─────────────────────────────────────────────────

export function getCurrentScoringVersion(
  mode: 'quantum' | 'hybrid_before' | 'hybrid_after',
): string {
  if (mode === 'hybrid_before') return SCORING_VERSION_HYBRID_BEFORE;
  if (mode === 'hybrid_after') return SCORING_VERSION_HYBRID_AFTER;
  return SCORING_VERSION_QUANTUM;
}

// ─── Focus scope resolver ─────────────────────────────────────────────────────
//
// Canonical mapping: subCategory → stable snake_case scope token.
// Derivative presets (Social Media, Dating Apps, Fitness, Party, etc.) are NOT
// scoring scope discriminants — they collapse to 'full_image'.
// renderMode / enhancementMode / scoringMode are NOT part of the scope.

const FOCUS_SCOPE_MAP: Record<string, string> = {
  // Full image — default and derivative preset collapse
  'photo complète':        'full_image',
  'image complète':        'full_image',
  'full image':            'full_image',
  'portrait':              'full_image',
  // Derivative presets → same scope as full image
  'social media':          'full_image',
  'dating apps':           'full_image',
  'fitness':               'full_image',
  'party':                 'full_image',
  'linkedin':              'full_image',
  'e-commerce':            'full_image',
  // Face
  'visage':                'face',
  'face':                  'face',
  // Body
  'haut du corps':         'upper_body',
  'upper body':            'upper_body',
  'corps entier':          'full_body',
  'full body':             'full_body',
  // Outfit
  'tenue':                 'outfit',
  'outfit':                'outfit',
  // Makeup
  'maquillage':            'makeup',
  'make-up':               'makeup',
  'makeup':                'makeup',
  // Hairstyle
  'coiffure':              'hairstyle',
  'hairstyle':             'hairstyle',
  // Background
  'arrière-plan':          'background',
  'background':            'background',
  // Lighting
  'éclairage':             'lighting',
  'lighting':              'lighting',
  // Colors
  'couleurs':              'colors',
  'colors':                'colors',
  // Sharpness
  'netteté/détails':       'sharpness',
  'sharpness':             'sharpness',
  // Couple
  'visages uniquement':    'faces_only',
  'faces only':            'faces_only',
  'composition de groupe': 'group_composition',
};

export function resolveFocusScope(subCategory?: string | null): string {
  if (!subCategory) return 'full_image';
  const key = subCategory.toLowerCase().trim();
  return FOCUS_SCOPE_MAP[key] ?? key.replace(/[^a-z0-9_]/g, '_');
}

// ─── HMAC fingerprint ─────────────────────────────────────────────────────────

/**
 * Compute HMAC-SHA256 of raw image bytes.
 * Strips data URI prefix before hashing (base64-with-prefix === base64-only).
 * HMAC-SHA256 via WebCrypto (crypto.subtle importKey + sign), hex-encoded.
 */
export async function computeRawImageHmac(
  imageBase64: string,
  secret: string,
): Promise<string> {
  const raw = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
  const bytes = Uint8Array.from(atob(raw), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const hmac = await crypto.subtle.sign('HMAC', key, bytes);
  return Array.from(new Uint8Array(hmac))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// ─── Snapshot lookup ──────────────────────────────────────────────────────────

/**
 * Look up a cached EvaluationScores snapshot.
 * Filter: (user_id, raw_hmac, hmac_key_version, focus_scope, scoring_version).
 * On hit: fires a non-blocking last_used_at update (fire-and-forget, no await).
 * Returns null on miss or any error — caller must fall through to Gemini.
 */
export async function lookupScoreSnapshot(
  supabase: SupabaseClient,
  userId: string,
  rawHmac: string,
  hmacKeyVersion: string,
  focusScope: string,
  scoringVersion: string,
): Promise<EvaluationScores | null> {
  try {
    const { data, error } = await supabase
      .from('image_score_snapshots')
      .select('full_evaluation, id')
      .eq('user_id', userId)
      .eq('raw_hmac', rawHmac)
      .eq('hmac_key_version', hmacKeyVersion)
      .eq('focus_scope', focusScope)
      .eq('scoring_version', scoringVersion)
      .maybeSingle();

    if (error || !data) return null;

    // Non-blocking: update last_used_at without adding latency to the happy path
    supabase
      .from('image_score_snapshots')
      .update({ last_used_at: new Date().toISOString() })
      .eq('id', (data as Record<string, unknown>).id as string)
      .then(() => {})
      .catch(() => {});

    return (data as Record<string, unknown>).full_evaluation as EvaluationScores;
  } catch {
    return null;
  }
}

// ─── Snapshot insert ──────────────────────────────────────────────────────────

export interface InsertSnapshotParams {
  userId: string;
  historyId?: string;
  variantIndex?: number;
  rawHmac: string;
  hmacKeyVersion: string;
  focusScope: string;
  scoringVersion: string;
  scoringMode: 'input' | 'generated_variant' | 'hybrid_before' | 'hybrid_after';
  evaluation: EvaluationScores;
  modelName?: string;
}

/**
 * Upsert a score snapshot.
 * Conflict target: (user_id, raw_hmac, hmac_key_version, focus_scope, scoring_version).
 * RULE: must only be called AFTER applyDeterministicScores() — never snapshot raw Gemini output.
 * RULE: canonical_pixel_hmac is always NULL in Phase 1.
 */
export async function insertScoreSnapshot(
  supabase: SupabaseClient,
  params: InsertSnapshotParams,
): Promise<void> {
  const v = params.evaluation;
  const { error } = await supabase.from('image_score_snapshots').upsert(
    {
      user_id:              params.userId,
      history_id:           params.historyId ?? null,
      variant_index:        params.variantIndex ?? null,
      raw_hmac:             params.rawHmac,
      canonical_pixel_hmac: null, // Phase 2 — always null in Phase 1
      hmac_key_version:     params.hmacKeyVersion,
      focus_scope:          params.focusScope,
      scoring_version:      params.scoringVersion,
      scoring_mode:         params.scoringMode,
      model_name:           params.modelName ?? null,
      final_score:          v.final_score,
      category_scores: {
        identity:   v.identity.score,
        theme:      v.theme.score,
        aesthetics: v.aesthetics.score,
        technical:  v.technical.score,
      },
      subcriteria: {
        // Identity (4)
        ...v.identity.subScores,
        // Theme (4)
        ...v.theme.subScores,
        // Aesthetics (4)
        ...v.aesthetics.subScores,
        // Technical (4)
        ...v.technical.subScores,
      },
      full_evaluation: v,
      top4_criteria:   null,
    },
    { onConflict: 'user_id,raw_hmac,hmac_key_version,focus_scope,scoring_version' },
  );
  if (error) throw error;
}

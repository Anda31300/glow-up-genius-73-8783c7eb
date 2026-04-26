/**
 * characterLockLevels — SSOT for the 5 named maturity levels (C4 LOT 3).
 *
 * Resolves audit AXE 8 ("formula arbitraire (100% = n=25), pas de paliers
 * nommés, pas de mesure variance"). Replaces the opaque % display in Settings
 * with semantic levels aligned with backend behavior.
 *
 * Aligned with backend constants in
 * supabase/functions/_shared/characterLockEngine.ts :
 *   - MEMORY_WINDOW = 5            (level 2 → 3 transition)
 *   - CONFIDENCE_ACTIVATION_THRESHOLD = 0.3  (level 3 = analyze-image active)
 *
 * Aligned with plan.txt :
 *   - Niveau 3 (Opérationnel) → débloque l'analyse IA (confidence > 0.3)
 *   - Niveau 4 (Solide) → débloque la génération sans photo (filtre Upload selector)
 */

export type CharacterLockLevelId = 0 | 1 | 2 | 3 | 4 | 5;

export interface CharacterLockLevel {
  id: CharacterLockLevelId;
  /** Translation key (cf. characterLockLevels.{name|description}.{key}). */
  key: 'inactive' | 'creation' | 'learning' | 'operational' | 'solid' | 'expert';
  /** Minimum photos analyzed to reach this level. */
  minPhotos: number;
  /** Computed confidence at minPhotos (formula in characterLockEngine.computeConfidence). */
  expectedConfidence: number;
  /**
   * Tailwind color token (HSL via CSS var) — used for badges + progress fill.
   * Aligned with CyberGlow Pro palette (no hardcoded hex).
   */
  colorClass: string;
  /** Order for visual progression. */
  ordinal: number;
}

/**
 * 5 levels (+ inactive) — single source of truth.
 * Note: ordering matters for getLevelFromPhotos.
 */
export const CHARACTER_LOCK_LEVELS: ReadonlyArray<CharacterLockLevel> = [
  {
    id: 0,
    key: 'inactive',
    minPhotos: 0,
    expectedConfidence: 0,
    colorClass: 'text-muted-foreground',
    ordinal: 0,
  },
  {
    id: 1,
    key: 'creation',
    minPhotos: 1,
    expectedConfidence: 0.05, // V32.8: aligned with n × 0.05 formula
    colorClass: 'text-muted-foreground',
    ordinal: 1,
  },
  {
    id: 2,
    key: 'learning',
    minPhotos: 2,
    expectedConfidence: 0.10,
    colorClass: 'text-primary/70',
    ordinal: 2,
  },
  {
    id: 3,
    key: 'operational',
    minPhotos: 8,
    expectedConfidence: 0.40,
    colorClass: 'text-primary',
    ordinal: 3,
  },
  {
    id: 4,
    key: 'solid',
    minPhotos: 15,
    expectedConfidence: 0.75,
    colorClass: 'text-primary',
    ordinal: 4,
  },
  {
    id: 5,
    key: 'expert',
    minPhotos: 20,
    expectedConfidence: 1.0,
    colorClass: 'text-accent',
    ordinal: 5,
  },
] as const;

/**
 * Total saturation photos count — Phase 8.7 Persona Sovereignty (V32.8).
 * Aligned with new formula confidence = min(1, n × 0.05) — reaches 1.0 at n=20.
 *
 * Soft-cap data minimization (RGPD Art. 5(1)(c)): once total_photos_analyzed >= 20,
 * the engine stops persisting new markers/photos for this character. The character
 * is still used for generation but no longer learns. The "potential" is reached.
 */
export const SATURATION_PHOTOS = 20;

/**
 * Threshold for unlocking the "generate from character" feature in the Upload
 * selector (C5 LOT 4). Plan.txt fixes this to Niveau 4 "Solide" (15 photos).
 * Cf. audit AXE 9 — filter on character.total_photos_analyzed >= UNLOCK_GENERATION_PHOTOS
 * combined with character_lock_enabled = true AND gdpr_consent_given = true.
 */
export const UNLOCK_GENERATION_PHOTOS = 15;

/** Threshold for activating the analysis pipeline (alignment AXE 5 with backend). */
export const UNLOCK_ANALYSIS_PHOTOS = 8;

/**
 * V32.8 Persona Sovereignty: minimum photos for a character to be selectable
 * in Synergy mode. Below 2 photos, a character provides no learning yet —
 * including it in the selector creates user confusion. Mode Character-only
 * keeps the stricter UNLOCK_GENERATION_PHOTOS threshold.
 */
export const UNLOCK_SYNERGY_PHOTOS = 2;

/**
 * Determines the current level given the total photos analyzed.
 * Returns the highest level whose minPhotos <= totalPhotos.
 */
export function getLevelFromPhotos(totalPhotos: number): CharacterLockLevel {
  const safe = Math.max(0, Math.floor(totalPhotos));
  let resolved = CHARACTER_LOCK_LEVELS[0];
  for (const lvl of CHARACTER_LOCK_LEVELS) {
    if (lvl.minPhotos <= safe) resolved = lvl;
    else break;
  }
  return resolved;
}

/**
 * Returns the next level after the current one, or null if already at max.
 */
export function getNextLevel(currentLevelId: CharacterLockLevelId): CharacterLockLevel | null {
  const next = CHARACTER_LOCK_LEVELS.find((lvl) => lvl.ordinal === currentLevelId + 1);
  return next ?? null;
}

/**
 * Returns how many additional photos are needed to reach the next level.
 * 0 if already at max level (Expert).
 */
export function getPhotosUntilNextLevel(totalPhotos: number): number {
  const current = getLevelFromPhotos(totalPhotos);
  const next = getNextLevel(current.id);
  if (!next) return 0;
  return Math.max(0, next.minPhotos - totalPhotos);
}

/**
 * Returns the progress (0..1) toward the next level.
 * If at max level, returns 1.
 */
export function getProgressToNextLevel(totalPhotos: number): number {
  const current = getLevelFromPhotos(totalPhotos);
  const next = getNextLevel(current.id);
  if (!next) return 1;
  const span = next.minPhotos - current.minPhotos;
  if (span <= 0) return 1;
  const elapsed = totalPhotos - current.minPhotos;
  return Math.max(0, Math.min(1, elapsed / span));
}

/**
 * Returns true if the character has enough photos to be selectable in the
 * Upload selector for "generate from character" mode (C5 LOT 4).
 */
export function isCharacterUnlockedForGeneration(totalPhotos: number): boolean {
  return totalPhotos >= UNLOCK_GENERATION_PHOTOS;
}

/**
 * Returns true if the character has enough photos for the analysis pipeline
 * to take it into account (AXE 5 alignment with backend confidence > 0.3).
 */
export function isCharacterAnalysisActive(totalPhotos: number): boolean {
  return totalPhotos >= UNLOCK_ANALYSIS_PHOTOS;
}

/**
 * Returns the global saturation progress (totalPhotos / SATURATION_PHOTOS).
 * Capped at 1.0 — for the "X% to Expert" display.
 */
export function getGlobalSaturation(totalPhotos: number): number {
  return Math.min(1, Math.max(0, totalPhotos / SATURATION_PHOTOS));
}

/**
 * V32.8 Persona Sovereignty — soft-cap saturation indicator.
 * Returns true when the character has reached SATURATION_PHOTOS and the engine
 * MUST stop persisting new biometric data (RGPD Art. 5(1)(c) data minimization).
 * The character is still used for generation, just not learning anymore.
 */
export function isCharacterSaturated(totalPhotos: number): boolean {
  return totalPhotos >= SATURATION_PHOTOS;
}

/**
 * V32.8 Persona Sovereignty — synergy mode availability gate.
 * In Synergy (image + character), a character is usable as soon as it has at
 * least UNLOCK_SYNERGY_PHOTOS photos analyzed. Below that, the selector hides
 * it (avoid user confusion with empty-profile characters).
 */
export function isCharacterUsableInSynergy(totalPhotos: number): boolean {
  return totalPhotos >= UNLOCK_SYNERGY_PHOTOS;
}

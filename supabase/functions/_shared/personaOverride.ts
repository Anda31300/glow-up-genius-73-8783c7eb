/**
 * personaOverride — V33.0 PERSONA SOVEREIGNTY (dedicated module)
 *
 * Persona Style Matrix becomes the SOVEREIGN layer over derivative directives in
 * Creative mode. The model's last words (TAIL) are persona overrides; biometric
 * and safety locks remain ABSOLUTE.
 *
 * GATING DE FER (Quarantaine v18.11) :
 *   - applyPersonaOverride() returns the input unchanged when renderMode === 'faithful'
 *     (no persona text leaks into faithful prompt assembly).
 *   - Module is Creative-only by contract — caller must respect.
 *
 * Hierarchy of authority (verbatim from personaEngine.ts) :
 *   1. DNA LOCK (osteological)            — IMMUTABLE
 *   2. MYOLOGY FREEDOM
 *   3. Persona Identity (markers)
 *   4. Persona Style Matrix               ← THIS MODULE injects sovereignty here
 *   5. Anchors (positive ADD ; negative REMOVE)
 *   6. Derivatives (existing system)      ← stripped/overridden when conflicting with #4-5
 *
 * Loi Zero Deconstruction : pure additive module. No mutation of existing engines
 * or output strings. The single integration point is enhance-image/index.ts which
 * wraps engine.fullDirective post V30 fusion (Précaution P1) and merges
 * negative_anchors into aiClient's negative_prompt assembly.
 *
 * V33.0 references :
 *   - AUDIT_CHARACTER_LEAK_PERSONA_VS_DERIVATIVE_2026-04-27.md
 *   - VERIFICATION_V33_PERSONA_SOVEREIGNTY.md (release gate)
 */

import type { StyleMatrix } from './personaEngine.ts';
import { sanitizePromptField, sanitizeTags } from './personaEngine.ts';
import { getDimensionVocab } from './derivativeBlender.ts';
import type { BlendDimension } from './derivativeBlender.ts';

// ─── Feature flags (env-var based, V33.0 launch) ────────────────────────────

/**
 * Read PERSONA_OVERRIDE_V33_ENABLED env-var (set in Supabase secrets).
 * Default false (backward compat). Rollback = unset / set to false.
 */
export function isPersonaOverrideEnabled(): boolean {
  try {
    return (Deno.env.get('PERSONA_OVERRIDE_V33_ENABLED') ?? 'false').toLowerCase() === 'true';
  } catch {
    return false;
  }
}

/** Debug flag — emits [PERSONA_OVERRIDE] runtime logs. Separate from main flag. */
export function isPersonaOverrideDebug(): boolean {
  try {
    return (Deno.env.get('PERSONA_OVERRIDE_DEBUG') ?? 'false').toLowerCase() === 'true';
  } catch {
    return false;
  }
}

// ─── E1 — Per-derivative override registry ──────────────────────────────────

export type OverrideDomain =
  | 'clothing'
  | 'anchors'
  | 'architecture'
  | 'decor'
  | 'aesthetic'
  | 'art_style'
  | 'makeup'
  // V35.0 — mood + pose | V35.1 — lighting + atmosphere style override domains
  | 'mood'
  | 'pose'
  | 'lighting'
  | 'atmosphere';

/** Maps new override domains to their BlendDimension counterpart for vocab-based strip. */
const DOMAIN_TO_BLEND_DIM: Partial<Record<OverrideDomain, BlendDimension>> = {
  mood: 'atmosphere',        // mood targets atmosphere vocab in derivatives
  pose: 'framing',           // pose targets framing vocab in derivatives
  lighting: 'lighting',      // direct 1:1 mapping
  atmosphere: 'atmosphere',  // direct 1:1 mapping
};

interface DerivativeOverrideProfile {
  /** Persona domains that activate strip on this derivative. */
  personaDomains: OverrideDomain[];
  /** Generic terms inside the derivative prompt that get neutralised when persona conflicts. */
  stripTerms: string[];
  /** Short directives appended to the TAIL block (CAPS) when this derivative is active. */
  appendOverrides: string[];
  /** Master Canvas: explicit conflict pairs (derivative term ↔ persona term). */
  masterCanvasStripPairs?: Array<[string, string]>;
}

/**
 * Registry of 11 named derivatives + default fallback (P0.3a-d V34.1 promotion :
 * cyberpunk, family, fitness, party added).
 * Pattern : mirrors getBackgroundInstruction() in contextualDerivatives.ts.
 * Add a new derivative → add a new entry; missing derivatives fall back to `default`.
 */
const DERIVATIVE_OVERRIDE_REGISTRY: Record<string, DerivativeOverrideProfile> = {
  wedding: {
    personaDomains: ['clothing', 'anchors', 'architecture', 'decor', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'wedding gown', 'bridal gown', 'bridal dress', 'tuxedo', 'smoking', 'tailored suit',
      'formal suit', 'wedding attire', 'gown details', 'bridal magazine', 'gown',
      'wedding suit', 'dress suit',
    ],
    appendOverrides: [
      'ambiance only — clothing and main scene from persona',
    ],
    masterCanvasStripPairs: [
      ['chapel', 'garage'],
      ['ballroom', 'workshop'],
      ['altar', 'street'],
      ['floral arch', 'industrial loft'],
    ],
  },
  corporate: {
    personaDomains: ['clothing', 'aesthetic', 'art_style', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'casual streetwear', 'sportswear', 'tracksuit', 'athletic wear', 'gym outfit',
      'corporate suit',
    ],
    appendOverrides: [
      'professional polish only — clothing from persona',
    ],
  },
  dating: {
    personaDomains: ['clothing', 'aesthetic', 'decor', 'makeup', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'romantic dress', 'cocktail dress', 'date outfit', 'evening dress',
    ],
    appendOverrides: [
      'mood only — clothing from persona',
    ],
  },
  vacation: {
    personaDomains: ['clothing', 'architecture', 'decor', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'beach attire', 'tourist outfit', 'resort wear', 'swimwear', 'vacation outfit',
    ],
    appendOverrides: [
      'scene only — clothing from persona',
    ],
  },
  supercars: {
    personaDomains: ['clothing', 'aesthetic', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'racing suit', 'driver uniform', 'F1 outfit', 'racing jacket', 'pit crew',
    ],
    appendOverrides: [
      'scene only — clothing from persona',
    ],
  },
  social: {
    personaDomains: ['clothing', 'aesthetic', 'makeup', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'party dress', 'club outfit', 'instagram outfit', 'nightclub attire',
    ],
    appendOverrides: [
      'mood only — clothing from persona',
    ],
  },
  editorial: {
    personaDomains: ['clothing', 'aesthetic', 'art_style', 'makeup', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'editorial outfit', 'magazine attire', 'haute couture', 'runway look',
    ],
    appendOverrides: [
      'styling polish only — clothing from persona',
    ],
  },
  // P0.3a (V34.1) — Cyberpunk : neon/scifi scene domains, persona keeps clothing identity.
  cyberpunk: {
    personaDomains: ['clothing', 'decor', 'art_style', 'anchors', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'cyberpunk outfit', 'futuristic suit', 'neon attire', 'cyber jacket', 'corporate suit',
    ],
    appendOverrides: [
      'art aesthetic only — clothing from persona',
    ],
  },
  // P0.3b (V34.1) — Family : warm-tone group scene, persona keeps clothing identity.
  family: {
    personaDomains: ['clothing', 'anchors', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'family portrait outfit', 'matching family attire', 'coordinated outfits',
    ],
    appendOverrides: [
      'ambiance only — clothing from persona',
    ],
  },
  // P0.3c (V34.1) — Fitness : gym/active scene, persona keeps clothing identity.
  // stripTerms hardened against formal-attire derivative bleed (per plan v3).
  fitness: {
    personaDomains: ['clothing', 'anchors', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'tuxedo', 'formal', 'suit', 'gown', 'evening dress', 'business attire',
    ],
    appendOverrides: [
      'scene only — clothing from persona',
    ],
  },
  // P0.3d (V34.1) — Party : club/celebration scene, persona keeps clothing identity.
  party: {
    personaDomains: ['clothing', 'decor', 'anchors', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [
      'party dress', 'club outfit', 'rave attire', 'cocktail dress',
    ],
    appendOverrides: [
      'scene only — clothing from persona',
    ],
  },
  // P0.4 (V34.1) — fallback domain-aware basique. NOT a no-op.
  // Added 'decor' so generic derivatives still respect persona scene-decor anchors.
  default: {
    personaDomains: ['clothing', 'anchors', 'decor', 'mood', 'pose', 'lighting', 'atmosphere'],
    stripTerms: [],
    appendOverrides: [
      'persona styles override generic derivative directives',
    ],
  },
};

/**
 * P0.3e (V34.1) — FR→EN derivative aliases. SSOT for the personaOverride
 * module : registry entries stay 100% English, so the frontend's normalised
 * French keys (`Mariage`, `Fête`, `Famille`, `Réseaux sociaux`, etc.) need an
 * explicit alias map to resolve to the correct registry entry. Without this
 * step, all FR derivatives would silently fall to the default fallback,
 * weakening Persona Sovereignty (V33.0) in production.
 *
 * Keys are stored in lowercase + accent-stripped form so a single entry
 * matches every diacritic variant (`Fête` / `fête` / `fete`).
 *
 * Mirrors the bilingual pattern used by `contextualDerivatives.ts:112` and
 * `derivativeBlender.ts:197-203` — but kept LOCAL on purpose : the alias set
 * needed for persona conflict resolution is a small, audited subset of all
 * derivatives. Coverage gaps (lookbook / luxury / ads / ...) are intentional
 * and fall through to the post-P0.4 default fallback.
 */
const DERIVATIVE_ALIASES: Record<string, string> = {
  mariage: 'wedding',
  professionnel: 'corporate',
  rencontres: 'dating',
  'applications de rencontre': 'dating',
  vacances: 'vacation',
  fete: 'party',
  famille: 'family',
  'reseaux sociaux': 'social',
  sport: 'fitness',
};

/** Strip diacritics (NFD + remove combining marks) so `Fête` matches `fete`. */
const stripDiacritics = (s: string): string =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** Derivative key normaliser (case + accents tolerant + FR→EN aliasing). */
function normaliseDerivativeKey(d: string | null | undefined): string {
  if (!d) return 'default';
  const lc = stripDiacritics(d.trim().toLowerCase());
  // P0.3e — FR→EN alias resolution BEFORE registry lookup.
  const resolved = DERIVATIVE_ALIASES[lc] ?? lc;
  // Direct hit
  if (DERIVATIVE_OVERRIDE_REGISTRY[resolved]) return resolved;
  // Light fuzzy : matches "wedding-portrait" → "wedding"
  for (const key of Object.keys(DERIVATIVE_OVERRIDE_REGISTRY)) {
    if (key === 'default') continue;
    if (resolved.includes(key)) return key;
  }
  return 'default';
}

// ─── E2 — Synonym expansion (static map + future Gemini cache) ──────────────

/**
 * Static synonym map for the most common conflict terms. Extensible via
 * Background Gemini seed (EUREKA F2) at persona creation, cached 24h in
 * image_analysis_cache (caller-side, not in this module).
 */
const SYNONYM_MAP: Record<string, string[]> = {
  // Wedding family
  'wedding gown': ['bridal dress', 'white wedding dress', 'robe de mariée', 'formal bridal gown', 'bridal magazine attire'],
  'gown': ['bridal dress', 'formal gown', 'evening gown', 'long dress'],
  'tuxedo': ['smoking', 'tailored suit', 'dress suit', 'formal black-tie'],
  'formal suit': ['tuxedo', 'smoking', 'business suit', 'dress suit'],
  'bridal dress': ['wedding gown', 'white dress', 'bridal gown'],
  'smoking': ['tuxedo', 'formal suit', 'dress suit'],
  // Common forbidden items
  'glasses': ['eyewear', 'spectacles', 'eyeglasses', 'lunettes'],
  'beard': ['facial hair', 'moustache', 'goatee', 'barbe'],
  'tattoo': ['ink', 'body art', 'tribal mark', 'tatouage'],
  // Casual/sport
  'tracksuit': ['athletic wear', 'sportswear', 'training outfit', 'gym outfit'],
  'leather': ['leather jacket', 'biker leather', 'motorcycle leather'],
};

/**
 * Expand a single anchor term into its canonical + synonyms list (lowercase, deduped).
 * Used both for negative_anchors (FORBIDDEN) and to find variants of stripTerms.
 *
 * EUREKA F2 (T6) extension : caller can pass `extraSynonyms` to merge a
 * dynamic per-character cache (populated async via Gemini at persona creation,
 * cached 24h in image_analysis_cache or markers_jsonb.style_metadata).
 * The dynamic cache is V33.1 candidate — V33.0 ships with the static map only,
 * which covers 90%+ of common conflict terms (wedding/tuxedo/glasses/etc.).
 * No synchronous Gemini call at render-time, ever (latency prohibitive).
 */
export function expandAnchorSynonyms(
  term: string,
  extraSynonyms?: Readonly<Record<string, ReadonlyArray<string>>>,
): string[] {
  const trimmed = (term ?? '').trim().toLowerCase();
  if (!trimmed) return [];
  const out = new Set<string>([trimmed]);

  const directStatic = SYNONYM_MAP[trimmed];
  if (directStatic) {
    for (const s of directStatic) out.add(s.toLowerCase());
  }
  // Reverse lookup against static map
  for (const [canonical, list] of Object.entries(SYNONYM_MAP)) {
    if (list.some(s => s.toLowerCase() === trimmed)) {
      out.add(canonical.toLowerCase());
      for (const s of list) out.add(s.toLowerCase());
    }
  }

  // Dynamic cache (caller-provided, persona-scoped). Same direct + reverse
  // logic as the static map — keeps the API symmetrical so V33.1 background
  // seeding becomes a pure data wiring task with zero engine change.
  if (extraSynonyms) {
    const directExtra = extraSynonyms[trimmed];
    if (directExtra) {
      for (const s of directExtra) out.add(s.toLowerCase());
    }
    for (const [canonical, list] of Object.entries(extraSynonyms)) {
      if (list.some(s => s.toLowerCase() === trimmed)) {
        out.add(canonical.toLowerCase());
        for (const s of list) out.add(s.toLowerCase());
      }
    }
  }

  return Array.from(out);
}

// ─── Multi-source negative prompt merge (D3 plan2 — 3 sources) ──────────────

/**
 * Merge/dedupe negative-prompt sources. Never overwrite — additive only.
 * Sources : base (anti-artefacts global) + technician (per-school) + persona expanded anchors.
 */
export function mergeNegativePrompts(
  baseNegatives: ReadonlyArray<string>,
  technicianNegatives: ReadonlyArray<string>,
  personaNegativeAnchors: ReadonlyArray<string>,
): string[] {
  const set = new Set<string>();
  const push = (s: string | null | undefined) => {
    if (!s) return;
    const t = s.trim().toLowerCase();
    if (t) set.add(t);
  };
  for (const t of baseNegatives) push(t);
  for (const t of technicianNegatives) push(t);
  for (const anchor of personaNegativeAnchors) {
    for (const expanded of expandAnchorSynonyms(anchor)) push(expanded);
  }
  return Array.from(set);
}

// ─── TAIL block builder (V29 REINFORCEMENT END pattern reuse — E4) ──────────

interface TailBuildInput {
  personaName: string;
  styleMatrix: StyleMatrix;
  expandedPositive: string[];
  expandedNegative: string[];
  appendOverrides: string[];
}

/**
 * Build the [PERSONA OVERRIDE END] TAIL block.
 * Format mirrors V29 CORRECTIVE REINFORCEMENT END (cf. derivativeBlender.ts:937,
 * faithfulEngine.ts:1711-1754) :
 *   ⚡ HEADER [v33.0 SOVEREIGNTY]: <bullets>. <CLOSING ABSOLUTE>.
 *
 * Position contract : caller MUST inject AFTER all derivative/fusion blocks,
 * BEFORE biometric/safety locks (which remain ABSOLUTE per Loi Recency).
 */
function buildPersonaOverrideTail(input: TailBuildInput): string {
  const sm = input.styleMatrix;
  const lines: string[] = [];

  const aestheticPrompt = sanitizePromptField(sm.aesthetic?.prompt);
  const artPrompt = sanitizePromptField(sm.art?.prompt);
  const clothesPrompt = sanitizePromptField(sm.clothes?.prompt);
  const architecturePrompt = sanitizePromptField(sm.architecture?.prompt);
  const decorPrompt = sanitizePromptField(sm.decor?.prompt);
  const makeupPrompt = sanitizePromptField(sm.makeup?.prompt);
  // V35.0 + V35.1
  const moodPrompt = sanitizePromptField(sm.mood_style?.prompt);
  const posePrompt = sanitizePromptField(sm.pose_style?.prompt);
  const lightingPrompt = sanitizePromptField(sm.lighting_style?.prompt);
  const atmospherePrompt = sanitizePromptField(sm.atmosphere_style?.prompt);

  if (clothesPrompt) lines.push(`• CLOTHING IS ${clothesPrompt.toUpperCase()} — DISREGARD ANY OTHER ATTIRE DIRECTIVE`);
  if (architecturePrompt) lines.push(`• ARCHITECTURE IS ${architecturePrompt.toUpperCase()}`);
  if (decorPrompt) lines.push(`• DECOR IS ${decorPrompt.toUpperCase()}`);
  if (aestheticPrompt) lines.push(`• AESTHETIC IS ${aestheticPrompt.toUpperCase()}`);
  if (artPrompt) lines.push(`• ART STYLE IS ${artPrompt.toUpperCase()}`);
  if (makeupPrompt) lines.push(`• MAKEUP IS ${makeupPrompt.toUpperCase()}`);
  if (lightingPrompt) lines.push(`• LIGHTING IS ${lightingPrompt.toUpperCase()} — DISREGARD ANY OTHER LIGHTING DIRECTIVE`);
  if (atmospherePrompt) lines.push(`• ATMOSPHERE IS ${atmospherePrompt.toUpperCase()} — DISREGARD ANY OTHER ATMOSPHERE DIRECTIVE`);
  if (moodPrompt) lines.push(`• MOOD IS ${moodPrompt.toUpperCase()} — DISREGARD ANY OTHER MOOD DIRECTIVE`);
  if (posePrompt) lines.push(`• POSE IS ${posePrompt.toUpperCase()} — DISREGARD ANY OTHER POSE DIRECTIVE`);

  if (input.expandedPositive.length > 0) {
    lines.push(`• REQUIRED ELEMENTS (must appear): ${input.expandedPositive.join(', ').toUpperCase()}`);
  }
  if (input.expandedNegative.length > 0) {
    lines.push(`• FORBIDDEN ELEMENTS (must NOT appear): ${input.expandedNegative.join(', ').toUpperCase()}`);
  }
  for (const ov of input.appendOverrides) {
    lines.push(`• ${ov.toUpperCase()}`);
  }

  if (lines.length === 0) return '';

  return [
    `⚡ PERSONA OVERRIDE END [v35.0 SOVEREIGNTY DUAL INJECTION] — character "${input.personaName}":`,
    ...lines,
    `Persona Style Matrix is ABSOLUTE on surface (clothing, lighting, atmosphere, mood, pose, decor, aesthetic, art, makeup). Biometric (DNA LOCK, IPD, bigonial, canthal tilt, nasal index) and safety (SCENE COHERENCE, IDENTITY) locks remain ABSOLUTE — never override those. Derivative aesthetic blends UNDERNEATH persona, never above.`,
  ].join('\n');
}

// ─── applyPersonaOverride — E1+E2 pipeline 7 steps (plan.txt) ───────────────

export interface PersonaOverrideContext {
  characterId: string;
  characterName: string;
  styleMatrix: StyleMatrix | null;
}

export interface PersonaOverrideOptions {
  /** When 'faithful', returns input unchanged (Quarantaine v18.11). */
  renderMode?: 'creative' | 'faithful';
  /** Master Canvas outpainting context (when active). Append-only override (P2 / F4). */
  masterCanvasContext?: { active?: boolean; outpaintingZones?: string };
  /** Active derivative key (single or PRIMARY when blended). */
  derivative?: string | null;
  /**
   * EUREKA F2 / V33.1 candidate — per-character synonym cache (populated async
   * via Gemini at persona creation, cached 24h). When provided, merged with
   * the static SYNONYM_MAP for both positive and negative anchor expansion.
   * V33.0 ships with caller passing `undefined` — static map only.
   */
  extraSynonyms?: Readonly<Record<string, ReadonlyArray<string>>>;
}

export interface PersonaOverrideResult {
  /** Prompt with strip [OVERRIDDEN] markers + appended TAIL block. */
  overriddenPrompt: string;
  /** Persona was active and applied (vs early-return / faithful skip / vide). */
  applied: boolean;
  /** Derivative terms that were neutralised. */
  stripped: string[];
  /** Persona domains that were honoured (clothing/aesthetic/etc.). */
  kept: string[];
  /** Verbatim TAIL block (also already in overriddenPrompt). */
  tail: string;
  /** Persona expanded negative anchors to merge into aiClient negative_prompt. */
  negativePromptAdditions: string[];
}

/** Empty result helper for the early-return paths. */
function emptyResult(prompt: string): PersonaOverrideResult {
  return {
    overriddenPrompt: prompt,
    applied: false,
    stripped: [],
    kept: [],
    tail: '',
    negativePromptAdditions: [],
  };
}

/**
 * Pipeline 7 steps (plan.txt) :
 *   1. Read persona.style_matrix
 *   2. Expand positive_anchors via SYNONYM_MAP
 *   3. Expand negative_anchors via SYNONYM_MAP
 *   4. Read derivative
 *   5. Lookup registry (E1) → strip stripTerms when domain match
 *   6. Append override TAIL (V29 pattern, E4) — last creative block before safety locks
 *   7. Return : modified prompt + stripped/kept + negativePromptAdditions for aiClient
 *
 * Quarantaine v18.11 : Faithful → returns input unchanged.
 * EUREKA F1 : empty styleMatrix → returns input unchanged (zero cost on 90% of users).
 * Précaution P1 : caller MUST pass blendedDirective post-fusion V30, not isolated derivatives.
 */
export function applyPersonaOverride(
  blendedDirective: string,
  personaContext: PersonaOverrideContext,
  options: PersonaOverrideOptions = {},
): PersonaOverrideResult {
  // GATING DE FER — Quarantaine v18.11
  if (options.renderMode === 'faithful') {
    if (isPersonaOverrideDebug()) {
      console.log(`[PERSONA_OVERRIDE] faithful mode → skip (Quarantaine v18.11)`);
    }
    return emptyResult(blendedDirective);
  }

  // EUREKA F1 — Fast-path early-return on empty persona (90% of users)
  const sm = personaContext.styleMatrix;
  if (!sm) return emptyResult(blendedDirective);
  const hasAnyField =
    !!sm.clothes?.prompt ||
    !!sm.architecture?.prompt ||
    !!sm.decor?.prompt ||
    !!sm.aesthetic?.prompt ||
    !!sm.art?.prompt ||
    !!sm.makeup?.prompt ||
    !!sm.mood_style?.prompt ||
    !!sm.pose_style?.prompt ||
    !!sm.lighting_style?.prompt ||
    !!sm.atmosphere_style?.prompt ||
    (Array.isArray(sm.positive_anchors) && sm.positive_anchors.length > 0) ||
    (Array.isArray(sm.negative_anchors) && sm.negative_anchors.length > 0);
  if (!hasAnyField) return emptyResult(blendedDirective);

  // Step 1 — Read persona fields (sanitised)
  const personaClothing = sanitizePromptField(sm.clothes?.prompt);
  const personaArchitecture = sanitizePromptField(sm.architecture?.prompt);
  const personaDecor = sanitizePromptField(sm.decor?.prompt);
  const personaAesthetic = sanitizePromptField(sm.aesthetic?.prompt);
  const personaArt = sanitizePromptField(sm.art?.prompt);
  const personaMakeup = sanitizePromptField(sm.makeup?.prompt);
  // V35.0 — mood + pose | V35.1 — lighting + atmosphere
  const personaMood = sanitizePromptField(sm.mood_style?.prompt);
  const personaPose = sanitizePromptField(sm.pose_style?.prompt);
  const personaLighting = sanitizePromptField(sm.lighting_style?.prompt);
  const personaAtmosphere = sanitizePromptField(sm.atmosphere_style?.prompt);

  // Step 2-3 — Expand positive + negative via SYNONYM_MAP (E2) + optional dynamic cache (EUREKA F2)
  const positiveSeeds = sanitizeTags(sm.positive_anchors);
  const negativeSeeds = sanitizeTags(sm.negative_anchors);
  const expandedPositive = Array.from(
    new Set(positiveSeeds.flatMap(a => expandAnchorSynonyms(a, options.extraSynonyms))),
  );
  const expandedNegative = Array.from(
    new Set(negativeSeeds.flatMap(a => expandAnchorSynonyms(a, options.extraSynonyms))),
  );

  // Step 4 — Derivative lookup
  const derivativeKey = normaliseDerivativeKey(options.derivative);
  const profile = DERIVATIVE_OVERRIDE_REGISTRY[derivativeKey] ?? DERIVATIVE_OVERRIDE_REGISTRY.default;

  // Step 5 — Strip stripTerms (only when relevant persona domain has content)
  const domainHasContent: Record<OverrideDomain, boolean> = {
    clothing: !!personaClothing,
    anchors: expandedPositive.length > 0 || expandedNegative.length > 0,
    architecture: !!personaArchitecture,
    decor: !!personaDecor,
    aesthetic: !!personaAesthetic,
    art_style: !!personaArt,
    makeup: !!personaMakeup,
    mood: !!personaMood,
    pose: !!personaPose,
    lighting: !!personaLighting,
    atmosphere: !!personaAtmosphere,
  };
  const activeDomains = profile.personaDomains.filter(d => domainHasContent[d]);

  let modifiedPrompt = blendedDirective;
  const stripped: string[] = [];

  if (activeDomains.length > 0 && profile.stripTerms.length > 0) {
    for (const term of profile.stripTerms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'gi');
      if (re.test(modifiedPrompt)) {
        stripped.push(term);
        modifiedPrompt = modifiedPrompt.replace(re, '[OVERRIDDEN BY PERSONA]');
      }
    }
  }

  // Step 5b — V35.0 : mood + pose dimension-phrase strip (replaces derivative vocab)
  const NEW_DIMS: Array<{ domain: 'mood' | 'pose' | 'lighting' | 'atmosphere'; value: string }> = [
    { domain: 'lighting', value: personaLighting },
    { domain: 'atmosphere', value: personaAtmosphere },
    { domain: 'mood', value: personaMood },
    { domain: 'pose', value: personaPose },
  ];
  for (const { domain, value } of NEW_DIMS) {
    if (!value || !domainHasContent[domain]) continue;
    const blendDim = DOMAIN_TO_BLEND_DIM[domain];
    if (!blendDim) continue;
    const vocabPhrase = getDimensionVocab(derivativeKey, blendDim);
    if (!vocabPhrase) continue;
    const escaped = vocabPhrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'gi');
    if (re.test(modifiedPrompt)) {
      stripped.push(vocabPhrase);
      modifiedPrompt = modifiedPrompt.replace(re, '[OVERRIDDEN BY PERSONA]');
    }
  }

  // Step 5c — V35.1 : negative_anchors strip from derivative vocabulary.
  // Terms forbidden by the persona are also purged from the blended prompt,
  // not just forwarded to negative_prompt. Mirrors Step 5 word-boundary pattern.
  if (expandedNegative.length > 0) {
    for (const neg of expandedNegative) {
      const escaped = neg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`\\b${escaped}\\b`, 'gi');
      if (re.test(modifiedPrompt)) {
        stripped.push(neg);
        modifiedPrompt = modifiedPrompt.replace(re, '[OVERRIDDEN BY PERSONA]');
      }
    }
  }

  // Master Canvas (P2 / F4) — append override into outpainting zones, no destructive strip
  if (options.masterCanvasContext?.active) {
    const mcLines: string[] = [];
    if (personaArchitecture) mcLines.push(`OUTPAINTING ARCHITECTURE MUST MATCH PERSONA: ${personaArchitecture}`);
    if (personaDecor) mcLines.push(`OUTPAINTING DECOR MUST MATCH PERSONA: ${personaDecor}`);
    if (mcLines.length > 0) {
      modifiedPrompt = `${modifiedPrompt}\n\n[MASTER CANVAS PERSONA APPEND]\n${mcLines.join('\n')}\n[END MASTER CANVAS PERSONA APPEND]`;
    }
  }

  // Step 6 — Append TAIL (V29 pattern, E4)
  const tail = buildPersonaOverrideTail({
    personaName: personaContext.characterName || 'Subject',
    styleMatrix: sm,
    expandedPositive,
    expandedNegative,
    appendOverrides: profile.appendOverrides,
  });

  const overriddenPrompt = tail
    ? `${modifiedPrompt}\n\n${tail}`
    : modifiedPrompt;

  // Step 7 — Compose result
  const kept: string[] = [];
  if (personaClothing) kept.push('clothing');
  if (personaArchitecture) kept.push('architecture');
  if (personaDecor) kept.push('decor');
  if (personaAesthetic) kept.push('aesthetic');
  if (personaArt) kept.push('art_style');
  if (personaMakeup) kept.push('makeup');
  if (personaMood) kept.push('mood');
  if (personaPose) kept.push('pose');
  if (personaLighting) kept.push('lighting');
  if (personaAtmosphere) kept.push('atmosphere');

  if (isPersonaOverrideDebug()) {
    console.log(`[PERSONA_OVERRIDE] derivative=${derivativeKey} stripped=${stripped.length} kept=[${kept.join(',')}] negatives+${expandedNegative.length}`);
  }

  return {
    overriddenPrompt,
    applied: true,
    stripped,
    kept,
    tail,
    negativePromptAdditions: expandedNegative,
  };
}

// ─── Test-only exports (for parametrized E4 suite) ──────────────────────────

export const __TEST_ONLY__ = {
  DERIVATIVE_OVERRIDE_REGISTRY,
  SYNONYM_MAP,
  normaliseDerivativeKey,
  buildPersonaOverrideTail,
};

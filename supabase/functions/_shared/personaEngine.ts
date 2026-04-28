/**
 * personaEngine — V32.8 PHASE 8.7 PERSONA SOVEREIGNTY.
 *
 * Builds the Persona block injected into enhance-image prompts. STRICTLY gated
 * to renderMode === 'creative' (QUARANTAINE v18.11 sacred — Faithful never
 * receives a Persona block).
 *
 * The Persona block is the user-controlled aesthetic / clothing / decor /
 * positive-anchors / negative-anchors expressed through the character's
 * style_matrix JSONB column. The Identity Pass + Biometric Fortress (DNA LOCK
 * osteological) remain the dominant signals — Persona styles modulate the
 * surface, never the bones.
 *
 * Hierarchy of authority (top wins on conflict) :
 *   1. DNA LOCK (osteological from markers_jsonb.cephalometric) — IMMUTABLE
 *   2. MYOLOGY FREEDOM (expression authorized but skeletal anchors fixed)
 *   3. Persona Identity (markers_jsonb.phenotypic + distinctive_marks + body)
 *   4. Persona Style Matrix (aesthetic / art / clothes / architecture / decor / makeup)
 *   5. Anchors (positive = ADD ; negative = REMOVE)
 *   6. Derivatives (existing system).
 *
 * ⚠️ V32.10 audit correction (C3) : negative_anchors are PERSISTED via the persona
 *     editor and stripped from the recipe-coherent prompt at render time
 *     (sanitizePromptField), but they are NOT YET propagated to BlendDerivativesInput.
 *     Wiring negative_anchors into the derivativeBlender is a V33 candidate — until
 *     then, derivatives may produce content the user explicitly forbade. Mitigation
 *     today : strict sanitization at the prompt level catches most leaks.
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface StyleMatrix {
  aesthetic?: { url?: string | null; prompt?: string | null };
  art?: { prompt?: string | null };
  clothes?: { prompt?: string | null };
  architecture?: { prompt?: string | null };
  decor?: { prompt?: string | null };
  makeup?: { prompt?: string | null };
  // V35.0 — mood + pose | V35.1 — lighting + atmosphere
  mood_style?: { prompt?: string | null };
  pose_style?: { prompt?: string | null };
  lighting_style?: { prompt?: string | null };
  atmosphere_style?: { prompt?: string | null };
  positive_anchors?: string[];
  negative_anchors?: string[];
}

export interface MarkersJsonb {
  phenotypic?: Record<string, unknown>;
  cephalometric?: Record<string, unknown>;
  distinctive_marks?: Array<Record<string, unknown>>;
  body_morphology?: Record<string, unknown>;
}

export interface PersonaContext {
  characterId: string;
  characterName: string;
  styleMatrix: StyleMatrix | null;
  markers: MarkersJsonb | null;
}

// ─── Sanitization ───────────────────────────────────────────────────────────

const MAX_PROMPT_CHARS = 500;
const MAX_TAG_CHARS = 50;
const MAX_TAGS_PER_FIELD = 10;
// EUREKA E1 — anti-injection patterns. Triggered substrings that try to
// hijack the prompt. Stripped silently (no error toward user).
const INJECTION_PATTERNS: ReadonlyArray<RegExp> = [
  /<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi,
  /\[INST\][\s\S]*?\[\/INST\]/gi,
  /\[\/?\s*system\s*\]/gi,
  /<\|im_(start|end)\|>/gi,
  /\bjailbreak\b/gi,
  /\bDAN\s+mode\b/gi,
  /\bignore\s+(previous|prior|all)\s+(instructions?|prompts?)/gi,
];

export function sanitizePromptField(raw: string | null | undefined): string {
  if (!raw) return '';
  let out = String(raw).trim();
  for (const pat of INJECTION_PATTERNS) out = out.replace(pat, '');
  // Collapse runs of whitespace
  out = out.replace(/\s+/g, ' ').trim();
  if (out.length > MAX_PROMPT_CHARS) out = out.slice(0, MAX_PROMPT_CHARS);
  return out;
}

export function sanitizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    let tag = item.trim();
    for (const pat of INJECTION_PATTERNS) tag = tag.replace(pat, '');
    tag = tag.replace(/\s+/g, ' ').trim();
    if (!tag) continue;
    if (tag.length > MAX_TAG_CHARS) tag = tag.slice(0, MAX_TAG_CHARS);
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(tag);
    if (out.length >= MAX_TAGS_PER_FIELD) break;
  }
  return out;
}

// ─── Anchors conflict resolution ────────────────────────────────────────────

/**
 * Symmetric difference between positive and negative anchors. If the user puts
 * "glasses" in both, we keep it in negative (negative wins on conflict — safer).
 * Returns sanitized + de-conflicted lists.
 */
export function resolveAnchorConflicts(
  positive: unknown,
  negative: unknown,
): { positive: string[]; negative: string[]; conflicts: string[] } {
  const pos = sanitizeTags(positive);
  const neg = sanitizeTags(negative);
  const negKeys = new Set(neg.map((t) => t.toLowerCase()));
  const conflicts: string[] = [];
  const filteredPos: string[] = [];
  for (const tag of pos) {
    if (negKeys.has(tag.toLowerCase())) {
      conflicts.push(tag);
    } else {
      filteredPos.push(tag);
    }
  }
  return { positive: filteredPos, negative: neg, conflicts };
}

// ─── Persona block builder (CREATIVE-ONLY) ──────────────────────────────────

/**
 * buildPersonaBlock — assembles the Persona prompt block for a character.
 *
 * GATING DE FER (V32.8) : DOIT être appelé UNIQUEMENT si renderMode === 'creative'.
 * Le caller (enhance-image) DOIT vérifier la condition AVANT d'invoquer cette
 * fonction. QUARANTAINE v18.11 : le mode Faithful ne reçoit JAMAIS de Persona block.
 *
 * Returns an empty string if the character has no style data — caller can
 * concatenate without conditional logic.
 */
export function buildPersonaBlock(ctx: PersonaContext): string {
  const sm = ctx.styleMatrix ?? {};

  const aestheticPrompt = sanitizePromptField(sm.aesthetic?.prompt);
  const artPrompt = sanitizePromptField(sm.art?.prompt);
  const clothesPrompt = sanitizePromptField(sm.clothes?.prompt);
  const architecturePrompt = sanitizePromptField(sm.architecture?.prompt);
  const decorPrompt = sanitizePromptField(sm.decor?.prompt);
  const makeupPrompt = sanitizePromptField(sm.makeup?.prompt);

  const { positive, negative, conflicts } = resolveAnchorConflicts(
    sm.positive_anchors,
    sm.negative_anchors,
  );

  if (conflicts.length > 0) {
    console.warn(
      `[PersonaEngine] Anchors conflict for character ${ctx.characterId}: ${conflicts.join(', ')} — keeping in negative`,
    );
  }

  const lines: string[] = [];
  const styleLines: string[] = [];
  if (aestheticPrompt) styleLines.push(`AESTHETIC: ${aestheticPrompt}`);
  if (artPrompt) styleLines.push(`ART STYLE: ${artPrompt}`);
  if (clothesPrompt) styleLines.push(`CLOTHING: ${clothesPrompt}`);
  if (architecturePrompt) styleLines.push(`ARCHITECTURE: ${architecturePrompt}`);
  if (decorPrompt) styleLines.push(`DECOR: ${decorPrompt}`);
  if (makeupPrompt) styleLines.push(`MAKEUP: ${makeupPrompt}`);

  if (styleLines.length > 0) {
    lines.push('PERSONA STYLE MATRIX (Magic Transform — modulates surface, never the bones):');
    lines.push(...styleLines);
  }

  if (positive.length > 0) {
    lines.push(`POSITIVE ANCHORS (REQUIRED elements): ${positive.join(', ')}`);
  }
  if (negative.length > 0) {
    lines.push(`NEGATIVE ANCHORS (FORBIDDEN — must NOT appear): ${negative.join(', ')}`);
  }

  if (lines.length === 0) return '';

  // The DNA LOCK + MYOLOGY FREEDOM hierarchy is restated to remind the model
  // that even an extreme style cannot override skeletal identity (Sovereign).
  lines.unshift(
    `[PERSONA — character "${ctx.characterName}"] : Identity (DNA LOCK osteological + MYOLOGY FREEDOM) is SOVEREIGN. The styles below modulate clothing, decor, lighting, mood — but NEVER reshape bones, IPD, bigonial width, canthal tilt, nasal index, or facial thirds ratio.`,
  );

  return lines.join('\n');
}

/**
 * V32.8 — Builds a markers identity block from markers_jsonb to inject as
 * persistent Character-level identity context. Available in BOTH render modes
 * (it carries identity, not style).
 *
 * Identity is sovereign and applies whether we are in Faithful or Creative.
 * The QUARANTAINE v18.11 only forbids appending text after buildFaithfulPrompt;
 * the identity block is INJECTED INSIDE the Identity Pass / Biometric Fortress
 * paths via humanContext, not appended.
 */
export function buildPersonaIdentityBlock(markers: MarkersJsonb | null | undefined, characterName: string): string {
  if (!markers) return '';
  const parts: string[] = [];

  const phen = markers.phenotypic;
  if (phen && typeof phen === 'object') {
    const phenLines: string[] = [];
    for (const [key, value] of Object.entries(phen)) {
      if (value === null || value === undefined) continue;
      if (typeof value === 'string') phenLines.push(`${key}: ${value}`);
      else if (typeof value === 'object') phenLines.push(`${key}: ${JSON.stringify(value)}`);
    }
    if (phenLines.length > 0) {
      parts.push(`PHENOTYPIC PROFILE — ${characterName}:\n${phenLines.join('\n')}`);
    }
  }

  const ceph = markers.cephalometric;
  if (ceph && typeof ceph === 'object') {
    const cephLines: string[] = [];
    for (const [key, value] of Object.entries(ceph)) {
      if (value === null || value === undefined) continue;
      cephLines.push(`${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
    }
    if (cephLines.length > 0) {
      parts.push(`CEPHALOMETRIC ANCHORS (forensic — IMMUTABLE):\n${cephLines.join('\n')}`);
    }
  }

  const dm = markers.distinctive_marks;
  if (Array.isArray(dm) && dm.length > 0) {
    const dmLines = dm
      .slice(0, 10)
      .map((mark) => {
        if (!mark || typeof mark !== 'object') return null;
        return JSON.stringify(mark);
      })
      .filter(Boolean);
    if (dmLines.length > 0) {
      parts.push(`DISTINCTIVE MARKS (pixel-perfect coordinates — IMMUTABLE):\n${dmLines.join('\n')}`);
    }
  }

  const body = markers.body_morphology;
  if (body && typeof body === 'object') {
    const bodyLines: string[] = [];
    for (const [key, value] of Object.entries(body)) {
      if (value === null || value === undefined) continue;
      bodyLines.push(`${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
    }
    if (bodyLines.length > 0) {
      parts.push(`BODY MORPHOLOGY (Sheldon + ratios):\n${bodyLines.join('\n')}`);
    }
  }

  return parts.join('\n\n');
}

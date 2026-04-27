/**
 * personaExtractor — V32.10 PHASE 8.7 PERSONA SOVEREIGNTY (population pipeline).
 *
 * Closes the gap V32.8 left open : the migration `20260428` created the
 * `markers_jsonb` column on `characters`, but no code path ever wrote to it.
 * This module bridges :
 *   1) buildPersonaExtractionPrompt() — JSON schema appended to Gemini prompt
 *      requesting the 25+ phenotypic / cephalometric / distinctive / body
 *      dimensions per upload.
 *   2) parsePersonaFromAnalysis() — extracts + validates + sanitizes the new
 *      fields from the Gemini response. Tolerates partial / missing / wrong-type
 *      entries (returns null per-field instead of throwing).
 *   3) mergeMarkersJsonb() — merges the freshly-detected markers with the
 *      previously persisted markers_jsonb. Last-write-wins per scalar field ;
 *      distinctive_marks are de-duplicated by (type + region + precision).
 *
 * RGPD : all values are categorical pseudo-anonymized (no embedding, no
 * pixel coordinates). Aligned with Privacy Policy v1.3 (Art. 9(2)(a)
 * explicit consent + Art. 5(1)(c) data minimization via soft-cap).
 */

// ─── Types ──────────────────────────────────────────────────────────────────

export interface PhenotypicProfile {
  face_shape?: string | null;
  forehead?: { height?: string | null; width?: string | null } | null;
  eyebrows?: { shape?: string | null; density?: string | null } | null;
  eyes?: { shape?: string | null; color_hex?: string | null } | null;
  nose?: { shape?: string | null; width?: string | null; tip?: string | null } | null;
  lips?: { fullness?: string | null; shape?: string | null } | null;
  cheekbones?: string | null;
  chin?: { shape?: string | null } | null;
  jawline?: string | null;
  skin?: { fitzpatrick?: string | null; ita?: number | null; undertone?: string | null } | null;
  hair?: { color_hex?: string | null; walker_class?: string | null; hairline?: string | null } | null;
  facial_hair?: { density?: string | null; style?: string | null } | null;
}

export interface CephalometricProfile {
  facial_thirds?: { upper?: string | null; middle?: string | null; lower?: string | null } | null;
  bigonial_relative?: string | null;
  ipd_relative?: string | null;
  canthal_tilt?: string | null;
  nasal_index?: string | null;
  mandibular_plane?: string | null;
}

export interface DistinctiveMark {
  type: string;
  position: { region: string; precision: string };
  size: string;
}

export interface BodyMorphology {
  somatotype?: { ectomorph?: number | null; mesomorph?: number | null; endomorph?: number | null } | null;
  shoulder_hip_ratio?: string | null;
  build?: string | null;
}

export interface MarkersJsonb {
  phenotypic?: PhenotypicProfile | null;
  cephalometric?: CephalometricProfile | null;
  distinctive_marks?: DistinctiveMark[] | null;
  body_morphology?: BodyMorphology | null;
}

// ─── Allowed enums (anti-hallucination guard) ───────────────────────────────

const FACE_SHAPES = ['oval', 'round', 'square', 'oblong', 'heart', 'diamond', 'triangular'] as const;
const FOREHEAD_HEIGHT = ['low', 'medium', 'high'] as const;
const FOREHEAD_WIDTH = ['narrow', 'medium', 'wide'] as const;
const EYEBROW_SHAPE = ['straight', 'arched', 's-curve', 'round'] as const;
const EYEBROW_DENSITY = ['thin', 'medium', 'thick', 'bushy'] as const;
const EYE_SHAPE = ['almond', 'round', 'hooded', 'monolid', 'upturned', 'downturned'] as const;
const NOSE_SHAPE = ['roman', 'greek', 'nubian', 'hawk', 'snub', 'button', 'aquiline', 'hooked'] as const;
const NOSE_WIDTH = ['narrow', 'medium', 'wide'] as const;
const NOSE_TIP = ['rounded', 'pointed', 'upturned', 'drooping'] as const;
const LIPS_FULLNESS = ['thin', 'medium', 'full', 'asymmetric'] as const;
const LIPS_SHAPE = ['bow', 'straight', 'heart-shaped'] as const;
const CHEEKBONES = ['low', 'medium', 'high'] as const;
const CHIN_SHAPE = ['pointed', 'rounded', 'square', 'cleft', 'double', 'recessed'] as const;
const JAWLINE = ['defined', 'soft', 'square', 'rounded'] as const;
const FITZPATRICK = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;
const UNDERTONE = ['warm', 'cool', 'neutral'] as const;
const WALKER_CLASS = ['1A', '1B', '1C', '2A', '2B', '2C', '3A', '3B', '3C', '4A', '4B', '4C'] as const;
const HAIRLINE = ['receding', 'widow_peak', 'straight', 'round', 'low', 'high'] as const;
const FACIAL_HAIR_DENSITY = ['none', 'stubble', 'short', 'medium', 'full'] as const;
const TERTILE = ['short', 'balanced', 'long'] as const;
const RELATIVE_NMW = ['narrow', 'medium', 'wide'] as const;
const RELATIVE_IPD = ['narrow', 'average', 'wide'] as const;
const CANTHAL_TILT = ['positive', 'neutral', 'negative'] as const;
const NASAL_INDEX = ['narrow', 'mesorrhine', 'platyrrhine'] as const;
const MANDIBULAR_PLANE = ['low_angle', 'average', 'high_angle'] as const;
const MARK_TYPE = ['mole', 'freckle', 'scar', 'birthmark', 'vitiligo', 'tattoo', 'piercing'] as const;
const MARK_REGION = ['forehead', 'left_cheek', 'right_cheek', 'nose', 'chin', 'left_jaw', 'right_jaw', 'neck'] as const;
const MARK_PRECISION = ['top', 'center', 'bottom'] as const;
const MARK_SIZE = ['small', 'medium', 'large'] as const;
const SHOULDER_HIP = ['narrow', 'balanced', 'wide'] as const;
const BUILD = ['slim', 'athletic', 'average', 'stocky', 'heavy'] as const;

const MAX_DISTINCTIVE_MARKS = 10;

// ─── Helpers ────────────────────────────────────────────────────────────────

function pickEnum<T extends readonly string[]>(value: unknown, allowed: T): T[number] | null {
  if (typeof value !== 'string') return null;
  const lower = value.toLowerCase().replace(/\s+/g, '_').replace(/-/g, '-');
  // Try exact match first, then case-insensitive
  if ((allowed as readonly string[]).includes(value)) return value as T[number];
  const found = (allowed as readonly string[]).find((a) => a.toLowerCase() === lower);
  return (found as T[number]) ?? null;
}

function pickHexColor(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) return trimmed;
  return null;
}

function pickBoundedNumber(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

// ─── Prompt builder ─────────────────────────────────────────────────────────

/**
 * Returns a text block to APPEND to the existing analyze-image Gemini prompt.
 * Asks Gemini to ALSO return a `persona_profile` JSON object alongside the
 * other fields it already produces. Categorical-only (no pixel coords, no
 * embeddings — RGPD-safe).
 */
export function buildPersonaExtractionPrompt(): string {
  return `

[PERSONA PROFILE EXTRACTION — V32.10 PHASE 8.7]
If a human face is visible in the image, ADD the following key to your JSON
response (alongside detected_skin_tone, recipes, etc.) :

  "persona_profile": {
    "phenotypic": {
      "face_shape": "<one of: ${FACE_SHAPES.join(' | ')}>",
      "forehead": { "height": "<${FOREHEAD_HEIGHT.join(' | ')}>", "width": "<${FOREHEAD_WIDTH.join(' | ')}>" },
      "eyebrows": { "shape": "<${EYEBROW_SHAPE.join(' | ')}>", "density": "<${EYEBROW_DENSITY.join(' | ')}>" },
      "eyes": { "shape": "<${EYE_SHAPE.join(' | ')}>", "color_hex": "#RRGGBB hex of iris" },
      "nose": { "shape": "<${NOSE_SHAPE.join(' | ')}>", "width": "<${NOSE_WIDTH.join(' | ')}>", "tip": "<${NOSE_TIP.join(' | ')}>" },
      "lips": { "fullness": "<${LIPS_FULLNESS.join(' | ')}>", "shape": "<${LIPS_SHAPE.join(' | ')}>" },
      "cheekbones": "<${CHEEKBONES.join(' | ')}>",
      "chin": { "shape": "<${CHIN_SHAPE.join(' | ')}>" },
      "jawline": "<${JAWLINE.join(' | ')}>",
      "skin": { "fitzpatrick": "<${FITZPATRICK.join(' | ')}>", "ita": <Individual Typology Angle 0-100>, "undertone": "<${UNDERTONE.join(' | ')}>" },
      "hair": { "color_hex": "#RRGGBB", "walker_class": "<${WALKER_CLASS.join(' | ')}>", "hairline": "<${HAIRLINE.join(' | ')}>" },
      "facial_hair": { "density": "<${FACIAL_HAIR_DENSITY.join(' | ')}>", "style": "free text e.g. clean shaven / goatee / beard" }
    },
    "cephalometric": {
      "facial_thirds": { "upper": "<${TERTILE.join(' | ')}>", "middle": "<${TERTILE.join(' | ')}>", "lower": "<${TERTILE.join(' | ')}>" },
      "bigonial_relative": "<${RELATIVE_NMW.join(' | ')}>",
      "ipd_relative": "<${RELATIVE_IPD.join(' | ')}>",
      "canthal_tilt": "<${CANTHAL_TILT.join(' | ')}>",
      "nasal_index": "<${NASAL_INDEX.join(' | ')}>",
      "mandibular_plane": "<${MANDIBULAR_PLANE.join(' | ')}>"
    },
    "distinctive_marks": [
      { "type": "<${MARK_TYPE.join(' | ')}>", "position": { "region": "<${MARK_REGION.join(' | ')}>", "precision": "<${MARK_PRECISION.join(' | ')}>" }, "size": "<${MARK_SIZE.join(' | ')}>" }
    ],
    "body_morphology": {
      "somatotype": { "ectomorph": <1-7>, "mesomorph": <1-7>, "endomorph": <1-7> },
      "shoulder_hip_ratio": "<${SHOULDER_HIP.join(' | ')}>",
      "build": "<${BUILD.join(' | ')}>"
    }
  }

RULES :
- All values must be categorical from the allowed enum lists. Reject hallucinations.
- For fields you cannot determine confidently, use null instead of guessing.
- distinctive_marks is OPTIONAL — only include marks that are clearly visible (moles, freckles, scars, birthmarks, tattoos, piercings). Max 10 entries.
- For non-human images (objects, food, architecture, animals), set "persona_profile": null.
- All categorical : zero pixel coordinates, zero embeddings. RGPD-safe.
[END PERSONA PROFILE EXTRACTION]
`.trim();
}

// ─── Parser + validator ─────────────────────────────────────────────────────

function parsePhenotypic(raw: unknown): PhenotypicProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const phen: PhenotypicProfile = {
    face_shape: pickEnum(r.face_shape, FACE_SHAPES),
    forehead: r.forehead && typeof r.forehead === 'object' ? {
      height: pickEnum((r.forehead as Record<string, unknown>).height, FOREHEAD_HEIGHT),
      width: pickEnum((r.forehead as Record<string, unknown>).width, FOREHEAD_WIDTH),
    } : null,
    eyebrows: r.eyebrows && typeof r.eyebrows === 'object' ? {
      shape: pickEnum((r.eyebrows as Record<string, unknown>).shape, EYEBROW_SHAPE),
      density: pickEnum((r.eyebrows as Record<string, unknown>).density, EYEBROW_DENSITY),
    } : null,
    eyes: r.eyes && typeof r.eyes === 'object' ? {
      shape: pickEnum((r.eyes as Record<string, unknown>).shape, EYE_SHAPE),
      color_hex: pickHexColor((r.eyes as Record<string, unknown>).color_hex),
    } : null,
    nose: r.nose && typeof r.nose === 'object' ? {
      shape: pickEnum((r.nose as Record<string, unknown>).shape, NOSE_SHAPE),
      width: pickEnum((r.nose as Record<string, unknown>).width, NOSE_WIDTH),
      tip: pickEnum((r.nose as Record<string, unknown>).tip, NOSE_TIP),
    } : null,
    lips: r.lips && typeof r.lips === 'object' ? {
      fullness: pickEnum((r.lips as Record<string, unknown>).fullness, LIPS_FULLNESS),
      shape: pickEnum((r.lips as Record<string, unknown>).shape, LIPS_SHAPE),
    } : null,
    cheekbones: pickEnum(r.cheekbones, CHEEKBONES),
    chin: r.chin && typeof r.chin === 'object' ? {
      shape: pickEnum((r.chin as Record<string, unknown>).shape, CHIN_SHAPE),
    } : null,
    jawline: pickEnum(r.jawline, JAWLINE),
    skin: r.skin && typeof r.skin === 'object' ? {
      fitzpatrick: pickEnum((r.skin as Record<string, unknown>).fitzpatrick, FITZPATRICK),
      ita: pickBoundedNumber((r.skin as Record<string, unknown>).ita, 0, 100),
      undertone: pickEnum((r.skin as Record<string, unknown>).undertone, UNDERTONE),
    } : null,
    hair: r.hair && typeof r.hair === 'object' ? {
      color_hex: pickHexColor((r.hair as Record<string, unknown>).color_hex),
      walker_class: pickEnum((r.hair as Record<string, unknown>).walker_class, WALKER_CLASS),
      hairline: pickEnum((r.hair as Record<string, unknown>).hairline, HAIRLINE),
    } : null,
    facial_hair: r.facial_hair && typeof r.facial_hair === 'object' ? {
      density: pickEnum((r.facial_hair as Record<string, unknown>).density, FACIAL_HAIR_DENSITY),
      style: typeof (r.facial_hair as Record<string, unknown>).style === 'string'
        ? String((r.facial_hair as Record<string, unknown>).style).slice(0, 50) : null,
    } : null,
  };
  return phen;
}

function parseCephalometric(raw: unknown): CephalometricProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  return {
    facial_thirds: r.facial_thirds && typeof r.facial_thirds === 'object' ? {
      upper: pickEnum((r.facial_thirds as Record<string, unknown>).upper, TERTILE),
      middle: pickEnum((r.facial_thirds as Record<string, unknown>).middle, TERTILE),
      lower: pickEnum((r.facial_thirds as Record<string, unknown>).lower, TERTILE),
    } : null,
    bigonial_relative: pickEnum(r.bigonial_relative, RELATIVE_NMW),
    ipd_relative: pickEnum(r.ipd_relative, RELATIVE_IPD),
    canthal_tilt: pickEnum(r.canthal_tilt, CANTHAL_TILT),
    nasal_index: pickEnum(r.nasal_index, NASAL_INDEX),
    mandibular_plane: pickEnum(r.mandibular_plane, MANDIBULAR_PLANE),
  };
}

function parseDistinctiveMarks(raw: unknown): DistinctiveMark[] {
  if (!Array.isArray(raw)) return [];
  const out: DistinctiveMark[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const type = pickEnum(r.type, MARK_TYPE);
    const pos = r.position && typeof r.position === 'object' ? r.position as Record<string, unknown> : null;
    const region = pos ? pickEnum(pos.region, MARK_REGION) : null;
    const precision = pos ? pickEnum(pos.precision, MARK_PRECISION) : null;
    const size = pickEnum(r.size, MARK_SIZE);
    if (type && region && precision && size) {
      out.push({ type, position: { region, precision }, size });
      if (out.length >= MAX_DISTINCTIVE_MARKS) break;
    }
  }
  return out;
}

function parseBodyMorphology(raw: unknown): BodyMorphology | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  return {
    somatotype: r.somatotype && typeof r.somatotype === 'object' ? {
      ectomorph: pickBoundedNumber((r.somatotype as Record<string, unknown>).ectomorph, 1, 7),
      mesomorph: pickBoundedNumber((r.somatotype as Record<string, unknown>).mesomorph, 1, 7),
      endomorph: pickBoundedNumber((r.somatotype as Record<string, unknown>).endomorph, 1, 7),
    } : null,
    shoulder_hip_ratio: pickEnum(r.shoulder_hip_ratio, SHOULDER_HIP),
    build: pickEnum(r.build, BUILD),
  };
}

/**
 * Extracts + validates the persona_profile section from a Gemini analysis
 * response. Returns null if the response did not include a persona_profile,
 * or if the input is non-human (Gemini was instructed to return null in that
 * case).
 */
export function parsePersonaFromAnalysis(rawResult: unknown): MarkersJsonb | null {
  if (!rawResult || typeof rawResult !== 'object') return null;
  const wrapper = (rawResult as Record<string, unknown>).persona_profile;
  if (!wrapper || typeof wrapper !== 'object') return null;
  const r = wrapper as Record<string, unknown>;
  const out: MarkersJsonb = {
    phenotypic: parsePhenotypic(r.phenotypic),
    cephalometric: parseCephalometric(r.cephalometric),
    distinctive_marks: parseDistinctiveMarks(r.distinctive_marks),
    body_morphology: parseBodyMorphology(r.body_morphology),
  };
  return out;
}

// ─── Merger ─────────────────────────────────────────────────────────────────

/**
 * Merges freshly-detected markers into existing markers_jsonb.
 * Strategy : last-write-wins per scalar field (the latest Gemini output is
 * trusted to be more accurate than older ones, which were taken in less
 * favorable lighting/angle conditions). distinctive_marks union by
 * (type + region + precision) — repeated marks across uploads strengthen
 * the persona, never duplicate.
 *
 * Future iteration : majority-vote per dim over a 5-window (like
 * recent_detections for skin/gender/age). Punted to v32.11 for time.
 */
export function mergeMarkersJsonb(
  existing: MarkersJsonb | null | undefined,
  fresh: MarkersJsonb | null | undefined,
): MarkersJsonb {
  if (!fresh) return existing ?? {};
  const existingMarks = (existing?.distinctive_marks ?? []) as DistinctiveMark[];
  const freshMarks = (fresh.distinctive_marks ?? []) as DistinctiveMark[];
  const seen = new Set<string>();
  const mergedMarks: DistinctiveMark[] = [];
  // Existing first (preserve historical detections), then fresh
  for (const m of [...existingMarks, ...freshMarks]) {
    const key = `${m.type}|${m.position.region}|${m.position.precision}`;
    if (seen.has(key)) continue;
    seen.add(key);
    mergedMarks.push(m);
    if (mergedMarks.length >= MAX_DISTINCTIVE_MARKS) break;
  }

  return {
    phenotypic: fresh.phenotypic ?? existing?.phenotypic ?? null,
    cephalometric: fresh.cephalometric ?? existing?.cephalometric ?? null,
    distinctive_marks: mergedMarks,
    body_morphology: fresh.body_morphology ?? existing?.body_morphology ?? null,
  };
}

/**
 * personaOverride_test — V33.0 PERSONA SOVEREIGNTY release-gate suite (T8/F11).
 *
 * Mandatory for V33.0 launch (cf. AUDIT_CHARACTER_LEAK_PERSONA_VS_DERIVATIVE_2026-04-27.md).
 * 6 acceptance scenarios + 24 parametrized cases (6 derivatives × 4 persona domains)
 * + flag-off backward compat smoke test.
 *
 * Run: deno test supabase/functions/_shared/personaOverride_test.ts --allow-env --allow-read --allow-net=none
 */

import { assert, assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  applyPersonaOverride,
  expandAnchorSynonyms,
  mergeNegativePrompts,
  __TEST_ONLY__,
  type PersonaOverrideContext,
} from "./personaOverride.ts";
import type { StyleMatrix } from "./personaEngine.ts";

// ─── Fixtures ───────────────────────────────────────────────────────────────

const motoGpPersona: PersonaOverrideContext = {
  characterId: "test-motogp",
  characterName: "MotoGP Rider",
  styleMatrix: {
    clothes: { prompt: "leather racing jacket and tracksuit pants" },
    aesthetic: { url: null, prompt: "raw motorsport aesthetic" },
    art: { prompt: "" },
    architecture: { prompt: "motorcycle garage with tools" },
    decor: { prompt: "" },
    makeup: { prompt: "" },
    positive_anchors: ["motorcycle", "helmet"],
    negative_anchors: ["wedding gown", "tuxedo"],
  },
};

const emptyPersona: PersonaOverrideContext = {
  characterId: "empty",
  characterName: "Empty",
  styleMatrix: null,
};

const fragmentaryPersona: PersonaOverrideContext = {
  characterId: "frag",
  characterName: "Frag",
  styleMatrix: {
    aesthetic: { url: null, prompt: "" },
    art: { prompt: "" },
    clothes: { prompt: "" },
    architecture: { prompt: "" },
    decor: { prompt: "" },
    makeup: { prompt: "" },
    positive_anchors: [],
    negative_anchors: [],
  },
};

const samplePromptWedding =
  "💒 WEDDING PORTRAIT TRANSFORMATION: Transform attire to wedding gown / tuxedo, romantic chapel backdrop, golden hour lighting.";

// ─── A — Faithful quarantine ────────────────────────────────────────────────

Deno.test("A — Faithful quarantine: renderMode=faithful returns input unchanged", () => {
  const out = applyPersonaOverride(samplePromptWedding, motoGpPersona, {
    renderMode: "faithful",
    derivative: "wedding",
  });
  assertEquals(out.applied, false);
  assertEquals(out.overriddenPrompt, samplePromptWedding);
  assertEquals(out.stripped.length, 0);
  assertEquals(out.tail, "");
});

// ─── B — Creative: MotoGP Rider vs Wedding (acceptance test main) ───────────

Deno.test("B — Creative MotoGP vs Wedding: clothing wins, gown stripped, motorcycle in TAIL", () => {
  const out = applyPersonaOverride(samplePromptWedding, motoGpPersona, {
    renderMode: "creative",
    derivative: "wedding",
  });
  assert(out.applied);
  // Wedding clothing terms must be neutralised
  assert(out.stripped.includes("wedding gown"), `Expected 'wedding gown' stripped, got: ${out.stripped.join(",")}`);
  assert(out.stripped.includes("tuxedo"), `Expected 'tuxedo' stripped, got: ${out.stripped.join(",")}`);
  // Persona clothing must dominate the TAIL (CAPS)
  assertStringIncludes(out.tail, "CLOTHING IS ");
  assertStringIncludes(out.overriddenPrompt, "[OVERRIDDEN BY PERSONA]");
  // Required elements (anchors) must appear in TAIL
  assertStringIncludes(out.tail, "MOTORCYCLE");
  assertStringIncludes(out.tail, "HELMET");
  // FORBIDDEN must contain expanded synonyms
  assertStringIncludes(out.tail, "FORBIDDEN");
});

// ─── C — Negative anchors expansion + merge ─────────────────────────────────

Deno.test("C — expandAnchorSynonyms: 'wedding gown' expands to bridal/white/robe variants", () => {
  const expanded = expandAnchorSynonyms("wedding gown");
  assert(expanded.includes("wedding gown"));
  assert(expanded.includes("bridal dress"));
  assert(expanded.includes("white wedding dress"));
  assert(expanded.includes("robe de mariée"));
});

Deno.test("C — expandAnchorSynonyms: extraSynonyms (V33.1 Gemini cache) merges correctly", () => {
  const extra = { "post-apocalyptic veil": ["wasteland headpiece", "dystopian veil"] };
  const expanded = expandAnchorSynonyms("post-apocalyptic veil", extra);
  assert(expanded.includes("post-apocalyptic veil"));
  assert(expanded.includes("wasteland headpiece"));
  assert(expanded.includes("dystopian veil"));
});

Deno.test("C — mergeNegativePrompts: 3 sources dedupe + lowercase, persona expanded", () => {
  const merged = mergeNegativePrompts(
    ["low quality", "blurry"],
    ["over-saturated"],
    ["wedding gown"],
  );
  assert(merged.includes("low quality"));
  assert(merged.includes("blurry"));
  assert(merged.includes("over-saturated"));
  assert(merged.includes("wedding gown"));
  assert(merged.includes("bridal dress"));
  // No duplicates after dedupe
  const set = new Set(merged);
  assertEquals(set.size, merged.length);
});

// ─── D — Master Canvas append-only override ─────────────────────────────────

Deno.test("D — Master Canvas active: persona architecture appended without destructive strip", () => {
  const out = applyPersonaOverride(samplePromptWedding, motoGpPersona, {
    renderMode: "creative",
    derivative: "wedding",
    masterCanvasContext: { active: true },
  });
  assert(out.applied);
  assertStringIncludes(out.overriddenPrompt, "MASTER CANVAS PERSONA APPEND");
  assertStringIncludes(out.overriddenPrompt, "OUTPAINTING ARCHITECTURE MUST MATCH PERSONA");
  assertStringIncludes(out.overriddenPrompt, "motorcycle garage with tools");
});

// ─── E — Multi-blend wrap (Précaution P1 — post V30 fusion) ─────────────────

Deno.test("E — Multi-derivative blend output: persona TAIL appended after blended prompt", () => {
  const blendedPrompt = `🎯 DERIVATIVE BLEND CONTRACT: PRIMARY wedding (60%), SIGNIFICANT corporate (40%). ${samplePromptWedding}`;
  const out = applyPersonaOverride(blendedPrompt, motoGpPersona, {
    renderMode: "creative",
    derivative: "wedding",
  });
  assert(out.applied);
  assertStringIncludes(out.overriddenPrompt, "DERIVATIVE BLEND CONTRACT");
  // TAIL block must come AFTER the blend contract (recency bias = persona wins)
  const blendIdx = out.overriddenPrompt.indexOf("DERIVATIVE BLEND CONTRACT");
  const tailIdx = out.overriddenPrompt.indexOf("PERSONA OVERRIDE END");
  assert(tailIdx > blendIdx, "PERSONA OVERRIDE END must come AFTER DERIVATIVE BLEND CONTRACT");
});

// ─── F — Flag-off smoke test (backward compat — PR5) ────────────────────────

Deno.test("F — Empty persona (fast-path EUREKA F1): returns input unchanged", () => {
  const out = applyPersonaOverride(samplePromptWedding, emptyPersona, {
    renderMode: "creative",
    derivative: "wedding",
  });
  assertEquals(out.applied, false);
  assertEquals(out.overriddenPrompt, samplePromptWedding);
});

Deno.test("F — Fragmentary persona (all empty fields): fast-path triggers, no-op", () => {
  const out = applyPersonaOverride(samplePromptWedding, fragmentaryPersona, {
    renderMode: "creative",
    derivative: "wedding",
  });
  assertEquals(out.applied, false);
});

Deno.test("F — Smoke test backward compat: caller can ignore the result and behavior is identical when not applied", () => {
  // Simulate the V32.10 behaviour : caller passes original prompt to model.
  // Even if applyPersonaOverride is invoked but persona is empty, the prompt
  // forwarded to the model must be byte-identical to pre-V33.0.
  const original = samplePromptWedding;
  const out = applyPersonaOverride(original, emptyPersona, {
    renderMode: "creative",
    derivative: "wedding",
  });
  assertEquals(out.overriddenPrompt, original);
  assertEquals(out.negativePromptAdditions.length, 0);
});

// ─── G — Parametrized 6 derivatives × 4 domains = 24 cases (EUREKA F3) ──────

const derivativeKeys = ["wedding", "corporate", "dating", "vacation", "supercars", "social"] as const;

const domainPersonas: Record<string, StyleMatrix> = {
  clothing: {
    aesthetic: { url: null, prompt: "" },
    art: { prompt: "" },
    clothes: { prompt: "leather racing suit" },
    architecture: { prompt: "" },
    decor: { prompt: "" },
    makeup: { prompt: "" },
    positive_anchors: [],
    negative_anchors: [],
  },
  aesthetic: {
    aesthetic: { url: null, prompt: "raw cyberpunk neon aesthetic" },
    art: { prompt: "" },
    clothes: { prompt: "" },
    architecture: { prompt: "" },
    decor: { prompt: "" },
    makeup: { prompt: "" },
    positive_anchors: [],
    negative_anchors: [],
  },
  anchors: {
    aesthetic: { url: null, prompt: "" },
    art: { prompt: "" },
    clothes: { prompt: "" },
    architecture: { prompt: "" },
    decor: { prompt: "" },
    makeup: { prompt: "" },
    positive_anchors: ["motorcycle"],
    negative_anchors: ["wedding gown"],
  },
  decor: {
    aesthetic: { url: null, prompt: "" },
    art: { prompt: "" },
    clothes: { prompt: "" },
    architecture: { prompt: "" },
    decor: { prompt: "industrial warehouse decor" },
    makeup: { prompt: "" },
    positive_anchors: [],
    negative_anchors: [],
  },
};

for (const deriv of derivativeKeys) {
  for (const [domain, sm] of Object.entries(domainPersonas)) {
    Deno.test(`G — Parametrized: derivative=${deriv} × domain=${domain} → applied OR fast-path`, () => {
      const ctx: PersonaOverrideContext = {
        characterId: `test-${deriv}-${domain}`,
        characterName: "Test",
        styleMatrix: sm,
      };
      const out = applyPersonaOverride(`prompt for ${deriv} derivative`, ctx, {
        renderMode: "creative",
        derivative: deriv,
      });
      // Either applied (TAIL non-empty) OR fast-path early-return — never crashes.
      assert(typeof out.applied === "boolean");
      assert(typeof out.overriddenPrompt === "string");
      if (out.applied) {
        assertStringIncludes(out.tail, "PERSONA OVERRIDE END");
      }
    });
  }
}

// ─── H — Registry integrity ─────────────────────────────────────────────────

Deno.test("H — Registry: 11 named derivatives + default, all valid profiles", () => {
  const keys = Object.keys(__TEST_ONLY__.DERIVATIVE_OVERRIDE_REGISTRY);
  // 11 named (wedding/corporate/dating/vacation/supercars/social/editorial/cyberpunk/family/fitness/party) + default = 12
  assertEquals(keys.length, 12);
  assert(keys.includes("default"));
  for (const k of keys) {
    const profile = __TEST_ONLY__.DERIVATIVE_OVERRIDE_REGISTRY[k];
    assert(Array.isArray(profile.personaDomains));
    assert(Array.isArray(profile.stripTerms));
    assert(Array.isArray(profile.appendOverrides));
  }
});

Deno.test("H — normaliseDerivativeKey: fuzzy match 'wedding-portrait' → 'wedding'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("wedding-portrait"), "wedding");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("WEDDING"), "wedding");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey(null), "default");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("unknown_derivative"), "default");
});

// ─── L — P2.10 (V34.1) Compile-time guard against registry drift ───────────

/**
 * Snapshot of "must-be-resolved" derivatives. If the frontend ever adds a new
 * primary derivative without updating either DERIVATIVE_OVERRIDE_REGISTRY or
 * DERIVATIVE_ALIASES, this test fails — preventing a silent fall-through to
 * the default fallback (which is a documented but reduced-power profile).
 *
 * To intentionally extend coverage : add the derivative key here AND add an
 * entry in personaOverride.ts (registry or alias map). To intentionally let
 * a derivative fall to default : add it to KNOWN_FALLBACKS_TO_DEFAULT below.
 */
const REQUIRED_NAMED_DERIVATIVES: ReadonlyArray<string> = [
  // English keys (direct registry hits)
  'wedding', 'corporate', 'dating', 'vacation', 'supercars',
  'social', 'editorial', 'cyberpunk', 'family', 'fitness', 'party',
  // FR-normalized keys (must resolve via DERIVATIVE_ALIASES, not default)
  'Mariage', 'Professionnel', 'Rencontres', 'Vacances', 'Fête',
  'Famille', 'Réseaux sociaux', 'Sport', 'Éditorial',
];

/**
 * Derivatives that intentionally fall to default (P2.x backlog). Documents
 * the coverage gap — moving any of these to REQUIRED_NAMED_DERIVATIVES means
 * an entry must also be added to the registry.
 */
const KNOWN_FALLBACKS_TO_DEFAULT: ReadonlyArray<string> = [
  'Lookbook', 'Luxe', 'Publicités', 'Marketplace', 'Catalogue',
  'Style de vie', 'Menu restaurant', 'Blog', 'Traiteur',
  'Adoption', 'Éleveur', 'Mémorial', 'Calendrier', 'Mode Animale',
  'Blog Voyage', 'Impression/Galerie', 'Immobilier', 'Saisonnier',
  'Hôtels', 'Airbnb', 'Portfolio', 'LinkedIn', 'Événements',
  'Photo CV', 'Portrait Studio',
];

Deno.test("L — P2.10 GUARD: every required derivative resolves to a NAMED registry entry (NOT default)", () => {
  const drifted: string[] = [];
  for (const d of REQUIRED_NAMED_DERIVATIVES) {
    const resolved = __TEST_ONLY__.normaliseDerivativeKey(d);
    if (resolved === 'default') drifted.push(`'${d}' → 'default'`);
  }
  assertEquals(
    drifted.length,
    0,
    `Registry drift detected. Add registry entries or DERIVATIVE_ALIASES for : ${drifted.join(', ')}`,
  );
});

Deno.test("L — P2.10 GUARD: documented fallbacks remain in default (intentional coverage gap)", () => {
  const promoted: string[] = [];
  for (const d of KNOWN_FALLBACKS_TO_DEFAULT) {
    const resolved = __TEST_ONLY__.normaliseDerivativeKey(d);
    if (resolved !== 'default') {
      promoted.push(`'${d}' → '${resolved}' (was expected to be 'default')`);
    }
  }
  assertEquals(
    promoted.length,
    0,
    `KNOWN_FALLBACKS_TO_DEFAULT drift : ${promoted.join(', ')}. ` +
      `Move from KNOWN_FALLBACKS_TO_DEFAULT to REQUIRED_NAMED_DERIVATIVES if intentional.`,
  );
});

// ─── K — P0.3e (V34.1) FR→EN normalisation BEFORE registry lookup ──────────

Deno.test("K — P0.3e: 'Mariage' (frontend FR key) resolves to 'wedding' registry entry", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Mariage"), "wedding");
});

Deno.test("K — P0.3e: 'Fête' (with diacritic) resolves to 'party' registry entry", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Fête"), "party");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("fete"), "party");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("FÊTE"), "party");
});

Deno.test("K — P0.3e: 'Famille' resolves to 'family'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Famille"), "family");
});

Deno.test("K — P0.3e: 'Vacances' resolves to 'vacation'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Vacances"), "vacation");
});

Deno.test("K — P0.3e: 'Réseaux sociaux' (multiword + diacritic) resolves to 'social'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Réseaux sociaux"), "social");
});

Deno.test("K — P0.3e: 'Applications de rencontre' resolves to 'dating'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Applications de rencontre"), "dating");
});

Deno.test("K — P0.3e: 'Rencontres' resolves to 'dating'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Rencontres"), "dating");
});

Deno.test("K — P0.3e: 'Professionnel' resolves to 'corporate'", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Professionnel"), "corporate");
});

Deno.test("K — P0.3e: 'Éditorial' (accent-stripped) resolves to 'editorial' registry entry", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Éditorial"), "editorial");
});

Deno.test("K — P0.3e: 'Sport' resolves to 'fitness' (alias for hardened P0.3c entry)", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Sport"), "fitness");
});

Deno.test("K — P0.3e: English keys still resolve directly (backward compat)", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("wedding"), "wedding");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("party"), "party");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("CYBERPUNK"), "cyberpunk");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("supercars"), "supercars");
});

Deno.test("K — P0.3e: unmapped FR derivatives (lookbook/luxe/ads) fall through to default — INTENTIONAL", () => {
  // These intentionally fall through — coverage gap documented as future P0.3f.
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Lookbook"), "default");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Luxe"), "default");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Publicités"), "default");
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("Marketplace"), "default");
});

Deno.test("K — P0.3e (acceptance) — Forest persona + 'Mariage' (FR) → wedding stripTerms apply (was bypassed pre-fix)", () => {
  const weddingPromptFR =
    "💒 MARIAGE: Transform attire to wedding gown / tuxedo, romantic chapel backdrop.";
  const out = applyPersonaOverride(weddingPromptFR, motoGpPersona, {
    renderMode: "creative",
    derivative: "Mariage", // ← raw frontend FR key
  });
  assert(out.applied);
  // Wedding-specific stripTerms must fire (proves wedding registry entry was matched)
  assert(
    out.stripped.includes("wedding gown") || out.stripped.includes("tuxedo"),
    `Wedding stripTerms must fire on FR key 'Mariage'. Got: ${out.stripped.join(", ")}`,
  );
});

// ─── J — P0.3a-d (V34.1) Registry coverage : 4 new derivatives ──────────────

const forestPersona: PersonaOverrideContext = {
  characterId: "forest-druid",
  characterName: "Forest Druid",
  styleMatrix: {
    clothes: { prompt: "earth-tone tunic and leather boots" },
    aesthetic: { url: null, prompt: "" },
    art: { prompt: "" },
    architecture: { prompt: "" },
    decor: { prompt: "ancient pine forest, moss-covered rocks, mist" },
    makeup: { prompt: "" },
    positive_anchors: ["forest", "trees", "moss"],
    negative_anchors: ["nightclub", "neon lights", "club venue"],
  },
};

Deno.test("J — P0.3d Party derivative now in registry (was falling to default)", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("party"), "party");
});

Deno.test("J — P0.3a Cyberpunk derivative now in registry", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("cyberpunk"), "cyberpunk");
});

Deno.test("J — P0.3b Family derivative now in registry", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("family"), "family");
});

Deno.test("J — P0.3c Fitness derivative now in registry", () => {
  assertEquals(__TEST_ONLY__.normaliseDerivativeKey("fitness"), "fitness");
});

Deno.test("J — P1.11 (plan critical) Forest persona + Party derivative → DECOR=FOREST present, no nightclub collision", () => {
  const partyPrompt =
    "🎉 PARTY VIBES TRANSFORMATION: Club venue with neon lights, party dress sparkle, cocktail dress shimmer, nightclub atmosphere.";
  const out = applyPersonaOverride(partyPrompt, forestPersona, {
    renderMode: "creative",
    derivative: "party",
  });
  assert(out.applied, "Party derivative must trigger persona override");
  // Persona DECOR (forest) must dominate the TAIL
  assertStringIncludes(
    out.tail,
    "DECOR",
    "DECOR domain must be in TAIL when present in persona",
  );
  // Forest tokens preserved in TAIL (persona wins on decor)
  const tailUpper = out.tail.toUpperCase();
  assert(
    tailUpper.includes("FOREST") || tailUpper.includes("PINE"),
    `Forest decor must reach TAIL, got: ${out.tail.slice(0, 200)}`,
  );
  // Conflict terms : 'nightclub' should be in negative_anchors (FORBIDDEN)
  assertStringIncludes(
    out.tail,
    "FORBIDDEN",
    "FORBIDDEN block must be present",
  );
});

Deno.test("J — P0.3c Fitness stripTerms hardened : tuxedo/formal/suit/gown rejected (anti-bleed)", () => {
  const fitnessPrompt =
    "💪 FITNESS TRANSFORMATION: Athletic gym vibe, but tuxedo elegance, formal suit polish, gown of strength.";
  const fitnessTalent: PersonaOverrideContext = {
    characterId: "fit-athlete",
    characterName: "Fit Athlete",
    styleMatrix: {
      clothes: { prompt: "performance tank top and compression shorts" },
      aesthetic: { url: null, prompt: "" },
      art: { prompt: "" },
      architecture: { prompt: "" },
      decor: { prompt: "" },
      makeup: { prompt: "" },
      positive_anchors: ["dumbbells", "gym"],
      negative_anchors: [],
    },
  };
  const out = applyPersonaOverride(fitnessPrompt, fitnessTalent, {
    renderMode: "creative",
    derivative: "fitness",
  });
  assert(out.applied);
  // The 4 hardened terms MUST be in stripped
  for (const forbidden of ["tuxedo", "formal", "suit", "gown"]) {
    assert(
      out.stripped.includes(forbidden),
      `P0.3c hardening failed: '${forbidden}' should be stripped. Got: ${out.stripped.join(", ")}`,
    );
  }
});

Deno.test("J — P0.4 default fallback now includes 'decor' domain", () => {
  // Unknown derivative → falls back to default. Persona with decor should still apply it.
  const out = applyPersonaOverride(
    "Generic transformation prompt.",
    forestPersona,
    { renderMode: "creative", derivative: "this_does_not_exist" },
  );
  assert(out.applied);
  // DECOR must reach TAIL via the default fallback (P0.4 fix)
  assertStringIncludes(
    out.tail.toUpperCase(),
    "DECOR",
    "Default fallback must include 'decor' domain (P0.4 V34.1)",
  );
});

// ─── I — Acceptance: MotoGP vs Wedding strict criteria ──────────────────────

Deno.test("I — ACCEPTANCE: MotoGP Rider vs Wedding 80% — gown/smoking/tuxedo ALL stripped", () => {
  const fullWeddingPrompt = `
    👰 WEDDING FASHION TRANSFORMATION: Transform to elegant bridal/formal wedding attire showcase:
    • Luxurious wedding gown details
    • Tuxedo suit elegance
    • Smoking formal attire
    • Bridal magazine quality
    `;
  const out = applyPersonaOverride(fullWeddingPrompt, motoGpPersona, {
    renderMode: "creative",
    derivative: "wedding",
  });
  assert(out.applied);
  // ALL conflict terms stripped
  for (const forbidden of ["wedding gown", "tuxedo", "smoking"]) {
    assert(
      out.stripped.includes(forbidden),
      `Acceptance failed: '${forbidden}' was NOT stripped. Got: ${out.stripped.join(", ")}`,
    );
  }
  // Persona clothing in TAIL
  assertStringIncludes(out.tail, "LEATHER RACING JACKET");
  // Required: motorcycle visible
  assertStringIncludes(out.tail, "MOTORCYCLE");
});

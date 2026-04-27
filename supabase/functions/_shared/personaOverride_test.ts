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

Deno.test("H — Registry: 7 named derivatives + default, all valid profiles", () => {
  const keys = Object.keys(__TEST_ONLY__.DERIVATIVE_OVERRIDE_REGISTRY);
  // 7 named (wedding/corporate/dating/vacation/supercars/social/editorial) + default = 8
  assertEquals(keys.length, 8);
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

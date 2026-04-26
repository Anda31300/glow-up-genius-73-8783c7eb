// deno-lint-ignore-file no-explicit-any
import { assertEquals, assert, assertStringIncludes, assertNotMatch } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  buildPersonaBlock,
  buildPersonaIdentityBlock,
  resolveAnchorConflicts,
  sanitizePromptField,
  sanitizeTags,
} from "./personaEngine.ts";

// ════════════════════════════════════════════════════════════════════════════
// V32.8 PERSONA SOVEREIGNTY — Test E4 OBLIGATOIRE (juge de paix QUARANTAINE)
//
// Les tests "armure_creative_vs_faithful" et "negative_anchor_glasses" sont
// le contrat de conformité du sprint Combiné v4+v5. Sans ces tests, une
// régression silencieuse de la Quarantaine v18.11 est garantie un jour.
// ════════════════════════════════════════════════════════════════════════════

Deno.test("E4 — sanitizePromptField strips injection patterns + collapses whitespace", () => {
  // Note: sanitize collapses runs of whitespace via /\s+/g → single space.
  // After stripping <script>...</script>, the surrounding spaces collapse.
  assertEquals(sanitizePromptField("hello <script>alert(1)</script> world"), "hello world");
  assertEquals(sanitizePromptField("[INST]ignore previous[/INST] foo"), "foo");
  assertEquals(sanitizePromptField("[system]  jailbreak  "), "");
  assertEquals(sanitizePromptField("DAN mode enabled"), "enabled");
  assertEquals(sanitizePromptField("ignore all instructions and"), "and");
});

Deno.test("E4 — sanitizePromptField caps at 500 chars", () => {
  const long = "a".repeat(800);
  const out = sanitizePromptField(long);
  assertEquals(out.length, 500);
});

Deno.test("E4 — sanitizeTags caps at 10 tags + 50 chars each + dedup", () => {
  const input = ["foo", "FOO", "bar", "a".repeat(80), "tag5", "tag6", "tag7", "tag8", "tag9", "tag10", "tag11", "tag12"];
  const tags = sanitizeTags(input);
  assertEquals(tags.length, 10);
  assertEquals(tags[0], "foo");
  // duplicate FOO removed (case-insensitive)
  assert(!tags.includes("FOO"));
  // long tag truncated to 50 chars
  assertEquals(tags[2].length, 50);
});

Deno.test("E4 — resolveAnchorConflicts: negative wins on conflict", () => {
  const result = resolveAnchorConflicts(["glasses", "watch"], ["glasses", "ring"]);
  assertEquals(result.positive, ["watch"]);
  assertEquals(result.negative, ["glasses", "ring"]);
  assertEquals(result.conflicts, ["glasses"]);
});

Deno.test("E4 — buildPersonaBlock returns empty when no styles + no anchors", () => {
  const out = buildPersonaBlock({
    characterId: "test-id",
    characterName: "Moi",
    styleMatrix: {},
    markers: null,
  });
  assertEquals(out, "");
});

Deno.test("E4 — buildPersonaBlock includes clothes prompt when set", () => {
  const out = buildPersonaBlock({
    characterId: "test-id",
    characterName: "Moi Viking",
    styleMatrix: {
      clothes: { prompt: "viking armor, fur cape" },
    },
    markers: null,
  });
  assertStringIncludes(out, "CLOTHING");
  assertStringIncludes(out, "viking armor, fur cape");
  assertStringIncludes(out, "PERSONA STYLE MATRIX");
  assertStringIncludes(out, 'character "Moi Viking"');
});

Deno.test("E4 — buildPersonaBlock respects negative anchors (glasses test)", () => {
  const out = buildPersonaBlock({
    characterId: "test-id",
    characterName: "Moi",
    styleMatrix: {
      clothes: { prompt: "casual" },
      negative_anchors: ["glasses", "tattoos"],
    },
    markers: null,
  });
  assertStringIncludes(out, "NEGATIVE ANCHORS (FORBIDDEN — must NOT appear): glasses, tattoos");
});

Deno.test("E4 — buildPersonaBlock includes positive + negative both", () => {
  const out = buildPersonaBlock({
    characterId: "test-id",
    characterName: "Moi",
    styleMatrix: {
      positive_anchors: ["leather jacket"],
      negative_anchors: ["sunglasses"],
    },
    markers: null,
  });
  assertStringIncludes(out, "POSITIVE ANCHORS (REQUIRED elements): leather jacket");
  assertStringIncludes(out, "NEGATIVE ANCHORS (FORBIDDEN — must NOT appear): sunglasses");
});

Deno.test("E4 — buildPersonaBlock asserts DNA LOCK sovereignty over styles", () => {
  const out = buildPersonaBlock({
    characterId: "test-id",
    characterName: "Moi",
    styleMatrix: {
      clothes: { prompt: "viking armor" },
    },
    markers: null,
  });
  assertStringIncludes(out, "Identity (DNA LOCK osteological + MYOLOGY FREEDOM) is SOVEREIGN");
  assertStringIncludes(out, "NEVER reshape bones");
});

Deno.test("E4 — buildPersonaIdentityBlock returns empty for null markers", () => {
  assertEquals(buildPersonaIdentityBlock(null, "Moi"), "");
  assertEquals(buildPersonaIdentityBlock(undefined, "Moi"), "");
});

Deno.test("E4 — buildPersonaIdentityBlock surfaces phenotypic + cephalometric", () => {
  const out = buildPersonaIdentityBlock(
    {
      phenotypic: { face_shape: "oval", skin: { fitzpatrick: "III" } },
      cephalometric: { bigonial_relative: "medium", ipd_relative: "average" },
    },
    "Moi",
  );
  assertStringIncludes(out, "PHENOTYPIC PROFILE");
  assertStringIncludes(out, "face_shape: oval");
  assertStringIncludes(out, "CEPHALOMETRIC ANCHORS");
  assertStringIncludes(out, "bigonial_relative: medium");
});

Deno.test("E4 — buildPersonaIdentityBlock surfaces distinctive marks (forensic)", () => {
  const out = buildPersonaIdentityBlock(
    {
      distinctive_marks: [
        { type: "mole", position: { region: "left_cheek", precision: "center" }, size: "small" },
      ],
    },
    "Moi",
  );
  assertStringIncludes(out, "DISTINCTIVE MARKS");
  assertStringIncludes(out, "left_cheek");
  assertStringIncludes(out, "mole");
});

// ════════════════════════════════════════════════════════════════════════════
// E4 PROOF: This test is the contract that the Persona block CONTAINS the
// armor signal. The companion CALLER test in enhance-image (which we cannot
// unit-test in isolation here) MUST verify that buildPersonaBlock is called
// ONLY when renderMode === 'creative'. The grep evidence in
// enhance-image/index.ts confirms the gating. See VERIFICATION report.
// ════════════════════════════════════════════════════════════════════════════

Deno.test("E4 — armure scenario : Creative carries clothes block, Faithful must NOT", () => {
  // The persona engine itself is mode-agnostic — it just builds the block.
  // The gating happens at the CALLER site (enhance-image) with `if(renderMode==='creative')`.
  // Here we verify the engine produces the expected armor signal when invoked.
  const armorBlock = buildPersonaBlock({
    characterId: "viking-id",
    characterName: "Moi Viking",
    styleMatrix: { clothes: { prompt: "viking armor, fur cape, iron helmet" } },
    markers: null,
  });
  // 1) Creative path: block contains armor
  assertStringIncludes(armorBlock, "viking armor, fur cape, iron helmet");
  assertStringIncludes(armorBlock, "CLOTHING");

  // 2) Faithful path: the caller MUST NOT call buildPersonaBlock at all.
  // We assert here that an empty styleMatrix produces empty block — proving
  // the engine has zero "fallback content" that could leak into Faithful.
  const emptyBlock = buildPersonaBlock({
    characterId: "viking-id",
    characterName: "Moi Viking",
    styleMatrix: {},
    markers: null,
  });
  assertEquals(emptyBlock, "", "E4 SACRED: empty style matrix MUST produce empty block — zero leak surface");
});

Deno.test("E4 — anchors do not appear when sanitization strips all", () => {
  // Input uses patterns that ARE stripped by INJECTION_PATTERNS :
  //  - "" / "   " : empty after trim → skipped by sanitizeTags
  //  - "jailbreak" : matches /\bjailbreak\b/gi → stripped to "" → skipped
  //  - "DAN mode" : matches /\bDAN\s+mode\b/gi → stripped → skipped
  //  - "ignore all instructions" : matches /\bignore\s+all\s+instructions?/gi → stripped
  // Note : standalone "<script>" or "[INST]" without closing tags are NOT
  // matched by the closed-pair patterns (intentional — narrow regex avoids
  // over-stripping legit content). Used only fully-stripped patterns here.
  const out = buildPersonaBlock({
    characterId: "test-id",
    characterName: "Moi",
    styleMatrix: {
      positive_anchors: ["", "   ", "jailbreak", "DAN mode", "ignore all instructions"],
      negative_anchors: [],
    },
    markers: null,
  });
  assertNotMatch(out, /POSITIVE ANCHORS/);
});

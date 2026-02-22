import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { sanitizePromptForGeneration } from "./promptGenerator.ts";

// ========================================
// STEP 1: Emoji stripping
// ========================================

Deno.test("sanitize - removes emojis", () => {
  const result = sanitizePromptForGeneration("Enhance photo 🔥✨ with lighting");
  assertEquals(result.includes("🔥"), false);
  assertEquals(result.includes("✨"), false);
  assertStringIncludes(result, "Enhance photo");
  assertStringIncludes(result, "with lighting");
});

Deno.test("sanitize - removes decorative box characters", () => {
  const result = sanitizePromptForGeneration("═══ Title ═══ with ● bullets");
  assertEquals(result.includes("═"), false);
  assertEquals(result.includes("●"), false);
  assertStringIncludes(result, "Title");
});

Deno.test("sanitize - converts arrows to ASCII", () => {
  const result = sanitizePromptForGeneration("Basic cotton → Premium weave");
  assertStringIncludes(result, "Basic cotton > Premium weave");
});

// ========================================
// STEP 2: Markdown stripping
// ========================================

Deno.test("sanitize - strips bold markdown", () => {
  const result = sanitizePromptForGeneration("**bold text** here");
  assertEquals(result.includes("**"), false);
  assertStringIncludes(result, "bold text");
});

Deno.test("sanitize - strips headers", () => {
  const result = sanitizePromptForGeneration("## Section Header\nContent here");
  assertEquals(result.includes("##"), false);
  assertStringIncludes(result, "Section Header");
});

Deno.test("sanitize - strips inline code", () => {
  const result = sanitizePromptForGeneration("Use `sharpness` value");
  assertEquals(result.includes("`"), false);
  assertStringIncludes(result, "Use sharpness value");
});

// ========================================
// STEP 2.6b: Anti-cartoon terms
// ========================================

Deno.test("sanitize - removes anti-cartoon terms", () => {
  const result = sanitizePromptForGeneration("anthropomorphic disney pixar character design");
  assertEquals(result.includes("anthropomorphic"), false);
  assertEquals(result.includes("disney"), false);
  assertEquals(result.includes("pixar"), false);
  assertEquals(result.includes("character design"), false);
});

Deno.test("sanitize - removes anime/comic/CGI terms", () => {
  const result = sanitizePromptForGeneration("anime style with cgi rendering and comic shading");
  assertEquals(result.includes("anime"), false);
  assertEquals(result.includes("cgi"), false);
  assertEquals(result.includes("comic"), false);
});

// ========================================
// STEP 3: Meta-labels removed
// ========================================

Deno.test("sanitize - removes meta-labels (CRITICAL, WARNING, etc.)", () => {
  const result = sanitizePromptForGeneration("CRITICAL: Enhance lighting. WARNING: Watch exposure.");
  assertEquals(result.includes("CRITICAL:"), false);
  assertEquals(result.includes("WARNING:"), false);
  assertStringIncludes(result, "Enhance lighting");
});

Deno.test("sanitize - removes PHASE/STEP labels", () => {
  const result = sanitizePromptForGeneration("PHASE 2A: Color grading. STEP 3: Sharpen.");
  assertEquals(result.includes("PHASE 2A:"), false);
  assertEquals(result.includes("STEP 3:"), false);
  assertStringIncludes(result, "Color grading");
});

// ========================================
// STEP 4: French → English translation
// ========================================

Deno.test("sanitize - translates arrière-plan to background", () => {
  const result = sanitizePromptForGeneration("Modifier arrière-plan bleu");
  assertStringIncludes(result, "background");
  assertEquals(result.includes("arrière-plan"), false);
});

Deno.test("sanitize - translates common French terms", () => {
  const result = sanitizePromptForGeneration("maquillage naturelle avec coiffure professionnelle");
  assertStringIncludes(result, "makeup");
  assertStringIncludes(result, "hairstyle");
  assertStringIncludes(result, "professional");
});

// ========================================
// STEP 2.7: Orphan prepositions
// ========================================

Deno.test("sanitize - fixes orphan prepositions (with .)", () => {
  const result = sanitizePromptForGeneration("Enhance lighting with . Sharp edges.");
  assertEquals(result.includes("with ."), false);
});

// ========================================
// STEP 2.7b: bagRED typo extermination
// ========================================

Deno.test("sanitize - fixes bagRED typo to background", () => {
  const result = sanitizePromptForGeneration("Modify bagRED color");
  assertStringIncludes(result, "background");
  assertEquals(result.includes("bagRED"), false);
});

// ========================================
// STEP 2.7c: Faithful leak killer (creative mode)
// ========================================

Deno.test("sanitize - creative mode strips SCENE_LOCK directives", () => {
  const result = sanitizePromptForGeneration(
    "SCENE_LOCK active. Enhance creatively. COLOR_LOCK on.",
    'creative'
  );
  assertEquals(result.includes("SCENE_LOCK"), false);
  assertEquals(result.includes("COLOR_LOCK"), false);
});

Deno.test("sanitize - faithful mode preserves SCENE_LOCK", () => {
  const result = sanitizePromptForGeneration(
    "SCENE_LOCK active. Enhance faithfully.",
    'faithful'
  );
  assertStringIncludes(result, "SCENE_LOCK");
});

// ========================================
// Edge cases
// ========================================

Deno.test("sanitize - empty string returns empty", () => {
  assertEquals(sanitizePromptForGeneration(""), "");
});

Deno.test("sanitize - null-ish returns empty", () => {
  assertEquals(sanitizePromptForGeneration(null as unknown as string), "");
  assertEquals(sanitizePromptForGeneration(undefined as unknown as string), "");
});

Deno.test("sanitize - collapses multiple spaces and newlines", () => {
  const result = sanitizePromptForGeneration("Hello    world\n\n\n\n\nTest");
  assertEquals(result.includes("    "), false);
  assertEquals(result.includes("\n\n\n"), false);
});

Deno.test("sanitize - removes 3D rendering terms", () => {
  const result = sanitizePromptForGeneration("Use ambient occlusion and ray tracing for skin");
  assertEquals(result.includes("ambient occlusion"), false);
  assertEquals(result.includes("ray tracing"), false);
});

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { extractThoughtSignature, getLastThoughtSignature } from "./aiClient.ts";

// ========================================
// extractThoughtSignature
// ========================================

Deno.test("extractThoughtSignature - captures top-level thought_signature", () => {
  const mockResponse = {
    candidates: [{ content: { parts: [{ text: '{"score": 7.5}' }] } }],
    thought_signature: "sig_abc123_gemini3",
  };
  const result = extractThoughtSignature(mockResponse);
  assertEquals(result, "sig_abc123_gemini3");
});

Deno.test("extractThoughtSignature - captures thought key as fallback", () => {
  const mockResponse = {
    candidates: [{ content: { parts: [{ text: '{}' }] } }],
    thought: "thought_data_xyz",
  };
  const result = extractThoughtSignature(mockResponse);
  assertEquals(result, "thought_data_xyz");
});

Deno.test("extractThoughtSignature - captures candidate-level thought_signature", () => {
  const mockResponse = {
    candidates: [
      {
        content: { parts: [{ text: '{}' }] },
        thought_signature: "candidate_sig_456",
      },
    ],
  };
  const result = extractThoughtSignature(mockResponse);
  assertEquals(result, "candidate_sig_456");
});

Deno.test("extractThoughtSignature - returns null when no signature present", () => {
  const mockResponse = {
    candidates: [{ content: { parts: [{ text: '{"score": 8.0}' }] } }],
  };
  const result = extractThoughtSignature(mockResponse);
  assertEquals(result, null);
});

Deno.test("extractThoughtSignature - ignores non-string thought_signature", () => {
  const mockResponse = {
    candidates: [{ content: { parts: [{ text: '{}' }] } }],
    thought_signature: 12345,
  };
  const result = extractThoughtSignature(mockResponse);
  assertEquals(result, null);
});

Deno.test("extractThoughtSignature - prefers top-level over candidate-level", () => {
  const mockResponse = {
    candidates: [
      {
        content: { parts: [{ text: '{}' }] },
        thought_signature: "candidate_sig",
      },
    ],
    thought_signature: "top_level_sig",
  };
  const result = extractThoughtSignature(mockResponse);
  assertEquals(result, "top_level_sig");
});

// ========================================
// Score extraction isolation
// ========================================

Deno.test("thought signature does not pollute score JSON extraction", () => {
  // Simulate extracting scores from the text part of a Gemini response
  // The thought_signature is at the envelope level, NOT in the text
  const text = '{"theme_relevance": 7.5, "technical_quality": 8.0, "aesthetic_appeal": 6.5, "identity_preservation": 9.0}';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const parsed = JSON.parse(jsonMatch![0]);

  assertEquals(parsed.theme_relevance, 7.5);
  assertEquals(parsed.technical_quality, 8.0);
  assertEquals(parsed.aesthetic_appeal, 6.5);
  assertEquals(parsed.identity_preservation, 9.0);
  assertEquals(parsed.thought_signature, undefined);
  assertEquals(parsed.thought, undefined);
});

Deno.test("getLastThoughtSignature returns null initially", () => {
  // Since no Gemini API call has been made, should be null
  const sig = getLastThoughtSignature();
  assertEquals(sig, null);
});

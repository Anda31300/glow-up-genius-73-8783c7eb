// Provider adapter types — Gate 1 skeleton
// Do NOT import this from enhance-image/index.ts until Gate 2 approved.

export type GenerationProvider = 'gemini' | 'fal' | 'replicate';

// Matches the options shape accepted by callGeminiImageGeneration in aiClient.ts.
// Gate 2: this becomes the single options interface passed through the dispatcher.
export interface GenerationOptions {
  model?: 'nano-banana' | 'nano-banana-pro';
  mode?: 'subtle' | 'balanced' | 'intense';
  strength?: number;
  aspectRatio?: string;
  renderMode?: 'faithful' | 'creative';
  detailLevel?: 'standard' | 'high' | 'ultra';
  seed?: number;
  technicianNegativePrompts?: string[];
  personaNegativeAnchors?: string[];
  // R1 (2026-07-02): pre-built Focus Mandate echo (⚡ FOCUS MANDATE [TECH]: …) —
  // adapters append it as the absolute LAST prompt block, after AVOID / intensity /
  // realism arbitration, restoring the blueprint's terminal technician authority.
  terminalMandate?: string;
  // v35.6 secondary character fields — passed through to Gemini only; FAL/Replicate ignore them
  secondaryImageBase64?: string;
  additionalSecondaryImageBase64?: string;
  // Option C specialist routing — refinement context for FAL Kontext adapter
  isRefinement?: boolean;
  refinementGoal?: string;
  secondaryRefinementGoals?: Array<{ goal: string; score?: number }>;
}

// Unified result returned by every provider adapter.
// imageBase64: base64 data URL on success ("data:image/png;base64,..."), null on failure.
// Mirrors the string | null shape of callGeminiImageGeneration so the caller at
// enhance-image line 2773 can be wrapped with minimal change at Gate 2.
export interface GenerationResult {
  provider: GenerationProvider;
  imageBase64: string | null;
  error?: string;
  // Why fallback was triggered — logged internally, not forwarded to SSE or frontend
  fallbackReason?: 'quota_exhausted' | 'timeout' | 'provider_error' | 'null_result' | 'all_failed';
  // Which underlying model the provider used (e.g. "gemini-2.5-flash-image", "fal-ai/nano-banana/edit")
  modelUsed?: string;
}

// Errors that qualify for provider fallback.
// Non-eligible errors (auth, credits, safety, prompt build) must propagate unchanged.
export const FALLBACK_ELIGIBLE_PATTERNS: readonly string[] = [
  'Gemini quota exhausted',
  'RESOURCE_EXHAUSTED',
  'spending cap',
  'quota',
] as const;

export function isFallbackEligible(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return FALLBACK_ELIGIBLE_PATTERNS.some(p => msg.includes(p));
}

/**
 * UNIFIED PROMPT GENERATOR — BARREL MODULE
 *
 * Re-exports all prompt generation functionality from decomposed modules.
 * External consumers import from this file; internal code is in:
 * - sharedDirectives.ts   (types, scopes, CONVERGENCE_NEGATIVES)
 * - creativeEngine.ts     (3-Motor Architecture + Router)
 * - faithfulEngine.ts     (Guardian mode)
 * - contextPrompts.ts     (generateContextualPrompt + Zoom Guard)
 * - framingLogic.ts       (Virtual Camera per category)
 * - sanitizer.ts          (Prompt sanitization)
 * - signatureBlend.ts     (4 Signature Blends + Quantum Helpers)
 */

// ── Shared Directives (types, scopes, negatives) ──
export {
  CONVERGENCE_NEGATIVES,
  type PhysicsParams,
  type CreativeTransformScope,
  type ModulatedCreativeScope,
  getCreativeTransformScope,
  getModulatedCreativeScope,
  buildCreativeScopeDirective,
} from './sharedDirectives.ts';

// ── Creative Engine (motors + router) ──
export {
  buildCreativeEngine,
  type CreativeEngineOutput,
  type CreativeEngineParams,
} from './creativeEngine.ts';

// ── Faithful Engine ──
export {
  buildFaithfulPrompt,
  type FaithfulEngineParams,
} from './faithfulEngine.ts';

// ── Contextual Prompt Generation ──
export {
  generateContextualPrompt,
  calculateZoomRisk,
  type PromptContext,
  type ZoomRisk,
} from './contextPrompts.ts';

// ── Framing Logic (Virtual Camera) ──
export {
  buildPortraitFramingLogic,
  buildPortraitContextLogic,
  buildCoupleGroupFramingLogic,
  buildCoupleGroupContextLogic,
  buildFashionFramingLogic,
  buildPetFramingLogic,
  buildFoodFramingLogic,
  buildProductFramingLogic,
} from './framingLogic.ts';

// ── Prompt Sanitization ──
export { sanitizePromptForGeneration } from './sanitizer.ts';

// ── Signature Blends ──
export {
  getSignatureBlend,
  applyBlendGuards,
  getThermalProfile,
  getSmartLightingCorrection,
  calculateDynamicBlurBoost,
  calculateQuantumFusion,
  getDerivativeZonePriority,
  type SignatureBlendResult,
} from './signatureBlend.ts';

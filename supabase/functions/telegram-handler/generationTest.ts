// ============================================================================
// generationTest.ts — Telegram "Generation Test" feature (Model Selection Gate harness)
// ============================================================================
//
// Extends the existing Deno telegram-handler with a stateful conversation flow to
// test & compare image-generation models on the SAME input photo, with built-in
// scoring (input vs output deltas) and side-by-side session comparison.
//
// DESIGN PRINCIPLES (per COMPLIANCE_PROTOCOL + Architecture Protection Directive):
//   - Additive only. Zero changes to enhance-image, prompts, identity systems.
//   - Generic generation API (NEVER enhance-image SSE).
//   - Models are managed from Telegram (⚙️ Models) and stored in `telegram_test_model`
//     (admin-only, SERVICE_ROLE). Add/list/remove without redeploy or CLI secrets.
//   - Scoring reuses the existing analyze-image edge function (no re-implementation).
//   - State persisted in `telegram_test_session` (callback_data stays < 64 bytes).
//   - API keys NEVER logged, NEVER returned in Telegram, NEVER in callback_data.
//   - No blur in test mode (always return raw image to judge quality).
//
// ── ADD A MODEL ──────────────────────────────────────────────────────────────
//   From Telegram: /start → ⚙️ Models → ➕ Add → send slug, label, URL, key.
//   The model picker reads the active list from `telegram_test_model`.
// ============================================================================

import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getSignatureBlend } from "../_shared/signatureBlend.ts";
import { buildFaithfulPrompt } from "../_shared/faithfulEngine.ts";
import { buildCreativeEngine } from "../_shared/creativeEngine.ts";

// ─── Injected context (from index.ts — no duplicated token logic) ────────────
export interface GenTestCtx {
  tg: (method: string, body: Record<string, unknown>) => Promise<Response>;
  supabase: SupabaseClient;
  botToken: string; // for getFile + file download
}

// Background-task helper (Supabase Edge runtime). Falls back to inline await.
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;
function runBackground(p: Promise<unknown>): void {
  try {
    if (typeof EdgeRuntime !== "undefined" && EdgeRuntime?.waitUntil) {
      EdgeRuntime.waitUntil(p);
      return;
    }
  } catch { /* EdgeRuntime not available */ }
  // Fallback: fire-and-forget (best effort, logs on failure)
  p.catch((e) => console.error("[GenTest] background task failed:", e));
}

// ─── Flow types ──────────────────────────────────────────────────────────────
type Step =
  | "await_image" | "await_mode" | "await_intensity" | "await_category"
  | "await_focus" | "await_derivatives" | "await_model" | "await_variants"
  | "await_scoring_mode" | "await_confirm" | "generating" | "comparing"
  | "await_model_slug" | "await_model_label" | "await_model_provider"
  | "await_model_url" | "await_model_version" | "await_model_key" | "await_model_confirm"
  | "done" | "error";

interface FlowData {
  imageBase64?: string;
  imageMime?: string;
  inputHash?: string;
  renderMode?: "faithful" | "creative";
  enhancementMode?: "subtle" | "balanced" | "intense";
  category?: string;
  subCategory?: string;
  derivatives?: string[];
  modelKey?: string;
  modelLabel?: string;
  modelProvider?: ModelProvider; // provider of the selected model (for auto-scoring-mode)
  requestedVariants?: number; // 1-4 (mirrors the app's variant count)
  scoringMode?: "none" | "fast" | "balanced" | "full"; // Gemini call budget for output scoring
  // add-model flow:
  newSlug?: string;
  newLabel?: string;
  newProvider?: ModelProvider;
  newUrl?: string;
  newConfig?: Record<string, string>; // provider-specific config (e.g. replicate: { version })
  newKey?: string;
  newKeySet?: boolean;
  // compare flow:
  compareAId?: string;
  compareHash?: string;
  // Phase 1 prompt-fidelity proof — stored per variant, no migration needed (JSONB column)
  promptMetas?: PromptMeta[];
}

interface ScoreLite {
  global: number;
  identity: number;
  theme: number;
  aesthetics: number;
  technical: number;
}

// Fields extracted from analyze-image response — used to feed production engines.
interface AnalysisData {
  technical_diagnosis?: { sharpness?: string; exposure?: string; noise_level?: string; white_balance?: string };
  lighting_conditions?: string;
  detected_skin_tone?: string;
  detected_framing?: string;
  person_count?: number;
  quantum_scores?: Record<string, unknown>;
}

// Proof-of-fidelity metadata stored per variant in session data.
interface PromptMeta {
  promptLength: number;
  promptHash: string;           // SHA-256 first 12 hex chars
  engineUsed: "faithfulEngine" | "creativeEngine" | "fallback";
  fidelityLevel: "production_engine_no_recipe" | "production_engine_no_recipe_degraded" | "degraded_fallback";
  variantName: string;          // "V1 Sculpteur" | "V2 Coloriste" | "V3 Opticien" | "V4 Restaurateur"
}

// ─── App-faithful enums (mirror src/lib — representative subset for test harness) ─
const CATEGORIES = [
  "Selfie/Portrait", "Couple/Group", "Fashion/Outfit", "Food/Beverage",
  "Products", "Pets/Animals", "Nature/Landscape", "Architecture",
];

const FOCUSES = [
  "Full Image", "Face", "Make-up", "Hairstyle",
  "Background", "Lighting", "Colors", "Sharpness",
];

// Mirror of faithfulFocusRules.ts: in faithful mode only a subset is valid.
const FAITHFUL_ALLOWED_FOCUS = new Set([
  "Full Image", "Make-up", "Hairstyle", "Background",
]);

const DERIVATIVES = [
  "Social Media", "Dating Apps", "Portfolio", "LinkedIn", "Professional",
];

// ─── Model registry (DB-backed: telegram_test_model, admin-managed) ──────────
// Provider adapters:
//   mock        → returns a public placeholder image, no API call, no key, no cost.
//   generic     → HTTP POST the bot payload to `url`, parse tolerantly (current behaviour).
//   free_custom → identical to generic for v1 (HF Spaces / Gradio / tunnels). Some
//                 endpoints will need a dedicated adapter later (documented, not built).
//   fal         → generic fal.ai provider. Model ID entered at add-time; URL built as
//                 https://fal.run/<model_id>. Covers any current/future fal.ai model.
//                 Auth: Authorization: Key <api_key>. Parses images[0].url + seed.
type ModelProvider = "mock" | "generic" | "free_custom" | "fal" | "replicate";
const PROVIDERS: ModelProvider[] = ["mock", "generic", "free_custom", "fal", "replicate"];
const FAL_BASE_URL = "https://fal.run/";
const REPLICATE_ENDPOINT = "https://api.replicate.com/v1/predictions";
function normProvider(p: unknown): ModelProvider {
  return p === "mock" || p === "free_custom" || p === "fal" || p === "replicate" ? p : "generic";
}

interface ModelRow {
  key: string;
  label: string;
  url: string;
  api_key: string | null;
  provider: ModelProvider;
  config: Record<string, string>;
  created_at?: string;
}

async function listModels(ctx: GenTestCtx): Promise<ModelRow[]> {
  const { data } = await ctx.supabase
    .from("telegram_test_model")
    .select("key, label, url, api_key, provider, config, created_at")
    .order("created_at", { ascending: true });
  return ((data ?? []) as ModelRow[]).map((m) => ({
    ...m,
    provider: normProvider(m.provider),
    config: (m.config as unknown as Record<string, string>) ?? {},
  }));
}

async function getModel(ctx: GenTestCtx, key: string): Promise<ModelRow | null> {
  const { data } = await ctx.supabase
    .from("telegram_test_model")
    .select("key, label, url, api_key, provider, config")
    .eq("key", key)
    .maybeSingle();
  if (!data) return null;
  const row = data as ModelRow;
  return { ...row, provider: normProvider(row.provider), config: (row.config as unknown as Record<string, string>) ?? {} };
}

async function deleteModel(ctx: GenTestCtx, key: string): Promise<void> {
  await ctx.supabase.from("telegram_test_model").delete().eq("key", key);
}

async function modelLabelMap(ctx: GenTestCtx, keys: string[]): Promise<Map<string, string>> {
  const uniq = Array.from(new Set(keys.filter(Boolean)));
  if (uniq.length === 0) return new Map();
  const { data } = await ctx.supabase
    .from("telegram_test_model")
    .select("key, label")
    .in("key", uniq);
  return new Map(((data ?? []) as { key: string; label: string }[]).map((m) => [m.key, m.label] as [string, string]));
}

function hostOf(url: string): string {
  try { return new URL(url).host; } catch { return url; }
}

// Tolerant generic response parser — works with most HTTP image APIs.
function genericParse(json: Record<string, unknown>): { imageUrl?: string; imageBase64?: string; requestId?: string } {
  const j = json as Record<string, unknown> & { output?: unknown };
  const out = Array.isArray(j.output) ? j.output[0] : j.output;
  const imageUrl =
    (j.imageUrl as string) ?? (j.url as string) ?? (typeof out === "string" ? out : undefined) ??
    ((j.data as Record<string, unknown>[] | undefined)?.[0]?.url as string | undefined);
  const imageBase64 =
    (j.imageBase64 as string) ?? (j.b64 as string) ?? (j.b64_json as string) ??
    ((j.data as Record<string, unknown>[] | undefined)?.[0]?.b64_json as string | undefined);
  const requestId = (j.id as string) ?? (j.request_id as string) ?? (j.requestId as string);
  return { imageUrl, imageBase64, requestId };
}

// fal.ai call: translate the bot payload → fal schema, Key auth, parse images[0].url.
// Works with any fal.ai model — URL is pre-built as https://fal.run/<model_id> at add-time.
async function callFal(model: ModelRow, imageBase64: string, variantIndex: number, prompt: string): Promise<{ imageUrl?: string; imageBase64?: string; requestId?: string }> {
  if (!model.api_key) throw new Error(`fal model ${model.key} has no API key`);
  if (!model.url) throw new Error(`fal model ${model.key} has no URL`);
  const falPayload = {
    prompt,
    image_url: imageBase64,        // kept for backward compat with older fal models
    image_urls: [imageBase64],     // required by kontext-style endpoints (body.image_urls)
    num_images: 1,
    guidance_scale: 3.5,
    output_format: "jpeg",
  };
  // REDACTED logging — never log the key, never log the base64.
  const falModel = model.url.replace(FAL_BASE_URL, "");
  console.log(`[GenTest] → fal provider=${model.provider} model=${falModel} variant=${variantIndex} payload_image_field=image_urls prompt_len=${prompt.length}`);
  const resp = await fetch(model.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Key ${model.api_key}` },
    body: JSON.stringify(falPayload),
    signal: AbortSignal.timeout(120_000),
  });
  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`fal ${resp.status}: ${body.slice(0, 200)}`);
  }
  const j = await resp.json() as { images?: Array<{ url?: string }>; seed?: unknown };
  console.log(`[GenTest] ← fal model=${falModel} status=${resp.status}`);
  const imageUrl = j.images?.[0]?.url;
  const requestId = j.seed != null ? String(j.seed) : undefined;
  return { imageUrl, requestId };
}

// Replicate.com call: POST /predictions with Prefer:wait, tolerant output parser.
async function callReplicate(model: ModelRow, imageBase64: string, _variantIndex: number, prompt: string): Promise<{ imageUrl?: string; imageBase64?: string; requestId?: string }> {
  if (!model.api_key) throw new Error(`replicate model ${model.key} has no API key`);
  const version = model.config?.version;
  if (!version) throw new Error(`replicate model ${model.key} has no version in config`);
  const endpoint = model.url || REPLICATE_ENDPOINT;
  const payload = { version, input: { image: imageBase64, prompt } };
  // REDACTED logging — never log the key, never log the base64.
  console.log("[GenTest] → replicate", model.key, "host=", hostOf(endpoint), "version=", version.slice(0, 8));
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${model.api_key}`, Prefer: "wait" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120_000),
  });
  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`replicate ${resp.status}: ${body.slice(0, 200)}`);
  }
  const j = await resp.json() as Record<string, unknown>;
  const status = j.status as string | undefined;
  console.log("[GenTest] ← replicate", model.key, "status=", status ?? "unknown");
  // Prefer:wait should return a completed prediction, but guard anyway.
  if (status && status !== "succeeded") {
    throw new Error(`Replicate status=${status} — polling not implemented. Check replicate.com for prediction: ${String(j.id ?? "")}`);
  }
  // Tolerant output parser: string | string[] | {images:[{url}]} | {urls:{get}}
  const out = j.output;
  let imageUrl: string | undefined;
  if (typeof out === "string" && out) {
    imageUrl = out;
  } else if (Array.isArray(out) && typeof out[0] === "string") {
    imageUrl = out[0] as string;
  } else if (out && typeof out === "object" && !Array.isArray(out)) {
    const o = out as Record<string, unknown>;
    const imgs = o.images as Array<{ url?: string }> | undefined;
    imageUrl = imgs?.[0]?.url;
  }
  if (!imageUrl) {
    const urls = j.urls as Record<string, unknown> | undefined;
    if (typeof urls?.get === "string") imageUrl = urls.get;
  }
  const requestId = typeof j.id === "string" ? j.id : undefined;
  return { imageUrl, requestId };
}

// Standard payload shape passed to every generic endpoint.
function basePayload(cfg: FlowData, imageBase64: string, model: string): Record<string, unknown> {
  return {
    model,
    mode: cfg.renderMode,
    intensity: cfg.enhancementMode,
    category: cfg.category,
    focus: cfg.subCategory,
    derivatives: cfg.derivatives ?? [],
    image: imageBase64,
    watermark: false, // test mode — never blur/watermark
  };
}

// ─── small utils ─────────────────────────────────────────────────────────────
function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  // `bytes as BufferSource`: a Uint8Array is a valid BufferSource at runtime. The cast only
  // satisfies the lib's stricter `ArrayBufferView<ArrayBuffer>` generic (Uint8Array<ArrayBufferLike>);
  // we pass the exact view (correct offset/length) — never `.buffer`, which could hash extra bytes.
  const digest = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fmtDelta(out: number, inp: number): string {
  const d = out - inp;
  const sign = d >= 0 ? `+${d.toFixed(1)}` : d.toFixed(1);
  return `${out.toFixed(1)} (${sign})`;
}

// ─── State helpers (telegram_test_session) ───────────────────────────────────
async function purgeExpired(ctx: GenTestCtx, chatId: string): Promise<void> {
  await ctx.supabase
    .from("telegram_test_session")
    .delete()
    .eq("chat_id", chatId)
    .lt("expires_at", new Date().toISOString())
    .not("step", "in", "(done,error)");
}

async function getActive(ctx: GenTestCtx, chatId: string): Promise<{ id: string; step: Step; data: FlowData } | null> {
  const { data } = await ctx.supabase
    .from("telegram_test_session")
    .select("id, step, data")
    .eq("chat_id", chatId)
    .not("step", "in", "(done,error)")
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  return { id: data.id as string, step: data.step as Step, data: (data.data ?? {}) as FlowData };
}

async function clearActive(ctx: GenTestCtx, chatId: string): Promise<void> {
  await ctx.supabase
    .from("telegram_test_session")
    .delete()
    .eq("chat_id", chatId)
    .not("step", "in", "(done,error)");
}

async function startSession(ctx: GenTestCtx, chatId: string, step: Step, data: FlowData): Promise<void> {
  // One active flow per chat: clear any leftover in-progress first.
  await clearActive(ctx, chatId);
  await ctx.supabase
    .from("telegram_test_session")
    .insert({ chat_id: chatId, step, data, expires_at: new Date(Date.now() + 2 * 3600_000).toISOString() });
}

async function updateActive(ctx: GenTestCtx, id: string, step: Step, data: FlowData): Promise<void> {
  await ctx.supabase.from("telegram_test_session").update({ step, data }).eq("id", id);
}

// ─── Telegram keyboards ──────────────────────────────────────────────────────
type Btn = { text: string; callback_data: string };
function rows(buttons: Btn[], perRow: number): Btn[][] {
  const out: Btn[][] = [];
  for (let i = 0; i < buttons.length; i += perRow) out.push(buttons.slice(i, i + perRow));
  return out;
}

async function send(ctx: GenTestCtx, chatId: string, text: string, keyboard?: Btn[][]): Promise<void> {
  await ctx.tg("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
    ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
  });
}

// ─── Generation API call (generic, DB-configured, redacted logs) ─────────────
async function callGenerationApi(model: ModelRow, cfg: FlowData, imageBase64: string, variantIndex = 0, prompt: string): Promise<{ imageUrl?: string; imageBase64?: string; requestId?: string }> {
  // ── mock: no external call, no key, no cost. Returns a deterministic public
  //    placeholder photo (real image → analyze-image can score it). Seed varies by
  //    input+model+variant so variants differ and 2 models on the same photo differ.
  if (model.provider === "mock") {
    const seed = `${(cfg.inputHash ?? "x").slice(0, 8)}-${model.key}-${variantIndex}`;
    console.log("[GenTest] → mock", model.key, "variant=", variantIndex);
    return { imageUrl: `https://picsum.photos/seed/${encodeURIComponent(seed)}/1024`, requestId: `mock-${seed}` };
  }
  // fal.ai: dedicated payload/auth/parser (any fal model, URL pre-built at add-time).
  if (model.provider === "fal") {
    return await callFal(model, imageBase64, variantIndex, prompt);
  }
  // Replicate: POST /predictions, Prefer:wait, version hash from config.
  if (model.provider === "replicate") {
    return await callReplicate(model, imageBase64, variantIndex, prompt);
  }
  // generic & free_custom (identical for v1): real HTTP POST to the model URL.
  if (!model.url) throw new Error(`Model ${model.key} has no URL`);
  // variantIndex lets the endpoint vary the seed per variant (generic — ignored if unused).
  const payload = { ...basePayload(cfg, imageBase64, model.key), variantIndex };
  // REDACTED logging — never log the key, never log the full base64.
  console.log("[GenTest] → call", model.key, "host=", hostOf(model.url), "payload=", { ...payload, image: "<base64 omitted>" });

  const resp = await fetch(model.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(model.api_key ? { Authorization: `Bearer ${model.api_key}` } : {}) },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120_000),
  });
  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`Generation API ${resp.status}: ${body.slice(0, 200)}`);
  }
  const json = await resp.json();
  console.log("[GenTest] ← response", model.key, "status=", resp.status);
  return genericParse(json);
}

// ─── Scoring + AnalysisData (reuse analyze-image edge function) ──────────────
// Returns both quantum scores (for display/comparison) AND analysisData (for
// feeding the production engines — thermal, biometric signals, quantum directives).
// Passes renderMode so analyze-image applies the correct score weights.
async function analyzeAndScore(
  imageBase64: string,
  category: string,
  subCategory: string,
  renderMode?: string,
): Promise<{ scores: ScoreLite | null; analysisData: AnalysisData | null }> {
  try {
    const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/analyze-image`;
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        imageBase64, category, subCategory, language: "en",
        renderMode: renderMode ?? "faithful",  // renderMode-aware weights (scoring fidelity fix)
      }),
      signal: AbortSignal.timeout(90_000),
    });
    if (!resp.ok) {
      console.warn("[GenTest] analyzeAndScore failed:", resp.status);
      return { scores: null, analysisData: null };
    }
    const j = await resp.json();

    // ── Scores ──────────────────────────────────────────────────────────────
    let scores: ScoreLite | null = null;
    const q = j.quantum_scores;
    if (q && q.identity && q.theme && q.aesthetics && q.technical) {
      scores = {
        global: num(q.final_score ?? j.final_score),
        identity: num(q.identity.score),
        theme: num(q.theme.score),
        aesthetics: num(q.aesthetics.score),
        technical: num(q.technical.score),
      };
    } else if (typeof j.final_score === "number") {
      scores = { global: j.final_score, identity: NaN, theme: NaN, aesthetics: NaN, technical: NaN };
    }

    // ── AnalysisData (feeds production engines) ──────────────────────────────
    const ad = j.analysis_data ?? j;  // some versions nest under analysis_data, others at root
    const analysisData: AnalysisData | null = ad ? {
      technical_diagnosis: ad.technical_diagnosis ?? null,
      lighting_conditions: ad.lighting_conditions ?? null,
      detected_skin_tone: ad.detected_skin_tone ?? null,
      detected_framing: ad.detected_framing ?? null,
      person_count: typeof ad.person_count === "number" ? ad.person_count : undefined,
      quantum_scores: q ?? null,
    } : null;

    const hasAnalysis = !!(analysisData?.technical_diagnosis || analysisData?.lighting_conditions);
    console.log(`[GenTest] analyzeAndScore: scores=${scores ? scores.global.toFixed(1) : "null"} analysisData=${hasAnalysis ? "ok" : "missing"}`);
    return { scores, analysisData };
  } catch (e) {
    console.warn("[GenTest] analyzeAndScore error:", e);
    return { scores: null, analysisData: null };
  }
}

function scoreBlock(label: string, out: ScoreLite | null, inp: ScoreLite | null): string {
  if (!out) return `${label}\n_(scoring unavailable)_`;
  const g = inp ? fmtDelta(out.global, inp.global) : out.global.toFixed(1);
  const hasSub = Number.isFinite(out.identity);
  if (!hasSub) return `${label}\n🎯 Global: *${g}*`;
  const sub = (name: string, o: number, i: number | undefined) =>
    i !== undefined && Number.isFinite(i) ? `${name}: ${fmtDelta(o, i)}` : `${name}: ${o.toFixed(1)}`;
  return [
    `${label}`,
    `🎯 Global: *${g}*`,
    `   🧬 ${sub("Identity", out.identity, inp?.identity)}`,
    `   🎭 ${sub("Theme", out.theme, inp?.theme)}`,
    `   🎨 ${sub("Aesthetics", out.aesthetics, inp?.aesthetics)}`,
    `   🔧 ${sub("Technical", out.technical, inp?.technical)}`,
  ].join("\n");
}

// ─── Production prompt builder (Phase 1: engines without Gemini recipes) ────
// Fidelity: "production_engine_no_recipe" — 4 technicians + faithful/creative
// engines fully active; coherentPrompt/recipeContext = '' (Phase 2 will add them).
// Falls back gracefully if analysisData is null (engines still run, lower signal).
const VARIANT_NAMES: Record<number, string> = {
  0: "V1 Sculpteur", 1: "V2 Coloriste", 2: "V3 Opticien", 3: "V4 Restaurateur",
};
const IS_HUMAN_CATEGORIES = ["selfie","portrait","couple","group","fashion","headshot","beauty"];

async function buildProductionPrompt(
  cfg: FlowData,
  analysisData: AnalysisData | null,
  variantIndex: number,
): Promise<{ prompt: string; meta: PromptMeta }> {
  const renderMode   = cfg.renderMode ?? "faithful";
  const intensity    = cfg.enhancementMode ?? "balanced";
  const category     = cfg.category ?? "Selfie/Portrait";
  const subCategory  = cfg.subCategory ?? "Full Image";
  const derivative   = cfg.derivatives?.[0] ?? "Social Media";
  const variantName  = VARIANT_NAMES[variantIndex] ?? `V${variantIndex + 1}`;
  const isHuman      = IS_HUMAN_CATEGORIES.some(h => category.toLowerCase().includes(h));

  if (!analysisData) {
    console.warn(`[GenTest] ⚠️ analysisData unavailable for ${variantName} — engines run with null signals (degraded)`);
  }

  let prompt: string;
  let engineUsed: PromptMeta["engineUsed"];

  if (renderMode === "faithful") {
    const signatureBlend = getSignatureBlend(
      variantIndex,
      analysisData,     // engines handle null gracefully
      derivative,
      intensity as "subtle" | "balanced" | "intense",
      undefined,        // removalPoints — not applicable in test harness
      category,
      "faithful",
    );
    prompt = buildFaithfulPrompt({
      variantIndex,
      signatureBlend,
      coherentPrompt: "",   // Phase 1: no Gemini recipe — see Phase 2 plan
      intensity: intensity as "subtle" | "balanced" | "intense",
      skinTone:         analysisData?.detected_skin_tone,
      category,
      subCategory,
      framingType:      analysisData?.detected_framing ?? subCategory.toLowerCase(),
      detected_framing: analysisData?.detected_framing,
      isBlurrySource:   analysisData?.technical_diagnosis?.sharpness === "soft" ||
                        analysisData?.technical_diagnosis?.sharpness === "motion_blur" ||
                        analysisData?.technical_diagnosis?.sharpness === "out_of_focus",
      personCount:      analysisData?.person_count ?? 1,
      isRefinement:     false,
      targetAspectRatio: "original",
      masterCanvasUsed: false,
      derivative,
    });
    engineUsed = "faithfulEngine";
  } else {
    // Creative mode — Phase 1 note: variants less differentiated without recipeContext.
    // Mark as pre-screening only; Phase 2 adds Gemini recipes for full variant diversity.
    const engine = buildCreativeEngine({
      variantIndex,
      intensity:         intensity as "subtle" | "balanced" | "intense",
      derivative,
      category,
      framingType:       subCategory.toLowerCase(),
      lightingConditions: analysisData?.lighting_conditions as string | undefined,
      skinTone:          analysisData?.detected_skin_tone,
      coherentPrompt:    "",   // Phase 1: no Gemini recipe
      recipeContext:     "",   // Phase 1: no Gemini recipe
      creativeSkinPolicy: { enabled: isHuman },
    });
    prompt = engine.fullDirective;
    engineUsed = "creativeEngine";
  }

  const fidelityLevel: PromptMeta["fidelityLevel"] = analysisData
    ? "production_engine_no_recipe"
    : "production_engine_no_recipe_degraded";

  // Prompt hash — first 12 hex chars of SHA-256 (proof that variants differ)
  const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(prompt));
  const promptHash = Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 12);

  console.log(`[GenTest] 🏭 ${variantName} | engine=${engineUsed} | fidelity=${fidelityLevel} | len=${prompt.length} | hash=${promptHash}`);

  return { prompt, meta: { promptLength: prompt.length, promptHash, engineUsed, fidelityLevel, variantName } };
}

// ─── Photo download (Telegram file_id → base64) ──────────────────────────────
async function downloadTelegramPhoto(ctx: GenTestCtx, fileId: string): Promise<{ base64: string; mime: string; bytes: Uint8Array } | null> {
  const getFileResp = await ctx.tg("getFile", { file_id: fileId });
  const getFileJson = await getFileResp.json();
  const filePath = getFileJson?.result?.file_path as string | undefined;
  if (!filePath) return null;
  const fileResp = await fetch(`https://api.telegram.org/file/bot${ctx.botToken}/${filePath}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!fileResp.ok) return null;
  const buf = new Uint8Array(await fileResp.arrayBuffer());
  const mime = filePath.endsWith(".png") ? "image/png" : "image/jpeg";
  return { base64: `data:${mime};base64,${bytesToBase64(buf)}`, mime, bytes: buf };
}

// ─── Public API ──────────────────────────────────────────────────────────────
export function isGenTestUpdate(body: Record<string, unknown>): boolean {
  const message = body.message as Record<string, unknown> | undefined;
  const text = message?.text as string | undefined;
  if (text === "/start") return true;
  // free-text inputs for the add-model flow (slug/label/url/key). Non-command text only;
  // slash-commands (e.g. /theme, handled earlier in index.ts) fall through untouched.
  if (text && !text.startsWith("/")) return true;
  if (message?.photo) return true;
  const cbData = ((body.callback_query as Record<string, unknown> | undefined)?.data) as string | undefined;
  if (cbData?.startsWith("gt:")) return true;
  return false;
}

export async function handleGenTestUpdate(body: Record<string, unknown>, ctx: GenTestCtx): Promise<void> {
  const message = body.message as Record<string, unknown> | undefined;
  const callback = body.callback_query as Record<string, unknown> | undefined;

  // ── /start menu ──
  if (message?.text === "/start") {
    const chatId = String((message.chat as Record<string, unknown>)?.id ?? "");
    await send(ctx, chatId, "*GlowRate — Generation Test* 🧪\n\nTest & compare image-generation models on the same photo, with scoring.", [
      [{ text: "🧪 Generation Test", callback_data: "gt:start_test" }],
      [{ text: "📊 Compare 2 sessions", callback_data: "gt:start_compare" }],
      [{ text: "⚙️ Models", callback_data: "gt:models" }],
    ]);
    return;
  }

  // ── free text (add-model flow inputs) ──
  if (typeof message?.text === "string") {
    const chatId = String((message.chat as Record<string, unknown>)?.id ?? "");
    await handleTextInput(ctx, chatId, (message.text as string).trim());
    return;
  }

  // ── incoming photo (only meaningful when awaiting image) ──
  if (message?.photo) {
    const chatId = String((message.chat as Record<string, unknown>)?.id ?? "");
    const session = await getActive(ctx, chatId);
    if (!session || session.step !== "await_image") return; // ignore stray photos
    const photos = message.photo as Array<{ file_id: string }>;
    const largest = photos[photos.length - 1];
    await send(ctx, chatId, "⏳ Downloading & hashing your photo...");
    const dl = await downloadTelegramPhoto(ctx, largest.file_id);
    if (!dl) {
      await send(ctx, chatId, "❌ Could not download the photo. Send /start to retry.");
      return;
    }
    const hash = await sha256Hex(dl.bytes);
    const data: FlowData = { ...session.data, imageBase64: dl.base64, imageMime: dl.mime, inputHash: hash };
    await updateActive(ctx, session.id, "await_mode", data);
    await send(ctx, chatId, "✅ Photo received.\n\n*Step 1 — Mode:*", [
      [{ text: "📷 Pro Retouch (faithful)", callback_data: "gt:mode:faithful" }],
      [{ text: "🎨 Creative", callback_data: "gt:mode:creative" }],
    ]);
    return;
  }

  // ── callbacks ──
  if (callback) {
    const data = callback.data as string;
    const chatId = String(((callback.message as Record<string, unknown>)?.chat as Record<string, unknown>)?.id ?? "");
    const cbId = callback.id as string;
    await ctx.tg("answerCallbackQuery", { callback_query_id: cbId });
    await routeCallback(ctx, chatId, data);
    return;
  }
}

// ─── Add-model free-text inputs ──────────────────────────────────────────────
async function handleTextInput(ctx: GenTestCtx, chatId: string, text: string): Promise<void> {
  const session = await getActive(ctx, chatId);
  if (!session) return; // stray text, no active flow → ignore

  if (session.step === "await_model_slug") {
    const slug = text.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 32).replace(/^_+|_+$/g, "");
    if (!slug) { await send(ctx, chatId, "Invalid slug. Send a short identifier (letters/digits/_):"); return; }
    await updateActive(ctx, session.id, "await_model_label", { ...session.data, newSlug: slug });
    await send(ctx, chatId, `Slug: \`${slug}\`\n\nNow send the *display label* (e.g. FLUX Kontext):`);
    return;
  }
  if (session.step === "await_model_label") {
    await updateActive(ctx, session.id, "await_model_provider", { ...session.data, newLabel: text.slice(0, 40) });
    await send(ctx, chatId, "Choose the *provider:*", [
      [{ text: "⚡ FAL AI — model ID only", callback_data: "gt:model_prov:fal" }],
      [{ text: "🔁 Replicate — version hash only", callback_data: "gt:model_prov:replicate" }],
      [{ text: "🧪 mock — free, no key, no cost", callback_data: "gt:model_prov:mock" }],
    ]);
    return;
  }
  if (session.step === "await_model_url") {
    const isFal = session.data.newProvider === "fal";
    let url = text;
    if (isFal) {
      // Accept model ID (fal-ai/x/y) or full URL (https://fal.run/fal-ai/x/y) — normalize to full URL.
      const modelId = text.trim().replace(/^https?:\/\/fal\.run\//, "");
      if (!modelId.includes("/")) {
        await send(ctx, chatId, "❌ Invalid FAL model ID (must contain `/`, e.g. `fal-ai/flux-kontext/dev`). Send it again:");
        return;
      }
      url = `${FAL_BASE_URL}${modelId}`;
    } else {
      let ok = false;
      try { ok = new URL(text).protocol === "https:"; } catch { ok = false; }
      if (!ok) { await send(ctx, chatId, "❌ Invalid URL (must be https://). Send it again:"); return; }
    }
    await updateActive(ctx, session.id, "await_model_key", { ...session.data, newUrl: url });
    await send(ctx, chatId, isFal
      ? "Now paste the *FAL API key* (required):"
      : "Now send the *API key*, or type `skip` for none:");
    return;
  }
  if (session.step === "await_model_version") {
    const version = text.trim();
    if (!version) { await send(ctx, chatId, "❌ Version hash cannot be empty. Send it again:"); return; }
    const data: FlowData = { ...session.data, newConfig: { version } };
    await updateActive(ctx, session.id, "await_model_key", data);
    await send(ctx, chatId, "Now paste the *Replicate API token* (required):");
    return;
  }
  if (session.step === "await_model_key") {
    const isFal = session.data.newProvider === "fal";
    const isReplicate = session.data.newProvider === "replicate";
    const isPaidProvider = isFal || isReplicate;
    const isSkip = text.toLowerCase() === "skip";
    if (isPaidProvider && (isSkip || !text)) {
      await send(ctx, chatId, `❌ ${isReplicate ? "replicate" : "fal"} requires an API key. Paste your key:`);
      return;
    }
    const data: FlowData = { ...session.data, newKey: isSkip ? undefined : text, newKeySet: !isSkip };
    await updateActive(ctx, session.id, "await_model_confirm", data);
    await sendModelConfirm(ctx, chatId, data);
    return;
  }
  // text but not in an add-model step → ignore (button-driven steps don't consume text)
}

// Confirm screen for the add-model flow. NEVER shows the API key (only ✓ set / none).
async function sendModelConfirm(ctx: GenTestCtx, chatId: string, data: FlowData): Promise<void> {
  const provider = data.newProvider ?? "generic";
  const providerLabel = provider === "fal" ? "⚡ FAL AI"
    : provider === "replicate" ? "🔁 Replicate"
    : provider === "mock" ? "🧪 mock"
    : `🌐 ${provider}`;
  const falModelId = provider === "fal" ? (data.newUrl ?? "").replace(FAL_BASE_URL, "") : "";
  const lines = [
    "*Confirm new model:*",
    `• Label: ${data.newLabel}`,
    `• Slug: \`${data.newSlug}\``,
    `• Provider: ${providerLabel}`,
  ];
  if (provider === "mock") {
    lines.push("• Endpoint: n/a (placeholder — no API call, no cost)");
  } else if (provider === "fal") {
    lines.push(`• Model ID: \`${falModelId}\``);
    lines.push(`• Endpoint: \`${FAL_BASE_URL}${falModelId}\``);
  } else if (provider === "replicate") {
    lines.push(`• Version: \`${(data.newConfig?.version ?? "").slice(0, 16)}…\``);
    lines.push("• Endpoint: `api.replicate.com/v1/predictions` (auto)");
  } else {
    lines.push(`• Endpoint: \`${data.newUrl ?? ""}\``);
  }
  lines.push(`• API key: ${provider === "mock" ? "n/a" : (data.newKeySet ? "✓ set" : "none")}`); // never show the key
  await send(ctx, chatId, lines.join("\n"), [[
    { text: "✅ Save", callback_data: "gt:model_save" },
    { text: "❌ Cancel", callback_data: "gt:model_cancel" },
  ]]);
}

// Provider selection (buttons) — branches the add-flow: mock skips url+key.
async function pickModelProvider(ctx: GenTestCtx, chatId: string, raw: string): Promise<void> {
  const session = await getActive(ctx, chatId);
  if (!session || session.step !== "await_model_provider") {
    await send(ctx, chatId, "Add flow expired. /start → ⚙️ Models.");
    return;
  }
  const provider = normProvider(raw);
  if (provider === "mock") {
    const data: FlowData = { ...session.data, newProvider: "mock", newUrl: undefined, newKey: undefined, newKeySet: false };
    await updateActive(ctx, session.id, "await_model_confirm", data);
    await sendModelConfirm(ctx, chatId, data);
    return;
  }
  if (provider === "replicate") {
    // Endpoint is always the fixed Replicate API — skip URL step, go straight to version hash.
    await updateActive(ctx, session.id, "await_model_version", { ...session.data, newProvider: "replicate", newUrl: REPLICATE_ENDPOINT });
    await send(ctx, chatId, `Provider: *🔁 Replicate*\n\nSend the *version hash* (64-char hex) or \`owner/model:version\`:\n\n_(replicate.com → model → Versions tab)_`);
    return;
  }
  if (provider === "generic" || provider === "free_custom") {
    await send(ctx, chatId, "⚠️ Generic/custom providers are temporarily disabled pending SSRF hardening.\n\nUse *FAL AI*, *Replicate*, or *mock*.");
    return;
  }
  // fal → model ID (then key)
  await updateActive(ctx, session.id, "await_model_url", { ...session.data, newProvider: provider });
  await send(ctx, chatId, `Provider: *⚡ FAL AI*\n\nSend the *model ID*, e.g.:\n\`fal-ai/flux-kontext/dev\`\n\`fal-ai/flux-pro/kontext\`\n\n_(paste the full \`https://fal.run/...\` URL and the ID is extracted automatically)_`);
}

async function routeCallback(ctx: GenTestCtx, chatId: string, data: string): Promise<void> {
  // gt:start_test
  if (data === "gt:start_test") {
    await purgeExpired(ctx, chatId);
    await startSession(ctx, chatId, "await_image", {});
    await send(ctx, chatId, "📸 *Generation Test started.*\n\nSend me a photo to test.");
    return;
  }

  // gt:start_compare
  if (data === "gt:start_compare") {
    await beginCompare(ctx, chatId);
    return;
  }

  // ── ⚙️ Models management (stateless reads / self-fetching) ──
  if (data === "gt:models") {
    await send(ctx, chatId, "*⚙️ Models*", [
      [{ text: "📋 List", callback_data: "gt:model_list" }],
      [{ text: "➕ Add", callback_data: "gt:model_add" }],
      [{ text: "🗑 Remove", callback_data: "gt:model_del" }],
    ]);
    return;
  }
  if (data === "gt:model_list") {
    const models = await listModels(ctx);
    if (models.length === 0) { await send(ctx, chatId, "No models yet. Use ➕ Add."); return; }
    const lines = models.map((m) => {
      const loc = m.provider === "mock" ? "placeholder"
        : m.provider === "fal" ? m.url.replace(FAL_BASE_URL, "")
        : m.provider === "replicate" ? `${hostOf(m.url)} · v:${(m.config?.version ?? "").slice(0, 8)}…`
        : hostOf(m.url);
      return `• *${m.label}* (\`${m.key}\`)\n   ${m.provider} · ${loc} · ${(m.created_at ?? "").slice(0, 10)}`;
    });
    await send(ctx, chatId, "*Models:*\n\n" + lines.join("\n\n"));
    return;
  }
  if (data === "gt:model_add") {
    await startSession(ctx, chatId, "await_model_slug", {});
    await send(ctx, chatId, "*Add a model.*\n\nSend the *slug* (short id, e.g. `flux_kontext`):");
    return;
  }
  if (data === "gt:model_del") {
    const models = await listModels(ctx);
    if (models.length === 0) { await send(ctx, chatId, "No models to remove."); return; }
    const btns = models.map((m) => ({ text: `🗑 ${m.label} (${m.key})`, callback_data: `gt:model_delask:${m.key}` }));
    await send(ctx, chatId, "*Remove a model:*", rows(btns, 1));
    return;
  }
  if (data.startsWith("gt:model_delask:")) {
    const slug = data.slice("gt:model_delask:".length);
    await send(ctx, chatId, `Delete model *${slug}* ?`, [[
      { text: "🗑 Yes, delete", callback_data: `gt:model_delyes:${slug}` },
      { text: "↩ No", callback_data: "gt:model_delno" },
    ]]);
    return;
  }
  if (data.startsWith("gt:model_delyes:")) {
    const slug = data.slice("gt:model_delyes:".length);
    await deleteModel(ctx, slug);
    await send(ctx, chatId, `🗑 Deleted *${slug}*.`);
    return;
  }
  if (data === "gt:model_delno") {
    await send(ctx, chatId, "↩ Deletion cancelled.");
    return;
  }
  if (data.startsWith("gt:model_prov:")) {
    await pickModelProvider(ctx, chatId, data.slice("gt:model_prov:".length));
    return;
  }
  if (data === "gt:model_save") {
    await saveModel(ctx, chatId);
    return;
  }
  if (data === "gt:model_cancel") {
    await clearActive(ctx, chatId);
    await send(ctx, chatId, "↩ Cancelled.");
    return;
  }

  const session = await getActive(ctx, chatId);

  // compare picks (handled even when session.step === 'comparing')
  if (data.startsWith("gt:cmpa:")) {
    await pickCompareA(ctx, chatId, data.slice("gt:cmpa:".length));
    return;
  }
  if (data.startsWith("gt:cmpb:")) {
    await pickCompareB(ctx, chatId, data.slice("gt:cmpb:".length));
    return;
  }

  if (!session) {
    await send(ctx, chatId, "⌛ Session expired. Send /start to begin.");
    return;
  }

  // gt:mode:X
  if (data.startsWith("gt:mode:")) {
    const renderMode = data.slice("gt:mode:".length) as "faithful" | "creative";
    await updateActive(ctx, session.id, "await_intensity", { ...session.data, renderMode });
    await send(ctx, chatId, "*Step 2 — Intensity:*", [[
      { text: "Subtle", callback_data: "gt:int:subtle" },
      { text: "Medium", callback_data: "gt:int:balanced" },
      { text: "Intense", callback_data: "gt:int:intense" },
    ]]);
    return;
  }

  // gt:int:X
  if (data.startsWith("gt:int:")) {
    const enhancementMode = data.slice("gt:int:".length) as "subtle" | "balanced" | "intense";
    await updateActive(ctx, session.id, "await_category", { ...session.data, enhancementMode });
    const btns = CATEGORIES.map((c, i) => ({ text: c, callback_data: `gt:cat:${i}` }));
    await send(ctx, chatId, "*Step 3 — Category:*", rows(btns, 2));
    return;
  }

  // gt:cat:idx
  if (data.startsWith("gt:cat:")) {
    const category = CATEGORIES[Number(data.slice("gt:cat:".length))] ?? CATEGORIES[0];
    const faithful = session.data.renderMode === "faithful";
    const allowed = FOCUSES.filter((f) => !faithful || FAITHFUL_ALLOWED_FOCUS.has(f));
    const btns = allowed.map((f) => ({ text: f, callback_data: `gt:foc:${FOCUSES.indexOf(f)}` }));
    await updateActive(ctx, session.id, "await_focus", { ...session.data, category });
    await send(ctx, chatId, `*Step 4 — Focus* (${category}${faithful ? ", faithful-valid only" : ""}):`, rows(btns, 2));
    return;
  }

  // gt:foc:idx
  if (data.startsWith("gt:foc:")) {
    const subCategory = FOCUSES[Number(data.slice("gt:foc:".length))] ?? FOCUSES[0];
    await updateActive(ctx, session.id, "await_derivatives", { ...session.data, subCategory });
    const btns = DERIVATIVES.map((d, i) => ({ text: d, callback_data: `gt:der:${i}` }));
    btns.push({ text: "⏭ Skip", callback_data: "gt:der:skip" });
    await send(ctx, chatId, "*Step 5 — Derivative* (pick one or skip):", rows(btns, 2));
    return;
  }

  // gt:der:X → list models from DB
  if (data.startsWith("gt:der:")) {
    const raw = data.slice("gt:der:".length);
    const derivatives = raw === "skip" ? [] : [DERIVATIVES[Number(raw)] ?? DERIVATIVES[0]];
    await updateActive(ctx, session.id, "await_model", { ...session.data, derivatives });
    const models = await listModels(ctx);
    if (models.length === 0) {
      await send(ctx, chatId, "⚠️ No models configured yet. Add one first:", [[{ text: "⚙️ Models", callback_data: "gt:models" }]]);
      return;
    }
    const btns = models.map((m) => ({ text: m.label, callback_data: `gt:mdl:${m.key}` }));
    await send(ctx, chatId, "*Step 6 — Model to test:*", rows(btns, 1));
    return;
  }

  // gt:mdl:key
  if (data.startsWith("gt:mdl:")) {
    const modelKey = data.slice("gt:mdl:".length);
    const m = await getModel(ctx, modelKey);
    await updateActive(ctx, session.id, "await_variants", {
      ...session.data,
      modelKey,
      modelLabel: m?.label ?? modelKey,
      modelProvider: m ? normProvider(m.provider) : "generic",
    });
    await send(ctx, chatId, "*Step 7 — Number of variants:*", [[
      { text: "1", callback_data: "gt:var:1" },
      { text: "2", callback_data: "gt:var:2" },
      { text: "3", callback_data: "gt:var:3" },
      { text: "4", callback_data: "gt:var:4" },
    ]]);
    return;
  }

  // gt:var:N
  if (data.startsWith("gt:var:")) {
    const n = Math.min(4, Math.max(1, Number(data.slice("gt:var:".length)) || 1));
    const isMock = normProvider(session.data.modelProvider) === "mock";

    if (isMock) {
      // mock: auto-set No Scoring — 0 Gemini calls, pure prompt-flow validation
      const cfg: FlowData = { ...session.data, requestedVariants: n, scoringMode: "none" };
      await updateActive(ctx, session.id, "await_confirm", cfg);
      const summary = [
        "*Confirm:*",
        `• Mode: ${cfg.renderMode}`,
        `• Intensity: ${cfg.enhancementMode}`,
        `• Category: ${cfg.category}`,
        `• Focus: ${cfg.subCategory}`,
        `• Derivatives: ${(cfg.derivatives ?? []).join(", ") || "none"}`,
        `• Model: ${cfg.modelLabel ?? cfg.modelKey} (mock)`,
        `• Variants: ${n}`,
        `• Scoring: 🚫 No Scoring (0 Gemini calls)`,
        `_mock: prompt-only validation — Gemini skipped entirely_`,
      ].join("\n");
      await send(ctx, chatId, summary, [[
        { text: "✅ Generate", callback_data: "gt:go" },
        { text: "❌ Cancel", callback_data: "gt:cancel" },
      ]]);
    } else {
      // real provider: ask for scoring mode
      const cfg: FlowData = { ...session.data, requestedVariants: n };
      await updateActive(ctx, session.id, "await_scoring_mode", cfg);
      await send(ctx, chatId, "*Step 8 — Scoring mode:*\nHow many outputs should be scored with Gemini?", [
        [{ text: "🚫 No Scoring — 0 Gemini calls (quota outage)", callback_data: "gt:score:none" }],
        [{ text: "⚡ Fast Test — input only (2 calls)", callback_data: "gt:score:fast" }],
        [{ text: "⚖️ Balanced Test ✅ — variant 1 only (4 calls)", callback_data: "gt:score:balanced" }],
        [{ text: "🔬 Full Test ⚠️ — all outputs (up to 10 calls)", callback_data: "gt:score:full" }],
      ]);
    }
    return;
  }

  // gt:score:fast | gt:score:balanced | gt:score:full
  if (data.startsWith("gt:score:")) {
    if (!session || session.step !== "await_scoring_mode") return;
    const raw = data.slice("gt:score:".length);
    const scoringMode: "none" | "fast" | "balanced" | "full" =
      raw === "none" || raw === "fast" || raw === "full" ? raw : "balanced";
    const scoringLabel =
      scoringMode === "none"   ? "🚫 No Scoring (0 Gemini calls) — prompt-only" :
      scoringMode === "fast"   ? "⚡ Fast Test (input only, 2 Gemini calls)" :
      scoringMode === "full"   ? "🔬 Full Test (all outputs, up to 10 Gemini calls) ⚠️ expensive" :
                                 "⚖️ Balanced Test (input + variant 1, 4 Gemini calls)";
    const cfg: FlowData = { ...session.data, scoringMode };
    await updateActive(ctx, session.id, "await_confirm", cfg);
    const summary = [
      "*Confirm:*",
      `• Mode: ${cfg.renderMode}`,
      `• Intensity: ${cfg.enhancementMode}`,
      `• Category: ${cfg.category}`,
      `• Focus: ${cfg.subCategory}`,
      `• Derivatives: ${(cfg.derivatives ?? []).join(", ") || "none"}`,
      `• Model: ${cfg.modelLabel ?? cfg.modelKey}`,
      `• Variants: ${cfg.requestedVariants}`,
      `• Scoring: ${scoringLabel}`,
    ].join("\n");
    await send(ctx, chatId, summary, [[
      { text: "✅ Generate", callback_data: "gt:go" },
      { text: "❌ Cancel", callback_data: "gt:cancel" },
    ]]);
    return;
  }

  // gt:cancel
  if (data === "gt:cancel") {
    await updateActive(ctx, session.id, "error", session.data);
    await send(ctx, chatId, "❌ Cancelled. Send /start to begin again.");
    return;
  }

  // gt:go → run generation in background
  if (data === "gt:go") {
    await updateActive(ctx, session.id, "generating", session.data);
    await send(ctx, chatId, "⚙️ Generating & scoring... this can take up to 2 minutes.");
    runBackground(runGeneration(ctx, chatId, session.id, session.data));
    return;
  }
}

async function saveModel(ctx: GenTestCtx, chatId: string): Promise<void> {
  const session = await getActive(ctx, chatId);
  const provider = normProvider(session?.data.newProvider);
  // mock needs no URL; generic/free_custom require one.
  if (!session || !session.data.newSlug || (provider !== "mock" && !session.data.newUrl)) {
    await send(ctx, chatId, "Add flow expired. /start → ⚙️ Models.");
    return;
  }
  const { newSlug, newLabel, newUrl, newKey } = session.data;
  const falModelId = provider === "fal" ? (newUrl ?? "").replace(FAL_BASE_URL, "") : undefined;
  const config: Record<string, string> = provider === "replicate" && session.data.newConfig?.version
    ? { version: session.data.newConfig.version }
    : provider === "fal" && falModelId
    ? { model_id: falModelId }
    : {};
  const { error } = await ctx.supabase.from("telegram_test_model").insert({
    key: newSlug,
    label: newLabel ?? newSlug,
    url: newUrl ?? "", // mock: no endpoint (url column is NOT NULL → store '')
    api_key: provider === "mock" ? null : (newKey ?? null),
    provider,
    config,
  });
  await clearActive(ctx, chatId); // also drops the transient key from session.data
  if (error) {
    await send(ctx, chatId, `❌ Could not add (slug \`${newSlug}\` may already exist).`);
    return;
  }
  await send(ctx, chatId, `✅ Model added: *${newLabel ?? newSlug}* (\`${newSlug}\`, ${provider}).`);
}

// ─── Run generation + scoring + persist ──────────────────────────────────────
async function runGeneration(ctx: GenTestCtx, chatId: string, sessionId: string, cfg: FlowData): Promise<void> {
  try {
    const img = cfg.imageBase64!;
    const category = cfg.category ?? "Selfie/Portrait";
    const subCategory = cfg.subCategory ?? "Full Image";
    const modelKey = cfg.modelKey!;
    const model = await getModel(ctx, modelKey);
    if (!model) {
      await ctx.supabase.from("telegram_test_session").update({ step: "error" }).eq("id", sessionId);
      await send(ctx, chatId, "❌ Model no longer exists (deleted?). Pick another via /start.");
      return;
    }
    if (model.provider === "generic" || model.provider === "free_custom") {
      await ctx.supabase.from("telegram_test_session").update({ step: "error" }).eq("id", sessionId);
      await send(ctx, chatId, "⚠️ Generic/custom providers are temporarily disabled pending SSRF hardening.\n\nSelect a *FAL*, *Replicate*, or *mock* model.");
      return;
    }
    const label = cfg.modelLabel ?? model.label;
    const N = Math.min(4, Math.max(1, cfg.requestedVariants ?? 1));

    const renderMode = cfg.renderMode ?? "faithful";

    // Resolve scoring mode: explicit cfg value, or default by provider
    const scoringMode: "none" | "fast" | "balanced" | "full" =
      cfg.scoringMode ?? (model.provider === "mock" ? "none" : "balanced");
    const analyzeImageWillBeCalled = scoringMode !== "none";
    console.log(`GEN_TEST_SCORING_MODE=${scoringMode}`);
    console.log(`GEN_TEST_PROVIDER=${model.provider}`);
    console.log(`GEN_TEST_ANALYZE_IMAGE_CALLED=${analyzeImageWillBeCalled}`);

    // 1. Analyze input: scores (baseline) + analysisData (feeds production engines)
    // Skipped entirely in "none" mode — 0 Gemini calls, analysisData = null (engines degrade gracefully).
    const { scores: inputScores, analysisData } = analyzeImageWillBeCalled
      ? await analyzeAndScore(img, category, subCategory, renderMode)
      : { scores: null, analysisData: null };
    if (scoringMode === "none") {
      console.log("[GenTest] ⚡ No Scoring mode — analyze-image NOT called, 0 Gemini calls");
    } else if (!analysisData) {
      console.warn("[GenTest] ⚠️ analysis unavailable — degraded fallback: engines run without image-specific signals");
    }

    // 2. Generate N variants sequentially (mirrors the app's sequential variant loop)
    const resultUrls: string[] = [];
    const promptMetas: PromptMeta[] = [];
    let best: ScoreLite | null = null;
    let lastRequestId: string | null = null;
    let produced = 0;

    for (let i = 0; i < N; i++) {
      try {
        // Build production prompt for this variant (Phase 1: engines without Gemini recipes)
        const { prompt, meta } = await buildProductionPrompt(cfg, analysisData, i);
        promptMetas.push(meta);

        const gen = await callGenerationApi(model, cfg, img, i, prompt);
        let outImageForScore = "";
        let sendArg: { type: "url" | "b64"; value: string } | null = null;
        if (gen.imageUrl) {
          sendArg = { type: "url", value: gen.imageUrl };
          resultUrls.push(gen.imageUrl);
          try {
            const r = await fetch(gen.imageUrl, { signal: AbortSignal.timeout(30_000) });
            const b = new Uint8Array(await r.arrayBuffer());
            outImageForScore = `data:image/png;base64,${bytesToBase64(b)}`;
          } catch { /* output image unavailable for scoring */ }
        } else if (gen.imageBase64) {
          const b64 = gen.imageBase64.startsWith("data:") ? gen.imageBase64 : `data:image/png;base64,${gen.imageBase64}`;
          outImageForScore = b64;
          sendArg = { type: "b64", value: b64 };
        }
        if (gen.requestId) lastRequestId = gen.requestId;

        if (!sendArg) {
          await send(ctx, chatId, `⚠️ Variant ${i + 1}/${N}: API returned no image.`);
          continue;
        }

        // Output scoring: gated by scoringMode
        //   fast     → never score outputs (0 Gemini calls per variant)
        //   balanced → score only variant 0 (first output) — 1 Gemini call total for outputs
        //   full     → score every output
        const shouldScoreOutput =
          model.provider !== "mock" && outImageForScore !== "" && (
            scoringMode === "full" ||
            (scoringMode === "balanced" && i === 0)
          );

        const { scores: outScores } = shouldScoreOutput
          ? await analyzeAndScore(outImageForScore, category, subCategory, renderMode)
          : { scores: null };
        if (outScores && (!best || outScores.global > best.global)) best = outScores;
        produced++;

        // Score status label for caption
        const inputStatus = scoringMode === "none"
          ? "Gemini skipped"
          : inputScores ? "input scored" : "input unavailable";
        const outputStatus = scoringMode === "none"
          ? "prompt-only validation"
          : model.provider === "mock"
            ? "mock output not scored — Fast mode"
            : !shouldScoreOutput
              ? `output not scored — ${scoringMode === "balanced" ? "Balanced" : "Fast"} mode`
              : "output scored";

        // Caption: fidelity proof + scoringMode + score status + score block
        const fidelityLine = (
          meta.fidelityLevel === "production_engine_no_recipe" ||
          meta.fidelityLevel === "production_engine_no_recipe_degraded"
        )
          ? `_(${meta.variantName} · ${meta.engineUsed} · ${meta.fidelityLevel} · #${meta.promptHash.slice(0, 8)})_`
          : `_(fallback · #${meta.promptHash.slice(0, 8)})_`;
        const scoredBlock = outScores
          ? scoreBlock("", outScores, inputScores)
          : `_(${outputStatus})_`;
        const caption = [
          `*${label}* — Variant ${i + 1}/${N}`,
          fidelityLine,
          `_Scoring: ${scoringMode} · ${inputStatus} · ${outputStatus}_`,
          "",
          scoredBlock,
        ].join("\n");

        if (sendArg.type === "url") {
          await ctx.tg("sendPhoto", { chat_id: chatId, photo: sendArg.value, caption, parse_mode: "Markdown" });
        } else {
          await ctx.tg("sendMessage", { chat_id: chatId, text: caption + "\n\n_(model returned base64; configure a URL-returning endpoint to preview inline)_", parse_mode: "Markdown" });
        }
      } catch (variantErr) {
        await send(ctx, chatId, `⚠️ Variant ${i + 1}/${N} failed: ${(variantErr instanceof Error ? variantErr.message : String(variantErr)).slice(0, 150)}`);
      }
    }

    if (produced === 0) {
      await ctx.supabase.from("telegram_test_session").update({ step: "error" }).eq("id", sessionId);
      await send(ctx, chatId, "❌ No variant produced an image. Check the model URL / response shape.");
      return;
    }

    // 3. Persist completed session (best variant scores → comparison key)
    // output_scores may be null for fast/balanced modes — Compare handles null gracefully.
    await ctx.supabase.from("telegram_test_session").update({
      step: "done",
      model_key: modelKey,
      input_hash: cfg.inputHash,
      input_scores: inputScores,
      output_scores: best,
      result_urls: resultUrls,
      request_id: lastRequestId,
      data: { ...cfg, promptMetas, scoringMode },  // scoringMode persisted for session review
    }).eq("id", sessionId);

    const bestNote = best ? `Best global: *${best.global.toFixed(1)}*` : `No output scored (${scoringMode} mode)`;
    await send(ctx, chatId, `✅ Done — ${produced}/${N} variant(s). ${bestNote}\n_Input #${(cfg.inputHash ?? "").slice(0, 8)} · use 📊 Compare to pit models on this photo._`);
  } catch (e) {
    console.error("[GenTest] runGeneration error:", e);
    await ctx.supabase.from("telegram_test_session").update({ step: "error" }).eq("id", sessionId).then(() => {}, () => {});
    await send(ctx, chatId, `❌ Generation failed: ${(e instanceof Error ? e.message : String(e)).slice(0, 200)}`);
  }
}

// ─── Comparison flow ─────────────────────────────────────────────────────────
interface DoneRow { id: string; model_key: string | null; input_hash: string | null; input_scores: ScoreLite | null; output_scores: ScoreLite | null; }

async function beginCompare(ctx: GenTestCtx, chatId: string): Promise<void> {
  const { data } = await ctx.supabase
    .from("telegram_test_session")
    .select("id, model_key, input_hash, input_scores, output_scores")
    .eq("chat_id", chatId)
    .eq("step", "done")
    .order("created_at", { ascending: false })
    .limit(8);
  const list = (data ?? []) as DoneRow[];
  if (list.length < 2) {
    await send(ctx, chatId, "📊 Need at least 2 completed tests to compare. Run a few /start tests first.");
    return;
  }
  const labels = await modelLabelMap(ctx, list.map((r) => r.model_key ?? ""));
  const btns = list.map((r) => ({
    text: `${labels.get(r.model_key ?? "") ?? r.model_key ?? "?"} · ${r.output_scores ? r.output_scores.global.toFixed(1) : "?"} · #${(r.input_hash ?? "").slice(0, 6)}`,
    callback_data: `gt:cmpa:${r.id}`,
  }));
  await send(ctx, chatId, "*Compare — pick the FIRST session:*\n_(then you'll pick a second one with the same input photo)_", rows(btns, 1));
}

async function pickCompareA(ctx: GenTestCtx, chatId: string, idA: string): Promise<void> {
  const { data: a } = await ctx.supabase
    .from("telegram_test_session")
    .select("id, model_key, input_hash, input_scores, output_scores")
    .eq("id", idA).maybeSingle();
  if (!a) { await send(ctx, chatId, "Session not found. Send /start."); return; }
  const inputHash = (a as DoneRow).input_hash;
  // store A in a 'comparing' session
  await startSession(ctx, chatId, "comparing", { compareAId: idA, compareHash: inputHash ?? undefined });
  // list other done sessions with SAME input_hash
  const { data: others } = await ctx.supabase
    .from("telegram_test_session")
    .select("id, model_key, input_hash, input_scores, output_scores")
    .eq("chat_id", chatId).eq("step", "done").eq("input_hash", inputHash ?? "")
    .neq("id", idA).order("created_at", { ascending: false }).limit(8);
  const list = (others ?? []) as DoneRow[];
  if (list.length === 0) {
    await send(ctx, chatId, "No other session shares this exact input photo. Compare requires the SAME input.");
    return;
  }
  const labels = await modelLabelMap(ctx, list.map((r) => r.model_key ?? ""));
  const btns = list.map((r) => ({
    text: `${labels.get(r.model_key ?? "") ?? r.model_key ?? "?"} · ${r.output_scores ? r.output_scores.global.toFixed(1) : "?"}`,
    callback_data: `gt:cmpb:${r.id}`,
  }));
  await send(ctx, chatId, "*Pick the SECOND session* (same input):", rows(btns, 1));
}

async function pickCompareB(ctx: GenTestCtx, chatId: string, idB: string): Promise<void> {
  const session = await getActive(ctx, chatId);
  const idA = session?.data.compareAId;
  if (!idA) { await send(ctx, chatId, "Comparison expired. Send /start."); return; }
  const { data: rowsData } = await ctx.supabase
    .from("telegram_test_session")
    .select("id, model_key, input_hash, input_scores, output_scores")
    .in("id", [idA, idB]);
  const map = new Map((rowsData ?? []).map((r: DoneRow) => [r.id, r] as [string, DoneRow]));
  const A = map.get(idA), B = map.get(idB);
  if (!A || !B) { await send(ctx, chatId, "Session(s) not found. Send /start."); return; }
  if (A.input_hash !== B.input_hash) { await send(ctx, chatId, "❌ Sessions don't share the same input. Comparison aborted."); return; }

  const labels = await modelLabelMap(ctx, [A.model_key ?? "", B.model_key ?? ""]);

  const line = (name: string, key: keyof ScoreLite) => {
    const ao = A.output_scores, bo = B.output_scores, ai = A.input_scores, bi = B.input_scores;
    const av = ao ? num(ao[key]) : NaN, bv = bo ? num(bo[key]) : NaN;
    const ad = ao && ai ? av - num(ai[key]) : NaN, bd = bo && bi ? bv - num(bi[key]) : NaN;
    const fmt = (v: number, d: number) => Number.isFinite(v) ? `${v.toFixed(1)}${Number.isFinite(d) ? ` (${d >= 0 ? "+" : ""}${d.toFixed(1)})` : ""}` : "—";
    const win = Number.isFinite(av) && Number.isFinite(bv) ? (av > bv ? " ⬅A" : bv > av ? " B➡" : " =") : "";
    return `${name}: A ${fmt(av, ad)} | B ${fmt(bv, bd)}${win}`;
  };

  const text = [
    "*📊 Comparison (same input)*",
    `A = ${labels.get(A.model_key ?? "") ?? A.model_key}`,
    `B = ${labels.get(B.model_key ?? "") ?? B.model_key}`,
    "",
    line("🎯 Global", "global"),
    line("🧬 Identity", "identity"),
    line("🎭 Theme", "theme"),
    line("🎨 Aesthetics", "aesthetics"),
    line("🔧 Technical", "technical"),
    "",
    "_Identity is criterion #1 for the Model Selection Gate._",
  ].join("\n");

  // close comparing session
  if (session) await ctx.supabase.from("telegram_test_session").update({ step: "done" }).eq("id", session.id);
  await send(ctx, chatId, text);
}

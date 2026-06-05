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
//   - Generic generation API via GEN_API_URL / GEN_API_KEY (NEVER enhance-image SSE).
//   - Scoring reuses the existing analyze-image edge function (no re-implementation).
//   - State persisted in `telegram_test_session` (callback_data stays < 64 bytes).
//   - API keys NEVER logged (redaction).
//   - No blur in test mode (always return raw image to judge quality).
//
// ── HOW TO ADD A NEW MODEL ───────────────────────────────────────────────────
//   Add one entry to MODEL_REGISTRY:
//     myModel: {
//       label: '🟠 My Model',
//       urlEnv: 'GEN_API_URL_MYMODEL',   // falls back to GEN_API_URL
//       keyEnv: 'GEN_API_KEY_MYMODEL',   // falls back to GEN_API_KEY
//       buildPayload: (cfg, imageBase64) => ({ ...your payload shape... }),
//       parseResponse: (json) => ({ imageUrl: json.url }),  // map to {imageUrl|imageBase64}
//     }
//   Set the matching Supabase Edge secrets. No other code change required.
// ============================================================================

import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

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
  | "await_confirm" | "generating" | "comparing" | "done" | "error";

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
  requestedVariants?: number; // 1-4 (mirrors the app's variant count)
  // compare flow:
  compareAId?: string;
  compareHash?: string;
}

interface ScoreLite {
  global: number;
  identity: number;
  theme: number;
  aesthetics: number;
  technical: number;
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

// ─── MODEL_REGISTRY (declarative — 1 entry per model) ────────────────────────
interface ModelEntry {
  label: string;
  urlEnv: string;
  keyEnv: string;
  buildPayload: (cfg: FlowData, imageBase64: string) => Record<string, unknown>;
  parseResponse: (json: Record<string, unknown>) => { imageUrl?: string; imageBase64?: string; requestId?: string };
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

// Standard payload shape passed to every generic endpoint (model adapter may reshape).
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

const MODEL_REGISTRY: Record<string, ModelEntry> = {
  gemini: {
    label: "🔵 Gemini (baseline)",
    urlEnv: "GEN_API_URL_GEMINI", keyEnv: "GEN_API_KEY_GEMINI",
    buildPayload: (cfg, img) => basePayload(cfg, img, "gemini"),
    parseResponse: genericParse,
  },
  flux_kontext: {
    label: "🟣 FLUX Kontext",
    urlEnv: "GEN_API_URL_FLUX", keyEnv: "GEN_API_KEY_FLUX",
    buildPayload: (cfg, img) => basePayload(cfg, img, "flux-kontext"),
    parseResponse: genericParse,
  },
  step1x: {
    label: "🟢 Step1X-Edit",
    urlEnv: "GEN_API_URL_STEP1X", keyEnv: "GEN_API_KEY_STEP1X",
    buildPayload: (cfg, img) => basePayload(cfg, img, "step1x-edit"),
    parseResponse: genericParse,
  },
};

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

async function startSession(ctx: GenTestCtx, chatId: string, step: Step, data: FlowData): Promise<void> {
  // One active flow per chat: clear any leftover in-progress first.
  await ctx.supabase
    .from("telegram_test_session")
    .delete()
    .eq("chat_id", chatId)
    .not("step", "in", "(done,error)");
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

// ─── Generation API call (generic, configurable, redacted logs) ──────────────
async function callGenerationApi(modelKey: string, cfg: FlowData, imageBase64: string, variantIndex = 0): Promise<{ imageUrl?: string; imageBase64?: string; requestId?: string }> {
  const entry = MODEL_REGISTRY[modelKey];
  if (!entry) throw new Error(`Unknown model: ${modelKey}`);
  const url = Deno.env.get(entry.urlEnv) ?? Deno.env.get("GEN_API_URL");
  const key = Deno.env.get(entry.keyEnv) ?? Deno.env.get("GEN_API_KEY");
  if (!url) throw new Error(`No generation endpoint configured (set ${entry.urlEnv} or GEN_API_URL)`);

  // variantIndex lets the endpoint vary the seed per variant (generic — ignored if unused).
  const payload = { ...entry.buildPayload(cfg, imageBase64), variantIndex };
  // REDACTED logging — never log the key, never log the full base64.
  console.log("[GenTest] → call", modelKey, "url=", url, "payload=", { ...payload, image: "<base64 omitted>" });

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120_000),
  });
  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`Generation API ${resp.status}: ${body.slice(0, 200)}`);
  }
  const json = await resp.json();
  console.log("[GenTest] ← response", modelKey, "status=", resp.status);
  return entry.parseResponse(json);
}

// ─── Scoring (reuse analyze-image edge function) ─────────────────────────────
async function scoreImage(imageBase64: string, category: string, subCategory: string): Promise<ScoreLite | null> {
  try {
    const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/analyze-image`;
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ imageBase64, category, subCategory, language: "en" }),
      signal: AbortSignal.timeout(90_000),
    });
    if (!resp.ok) {
      console.warn("[GenTest] scoreImage failed:", resp.status);
      return null;
    }
    const j = await resp.json();
    const q = j.quantum_scores;
    if (q && q.identity && q.theme && q.aesthetics && q.technical) {
      return {
        global: num(q.final_score ?? j.final_score),
        identity: num(q.identity.score),
        theme: num(q.theme.score),
        aesthetics: num(q.aesthetics.score),
        technical: num(q.technical.score),
      };
    }
    if (typeof j.final_score === "number") {
      return { global: j.final_score, identity: NaN, theme: NaN, aesthetics: NaN, technical: NaN };
    }
    return null;
  } catch (e) {
    console.warn("[GenTest] scoreImage error:", e);
    return null;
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
    ]);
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

  // gt:der:X
  if (data.startsWith("gt:der:")) {
    const raw = data.slice("gt:der:".length);
    const derivatives = raw === "skip" ? [] : [DERIVATIVES[Number(raw)] ?? DERIVATIVES[0]];
    await updateActive(ctx, session.id, "await_model", { ...session.data, derivatives });
    const btns = Object.entries(MODEL_REGISTRY).map(([k, v]) => ({ text: v.label, callback_data: `gt:mdl:${k}` }));
    await send(ctx, chatId, "*Step 6 — Model to test:*", rows(btns, 1));
    return;
  }

  // gt:mdl:key
  if (data.startsWith("gt:mdl:")) {
    const modelKey = data.slice("gt:mdl:".length);
    await updateActive(ctx, session.id, "await_variants", { ...session.data, modelKey });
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
    const cfg: FlowData = { ...session.data, requestedVariants: n };
    await updateActive(ctx, session.id, "await_confirm", cfg);
    const summary = [
      "*Step 8 — Confirm:*",
      `• Mode: ${cfg.renderMode}`,
      `• Intensity: ${cfg.enhancementMode}`,
      `• Category: ${cfg.category}`,
      `• Focus: ${cfg.subCategory}`,
      `• Derivatives: ${(cfg.derivatives ?? []).join(", ") || "none"}`,
      `• Model: ${MODEL_REGISTRY[cfg.modelKey ?? ""]?.label ?? cfg.modelKey}`,
      `• Variants: ${n}`,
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

// ─── Run generation + scoring + persist ──────────────────────────────────────
async function runGeneration(ctx: GenTestCtx, chatId: string, sessionId: string, cfg: FlowData): Promise<void> {
  try {
    const img = cfg.imageBase64!;
    const category = cfg.category ?? "Selfie/Portrait";
    const subCategory = cfg.subCategory ?? "Full Image";
    const modelKey = cfg.modelKey!;
    const label = MODEL_REGISTRY[modelKey]?.label ?? modelKey;
    const N = Math.min(4, Math.max(1, cfg.requestedVariants ?? 1));

    // 1. Score the input once (baseline for every variant's delta)
    const inputScores = await scoreImage(img, category, subCategory);

    // 2. Generate N variants sequentially (mirrors the app's sequential variant loop)
    const resultUrls: string[] = [];
    let best: ScoreLite | null = null;
    let lastRequestId: string | null = null;
    let produced = 0;

    for (let i = 0; i < N; i++) {
      try {
        const gen = await callGenerationApi(modelKey, cfg, img, i);
        let outImageForScore = "";
        let sendArg: { type: "url" | "b64"; value: string } | null = null;
        if (gen.imageUrl) {
          sendArg = { type: "url", value: gen.imageUrl };
          resultUrls.push(gen.imageUrl);
          try {
            const r = await fetch(gen.imageUrl, { signal: AbortSignal.timeout(30_000) });
            const b = new Uint8Array(await r.arrayBuffer());
            outImageForScore = `data:image/png;base64,${bytesToBase64(b)}`;
          } catch { /* scoring skipped for this variant */ }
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

        const outScores = outImageForScore ? await scoreImage(outImageForScore, category, subCategory) : null;
        if (outScores && (!best || outScores.global > best.global)) best = outScores;
        produced++;

        const caption = [
          `*${label}* — Variant ${i + 1}/${N}`,
          "",
          scoreBlock("", outScores, inputScores),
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
      await send(ctx, chatId, "❌ No variant produced an image. Check GEN_API_URL / response shape.");
      return;
    }

    // 3. Persist completed session (best variant scores → comparison key)
    await ctx.supabase.from("telegram_test_session").update({
      step: "done",
      model_key: modelKey,
      input_hash: cfg.inputHash,
      input_scores: inputScores,
      output_scores: best,
      result_urls: resultUrls,
      request_id: lastRequestId,
    }).eq("id", sessionId);

    await send(ctx, chatId, `✅ Done — ${produced}/${N} variant(s). Best global: *${best ? best.global.toFixed(1) : "n/a"}*\n_Input #${(cfg.inputHash ?? "").slice(0, 8)} · use 📊 Compare to pit models on this photo._`);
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
  const btns = list.map((r) => ({
    text: `${MODEL_REGISTRY[r.model_key ?? ""]?.label ?? r.model_key ?? "?"} · ${r.output_scores ? r.output_scores.global.toFixed(1) : "?"} · #${(r.input_hash ?? "").slice(0, 6)}`,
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
  const btns = list.map((r) => ({
    text: `${MODEL_REGISTRY[r.model_key ?? ""]?.label ?? r.model_key ?? "?"} · ${r.output_scores ? r.output_scores.global.toFixed(1) : "?"}`,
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
    `A = ${MODEL_REGISTRY[A.model_key ?? ""]?.label ?? A.model_key}`,
    `B = ${MODEL_REGISTRY[B.model_key ?? ""]?.label ?? B.model_key}`,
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

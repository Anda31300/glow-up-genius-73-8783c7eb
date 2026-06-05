import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { initSentry, captureException, flush as sentryFlush } from "../_shared/sentryHelper.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";
import { getOverrides } from "../_shared/overrideReader.ts";
import { buildCompactOraclePrompt } from "../_shared/oracleKnowledge.ts";
import { isGenTestUpdate, handleGenTestUpdate } from "./generationTest.ts";

/**
 * Phase 7: Nexus Oracle — TELEGRAM COMMAND CENTER
 *
 * Single edge function handling two flows:
 *
 * 1. OUTGOING (action: 'notify')
 *    Called by useFeedback.ts after user submits feedback.
 *    → Sends Telegram photo/message with inline Fix buttons
 *    → Calls Oracle (Gemini) and sends 3-plan detail message
 *
 * 2. INCOMING (Telegram webhook callback_query)
 *    Called by Telegram when admin clicks an inline button.
 *    → Fix A: Apply DB overrides from oracle_response
 *    → Fix B: GitHub auto-commit via GitHub API
 *    → Fix C: Dismiss / mark as guardrail
 */

const GEMINI_MODEL = 'gemini-2.5-flash';

// ─── Throttle: prevent auto-report spam ─────────────────────────
// Key = source function name, Value = timestamp of last notification
const _throttleMap = new Map<string, number>();
const THROTTLE_WINDOW_MS = 60_000; // 1 minute between same-source auto-reports

function isThrottled(description: string): boolean {
  // Only throttle auto-reports (prefixed with [AUTO])
  if (!description?.startsWith('[AUTO')) return false;
  // Extract source: "[AUTO] analyze-image: ..." → "analyze-image"
  const match = description.match(/\[AUTO(?:-FE)?\]\s*([^:]+)/);
  const key = match?.[1]?.trim() || 'unknown';
  const now = Date.now();
  const last = _throttleMap.get(key) || 0;
  if (now - last < THROTTLE_WINDOW_MS) {
    console.log(`[telegram-handler] Throttled auto-report from ${key} (${Math.round((now - last) / 1000)}s since last)`);
    return true;
  }
  _throttleMap.set(key, now);
  return false;
}

// ─── 🔐 VF.1: URL validation — prevent SSRF via image/webhook URLs ──────────
function isPublicUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    // Only allow https
    if (parsed.protocol !== 'https:') return false;
    // Block internal/private hostnames
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1') return false;
    if (host.endsWith('.local') || host.endsWith('.internal')) return false;
    // Block private IP ranges (10.x, 172.16-31.x, 192.168.x, 169.254.x)
    const parts = host.split('.');
    if (parts.length === 4 && parts.every(p => /^\d+$/.test(p))) {
      const a = parseInt(parts[0]);
      const b = parseInt(parts[1]);
      if (a === 10) return false;
      if (a === 172 && b >= 16 && b <= 31) return false;
      if (a === 192 && b === 168) return false;
      if (a === 169 && b === 254) return false;
      if (a === 127) return false;
    }
    return true;
  } catch {
    return false;
  }
}

// ─── Telegram API helpers ───────────────────────────────────────

function telegramApi(method: string, body: Record<string, unknown>): Promise<Response> {
  const token = Deno.env.get('TELEGRAM_BOT_TOKEN');
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN not configured');
  // H-02: 10s timeout on external API calls
  return fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
}

function buildScoresText(scores: Record<string, unknown> | null): string {
  if (!scores) return 'Aucun score disponible';

  const lines: string[] = [];

  // 4 macro-categories
  const categories: Record<string, string[]> = {
    'IDENTITY': ['osteological', 'skin_texture', 'skin_tone', 'feature_fidelity'],
    'THEME': ['lighting_match', 'background_logic', 'outfit_coherence', 'mood_alignment'],
    'AESTHETICS': ['color_harmony', 'depth_bokeh', 'composition', 'visual_pop'],
    'TECHNICAL': ['sharpness', 'denoise_quality', 'exposure', 'resolution'],
  };

  for (const [cat, subs] of Object.entries(categories)) {
    const catData = scores[cat.toLowerCase()] as Record<string, unknown> | undefined;
    if (catData && typeof catData === 'object') {
      const catScore = catData.score ?? '?';
      lines.push(`\n📊 ${cat}: ${catScore}/10`);
      for (const sub of subs) {
        const val = catData[sub];
        if (val != null) lines.push(`  • ${sub}: ${val}`);
      }
    }
  }

  // Legacy 4-factor fallback
  if (lines.length === 0) {
    const legacy = ['identity_preservation', 'theme_relevance', 'aesthetic_appeal', 'technical_quality', 'final_score'];
    for (const key of legacy) {
      const val = scores[key];
      if (val != null) {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        lines.push(`${key === 'final_score' ? '⭐' : '•'} ${label}: ${val}`);
      }
    }
  }

  return lines.length > 0 ? lines.join('\n') : 'Scores non disponibles';
}

function buildInlineKeyboard(feedbackId: string) {
  return {
    inline_keyboard: [
      [
        { text: '🔧 Fix A (DB Override)', callback_data: `fix_a:${feedbackId}` },
        { text: '💻 Fix B (GitHub)', callback_data: `fix_b:${feedbackId}` },
      ],
      [
        { text: '🛡️ Fix C (Garde-fou)', callback_data: `fix_c:${feedbackId}` },
      ],
    ],
  };
}

// ─── Oracle prompt (v16.0: uses shared oracleKnowledge module) ──────────────
// Full architecture knowledge is now centralized in _shared/oracleKnowledge.ts
// Sources: GLOW_UP_SYSTEM_ARCHITECTURE.md, PROMPT_UNIVERSAL_INSTRUCTIONS.md,
//          MATRICE_FORCE_FINALE.md, EXPLICATION_MODES_BACKEND.md,
//          FLUX_COMPLET_FAITHFUL_VS_CREATIVE.txt

async function callOracle(prompt: string): Promise<Record<string, unknown> | null> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    console.error('[telegram-handler] No GOOGLE_API_KEY — Oracle disabled');
    return null;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  // v15.4 2.1: Added timeout to prevent indefinite hang
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(30000), // v15.4: 30s timeout for validation
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    console.error('[telegram-handler] Gemini error:', res.status);
    return null;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  try {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch (parseErr) {
    captureException(parseErr);
    console.error('[telegram-handler] Oracle JSON parse failed:', text.slice(0, 300));
    return null;
  }
}

// ─── Triage IA: validate user feedback before forwarding ─────

interface TriageResult {
  validated: boolean;
  reason: string;
  confidence: number;
}

async function triageFeedback(data: {
  feedbackType: string;
  bugCategory?: string;
  description?: string;
  variantScores: Record<string, unknown> | null;
  imageUrl?: string;
}): Promise<TriageResult> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    // Fail-open: no Gemini key → auto-approve
    return { validated: true, reason: 'Gemini unavailable — auto-approved', confidence: 0 };
  }

  const bugRules = `Pour un BUG :
- VALIDER si les scores montrent un problème (score < 6/10) OU si la description est cohérente avec le type de bug
- VALIDER si la catégorie (blur/color/identity_loss/aesthetic) correspond aux scores faibles
- REJETER si les scores sont tous > 8/10 et que la description est vague/incohérente
- REJETER si c'est du spam, du texte sans rapport avec une image, ou de l'abus
- En cas de doute, VALIDER (mieux vaut un faux positif qu'un vrai bug ignoré)`;

  const suggestionRules = `Pour une SUGGESTION :
- VALIDER si c'est cohérent, en rapport avec l'amélioration d'images, et techniquement plausible
- VALIDER si c'est une demande de fonctionnalité claire et compréhensible
- REJETER si c'est du spam, du texte sans aucun sens, ou hors sujet complet
- REJETER si c'est offensant ou malveillant
- En cas de doute, VALIDER`;

  // 🔐 VF.1: Sanitize user description to prevent prompt injection
  const safeDescription = (data.description || '(aucune description)')
    .replace(/```/g, '')       // Remove code fences
    .replace(/\bsystem\b/gi, 'sys') // Neutralize system prompt keywords
    .replace(/\bignore\b/gi, '')    // Neutralize "ignore previous instructions"
    .replace(/\brole\b/gi, '')      // Neutralize role injection
    .substring(0, 500);             // Hard length cap

  const prompt = `Tu es le système de triage de Glow Up Genius v14.6 (app d'amélioration photo IA).

Un utilisateur a soumis un ${data.feedbackType === 'bug' ? 'rapport de bug' : 'suggestion'}.

DONNÉES :
- Type: ${data.feedbackType}
- Catégorie bug: ${data.bugCategory || 'N/A'}
- Description: ${safeDescription}
- Scores de la variante: ${JSON.stringify(data.variantScores || {}, null, 2)}
- Image jointe: ${data.imageUrl ? 'oui' : 'non'}

RÈGLES DE TRIAGE :
${data.feedbackType === 'bug' ? bugRules : suggestionRules}

Réponds en JSON strict :
{ "validated": true, "reason": "explication courte (1 phrase)", "confidence": 0.8 }`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  try {
    // v15.4 2.1: Added timeout to prevent indefinite hang
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000), // v15.4: 15s timeout for triage (small output)
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 256,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      return { validated: true, reason: 'Gemini triage failed — auto-approved', confidence: 0 };
    }

    const geminiData = await res.json();
    const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return { validated: true, reason: 'Empty triage response — auto-approved', confidence: 0 };

    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned) as TriageResult;
    // Ensure validated is a boolean
    return {
      validated: parsed.validated === true,
      reason: String(parsed.reason || 'No reason'),
      confidence: Number(parsed.confidence) || 0,
    };
  } catch (triageParseErr) {
    captureException(triageParseErr);
    return { validated: true, reason: 'Triage parse failed — auto-approved', confidence: 0 };
  }
}

// ─── FLOW 1: Outgoing notification ─────────────────────────────

async function handleNotify(body: Record<string, unknown>, chatId: string): Promise<Response> {
  const {
    feedbackId,
    feedbackType,
    bugCategory,
    description,
    imageUrl,
    originalImageUrl,
    variantScores,
    sseRequestBody,
  } = body as {
    feedbackId?: string;
    feedbackType: string;
    bugCategory?: string;
    description?: string;
    imageUrl?: string;
    originalImageUrl?: string;
    variantScores?: Record<string, unknown>;
    sseRequestBody?: Record<string, unknown>;
  };

  // Throttle auto-reports to prevent spam
  const descStr = typeof description === 'string' ? description : '';
  if (isThrottled(descStr)) {
    return new Response(JSON.stringify({ throttled: true }), { status: 200 });
  }

  // 🛡️ v14.2 WRITE-FIRST: Save notification attempt to DB BEFORE Telegram
  // This ensures we NEVER lose a user report even if Telegram is down
  if (feedbackId) {
    try {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      await supabase
        .from('user_feedback')
        .update({ telegram_status: 'pending', telegram_attempted_at: new Date().toISOString() })
        .eq('id', feedbackId);
    } catch (dbErr) {
      console.warn('[telegram-handler] Write-first DB update failed (non-blocking):', dbErr);
    }
  }

  const isAutoReport = descStr.startsWith('[AUTO');

  // 🛡️ v14.6b TRIAGE IA: Validate user-submitted feedback before forwarding to admin
  // Auto-reports (M16) bypass triage — already validated by scoring pipeline
  if (!isAutoReport && feedbackId) {
    try {
      const triageResult = await triageFeedback({
        feedbackType,
        bugCategory,
        description,
        variantScores: variantScores || null,
        imageUrl,
      });

      // Save triage result to DB
      const triageDb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      await triageDb.from('user_feedback').update({
        triage_status: triageResult.validated ? 'validated' : 'rejected',
        triage_result: triageResult,
      }).eq('id', feedbackId);

      if (!triageResult.validated) {
        console.log(`[telegram-handler] Triage REJECTED feedback ${feedbackId}: ${triageResult.reason} (confidence: ${triageResult.confidence})`);
        await triageDb.from('user_feedback').update({
          status: 'dismissed',
          admin_notes: `[TRIAGE-IA] Rejeté: ${triageResult.reason} (confidence: ${triageResult.confidence.toFixed(2)})`,
        }).eq('id', feedbackId);

        return new Response(JSON.stringify({
          success: true,
          triaged: true,
          validated: false,
          reason: triageResult.reason,
        }), { status: 200 });
      }

      console.log(`[telegram-handler] Triage VALIDATED feedback ${feedbackId}: ${triageResult.reason}`);
    } catch (triageErr) {
      // Fail-open: triage error → let feedback through
      captureException(triageErr, { context: 'triage-fail-open' });
      console.warn('[telegram-handler] Triage error (non-blocking, auto-approved):', triageErr);
    }
  }

  const isBug = feedbackType === 'bug';
  const typeEmoji = isAutoReport ? '🤖' : (isBug ? '🐛' : '💡');
  const typeLabel = isAutoReport ? 'AUTO-BUG' : (isBug ? 'BUG' : 'SUGGESTION');

  // 🔐 VF.1: Whitelist bug categories to prevent injection via category field
  const ALLOWED_CATEGORIES = new Set(['blur', 'color', 'identity_loss', 'aesthetic', 'lighting', 'framing', 'artifact', 'other']);
  const safeBugCategory = bugCategory && ALLOWED_CATEGORIES.has(bugCategory) ? bugCategory : (bugCategory ? 'other' : '');
  const categoryLine = safeBugCategory ? `\n📁 Catégorie: ${safeBugCategory}` : '';
  // 🔐 VF.1: Cap description length + strip Markdown injection attempts
  const safeDesc = typeof description === 'string'
    ? description.replace(/[`*_~\[\]]/g, '').substring(0, 500)
    : '';
  const descLine = safeDesc ? `\n📝 ${safeDesc}` : '';
  const scoresText = buildScoresText(variantScores || null);
  const idLine = feedbackId ? `\n🆔 ${feedbackId}` : '';

  const appUrl = Deno.env.get('APP_URL') || '';
  const dashboardLink = feedbackId && appUrl
    ? `\n🔗 [Open Dashboard](${appUrl}/admin/oracle?feedback=${feedbackId})`
    : '';

  const caption = `${typeEmoji} *${typeLabel}*${categoryLine}${descLine}\n\n*Quantum Delta:*\n${scoresText}${idLine}${dashboardLink}`;

  // Send photo if image available, otherwise text message
  let messageResult;
  const replyMarkup = feedbackId ? buildInlineKeyboard(feedbackId) : undefined;
  let telegramOk = false;

  // 🔐 VF.1: Validate image URL to prevent SSRF before forwarding to Telegram
  const safeImageUrl = imageUrl && isPublicUrl(imageUrl) ? imageUrl : null;

  if (safeImageUrl) {
    messageResult = await telegramApi('sendPhoto', {
      chat_id: chatId,
      photo: safeImageUrl,
      caption: caption.slice(0, 1024), // Telegram caption limit
      parse_mode: 'Markdown',
      reply_markup: replyMarkup,
    });
  } else {
    messageResult = await telegramApi('sendMessage', {
      chat_id: chatId,
      text: caption,
      parse_mode: 'Markdown',
      reply_markup: replyMarkup,
    });
  }

  if (!messageResult.ok) {
    const err = await messageResult.text().catch(() => 'unknown');
    console.error('[telegram-handler] sendMessage/sendPhoto failed:', err);
    // 🛡️ v14.2: Don't return 502 — mark failure in DB and continue to Oracle
    if (feedbackId) {
      try {
        const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
        await supabase.from('user_feedback').update({ telegram_status: 'failed', telegram_error: err }).eq('id', feedbackId);
      } catch (dbErr) { captureException(dbErr); /* non-blocking */ }
    }
  } else {
    telegramOk = true;
    // 🛡️ v14.2: Mark success in DB
    if (feedbackId) {
      try {
        const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
        await supabase.from('user_feedback').update({ telegram_status: 'sent' }).eq('id', feedbackId);
      } catch (dbErr) { captureException(dbErr); /* non-blocking */ }
    }
  }

  // Call Oracle and send detailed plans as second message
  // v15.0: Oracle now runs for auto-reports too (they contain meaningful scoring data)
  if (feedbackId && isBug) {
    try {
      // v15.0: Load overrides to give Oracle current system state
      let overridesSection = '';
      try {
        const oracleSupa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
        const sseCat = (sseRequestBody as Record<string, unknown>)?.category as string | undefined;
        const sseSub = (sseRequestBody as Record<string, unknown>)?.subCategory as string | undefined;
        const sseDeriv = ((sseRequestBody as Record<string, unknown>)?.derivatives as string[] | undefined)?.[0];
        // Narrow cast (pre-existing typing debt surfaced by deno check): the full SupabaseClient
        // generic is excessively deep vs getOverrides' minimal duck-typed OverrideSupabaseClient.
        // oracleSupa really exposes .from().select().eq().or() at runtime → shape satisfied. No behavior change.
        const activeOv = await getOverrides(oracleSupa as unknown as Parameters<typeof getOverrides>[0], sseCat, sseSub, sseDeriv);
        if (activeOv.size > 0) {
          overridesSection = `\nOverrides actifs (${activeOv.size}): ${Array.from(activeOv.entries()).map(([k, v]) => `${k}=${v}`).join(', ')}`;
        }
      } catch (ovErr) { captureException(ovErr); /* non-blocking */ }

      const oraclePrompt = buildCompactOraclePrompt({
        feedbackType,
        bugCategory,
        description,
        variantScores: variantScores || null,
        sseRequestBody: sseRequestBody || null,
        overridesSection,
      });
      const oracleResponse = await callOracle(oraclePrompt);

      if (oracleResponse) {
        // Save oracle response to DB
        const supabase = createClient(
          Deno.env.get('SUPABASE_URL')!,
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
        );
        await supabase
          .from('user_feedback')
          .update({ oracle_response: oracleResponse })
          .eq('id', feedbackId);

        // Format Oracle plans for Telegram
        const optA = oracleResponse.optionA as Record<string, unknown> | undefined;
        const optB = oracleResponse.optionB as Record<string, unknown> | undefined;
        const optC = oracleResponse.optionC as Record<string, unknown> | undefined;
        const analysis = oracleResponse.analysis || 'Analyse non disponible';

        let overridesDetail = '';
        if (optA?.overrides && Array.isArray(optA.overrides)) {
          overridesDetail = (optA.overrides as Array<Record<string, unknown>>)
            .map(o => `  ${o.key} → ${o.value}`)
            .join('\n');
        }

        const rootCause = oracleResponse.rootCause || 'unknown';
        const severity = oracleResponse.severity || 'medium';
        const recommended = oracleResponse.recommended || '?';
        const severityEmoji = severity === 'critical' ? '🔴' : severity === 'high' ? '🟠' : severity === 'medium' ? '🟡' : '🟢';

        const oracleText = `🔮 *ORACLE v15 — 3 Plans (30→3)*

${severityEmoji} *Sévérité:* ${severity} | *Cause:* ${rootCause} | *Recommandé:* ${recommended}
📋 *Analyse:* ${analysis}

🔧 *Option A — ${optA?.label || 'Hotfix DB'}*
${optA?.description || '—'}
${overridesDetail ? `\`\`\`\n${overridesDetail}\n\`\`\`` : ''}
📈 ${optA?.expectedImpact || '—'}

💻 *Option B — ${optB?.label || 'Code Patch'}*
${optB?.description || '—'}
📄 \`${optB?.file || '?'}\` ${optB?.lineRange ? `(${optB.lineRange})` : ''}
📈 ${optB?.expectedImpact || '—'}

🛡️ *Option C — ${optC?.label || 'Garde-fou'}*
${optC?.description || '—'}
📈 ${optC?.expectedImpact || '—'}

👆 Boutons ci-dessus pour appliquer.`;

        await telegramApi('sendMessage', {
          chat_id: chatId,
          text: oracleText,
          parse_mode: 'Markdown',
        });
      }
    } catch (oracleErr) {
      captureException(oracleErr, { context: 'oracle-call-failed' });
      console.warn('[telegram-handler] Oracle call failed (non-blocking):', oracleErr);
    }
  }

  return new Response(JSON.stringify({ success: true, telegramSent: telegramOk }), { status: 200 });
}

// ─── FLOW 2: Incoming callback query (button press) ────────────

async function handleCallbackQuery(
  update: Record<string, unknown>,
  adminChatId: string,
): Promise<Response> {
  const callbackQuery = update.callback_query as Record<string, unknown>;
  if (!callbackQuery) {
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  const from = callbackQuery.from as Record<string, unknown>;
  const message = callbackQuery.message as Record<string, unknown>;
  const callbackData = callbackQuery.callback_data as string;
  const callbackId = callbackQuery.id as string;
  const senderChatId = String((message?.chat as Record<string, unknown>)?.id || from?.id || '');

  // SECURITY: verify sender is the authorized admin
  if (senderChatId !== adminChatId) {
    await telegramApi('answerCallbackQuery', {
      callback_query_id: callbackId,
      text: '⛔ Unauthorized. This bot is restricted.',
      show_alert: true,
    });
    return new Response(JSON.stringify({ error: 'Unauthorized chat_id' }), { status: 401 });
  }

  // ─── v16.3: Theme preview/apply callbacks ────────────────────
  if (callbackData.startsWith('theme_preview:') || callbackData.startsWith('theme_apply:')) {
    const themeAction = callbackData.split(':')[0];
    const themeId = callbackData.split(':')[1];

    const themeInfo: Record<string, { name: string; emoji: string; primary: string; accent: string; desc: string }> = {
      coral: { name: 'Coral', emoji: '🪸', primary: '5 90% 65%', accent: '10 85% 70%', desc: 'Warm coral tones, elegant and modern' },
      neon: { name: 'Neon Genesis', emoji: '💜', primary: '262 72% 58%', accent: '188 94% 53%', desc: 'Bold cyberpunk with purple-cyan contrast' },
      golden: { name: 'Golden Hour', emoji: '🌅', primary: '32 95% 39%', accent: '40 90% 43%', desc: 'Luxurious warm gold, sunset vibes' },
      arctic: { name: 'Arctic Aurora', emoji: '🧊', primary: '199 89% 48%', accent: '160 84% 39%', desc: 'Cool blue-green, fresh and clean' },
      sakura: { name: 'Sakura Bloom', emoji: '🌸', primary: '330 64% 52%', accent: '340 60% 80%', desc: 'Soft pink cherry blossom aesthetic' },
      slate: { name: 'Clean Slate', emoji: '🩶', primary: '218 11% 25%', accent: '215 16% 47%', desc: 'Minimal neutral gray, professional' },
      forest: { name: 'Forest Calm', emoji: '🌲', primary: '85 80% 35%', accent: '85 57% 48%', desc: 'Natural green, earthy and serene' },
      ocean: { name: 'Ocean Breeze', emoji: '🌊', primary: '221 72% 40%', accent: '29 57% 62%', desc: 'Deep navy blue with sandy accent' },
      espresso: { name: 'Espresso', emoji: '☕', primary: '28 80% 27%', accent: '48 98% 89%', desc: 'Rich brown coffee tones, cozy' },
      blue: { name: 'CyberGlow', emoji: '💙', primary: '213 100% 64%', accent: '331 100% 63%', desc: 'Classic blue-pink tech aesthetic' },
      pastel: { name: 'Pastel', emoji: '🩷', primary: '340 87% 77%', accent: '17 100% 90%', desc: 'Soft pastel dream, gentle hues' },
    };

    const info = themeInfo[themeId];
    if (!info) {
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '❌ Unknown theme' });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }

    if (themeAction === 'theme_preview') {
      // Show preview with Apply button
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: `${info.emoji} ${info.name}` });
      await telegramApi('sendMessage', {
        chat_id: senderChatId,
        text: `${info.emoji} *${info.name}*\n\n${info.desc}\n\n🎨 Primary: \`${info.primary}\`\nAccent: \`${info.accent}\`\n\nLight + Dark variants included.`,
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '✅ Apply as Default', callback_data: `theme_apply:${themeId}` },
              { text: '← Back to List', callback_data: 'theme_list' },
            ],
          ],
        },
      });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }

    if (themeAction === 'theme_apply') {
      // Save as default theme in theme_config
      const themeSupa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      await themeSupa
        .from('theme_config')
        .upsert({
          config_key: 'default_theme_family',
          config_value: { family: themeId, name: info.name, applied_at: new Date().toISOString() },
          updated_at: new Date().toISOString(),
        }, { onConflict: 'config_key' });

      await telegramApi('answerCallbackQuery', {
        callback_query_id: callbackId,
        text: `✅ ${info.name} set as default!`,
        show_alert: true,
      });

      // Edit the preview message to confirm
      const previewMsgId = (message as Record<string, unknown>)?.message_id;
      if (previewMsgId) {
        await telegramApi('editMessageText', {
          chat_id: senderChatId,
          message_id: previewMsgId,
          text: `${info.emoji} *${info.name}* — ✅ Applied as default theme\n\n${info.desc}\n\n_New users will see this theme on first visit._`,
          parse_mode: 'Markdown',
        });
      }

      return new Response(JSON.stringify({ ok: true, theme: themeId }), { status: 200 });
    }
  }

  // v16.3: Back to theme list
  if (callbackData === 'theme_list') {
    await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '🎨 Theme list' });
    // Re-send the theme list (can't edit into inline keyboard easily)
    const families = [
      { id: 'coral', emoji: '🪸', name: 'Coral' }, { id: 'neon', emoji: '💜', name: 'Neon Genesis' },
      { id: 'golden', emoji: '🌅', name: 'Golden Hour' }, { id: 'arctic', emoji: '🧊', name: 'Arctic Aurora' },
      { id: 'sakura', emoji: '🌸', name: 'Sakura Bloom' }, { id: 'slate', emoji: '🩶', name: 'Clean Slate' },
      { id: 'forest', emoji: '🌲', name: 'Forest Calm' }, { id: 'ocean', emoji: '🌊', name: 'Ocean Breeze' },
      { id: 'espresso', emoji: '☕', name: 'Espresso' }, { id: 'blue', emoji: '💙', name: 'CyberGlow' },
      { id: 'pastel', emoji: '🩷', name: 'Pastel' },
    ];
    const rows = [];
    for (let i = 0; i < families.length; i += 2) {
      const row = [{ text: `${families[i].emoji} ${families[i].name}`, callback_data: `theme_preview:${families[i].id}` }];
      if (families[i + 1]) row.push({ text: `${families[i + 1].emoji} ${families[i + 1].name}`, callback_data: `theme_preview:${families[i + 1].id}` });
      rows.push(row);
    }
    await telegramApi('sendMessage', {
      chat_id: senderChatId,
      text: `🎨 *GlowRate Theme Engine*\n\nTap a theme to preview.`,
      parse_mode: 'Markdown',
      reply_markup: { inline_keyboard: rows },
    });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  // Parse callback_data: "fix_a:{feedbackId}" | "fix_b:{feedbackId}" | "fix_c:{feedbackId}"
  const [action, feedbackId] = callbackData.split(':');
  if (!feedbackId) {
    await telegramApi('answerCallbackQuery', {
      callback_query_id: callbackId,
      text: '❌ Invalid callback data',
    });
    return new Response(JSON.stringify({ error: 'Invalid callback' }), { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // Load feedback + oracle response
  const { data: feedback, error: fbErr } = await supabase
    .from('user_feedback')
    .select('*')
    .eq('id', feedbackId)
    .single();

  if (fbErr || !feedback) {
    await telegramApi('answerCallbackQuery', {
      callback_query_id: callbackId,
      text: '❌ Feedback not found',
    });
    return new Response(JSON.stringify({ error: 'Feedback not found' }), { status: 404 });
  }

  const oracle = (feedback as Record<string, unknown>).oracle_response as Record<string, unknown> | null;
  let resultText = '';

  // ─── FIX A: Apply DB overrides ─────────────────────────
  if (action === 'fix_a') {
    if (!oracle?.optionA) {
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '❌ Oracle response missing' });
      return new Response(JSON.stringify({ error: 'No oracle optionA' }), { status: 400 });
    }

    const optA = oracle.optionA as Record<string, unknown>;
    const overrides = optA.overrides as Array<Record<string, unknown>> | undefined;

    // v15.1 BU5: Track success/failure — declared at Fix A scope for visibility in resultText
    let appliedCount = 0;
    const failedKeys: string[] = [];

    if (overrides && overrides.length > 0) {
      // 🛡️ v14.2: Validate overrides before insertion
      const ALLOWED_KEYS = new Set([
        'BLUR_BOOST_AMOUNT', 'GROUP_MIN_STRENGTH', 'OUTPAINTING_MIN_STRENGTH',
        'MASTER_CANVAS_MAX_STRENGTH', 'WATERMARK_CONFIG.opacity',
        'NANO_MATRIX.faithful.subtle', 'NANO_MATRIX.faithful.balanced', 'NANO_MATRIX.faithful.intense',
        'NANO_MATRIX.creative.subtle', 'NANO_MATRIX.creative.balanced', 'NANO_MATRIX.creative.intense',
        'FLUX_MATRIX.faithful.subtle', 'FLUX_MATRIX.faithful.balanced', 'FLUX_MATRIX.faithful.intense',
        'FLUX_MATRIX.creative.subtle', 'FLUX_MATRIX.creative.balanced', 'FLUX_MATRIX.creative.intense',
      ]);

      for (const ov of overrides) {
        // Validate key: must be a known system constant
        const key = String(ov.key || '');
        if (!key || key.startsWith('__') || !ALLOWED_KEYS.has(key)) {
          console.warn(`[telegram-handler] Fix A: Rejected invalid override key "${key}"`);
          failedKeys.push(key || '(empty)');
          continue;
        }
        // Validate value: must be a finite number
        const value = Number(ov.value);
        if (!Number.isFinite(value)) {
          console.warn(`[telegram-handler] Fix A: Rejected non-numeric value for "${key}": ${ov.value}`);
          failedKeys.push(key);
          continue;
        }

        const scope = ov.scope as Record<string, unknown> | undefined;

        // v15.1 BU5: Check {error} on every DB write — Supabase JS never throws
        const { error: upsertErr } = await supabase.from('system_overrides').upsert({
          override_key: key,
          override_value: value,
          scope_category: scope?.category || null,
          scope_subcategory: scope?.subcategory || null,
          scope_derivative: scope?.derivative || null,
          source_feedback_id: feedbackId,
          is_active: true,
        }, { onConflict: 'override_key,scope_category,scope_subcategory,scope_derivative' });

        if (upsertErr) {
          console.error(`[telegram-handler] Fix A: DB upsert FAILED for "${key}":`, upsertErr.message);
          failedKeys.push(key);
        } else {
          appliedCount++;
          console.log(`[telegram-handler] Fix A: ✅ "${key}" applied successfully`);
        }
      }

      // v15.1 BU5: If ANY write failed, alert admin with show_alert:true (modal popup)
      if (failedKeys.length > 0 && appliedCount === 0) {
        // TOTAL FAILURE — nothing was applied
        await telegramApi('answerCallbackQuery', {
          callback_query_id: callbackId,
          text: `❌ Fix A ECHOUÉ — 0/${overrides.length} override(s). Erreur DB: ${failedKeys.join(', ')}`,
          show_alert: true,
        });
        // Do NOT mark as resolved — the fix did not apply
        await supabase
          .from('user_feedback')
          .update({ applied_option: 'A', status: 'failed', admin_notes: `Fix A failed: ${failedKeys.join(', ')}` })
          .eq('id', feedbackId);

        return new Response(JSON.stringify({ error: 'All upserts failed', failedKeys }), { status: 500 });
      }

      if (failedKeys.length > 0) {
        // PARTIAL FAILURE — some applied, some failed
        console.warn(`[telegram-handler] Fix A: PARTIAL — ${appliedCount}/${overrides.length} applied, failed: ${failedKeys.join(', ')}`);
      }
    }

    // v15.1 BU5: Only mark resolved if we reach this point (all or partial success)
    await supabase
      .from('user_feedback')
      .update({ applied_option: 'A', status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', feedbackId);

    const appliedTotal = overrides?.length ? `${appliedCount}/${overrides.length}` : '0';
    const warnSuffix = failedKeys.length > 0 ? ` ⚠️ ${failedKeys.length} echec(s)` : '';
    resultText = `✅ Fix A appliqué — ${appliedTotal} override(s) en DB${warnSuffix}`;
  }

  // ─── FIX B: Show code patch details (v15.0: no more auto-commit of prose) ─────
  else if (action === 'fix_b') {
    if (!oracle?.optionB) {
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '❌ Oracle response missing' });
      return new Response(JSON.stringify({ error: 'No oracle optionB' }), { status: 400 });
    }

    const optB = oracle.optionB as Record<string, unknown>;

    // v15.0: Instead of auto-committing prose as code (which was BROKEN),
    // send the patch details to Telegram so the admin can review and apply manually
    const patchFile = optB.file || '?';
    const patchRange = optB.lineRange || optB.diffSuggestion || 'N/A';
    const patchCurrent = optB.currentCode || '';
    const patchFix = optB.suggestedFix || optB.diffSuggestion || 'No fix provided';

    const patchMessage = `💻 *Fix B — Code Patch*

📄 Fichier: \`${patchFile}\`
📍 Lignes: \`${patchRange}\`

${patchCurrent ? `*Code actuel:*\n\`\`\`\n${String(patchCurrent).substring(0, 500)}\n\`\`\`\n` : ''}
*Fix suggéré:*
\`\`\`
${String(patchFix).substring(0, 800)}
\`\`\`

⚠️ _Review et appliquez manuellement via Claude Code ou votre éditeur._`;

    await telegramApi('sendMessage', {
      chat_id: senderChatId,
      text: patchMessage,
      parse_mode: 'Markdown',
    });

    await supabase
      .from('user_feedback')
      .update({ applied_option: 'B', status: 'in_review', resolved_at: new Date().toISOString() })
      .eq('id', feedbackId);

    resultText = `💻 Fix B — Patch affiché (review manuelle)`;
  }

  // ─── FIX C: Dismiss / Garde-fou ────────────────────────
  else if (action === 'fix_c') {
    await supabase
      .from('user_feedback')
      .update({ applied_option: 'C', status: 'dismissed', resolved_at: new Date().toISOString() })
      .eq('id', feedbackId);

    resultText = '🛡️ Fix C — Marqué comme garde-fou / dismissed';
  }

  else {
    resultText = '❌ Action inconnue';
  }

  // Answer the callback query (removes loading spinner on button)
  await telegramApi('answerCallbackQuery', {
    callback_query_id: callbackId,
    text: resultText.slice(0, 200),
  });

  // Edit original message to show result
  const messageId = (message as Record<string, unknown>)?.message_id;
  if (messageId) {
    const originalText = (message as Record<string, unknown>)?.text ||
      (message as Record<string, unknown>)?.caption || '';
    await telegramApi('editMessageText', {
      chat_id: senderChatId,
      message_id: messageId,
      text: `${originalText}\n\n━━━━━━━━━━━━━━━\n${resultText}`,
      parse_mode: 'Markdown',
    }).catch(() => {
      // editMessageText fails on photos, try editMessageCaption
      return telegramApi('editMessageCaption', {
        chat_id: senderChatId,
        message_id: messageId,
        caption: `${String(originalText).slice(0, 800)}\n\n${resultText}`,
        parse_mode: 'Markdown',
      });
    });
  }

  return new Response(JSON.stringify({ success: true, result: resultText }), { status: 200 });
}

// ─── Main handler ───────────────────────────────────────────────

await initSentry();

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // 🔒 Validate Content-Type for requests with JSON body
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  try {
    const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN');
    const TELEGRAM_CHAT_ID = Deno.env.get('TELEGRAM_CHAT_ID');

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      console.warn('[telegram-handler] Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
      return new Response(JSON.stringify({ skipped: true, reason: 'telegram_not_configured' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();

    // 3.7: Handle /theme command from Telegram
    // Usage: /theme — list families
    // Usage: /theme set {"primary_hsl":"350 80% 55%","border_radius":"0.75rem"} — JSON Compiler
    const msgText = (body.message as Record<string, unknown>)?.text as string | undefined;
    if (msgText?.startsWith('/theme')) {
      const chatId = String(((body.message as Record<string, unknown>)?.chat as Record<string, unknown>)?.id || '');
      if (chatId !== TELEGRAM_CHAT_ID) {
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      // Check for JSON Compiler subcommand: /theme set {...}
      const setMatch = msgText.match(/^\/theme\s+set\s+(\{.+\})/s);
      if (setMatch) {
        try {
          const jsonConfig = JSON.parse(setMatch[1]);
          // Persist to theme_config table
          const themeSupa = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
          await themeSupa
            .from('theme_config')
            .upsert({
              config_key: 'json_compiler_override',
              config_value: jsonConfig,
              updated_at: new Date().toISOString(),
            }, { onConflict: 'config_key' });

          const keys = Object.keys(jsonConfig).join(', ');
          await telegramApi('sendMessage', {
            chat_id: chatId,
            text: `🎨 *JSON Theme Compiler*\n\n✅ Config applied to \`theme_config.json_compiler_override\`\n\nKeys: \`${keys}\`\n\n_Frontend will auto-apply on next page load._`,
            parse_mode: 'Markdown',
          });
        } catch (parseErr) {
          await telegramApi('sendMessage', {
            chat_id: chatId,
            text: `❌ Invalid JSON. Usage:\n\`/theme set {"primary_hsl":"350 80% 55%","border_radius":"0.75rem"}\``,
            parse_mode: 'Markdown',
          });
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      // Default: list families with inline keyboard
      const families = [
        { id: 'coral', name: 'Coral', emoji: '🪸', primary: '#FF6F61' },
        { id: 'neon', name: 'Neon Genesis', emoji: '💜', primary: '#7C3AED' },
        { id: 'golden', name: 'Golden Hour', emoji: '🌅', primary: '#C06A05' },
        { id: 'arctic', name: 'Arctic Aurora', emoji: '🧊', primary: '#0EA5E9' },
        { id: 'sakura', name: 'Sakura Bloom', emoji: '🌸', primary: '#D63384' },
        { id: 'slate', name: 'Clean Slate', emoji: '🩶', primary: '#374151' },
        { id: 'forest', name: 'Forest Calm', emoji: '🌲', primary: '#65A30D' },
        { id: 'ocean', name: 'Ocean Breeze', emoji: '🌊', primary: '#1E40AF' },
        { id: 'espresso', name: 'Espresso', emoji: '☕', primary: '#78350F' },
        { id: 'blue', name: 'CyberGlow', emoji: '💙', primary: '#4A9CFF' },
        { id: 'pastel', name: 'Pastel', emoji: '🩷', primary: '#F78DBA' },
      ];

      // Build 2-column inline keyboard
      const rows = [];
      for (let i = 0; i < families.length; i += 2) {
        const row = [{ text: `${families[i].emoji} ${families[i].name}`, callback_data: `theme_preview:${families[i].id}` }];
        if (families[i + 1]) {
          row.push({ text: `${families[i + 1].emoji} ${families[i + 1].name}`, callback_data: `theme_preview:${families[i + 1].id}` });
        }
        rows.push(row);
      }

      await telegramApi('sendMessage', {
        chat_id: chatId,
        text: `🎨 *GlowRate Theme Engine*\n\nTap a theme to preview, then apply as default.\n\n_/theme set \\{"primary\\_hsl":"..."\\} — Custom JSON_`,
        parse_mode: 'Markdown',
        reply_markup: { inline_keyboard: rows },
      });
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // 🔐 VF.1: Telegram webhook signature verification
    // For incoming Telegram updates (callback_query / update_id), verify the secret token
    // set via setWebhook's secret_token parameter. App notifications use internal auth instead.
    const isTelegramWebhook = body.callback_query || body.update_id !== undefined;
    if (isTelegramWebhook) {
      const expectedSecret = Deno.env.get('TELEGRAM_WEBHOOK_SECRET');
      if (expectedSecret) {
        const receivedSecret = req.headers.get('X-Telegram-Bot-Api-Secret-Token') || '';
        if (receivedSecret !== expectedSecret) {
          console.warn('[telegram-handler] 🔐 Telegram webhook secret mismatch — rejecting');
          return new Response(JSON.stringify({ error: 'Forbidden' }), {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
    }

    // 🧪 Generation Test feature (Model Selection Gate harness) — additive routing.
    // Handles /start menu, incoming photos, and gt:* callbacks. Restricted to the
    // admin chat for cost safety (GEN_API + analyze-image are billable).
    if (isGenTestUpdate(body)) {
      const gtChatId = String(
        ((body.message as Record<string, unknown>)?.chat as Record<string, unknown>)?.id ??
        (((body.callback_query as Record<string, unknown>)?.message as Record<string, unknown>)?.chat as Record<string, unknown>)?.id ??
        ''
      );
      if (gtChatId !== TELEGRAM_CHAT_ID) {
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const gtSupabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      await handleGenTestUpdate(body, { tg: telegramApi, supabase: gtSupabase, botToken: TELEGRAM_BOT_TOKEN });
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Detect mode: Telegram webhook (has update_id/callback_query) vs app notification (has action)
    if (isTelegramWebhook) {
      // INCOMING: Telegram webhook callback
      const res = await handleCallbackQuery(body, TELEGRAM_CHAT_ID);
      const resBody = await res.text();
      return new Response(resBody, {
        status: res.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (body.action === 'notify') {
      // OUTGOING: App notification
      const res = await handleNotify(body, TELEGRAM_CHAT_ID);
      const resBody = await res.text();
      return new Response(resBody, {
        status: res.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Unknown action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[telegram-handler] Error:', error);
    captureException(error, { function: 'telegram-handler' });
    await sentryFlush();
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { initSentry, captureException, flush as sentryFlush } from "../_shared/sentryHelper.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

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

const GEMINI_MODEL = 'gemini-3-flash-preview';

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

// ─── Oracle prompt (reuses consult-oracle logic) ────────────────

function buildOraclePrompt(data: {
  feedbackType: string;
  bugCategory?: string;
  description?: string;
  variantScores: Record<string, unknown> | null;
  sseRequestBody: Record<string, unknown> | null;
}): string {
  return `Tu es l'Oracle du système Glow Up Genius v14.6. Un système d'amélioration d'images par IA.

RAPPORT DE ${data.bugCategory ? 'BUG' : 'SUGGESTION'} :
- Type: ${data.bugCategory || 'suggestion'}
- Description utilisateur: ${data.description || 'Aucune description'}
- Scores de la variante: ${JSON.stringify(data.variantScores || {}, null, 2)}
- Configuration SSE utilisée: ${JSON.stringify(data.sseRequestBody || {}, null, 2)}

CONSTANTES ACTUELLES DU SYSTÈME (overridables) :
- BLUR_BOOST_AMOUNT = 0.20 (cap: 0.70)
- GROUP_MIN_STRENGTH = 0.65
- OUTPAINTING_MIN_STRENGTH = 0.80
- MASTER_CANVAS_MAX_STRENGTH = 0.42
- WATERMARK_CONFIG.opacity = 0.20
- NANO_MATRIX strength (faithful): subtle=0.38, balanced=0.48, intense=0.58
- NANO_MATRIX strength (creative): subtle=0.55, balanced=0.70, intense=0.85
- FLUX_MATRIX strength (faithful): subtle=0.30, balanced=0.40, intense=0.50
- FLUX_MATRIX strength (creative): subtle=0.40, balanced=0.55, intense=0.68

RÈGLE 30 TO 3 : Simule mentalement 30 plans de correction. Présente les 3 meilleurs :

Réponds en JSON strict avec cette structure exacte :
{
  "analysis": "Brève analyse du problème (2-3 phrases)",
  "optionA": {
    "label": "Hotfix DB",
    "description": "Description courte de la correction",
    "overrides": [
      { "key": "NOM_CONSTANTE", "value": NOUVELLE_VALEUR, "scope": { "category": null, "subcategory": null, "derivative": null } }
    ],
    "expectedImpact": "Impact attendu sur les scores"
  },
  "optionB": {
    "label": "Commit GitHub",
    "description": "Description de la modification code",
    "file": "chemin/du/fichier.ts",
    "diffSuggestion": "Description du changement à effectuer",
    "expectedImpact": "Impact attendu"
  },
  "optionC": {
    "label": "Test / Garde-fou",
    "type": "regression_test",
    "description": "Description du test ou garde-fou à ajouter",
    "expectedImpact": "Protection future"
  }
}`;
}

async function callOracle(prompt: string): Promise<Record<string, unknown> | null> {
  const apiKey = Deno.env.get('GOOGLE_API_KEY');
  if (!apiKey) {
    console.error('[telegram-handler] No GOOGLE_API_KEY — Oracle disabled');
    return null;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: 'minimal' },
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
  } catch {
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

  const prompt = `Tu es le système de triage de Glow Up Genius v14.6 (app d'amélioration photo IA).

Un utilisateur a soumis un ${data.feedbackType === 'bug' ? 'rapport de bug' : 'suggestion'}.

DONNÉES :
- Type: ${data.feedbackType}
- Catégorie bug: ${data.bugCategory || 'N/A'}
- Description: ${data.description || '(aucune description)'}
- Scores de la variante: ${JSON.stringify(data.variantScores || {}, null, 2)}
- Image jointe: ${data.imageUrl ? 'oui' : 'non'}

RÈGLES DE TRIAGE :
${data.feedbackType === 'bug' ? bugRules : suggestionRules}

Réponds en JSON strict :
{ "validated": true, "reason": "explication courte (1 phrase)", "confidence": 0.8 }`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
  } catch {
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
      console.warn('[telegram-handler] Triage error (non-blocking, auto-approved):', triageErr);
    }
  }

  const isBug = feedbackType === 'bug';
  const typeEmoji = isAutoReport ? '🤖' : (isBug ? '🐛' : '💡');
  const typeLabel = isAutoReport ? 'AUTO-BUG' : (isBug ? 'BUG' : 'SUGGESTION');
  const categoryLine = bugCategory ? `\n📁 Catégorie: ${bugCategory}` : '';
  const descLine = description ? `\n📝 ${description}` : '';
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

  if (imageUrl) {
    messageResult = await telegramApi('sendPhoto', {
      chat_id: chatId,
      photo: imageUrl,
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
      } catch { /* non-blocking */ }
    }
  } else {
    telegramOk = true;
    // 🛡️ v14.2: Mark success in DB
    if (feedbackId) {
      try {
        const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
        await supabase.from('user_feedback').update({ telegram_status: 'sent' }).eq('id', feedbackId);
      } catch { /* non-blocking */ }
    }
  }

  // Call Oracle and send detailed plans as second message
  // Skip Oracle for auto-reports (no meaningful user description to analyze)
  if (feedbackId && isBug && !isAutoReport) {
    try {
      const oraclePrompt = buildOraclePrompt({
        feedbackType,
        bugCategory,
        description,
        variantScores: variantScores || null,
        sseRequestBody: sseRequestBody || null,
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

        const oracleText = `🔮 *ORACLE — 3 Plans (30→3)*

📋 *Analyse:* ${analysis}

🔧 *Option A — ${optA?.label || 'Hotfix DB'}*
${optA?.description || '—'}
${overridesDetail ? `\`\`\`\n${overridesDetail}\n\`\`\`` : ''}
📈 ${optA?.expectedImpact || '—'}

💻 *Option B — ${optB?.label || 'Commit GitHub'}*
${optB?.description || '—'}
📄 Fichier: \`${optB?.file || '?'}\`
📈 ${optB?.expectedImpact || '—'}

🛡️ *Option C — ${optC?.label || 'Garde-fou'}*
${optC?.description || '—'}
📈 ${optC?.expectedImpact || '—'}

👆 Utilisez les boutons du message précédent pour appliquer.`;

        await telegramApi('sendMessage', {
          chat_id: chatId,
          text: oracleText,
          parse_mode: 'Markdown',
        });
      }
    } catch (oracleErr) {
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
          continue;
        }
        // Validate value: must be a finite number
        const value = Number(ov.value);
        if (!Number.isFinite(value)) {
          console.warn(`[telegram-handler] Fix A: Rejected non-numeric value for "${key}": ${ov.value}`);
          continue;
        }

        const scope = ov.scope as Record<string, unknown> | undefined;
        await supabase.from('system_overrides').upsert({
          override_key: key,
          override_value: value,
          scope_category: scope?.category || null,
          scope_subcategory: scope?.subcategory || null,
          scope_derivative: scope?.derivative || null,
          source_feedback_id: feedbackId,
          is_active: true,
        }, { onConflict: 'override_key,scope_category,scope_subcategory,scope_derivative' });
      }
    }

    await supabase
      .from('user_feedback')
      .update({ applied_option: 'A', status: 'resolved', resolved_at: new Date().toISOString() })
      .eq('id', feedbackId);

    resultText = `✅ Fix A appliqué — ${overrides?.length || 0} override(s) en DB`;
  }

  // ─── FIX B: GitHub auto-commit ─────────────────────────
  else if (action === 'fix_b') {
    if (!oracle?.optionB) {
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '❌ Oracle response missing' });
      return new Response(JSON.stringify({ error: 'No oracle optionB' }), { status: 400 });
    }

    const optB = oracle.optionB as Record<string, unknown>;
    const GITHUB_PAT = Deno.env.get('GITHUB_PAT');
    const GITHUB_REPO = Deno.env.get('GITHUB_REPO');
    const GITHUB_BRANCH = Deno.env.get('GITHUB_BRANCH') || 'main';

    if (!GITHUB_PAT || !GITHUB_REPO) {
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '❌ GitHub not configured' });
      return new Response(JSON.stringify({ error: 'GitHub not configured' }), { status: 500 });
    }

    const ghHeaders = {
      'Authorization': `Bearer ${GITHUB_PAT}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    const apiBase = `https://api.github.com/repos/${GITHUB_REPO}`;

    // 🛡️ v14.2: Pre-validate GITHUB_PAT before 6-step commit flow
    try {
      const patCheck = await fetch(`${apiBase}`, { headers: ghHeaders });
      if (!patCheck.ok) {
        const errText = await patCheck.text().catch(() => '');
        console.error(`[telegram-handler] GITHUB_PAT validation failed: ${patCheck.status} ${errText}`);
        await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: `❌ GitHub PAT invalid (${patCheck.status})`, show_alert: true });
        return new Response(JSON.stringify({ error: `GitHub PAT invalid: ${patCheck.status}` }), { status: 401 });
      }
    } catch (patErr) {
      console.error('[telegram-handler] GITHUB_PAT pre-check network error:', patErr);
      await telegramApi('answerCallbackQuery', { callback_query_id: callbackId, text: '❌ GitHub unreachable' });
      return new Response(JSON.stringify({ error: 'GitHub unreachable' }), { status: 502 });
    }

    try {
      // GitHub 6-step commit flow
      const refRes = await fetch(`${apiBase}/git/refs/heads/${GITHUB_BRANCH}`, { headers: ghHeaders });
      if (!refRes.ok) throw new Error(`ref failed: ${refRes.status}`);
      const refData = await refRes.json();
      const latestSha = refData.object.sha;

      const commitRes = await fetch(`${apiBase}/git/commits/${latestSha}`, { headers: ghHeaders });
      const commitData = await commitRes.json();

      const fileContent = String(optB.diffSuggestion || '// Oracle suggested fix');
      const blobRes = await fetch(`${apiBase}/git/blobs`, {
        method: 'POST',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: fileContent, encoding: 'utf-8' }),
      });
      const blobData = await blobRes.json();

      const treeRes = await fetch(`${apiBase}/git/trees`, {
        method: 'POST',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base_tree: commitData.tree.sha,
          tree: [{ path: String(optB.file), mode: '100644', type: 'blob', sha: blobData.sha }],
        }),
      });
      const treeData = await treeRes.json();

      const newCommitRes = await fetch(`${apiBase}/git/commits`, {
        method: 'POST',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[TELEGRAM-ORACLE-FIX] : user_report_id_${feedbackId}`,
          tree: treeData.sha,
          parents: [latestSha],
        }),
      });
      const newCommitData = await newCommitRes.json();

      const updateRes = await fetch(`${apiBase}/git/refs/heads/${GITHUB_BRANCH}`, {
        method: 'PATCH',
        headers: { ...ghHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sha: newCommitData.sha }),
      });

      if (!updateRes.ok) throw new Error(`update ref failed: ${updateRes.status}`);

      await supabase
        .from('user_feedback')
        .update({ applied_option: 'B', status: 'resolved', resolved_at: new Date().toISOString() })
        .eq('id', feedbackId);

      resultText = `✅ Fix B — Commit pushed: ${newCommitData.sha?.slice(0, 7)}`;
    } catch (ghErr) {
      console.error('[telegram-handler] GitHub commit failed:', ghErr);
      resultText = `❌ GitHub commit failed: ${ghErr instanceof Error ? ghErr.message : 'unknown'}`;
    }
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
    const msgText = (body.message as Record<string, unknown>)?.text as string | undefined;
    if (msgText?.startsWith('/theme')) {
      const chatId = String(((body.message as Record<string, unknown>)?.chat as Record<string, unknown>)?.id || '');
      if (chatId !== TELEGRAM_CHAT_ID) {
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
      const families = [
        { name: 'Coral', emoji: '🪸' },
        { name: 'Neon Genesis', emoji: '💜' },
        { name: 'Golden Hour', emoji: '🌅' },
        { name: 'Arctic Aurora', emoji: '🧊' },
        { name: 'Sakura Bloom', emoji: '🌸' },
        { name: 'Clean Slate', emoji: '🩶' },
        { name: 'Forest Calm', emoji: '🌲' },
        { name: 'Ocean Breeze', emoji: '🌊' },
        { name: 'Espresso', emoji: '☕' },
        { name: 'CyberGlow', emoji: '💙' },
        { name: 'Pastel', emoji: '🩷' },
      ];
      const themeList = families.map((f) => `${f.emoji} ${f.name}`).join('\n');
      await telegramApi('sendMessage', {
        chat_id: chatId,
        text: `🎨 *GUG Theme Engine v3*\n\n${themeList}\n\n_4 thèmes Premium: Neon, Golden, Arctic, Sakura_\n_Chaque thème supporte Light + Dark mode_\n\nGérez via Admin Panel → Themes`,
        parse_mode: 'Markdown',
      });
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Detect mode: Telegram webhook (has update_id/callback_query) vs app notification (has action)
    if (body.callback_query || body.update_id !== undefined) {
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

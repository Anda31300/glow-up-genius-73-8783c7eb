import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

/**
 * Phase 7: Nexus Oracle — PILIER 2 [MESSENGER]
 * Sends Discord webhook notification when new feedback is submitted.
 */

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
    const webhookUrl = Deno.env.get('DISCORD_WEBHOOK_URL');
    if (!webhookUrl) {
      console.warn('[notify-webhook] No DISCORD_WEBHOOK_URL configured — skipping');
      return new Response(JSON.stringify({ skipped: true, reason: 'no_webhook_url' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const {
      feedbackType,
      bugCategory,
      description,
      imageUrl,
      variantScores,
    } = body;

    // Build Discord embed
    const isBot = feedbackType === 'bug';
    const color = isBot ? 0xFF4444 : 0x44AAFF; // Red for bugs, blue for suggestions
    const typeLabel = isBot ? 'BUG' : 'SUGGESTION';
    const categoryLabel = bugCategory ? ` — ${bugCategory}` : '';

    const fields: Array<{ name: string; value: string; inline: boolean }> = [];

    if (bugCategory) {
      fields.push({ name: 'Category', value: bugCategory, inline: true });
    }

    if (variantScores) {
      const scores = variantScores as Record<string, number>;
      const scoreLines = [
        scores.identity_preservation != null ? `Identity: ${scores.identity_preservation?.toFixed(1)}` : null,
        scores.theme_relevance != null ? `Theme: ${scores.theme_relevance?.toFixed(1)}` : null,
        scores.aesthetic_appeal != null ? `Aesthetic: ${scores.aesthetic_appeal?.toFixed(1)}` : null,
        scores.technical_quality != null ? `Technical: ${scores.technical_quality?.toFixed(1)}` : null,
        scores.final_score != null ? `**Final: ${scores.final_score?.toFixed(1)}**` : null,
      ].filter(Boolean).join('\n');

      if (scoreLines) {
        fields.push({ name: 'Scores', value: scoreLines, inline: true });
      }
    }

    if (description) {
      fields.push({ name: 'Description', value: description.slice(0, 200), inline: false });
    }

    const appUrl = Deno.env.get('APP_URL') || 'https://glowupgenius.com';

    const embed = {
      title: `[${typeLabel}]${categoryLabel}`,
      description: description ? description.slice(0, 100) : (isBot ? 'New bug report' : 'New suggestion'),
      color,
      fields,
      thumbnail: imageUrl ? { url: imageUrl } : undefined,
      footer: { text: 'Glow Up Genius — Nexus Oracle' },
      timestamp: new Date().toISOString(),
    };

    const discordPayload = {
      embeds: [embed],
    };

    const discordResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(discordPayload),
    });

    if (!discordResponse.ok) {
      const errorText = await discordResponse.text().catch(() => 'unknown');
      console.error('[notify-webhook] Discord API error:', discordResponse.status, errorText);
      return new Response(JSON.stringify({ success: false, error: `Discord ${discordResponse.status}` }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[notify-webhook] Error:', error);
    return new Response(JSON.stringify({ success: false, error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

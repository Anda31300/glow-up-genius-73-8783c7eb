import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { getOverrides } from "../_shared/overrideReader.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";
import { buildFullOraclePrompt } from "../_shared/oracleKnowledge.ts";

/**
 * Phase 7: Nexus Oracle — PILIER 3 [BRAIN] v16.0
 * Consults Gemini AI with REAL system architecture + edge function logs.
 * Generates 3 actionable fix plans (30 TO 3 rule) with impact scores:
 *   Option A (Hotfix DB): Override variables in system_overrides
 *   Option B (Code Patch): Precise diff with file path + line numbers + valid TypeScript
 *   Option C (Test/Garde-fou): Regression test or guardrail
 */

const GEMINI_MODEL = 'gemini-2.5-flash';

// ─── Fetch recent edge function logs from Supabase Management API ────────
async function fetchRecentLogs(supabaseUrl: string): Promise<string> {
  const accessToken = Deno.env.get('SUPABASE_ACCESS_TOKEN');
  if (!accessToken) {
    return '[Logs unavailable: SUPABASE_ACCESS_TOKEN not configured]';
  }

  // Extract project ref from URL: https://{ref}.supabase.co → {ref}
  const refMatch = supabaseUrl.match(/https:\/\/([^.]+)\.supabase/);
  if (!refMatch) return '[Logs unavailable: cannot parse project ref]';
  const projectRef = refMatch[1];

  try {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    // Fetch edge function logs via Management API
    const logsUrl = `https://api.supabase.com/v1/projects/${projectRef}/analytics/endpoints/logs.edge-functions?iso_timestamp_start=${oneHourAgo.toISOString()}&iso_timestamp_end=${now.toISOString()}`;

    const res = await fetch(logsUrl, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return `[Logs unavailable: Management API returned ${res.status}]`;
    }

    const data = await res.json();
    const logs = (data.result || data || []) as Array<Record<string, unknown>>;

    // Filter for errors/warnings only + limit to last 20
    const relevantLogs = logs
      .filter((log: Record<string, unknown>) => {
        const msg = String(log.event_message || log.message || '');
        return msg.includes('ERROR') || msg.includes('error') ||
               msg.includes('WARN') || msg.includes('warn') ||
               msg.includes('FAILED') || msg.includes('failed') ||
               msg.includes('RED') || msg.includes('timeout') ||
               msg.includes('429') || msg.includes('502') || msg.includes('500');
      })
      .slice(-20)
      .map((log: Record<string, unknown>) => {
        const ts = log.timestamp || log.iso_timestamp_start || '';
        const fn = log.function_id || log.metadata?.function_name || '?';
        const msg = String(log.event_message || log.message || '').substring(0, 200);
        return `[${ts}] ${fn}: ${msg}`;
      });

    if (relevantLogs.length === 0) {
      return '[No errors/warnings in the last hour — system nominal]';
    }

    return relevantLogs.join('\n');
  } catch (err) {
    return `[Logs fetch error: ${err instanceof Error ? err.message : 'unknown'}]`;
  }
}

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { feedbackId, sseRequestBody, variantScores, description, bugCategory } = body;

    // Load active overrides
    const category = (sseRequestBody as Record<string, unknown>)?.category as string | undefined;
    const subCategory = (sseRequestBody as Record<string, unknown>)?.subCategory as string | undefined;
    const derivative = (sseRequestBody as Record<string, unknown>)?.derivatives?.[0] as string | undefined;
    const activeOverrides = await getOverrides(supabase, category, subCategory, derivative);
    const overridesSection = activeOverrides.size > 0
      ? `\nOVERRIDES ACTIFS (${activeOverrides.size}):\n${Array.from(activeOverrides.entries()).map(([k, v]) => `- ${k} = ${v}`).join('\n')}`
      : '\nAucun override actif.';

    // Fetch recent edge function logs
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const recentLogs = await fetchRecentLogs(supabaseUrl);

    // Fetch recent feedback history (last 20) for pattern detection
    let feedbackHistory = '';
    let patternAlert = '';
    try {
      const { data: recentFeedback } = await supabase
        .from('user_feedback')
        .select('id, feedback_type, bug_category, description, created_at, status, applied_option')
        .order('created_at', { ascending: false })
        .limit(20);

      if (recentFeedback && recentFeedback.length > 0) {
        feedbackHistory = recentFeedback.slice(0, 10).map((fb: Record<string, unknown>) =>
          `- [${fb.created_at}] ${fb.feedback_type}/${fb.bug_category || 'n/a'}: ${String(fb.description || '').substring(0, 80)} → ${fb.status} ${fb.applied_option ? `(Fix ${fb.applied_option})` : ''}`
        ).join('\n');

        // v16.1 PATTERN DETECTION: Count recurring bug categories
        const categoryCounts: Record<string, number> = {};
        const unresolvedByCategory: Record<string, number> = {};
        for (const fb of recentFeedback) {
          const cat = String(fb.bug_category || 'other');
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
          if (fb.status !== 'resolved' && fb.status !== 'dismissed') {
            unresolvedByCategory[cat] = (unresolvedByCategory[cat] || 0) + 1;
          }
        }

        const recurring = Object.entries(categoryCounts)
          .filter(([, count]) => count >= 3)
          .sort(([, a], [, b]) => b - a);

        if (recurring.length > 0) {
          patternAlert = `\n⚠️ RECURRING PATTERNS DETECTED (last 20 feedbacks):\n` +
            recurring.map(([cat, count]) =>
              `- "${cat}": ${count} occurrences (${unresolvedByCategory[cat] || 0} unresolved) → SYSTEMIC ISSUE, prioritize root cause fix`
            ).join('\n');

          // Check if previous fixes for this category failed (applied but recurred)
          const appliedFixes = recentFeedback.filter(
            (fb: Record<string, unknown>) => fb.bug_category === bugCategory && fb.applied_option && fb.status === 'resolved'
          );
          if (appliedFixes.length > 0 && categoryCounts[bugCategory || 'other'] >= 3) {
            patternAlert += `\n🔴 FIX REGRESSION: "${bugCategory}" was previously fixed (${appliedFixes.length}x) but keeps recurring. Previous fixes are INEFFECTIVE — need deeper root cause analysis.`;
          }
        }
      }
    } catch { feedbackHistory = '[Feedback history unavailable]'; }

    // ═══════════════════════════════════════════════════════════════════════
    // v16.0: ORACLE PROMPT — Full architecture knowledge from shared module
    // Sources: GLOW_UP_SYSTEM_ARCHITECTURE.md, PROMPT_UNIVERSAL_INSTRUCTIONS.md,
    //          MATRICE_FORCE_FINALE.md, EXPLICATION_MODES_BACKEND.md,
    //          FLUX_COMPLET_FAITHFUL_VS_CREATIVE.txt
    // ═══════════════════════════════════════════════════════════════════════
    const oraclePrompt = buildFullOraclePrompt({
      bugCategory,
      description,
      variantScores: variantScores || null,
      sseRequestBody: sseRequestBody || null,
      overridesSection: overridesSection + patternAlert,
      recentLogs,
      feedbackHistory,
    });

    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Gemini API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

    // v15.4 2.1: Added timeout to prevent indefinite hang
    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(90000), // v15.4: 90s timeout
      body: JSON.stringify({
        contents: [{ parts: [{ text: oraclePrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text().catch(() => 'unknown');
      console.error('[consult-oracle] Gemini error:', geminiResponse.status, errText);
      // 🔐 VF.1: Generic error — never leak upstream API status to client
      return new Response(JSON.stringify({ error: 'Oracle analysis temporarily unavailable' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiData = await geminiResponse.json();
    const textContent = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      return new Response(JSON.stringify({ error: 'Empty Gemini response' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let oracleResponse: Record<string, unknown>;
    try {
      const cleaned = textContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      oracleResponse = JSON.parse(cleaned);
    } catch {
      console.error('[consult-oracle] Failed to parse Gemini response:', textContent.slice(0, 500));
      // 🔐 VF.1: Never expose raw AI output to client
      return new Response(JSON.stringify({ error: 'Oracle response could not be parsed' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate Option B: suggestedFix must not be prose
    const optB = oracleResponse.optionB as Record<string, unknown> | undefined;
    if (optB?.suggestedFix && typeof optB.suggestedFix === 'string') {
      const fix = optB.suggestedFix as string;
      // If suggestedFix has no code-like characters, flag it
      if (!fix.includes('=') && !fix.includes(';') && !fix.includes('{') && !fix.includes('(') && fix.length > 50) {
        (optB as Record<string, unknown>).validationWarning = 'suggestedFix appears to be prose, not code. Review carefully before applying.';
      }
    }

    // Save oracle response to feedback record
    if (feedbackId) {
      await supabase
        .from('user_feedback')
        .update({ oracle_response: oracleResponse })
        .eq('id', feedbackId);
    }

    return new Response(JSON.stringify(oracleResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[consult-oracle] Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

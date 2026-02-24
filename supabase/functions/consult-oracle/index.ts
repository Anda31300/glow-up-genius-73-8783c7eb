import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { getOverrides } from "../_shared/overrideReader.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

/**
 * Phase 7: Nexus Oracle — PILIER 3 [BRAIN]
 * Consults Gemini AI to generate 3 fix plans (30 TO 3 rule):
 *   Option A (Hotfix DB): Override variables in system_overrides
 *   Option B (Commit GitHub): Code modification with diff
 *   Option C (Test/Garde-fou): Regression test or guardrail
 */

const GEMINI_MODEL = 'gemini-3-flash-preview';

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
    // Auth: verify admin role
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

    // Get user from JWT
    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify admin role
    const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { feedbackId, sseRequestBody, variantScores, description, bugCategory } = body;

    // 🛡️ v14.2: Load active system overrides to provide Oracle with current state
    const category = (sseRequestBody as Record<string, unknown>)?.category as string | undefined;
    const subCategory = (sseRequestBody as Record<string, unknown>)?.subCategory as string | undefined;
    const derivative = (sseRequestBody as Record<string, unknown>)?.derivatives?.[0] as string | undefined;
    const activeOverrides = await getOverrides(supabase, category, subCategory, derivative);
    const overridesSection = activeOverrides.size > 0
      ? `\n\nOVERRIDES ACTIFS EN DB (${activeOverrides.size}):\n${Array.from(activeOverrides.entries()).map(([k, v]) => `- ${k} = ${v}`).join('\n')}`
      : '';

    // Build the Oracle prompt (v14.9: PROMPT_UNIVERSAL_INSTRUCTIONS aligned, 30-TO-3 enforced)
    const oraclePrompt = `Tu es Nexus Oracle, le cerveau IA de Glow Up Genius v14.6 — application d'amélioration de photos par IA.

═══ MÉTHODOLOGIE (PROMPT_UNIVERSAL_INSTRUCTIONS) ═══
1. ANALYSE CONTEXTUELLE: Lis TOUTES les données ci-dessous avant de proposer. Adopte une vue 360°.
2. RÈGLE "30 TO 3": Simule mentalement 30 plans de correction. Évalue impact × faisabilité × risque de régression. Ne présente que les 3 meilleurs.
3. PRIORISATION BUGS CODE: Si la description contient "SyntaxError", "TypeError", "ReferenceError", un stack trace (.ts/.js), ou "duplicate", alors "recommended" DOIT être "B" — le problème est dans le code source, pas dans les variables DB.
4. ZÉRO RÉGRESSION: Chaque option doit mentionner les risques de régression et les mitigations.
5. RÉPARATION > CONTOURNEMENT: Privilégie la correction de la cause racine plutôt qu'un workaround.

═══ RAPPORT ${bugCategory ? 'BUG' : 'SUGGESTION'} ═══
Type: ${bugCategory || 'suggestion'}
Description (peut contenir un stack trace — lis-le attentivement): ${description || 'Aucune description'}
Scores de la variante: ${JSON.stringify(variantScores || {}, null, 2)}
Configuration SSE: ${JSON.stringify(sseRequestBody || {}, null, 2)}

═══ CONSTANTES SYSTÈME (overridables via system_overrides) ═══
- BLUR_BOOST_AMOUNT = 0.20 (cap: 0.70)
- GROUP_MIN_STRENGTH = 0.65
- OUTPAINTING_MIN_STRENGTH = 0.80
- MASTER_CANVAS_MAX_STRENGTH = 0.42
- WATERMARK_CONFIG.opacity = 0.20
- NANO_MATRIX strength (faithful): subtle=0.38, balanced=0.48, intense=0.58
- NANO_MATRIX strength (creative): subtle=0.55, balanced=0.70, intense=0.85
- FLUX_MATRIX strength (faithful): subtle=0.30, balanced=0.40, intense=0.50
- FLUX_MATRIX strength (creative): subtle=0.40, balanced=0.55, intense=0.68${overridesSection}

═══ FORMAT DE RÉPONSE (JSON strict) ═══
{
  "analysis": "Diagnostic précis en 2-3 phrases. Si stack trace fourni, identifie fichier et ligne fautive.",
  "rootCause": "syntax_error | logic_bug | parameter_miscalibration | model_limitation | user_misunderstanding | infrastructure | unknown",
  "recommended": "A | B | C",
  "optionA": {
    "label": "Hotfix DB",
    "description": "Correction via override DB",
    "overrides": [
      { "key": "NOM_CONSTANTE", "value": "NOUVELLE_VALEUR", "scope": { "category": null, "subcategory": null, "derivative": null } }
    ],
    "expectedImpact": "Impact attendu sur les scores",
    "regressionRisk": "Risques et mitigation"
  },
  "optionB": {
    "label": "Commit GitHub",
    "description": "Modification code source à effectuer",
    "file": "chemin/du/fichier.ts",
    "diffSuggestion": "Description précise: quelle ligne, quelle variable, quelle logique modifier",
    "expectedImpact": "Impact attendu",
    "regressionRisk": "Risques et mitigation"
  },
  "optionC": {
    "label": "Test / Garde-fou",
    "type": "regression_test | guardrail | monitoring",
    "description": "Test ou garde-fou à ajouter pour protection future",
    "expectedImpact": "Protection future",
    "regressionRisk": "Risques et mitigation"
  }
}`;

    // Call Gemini
    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Gemini API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: oraclePrompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel: 'minimal' },
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text().catch(() => 'unknown');
      console.error('[consult-oracle] Gemini error:', geminiResponse.status, errText);
      return new Response(JSON.stringify({ error: `Gemini API error: ${geminiResponse.status}` }), {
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

    // Parse Gemini JSON response
    let oracleResponse: Record<string, unknown>;
    try {
      // Clean markdown fences if present
      const cleaned = textContent.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      oracleResponse = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('[consult-oracle] Failed to parse Gemini response:', textContent.slice(0, 500));
      return new Response(JSON.stringify({ error: 'Invalid Oracle response format', raw: textContent.slice(0, 500) }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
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

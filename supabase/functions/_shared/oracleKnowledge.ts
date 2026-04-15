/**
 * Oracle Knowledge Base v16.0
 * Condensed architecture documentation for Nexus Oracle AI.
 * Sources: GLOW_UP_SYSTEM_ARCHITECTURE.md, PROMPT_UNIVERSAL_INSTRUCTIONS.md,
 *          MATRICE_FORCE_FINALE.md, EXPLICATION_MODES_BACKEND.md,
 *          FLUX_COMPLET_FAITHFUL_VS_CREATIVE.txt
 */

// ─── System Architecture (condensed from GLOW_UP_SYSTEM_ARCHITECTURE.md) ─────

export const SYSTEM_ARCHITECTURE = `
PIPELINE DE GÉNÉRATION (10 étapes séquentielles):
1. Auth check → JWT validation
2. Params parsing → category, renderMode, intensityMode, bananaModel, detailLevel, aspectRatio, eraserPoints
3. Overrides loading → system_overrides table (global → category → subcategory → derivative cascade)
4. Premium check → freemium = watermark
5. SSE stream open → heartbeat every 5s, 120s global timeout
6. Gemini analysis → callGeminiVisionForAnalysis() → 4 recipes (coherentPrompt per variant)
7. Master Canvas (if aspectRatio change) → outpainting with zone masking
8. For each variant i=0..3 (parallel):
   a. buildFaithfulPrompt({ derivative, derivativeWeights }) OR buildCreativeEngine() → raw prompt (faithful: étage 2.5 injects CCT+faithfulGoal per derivative)
   b. sanitizePromptForGeneration() → clean prompt (no emojis, no cartoon terms, mode-appropriate)
   c. callNanoBananaImageGeneration(seed) OR callFlux2MaxGeneration(seed) → Replicate API
   d. callRealEsrganUpscale() if detailLevel=high(2x)|ultra(4x)
   e. Post-upscale identity check → if preservation < 8/10, revert upscale
   f. scoreImageWithGemini() → 16 atomic criteria (4 categories × 4 sub-criteria)
   g. detectOverProcessingWithGemini() → RED/YELLOW/GREEN safety levels
   h. If RED → auto-rescue: reduce strength -15%, regenerate
   i. If identity score critical → identity pass (second generation with reinforced preservation)
9. SSE 'variant' events → frontend receives each result as it completes
10. SSE 'complete' → auto-pilot (best score ≥ 7.5 = Expert's Choice), expertSummary

FICHIERS CLÉS ET LEURS RESPONSABILITÉS:
- enhance-image/index.ts (~2100L) — Main pipeline orchestrator
- _shared/aiClient.ts (~3800L) — Replicate (Nano/FLUX/ESRGAN) + Gemini API calls
- _shared/universalMatrix.ts — SSOT for strength values + mode configs
- _shared/faithfulEngine.ts — Faithful mode prompt builder (4 styles: Sculptor/Colorist/Optician/Restorer) + étage 2.5 (v18.1: derivative context injection)
- _shared/contextualDerivatives.ts — Derivative context (buildFaithfulDerivativeContext v18.1 + buildContextPreamble + DA Mood Targets)
- _shared/creativeEngine.ts — Creative mode prompt builder (3 motors: subtle/balanced/intense)
- _shared/goldenMasterPrompt.ts — Gemini analysis prompt + recipe generation + 5 Universal Laws
- _shared/sanitizer.ts — Prompt sanitization (cartoon filter, mode contradictions, fear terms)
- _shared/promptGenerator.ts — Re-exports engines
- _shared/overrideReader.ts — Cascade overrides from system_overrides table
- _shared/weightGenerator.ts — Contextual weights (preservation/aesthetic/technical/theme = 1.0)
- analyze-image/index.ts — Standalone analysis endpoint + image_analysis_cache (perceptual hash)
- telegram-handler/index.ts — Notifications + Fix A/B/C button handlers
- src/hooks/useEnhancementGeneration.ts — Frontend SSE consumer
- src/components/VariantCarousel.tsx — Variant display + auto-pilot banner
`;

// ─── Strength Matrices (from MATRICE_FORCE_FINALE.md + universalMatrix.ts) ────

export const STRENGTH_MATRICES = `
MATRICES DE FORCE (prompt_strength envoyé à Replicate):

NANO BANANA (modèle doux — besoin de forces plus élevées):
| Intensité | Faithful | Creative |
|-----------|----------|----------|
| Subtle    | 0.38     | 0.55     |
| Balanced  | 0.48     | 0.70     |
| Intense   | 0.58     | 0.85     |

FLUX 2 MAX (modèle puissant — forces plus basses):
| Intensité | Faithful | Creative |
|-----------|----------|----------|
| Subtle    | 0.30     | 0.40     |
| Balanced  | 0.40     | 0.55     |
| Intense   | 0.50     | 0.68     |

SAFETY CAPS:
- Faithful mode: hard cap à 0.90 (Math.min(strength, 0.90))
- Global floor: 0.15 | Global ceiling: 0.95
- Blur boost: +0.20 (si image floue détectée)
- Warning zone: strength < 0.20 ou > 0.85

CONTEXTUAL WEIGHTS (4 composantes normalisées = 1.0):
- Preservation: identité/authenticité (dominant en Faithful)
- Aesthetic: beauté visuelle (dominant en Creative)
- Technical: netteté, exposition, résolution
- Theme: pertinence thématique (LinkedIn=pro, Dating=chaleureux)
42 base profiles (6 catégories × 2 modes × 3 intensités + 6 "other")
`;

// ─── Mode Rules (from EXPLICATION_MODES_BACKEND.md + FLUX_COMPLET guide) ──────

export const MODE_RULES = `
FAITHFUL MODE ("Fidèle" — retouche pro):
- 4 styles de variantes: Sculptor (lumière), Colorist (cinéma), Optician (netteté), Restorer (minimal)
- JAMAIS de changement: visage, vêtements, décor, pose, expression, couleur de peau
- Corrections UNIQUEMENT techniques: netteté, couleurs, lumière, peau, défauts
- AUCUNE géométrie, AUCUN staging, AUCUN changement de fond
- Safety cap 0.90 sur la strength

CREATIVE MODE ("Créatif" — transformation):
- 3 niveaux: Subtle (quasi-Faithful), Balanced (changements naturels), Intense (réimagination)
- PEUT changer: vêtements, décor, posture, lumière, expression
- NE PEUT JAMAIS changer: forme du visage, couleur de peau, traits uniques, genre, âge
- Contextes: LinkedIn/Pro, Dating, Instagram, Cyberpunk/Artistique, Vacances
- Biometric Lock TOUJOURS actif (structure osseuse intouchable)

PROTECTION IDENTITÉ (les deux modes):
- Biometric Lock: pommettes, mâchoire, écart yeux, forme nez = INTOUCHABLE
- Skin Protection: teint JAMAIS modifié (pas de blanchiment/bronzage)
- Post-generation: scoreImageWithGemini vérifie 16 critères
- Sur-traitement: détection automatique → RED = auto-rescue (-15% strength)
- Post-upscale: identity check → si preservation < 8/10, revert upscale
`;

// ─── Error Patterns (from PROMPT_UNIVERSAL_INSTRUCTIONS.md — erreurs #1-#8) ──

export const ERROR_PATTERNS = `
ERREURS HISTORIQUES CONNUES (NE JAMAIS REPRODUIRE):
#1 Pattern Inconsistant: Utiliser 'coiffure' alors que le codebase utilise 'coiff' → GREP AVANT D'ÉCRIRE
#2 Données Perdues: staging_suggestions non transféré dans normalizeScores() → Vérifier CHAQUE transformation
#3 Règles Inconditionnelles: Changement de coiffure même si focus ≠ "Coiffure" → TOUJOURS vérifier la condition
#4 Maquillage sur Homme: Règle maquillage sans vérification genre → IF FEMALE DETECTED obligatoire
#5 Exemples JSON Obsolètes: Schéma modifié mais exemples restent anciens → Mettre à jour TOUS les exemples
#6 Variable Null: subCategory.toLowerCase() sans null-check → (variable || '').toLowerCase()
#7 SkinTone pour Non-Humains: skinToneBucket calculé AVANT détection catégorie → 'neutral' pour food/product/pet/animal
#8 Animaux Cartoon: Vocabulaire "fun/playful/festive" + saturation élevée → Style Documentary Wildlife, saturation 0.75 FORCÉE

RÈGLES CRITIQUES DE CODE:
- Null-safety: (variable || '').toLowerCase() — JAMAIS variable.toLowerCase() sans check
- skinTone routing: 'neutral' pour non-humains, normalizeSkinToneBucket() SEULEMENT pour humains
- goldenMasterPrompt.ts: Si ce fichier AUTORISE un comportement, Gemini le suggérera → vérifier cohérence avec filtres aval
- Cascade: Si modif analyze-image → vérifier promptGenerator, universalMatrix, aiClient, types/gemini.ts
- Cascade: Si modif promptGenerator → vérifier goldenMasterPrompt.ts OBLIGATOIRE
`;

// ─── Constants that can be overridden via system_overrides table ──────────────

export const OVERRIDABLE_CONSTANTS = `
CONSTANTES OVERRIDABLES (via system_overrides table):
- BLUR_BOOST_AMOUNT = 0.15
- BLUR_BOOST_MAX_CAP = NANO:0.75 / FLUX:0.65 (v24.0 model-aware)
- GROUP_MIN_STRENGTH = NANO:0.48 / FLUX:0.42 (v24.0 model-aware)
- OUTPAINTING_MIN_STRENGTH = NANO:0.80 / FLUX:0.70 (v24.0 model-aware)
- MASTER_CANVAS_MAX_STRENGTH = NANO:0.42 / FLUX:0.35 (v24.0 model-aware)
- SUBTLE_MAX_STRENGTH = NANO:0.45 / FLUX:0.35 (v24.0 model-aware)
- COMPOUND_MAX_STRENGTH = NANO:0.85 / FLUX:0.72 (v24.0 model-aware)
- CREATIVE_INTENSE_MAX_STRENGTH = NANO:0.70 / FLUX:0.65 (v24.0 model-aware)
- WATERMARK_CONFIG.opacity = 0.20
- NANO_MATRIX strength (faithful): subtle=0.38, balanced=0.48, intense=0.58
- NANO_MATRIX strength (creative): subtle=0.50, balanced=0.62, intense=0.68
- FLUX_MATRIX strength (faithful): subtle=0.30, balanced=0.40, intense=0.50
- FLUX_MATRIX strength (creative): subtle=0.48, balanced=0.58, intense=0.63

Scope cascade (du plus spécifique au plus général):
1. scope_derivative (ex: "Vacances") → priorité max
2. scope_subcategory (ex: "Photo Complète")
3. scope_category (ex: "Selfie/Portrait")
4. global (category=null, subcategory=null, derivative=null) → priorité min
`;

// ─── Few-shot example for better Gemini output quality ───────────────────────

export const ORACLE_EXAMPLE = `
═══ EXEMPLE D'UNE BONNE RÉPONSE ORACLE ═══
Rapport: BUG blur — "La photo est encore floue après traitement, les détails sont perdus"
Scores: { identity: { score: 8.2 }, technical: { score: 4.1, sharpness: 3.5 }, aesthetic: { score: 6.8 } }
Config: { category: "Selfie/Portrait", renderMode: "faithful", intensityMode: "balanced", bananaModel: "banana", detailLevel: "standard" }

Réponse:
{
  "analysis": "Le score de sharpness (3.5/10) confirme un problème de netteté persistant. La config utilise le modèle Nano Banana en mode faithful/balanced avec detailLevel=standard, ce qui signifie que Real-ESRGAN n'est pas activé. Le BLUR_BOOST actuel de 0.20 est peut-être insuffisant pour cette photo. Le prompt sanitizer pourrait retirer des termes de sharpening en mode faithful.",
  "rootCause": "parameter_miscalibration",
  "severity": "high",
  "recommended": "A",
  "optionA": {
    "label": "Augmenter BLUR_BOOST à 0.35",
    "description": "Override BLUR_BOOST_AMOUNT de 0.20 → 0.35 pour toute la catégorie Selfie/Portrait. Cela augmentera la correction de netteté sans toucher au code.",
    "overrides": [
      { "key": "BLUR_BOOST_AMOUNT", "value": "0.35", "scope": { "category": "Selfie/Portrait", "subcategory": null, "derivative": null } }
    ],
    "expectedImpact": "+2 points sharpness estimés (3.5 → 5.5). Identité préservée car la force reste dans les limites sûres.",
    "regressionRisk": "Risque faible: un BLUR_BOOST de 0.35 reste sous le cap de 0.70. Surveiller les selfies net pour vérifier qu'il n'y a pas de sur-sharpening."
  },
  "optionB": {
    "label": "Forcer la préservation sharpness dans sanitizer",
    "description": "Modifier le sanitizer pour ne jamais retirer les termes de sharpening quand blur_detected=true, même en mode faithful.",
    "file": "supabase/functions/_shared/sanitizer.ts",
    "lineRange": "L83-L103",
    "currentCode": "if (isBlurDetected && isCreativeMode) { keepSharpnessTerms = true; }",
    "suggestedFix": "if (isBlurDetected) { keepSharpnessTerms = true; } // Both modes need sharpness when blur detected",
    "expectedImpact": "+3 points sharpness pour photos floues en mode faithful.",
    "regressionRisk": "Risque moyen: vérifier que les termes de sharpening ne créent pas d'artefacts en faithful. Tester avec selfie flou + selfie net."
  },
  "optionC": {
    "label": "Alerte auto-report si sharpness < 4.0",
    "type": "guardrail",
    "description": "Ajouter un seuil de sharpness dans enhance-image. Si sharpness < 4.0 post-generation, déclencher un auto-report pour investigation.",
    "expectedImpact": "Détection proactive des problèmes de netteté, permettant un monitoring continu.",
    "regressionRisk": "Risque nul: monitoring passif uniquement, aucun impact sur la génération."
  }
}`;

// ─── Build the complete Oracle prompt ────────────────────────────────────────

export function buildFullOraclePrompt(params: {
  bugCategory?: string;
  description?: string;
  variantScores: Record<string, unknown> | null;
  sseRequestBody: Record<string, unknown> | null;
  overridesSection: string;
  recentLogs?: string;
  feedbackHistory?: string;
}): string {
  return `Tu es Nexus Oracle v16.0, le cerveau IA de Glow Up Genius — application d'amélioration de photos par IA.
Tu as accès à la documentation d'architecture COMPLÈTE du projet. Utilise-la pour fournir des diagnostics PRÉCIS et des correctifs APPLICABLES.

═══ MÉTHODOLOGIE (PROMPT_UNIVERSAL_INSTRUCTIONS v2.3.0) ═══
PHASE 0 — VUE 360°: Lis TOUTES les données ci-dessous. Comprends le contexte AVANT de proposer.
PHASE 1 — RECONNAISSANCE: Identifie le pattern existant, les fichiers connexes, les flux de données.
PHASE 2 — ALIGNEMENT: Utilise les mêmes noms de variables, mêmes préfixes/suffixes que le codebase.
PHASE 3 — TRANSFERT: Vérifie normalizeScores, interfaces, exemples JSON si le schéma change.
PHASE 4 — CONDITIONNALITÉ: Les règles sont conditionnelles (mode, intensité, catégorie, genre).

RÈGLE "30 TO 3": Simule 30 plans mentalement → Évalue impact × faisabilité × risque régression → Présente les 3 meilleurs.
PRIORISATION CODE: Stack trace, SyntaxError, TypeError → "recommended" = "B".
ZÉRO RÉGRESSION: Chaque option DOIT mentionner risques et mitigations spécifiques.
RÉPARATION > CONTOURNEMENT: Corrige la cause racine, pas de workaround temporaire.

═══ RAPPORT ${params.bugCategory ? 'BUG' : 'SUGGESTION'} ═══
Type: ${params.bugCategory || 'suggestion'}
Description: ${params.description || 'Aucune description'}
Scores variante: ${JSON.stringify(params.variantScores || {}, null, 2)}
Config SSE: ${JSON.stringify(params.sseRequestBody || {}, null, 2)}

═══ ARCHITECTURE DU SYSTÈME ═══
${SYSTEM_ARCHITECTURE}

═══ MATRICES DE FORCE ═══
${STRENGTH_MATRICES}

═══ RÈGLES DES MODES ═══
${MODE_RULES}

═══ ERREURS CONNUES À VÉRIFIER ═══
${ERROR_PATTERNS}

═══ CONSTANTES OVERRIDABLES ═══
${OVERRIDABLE_CONSTANTS}
${params.overridesSection}

${params.recentLogs ? `═══ LOGS EDGE FUNCTIONS (dernière heure) ═══\n${params.recentLogs}\n` : ''}
${params.feedbackHistory ? `═══ HISTORIQUE FEEDBACKS RÉCENTS (pattern detection) ═══\n${params.feedbackHistory}\n` : ''}
${ORACLE_EXAMPLE}

═══ FORMAT DE RÉPONSE (JSON strict) ═══
{
  "analysis": "Diagnostic PRÉCIS en 2-3 phrases. Réfère aux fichiers/lignes spécifiques. Si stack trace → identifie fichier et ligne.",
  "rootCause": "syntax_error | logic_bug | parameter_miscalibration | model_limitation | user_misunderstanding | infrastructure | unknown",
  "severity": "critical | high | medium | low",
  "recommended": "A | B | C",
  "optionA": {
    "label": "Titre court",
    "description": "Correction via override en base de données",
    "overrides": [
      { "key": "NOM_CONSTANTE (doit être dans la liste CONSTANTES OVERRIDABLES)", "value": "NOUVELLE_VALEUR (nombre)", "scope": { "category": null, "subcategory": null, "derivative": null } }
    ],
    "expectedImpact": "Impact concret avec estimation chiffrée (+X points score)",
    "regressionRisk": "Risques spécifiques et comment les mitiger"
  },
  "optionB": {
    "label": "Titre court",
    "description": "Modification code précise à effectuer",
    "file": "chemin/réel/du/fichier.ts (DOIT exister dans FICHIERS CLÉS ci-dessus)",
    "lineRange": "L120-L135 (lignes approximatives)",
    "currentCode": "Le code actuel problématique (1-5 lignes TypeScript)",
    "suggestedFix": "Le code corrigé (1-5 lignes TypeScript VALIDE, PAS de prose)",
    "expectedImpact": "Impact concret",
    "regressionRisk": "Risques spécifiques et fichiers à vérifier en cascade"
  },
  "optionC": {
    "label": "Titre court",
    "type": "regression_test | guardrail | monitoring",
    "description": "Test ou garde-fou à ajouter",
    "expectedImpact": "Protection future",
    "regressionRisk": "Risques et mitigation"
  }
}

RÈGLES CRITIQUES:
- "file" DOIT être un chemin réel du projet (voir FICHIERS CLÉS ci-dessus)
- "suggestedFix" DOIT être du TypeScript valide, JAMAIS de la prose
- "overrides.key" DOIT être dans la liste CONSTANTES OVERRIDABLES
- Si bug de valeur numérique → recommande Option A (override DB, instantané, sans déploiement)
- Si bug structurel/logique → recommande Option B (code patch)
- Si pattern récurrent dans l'historique → recommande Option C (guardrail)
- TOUJOURS mentionner les fichiers à vérifier en cascade (voir ERREURS CONNUES)`;
}

// ─── Compact version for Telegram (lighter, same knowledge) ──────────────────

export function buildCompactOraclePrompt(params: {
  feedbackType: string;
  bugCategory?: string;
  description?: string;
  variantScores: Record<string, unknown> | null;
  sseRequestBody: Record<string, unknown> | null;
  overridesSection?: string;
}): string {
  return `Tu es Nexus Oracle v16.0, le cerveau IA de Glow Up Genius — app d'amélioration photos IA.
Tu as accès à la documentation d'architecture du projet. Diagnostics PRÉCIS et correctifs APPLICABLES uniquement.

═══ MÉTHODOLOGIE ═══
30 TO 3: Simule 30 plans → 3 meilleurs (impact × faisabilité × risque). Cause racine > workaround.
Si stack trace/TypeError → recommended = "B". Zéro régression.

═══ RAPPORT ${params.bugCategory ? 'BUG' : 'SUGGESTION'} ═══
Type: ${params.bugCategory || 'suggestion'}
Description: ${params.description || 'Aucune'}
Scores: ${JSON.stringify(params.variantScores || {}, null, 2)}
Config: ${JSON.stringify(params.sseRequestBody || {}, null, 2)}

═══ ARCHITECTURE ═══
${SYSTEM_ARCHITECTURE}

═══ MATRICES DE FORCE ═══
${STRENGTH_MATRICES}

═══ RÈGLES DES MODES ═══
${MODE_RULES}

═══ ERREURS CONNUES ═══
${ERROR_PATTERNS}

═══ CONSTANTES OVERRIDABLES ═══
${OVERRIDABLE_CONSTANTS}
${params.overridesSection || ''}

${ORACLE_EXAMPLE}

═══ JSON STRICT ═══
{
  "analysis": "Diagnostic précis 2-3 phrases avec fichiers/lignes",
  "rootCause": "syntax_error|logic_bug|parameter_miscalibration|model_limitation|infrastructure|unknown",
  "severity": "critical|high|medium|low",
  "recommended": "A|B|C",
  "optionA": { "label": "Hotfix DB", "description": "...", "overrides": [{"key":"CONSTANTE_VALIDE","value":"nombre","scope":{"category":null,"subcategory":null,"derivative":null}}], "expectedImpact": "...", "regressionRisk": "..." },
  "optionB": { "label": "Code Patch", "description": "...", "file": "chemin/réel.ts", "lineRange": "L100-L110", "currentCode": "code actuel", "suggestedFix": "TypeScript valide UNIQUEMENT", "expectedImpact": "...", "regressionRisk": "..." },
  "optionC": { "label": "Garde-fou", "type": "regression_test|guardrail|monitoring", "description": "...", "expectedImpact": "...", "regressionRisk": "..." }
}

RÈGLES: file=chemin réel, suggestedFix=TypeScript valide (JAMAIS prose), overrides.key=constante valide.
Bug valeur → A. Bug logique → B. Pattern récurrent → C.`;
}

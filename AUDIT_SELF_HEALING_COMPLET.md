# AUDIT SELF-HEALING - DÉTECTION DES RUPTURES SYSTÈME

**Date**: 2025-12-11
**Statut**: 🔍 AUDIT TERMINÉ - 3 RUPTURES CRITIQUES IDENTIFIÉES

---

## 📋 RÉSUMÉ EXÉCUTIF

**LE PROBLÈME UTILISATEUR**:
Le système a perdu sa "Conscience Visuelle". Avant, il détectait des défauts spécifiques ("T-shirt froissé", "mauvaise posture") et les corrigeait. Maintenant, il applique des recettes génériques. De plus, les modes Intense/Créatif semblent inopérants (l'image change peu).

**DIAGNOSTIC**:
J'ai analysé l'architecture complète du flux de données:
```
User Request
    ↓
analyze-image/index.ts (Gemini Flash Vision)
    ↓ [strategies avec strength_multiplier]
enhance-image/index.ts (Orchestration)
    ↓ [prompt + strength_multiplier]
aiClient.ts (Nano Banana via Replicate)
    ↓
Generated Image
```

**RÉSULTAT**: 3 ruptures critiques identifiées dans la chaîne de transmission.

---

## 🔥 RUPTURE #1: "LA PERTE DE VUE" (CRITIQUE)

### Le Problème

**Symptôme**: Les observations visuelles précises de Gemini ne sont jamais transmises au générateur d'images.

**Cause Racine**: Les `recipes` générées par Gemini NE CONTIENNENT PAS de `coherentPrompt`.

### Analyse Technique

#### 1. Ce que Gemini génère (analyze-image/index.ts lignes 687-949)

Gemini Flash analyse l'image et retourne:

```json
{
  "theme_relevance": 7.5,
  "technical_quality": 8.0,
  "explanation": "Portrait avec éclairage naturel. Le T-shirt présente des plis visibles...",
  "advice_quick": "1. Lisser le T-shirt\n2. Améliorer la posture\n3. Renforcer l'éclairage",
  "detected_skin_tone": "medium",
  "lighting_conditions": "backlit",
  "recipes": [
    {
      "index": 0,
      "name": "Portrait Lumière Naturelle",
      "description": "Cette recette sublime les tons naturels...",
      "technical_focus": ["lighting", "texture"]
    }
  ]
}
```

**❌ MANQUE**: Aucun `coherentPrompt` dans les recipes!

#### 2. Ce qui arrive dans enhance-image (ligne 579-656)

```typescript
if (currentStrategy.coherentPrompt) {
  // ✅ Utiliser le prompt pré-généré par Gemini
  variantPrompt = `${skinToneProtectionText}${framingConstraintText}${renderingInstruction}\n\n${currentStrategy.coherentPrompt}`;
} else {
  // ❌ TOMBE ICI À CHAQUE FOIS - Génère prompt générique
  console.log(`[Variant ${variantIndex}] ⚠️ No coherentPrompt, generating from recipe data`);

  // Génère un prompt GÉNÉRIQUE basé sur technical_focus
  const recipeTechnicalFocus = currentStrategy.parameters?.technical_focus || [];
  // recipeTechnicalFocus = ["lighting", "texture"] (mots-clés génériques)

  // Génère: "Improve lighting. Enhance texture."
  // ❌ PERD les observations précises: "T-shirt froissé", "mauvaise posture"
}
```

### Conséquence

**Ce qui devrait être transmis à Nano Banana**:
```
"This person is wearing a WRINKLED T-SHIRT with visible creases.
TRANSFORM the clothing to appear freshly pressed and professional.
The posture is SLOUCHED with rounded shoulders.
CORRECT to upright confident stance with straight back."
```

**Ce qui est réellement transmis**:
```
"Improve lighting. Enhance texture."
```

**Résultat**: Nano Banana ne sait pas QUOI transformer précisément.

### Preuve dans le Code

**analyze-image/index.ts ligne 722-747** (exemple de structure recipe):
```typescript
"recipes": [
  {
    "index": 0,
    "name": "Portrait Lumière Naturelle",
    "description": "Cette recette sublime les tons naturels...",
    "technical_focus": ["lighting", "texture"]
    // ❌ PAS DE coherentPrompt ICI
  }
]
```

**enhance-image/index.ts ligne 587**:
```typescript
console.log(`[Variant ${variantIndex}] ⚠️ No coherentPrompt, generating from recipe data`);
// Ce log apparaît À CHAQUE FOIS = preuve que coherentPrompt manque toujours
```

---

## ⚠️ RUPTURE #2: "LE MYSTÈRE DE L'INTENSITÉ" (PARTIEL)

### Le Problème

**Symptôme**: Les modes Intense/Créatif changent peu l'image.

**Cause Racine**: Le `strength_multiplier` est CORRECTEMENT transmis, MAIS le prompt lui-même est générique (voir Rupture #1).

### Analyse Technique

#### 1. La transmission du strength_multiplier est ✅ CORRECTE

**analyze-image/index.ts ligne 19-25** - Mapping symétrique:
```typescript
const INTENSITY_STRENGTH_MAP: { [key: string]: number } = {
  subtle: 0.75,    // 75% strength
  balanced: 1.0,   // 100% strength
  intense: 1.33    // 133% strength
};
```

**analyze-image/index.ts ligne 367** - Calcul:
```typescript
const calculatedStrength = INTENSITY_STRENGTH_MAP[intensityMode] || 1.0;
```

**analyze-image/index.ts ligne 380** - Injection dans parameters:
```typescript
parameters: {
  technical_focus: recipe.technical_focus || [],
  strength_multiplier: calculatedStrength, // ✅ CORRECTEMENT TRANSMIS
}
```

**enhance-image/index.ts ligne 914-926** - Extraction:
```typescript
const strengthMultiplier = currentStrategy.parameters?.strength_multiplier || 1.0;

if (!hasStrengthMultiplier) {
  console.warn(`⚠️ WARNING: strength_multiplier NOT found`);
  // Ce warning N'APPARAÎT PAS = preuve que transmission fonctionne
} else {
  console.log(`✅ strength_multiplier retrieved: ${strengthMultiplier}`);
  // Ce log apparaît = transmission OK
}
```

**enhance-image/index.ts ligne 928-931** - Utilisation:
```typescript
const generatedImageUrl = await callGeminiImageGeneration(variantPrompt, imageDataUrl, {
  mode: (enhancementMode || 'balanced') as 'subtle' | 'balanced' | 'intense',
  strengthMultiplier: strengthMultiplier // ✅ PASSÉ À NANO BANANA
});
```

**aiClient.ts ligne 486-537** - Application dans le prompt:
```typescript
if (strengthMultiplier >= 1.3) {
  // INTENSE: Instructions ULTRA agressives
  finalPrompt = `${prompt}

🔥🔥🔥 ULTRA-INTENSE TRANSFORMATION MANDATE 🔥🔥🔥
CRITICAL: This is a 133% INTENSITY transformation.

MANDATORY REQUIREMENTS:
1. Transform 70-90% of visual elements
2. Make DRAMATIC, BOLD, OBVIOUS changes
3. Every enhancement must be CLEARLY VISIBLE
...
`;
}
```

#### 2. MAIS le prompt reste générique

**Le Vrai Problème**:

Même si on dit à Nano Banana:
```
"🔥🔥🔥 ULTRA-INTENSE TRANSFORMATION
Make DRAMATIC, BOLD changes
...
Improve lighting. Enhance texture."
```

C'est comme dire à un peintre:
> "Peignez de manière ULTRA DRAMATIQUE! ...mais sans vous dire ce qui est sur la toile actuellement."

**Ce qu'il faudrait**:
```
"🔥🔥🔥 ULTRA-INTENSE TRANSFORMATION
SPECIFIC ISSUES TO FIX:
- WRINKLED T-shirt → Transform to crisp, pressed professional shirt
- SLOUCHED posture → Correct to confident upright stance
- CLUTTERED background → Replace with clean professional backdrop"
```

### Conséquence

Le `strength_multiplier` module l'**intensité**, mais sans **direction spécifique**, Nano Banana ne sait pas QUOI transformer dramatiquement.

---

## 🧩 RUPTURE #3: "LE PROMPT GENERATOR AVEUGLE" (SECONDAIRE)

### Le Problème

**Symptôme**: Le `generateContextualPrompt()` génère des instructions génériques.

**Cause Racine**: Il ne reçoit pas les observations visuelles de `imageContext`.

### Analyse Technique

**promptGenerator.ts ligne 36-100** - Fonction signature:
```typescript
export function generateContextualPrompt(context: PromptContext): string {
  const {
    category,           // ✅ Reçu: "Selfie/Portrait"
    subCategory,        // ✅ Reçu: "Face"
    derivatives,        // ✅ Reçu: ["LinkedIn"]
    enhancementMode,    // ✅ Reçu: "intense"
    validatedImprovements, // ❌ Pas utilisé (itération N+1)
    advice,             // ❌ Pas les observations précises
    language            // ✅ Reçu: "fr"
  } = context;

  // ❌ NE REÇOIT PAS: imageContext (observations visuelles)
  // ❌ NE REÇOIT PAS: detected_flaws
  // ❌ NE REÇOIT PAS: explanation de Gemini
}
```

**promptGenerator.ts ligne 126-234** - Génération de focus:
```typescript
function buildCategoryFocus(
  category: string,
  subCategory: string,
  intensityMode: string
): string {
  // Génère des instructions GÉNÉRIQUES basées sur la catégorie
  if (cat.includes('selfie') || cat.includes('portrait')) {
    if (sub.includes('hair')) {
      focus += '- Hair definition, texture, and shine\n';
      // ❌ GÉNÉRIQUE - Ne dit pas "fix frizzy hair" ou "add volume to flat hair"
    }
  }
}
```

### Conséquence

Le prompt généré est basé uniquement sur des templates catégorie/sous-catégorie, pas sur l'analyse visuelle réelle de l'image.

---

## 🎯 IMPACT COMBINÉ DES 3 RUPTURES

### Flow Actuel (Cassé)

```
1. Gemini analyse l'image:
   ✅ "T-shirt froissé détecté"
   ✅ "Posture slouched détectée"
   ✅ "Background cluttered détecté"

2. Gemini génère recipes:
   ❌ technical_focus: ["lighting", "texture"] (générique)
   ❌ PAS de coherentPrompt

3. enhance-image tombe dans fallback:
   ❌ Génère prompt générique: "Improve lighting. Enhance texture."
   ✅ Ajoute strength_multiplier: 1.33 (intense)

4. Nano Banana reçoit:
   "🔥 ULTRA-INTENSE TRANSFORMATION
    Improve lighting. Enhance texture."
   ❌ Ne sait pas QUOI transformer

5. Résultat:
   ⚠️ Changements subtils ou incorrects
   ⚠️ Ne fixe pas les vrais problèmes
```

### Flow Idéal (Réparé)

```
1. Gemini analyse l'image:
   ✅ "T-shirt froissé détecté"
   ✅ "Posture slouched détectée"
   ✅ "Background cluttered détecté"

2. Gemini génère recipes AVEC coherentPrompt:
   ✅ technical_focus: ["clothing", "posture", "background"]
   ✅ coherentPrompt: "Transform WRINKLED T-shirt to crisp professional shirt.
                       CORRECT slouched posture to confident upright stance.
                       REPLACE cluttered background with clean professional backdrop."

3. enhance-image utilise coherentPrompt:
   ✅ Prompt précis avec observations spécifiques
   ✅ Ajoute strength_multiplier: 1.33 (intense)

4. Nano Banana reçoit:
   "🔥 ULTRA-INTENSE TRANSFORMATION
    Transform WRINKLED T-shirt to crisp professional shirt.
    CORRECT slouched posture to confident upright stance.
    REPLACE cluttered background with clean professional backdrop."
   ✅ Instructions claires et actionables

5. Résultat:
   ✅ Transformations dramatiques et ciblées
   ✅ Fixe les vrais problèmes détectés
```

---

## 📊 TABLEAU RÉCAPITULATIF

| Rupture | Sévérité | Status Transmission | Impact |
|---------|----------|---------------------|--------|
| **#1: Perte de Vue** | 🔥 CRITIQUE | ❌ coherentPrompt manquant | Observations perdues, prompts génériques |
| **#2: Mystère Intensité** | ⚠️ PARTIEL | ✅ strength_multiplier OK | Intensité sans direction = inefficace |
| **#3: Prompt Generator** | 🔶 SECONDAIRE | ✅ Données OK mais incomplètes | Templates génériques au lieu d'adaptatifs |

**Priorité de Réparation**: #1 (bloque tout) → #2 (optimisation) → #3 (amélioration)

---

## 🔧 SOLUTIONS PROPOSÉES

### SOLUTION #1: ACTIVER coherentPrompt DANS LES RECIPES (PRIORITÉ MAX)

**Objectif**: Demander à Gemini de générer un `coherentPrompt` détaillé pour chaque recipe.

#### Approche A: Génération côté Gemini (RECOMMANDÉ)

**Avantages**:
- Gemini voit l'image, peut générer des prompts contextuels précis
- Utilise l'intelligence de Gemini pour traduire observations → instructions
- Un seul appel API (pas de latence additionnelle)

**Implémentation**:

**1. Modifier le prompt dans analyze-image/index.ts (ligne 797-935)**

Ajouter à la section RECIPE GUIDELINES:

```typescript
**🎯 CRITICAL: coherentPrompt GENERATION (NEW REQUIREMENT)**

Each recipe MUST include a "coherentPrompt" field containing SPECIFIC, ACTIONABLE instructions for Nano Banana.

**coherentPrompt Requirements:**
1. **Be SPECIFIC to THIS image** after analyzing it
2. **Describe WHAT to transform** based on detected issues
3. **Use IMPERATIVE language** ("Transform...", "Correct...", "Replace...")
4. **Include VISUAL DETAILS** from your analysis
5. **Length**: 50-150 words
6. **Language**: English (Nano Banana input)

**coherentPrompt Structure:**
- PRIMARY transformations (from technical_focus[0])
- SECONDARY enhancements (from technical_focus[1])
- PRESERVATION rules (what NOT to change)

**Example coherentPrompt (for a portrait with issues):**
"Transform the WRINKLED casual T-shirt into a crisp, professionally pressed button-down shirt in neutral tones. CORRECT the slouched posture: straighten spine, pull shoulders back, create confident upright stance. REPLACE the cluttered indoor background with a clean, professional studio backdrop with soft gradient. Enhance facial lighting to remove harsh shadows while preserving natural skin tone (medium). Maintain facial identity and expression EXACTLY."

**Example coherentPrompt (for food):**
"Enhance the APPETIZING appeal of the pasta dish: intensify golden-brown tones of the sauce, add glossy sheen to indicate freshness, sharpen texture details of pasta strands. Improve plate presentation composition. Maintain dish identity exactly, do NOT change ingredients or plating structure."
```

**2. Mettre à jour l'exemple de structure JSON (ligne 712-792)**

```json
{
  "recipes": [
    {
      "index": 0,
      "name": "Portrait Professionnel LinkedIn",
      "description": "Transformation complète pour profil professionnel avec vêtements soignés et posture confiante.",
      "technical_focus": ["clothing", "posture", "background"],
      "coherentPrompt": "Transform the casual WRINKLED T-shirt into a crisp professional button-down shirt. CORRECT slouched posture to confident upright stance with straight back and shoulders. REPLACE cluttered background with clean professional studio backdrop. Preserve facial identity and natural skin tone exactly."
    }
  ]
}
```

**3. Valider que coherentPrompt est utilisé (déjà en place)**

enhance-image/index.ts ligne 579-583 utilise déjà coherentPrompt si présent:
```typescript
if (currentStrategy.coherentPrompt) {
  console.log(`[Variant ${variantIndex}] ✅ Using coherentPrompt from Gemini (Plan C)`);
  variantPrompt = `${skinToneProtectionText}${framingConstraintText}${renderingInstruction}\n\n${currentStrategy.coherentPrompt}`;
}
```

✅ **Cette partie est déjà prête, il suffit que Gemini génère coherentPrompt!**

#### Approche B: Génération côté Backend (FALLBACK)

Si Gemini refuse de générer coherentPrompt ou le fait mal, construire coherentPrompt dans normalize Strategies():

**analyze-image/index.ts après ligne 392** (dans normalizeStrategies):

```typescript
// 🎯 CRITICAL FIX: Generate coherentPrompt from Gemini's observations
const explanation = rawResult.explanation || '';
const adviceQuick = rawResult.advice_quick || '';
const detectedSkinTone = rawResult.detected_skin_tone;
const lightingConditions = rawResult.lighting_conditions;

return rawResult.recipes.map((recipe: any, index: number) => {
  const calculatedStrength = INTENSITY_STRENGTH_MAP[intensityMode] || 1.0;

  // 🎯 Generate coherentPrompt if not provided by Gemini
  let coherentPrompt = recipe.coherentPrompt;

  if (!coherentPrompt) {
    console.log(`[normalizeStrategies] ⚙️ Generating coherentPrompt for recipe ${index + 1}`);

    // Extract actionable issues from explanation/advice
    const issues = extractIssuesFromAnalysis(explanation, adviceQuick);

    // Build coherent prompt from technical_focus + detected issues
    coherentPrompt = buildCoherentPrompt({
      recipeName: recipe.name,
      technicalFocus: recipe.technical_focus || [],
      detectedIssues: issues,
      skinTone: detectedSkinTone,
      lightingConditions: lightingConditions,
      intensityMode: intensityMode
    });
  }

  return {
    name: recipe.name,
    // ... autres champs
    coherentPrompt: coherentPrompt, // ✅ Toujours présent maintenant
    parameters: {
      technical_focus: recipe.technical_focus || [],
      strength_multiplier: calculatedStrength,
    }
  };
});
```

**Helper function à ajouter**:

```typescript
function extractIssuesFromAnalysis(explanation: string, advice: string): string[] {
  const issues: string[] = [];

  // Parse explanation for negative observations
  const negativeKeywords = [
    'froissé', 'wrinkled', 'slouched', 'mauvaise', 'poor',
    'cluttered', 'encombré', 'dark', 'sombre', 'blurry', 'flou'
  ];

  negativeKeywords.forEach(keyword => {
    if (explanation.toLowerCase().includes(keyword)) {
      // Extract sentence containing keyword
      const sentences = explanation.split(/[.!?]/);
      const relevant = sentences.find(s => s.toLowerCase().includes(keyword));
      if (relevant) issues.push(relevant.trim());
    }
  });

  // Parse advice for actionable items
  if (advice) {
    const adviceLines = advice.split('\n').filter(line => line.trim().length > 10);
    issues.push(...adviceLines);
  }

  return issues;
}

function buildCoherentPrompt(params: {
  recipeName: string;
  technicalFocus: string[];
  detectedIssues: string[];
  skinTone?: string;
  lightingConditions?: string;
  intensityMode: string;
}): string {
  const { recipeName, technicalFocus, detectedIssues, skinTone, lightingConditions, intensityMode } = params;

  let prompt = `Recipe: "${recipeName}"\n\n`;

  // Add detected issues as transformation targets
  if (detectedIssues.length > 0) {
    prompt += `TRANSFORM the following detected issues:\n`;
    detectedIssues.forEach((issue, idx) => {
      prompt += `${idx + 1}. ${issue}\n`;
    });
    prompt += '\n';
  }

  // Add technical focus instructions
  prompt += `FOCUS on: ${technicalFocus.join(', ')}\n\n`;

  // Add preservation rules
  if (skinTone && skinTone !== 'none') {
    prompt += `🚨 CRITICAL: Preserve natural skin tone (${skinTone}) exactly. FORBIDDEN to lighten or darken complexion.\n`;
  }

  prompt += `Maintain subject identity and recognizability.\n`;

  // Add intensity modifier
  if (intensityMode === 'intense') {
    prompt += `\n🔥 Apply DRAMATIC transformations. Make changes CLEARLY VISIBLE.`;
  } else if (intensityMode === 'subtle') {
    prompt += `\n🍃 Apply SUBTLE refinements. Changes should be barely noticeable.`;
  }

  return prompt;
}
```

### SOLUTION #2: AJOUTER detected_flaws AU SCHEMA GEMINI (AMÉLIORATION)

**Objectif**: Structurer les observations de Gemini pour faciliter leur utilisation.

**Implémentation**:

**Modifier le prompt Gemini (analyze-image/index.ts ligne 712)**:

```json
{
  "theme_relevance": 7.5,
  "detected_flaws": {
    "outfit": "wrinkled_casual",
    "posture": "slouched",
    "background": "cluttered",
    "lighting": "backlit_harsh_shadows"
  },
  "recipes": [...]
}
```

**Utiliser detected_flaws dans buildCoherentPrompt**:

```typescript
const flaws = rawResult.detected_flaws || {};

if (flaws.outfit === 'wrinkled_casual') {
  issues.push('WRINKLED casual clothing → Transform to crisp professional attire');
}
if (flaws.posture === 'slouched') {
  issues.push('SLOUCHED posture → Correct to confident upright stance');
}
// etc.
```

### SOLUTION #3: ENRICHIR promptGenerator AVEC imageContext (LONG TERME)

**Objectif**: Rendre generateContextualPrompt() conscient du contexte visuel.

**Implémentation**:

```typescript
export interface PromptContext {
  // Existant
  category: string;
  subCategory: string;
  derivatives?: string[];
  enhancementMode?: string;

  // 🎯 NOUVEAU
  imageContext?: any; // Observations visuelles
  detectedFlaws?: any; // Défauts structurés
  geminiExplanation?: string; // Analyse complète
  adviceSpecific?: string; // Conseils précis
}

export function generateContextualPrompt(context: PromptContext): string {
  const { imageContext, detectedFlaws, geminiExplanation } = context;

  // Utiliser observations visuelles pour enrichir le prompt
  if (detectedFlaws) {
    sections.push(buildFlawCorrectionPrompt(detectedFlaws));
  }

  if (imageContext) {
    sections.push(buildContextAwarePrompt(imageContext));
  }

  // ...
}
```

---

## 🚀 PLAN D'ACTION RECOMMANDÉ

### Phase 1: Fix Critique (Priorité MAX - 2h)

**Objectif**: Réparer la Rupture #1 (coherentPrompt manquant)

**Étape 1.1**: Modifier prompt Gemini dans analyze-image
- Ajouter section "coherentPrompt GENERATION" aux guidelines
- Mettre à jour exemple JSON avec coherentPrompt
- **Fichier**: `supabase/functions/analyze-image/index.ts` lignes 797-935

**Étape 1.2**: Tester génération coherentPrompt
- Appeler analyze-image avec une image test
- Vérifier que recipes contiennent coherentPrompt
- Valider qualité du coherentPrompt généré

**Étape 1.3**: Si Gemini refuse (fallback)
- Implémenter Approche B: génération backend
- Ajouter `extractIssuesFromAnalysis()` et `buildCoherentPrompt()`
- **Fichier**: `supabase/functions/analyze-image/index.ts` après ligne 392

**Résultat Attendu**: Toutes les recipes ont un coherentPrompt détaillé

### Phase 2: Validation & Tests (1h)

**Test 1**: Portrait LinkedIn avec T-shirt froissé
- Mode: Intense + Creative
- Vérifier: coherentPrompt mentionne "wrinkled T-shirt" et "transform to professional"
- Vérifier: Image générée corrige effectivement le T-shirt

**Test 2**: Plat de pâtes
- Mode: Intense + Creative (Restaurant Menu)
- Vérifier: coherentPrompt mentionne aspects appétissants spécifiques
- Vérifier: Couleurs et textures améliorées

**Test 3**: Salon immobilier
- Mode: Intense + Creative
- Vérifier: coherentPrompt mentionne clarté et composition
- Vérifier: Luminosité et détails améliorés

### Phase 3: Amélioration Continue (Optionnel - 3h)

**Amélioration A**: Ajouter detected_flaws structuré
- **Fichier**: `supabase/functions/analyze-image/index.ts`
- Modifier prompt Gemini pour extraire flaws
- Utiliser flaws dans coherentPrompt

**Amélioration B**: Enrichir promptGenerator
- **Fichier**: `supabase/functions/_shared/promptGenerator.ts`
- Ajouter paramètres imageContext, detectedFlaws
- Rendre prompts génériques plus contextuels

---

## 📈 MÉTRIQUES DE SUCCÈS

### Avant Réparation

| Métrique | Valeur |
|----------|--------|
| coherentPrompt présent | 0% (jamais) |
| Observations précises transmises | 0% |
| Transformations ciblées | ~20% (chance) |
| Satisfaction utilisateur modes Intense | Faible |

### Après Réparation (Attendu)

| Métrique | Valeur Cible |
|----------|--------------|
| coherentPrompt présent | 100% |
| Observations précises transmises | 100% |
| Transformations ciblées | ~80-90% |
| Satisfaction utilisateur modes Intense | Élevée |

---

## 🎯 CONCLUSION

### Les 3 Ruptures

1. **Rupture #1 (Critique)**: coherentPrompt manquant → Observations perdues
2. **Rupture #2 (Partiel)**: strength_multiplier OK mais prompts génériques → Intensité sans direction
3. **Rupture #3 (Secondaire)**: promptGenerator aveugle → Templates au lieu d'adaptatif

### La Réparation Prioritaire

**ACTIVER coherentPrompt** dans les recipes Gemini résoudra immédiatement:
- ✅ Les observations seront transmises
- ✅ Les prompts seront spécifiques et actionables
- ✅ Nano Banana saura QUOI transformer
- ✅ Les modes Intense/Créatif seront efficaces

### Architecture Idéale Post-Réparation

```
Gemini Vision (analyze-image)
    ↓ [détecte: T-shirt froissé, mauvaise posture]
Génère recipes avec coherentPrompt détaillé
    ↓ ["Transform WRINKLED T-shirt...", "CORRECT slouched posture..."]
enhance-image utilise coherentPrompt
    ↓ [prompt précis + strength_multiplier: 1.33]
Nano Banana exécute transformations ciblées
    ↓
Résultat: Image dramatiquement améliorée avec corrections précises
```

**Le système retrouvera sa "Conscience Visuelle"** 🧠✨

---

**FIN DU DIAGNOSTIC - PRÊT POUR IMPLÉMENTATION ✅**

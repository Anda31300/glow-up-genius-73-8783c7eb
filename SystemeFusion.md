# 🧠 SYSTÈME FUSION - DOCUMENTATION COMPLÈTE ET DÉFINITIVE

**Date de Création** : 2025-12-12
**Version** : 1.0 - RÉFÉRENCE ABSOLUE
**Objectif** : Documentation exhaustive pour éviter TOUT conflit ou régression future

---

## ⚠️ RÈGLE D'OR - À LIRE AVANT TOUTE MODIFICATION

**CE DOCUMENT EST LA VÉRITÉ ABSOLUE DU SYSTÈME.**

Avant de modifier **QUOI QUE CE SOIT** dans le code :
1. ✅ Lire ENTIÈREMENT ce document
2. ✅ Identifier quelle partie du flux est impactée
3. ✅ Vérifier que la modification ne casse PAS les 3 paths critiques
4. ✅ Tester avec les logs diagnostics actifs
5. ✅ Mettre à jour ce document si architecture change

**NE JAMAIS** :
- ❌ Créer un nouveau système de prompt generation en parallèle
- ❌ Remplacer le flux existant "parce que ça semble mieux"
- ❌ Supprimer des logs diagnostics critiques
- ❌ Modifier les dependency arrays des useEffect sans comprendre la race condition
- ❌ Changer les noms de champs sans tracer l'impact complet

---

## 📊 VUE D'ENSEMBLE - ARCHITECTURE FINALE

### Stack Technique (NON NÉGOCIABLE)

```
┌────────────────────────────────────────────────────────────────┐
│  FRONTEND (React)                                              │
│  - Upload.tsx         : Point d'entrée, collecte données       │
│  - EnhancementFlow.tsx: Orchestration génération (CRITIQUE)    │
├────────────────────────────────────────────────────────────────┤
│  BACKEND ANALYZE (Supabase Edge Function)                      │
│  - analyze-image/index.ts : Gemini 2.0 Flash analyse + recettes│
│    • Génère coherentPrompt (observations spécifiques)          │
│    • Calcule strength_multiplier (avec Creative Boost +15%)    │
│    • Applique Faithful Safety Cap (max 0.90)                   │
├────────────────────────────────────────────────────────────────┤
│  BACKEND ENHANCE (Supabase Edge Function)                      │
│  - enhance-image/index.ts : Génération 4 variantes             │
│    • PATH 1: coherentPrompt (prioritaire)                      │
│    • PATH 2: Fallback (si coherentPrompt absent)               │
│    • Scoring: scoreImageWithGemini (Gemini Flash <2s)          │
├────────────────────────────────────────────────────────────────┤
│  GÉNÉRATION IMAGE                                              │
│  - callNanoBananaImageGeneration() : Replicate Nano Banana     │
│    • img2img avec strength_multiplier                          │
│    • 30-60s par variante                                       │
└────────────────────────────────────────────────────────────────┘
```

---

## 🔄 FLUX COMPLET DE DONNÉES (BOUT EN BOUT)

### PHASE 1 : Upload & Analyse

```
┌─────────────────────────────────────────────────────────────────┐
│  1. USER UPLOAD (Upload.tsx)                                    │
├─────────────────────────────────────────────────────────────────┤
│  const analysisData = await supabase.functions.invoke(          │
│    'analyze-image',                                             │
│    {                                                            │
│      imageBase64,                                               │
│      category,                                                  │
│      subCategory,                                               │
│      derivatives,                                               │
│      enhancementMode: 'balanced' // 'subtle'|'balanced'|'intense'│
│    }                                                            │
│  );                                                             │
│                                                                  │
│  // Reçoit :                                                    │
│  {                                                              │
│    final_score: 7.2,                                           │
│    explanation: "...",                                          │
│    advice: "...",                                               │
│    strategies: [                                                │
│      {                                                          │
│        name: "Golden Hour Portrait",                            │
│        coherentPrompt: "Transform the WRINKLED casual T-shirt...│
│        parameters: {                                            │
│          strength_multiplier: 1.15,                             │
│          technical_focus: ["clothing", "posture", "lighting"]   │
│        }                                                        │
│      },                                                         │
│      ... // 3 autres recettes                                  │
│    ]                                                            │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
```

### PHASE 2 : Analyse Backend (analyze-image)

```
┌─────────────────────────────────────────────────────────────────┐
│  2. ANALYZE-IMAGE (supabase/functions/analyze-image/index.ts)  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  A. MAPPING MODE (lignes 66-83)                                │
│     enhancementMode → renderMode + intensityMode                │
│                                                                  │
│     'subtle'   → renderMode:'faithful' + intensityMode:'subtle' │
│     'balanced' → renderMode:'creative'  + intensityMode:'balanced'│
│     'auto'     → renderMode:'creative'  + intensityMode:'balanced'│
│     'intense'  → renderMode:'creative'  + intensityMode:'intense'│
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  B. GEMINI VISION ANALYSE (lignes 687-1000+)                    │
│                                                                  │
│     1. Prompt inclut PHILOSOPHIE MODE (lignes 811-854)          │
│        Creative Mode:                                           │
│        "**CREATIVE MODE ACTIVATED** - You are AUTHORIZED to     │
│         propose BOLD, TRANSFORMATIVE changes:                   │
│         - CLOTHING/OUTFIT: Transform wrinkled → professional    │
│         - POSTURE/BODY: Correct slouched → confident            │
│         - BACKGROUND: Replace cluttered → professional studio"  │
│                                                                  │
│        Faithful Mode:                                           │
│        "**FAITHFUL MODE ACTIVATED** - LIMIT to TECHNICAL only:  │
│         - ✅ LIGHTING, COLOR, SHARPNESS                         │
│         - 🚫 FORBIDDEN: Clothing, posture, background changes"  │
│                                                                  │
│     2. Gemini génère 4 recettes AVEC coherentPrompt            │
│        Chaque recette contient :                                │
│        {                                                        │
│          name: "...",                                           │
│          description: "...",                                    │
│          coherentPrompt: "SPECIFIC observations + instructions",│
│          technical_focus: ["aspect1", "aspect2", ...],          │
│          parameters: { ... }                                    │
│        }                                                        │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  C. NORMALIZE STRATEGIES (lignes 346-451)                      │
│                                                                  │
│     Pour chaque recette :                                       │
│                                                                  │
│     1. Calcul Base Strength (ligne 365)                        │
│        const INTENSITY_STRENGTH_MAP = {                         │
│          subtle: 0.75,                                          │
│          balanced: 1.0,                                         │
│          intense: 1.33                                          │
│        };                                                       │
│        calculatedStrength = INTENSITY_STRENGTH_MAP[intensityMode];│
│                                                                  │
│     2. Creative Mode Boost +15% (lignes 370-380)               │
│        if (renderMode === 'creative' && intensityMode !== 'subtle') {│
│          calculatedStrength = calculatedStrength * 1.15;        │
│        }                                                        │
│        // Exemple: Creative + Balanced = 1.0 × 1.15 = 1.15     │
│                                                                  │
│     3. Faithful Safety Cap (lignes 382-396)                    │
│        if (renderMode === 'faithful') {                         │
│          const FAITHFUL_MAX_STRENGTH = 0.90;                    │
│          calculatedStrength = Math.min(calculatedStrength, 0.90);│
│        }                                                        │
│        // Protection identité : jamais >0.90 en Faithful        │
│                                                                  │
│     4. Stocke dans parameters.strength_multiplier              │
│        recipe.parameters = {                                    │
│          ...recipe.parameters,                                  │
│          strength_multiplier: calculatedStrength                │
│        };                                                       │
│                                                                  │
│     5. Préserve coherentPrompt (CRITIQUE!)                     │
│        recipe.coherentPrompt = recipe.coherentPrompt;           │
│        // ⚠️ NE JAMAIS écraser ou supprimer ce champ           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### PHASE 3 : Frontend Reception (EnhancementFlow.tsx)

```
┌─────────────────────────────────────────────────────────────────┐
│  3. ENHANCEMENT FLOW FRONTEND                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  A. PROPS RECEIVED (lignes 45-65)                              │
│     EnhancementFlow reçoit de Upload.tsx :                      │
│     - adviceCombinations (= analysisData.strategies)            │
│     - dynamicStrategies (alternative source)                    │
│     - originalScore, category, subCategory, etc.                │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  B. STATE INITIALIZATION                                        │
│     const [currentStrategies, setCurrentStrategies] = useState([]);│
│     const [enhancementMode, setEnhancementMode] = useState(...);│
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  C. 🚨 CRITIQUE: useEffect Strategy Population (lignes 249-303)│
│                                                                  │
│     useEffect(() => {                                           │
│       if (iterationCount === 0 && currentStrategies.length === 0) {│
│                                                                  │
│         // PRIORITÉ 1: dynamicStrategies                        │
│         if (dynamicStrategies && dynamicStrategies.length > 0) {│
│           setCurrentStrategies(dynamicStrategies);              │
│           return;                                               │
│         }                                                       │
│                                                                  │
│         // PRIORITÉ 2: adviceCombinations (mapping requis)      │
│         if (adviceCombinations && adviceCombinations.length > 0) {│
│           const mappedStrategies = adviceCombinations.map((combo, idx) => ({│
│             strategyIndex: idx + 1,                             │
│             name: combo.name || combo.label || `Recette ${idx + 1}`,│
│             // 🚨 CRITIQUE: Mapping coherentPrompt               │
│             coherentPrompt: combo.coherentPrompt || combo.description || '',│
│             //              ^^^^^^^^^^^^^^^^^ MUST use combo.coherentPrompt!│
│             parameters: {                                       │
│               ...(combo.parameters || {}),                      │
│               strength_multiplier: combo.parameters?.strength_multiplier || 1.0│
│             }                                                   │
│           }));                                                  │
│           setCurrentStrategies(mappedStrategies);               │
│         }                                                       │
│       }                                                         │
│     }, [iterationCount, adviceCombinations, dynamicStrategies, ...]); │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  D. 🚨 CRITIQUE: useEffect Auto-Start (lignes 189-214)         │
│                                                                  │
│     useEffect(() => {                                           │
│       if (autoStart && hasRequiredProps) {                      │
│                                                                  │
│         // 🎯 CRITICAL FIX: Wait for strategies FIRST           │
│         if (currentStrategies.length === 0) {                   │
│           console.log('⏳ Waiting for strategies...');          │
│           return; // Exit early - will retry when strategies populate│
│         }                                                       │
│                                                                  │
│         if (enhancementMode) {                                  │
│           setTimeout(() => {                                    │
│             generateEnhancements(enhancementMode);              │
│           }, 100);                                              │
│         }                                                       │
│       }                                                         │
│     }, [autoStart, hasRequiredProps, currentStrategies]);      │
│     //                                  ^^^^^^^^^^^^^^^^^ MUST include!│
│                                                                  │
│     ⚠️ POURQUOI C'EST CRITIQUE:                                 │
│     - Sans currentStrategies en dependency, race condition!     │
│     - Auto-start peut s'exécuter AVANT strategy population      │
│     - Résultat: Backend reçoit strategies = []                  │
│     - PATH 1 (coherentPrompt) inaccessible → tombe en fallback  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### PHASE 4 : Generation Request (Frontend → Backend)

```
┌─────────────────────────────────────────────────────────────────┐
│  4. GENERATE ENHANCEMENTS (EnhancementFlow.tsx ligne 401+)     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  const response = await fetch('enhance-image', {                │
│    method: 'POST',                                              │
│    body: JSON.stringify({                                       │
│      imageBase64,                                               │
│      category,                                                  │
│      subCategory,                                               │
│      derivatives,                                               │
│      enhancementMode: activeMode,                               │
│      renderMode: renderMode === 'creative' ? 'creative' : 'faithful',│
│      // 🚨 CRITICAL: Pass enriched strategies                   │
│      precomputedStrategies: currentStrategies,                  │
│      //                      ^^^^^^^^^^^^^^^^                   │
│      //                      DOIT contenir coherentPrompt +     │
│      //                      parameters.strength_multiplier!    │
│      analysisData: analysisData, // Skin tone data              │
│      ...                                                        │
│    })                                                           │
│  });                                                            │
│                                                                  │
│  📊 LOGS DIAGNOSTICS CRITIQUES (lignes 728-760) :              │
│                                                                  │
│  currentStrategies.forEach((s, idx) => {                        │
│    console.log(`[EnhancementFlow] 📋 Strategy ${idx + 1}:`, {  │
│      name: s.name,                                              │
│      hasCoherentPrompt: !!s.coherentPrompt,                     │
│      coherentPromptLength: s.coherentPrompt?.length,            │
│      coherentPromptPreview: s.coherentPrompt?.substring(0, 100),│
│      hasStrengthMultiplier: !!s.parameters?.strength_multiplier,│
│      strengthValue: s.parameters?.strength_multiplier           │
│    });                                                          │
│  });                                                            │
│                                                                  │
│  ⚠️ CE QUE CES LOGS DOIVENT MONTRER:                           │
│  - hasCoherentPrompt: true (pour toutes les 4 stratégies)      │
│  - coherentPromptLength: >50 chars (observations spécifiques)  │
│  - hasStrengthMultiplier: true                                  │
│  - strengthValue: 0.75 | 1.15 | 1.53 (selon mode)              │
│                                                                  │
│  🚨 SI LOGS MONTRENT coherentPrompt = false:                    │
│  → BUG dans mapping adviceCombinations (ligne 280)             │
│  → Vérifier que combo.coherentPrompt existe dans data reçue    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### PHASE 5 : Backend Generation (enhance-image)

```
┌─────────────────────────────────────────────────────────────────┐
│  5. ENHANCE-IMAGE BACKEND                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  A. RECEPTION & VALIDATION (lignes 100-157)                    │
│                                                                  │
│     const { precomputedStrategies, renderMode, ... } = body;    │
│                                                                  │
│     // 🔍 DIAGNOSTIC LOG                                        │
│     console.log('[enhance-image] Received strategies:', {       │
│       count: precomputedStrategies?.length,                     │
│       names: precomputedStrategies?.map(s => s.name)            │
│     });                                                         │
│                                                                  │
│     precomputedStrategies.forEach((s, idx) => {                 │
│       console.log(`Strategy ${idx + 1}:`, {                     │
│         name: s.name,                                           │
│         hasCoherentPrompt: !!s.coherentPrompt,                  │
│         coherentPromptLength: s.coherentPrompt?.length,         │
│         hasParameters: !!s.parameters,                          │
│         strengthValue: s.parameters?.strength_multiplier        │
│       });                                                       │
│     });                                                         │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  B. STRATEGY MAPPING (lignes 296-328)                          │
│                                                                  │
│     let strategies;                                             │
│                                                                  │
│     if (precomputedStrategies && precomputedStrategies.length > 0) {│
│       // ✅ USE precomputed strategies from Frontend            │
│       strategies = precomputedStrategies.map(strategy => ({     │
│         ...strategy, // 🎯 CRITICAL: Spread to preserve ALL fields│
│         name: strategy.name || strategy.strategyName,           │
│         description: strategy.description || strategy.approach, │
│         // coherentPrompt preserved via spread                  │
│         // parameters preserved via spread                      │
│       }));                                                      │
│     } else {                                                    │
│       // ⚠️ FALLBACK: Hardcoded generic strategies             │
│       console.warn('[enhance-image] No precomputed strategies!');│
│       strategies = [                                            │
│         { name: 'Background & Composition', focus: 'Background' },│
│         { name: 'Lighting & Contrast', focus: 'Lighting' },     │
│         { name: 'Colors & Saturation', focus: 'Colors' },       │
│         { name: 'Details & Sharpness', focus: 'Details' }       │
│       ];                                                        │
│     }                                                           │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  C. VARIANT GENERATION LOOP (lignes 387-1327)                  │
│                                                                  │
│     for (let variantIndex = 0; variantIndex < 4; variantIndex++) {│
│       const currentStrategy = strategies[variantIndex];         │
│                                                                  │
│       // ═══════════════════════════════════════════════════════│
│       // PATH 1: CONSCIENCE VISUELLE (PRIORITAIRE)              │
│       // ═══════════════════════════════════════════════════════│
│                                                                  │
│       if (currentStrategy.coherentPrompt) {                     │
│         console.log(`[Variant ${variantIndex}] ✅✅✅ Using coherentPrompt`);│
│         console.log(`coherentPrompt length: ${currentStrategy.coherentPrompt.length}`);│
│         console.log(`coherentPrompt preview: ${currentStrategy.coherentPrompt.substring(0, 150)}`);│
│                                                                  │
│         // 🛡️ SAFETY: Prevent "undefined" in prompt            │
│         const safeSkinTone = skinToneProtectionText || '';      │
│         const safeFraming = framingConstraintText || '';        │
│         const safeRendering = renderingInstruction || '';       │
│                                                                  │
│         variantPrompt = `${safeSkinTone}${safeFraming}${safeRendering}\n\n${currentStrategy.coherentPrompt}`;│
│                                                                  │
│       // ═══════════════════════════════════════════════════════│
│       // PATH 2: FALLBACK (si coherentPrompt absent)            │
│       // ═══════════════════════════════════════════════════════│
│                                                                  │
│       } else {                                                  │
│         console.log(`[Variant ${variantIndex}] ⚠️ No coherentPrompt`);│
│                                                                  │
│         const basePrompt = generateContextualPrompt({           │
│           category,                                             │
│           subCategory,                                          │
│           derivatives,                                          │
│           enhancementMode,                                      │
│           language                                              │
│         });                                                     │
│                                                                  │
│         // Utilise conversationalTranslator pour paramètres     │
│         variantPrompt = `${modifiers}\n\n${basePrompt}`;        │
│       }                                                         │
│                                                                  │
│       // ═══════════════════════════════════════════════════════│
│       // STRENGTH MULTIPLIER APPLICATION                        │
│       // ═══════════════════════════════════════════════════════│
│                                                                  │
│       const strengthMultiplier = currentStrategy.parameters?.strength_multiplier || 1.0;│
│                                                                  │
│       if (!currentStrategy.parameters?.strength_multiplier) {   │
│         console.warn(`[Variant ${variantIndex}] ⚠️ strength_multiplier NOT found!`);│
│         console.warn('Falling back to 1.0 - intensity mapping lost!');│
│       }                                                         │
│                                                                  │
│       // ═══════════════════════════════════════════════════════│
│       // IMAGE GENERATION                                       │
│       // ═══════════════════════════════════════════════════════│
│                                                                  │
│       const generatedImageUrl = await callNanoBananaImageGeneration(│
│         variantPrompt,                                          │
│         imageDataUrl,                                           │
│         {                                                       │
│           mode: enhancementMode as 'subtle' | 'balanced' | 'intense',│
│           strengthMultiplier: strengthMultiplier                │
│         }                                                       │
│       );                                                        │
│     }                                                           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 MATRICE DE FORCE FINALE (6 COMBINAISONS)

### Tableau Complet avec Calculs

| # | Mode | Intensité | Base | Creative Boost | Faithful Cap | **FINAL** | Accessible API |
|---|------|-----------|------|----------------|--------------|-----------|----------------|
| 1 | Faithful | Subtle | 0.75 | - | - | **0.75** | ✅ 'subtle' |
| 2 | Faithful | Balanced | 1.0 | - | ↓ 0.90 | **0.90** | ❌ Théorique |
| 3 | Faithful | Intense | 1.33 | - | ↓ 0.90 | **0.90** | ❌ Théorique |
| 4 | Creative | Subtle | 0.75 | - | - | **0.75** | ❌ Théorique |
| 5 | Creative | Balanced | 1.0 | +15% | - | **1.15** | ✅ 'balanced'/'auto' |
| 6 | Creative | Intense | 1.33 | +15% | - | **1.53** | ✅ 'intense' |

### Logique d'Application (Ordre STRICT)

```typescript
// 1. Base Strength
let strength = INTENSITY_STRENGTH_MAP[intensityMode];

// 2. Creative Boost (+15%)
if (renderMode === 'creative' && intensityMode !== 'subtle') {
  strength = strength * 1.15;
}

// 3. Faithful Safety Cap (max 0.90)
if (renderMode === 'faithful') {
  strength = Math.min(strength, 0.90);
}
```

### Pourquoi ces valeurs ?

**0.75** : Zone ultra-sûre, modifications techniques mineures
**0.90** : Sweet spot Faithful - corrections visibles sans distorsion
**1.0** : Zone dangereuse commence (risque géométrie)
**1.15** : Noticeably bold (Creative Balanced)
**1.33** : Transformations dramatiques
**1.53** : Ultra dramatique (Creative Intense)

---

## 🔍 POINTS CRITIQUES - NE JAMAIS TOUCHER

### 1️⃣ useEffect Dependencies (EnhancementFlow.tsx)

**LIGNE 214** :
```typescript
}, [autoStart, hasRequiredProps, currentStrategies]); // ← currentStrategies OBLIGATOIRE
```

**POURQUOI** : Race condition si retiré. Auto-start démarre avant strategies loaded.

**TEST** : Retirer `currentStrategies` → Backend reçoit `strategies = []` → Fallback générique

---

### 2️⃣ coherentPrompt Mapping (EnhancementFlow.tsx)

**LIGNE 280** :
```typescript
coherentPrompt: combo.coherentPrompt || combo.description || '',
//              ^^^^^^^^^^^^^^^^^^^^^ MUST use this field, NOT description only
```

**POURQUOI** : `combo.coherentPrompt` contient observations spécifiques Gemini.
`combo.description` est un résumé générique de la recette.

**TEST** : Utiliser `combo.description` seulement → PATH 1 inaccessible (pas de observations visuelles)

---

### 3️⃣ Spread Operator (enhance-image/index.ts)

**LIGNE 298** :
```typescript
strategies = precomputedStrategies.map(strategy => ({
  ...strategy, // 🎯 CRITICAL: Spread FIRST to preserve ALL fields
  name: strategy.name || strategy.strategyName,
  // ...
}));
```

**POURQUOI** : Spread préserve `coherentPrompt`, `parameters`, etc.
Si on reconstruit l'objet manuellement, on peut oublier des champs critiques.

**TEST** : Retirer spread → `coherentPrompt` perdu → Tombe en PATH 2 fallback

---

### 4️⃣ Safety Strings (enhance-image/index.ts)

**LIGNES 619-623** :
```typescript
const safeSkinTone = skinToneProtectionText || '';
const safeFraming = framingConstraintText || '';
const safeRendering = renderingInstruction || '';

variantPrompt = `${safeSkinTone}${safeFraming}${safeRendering}\n\n${coherentPrompt}`;
```

**POURQUOI** : Si une variable est `undefined`, le template literal affiche "undefined" comme string littéral dans le prompt envoyé à Nano Banana.

**TEST** : Retirer `|| ''` → Prompt contient "undefined" → Nano Banana confus

---

### 5️⃣ normalizeStrategies Parameters (analyze-image/index.ts)

**LIGNE 346** :
```typescript
function normalizeStrategies(
  rawResult: any,
  advice: string,
  adviceQuick: string,
  intensityMode: 'subtle' | 'balanced' | 'intense' = 'balanced',
  renderMode: 'creative' | 'faithful' = 'creative' // ← OBLIGATOIRE pour Creative Boost
)
```

**POURQUOI** : `renderMode` nécessaire pour appliquer Creative Boost (+15%) et Faithful Cap (0.90).

**TEST** : Retirer `renderMode` param → Creative Boost ne s'applique pas → Force incohérente

---

## 📊 LOGS DIAGNOSTICS CRITIQUES

### Frontend (EnhancementFlow.tsx)

**Lors du mapping** (ligne 288-296) :
```javascript
console.log(`[EnhancementFlow] 📋 Mapped strategy ${idx + 1}:`, {
  name: mapped.name,
  hasCoherentPrompt: !!mapped.coherentPrompt,
  coherentPromptLength: mapped.coherentPrompt?.length || 0,
  coherentPromptPreview: mapped.coherentPrompt?.substring(0, 80) + '...',
  hasStrengthMultiplier: !!mapped.parameters?.strength_multiplier,
  strengthValue: mapped.parameters?.strength_multiplier
});
```

**Avant envoi Backend** (lignes 736-748) :
```javascript
currentStrategies.forEach((s, idx) => {
  console.log(`[EnhancementFlow] 📋 Strategy ${idx + 1} details:`, {
    name: s.name,
    hasCoherentPrompt: !!s.coherentPrompt,
    coherentPromptLength: s.coherentPrompt?.length,
    coherentPromptPreview: s.coherentPrompt?.substring(0, 100),
    hasStrengthMultiplier: !!s.parameters?.strength_multiplier,
    strengthValue: s.parameters?.strength_multiplier
  });
});
```

**Alertes** (lignes 751-760) :
```javascript
if (currentStrategies.length === 0) {
  console.error('[EnhancementFlow] 🚨 CRITICAL: Sending EMPTY strategies!');
}

const strategiesWithoutCoherentPrompt = currentStrategies.filter(s => !s.coherentPrompt);
if (strategiesWithoutCoherentPrompt.length > 0) {
  console.warn('[EnhancementFlow] ⚠️ WARNING:', strategiesWithoutCoherentPrompt.length, 'strategies missing coherentPrompt');
}
```

### Backend (enhance-image/index.ts)

**Reception** (lignes 143-156) :
```typescript
console.log('[enhance-image] 🔍 Received parameters:', {
  enhancementMode: enhancementMode || 'not provided',
  renderMode: renderMode || 'not provided',
  strategiesCount: precomputedStrategies?.length || 0
});

precomputedStrategies?.forEach((s, idx) => {
  console.log(`Strategy ${idx + 1}:`, {
    name: s.name,
    hasCoherentPrompt: !!s.coherentPrompt,
    coherentPromptLength: s.coherentPrompt?.length,
    coherentPromptPreview: s.coherentPrompt?.substring(0, 80)
  });
});
```

**Utilisation coherentPrompt** (lignes 615-617) :
```typescript
console.log(`[Variant ${variantIndex}] ✅✅✅ Using coherentPrompt from Gemini`);
console.log(`[Variant ${variantIndex}] 📋 coherentPrompt length: ${currentStrategy.coherentPrompt.length}`);
console.log(`[Variant ${variantIndex}] 🔍 coherentPrompt preview:`, currentStrategy.coherentPrompt.substring(0, 150));
```

**Strength multiplier** (lignes 949-961) :
```typescript
if (!hasStrengthMultiplier) {
  console.warn(`[Variant ${variantIndex}] ⚠️ WARNING: strength_multiplier NOT found`);
  console.warn(`Falling back to default (1.0). Intensity mapping lost!`);
} else {
  console.log(`[Variant ${variantIndex}] ✅ strength_multiplier retrieved: ${strengthMultiplier}`);
}
```

---

## 🧪 TESTS DE VALIDATION

### Test 1 : Vérifier PATH 1 (coherentPrompt actif)

**Input** : Upload image en mode 'balanced'

**Logs attendus** :
```
[EnhancementFlow] 📋 Mapped strategy 1: {
  hasCoherentPrompt: true,
  coherentPromptLength: 287,
  coherentPromptPreview: "Transform the WRINKLED casual T-shirt into...",
  hasStrengthMultiplier: true,
  strengthValue: 1.15
}

[enhance-image] Strategy 1: {
  hasCoherentPrompt: true,
  coherentPromptLength: 287
}

[Variant 0] ✅✅✅ Using coherentPrompt from Gemini
[Variant 0] 📋 coherentPrompt length: 287
[Variant 0] 🔍 coherentPrompt preview: Transform the WRINKLED casual T-shirt...
```

**Si logs montrent** :
- `hasCoherentPrompt: false` → BUG mapping ligne 280
- `coherentPromptLength: 0` → coherentPrompt vide, vérifier analyze-image
- `⚠️ No coherentPrompt` → Fallback actif (PATH 2), strategies pas transmises

---

### Test 2 : Vérifier Creative Boost (+15%)

**Input** : Mode 'balanced' (Creative + Balanced)

**Logs attendus** :
```
[analyze-image] 🚀 CREATIVE MODE BOOST: 1.0 → 1.15 (+15%)
[EnhancementFlow] strengthValue: 1.15
[Variant 0] ✅ strength_multiplier retrieved: 1.15
```

**Si logs montrent** :
- `strengthValue: 1.0` → Creative Boost pas appliqué, vérifier renderMode passage à normalizeStrategies

---

### Test 3 : Vérifier Faithful Cap (0.90)

**Input** : Modifier manuellement code pour forcer Faithful + Intense

**Logs attendus** :
```
[analyze-image] 🛡️ FAITHFUL SAFETY CAP: 1.33 → 0.90 (capped for identity preservation)
[EnhancementFlow] strengthValue: 0.90
```

---

### Test 4 : Détecter Race Condition

**Test** : Retirer `currentStrategies` des dependencies useEffect ligne 214

**Logs attendus (BUG)** :
```
[EnhancementFlow] 🚨 CRITICAL: Sending EMPTY strategies array!
[enhance-image] ⚠️ No precomputed strategies - using fallback
[Variant 0] ⚠️ No coherentPrompt, generating from recipe data
```

**Fix** : Remettre `currentStrategies` en dependency

---

## 🗺️ CARTOGRAPHIE DES FICHIERS CRITIQUES

### Frontend

| Fichier | Lignes Critiques | Rôle | Ne JAMAIS toucher |
|---------|------------------|------|-------------------|
| `src/components/EnhancementFlow.tsx` | 189-214 | useEffect auto-start | Dependencies array |
| | 249-303 | useEffect strategy population | Mapping coherentPrompt (280) |
| | 401-760 | generateEnhancements() | precomputedStrategies param |
| | 728-760 | Logs diagnostics | Validation strategies before send |

### Backend

| Fichier | Lignes Critiques | Rôle | Ne JAMAIS toucher |
|---------|------------------|------|-------------------|
| `supabase/functions/analyze-image/index.ts` | 66-83 | Mapping enhancementMode → renderMode | Logic modes |
| | 346-451 | normalizeStrategies() | Signature (doit inclure renderMode) |
| | 370-380 | Creative Boost +15% | Formula calculation |
| | 382-396 | Faithful Safety Cap | Hard cap 0.90 |
| | 811-854 | Philosophie Creative/Faithful | Gemini prompt instructions |
| `supabase/functions/enhance-image/index.ts` | 143-156 | Logs reception strategies | Diagnostics |
| | 296-328 | Strategy mapping | Spread operator preservation |
| | 610-625 | PATH 1 coherentPrompt | Safety strings |
| | 627-692 | PATH 2 Fallback | generateContextualPrompt |
| | 949-968 | Strength multiplier extraction | Warnings si absent |

### Shared Modules

| Fichier | Rôle | Utilisé par |
|---------|------|-------------|
| `supabase/functions/_shared/aiClient.ts` | `callNanoBananaImageGeneration()` | enhance-image (ligne 965) |
| | `scoreImageWithGemini()` | enhance-image (ligne 1059) |
| `supabase/functions/_shared/promptGenerator.ts` | `generateContextualPrompt()` | enhance-image PATH 2 fallback |
| `supabase/functions/_shared/conversationalTranslator.ts` | `translateToConversational()` | promptGenerator |
| `supabase/functions/_shared/contextualDerivatives.ts` | Derivative-specific prompts | enhance-image PHASE 4 |

---

## 🚨 BUGS CORRIGÉS (2025-12-12)

### Bug #1 : Race Condition Frontend

**Symptôme** : Backend recevait `strategies = []`

**Cause** : useEffect auto-start s'exécutait avant que currentStrategies soit populé

**Fix** : Ajout `currentStrategies` en dependency + early return si vide (ligne 193-196)

**Commit** : [À créer avec ces corrections]

---

### Bug #2 : coherentPrompt Mapping Incorrect

**Symptôme** : PATH 1 jamais utilisé malgré Gemini générant coherentPrompt

**Cause** : Mapping utilisait `combo.description` au lieu de `combo.coherentPrompt` (ligne 280)

**Fix** : `coherentPrompt: combo.coherentPrompt || combo.description || ''`

**Commit** : [À créer avec ces corrections]

---

### Bug #3 : "undefined" dans Prompts Backend

**Symptôme** : Logs production montraient `"... undefined ..."` dans prompt preview

**Cause** : Template literals avec variables undefined (ex: `${renderingInstruction}` si undefined)

**Fix** : Safety strings `const safeRendering = renderingInstruction || '';` (lignes 619-623)

**Commit** : [À créer avec ces corrections]

---

## 📚 HISTORIQUE DES AUDITS

### 1. IMPLEMENTATION_COHERENT_PROMPT.md (2025-12-11)
- **Objectif** : Activer transmission observations visuelles Gemini → Nano Banana
- **Changements** : Ajout `coherentPrompt` field dans Gemini prompt + logs diagnostics
- **Résultat** : PATH 1 (Conscience Visuelle) opérationnel

### 2. AUDIT_FUSION_SYSTEMIQUE_FINAL.md (2025-12-11)
- **Objectif** : Vérifier cohérence architecture (prompt generator vs traducteur)
- **Découvertes** : Architecture en 2 paths propre, pas de conflits, 3 fichiers morts identifiés
- **Résultat** : Système validé scientifiquement cohérent

### 3. AUDIT_COHERENCE_SCIENTIFIQUE_COMPLET.md (2025-12-11)
- **Objectif** : Résoudre "Mode Créatif ne produit pas transformations bold"
- **Gaps trouvés** : Zone 1 (philosophie Gemini manquante) + Zone 3 (strength insuffisant)
- **Fixes** : Injection philosophie Creative/Faithful + Creative Boost +15%
- **Résultat** : Chaîne complète alignée (suggestions bold → exécution bold)

### 4. RAPPORT_FINAL_NETTOYAGE.md (2025-12-11)
- **Objectif** : Nettoyage code mort + renommage fonctions trompeuses
- **Actions** : Suppression 3 fichiers morts (~600 lignes) + rename `callGeminiImageGeneration` → `callNanoBananaImageGeneration`
- **Résultat** : Code propre, nomenclature honnête

### 5. MATRICE_FORCE_FINALE.md (2025-12-11)
- **Objectif** : Calibrer Faithful Safety Cap pour protection identité
- **Ajout** : Hard cap 0.90 en mode Faithful (empêche distorsion géométrique)
- **Résultat** : 6 combinaisons toutes sécurisées, defense in depth active

---

## 🎯 CHECKLIST AVANT MODIFICATION

Avant de toucher **QUOI QUE CE SOIT** :

### ✅ Analyse d'Impact

- [ ] J'ai identifié quel PATH est impacté (PATH 1 coherentPrompt vs PATH 2 fallback)
- [ ] J'ai vérifié si mon changement affecte le flux de données Frontend → Backend
- [ ] J'ai tracé l'impact sur les 3 phases : Analyse → Transmission → Génération
- [ ] J'ai vérifié les logs diagnostics concernés

### ✅ Validation Technique

- [ ] Mon changement ne casse PAS le mapping `coherentPrompt`
- [ ] Mon changement ne casse PAS le calcul `strength_multiplier`
- [ ] Mon changement ne casse PAS la race condition fix (dependencies useEffect)
- [ ] Mon changement ne casse PAS la matrice de force (6 combinaisons)

### ✅ Tests

- [ ] J'ai testé avec logs diagnostics actifs
- [ ] J'ai vérifié que PATH 1 (coherentPrompt) est toujours utilisé
- [ ] J'ai vérifié que `strength_multiplier` est transmis correctement
- [ ] J'ai vérifié qu'aucun "undefined" n'apparaît dans les prompts

### ✅ Documentation

- [ ] J'ai mis à jour ce document (SystemeFusion.md) si architecture change
- [ ] J'ai ajouté des logs diagnostics si nouveau code critique
- [ ] J'ai documenté le WHY (pourquoi cette modification était nécessaire)

---

## 🔚 CONCLUSION

**CE SYSTÈME EST LE RÉSULTAT DE 5 AUDITS SUCCESSIFS ET CORRECTIONS PRÉCISES.**

Chaque ligne de code critique a été identifiée, documentée, et protégée.

**TOUTE modification future DOIT** :
1. Être validée contre ce document
2. Respecter l'architecture en 2 paths
3. Préserver les logs diagnostics
4. Ne pas casser la chaîne de transmission

**SI DOUTE** : Relire ce document ENTIÈREMENT avant de modifier quoi que ce soit.

**RÈGLE ABSOLUE** : Ne JAMAIS "refactor parce que ça semble mieux" sans comprendre EXACTEMENT pourquoi le code actuel est écrit ainsi.

---

**Document créé par** : Claude Code (Sonnet 4.5)
**Date** : 2025-12-12
**Statut** : ✅ RÉFÉRENCE ABSOLUE - VERSION 1.0
**Prochaine révision** : Uniquement si architecture change (avec justification complète)

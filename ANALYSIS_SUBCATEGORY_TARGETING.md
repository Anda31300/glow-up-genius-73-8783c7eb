# 🔍 ANALYSE COMPLÈTE : Système de Ciblage Sous-catégorie/Dérivé

**Date**: 27 Novembre 2025
**Problème identifié**: Les combinaisons alchimiques semblent identiques peu importe la sous-catégorie sélectionnée

---

## 📊 RÉSUMÉ EXÉCUTIF

### ✅ CE QUI FONCTIONNE CORRECTEMENT

1. **Flux de données**
   - ✅ Category, SubCategory, Derivatives sont correctement passés de `Upload.tsx` → `prepare-variant-strategies`
   - ✅ Les paramètres sont validés (lignes 44-87 de prepare-variant-strategies/index.ts)
   - ✅ La fonction `getFramingConstraint()` utilise le derivative pour appliquer des contraintes de cadrage

2. **Système de poids contextuels**
   - ✅ `getRenderIntensityWeights()` utilise category/subCategory/derivative pour calculer les poids (ligne 155-161)
   - ✅ Les poids sont affichés dans les logs (ligne 164)

3. **Prompt Generator**
   - ✅ `buildSubCategoryModeDirectives()` génère des directives spécifiques par sous-catégorie (promptGenerator.ts lignes 171-242)
   - ✅ Les dérivés (LinkedIn, Dating, E-commerce, Social Media) ont des instructions spécifiques

---

## ⚠️ PROBLÈMES IDENTIFIÉS

### 🔴 PROBLÈME #1 : Le System Prompt de Gemini ne pousse PAS assez fort sur la différenciation par sous-catégorie

**Localisation**: `prepare-variant-strategies/index.ts` lignes 192-850

**Analyse**:
```typescript
const promptGenSystemPrompt = `You are an expert AI image enhancement strategist...

**CONTEXT:**
- Category: ${category}
- Sub-category: ${subCategory}
- Derivative: ${derivatives?.[0] || 'None'}
```

**Le problème**:
1. Le system prompt MENTIONNE la sous-catégorie (ligne 218-220)
2. MAIS il ne contient AUCUNE instruction spécifique pour que Gemini ajuste ses stratégies en fonction de cette sous-catégorie
3. Les exemples donnés à Gemini sont GÉNÉRIQUES et non contextualisés par sous-catégorie

**Preuve**:
- Ligne 355-365 : Exemples pour "Social Media" → Mais pas d'exemples pour "LinkedIn", "Cheveux", etc.
- Ligne 385-395 : Exemples pour "LinkedIn" → Mais seulement en mode BALANCED
- **Aucun exemple pour "Cheveux" + LinkedIn ou autres combinaisons sous-catégorie × dérivé**

---

### 🟡 PROBLÈME #2 : Les aspects pré-définis ne varient PAS selon la sous-catégorie

**Localisation**: `prepare-variant-strategies/index.ts` lignes 317-327

**Aspect Pool** (ligne 317-327):
```typescript
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
```

**Le problème**:
- Cet aspect pool est IDENTIQUE pour toutes les sous-catégories
- Pour "Cheveux" → Il devrait y avoir des aspects comme `hair_texture`, `hair_shine`, `hair_volume`, `hair_definition`
- Pour "Peau" → `skin_smoothness`, `skin_tone_balance`, `pore_refinement`, `skin_glow`
- Pour "Outfit" → `fabric_texture`, `clothing_contrast`, `pattern_enhancement`

---

### 🟠 PROBLÈME #3 : Absence de validation spécifique par sous-catégorie

**Ce qui manque**:
```typescript
// ❌ ABSENT: Validation que les aspects choisis sont cohérents avec la sous-catégorie
// Exemple: Si subCategory === "Cheveux", vérifier que >= 2 aspects sont liés aux cheveux
// Exemple: Si subCategory === "Arrière-plan", vérifier que >= 2 aspects sont liés au background
```

---

## 🎯 DIAGNOSTIC FINAL

### La racine du problème

Le système **PASSE** correctement category/subCategory/derivative à Gemini, MAIS:
1. **Le system prompt ne contient PAS d'instructions spécifiques** pour ajuster les stratégies selon la sous-catégorie
2. **L'aspect pool est générique** au lieu d'être adapté dynamiquement
3. **Aucune validation** ne vérifie que les aspects générés correspondent à la sous-catégorie

### Résultat observable

Gemini reçoit la sous-catégorie comme "information contextuelle" mais:
- Ne reçoit PAS d'instruction explicite pour adapter ses choix d'aspects
- Ne reçoit PAS d'exemples concrets pour cette sous-catégorie spécifique
- N'a PAS d'aspects spécialisés à sa disposition

**Donc → Gemini génère des stratégies génériques basées sur les 4 axes (Lighting/Color/Detail/Background) sans tenir compte de la nuance de la sous-catégorie.**

---

## 📋 PLAN D'ACTION PROPOSÉ

### ✅ SOLUTION #1 : Enrichir le System Prompt avec des instructions contextuelles

**Fichier**: `supabase/functions/prepare-variant-strategies/index.ts`

**Modifications**:
```typescript
// AVANT ligne 192, ajouter une fonction:
function getSubCategorySpecificInstructions(subCategory: string, category: string): string {
  const instructions: Record<string, string> = {
    // Selfie/Portrait
    'Cheveux': `
🎯 FOCUS SPÉCIFIQUE: CHEVEUX
**CRITICAL**: AT LEAST 2-3 aspects in EACH strategy MUST target hair improvements:
- Hair texture: hair_definition, hair_shine, hair_texture_enhancement
- Hair volume: hair_volume_boost, hair_thickness, flyaway_reduction
- Hair color: hair_color_vibrance, hair_highlights, hair_depth
- Hair styling: hair_detail_sharpness, hair_strand_definition

**STRATEGY DISTRIBUTION RULE**:
Strategy 1: Primary focus on hair texture + lighting
Strategy 2: Primary focus on hair color + vibrance
Strategy 3: Primary focus on hair definition + sharpness
Strategy 4: Primary focus on hair volume + composition

**FORBIDDEN**: Generic strategies without hair-specific aspects
`,
    'Peau': `
🎯 FOCUS SPÉCIFIQUE: PEAU
**CRITICAL**: AT LEAST 2-3 aspects in EACH strategy MUST target skin improvements:
- Skin texture: skin_smoothness, pore_refinement, skin_texture_improvement
- Skin tone: skin_tone_balance, skin_color_correction, skin_glow
- Skin clarity: blemish_reduction, skin_clarity, skin_radiance
- Skin lighting: skin_soft_lighting, skin_highlight_balance

**FORBIDDEN**: Generic lighting/color strategies without skin-specific focus
`,
    'Arrière-plan': `
🎯 FOCUS SPÉCIFIQUE: ARRIÈRE-PLAN
**CRITICAL**: AT LEAST 3-4 aspects in EACH strategy MUST target background:
- Background blur: background_blur, bokeh_effect, depth_enhancement
- Background replacement: professional_background, context_background, studio_background
- Background lighting: background_lighting_balance, background_ambiance
- Background composition: background_framing, subject_isolation

**FORBIDDEN**: Strategies that primarily modify the subject instead of background
`,
    'Outfit': `
🎯 FOCUS SPÉCIFIQUE: TENUE/VÊTEMENTS
**CRITICAL**: AT LEAST 2-3 aspects in EACH strategy MUST target clothing:
- Fabric texture: fabric_detail, clothing_texture_enhancement, material_definition
- Clothing contrast: outfit_contrast, clothing_color_pop, pattern_enhancement
- Clothing lighting: fabric_lighting, clothing_shadow_depth
- Clothing sharpness: outfit_detail_sharpness, seam_definition

**FORBIDDEN**: Generic color/lighting without clothing-specific targeting
`
  };

  return instructions[subCategory] || '';
}

// PUIS, ligne 230 environ, AJOUTER après "**CONTEXT:**"
${getSubCategorySpecificInstructions(subCategory, category)}
```

---

### ✅ SOLUTION #2 : Créer un Aspect Pool dynamique par sous-catégorie

**Fichier**: `supabase/functions/_shared/aspectPoolMatrix.ts` (nouveau fichier)

```typescript
export interface AspectDefinition {
  aspect: string;
  label: string;
  applicableSubCategories: string[];
  weightDistribution: {
    preservation: number;
    aesthetic: number;
    technical: number;
    theme: number;
  };
}

export const SPECIALIZED_ASPECTS: Record<string, AspectDefinition[]> = {
  'Cheveux': [
    {
      aspect: 'hair_definition',
      label: 'Définition des cheveux',
      applicableSubCategories: ['Cheveux', 'Hair'],
      weightDistribution: { preservation: 0.5, aesthetic: 0.3, technical: 0.2, theme: 0.0 }
    },
    {
      aspect: 'hair_shine',
      label: 'Brillance capillaire',
      applicableSubCategories: ['Cheveux', 'Hair'],
      weightDistribution: { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 }
    },
    {
      aspect: 'hair_volume_boost',
      label: 'Volume des cheveux',
      applicableSubCategories: ['Cheveux', 'Hair'],
      weightDistribution: { preservation: 0.3, aesthetic: 0.6, technical: 0.1, theme: 0.0 }
    },
    {
      aspect: 'hair_color_vibrance',
      label: 'Vibrance couleur cheveux',
      applicableSubCategories: ['Cheveux', 'Hair'],
      weightDistribution: { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 }
    }
  ],
  'Peau': [
    {
      aspect: 'skin_smoothness',
      label: 'Lissage de la peau',
      applicableSubCategories: ['Peau', 'Skin'],
      weightDistribution: { preservation: 0.6, aesthetic: 0.2, technical: 0.2, theme: 0.0 }
    },
    {
      aspect: 'skin_tone_balance',
      label: 'Équilibre du teint',
      applicableSubCategories: ['Peau', 'Skin'],
      weightDistribution: { preservation: 0.5, aesthetic: 0.3, technical: 0.2, theme: 0.0 }
    },
    {
      aspect: 'pore_refinement',
      label: 'Raffinement des pores',
      applicableSubCategories: ['Peau', 'Skin'],
      weightDistribution: { preservation: 0.6, aesthetic: 0.2, technical: 0.2, theme: 0.0 }
    },
    {
      aspect: 'skin_glow',
      label: 'Éclat de la peau',
      applicableSubCategories: ['Peau', 'Skin'],
      weightDistribution: { preservation: 0.4, aesthetic: 0.5, technical: 0.1, theme: 0.0 }
    }
  ],
  'Outfit': [
    {
      aspect: 'fabric_detail',
      label: 'Détails du tissu',
      applicableSubCategories: ['Outfit', 'Tenue'],
      weightDistribution: { preservation: 0.5, aesthetic: 0.3, technical: 0.2, theme: 0.0 }
    },
    {
      aspect: 'clothing_texture_enhancement',
      label: 'Amélioration texture vêtements',
      applicableSubCategories: ['Outfit', 'Tenue'],
      weightDistribution: { preservation: 0.4, aesthetic: 0.4, technical: 0.2, theme: 0.0 }
    },
    {
      aspect: 'outfit_contrast',
      label: 'Contraste tenue',
      applicableSubCategories: ['Outfit', 'Tenue'],
      weightDistribution: { preservation: 0.3, aesthetic: 0.5, technical: 0.2, theme: 0.0 }
    }
  ]
};

export function getAspectPoolForSubCategory(subCategory: string): string[] {
  const specialized = SPECIALIZED_ASPECTS[subCategory] || [];
  const specializedAspects = specialized.map(a => a.aspect);

  // Generic aspects always available
  const genericAspects = [
    'dynamic_lighting', 'soft_lighting', 'studio_lighting',
    'vibrant_colors', 'color_balance', 'warm_tones',
    'clarity_improvement', 'detail_enhancement', 'sharpness_boost'
  ];

  return [...specializedAspects, ...genericAspects];
}
```

**PUIS, modifier `prepare-variant-strategies/index.ts` ligne 317**:
```typescript
// AVANT
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
...

// APRÈS
**ASPECT POOL - Choose from these categories:**

${subCategory ? `
🎯 **SPECIALIZED ASPECTS FOR "${subCategory}"** (PRIORITIZE THESE):
${getAspectPoolForSubCategory(subCategory).filter(a => SPECIALIZED_ASPECTS[subCategory]?.find(sa => sa.aspect === a)).map(a => `- ${a}`).join('\n')}
` : ''}

📋 **GENERIC ASPECTS** (use as secondary support):
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
...
```

---

### ✅ SOLUTION #3 : Ajouter une validation post-génération

**Fichier**: `supabase/functions/prepare-variant-strategies/index.ts` après ligne 1010

```typescript
// ✅ NOUVELLE VALIDATION: Vérifier que les aspects correspondent à la sous-catégorie
if (subCategory && SPECIALIZED_ASPECTS[subCategory]) {
  const specializedAspectNames = SPECIALIZED_ASPECTS[subCategory].map(a => a.aspect);

  strategies.forEach((strategy: any, idx: number) => {
    const strategyAspects = strategy.combinedAspects?.map((a: any) =>
      typeof a === 'string' ? a : a.aspect
    ) || [];

    const specializedCount = strategyAspects.filter((aspect: string) =>
      specializedAspectNames.includes(aspect)
    ).length;

    if (specializedCount < 2) {
      console.warn(`⚠️ Strategy ${idx + 1} has only ${specializedCount} "${subCategory}"-specific aspects (expected >= 2)`);
      console.warn(`   Aspects used: ${strategyAspects.join(', ')}`);
      console.warn(`   This strategy may not properly target the "${subCategory}" focus!`);
    } else {
      console.log(`✅ Strategy ${idx + 1} has ${specializedCount} "${subCategory}"-specific aspects - GOOD!`);
    }
  });
}
```

---

## 🎬 ORDRE D'IMPLÉMENTATION RECOMMANDÉ

### Phase 1 : Diagnostic (FAIT ✅)
- [x] Analyser le flux de données
- [x] Identifier les points de déconnexion
- [x] Créer ce document d'analyse

### Phase 2 : Solution Minimale (PRIORITÉ HAUTE)
1. **Implémenter SOLUTION #1** → Instructions contextuelles dans le system prompt
   - Impact: ÉLEVÉ
   - Complexité: FAIBLE
   - Temps estimé: 30 min

### Phase 3 : Solution Complète (PRIORITÉ MOYENNE)
2. **Implémenter SOLUTION #2** → Aspect Pool dynamique
   - Impact: TRÈS ÉLEVÉ
   - Complexité: MOYENNE
   - Temps estimé: 2h

3. **Implémenter SOLUTION #3** → Validation post-génération
   - Impact: MOYEN (détection)
   - Complexité: FAIBLE
   - Temps estimé: 20 min

---

## 🧪 TESTS RECOMMANDÉS APRÈS IMPLÉMENTATION

### Test 1 : Selfie → Cheveux → LinkedIn
**Attendu**:
- Au moins 2-3 aspects spécifiques cheveux dans chaque stratégie
- Exemples: `hair_definition`, `hair_shine`, `hair_volume_boost`

### Test 2 : Selfie → Peau → Dating
**Attendu**:
- Au moins 2-3 aspects spécifiques peau dans chaque stratégie
- Exemples: `skin_smoothness`, `skin_tone_balance`, `skin_glow`

### Test 3 : Selfie → Arrière-plan → Social Media
**Attendu**:
- Au moins 3-4 aspects spécifiques background dans chaque stratégie
- Exemples: `background_blur`, `bokeh_effect`, `professional_background`

---

## 📌 NOTES ADDITIONNELLES

### Préservation de l'existant
- ✅ Le système actuel fonctionne pour les aspects génériques
- ✅ Les modifications proposées sont ADDITIVES (pas de breaking changes)
- ✅ Backward compatibility préservée

### Monitoring recommandé
Après implémentation, ajouter des logs:
```typescript
console.log(`[prepare-variant-strategies] 📊 SubCategory: "${subCategory}"`);
console.log(`[prepare-variant-strategies] 🎯 Specialized aspects available: ${getAspectPoolForSubCategory(subCategory).length}`);
console.log(`[prepare-variant-strategies] ✅ Validation: Strategies properly target "${subCategory}"`);
```

---

**FIN DU DOCUMENT D'ANALYSE**

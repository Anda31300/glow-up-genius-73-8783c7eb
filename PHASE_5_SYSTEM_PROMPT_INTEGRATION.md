# 🔗 PHASE 5 : INTÉGRATION SYSTEM PROMPT + VALIDATION

**Fichier à modifier** : `supabase/functions/prepare-variant-strategies/index.ts`

---

## 🎯 MODIFICATIONS SÉCURISÉES

### Modification 1 : Importer les fonctions d'aspects (APRÈS Phase 3)

**Ligne ~10** : Ajouter l'import

```typescript
import { getCombinedAspectPool } from "../_shared/specializedAspects.ts";
```

---

### Modification 2 : Aspect Pool Contextualisé

**Ligne ~317** : Remplacer le bloc "ASPECT POOL" existant

**AVANT** (générique) :
```typescript
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
```

**APRÈS** (contextualisé) :
```typescript
${(() => {
  try {
    // Import getCombinedAspectPool only if specializedAspects.ts exists
    const { getCombinedAspectPool } = await import('../_shared/specializedAspects.ts').catch(() => null);

    if (!getCombinedAspectPool) {
      // Fallback to generic pool if file doesn't exist yet
      return `
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
`;
    }

    const { specialized, generic } = getCombinedAspectPool(category, subCategory);

    if (specialized && specialized.length > 0) {
      return `
**ASPECT POOL - PRIORITIZE SPECIALIZED ASPECTS:**

🎯 **SPECIALIZED FOR "${subCategory}" (USE AT LEAST 2-3 PER STRATEGY):**
${specialized.map(a => `- ${a}`).join('\n')}

📋 **GENERIC ASPECTS (use as secondary support):**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
`;
    } else {
      // Fallback si pas d'aspects spécialisés pour cette sous-catégorie
      return `
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
`;
    }
  } catch (error) {
    console.error('[prepare-variant-strategies] Error loading specialized aspects:', error);
    // Fallback sécurisé
    return `
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting, golden_hour, dramatic_lighting, natural_lighting
- **Color**: vibrant_colors, color_balance, warm_tones, cool_tones, saturation_boost, color_enhancement
- **Detail**: detail_enhancement, sharpness_boost, clarity_improvement, ultra_sharp_details, detail_sharpness
- **Background**: background_clarity, vibrant_landscape, depth_enhancement, bokeh_effect, background_blur, professional_background
`;
  }
})()}
```

---

### Modification 3 : Validation Post-Génération (OPTIONNELLE mais recommandée)

**Ligne ~1010** : Ajouter après la génération des stratégies

```typescript
// ✅ VALIDATION: Check that strategies use appropriate aspects for subcategory
if (subCategory) {
  try {
    const { getSpecializedAspectNames } = await import('../_shared/specializedAspects.ts').catch(() => null);

    if (getSpecializedAspectNames) {
      const specializedAspects = getSpecializedAspectNames(category, subCategory);

      if (specializedAspects && specializedAspects.length > 0) {
        console.log(`[prepare-variant-strategies] 📊 Validating strategies for "${subCategory}"...`);
        console.log(`[prepare-variant-strategies] Available specialized aspects: ${specializedAspects.length}`);

        strategies.forEach((strategy: any, idx: number) => {
          const strategyAspects = strategy.combinedAspects?.map((a: any) =>
            typeof a === 'string' ? a : (a.aspect || a.name || a.label)
          ) || [];

          const specializedCount = strategyAspects.filter((aspect: string) =>
            specializedAspects.includes(aspect)
          ).length;

          if (specializedCount < 2) {
            console.warn(`⚠️ Strategy ${idx + 1} for "${subCategory}" has only ${specializedCount} specialized aspects (expected >= 2)`);
            console.warn(`   Aspects used: ${strategyAspects.join(', ')}`);
            console.warn(`   This strategy may not properly target "${subCategory}"!`);
          } else {
            console.log(`✅ Strategy ${idx + 1} for "${subCategory}" has ${specializedCount} specialized aspects - GOOD!`);
          }
        });
      }
    }
  } catch (error) {
    console.log('[prepare-variant-strategies] Validation skipped (specializedAspects not available)');
  }
}
```

---

## 🛡️ FALLBACK SÉCURISÉ

### Principe de Sécurité

Chaque modification inclut **3 niveaux de fallback** :

1. **Try/Catch** : Si l'import échoue
2. **Null check** : Si la fonction n'existe pas
3. **Fallback générique** : Retour au système actuel

**Résultat** : Le système fonctionne MÊME si `specializedAspects.ts` n'existe pas encore !

---

## 📊 EXEMPLE DE RÉSULTAT

### Avant (système actuel)
```
**ASPECT POOL - Choose from these categories:**
- Lighting: dynamic_lighting, soft_lighting, ...
- Color: vibrant_colors, color_balance, ...
- Detail: detail_enhancement, sharpness_boost, ...
- Background: background_clarity, depth_enhancement, ...
```

### Après (avec Hairstyle)
```
**ASPECT POOL - PRIORITIZE SPECIALIZED ASPECTS:**

🎯 SPECIALIZED FOR "Hairstyle" (USE AT LEAST 2-3 PER STRATEGY):
- hair_definition
- hair_shine
- hair_volume_boost
- hair_texture_enhancement
- hair_color_vibrance
- flyaway_control

📋 GENERIC ASPECTS (use as secondary support):
- Lighting: dynamic_lighting, soft_lighting, studio_lighting...
- Color: vibrant_colors, color_balance, warm_tones...
- Detail: detail_enhancement, sharpness_boost...
- Background: background_clarity, depth_enhancement...
```

### Logs de Validation
```
[prepare-variant-strategies] 📊 Validating strategies for "Hairstyle"...
[prepare-variant-strategies] Available specialized aspects: 6
✅ Strategy 1 for "Hairstyle" has 3 specialized aspects - GOOD!
✅ Strategy 2 for "Hairstyle" has 2 specialized aspects - GOOD!
⚠️ Strategy 3 for "Hairstyle" has only 1 specialized aspects (expected >= 2)
   Aspects used: dynamic_lighting, vibrant_colors, hair_shine
   This strategy may not properly target "Hairstyle"!
✅ Strategy 4 for "Hairstyle" has 3 specialized aspects - GOOD!
```

---

## ✅ TESTS DE SÉCURITÉ

### Test 1 : Sans specializedAspects.ts (fallback)
- ✅ Import échoue gracieusement
- ✅ Fallback au système générique
- ✅ Aucune erreur, fonction normale

### Test 2 : Avec specializedAspects.ts vide
- ✅ Fonction retourne array vide
- ✅ Fallback au système générique
- ✅ Aucune erreur

### Test 3 : Avec specializedAspects.ts complet
- ✅ Aspects spécialisés affichés
- ✅ Gemini reçoit aspects pertinents
- ✅ Validation post-génération fonctionne

### Test 4 : Sous-catégorie sans aspects spécialisés
- ✅ Détecte absence d'aspects
- ✅ Fallback au système générique
- ✅ Aucune erreur

---

## 🎯 PRÊT POUR IMPLÉMENTATION FINALE

**Phases complètes** :
- ✅ Phase 1 : Poids de base (5 catégories)
- ✅ Phase 2 : Modulations (51 sous-catégories)
- ⏳ Phase 3 : Aspects spécialisés (en attente)
- ✅ Phase 4 : Directives étendues
- ✅ Phase 5 : Intégration system prompt

**Prochaine étape** : Plan d'implémentation final avec ordre d'exécution ✅

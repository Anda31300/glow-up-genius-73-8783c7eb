# PLANS D'ACTION - CONSOLIDATION CATÉGORIES/SOUS-CATÉGORIES/DÉRIVÉS

Date: 2025-01-05
Contexte: Suite à l'audit 360° révélant une cohérence de 4/10 et un mode dégradé permanent (97% fallback)

---

## 📌 PLAN A - NORMALISATION LINGUISTIQUE (RECOMMANDÉ ⭐⭐⭐⭐⭐)

### Objectif
Fixer le problème critique #1: **Incohérence linguistique frontend ↔ backend**

### Principe
- Backend RESTE en français (clés actuelles préservées)
- Frontend NORMALISE toutes les sélections vers clés françaises AVANT envoi
- CategorySelector devient un **adaptateur linguistique**

### Avantages
✅ **ZERO refonte** du backend (préserve tout le travail existant)
✅ **ZERO modification** de contextualWeights.ts
✅ **Compatibilité totale** avec l'existant
✅ **Fix rapide** (1-2 heures de dev)
✅ **Testable immédiatement**

### Actions Concrètes

#### 1. Créer mapping linguistique dans CategorySelector.tsx
```typescript
// Nouveau fichier: src/lib/categoryMappings.ts
export const SUBCATEGORY_MAPPINGS: Record<string, Record<string, string>> = {
  'Selfie/Portrait': {
    'Full Image': 'Photo Complète',
    'Image complète': 'Photo Complète',
    'Face': 'Visage',
    'Visage': 'Visage',
    'Upper Body': 'Haut du corps',
    'Haut du corps': 'Haut du corps',
    'Full Body': 'Corps entier',
    'Corps entier': 'Corps entier',
    'Outfit': 'Tenue',
    'Tenue': 'Tenue',
    'Make-up': 'Maquillage',
    'Maquillage': 'Maquillage',
    'Hairstyle': 'Coiffure',
    'Coiffure': 'Coiffure',
    'Background': 'Arrière-plan',
    'Arrière-plan': 'Arrière-plan'
  },
  // ... (autres catégories)
};

export const DERIVATIVE_MAPPINGS: Record<string, Record<string, string>> = {
  'Selfie/Portrait': {
    'Social Media': 'Réseaux sociaux',
    'Réseaux sociaux': 'Réseaux sociaux',
    'Dating Apps': 'Applications de rencontre',
    'Applications de rencontre': 'Applications de rencontre',
    'Portfolio': 'Portfolio',
    'LinkedIn': 'LinkedIn',
    'Events': 'Événements',
    'Événements': 'Événements',
    'Vacation': 'Vacances',
    'Vacances': 'Vacances'
  },
  // ... (autres catégories)
};
```

#### 2. Modifier CategorySelector.tsx (ligne 104-113)
```typescript
import { SUBCATEGORY_MAPPINGS, DERIVATIVE_MAPPINGS } from '@/lib/categoryMappings';

const handleConfirm = () => {
  if (selectedCategory && selectedSubCategory) {
    const categoryKey = categoryKeysMap[selectedCategory]; // "Selfie/Portrait"

    // 🎯 NORMALISATION: Convertir vers clés françaises
    const normalizedSubCategory = SUBCATEGORY_MAPPINGS[categoryKey]?.[selectedSubCategory] || selectedSubCategory;
    const normalizedDerivatives = selectedDerivatives.map(d =>
      DERIVATIVE_MAPPINGS[categoryKey]?.[d] || d
    );

    console.log('[CategorySelector] 🔄 Normalized:', {
      category: categoryKey,
      subCategory: `${selectedSubCategory} → ${normalizedSubCategory}`,
      derivatives: selectedDerivatives.map((d, i) => `${d} → ${normalizedDerivatives[i]}`)
    });

    onSelect(categoryKey, normalizedSubCategory, normalizedDerivatives);
  }
};
```

#### 3. Ajouter validation (optionnel mais recommandé)
```typescript
// Nouveau fichier: src/lib/categoryValidation.ts
export function validateCategoryKey(
  category: string,
  subCategory: string,
  derivative?: string
): { valid: boolean; message?: string } {
  const key = `${category}|${subCategory}|${derivative || ''}`;

  // Check si la clé existe dans contextualWeights (côté frontend mock)
  const knownKeys = [
    'Selfie/Portrait|Arrière-plan|',
    'Selfie/Portrait|Arrière-plan|Dating Apps',
    // ... (liste complète des clés backend)
  ];

  const exactMatch = knownKeys.includes(key);
  if (exactMatch) {
    return { valid: true };
  }

  // Check fallback possibilities
  const categoryFallback = knownKeys.some(k => k.startsWith(`${category}|`));
  if (!categoryFallback) {
    return {
      valid: false,
      message: `Category "${category}" has no backend weights defined`
    };
  }

  return {
    valid: true,
    message: `Will use fallback weights for: ${key}`
  };
}
```

### Risques
⚠️ **Faible** - Ne touche pas au backend existant
⚠️ **Mapping manuel** - Nécessite maintenir la cohérence si nouvelles catégories

### Temps estimé
**2-3 heures** (développement + test)

### Résultat attendu
- Clés backend correctement matchées: **~33% des requêtes** (au lieu de <5% actuellement)
- Fallback intelligent utilisé pour les 67% restants
- Logs clairs montrant normalisation réussie

---

## 📌 PLAN B - EXPANSION BACKEND CONSERVATRICE (RECOMMANDÉ ⭐⭐⭐⭐)

### Objectif
Après Plan A, **ajouter les poids manquants** pour les sous-catégories principales

### Principe
- Appliquer Plan A d'abord (normalisation)
- Puis étendre contextualWeights.ts avec les combinaisons les plus demandées
- Utiliser les poids existants comme templates

### Priorités d'ajout (par usage attendu)

#### Phase 1 - Haute priorité (20 clés, couvre ~60% des cas)
```typescript
// Selfie/Portrait - sous-catégories principales
"Selfie/Portrait|Visage|": { ... },           // 🔥 Cas le + fréquent
"Selfie/Portrait|Haut du corps|": { ... },
"Selfie/Portrait|Corps entier|": { ... },
"Selfie/Portrait|Maquillage|": { ... },       // 🎨 Cas spécifique beauté

// Couple/Group - sous-catégories principales
"Couple/Group|Haut du corps|": { ... },
"Couple/Group|Composition de groupe|": { ... },

// Products - sous-catégories critiques e-commerce
"Product|Gros plan|": { ... },                // 🔥 E-commerce principal
"Product|Emballage|": { ... },
"Product|Style de vie/Utilisation|": { ... },

// Food - sous-catégories principales
"Food/Beverage|Boisson|": { ... },            // 🔥 Catégorie importante
"Food/Beverage|Dessert|": { ... },

// Fashion - sous-catégories critiques
"Fashion|Haut|": { ... },                      // 🔥 E-commerce fashion
"Fashion|Bas|": { ... },
"Fashion|Accessoires|": { ... },

// Pets - sous-catégories principales
"Pets/Animals|Propriétaire+Animal|": { ... },  // 🔥 Cas familial populaire
"Pets/Animals|Action|": { ... }
```

#### Phase 2 - Dérivés critiques (15 clés, couvre ~30% des cas)
```typescript
// Dating Apps - haute valeur utilisateur
"Selfie/Portrait|Visage|Applications de rencontre": { ... },
"Selfie/Portrait|Haut du corps|Applications de rencontre": { ... },
"Couple/Group|Visages uniquement|Applications de rencontre": { ... },

// E-commerce - haute valeur business
"Product|Produit complet|Marketplace": { ... },
"Product|Gros plan|E-commerce": { ... },
"Fashion|Tenue complète|E-commerce": { ... },
"Fashion|Haut|E-commerce": { ... },

// Social Media - volume élevé
"Selfie/Portrait|Visage|Réseaux sociaux": { ... },
"Food/Beverage|Plat complet|Réseaux sociaux": { ... },
"Pets/Animals|Portrait d'animal|Réseaux sociaux": { ... }
```

### Méthodologie pour définir les poids

#### Template de calcul (exemple: "Selfie/Portrait|Visage|")
```typescript
// Base: "Selfie/Portrait" (preservation: 0.50, aesthetic: 0.30, technical: 0.15, theme: 0.05)
// Modifier pour "Visage" (focus sur identité faciale)

"Selfie/Portrait|Visage|": {
  preservation: 0.60,  // +10% (identité faciale critique)
  aesthetic: 0.25,     // -5% (moins de liberté composition)
  technical: 0.12,     // -3% (moins de complexité technique)
  theme: 0.03          // -2% (thème évident)
  // Total: 1.00
},
```

#### Règles d'ajustement par type de focus
```
Focus Identité (Visage, Haut du corps):
  preservation: +10% to +15%
  aesthetic: -5% to -10%

Focus Technique (Gros plan, Détails):
  technical: +10% to +15%
  preservation: -5% to -10%

Focus Esthétique (Styling, Composition):
  aesthetic: +10% to +15%
  preservation: -5% to -10%

Focus Usage (E-commerce, Dating):
  Dérivé de la sous-catégorie + ajustements mineurs (±5%)
```

### Actions Concrètes

#### 1. Créer script de génération assistée
```typescript
// scripts/generateWeights.ts
import { ContextualWeights } from '../supabase/functions/_shared/contextualWeights';

interface WeightTemplate {
  base: ContextualWeights;
  adjustments: {
    preservation?: number;  // Delta (-0.15 to +0.15)
    aesthetic?: number;
    technical?: number;
    theme?: number;
  };
  reasoning: string;
}

function applyAdjustments(base: ContextualWeights, adj: WeightTemplate['adjustments']): ContextualWeights {
  const result = {
    preservation: base.preservation + (adj.preservation || 0),
    aesthetic: base.aesthetic + (adj.aesthetic || 0),
    technical: base.technical + (adj.technical || 0),
    theme: base.theme + (adj.theme || 0)
  };

  // Normalize to sum = 1.0
  const sum = Object.values(result).reduce((a, b) => a + b, 0);
  return {
    preservation: result.preservation / sum,
    aesthetic: result.aesthetic / sum,
    technical: result.technical / sum,
    theme: result.theme / sum
  };
}

// Usage
const portraitFaceWeights: WeightTemplate = {
  base: { preservation: 0.50, aesthetic: 0.30, technical: 0.15, theme: 0.05 },
  adjustments: { preservation: +0.10, aesthetic: -0.05, technical: -0.03, theme: -0.02 },
  reasoning: "Face focus requires maximum identity preservation"
};

console.log(applyAdjustments(portraitFaceWeights.base, portraitFaceWeights.adjustments));
```

#### 2. Ajouter les clés à contextualWeights.ts progressivement
- Phase 1 (20 clés): **1 journée de travail**
- Phase 2 (15 clés): **1/2 journée de travail**
- Validation scientifique: **1/2 journée**

#### 3. Ajouter tests unitaires
```typescript
// tests/contextualWeights.test.ts
describe('Contextual Weights', () => {
  test('All weights sum to 1.0', () => {
    Object.entries(CONTEXTUAL_WEIGHTS).forEach(([key, weights]) => {
      const sum = weights.preservation + weights.aesthetic + weights.technical + weights.theme;
      expect(sum).toBeCloseTo(1.0, 3);
    });
  });

  test('All weights are non-negative', () => {
    Object.entries(CONTEXTUAL_WEIGHTS).forEach(([key, weights]) => {
      expect(weights.preservation).toBeGreaterThanOrEqual(0);
      expect(weights.aesthetic).toBeGreaterThanOrEqual(0);
      expect(weights.technical).toBeGreaterThanOrEqual(0);
      expect(weights.theme).toBeGreaterThanOrEqual(0);
    });
  });
});
```

### Risques
⚠️ **Moyen** - Nécessite validation scientifique des poids
⚠️ **Moyen** - Peut créer des incohérences si mal calibré

### Temps estimé
**Phase 1**: 1 journée
**Phase 2**: 1/2 journée
**Total**: **1.5 jours** (12 heures)

### Résultat attendu
- Coverage: **33% → 90%** des requêtes avec poids spécifiques
- Fallback: **67% → 10%** seulement
- Qualité génération: **+15% à +25%** amélioration attendue

---

## 📌 PLAN C - GÉNÉRATION DYNAMIQUE (RECOMMANDÉ ⭐⭐⭐)

### Objectif
**Alternative au Plan B** - Générer les poids manquants à la volée au lieu de les pré-définir

### Principe
- Quand une clé n'existe pas dans contextualWeights.ts, **calculer les poids dynamiquement**
- Utiliser un système de règles basé sur les caractéristiques de la sous-catégorie/dérivé
- Cacher les résultats pour performances

### Architecture

#### 1. Système de règles intelligentes
```typescript
// Nouveau fichier: supabase/functions/_shared/dynamicWeights.ts

interface SubCategoryProfile {
  type: 'identity-focus' | 'technical-focus' | 'aesthetic-focus' | 'composition-focus';
  preservationModifier: number;  // -0.15 to +0.15
  aestheticModifier: number;
  technicalModifier: number;
  themeModifier: number;
}

// Reconnaissance automatique du type de sous-catégorie
function inferSubCategoryProfile(subCategory: string): SubCategoryProfile {
  const lower = subCategory.toLowerCase();

  // Identity-focus keywords
  if (/(face|visage|portrait|identit|personne)/i.test(lower)) {
    return {
      type: 'identity-focus',
      preservationModifier: +0.12,
      aestheticModifier: -0.07,
      technicalModifier: -0.03,
      themeModifier: -0.02
    };
  }

  // Technical-focus keywords
  if (/(gros plan|close-up|detail|nettet|sharp)/i.test(lower)) {
    return {
      type: 'technical-focus',
      preservationModifier: -0.08,
      aestheticModifier: -0.05,
      technicalModifier: +0.15,
      themeModifier: -0.02
    };
  }

  // Aesthetic-focus keywords
  if (/(styling|composition|ambiance|aesthetic|lookbook)/i.test(lower)) {
    return {
      type: 'aesthetic-focus',
      preservationModifier: -0.10,
      aestheticModifier: +0.15,
      technicalModifier: -0.03,
      themeModifier: -0.02
    };
  }

  // Composition-focus (default)
  return {
    type: 'composition-focus',
    preservationModifier: 0,
    aestheticModifier: +0.05,
    technicalModifier: 0,
    themeModifier: -0.05
  };
}

// Reconnaissance automatique du type de dérivé
function inferDerivativeProfile(derivative: string): SubCategoryProfile {
  const lower = derivative.toLowerCase();

  // High-identity derivatives (dating, professional)
  if (/(dating|rencontre|linkedin|professionnel)/i.test(lower)) {
    return {
      type: 'identity-focus',
      preservationModifier: +0.08,
      aestheticModifier: +0.02,
      technicalModifier: +0.02,
      themeModifier: -0.12
    };
  }

  // High-aesthetic derivatives (social media, ads)
  if (/(social|instagram|tiktok|ads|pub)/i.test(lower)) {
    return {
      type: 'aesthetic-focus',
      preservationModifier: -0.05,
      aestheticModifier: +0.10,
      technicalModifier: +0.02,
      themeModifier: -0.07
    };
  }

  // E-commerce (balanced technical + preservation)
  if (/(e-commerce|marketplace|catalog)/i.test(lower)) {
    return {
      type: 'technical-focus',
      preservationModifier: +0.05,
      aestheticModifier: +0.03,
      technicalModifier: +0.05,
      themeModifier: -0.13
    };
  }

  // Default (no adjustment)
  return {
    type: 'composition-focus',
    preservationModifier: 0,
    aestheticModifier: 0,
    technicalModifier: 0,
    themeModifier: 0
  };
}

// Génération dynamique des poids
export function generateDynamicWeights(
  category: string,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  // Start with category base
  const baseWeights = getContextualWeights({ category, subCategory: '', derivative: undefined });

  // Apply subcategory modifiers
  let result = { ...baseWeights };
  if (subCategory) {
    const subProfile = inferSubCategoryProfile(subCategory);
    result = applyModifiers(result, subProfile);
    console.log(`[DynamicWeights] SubCategory "${subCategory}" → ${subProfile.type}`);
  }

  // Apply derivative modifiers (cumulative)
  if (derivative) {
    const derivProfile = inferDerivativeProfile(derivative);
    result = applyModifiers(result, derivProfile);
    console.log(`[DynamicWeights] Derivative "${derivative}" → ${derivProfile.type}`);
  }

  // Normalize and validate
  result = normalizeWeights(result);
  result = validateWeights(result);

  return result;
}

function applyModifiers(base: ContextualWeights, profile: SubCategoryProfile): ContextualWeights {
  return {
    preservation: base.preservation + profile.preservationModifier,
    aesthetic: base.aesthetic + profile.aestheticModifier,
    technical: base.technical + profile.technicalModifier,
    theme: base.theme + profile.themeModifier
  };
}

function normalizeWeights(weights: ContextualWeights): ContextualWeights {
  const sum = weights.preservation + weights.aesthetic + weights.technical + weights.theme;
  return {
    preservation: weights.preservation / sum,
    aesthetic: weights.aesthetic / sum,
    technical: weights.technical / sum,
    theme: weights.theme / sum
  };
}

function validateWeights(weights: ContextualWeights): ContextualWeights {
  // Clamp negative values
  const clamped = {
    preservation: Math.max(0.05, Math.min(0.80, weights.preservation)),
    aesthetic: Math.max(0.05, Math.min(0.70, weights.aesthetic)),
    technical: Math.max(0.05, Math.min(0.50, weights.technical)),
    theme: Math.max(0.02, Math.min(0.30, weights.theme))
  };

  return normalizeWeights(clamped);
}
```

#### 2. Intégration dans contextualWeights.ts
```typescript
// Modifier getContextualWeights() pour utiliser génération dynamique en fallback
export function getContextualWeights(context: WeightContext): ContextualWeights {
  // ... (code existant pour lookup exact)

  // Ultimate fallback: DYNAMIC GENERATION instead of static default
  if (!CONTEXTUAL_WEIGHTS[category]) {
    console.log(`[ContextualWeights] 🎯 Generating dynamic weights for: ${category}|${subCategory}|${derivative || ''}`);
    return generateDynamicWeights(category, subCategory, derivative);
  }

  return CONTEXTUAL_WEIGHTS["default"];
}
```

### Avantages
✅ **ZERO maintenance** - Pas besoin d'ajouter manuellement 174 clés
✅ **Évolutif** - Fonctionne automatiquement pour nouvelles catégories
✅ **Intelligent** - Utilise semantic understanding (keywords)
✅ **Testable** - Règles explicites et debuggables

### Inconvénients
❌ **Moins précis** que poids manuels scientifiques
❌ **Dépend de la qualité des keywords** (peut échouer sur labels atypiques)
❌ **Pas de sources scientifiques** (heuristiques empiriques)

### Risques
⚠️ **Moyen** - Peut générer des poids sous-optimaux pour cas edge
⚠️ **Faible** - Fallback sur "default" si génération échoue

### Temps estimé
**2-3 jours** (développement + calibration + tests)

### Résultat attendu
- Coverage: **33% → 100%** (tous les cas couverts)
- Fallback: **67% → 0%** (génération dynamique partout)
- Qualité génération: **+10% à +15%** amélioration attendue (moins que Plan B mais plus évolutif)

---

## 📌 PLAN D - REFONTE COMPLÈTE (NON RECOMMANDÉ ⭐)

### Objectif
Refaire le système de A à Z avec cohérence maximale

### Principe
- Normaliser TOUT en anglais (backend + frontend)
- Réécrire contextualWeights.ts avec 100% coverage
- Créer outil de génération + validation automatique

### Pourquoi NON recommandé
❌ **Temps énorme**: 2-3 semaines
❌ **Risque élevé**: Casse l'existant
❌ **ROI faible**: Gain marginal vs Plan A+B
❌ **Maintenance**: Nécessite documentation exhaustive

---

## 🎯 RECOMMANDATION FINALE

### Approche Combinée (ROI Maximum)

#### PHASE 1 - Quick Win (2-3 heures) ⚡
**PLAN A - Normalisation Linguistique**
- Fix immédiat du problème critique
- Coverage 5% → 33%
- Testable en 1 heure

#### PHASE 2 - Expansion Ciblée (1.5 jours) 📈
**PLAN B - Phase 1 uniquement (20 clés prioritaires)**
- Ajouter les 20 combinaisons les plus fréquentes
- Coverage 33% → 80%
- Validation scientifique

#### PHASE 3 - Fallback Intelligent (2-3 jours) 🧠
**PLAN C - Génération Dynamique**
- Couvrir les 20% restants
- Coverage 80% → 100%
- Évolutivité future

### Timeline Global
```
Semaine 1:
  Jour 1: Plan A (normalisation) + tests
  Jour 2-3: Plan B Phase 1 (20 clés prioritaires)

Semaine 2:
  Jour 1-3: Plan C (génération dynamique)
  Jour 4-5: Tests d'intégration + calibration

Total: 8-10 jours de développement
```

### Résultats Attendus

| Métrique | Avant | Après Phase 1 | Après Phase 2 | Après Phase 3 |
|----------|-------|---------------|---------------|---------------|
| Coverage exact | ~5% | ~33% | ~80% | ~100% |
| Fallback generique | ~95% | ~67% | ~20% | ~0% |
| Qualité génération | Baseline | +10% | +20% | +25% |
| Score cohérence | 4/10 | 6/10 | 8/10 | 9/10 |

### Coût/Bénéfice

**Investissement**: 8-10 jours de développement
**Gain attendu**:
- **+25% qualité** des images générées (grâce à poids contextuels)
- **+15-20% satisfaction** utilisateur (meilleure adaptation)
- **Évolutivité** complète (nouvelles catégories auto-gérées)
- **Maintenance** réduite (-50% temps ajout nouvelles catégories)

---

## 📝 NOTES IMPORTANTES

### Compatibilité avec l'existant
- ✅ **Plan A**: 100% compatible, pas de breaking changes
- ✅ **Plan B**: 100% compatible, extension pure
- ✅ **Plan C**: 100% compatible, améliore fallback existant
- ❌ **Plan D**: Breaking changes majeurs

### Ordre d'exécution
**OBLIGATOIRE: Plan A en premier** (sinon Plans B/C sont inutiles car clés non matchées)

### Tests requis
1. **Tests unitaires** (contextualWeights validation)
2. **Tests d'intégration** (frontend → backend flow)
3. **Tests A/B** (avant/après sur échantillon utilisateurs)
4. **Validation scientifique** (peer review des poids)

### Documentation requise
1. **Mapping linguistique** (EN ↔ FR) à jour
2. **Règles de calcul** des poids (pour Plan B/C)
3. **Tests cases** (exemples de requêtes + poids attendus)
4. **Guide maintenance** (comment ajouter nouvelles catégories)

---

## 🚀 PRÊT À IMPLÉMENTER ?

**Question pour toi**: Quel(s) plan(s) veux-tu que j'implémente ?

1. **Option rapide**: Plan A uniquement (3 heures, +10% gain)
2. **Option équilibrée**: Plan A + Plan B Phase 1 (2 jours, +20% gain) ⭐ RECOMMANDÉ
3. **Option complète**: Plan A + B + C (8-10 jours, +25% gain)
4. **Option custom**: Combinaison spécifique ?

Réponds avec le numéro de l'option, et je commence l'implémentation immédiatement !

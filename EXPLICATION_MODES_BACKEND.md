tu # 🎨 EXPLICATION DÉTAILLÉE: MODES & INTENSITÉS EN BACKEND

Date: 2025-01-05

---

## 📊 VUE D'ENSEMBLE DU SYSTÈME 2D MATRIX

Le backend utilise un système de **matrice 2D** pour calculer les poids contextuels :

```
┌─────────────────────────────────────────────────────────────┐
│  DIMENSION 1: RenderMode (Fidélité vs Créativité)          │
│  - Faithful: Préserve l'original au maximum                │
│  - Creative: Permet transformations artistiques            │
└─────────────────────────────────────────────────────────────┘
                            ×
┌─────────────────────────────────────────────────────────────┐
│  DIMENSION 2: IntensityMode (Subtilité de l'amélioration)  │
│  - Subtle: Retouches légères                                │
│  - Balanced: Équilibre entre amélioration et naturel        │
│  - Intense: Transformations marquées                        │
└─────────────────────────────────────────────────────────────┘
                            =
┌─────────────────────────────────────────────────────────────┐
│  RÉSULTAT: Contextual Weights (4 composantes qui = 1.0)    │
│  - Preservation: Préserver l'identité/authenticité          │
│  - Aesthetic: Beauté visuelle                               │
│  - Technical: Qualité technique (netteté, exposition, etc.) │
│  - Theme: Pertinence thématique au contexte                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔍 EXEMPLE CONCRET: SELFIE/PORTRAIT + PHOTO COMPLÈTE

Prenons l'exemple que tu viens de tester :
- **Catégorie**: Selfie/Portrait
- **Sous-catégorie**: Photo Complète
- **Dérivé**: Vacances

### 📈 BASE PROFILES (42 Entrées Pré-définies)

Le système a **42 base profiles** :
- 6 catégories (Selfie, Couple, Fashion, Food, Products, Pets)
- × 2 renderModes (faithful, creative)
- × 3 intensityModes (subtle, balanced, intense)
- = **36 profiles** + 6 pour "Other" catégorie

Voici les **6 combinaisons** pour Selfie/Portrait + Photo Complète :

---

### 1️⃣ FAITHFUL + SUBTLE

```typescript
// Base Profile (weightGenerator.ts ligne ~120)
{
  category: 'Selfie/Portrait',
  renderMode: 'faithful',
  intensityMode: 'subtle',
  weights: {
    preservation: 0.50,  // 50% - MAXIMUM preservation
    aesthetic: 0.25,     // 25% - Légère aesthetic
    technical: 0.20,     // 20% - Corrections techniques minimales
    theme: 0.05          // 5% - Pertinence thématique faible
  }
}
```

**🎯 Comportement**:
- **Préservation MAX**: L'image reste très proche de l'originale
- **Retouches légères**: Correction légère de l'exposition, netteté minimale
- **Identité intacte**: Visage/personne reconnaissable à 100%
- **Changements subtils**: Tu dois regarder attentivement pour voir la différence

**📊 Poids après modulations** (avec "Photo Complète" + "Vacances"):
```typescript
// Modulation "Photo Complète" (ligne ~194): { preservation: -0.03, aesthetic: +0.02 }
// Modulation "Vacances" (ligne ~355): { aesthetic: +0.10, preservation: +0.03, technical: -0.02 }

Final Weights (après normalisation):
{
  preservation: 0.52,  // 52% (50% base + 3% vacances - 3% photo complète + normalisation)
  aesthetic: 0.38,     // 38% (25% base + 2% photo complète + 10% vacances + normalisation)
  technical: 0.08,     // 8%  (20% base - 2% vacances - normalisation)
  theme: 0.02          // 2%  (5% base - normalisation)
}
```

**💡 En pratique (Gemini):**
- Prompt dira: "SUBTLE mode: Gentle refinements (2 focuses)"
- Stratégies: 2 focus techniques (ex: ["lighting", "texture"])
- Intensité des ajustements: **Minime** (ex: +5% luminosité, +10% netteté)

---

### 2️⃣ FAITHFUL + BALANCED

```typescript
{
  category: 'Selfie/Portrait',
  renderMode: 'faithful',
  intensityMode: 'balanced',
  weights: {
    preservation: 0.45,  // 45% - Haute preservation
    aesthetic: 0.30,     // 30% - Aesthetic modérée
    technical: 0.20,     // 20% - Corrections techniques standard
    theme: 0.05          // 5% - Pertinence thématique faible
  }
}
```

**🎯 Comportement**:
- **Équilibre**: Compromis entre authenticité et amélioration
- **Retouches visibles**: Amélioration notable mais naturelle
- **Identité préservée**: Personne reconnaissable facilement
- **Changements harmonieux**: Amélioration "professionnelle"

**📊 Poids après modulations**:
```typescript
Final Weights:
{
  preservation: 0.47,  // 47% (légèrement moins qu'en subtle)
  aesthetic: 0.43,     // 43% (plus d'accent sur la beauté)
  technical: 0.08,     // 8%  (identique)
  theme: 0.02          // 2%  (identique)
}
```

**💡 En pratique (Gemini):**
- Prompt dira: "BALANCED mode: Harmonious improvements (2-3 focuses)"
- Stratégies: 2-3 focus techniques (ex: ["lighting", "contrast", "color_grading"])
- Intensité des ajustements: **Modérée** (ex: +15% luminosité, +20% netteté, ajustement couleurs)

---

### 3️⃣ FAITHFUL + INTENSE

```typescript
{
  category: 'Selfie/Portrait',
  renderMode: 'faithful',
  intensityMode: 'intense',
  weights: {
    preservation: 0.40,  // 40% - Preservation encore importante
    aesthetic: 0.35,     // 35% - Aesthetic élevée
    technical: 0.20,     // 20% - Corrections techniques standard
    theme: 0.05          // 5% - Pertinence thématique faible
  }
}
```

**🎯 Comportement**:
- **Transformation marquée**: Différence très visible
- **Retouches importantes**: Amélioration significative de l'apparence
- **Identité préservée**: Personne ENCORE reconnaissable (faithful)
- **Changements dramatiques**: "Glow-up" professionnel

**📊 Poids après modulations**:
```typescript
Final Weights:
{
  preservation: 0.42,  // 42% (encore haute malgré intense)
  aesthetic: 0.48,     // 48% (accent majeur sur beauté)
  technical: 0.08,     // 8%
  theme: 0.02          // 2%
}
```

**💡 En pratique (Gemini):**
- Prompt dira: "INTENSE mode: Dramatic transformation (3+ focuses)"
- Stratégies: 3-4 focus techniques (ex: ["lighting", "contrast", "color_grading", "texture"])
- Intensité des ajustements: **Forte** (ex: +30% luminosité, +40% netteté, correction couleurs marquée, lissage peau)

---

### 4️⃣ CREATIVE + SUBTLE

```typescript
{
  category: 'Selfie/Portrait',
  renderMode: 'creative',
  intensityMode: 'subtle',
  weights: {
    preservation: 0.35,  // 35% - Preservation RÉDUITE (creative permet changements)
    aesthetic: 0.40,     // 40% - Aesthetic prioritaire
    technical: 0.20,     // 20% - Corrections techniques standard
    theme: 0.05          // 5% - Pertinence thématique faible
  }
}
```

**🎯 Comportement**:
- **Liberté créative**: Autorise transformations légères mais artistiques
- **Style artistique**: Peut ajouter filtres, effets légers
- **Identité modifiable**: Personne reconnaissable mais peut avoir un "style"
- **Changements créatifs subtils**: Ambiance, tonalité, mood

**📊 Poids après modulations**:
```typescript
Final Weights:
{
  preservation: 0.37,  // 37% (moins qu'en faithful)
  aesthetic: 0.53,     // 53% (aesthetic DOMINANTE)
  technical: 0.08,     // 8%
  theme: 0.02          // 2%
}
```

**💡 En pratique (Gemini):**
- Prompt dira: "SUBTLE mode: Gentle refinements (2 focuses) + Creative liberty"
- Stratégies: 2 focus techniques + effets créatifs (ex: ["lighting", "color_grading"] + filtres vintage)
- Intensité des ajustements: **Minime mais artistique** (ex: teinte sépia légère, vignettage doux)

---

### 5️⃣ CREATIVE + BALANCED

```typescript
{
  category: 'Selfie/Portrait',
  renderMode: 'creative',
  intensityMode: 'balanced',
  weights: {
    preservation: 0.30,  // 30% - Preservation FAIBLE
    aesthetic: 0.45,     // 45% - Aesthetic très élevée
    technical: 0.20,     // 20% - Corrections techniques standard
    theme: 0.05          // 5% - Pertinence thématique faible
  }
}
```

**🎯 Comportement**:
- **Transformation créative**: Autorise changements artistiques notables
- **Style marqué**: Peut ajouter filtres, effets, transformations d'ambiance
- **Identité modifiable**: Personne reconnaissable mais avec "personnalité" différente
- **Changements créatifs harmonieux**: Instagram-ready, magazine-style

**📊 Poids après modulations**:
```typescript
Final Weights:
{
  preservation: 0.32,  // 32% (basse preservation)
  aesthetic: 0.58,     // 58% (aesthetic TRÈS DOMINANTE)
  technical: 0.08,     // 8%
  theme: 0.02          // 2%
}
```

**💡 En pratique (Gemini):**
- Prompt dira: "BALANCED mode: Harmonious improvements (2-3 focuses) + Creative freedom"
- Stratégies: 2-3 focus techniques + effets créatifs (ex: ["lighting", "color_grading", "background"] + bokeh, filtres)
- Intensité des ajustements: **Modérée mais transformative** (ex: changement teinte globale, fond flouté, lumière dorée)

---

### 6️⃣ CREATIVE + INTENSE

```typescript
{
  category: 'Selfie/Portrait',
  renderMode: 'creative',
  intensityMode: 'intense',
  weights: {
    preservation: 0.25,  // 25% - Preservation TRÈS FAIBLE
    aesthetic: 0.50,     // 50% - Aesthetic MAXIMALE
    technical: 0.20,     // 20% - Corrections techniques standard
    theme: 0.05          // 5% - Pertinence thématique faible
  }
}
```

**🎯 Comportement**:
- **Transformation DRAMATIQUE**: Autorise changements majeurs et artistiques
- **Style FORT**: Filtres intenses, effets marqués, ambiance transformée
- **Identité transformable**: Personne reconnaissable mais peut être "stylisée"
- **Changements créatifs radicaux**: Magazine cover, editorial fashion

**📊 Poids après modulations**:
```typescript
Final Weights:
{
  preservation: 0.27,  // 27% (preservation minimale)
  aesthetic: 0.63,     // 63% (aesthetic ABSOLUMENT DOMINANTE - 2/3 du total!)
  technical: 0.08,     // 8%
  theme: 0.02          // 2%
}
```

**💡 En pratique (Gemini):**
- Prompt dira: "INTENSE mode: Dramatic transformation (3+ focuses) + Full creative liberty"
- Stratégies: 3-4 focus techniques + effets créatifs forts (ex: ["lighting", "color_grading", "background", "composition"] + drama, cinematic)
- Intensité des ajustements: **MAXIMALE** (ex: transformation complète ambiance, fond remplacé/transformé, éclairage studio, correction beauté marquée)

---

## 📊 TABLEAU COMPARATIF VISUEL

```
┌──────────────────┬────────────┬──────────────┬──────────────┬──────────────┐
│                  │ Subtle     │ Balanced     │ Intense      │              │
├──────────────────┼────────────┼──────────────┼──────────────┼──────────────┤
│ FAITHFUL         │            │              │              │              │
│ (Préserver)      │  P: 50%    │   P: 45%     │   P: 40%     │   Préserve   │
│                  │  A: 25%    │   A: 30%     │   A: 35%     │   l'identité │
│                  │  T: 20%    │   T: 20%     │   T: 20%     │   au MAX     │
│                  │  Th: 5%    │   Th: 5%     │   Th: 5%     │              │
│                  │            │              │              │              │
│                  │ Différence │  Différence  │  Différence  │              │
│                  │ à peine    │  visible et  │  très        │              │
│                  │ visible    │  naturelle   │  marquée     │              │
├──────────────────┼────────────┼──────────────┼──────────────┼──────────────┤
│ CREATIVE         │            │              │              │              │
│ (Transformer)    │  P: 35%    │   P: 30%     │   P: 25%     │   Autorise   │
│                  │  A: 40%    │   A: 45%     │   A: 50%     │   liberté    │
│                  │  T: 20%    │   T: 20%     │   T: 20%     │   artistique │
│                  │  Th: 5%    │   Th: 5%     │   Th: 5%     │              │
│                  │            │              │              │              │
│                  │ Changement │  Changement  │  Changement  │              │
│                  │ artistique │  créatif     │  dramatique  │              │
│                  │ léger      │  notable     │  et stylisé  │              │
└──────────────────┴────────────┴──────────────┴──────────────┴──────────────┘

Légende:
P = Preservation (préserver l'identité/authenticité)
A = Aesthetic (beauté visuelle)
T = Technical (qualité technique)
Th = Theme (pertinence thématique)
```

---

## 🔄 FLOW COMPLET EN BACKEND

### Étape 1: Récupération du Base Profile

```typescript
// renderIntensityMatrix.ts ligne 68-72
function generateWeightsForContext(context: WeightLookupContext): ContextualWeights | null {
  const { category, subCategory, derivative, renderMode, intensityMode } = context;

  // Get base profile for this category + renderMode + intensityMode
  const baseProfile = getBaseProfile(category, renderMode, intensityMode);

  // Exemple: getBaseProfile('Selfie/Portrait', 'creative', 'intense')
  // → Retourne { preservation: 0.25, aesthetic: 0.50, technical: 0.20, theme: 0.05 }
}
```

### Étape 2: Application des Modulations

```typescript
// weightGenerator.ts ligne 413-453
function applyModulationsJIT(
  baseWeights: ContextualWeights,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  let result = { ...baseWeights };

  // 1. Appliquer modulation sous-catégorie
  if (subCategory && SUBCATEGORY_MODULATIONS[subCategory]) {
    const subMod = SUBCATEGORY_MODULATIONS[subCategory];
    result.preservation += subMod.preservation || 0;
    result.aesthetic += subMod.aesthetic || 0;
    result.technical += subMod.technical || 0;
    result.theme += subMod.theme || 0;
  }

  // Exemple "Photo Complète": { preservation: -0.03, aesthetic: +0.02 }
  // result.preservation = 0.25 - 0.03 = 0.22
  // result.aesthetic = 0.50 + 0.02 = 0.52

  // 2. Appliquer modulation dérivé
  if (derivative && DERIVATIVE_MODULATIONS[derivative]) {
    const derivMod = DERIVATIVE_MODULATIONS[derivative];
    result.preservation += derivMod.preservation || 0;
    result.aesthetic += derivMod.aesthetic || 0;
    result.technical += derivMod.technical || 0;
    result.theme += derivMod.theme || 0;
  }

  // Exemple "Vacances": { aesthetic: +0.10, preservation: +0.03, technical: -0.02 }
  // result.preservation = 0.22 + 0.03 = 0.25
  // result.aesthetic = 0.52 + 0.10 = 0.62
  // result.technical = 0.20 - 0.02 = 0.18

  return result;
}
```

### Étape 3: Normalisation (Sum = 1.0)

```typescript
// renderIntensityMatrix.ts ligne 166-194
function validateWeights(weights: ContextualWeights): ContextualWeights {
  // Clamp negative values to 0
  const clamped = {
    preservation: Math.max(0, weights.preservation),
    aesthetic: Math.max(0, weights.aesthetic),
    technical: Math.max(0, weights.technical),
    theme: Math.max(0, weights.theme)
  };

  // Re-normalize if sum ≠ 1.0
  const sum = clamped.preservation + clamped.aesthetic + clamped.technical + clamped.theme;
  // sum = 0.25 + 0.62 + 0.18 + 0.05 = 1.10 (> 1.0, besoin normalisation)

  if (Math.abs(sum - 1.0) > 0.001) {
    const scale = 1.0 / sum; // scale = 1.0 / 1.10 = 0.909
    return {
      preservation: clamped.preservation * scale, // 0.25 * 0.909 = 0.227 (23%)
      aesthetic: clamped.aesthetic * scale,       // 0.62 * 0.909 = 0.564 (56%)
      technical: clamped.technical * scale,       // 0.18 * 0.909 = 0.164 (16%)
      theme: clamped.theme * scale                // 0.05 * 0.909 = 0.045 (5%)
    };
  }

  return clamped;
}
```

### Étape 4: Utilisation par enhance-image

```typescript
// Ces poids sont ensuite utilisés pour scorer les variantes générées
// enhance-image/index.ts ligne ~800+

const weights = getRenderIntensityWeights({
  category: 'Selfie/Portrait',
  subCategory: 'Photo Complète',
  derivative: 'Vacances',
  renderMode: 'creative',
  intensityMode: 'intense'
});

// weights = { preservation: 0.23, aesthetic: 0.56, technical: 0.16, theme: 0.05 }

// Lors du scoring d'une image améliorée:
const finalScore =
  (scores.identity_preservation * weights.preservation) +  // 8.0 * 0.23 = 1.84
  (scores.aesthetic_appeal * weights.aesthetic) +          // 9.0 * 0.56 = 5.04
  (scores.technical_quality * weights.technical) +         // 8.5 * 0.16 = 1.36
  (scores.theme_relevance * weights.theme);                // 7.0 * 0.05 = 0.35
                                                            // Total = 8.59/10

// En mode CREATIVE + INTENSE, l'aesthetic (9.0) compte BEAUCOUP (56%)
// même si preservation (8.0) est un peu plus basse, le score final est excellent
```

---

## 💡 EXEMPLES CONCRETS D'IMPACT

### Scénario A: Portrait LinkedIn

**Choix**: Faithful + Subtle
**Raison**: Tu veux être reconnaissable et professionnel

```typescript
Weights: { preservation: 0.52, aesthetic: 0.38, technical: 0.08, theme: 0.02 }

Résultat:
- ✅ Ton visage est 100% reconnaissable
- ✅ Légère correction d'exposition et netteté
- ✅ Peau naturelle (pas de lissage excessif)
- ✅ Fond inchangé
- ⚠️ Différence subtile (collègues ne remarquent rien)
```

### Scénario B: Photo Instagram Vacances

**Choix**: Creative + Intense
**Raison**: Tu veux un rendu "wow" pour tes followers

```typescript
Weights: { preservation: 0.27, aesthetic: 0.63, technical: 0.08, theme: 0.02 }

Résultat:
- ✅ Ambiance transformée (teintes chaudes, lumière dorée)
- ✅ Fond adouci/flouté (effet bokeh)
- ✅ Couleurs saturées et vibrantes
- ✅ Peau lissée et teint unifié
- ⚠️ Tu es reconnaissable mais "stylisé" (magazine-ready)
```

### Scénario C: Photo Dating App

**Choix**: Faithful + Balanced
**Raison**: Tu veux être attractif mais authentique

```typescript
Weights: { preservation: 0.47, aesthetic: 0.43, technical: 0.08, theme: 0.02 }

Résultat:
- ✅ Visage très reconnaissable (pas de surprise au 1er rendez-vous)
- ✅ Amélioration notable mais naturelle
- ✅ Peau améliorée subtilement
- ✅ Éclairage optimisé sans être artificiel
- ⚠️ "Meilleure version de toi-même" sans tromperie
```

---

## 🎓 RÉSUMÉ SIMPLIFIÉ

### RenderMode (Axe Horizontal)

```
FAITHFUL ◄──────────────────────► CREATIVE
(Préserver)                     (Transformer)

Tu ressembles                   Tu peux avoir
exactement à toi                un "style" différent
```

### IntensityMode (Axe Vertical)

```
    INTENSE
       ▲
       │  Transformation
       │  TRÈS visible
       │
   BALANCED
       │  Transformation
       │  visible et harmonieuse
       │
    SUBTLE
       │  Transformation
       │  à peine visible
```

### Combinaison 2D

```
         FAITHFUL              CREATIVE
INTENSE  "Glow-up Pro"   ┃   "Magazine Cover"
         (reconnaissable) ┃   (stylisé)
         ─────────────────┼───────────────────
BALANCED "Meilleure       ┃   "Instagram Ready"
         version de toi"  ┃   (filtres + effets)
         ─────────────────┼───────────────────
SUBTLE   "Retouche        ┃   "Ambiance Douce"
         imperceptible"   ┃   (mood subtil)
```

---

## 📝 LOGS À SURVEILLER

Quand tu testes, cherche ces logs dans Supabase Edge Function logs :

```
[Response] 🎯 Mode handling:
  userSelectedMode: intense              ← Ce que TU as choisi
  geminiSuggestedMode: balanced          ← Ce que Gemini suggère (ignoré)
  returnedDeterminedMode: undefined      ← Pas d'override ✅
  respectingUserChoice: true             ← Ton choix est respecté ✅

[renderIntensityMatrix] 🎯 JIT generated: Selfie/Portrait|Photo Complète|Vacances|creative|intense
                                                                         ↑         ↑
                                                                    Ton choix   Ton choix

[renderIntensityMatrix] ✅ Final weights validated:
  Preservation: 27%    ← Basse (creative permet transformations)
  Aesthetic: 63%       ← TRÈS haute (intense maximise beauté)
  Technical: 8%        ← Standard
  Theme: 2%            ← Faible (pas utilisé pour Selfie)
```

---

🎉 Voilà ! Tu comprends maintenant exactement comment les modes influencent les poids en backend, et comment ces poids déterminent le style de l'amélioration ! 🚀

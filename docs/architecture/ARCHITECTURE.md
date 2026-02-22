# Architecture du Système de Rendu 2D + Scoring Mode

## 🎯 Vue d'ensemble

Le système utilise une **matrice 2D** de poids contextuels pour générer des variantes cohérentes, combinée à un **système de notation** (Fidèle vs Créatif) pour adapter le rendu.

## 📊 Matrice 2D

- **Fichier** : `supabase/functions/_shared/renderIntensityMatrix.ts`
- **Entrées** : ~512 combinaisons (7 catégories × 2 modes × 3 intensités × ~12 sous-catégories)
- **Validation** : Automatique au chargement (`validateMatrixIntegrity()`)
- **Fonction principale** : `getRenderIntensityWeights(context)` - Récupère les poids contextuels avec fallback hiérarchique

### Structure de la matrice

La matrice est générée en combinant :
1. **Base profiles** (42 entrées) : Catégorie × RenderMode × IntensityMode
2. **Subcategory profiles** (1008 entrées) : + Sous-catégories spécifiques
3. **Derivative profiles** (1806 entrées) : + Dérivés (Selfie, Portrait, etc.)
4. **Combined profiles** (43344 entrées) : Toutes les combinaisons possibles

### Poids contextuels (ContextualWeights)

Chaque entrée de la matrice contient 4 poids qui somment à 1.0 :
- `preservation` : Préservation de l'identité du sujet (0.0 - 1.0)
- `aesthetic` : Impact visuel et transformations créatives (0.0 - 1.0)
- `technical` : Qualité technique (netteté, exposition, etc.) (0.0 - 1.0)
- `theme` : Cohérence thématique (0.0 - 1.0)

## 🎨 Scoring Mode

### Modes disponibles

1. **Fidèle** (`faithful`) : 
   - Préserve l'identité du sujet (visage, produit)
   - Poids élevés sur `preservation`
   - Transformations minimales et contrôlées

2. **Créatif** (`creative`) :
   - Privilégie l'impact visuel et les transformations
   - Poids élevés sur `aesthetic`
   - Transformations audacieuses et artistiques

### Mapping dans le code

```typescript
// Frontend : 'aesthetic' (UI) → Backend : 'creative' (matrix)
scoringMode: scoringMode === 'aesthetic' ? 'creative' : 'faithful'
```

## 🔄 Reinforcement Learning Light

### Principe

Le système analyse les choix de l'utilisateur pour détecter des tendances et ajuste automatiquement le mode de rendu pour les itérations suivantes.

### Algorithme

1. **Tracking** : Chaque sélection d'image est enregistrée avec :
   - `iteration` : Numéro de l'itération
   - `variantIndex` : Index de la variante choisie
   - `scoringMode` : Mode de notation actif
   - `intensityMode` : Mode d'intensité actif

2. **Analyse** : Fonction `analyzeUserTendency()`
   - Compare les 2 derniers choix
   - Si 2 choix consécutifs en mode 'aesthetic' → Bascule vers 'creative'
   - Si 2 choix consécutifs en mode 'faithful' → Reste en 'faithful'

3. **Feedback** : Toast informatif à l'utilisateur
   - 🎨 "Mode créatif détecté - Variantes plus audacieuses à venir"
   - 🛡️ "Mode fidèle détecté - Préservation renforcée"

### Code principal

```typescript
// src/components/EnhancementFlow.tsx (lignes ~389-410)
const analyzeUserTendency = (): 'creative' | 'faithful' => {
  if (userChoices.length === 0) return scoringMode === 'aesthetic' ? 'creative' : 'faithful';
  
  const creativeCount = userChoices.filter(c => c.scoringMode === 'aesthetic').length;
  const faithfulCount = userChoices.filter(c => c.scoringMode === 'faithful').length;
  
  return creativeCount > faithfulCount ? 'creative' : 'faithful';
};
```

## 📁 Fichiers clés

### Frontend

- **`src/components/ScoringModeToggle.tsx`** : UI du toggle Fidèle/Créatif
  - Label : "Type de rendu et notation"
  - Boutons : "Fidèle" (🛡️) et "Créatif" (✨)
  - Explications contextuelles

- **`src/components/EnhancementModeDialog.tsx`** : Dialog de choix de mode
  - Intègre le `ScoringModeToggle`
  - Passe `scoringMode` à `onModeSelect`
  - 4 modes d'intensité : Auto, Intense, Équilibré, Subtil

- **`src/components/EnhancementFlow.tsx`** : Logique principale
  - État `scoringMode` (lignes 157-163)
  - État `userChoices` pour reinforcement (lignes 157-163)
  - `handleModeSelect` : Stocke le mode initial (lignes 346-371)
  - `analyzeUserTendency` : Analyse les tendances (lignes 373-384)
  - `generateEnhancements` : Applique le reinforcement (lignes 455-498)
  - Tracking des choix utilisateur (lignes 1264-1271)

### Backend

- **`supabase/functions/_shared/renderIntensityMatrix.ts`** : 
  - Génération de la matrice 2D
  - `getRenderIntensityWeights()` : Fonction de lookup avec fallback
  - `interpolateWeights()` : Interpolation si pas de match exact
  - `validateMatrixIntegrity()` : Validation automatique

- **`supabase/functions/_shared/contextualWeights.ts`** :
  - Définition des poids de base par catégorie et mode
  - Ajustements pour sous-catégories et dérivés

- **`supabase/functions/prepare-variant-strategies/index.ts`** :
  - Reçoit `scoringMode` du frontend
  - Mappe vers `renderMode` ('faithful' ou 'creative')
  - Récupère les poids via `getRenderIntensityWeights()`
  - Passe le `renderMode` au prompt Gemini

- **`supabase/functions/enhance-image/index.ts`** :
  - Reçoit `scoringMode` du frontend
  - Utilise les mêmes poids contextuels
  - Applique le rendu selon le mode

- **`supabase/functions/analyze-image/index.ts`** :
  - Analyse initiale de l'image
  - Utilise `getRenderIntensityWeights()` pour cohérence

## 🔗 Flux de données

### Phase 0 : Préparation (Première itération)

```
User → EnhancementModeDialog
  → Sélectionne mode (intense/balanced/subtle) + scoringMode (faithful/creative)
  → handleModeSelect(mode, scoringMode)
    → Stocke dans state
    → Appelle prepare-variant-strategies
      → Mappe scoringMode → renderMode
      → getRenderIntensityWeights({ category, subCategory, renderMode, intensityMode })
      → Génère 4 stratégies cohérentes
      → Passe renderMode au prompt Gemini
  → Affiche 4 variantes
```

### Phase N+1 : Itérations suivantes

```
User → Sélectionne une variante
  → Tracking : userChoices.push({ iteration, variantIndex, scoringMode, intensityMode })
  → analyzeUserTendency()
    → Si 2 derniers choix = 'aesthetic' → setScoringMode('aesthetic') + toast
    → Si 2 derniers choix = 'faithful' → setScoringMode('faithful') + toast
  → generateEnhancements()
    → Utilise scoringMode mis à jour
    → enhance-image
      → getRenderIntensityWeights({ renderMode: scoringMode, ... })
      → Génère 2 nouvelles variantes
```

## 📊 Analytics et Logs

### Événements trackés

1. **Mode initial sélectionné** :
```javascript
console.log('[Analytics] Mode initial:', {
  enhancementMode: 'intense',
  scoringMode: 'faithful',
  category: 'Selfie/Portrait',
  timestamp: '2025-...'
});
```

2. **Switch de mode (Reinforcement)** :
```javascript
console.log('[Analytics] Mode switch:', {
  from: 'faithful',
  to: 'creative',
  iteration: 2,
  reason: 'user_tendency',
  timestamp: '2025-...'
});
```

3. **Enhancement complet** :
```javascript
console.log('[Analytics] Enhancement completed:', {
  originalScore: 7.2,
  finalScore: 8.9,
  gain: 1.7,
  iterations: 3,
  finalScoringMode: 'creative',
  category: 'Product',
  timestamp: '2025-...'
});
```

### Validation de la matrice

Au chargement, la matrice est validée automatiquement :
```
[renderIntensityMatrix] 📊 Matrix loaded with 46200 entries
[renderIntensityMatrix] ❌ Matrix validation failed with 60 errors
[renderIntensityMatrix] ⚠️ Matrix has validation errors, but continuing with fallback interpolation
```

Les erreurs sont loggées mais n'empêchent pas le fonctionnement grâce au système de fallback.

## 🧪 Tests de validation

### Tests visuels recommandés

1. **Scénario Fidèle → Créatif** :
   - Uploader un Selfie/Portrait
   - Choisir **Fidèle** + **Équilibré**
   - Sélectionner la variante la plus transformée (2 fois)
   - Vérifier le toast "Mode créatif détecté"
   - Vérifier que les nouvelles variantes sont plus audacieuses

2. **Scénario Créatif → Fidèle** :
   - Uploader un Product
   - Choisir **Créatif** + **Intense**
   - Sélectionner la variante la plus fidèle (2 fois)
   - Vérifier le toast "Mode fidèle détecté"
   - Vérifier que les nouvelles variantes préservent mieux

3. **Cohérence visuelle** :
   - Nature + Fidèle → Couleurs naturelles, paysage reconnaissable
   - Nature + Créatif → Saturation élevée, atmosphère dramatique
   - Product + Fidèle → Produit identique, fond professionnel
   - Product + Créatif → Variations créatives, ambiances artistiques

### Logs de validation

```bash
# Cohérence scoringMode → renderMode
[Validation] scoringMode: faithful → renderMode: faithful
[Validation] scoringMode: creative → renderMode: creative

# Poids contextuels alignés
[ContextWeights] { 
  preservation: 0.45, 
  aesthetic: 0.35, 
  technical: 0.15, 
  theme: 0.05 
}

# Reinforcement Learning
[UserChoices] [
  { iteration: 0, variantIndex: 2, scoringMode: 'aesthetic', intensityMode: 'balanced' },
  { iteration: 1, variantIndex: 1, scoringMode: 'aesthetic', intensityMode: 'balanced' }
]
[Reinforcement] 🎨 Switching to CREATIVE mode based on user preference
```

## 🔧 Configuration et paramètres

### Modes d'intensité

```typescript
type IntensityMode = 'subtle' | 'balanced' | 'intense';
```

### Modes de rendu

```typescript
type RenderMode = 'faithful' | 'creative';
```

### Catégories supportées

- Selfie/Portrait
- Nature
- Product
- Food
- Architecture
- Abstract
- Animals/Pets

### Sous-catégories (exemples)

- Selfie/Portrait : Professional, Casual, Artistic, etc.
- Nature : Landscape, Close-up, Wildlife, etc.
- Product : Commercial, Editorial, Social Media, etc.

## Phase 2 : Contrat API Unifié (v13.7)

### Strategy[] unique

Le backend retourne un array `strategies: Strategy[]` normalisé. Plus aucun fallback frontend :

```typescript
interface Strategy {
  strategyIndex: number;
  name: string;
  description: string;
  coherentPrompt: string;
  technical_focus: string[];
  strength_multiplier?: number;
  parameters?: Record<string, any>;
}
```

- `analyze-image` retourne `{ strategies, final_score, ... }`
- `enhance-image` consomme `strategies` directement via SSE streaming
- Les anciens champs `advice_combinations`, `suggested_mode` sont dépréciés

## Phase 3 : Décomposition Frontend (v13.7)

### Hooks extraits de EnhancementFlow.tsx

| Hook | Lignes | Responsabilité |
|------|--------|---------------|
| `useEnhancementScoring` | 61 | 11 useState scoring + scoreHistory |
| `useEnhancementIteration` | 49 | 10 useState iteration + detectPlateau + getMaxIterations |
| `useEnhancementUI` | 31 | 10 useState UI (dialogs, tabs, messages) |
| `useStatePersistence` | 85 | Debounced save + mount restore (localStorage, 30min TTL) |
| `useImageAnalysis` | 607 | Analyse image (retries, compression, upload, history) |

### Sub-components

| Component | Source |
|-----------|--------|
| `TabErrorBoundary` | React class error boundary, wraps all 3 tabs |

EnhancementFlow.tsx : 3,772 → 3,313 lignes (-12%).

## Phase 4 : Tests, CI/CD & Monitoring (v13.7)

### Tests

| Suite | Framework | Tests |
|-------|-----------|-------|
| Backend | Deno test | 52 tests (universalMatrix, gemini validation, sanitizer) |
| Frontend | Vitest | 31 tests (5 hook test files) |

### Monitoring

- **Sentry backend** : `_shared/sentryHelper.ts` → intégré dans `analyze-image` + `enhance-image`
- **Sentry frontend** : `src/lib/sentry.ts` → init dans `main.tsx`
- **Health endpoint** : `functions/health/index.ts` (Gemini + Replicate + Supabase ping, `verify_jwt=false`)

### CI/CD

- `.github/workflows/ci.yml` : tsc + vitest + deno test → gated deploy
- `.github/workflows/deploy-supabase.yml` : manual-only fallback

## SSE Event Types (enhance-image)

Voir `docs/guides/SSE_EVENTS.md` pour la documentation complète des 9 types d'événements SSE.

## 📝 Checklist de maintenance

- [ ] Valider la matrice après chaque modification (`validateMatrixIntegrity()`)
- [ ] Vérifier les logs de validation au démarrage de l'edge function
- [ ] Exécuter `npm run test` (31 tests) + `deno test _shared/` (52 tests)
- [ ] Monitorer Sentry pour les erreurs en production
- [ ] Vérifier `/health` endpoint pour disponibilité APIs

---

**Dernière mise à jour** : Phase 5 complétée — Architecture v13.7 (production-ready)

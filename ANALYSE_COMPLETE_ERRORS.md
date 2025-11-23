# ANALYSE COMPLÈTE 360° - Résolution de toutes les erreurs

## 🎯 Vue d'ensemble du système

Le système de matrice d'amélioration est composé de:

1. **weightGenerator.ts**: Génère ~512 profils de poids contextuels en combinant:
   - 7 catégories × 2 render modes × 3 intensités = 42 profils de base
   - 33 modulations de sous-catégories
   - 45 modulations de dérivés
   - Combinaisons: base + subcategory + derivative

2. **renderIntensityMatrix.ts**: Système de lookup 2D avec fallback hiérarchique
   - Charge la matrice générée au démarrage
   - Valide l'intégrité (détecte les poids négatifs)
   - Fournit des fonctions de lookup avec interpolation

3. **prepare-variant-strategies**: Edge function qui génère 4 stratégies d'amélioration
   - Authentifie l'utilisateur
   - Récupère les données d'historique
   - Appelle Gemini pour générer les stratégies
   - Valide la divergence des aspects

4. **predictiveScoring.ts**: Prédit les gains de score avant génération
   - Construit des prompts détaillés pour Gemini
   - Analyse la stratégie incluant weightDistribution

5. **googleAIClient.ts**: Client pour appeler Replicate Nano Banana
   - Crée une prédiction d'image
   - Attend la complétion
   - Retourne l'URL de l'image générée

---

## ❌ ERREUR 1: 60+ poids négatifs dans la matrice

### 🔍 Cause racine identifiée

**Fichier**: `supabase/functions/_shared/weightGenerator.ts`
**Fonction**: `applyModulations()` (lignes 257-290)

**Problème**:
Les modulations sont additives, et certaines combinaisons créent des valeurs **négatives AVANT normalisation**:

```typescript
// Exemple concret:
Base: Nature creative intense
{
  preservation: 0.05,  // Très bas!
  aesthetic: 0.65,
  technical: 0.25,
  theme: 0.05
}

+ Derivative: "Fine Art"
{
  aesthetic: +0.15,
  preservation: -0.08  // Modulation négative
}

= Résultat AVANT normalisation:
{
  preservation: 0.05 + (-0.08) = -0.03  ❌ NÉGATIF!
  aesthetic: 0.65 + 0.15 = 0.80,
  technical: 0.25,
  theme: 0.05
}

Normalisation: sum = -0.03 + 0.80 + 0.25 + 0.05 = 1.07
preservation: -0.03 / 1.07 = -0.028  ❌ TOUJOURS NÉGATIF!
```

**60+ combinaisons affectées**:
- Nature (preservation: 0.05-0.28) + Fine Art (-0.08) = négatif
- Nature (preservation: 0.12) + Wallpaper (-0.06) + Social Media (-0.04) = négatif
- Product subtle creative (0.38) + Instagram (-0.05) + LinkedIn (+0.15, -0.10 aesthetic shift) = conflits

### ✅ Solution

**Stratégie**: Clamper à 0 **AVANT** normalisation dans `applyModulations()`

```typescript
function applyModulations(baseWeights, subCategory?, derivative?) {
  const modulated = { ...baseWeights };

  // Apply modulations (existing code)
  if (subCategory && SUBCATEGORY_MODULATIONS[subCategory]) { ... }
  if (derivative && DERIVATIVE_MODULATIONS[derivative]) { ... }

  // ✅ NOUVEAU: Clamp négatives à 0 AVANT normalisation
  modulated.preservation = Math.max(0, modulated.preservation);
  modulated.aesthetic = Math.max(0, modulated.aesthetic);
  modulated.technical = Math.max(0, modulated.technical);
  modulated.theme = Math.max(0, modulated.theme);

  // Normalize (existing code)
  const sum = modulated.preservation + modulated.aesthetic + modulated.technical + modulated.theme;

  // ✅ Protection: Si sum = 0, retourner poids par défaut
  if (sum === 0) {
    return { preservation: 0.30, aesthetic: 0.35, technical: 0.25, theme: 0.10 };
  }

  return {
    preservation: modulated.preservation / sum,
    aesthetic: modulated.aesthetic / sum,
    technical: modulated.technical / sum,
    theme: modulated.theme / sum
  };
}
```

---

## ❌ ERREUR 2: 401 Unauthorized de prepare-variant-strategies

### 🔍 Cause racine identifiée

**Fichier**: `supabase/functions/enhance-image/index.ts` (ligne 412)
**Problème**: Appel interne sans transmission du token d'authentification

```typescript
// Code actuel (ligne 412):
const prepareResponse = await supabase.functions.invoke('prepare-variant-strategies', {
  body: {
    historyId,
    category: storedCategory,
    subCategory: storedSubCategory,
    derivatives,
    enhancementMode,
    scoringMode,
    language
  }
  // ❌ MANQUE: headers avec authorization token!
});
```

**Conséquence**:
- `prepare-variant-strategies` reçoit la requête sans header `authorization`
- Ligne 93: `const token = authHeader?.replace('Bearer ', '');` → token = undefined
- Ligne 94: `await supabase.auth.getUser(token)` → userError
- Ligne 96-100: Retourne 401 Unauthorized

### ✅ Solution

**Option A** (Recommandée): Transmettre le token via headers

```typescript
// Dans enhance-image/index.ts:
const authHeader = req.headers.get('authorization');

const prepareResponse = await supabase.functions.invoke('prepare-variant-strategies', {
  headers: {
    Authorization: authHeader || '',
  },
  body: { ... }
});
```

**Option B** (Alternative): Utiliser service role pour appels internes

```typescript
// Dans prepare-variant-strategies/index.ts:
// Détecter si c'est un appel interne (depuis enhance-image)
const isInternalCall = req.headers.get('x-internal-call') === 'true';

if (isInternalCall) {
  // Skip user auth validation for internal calls
  console.log('[prepare-variant-strategies] Internal call detected, skipping user auth');
} else {
  // Validate user auth (code existant)
  const token = authHeader?.replace('Bearer ', '');
  const { data: { user }, error: userError } = await supabase.auth.getUser(token);
  if (userError || !user) {
    return new Response(..., { status: 401 });
  }
}
```

**Décision**: Utiliser Option A (plus simple et plus sécurisé)

---

## ❌ ERREUR 3: Cannot read properties of undefined (reading 'preservation')

### 🔍 Cause racine identifiée

**Fichier**: `supabase/functions/_shared/predictiveScoring.ts` (ligne 115)
**Problème**: Accès à `context.strategy.weightDistribution.preservation` sans vérifier l'existence

```typescript
// Ligne 115:
- Preservation: ${(context.strategy.weightDistribution.preservation * 100).toFixed(0)}%

// Si context.strategy.weightDistribution === undefined
// → TypeError: Cannot read properties of undefined (reading 'preservation')
```

**Pourquoi weightDistribution est undefined?**
1. Les stratégies peuvent être générées dans l'ancien format (sans weightDistribution)
2. Une stratégie fallback peut ne pas inclure weightDistribution
3. La structure des données a évolué mais certains code paths utilisent l'ancien format

### ✅ Solution

**Stratégie**: Ajouter validation défensive + fallback

```typescript
function buildPredictionUserPrompt(context: PredictionContext): string {
  const aspectsList = context.strategy.combinedAspects
    ?.filter((a: any) => a.priority === 1)
    .map((a: any) => `- ${a.label || a.aspect} (intensity: ${(a.intensity * 100).toFixed(0)}%)`)
    .join('\n') || 'No aspects defined';

  // ✅ NOUVEAU: Calculer weightDistribution avec fallback
  const weightDist = context.strategy.weightDistribution || {
    preservation: 0.30,
    aesthetic: 0.35,
    technical: 0.25,
    theme: 0.10
  };

  // ✅ NOUVEAU: Ajouter warning si fallback utilisé
  if (!context.strategy.weightDistribution) {
    console.warn('[predictiveScoring] Strategy missing weightDistribution, using defaults');
  }

  return `CONTEXTE IMAGE:
- Catégorie: ${context.category} / ${context.subCategory}
- Score actuel: ${context.currentScore.toFixed(2)} / 10
- Mode: ${context.renderMode.toUpperCase()} + ${context.intensityMode.toUpperCase()}
- Itération: ${context.iterationCount}

STRATÉGIE À ÉVALUER:
Nom: ${context.strategy.name || 'Unnamed Strategy'}
Approche: ${context.strategy.approach || 'No approach defined'}

Aspects principaux (Priority 1):
${aspectsList}

Distribution des poids:
- Preservation: ${(weightDist.preservation * 100).toFixed(0)}%
- Aesthetic: ${(weightDist.aesthetic * 100).toFixed(0)}%
- Technical: ${(weightDist.technical * 100).toFixed(0)}%
- Theme: ${(weightDist.theme * 100).toFixed(0)}%

Intensité globale: ${context.strategy.globalIntensityLevel}/100

QUESTION: Quel gain de score cette stratégie produira-t-elle ? (JSON uniquement)`;
}
```

---

## ❌ ERREUR 4: "No image content found in response"

### 🔍 Cause racine identifiée

**Fichier**: `supabase/functions/_shared/googleAIClient.ts` (lignes 134-178)
**Problème**: Mauvais endpoint ou paramètres manquants pour Replicate Nano Banana

**Analyse des tentatives précédentes**:
1. ✅ Correction hash version → model name: OK
2. ✅ Suppression paramètres non supportés: OK
3. ❓ Endpoint: Utilise `/v1/predictions` au lieu de `/v1/models/{owner}/{name}/predictions`
4. ❓ Paramètre output_format manquant

**Hypothèses par probabilité**:

**60% - Mauvais endpoint API**
```typescript
// Actuel (INCORRECT):
const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
  method: "POST",
  body: JSON.stringify({
    model: "google/nano-banana",  // ❌ modèles officiels = endpoint différent
    input: input
  })
});

// Correct (SELON DOCS REPLICATE):
const createResponse = await fetch("https://api.replicate.com/v1/models/google/nano-banana/predictions", {
  method: "POST",
  body: JSON.stringify({
    input: input  // ✅ Pas de field "model" nécessaire
  })
});
```

**30% - Paramètre output_format manquant**
```typescript
const input: any = {
  prompt: prompt,
  output_format: "png",  // ✅ AJOUTER: Format explicite
};
```

**10% - MIME type data URL incorrect**
Si imageBase64 est fourni, vérifier le format:
```typescript
if (imageBase64) {
  // Vérifier si c'est déjà une data URL
  if (imageBase64.startsWith('data:')) {
    input.image = imageBase64;
  } else {
    // Ajouter le prefix data URL
    input.image = `data:image/png;base64,${imageBase64}`;
  }
}
```

### ✅ Solution

**Stratégie**: Appliquer les 3 corrections (endpoint + output_format + data URL)

```typescript
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string
): Promise<string> {
  const REPLICATE_API_KEY = Deno.env.get("REPLICATE_API_KEY");

  if (!REPLICATE_API_KEY) {
    throw new Error("REPLICATE_API_KEY is required for image generation");
  }

  console.log("[googleAIClient] Using Nano Banana (Official Model) on Replicate");

  const input: any = {
    prompt: prompt,
    output_format: "png",  // ✅ FIX 1: Ajouter format explicite
  };

  if (imageBase64) {
    // ✅ FIX 2: Vérifier format data URL
    if (imageBase64.startsWith('data:')) {
      input.image = imageBase64;
    } else {
      input.image = `data:image/png;base64,${imageBase64}`;
    }
  }

  // ✅ FIX 3: Utiliser l'endpoint correct pour modèles officiels
  const createResponse = await fetch(
    "https://api.replicate.com/v1/models/google/nano-banana/predictions",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${REPLICATE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: input  // Pas de field "model" - déjà dans l'URL
      })
    }
  );

  // ... reste du code (polling, etc.)
}
```

---

## 📊 Plan d'implémentation

### Phase 1: Corrections des erreurs critiques
1. ✅ **weightGenerator.ts**: Clamp avant normalisation
2. ✅ **enhance-image/index.ts**: Transmettre auth header
3. ✅ **predictiveScoring.ts**: Validation défensive weightDistribution
4. ✅ **googleAIClient.ts**: Endpoint + output_format + data URL

### Phase 2: Validation
1. Vérifier que la matrice se charge sans erreurs
2. Tester l'appel prepare-variant-strategies
3. Tester predictiveScoring
4. Tester la génération d'image

### Phase 3: Commit
- Message: "Fix: Resolve all critical errors (matrix negatives, 401 auth, undefined preservation, image generation)"
- Description détaillée des 4 corrections

---

## ✅ Validation des corrections

**Critères de succès**:
1. ❌ → ✅ Matrix validation: 0 errors (actuellement 60+)
2. ❌ → ✅ prepare-variant-strategies: 200 OK (actuellement 401)
3. ❌ → ✅ predictiveScoring: Pas d'erreur undefined (actuellement crash)
4. ❌ → ✅ Image generation: URL retournée (actuellement "No image content found")

**Tests de non-régression**:
- Vérifier que la matrice a toujours ~512 entrées
- Vérifier que les stratégies sont toujours générées avec 4 variants
- Vérifier que le scoring prédictif fonctionne
- Vérifier que les images sont générées

---

## 🔍 Interdépendances identifiées

```
weightGenerator.ts (génère matrice)
    ↓
renderIntensityMatrix.ts (charge + valide matrice)
    ↓
prepare-variant-strategies (utilise poids contextuels)
    ↓
enhance-image (appelle prepare-variant-strategies)
    ↓
predictiveScoring (analyse strategies)
    ↓
googleAIClient (génère images)
```

**Risques**:
- ✅ Aucun conflit détecté entre les corrections
- ✅ Les corrections sont indépendantes (pas de dépendances circulaires)
- ✅ Chaque correction cible un problème spécifique sans effet de bord

**Conclusion**: Implémentation safe, corrections atomiques et testables individuellement.

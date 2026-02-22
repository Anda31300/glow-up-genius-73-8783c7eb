# 🔍 ÉTAT ACTUEL - LLAMA VS GEMINI

Date : 2 Décembre 2025
Analyse : Qui utilise quoi dans le système

---

## 📊 ÉTAT ACTUEL DU SYSTÈME

### ✅ CE QUI UTILISE **GEMINI 2.0 FLASH**

#### 1. **prepare-variant-strategies** (Génération de stratégies)
**Fichier** : `supabase/functions/prepare-variant-strategies/index.ts`
- **Ligne 8** : `import { callGeminiText } from "../_shared/aiClient.ts"`
- **Ligne 810** : `aiResponseText = await callGeminiText(finalSystemPrompt, userPrompt, { temperature: 0.7 })`
- **Modèle** : `gemini-2.0-flash-exp` (ligne 9 de aiClient.ts)
- **Utilisation** : Génère 4 stratégies d'amélioration avec paramètres structurés

✅ **BON** - Déjà migré vers Gemini

---

### ❌ CE QUI UTILISE ENCORE **LLAMA 3.2 VISION (Replicate)**

#### 1. **analyze-image** (Analyse initiale de l'image)
**Fichier** : `supabase/functions/analyze-image/index.ts`
- **Lignes 483-599** : Appel Replicate avec `lucataco/ollama-llama3.2-vision-11b`
- **Timeout** : 90s (cold start 40-60s)
- **Utilisation** :
  - Analyse l'image uploadée
  - Génère les 4 scores initiaux (theme, technical, aesthetic, preservation)
  - Extrait advice_combinations
- **Problème** : Cold start fréquent (première requête du jour)

❌ **À MIGRER** vers Gemini 2.0 Flash

#### 2. **enhance-image/analyzeVariantImage** (Scoring des variantes)
**Fichier** : `supabase/functions/enhance-image/index.ts`
- **Lignes 16-202** : Fonction `analyzeVariantImage()`
- **Ligne 90** : `version: 'd4e81fc1472556464f1ee5cea4de177b2fe95a6eaadb5f63335df1ba654597af'` (Llama 3.2)
- **Timeout** : 60s
- **Utilisation** :
  - Score chaque variante générée (4 variantes par cycle)
  - Retourne 4 scores + final_score
  - Fallback : `originalScore + 0.5` si timeout
- **Problème** : Cold start + 4 appels séquentiels = 120-240s total

❌ **À MIGRER** vers Gemini 2.0 Flash (Plan A)

---

## 🎯 RÉCAPITULATIF

| Composant | Modèle Actuel | Status | Cold Start | Latence |
|-----------|---------------|--------|------------|---------|
| **prepare-variant-strategies** | Gemini 2.0 Flash | ✅ Migré | N/A | <2s |
| **analyze-image** | Llama 3.2 Vision | ❌ À migrer | 40-60s | 60-90s |
| **enhance-image (scoring)** | Llama 3.2 Vision | ❌ À migrer | 40-60s | 60s × 4 = 240s |
| **enhance-image (generation)** | Nano Banana (Gemini) | ✅ OK | N/A | 20-30s |

---

## 🔄 FLUX ACTUEL DÉTAILLÉ

```
1. USER UPLOADS IMAGE
        ↓
2. POST /analyze-image
        ↓
   ┌────────────────────────────────────┐
   │ Llama 3.2 Vision (Replicate)      │  ❌ COLD START 40-60s
   │ ────────────────────────────────  │
   │ • Analyse image                   │
   │ • Génère 4 scores                 │
   │ • Extrait advice_combinations     │
   └───────────┬────────────────────────┘
               ↓
3. Cache dans image_analysis_cache
        ↓
4. Frontend affiche scores + advice
        ↓
5. USER selects mode + clicks Generate
        ↓
6. POST /enhance-image (SSE)
        ↓
   ┌────────────────────────────────────┐
   │ For each variant (0-3):           │
   │ ┌──────────────────────────────┐  │
   │ │ Nano Banana génère image     │  │ ✅ OK (20-30s)
   │ └───────────┬──────────────────┘  │
   │             ↓                      │
   │ ┌──────────────────────────────┐  │
   │ │ Llama 3.2 Vision score       │  │ ❌ COLD START 40-60s
   │ │ analyzeVariantImage()        │  │    × 4 = 160-240s
   │ └──────────────────────────────┘  │
   └────────────────────────────────────┘
        ↓
7. Frontend affiche variantes avec scores
```

**Temps total** : 60-90s (analyse) + 160-300s (scoring 4 variantes) = **220-390s** (3-6 minutes)

---

## 🚀 FLUX CIBLE (100% Gemini)

```
1. USER UPLOADS IMAGE
        ↓
2. POST /analyze-image
        ↓
   ┌────────────────────────────────────┐
   │ Gemini 2.0 Flash Vision           │  ✅ PAS DE COLD START
   │ ────────────────────────────────  │     Latence <2s
   │ • Analyse image                   │
   │ • Génère 4 scores                 │
   │ • Extrait advice_combinations     │
   └───────────┬────────────────────────┘
               ↓
3. Cache dans image_analysis_cache
        ↓
4. Frontend affiche scores + advice
        ↓
5. USER selects mode + clicks Generate
        ↓
6. POST /enhance-image (SSE)
        ↓
   ┌────────────────────────────────────┐
   │ For each variant (0-3):           │
   │ ┌──────────────────────────────┐  │
   │ │ Nano Banana génère image     │  │ ✅ OK (20-30s)
   │ └───────────┬──────────────────┘  │
   │             ↓                      │
   │ ┌──────────────────────────────┐  │
   │ │ Gemini Flash Vision score    │  │ ✅ PAS DE COLD START
   │ │ scoreImageWithGemini()       │  │    <2s × 4 = 8s
   │ └──────────────────────────────┘  │
   └────────────────────────────────────┘
        ↓
7. Frontend affiche variantes avec scores
```

**Temps total** : <2s (analyse) + 120-130s (génération + scoring) = **~130s** (2 minutes)

**Gain** : **-60% de temps** (390s → 130s)

---

## 🔧 AMÉLIORATIONS DÉJÀ FAITES AVEC LLAMA (À PORTER SUR GEMINI)

### 1. **Fallback Intelligent**
**Fichier** : `enhance-image/index.ts` (lignes 24-30)

```typescript
const calculateFallbackScore = (original?: number): number => {
  if (original && typeof original === 'number') {
    return Math.min(original + 0.5, 9.8);
  }
  return 7.0;
};
```

✅ **À garder** avec Gemini (même si fallback moins nécessaire)

---

### 2. **Flag isEstimated**
**Fichier** : `enhance-image/index.ts` (ligne 179, 198)

```typescript
return {
  ...scores,
  isEstimated: false  // Real AI score
};

// Ou en cas d'erreur:
return {
  ...scores,
  isEstimated: true,  // Fallback score
  fallback_reason: error.message
};
```

✅ **À conserver** (permet frontend de différencier scores AI vs estimés)

---

### 3. **Extended Timeout avec Logging**
**Fichier** : `enhance-image/index.ts` (lignes 109-129)

```typescript
const maxAttempts = 60;  // 60 secondes

if (attempts % 10 === 0) {
  console.log(`[analyzeVariantImage] Polling attempt ${attempts}/${maxAttempts}`);
  if (prediction.status === 'starting' && attempts > 20) {
    console.log(`[analyzeVariantImage] ⏳ Cold start detected - model loading...`);
  }
}
```

❌ **INUTILE** avec Gemini (pas de polling, réponse immédiate)

---

### 4. **Cache avec Discriminants**
**Fichier** : `analyze-image/index.ts` (lignes 692-734)

```typescript
const { data: cachedAnalysis } = await supabase
  .from('image_analysis_cache')
  .select('*')
  .eq('image_hash', imageHash)
  .eq('category', category)
  .eq('sub_category', subCategory);
```

✅ **À conserver** (cache fonctionne indépendamment du modèle)

---

### 5. **Normalisation des Scores (Clamp + Round)**
**Fichier** : `analyze-image/index.ts` (lignes 112-148)

```typescript
const clamp = (val: any): number => {
  const num = parseFloat(val);
  if (!Number.isFinite(num)) return 5.0;
  const clamped = Math.max(0, Math.min(10, num));
  return Math.round(clamped * 2) / 2;  // Round to 0.5 increments
};
```

✅ **À CONSERVER** avec Gemini (même logique de normalisation)

---

### 6. **Poids Contextuels (Weighted Average)**
**Fichier** : `analyze-image/index.ts` (lignes 134-148)

```typescript
const finalScore = Math.round(
  (theme * weights.theme +
   technical * weights.technical +
   aesthetic * weights.aesthetic +
   preservation * weights.preservation) * 100
) / 100;
```

✅ **CRITIQUE - À CONSERVER** avec Gemini (cœur du système intelligent)

---

### 7. **JSON Extraction Robuste**
**Fichier** : `analyze-image/index.ts` (lignes 600-700)

```typescript
function extractJSON(text: string): any {
  // Try multiple patterns to find JSON
  const patterns = [
    /```json\s*([\s\S]*?)\s*```/,
    /```\s*([\s\S]*?)\s*```/,
    /\{[\s\S]*\}/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        return JSON.parse(match[1] || match[0]);
      } catch (e) {
        continue;
      }
    }
  }

  throw new Error('No valid JSON found');
}
```

✅ **À CONSERVER** avec Gemini (Gemini peut aussi wrapper JSON dans markdown)

---

### 8. **Logging Complet pour Debug**
Présent partout dans `analyze-image` et `enhance-image`

```typescript
console.log('[analyzeVariantImage] Using mode=${mode} for img2img');
console.log('[analyzeVariantImage] ✅ Scores obtained:', scores.final_score.toFixed(1));
```

✅ **À CONSERVER** avec Gemini (même approche de logging)

---

## 📝 PLAN DE MIGRATION VERS 100% GEMINI

### Étape 1 : Créer fonction universelle `scoreImageWithGemini`
**Fichier** : `supabase/functions/_shared/aiClient.ts`

Fonction déjà fournie dans `SCORING_IMPROVEMENT_PLANS.md` (Plan A)

### Étape 2 : Remplacer dans `enhance-image/index.ts`
- Supprimer fonction `analyzeVariantImage` (lignes 16-202)
- Remplacer par appel à `scoreImageWithGemini`

### Étape 3 : Remplacer dans `analyze-image/index.ts`
- Supprimer appel Replicate (lignes 483-599)
- Remplacer par appel à `callGemini15ProVision` (déjà disponible)
- Conserver toute la logique de normalisation, cache, poids contextuels

### Étape 4 : Tester
- Vérifier scores cohérents (Gemini vs Llama)
- Vérifier isEstimated flag fonctionne
- Vérifier cache fonctionne
- Vérifier frontend affiche correctement

---

## ⚠️ POINTS D'ATTENTION

### 1. **Calibration des Scores**
Gemini peut donner des scores **légèrement différents** de Llama. Nécessite :
- Tester sur 10-20 images de référence
- Comparer scores Gemini vs Llama
- Ajuster prompts si écart > 1.0 point

### 2. **Prompt Engineering**
Gemini répond mieux à des prompts structurés différemment de Llama :
- ✅ Gemini : "Return ONLY JSON with these exact fields"
- ❌ Llama : Nécessitait markdown wrappers

### 3. **Coût**
- **Llama (Replicate)** : $0.0005 par seconde (cold start = $0.03 par image)
- **Gemini Flash** : Gratuit jusqu'à quota Google (puis $0.0001 par 1K tokens)

**Impact** : Économie ~95% sur coûts scoring

---

## ✅ CHECKLIST DE MIGRATION

- [ ] Créer `scoreImageWithGemini()` dans aiClient.ts
- [ ] Migrer `enhance-image/analyzeVariantImage()`
- [ ] Migrer `analyze-image` scoring
- [ ] Porter toutes les améliorations Llama (fallback, isEstimated, etc.)
- [ ] Tester sur 10 images variées
- [ ] Comparer scores Gemini vs Llama
- [ ] Vérifier frontend affiche correctement
- [ ] Mesurer gain de performance (temps d'exécution)
- [ ] Documenter changements

---

## 🎯 ÉTAT APRÈS MIGRATION

| Composant | Modèle | Latence | Cold Start | Coût |
|-----------|--------|---------|------------|------|
| prepare-variant-strategies | Gemini 2.0 Flash | <2s | N/A | Gratuit |
| analyze-image | Gemini 2.0 Flash | <2s | N/A | Gratuit |
| enhance-image (scoring) | Gemini 2.0 Flash | <2s × 4 | N/A | Gratuit |
| enhance-image (generation) | Nano Banana | 20-30s | N/A | Payant |

**Système 100% cohérent, rapide, et économique** ✅

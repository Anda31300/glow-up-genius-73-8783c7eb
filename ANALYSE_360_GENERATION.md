# 🔍 ANALYSE À 360° - Problème Génération d'Images

## 📊 Vue d'Ensemble du Flux

### Architecture Actuelle
```
[Frontend Lovable]
  └─> POST /enhance-image
      └─> generateSingleImageWithPrompt()
          └─> callGeminiImageGeneration()
              └─> POST https://api.replicate.com/v1/predictions
                  └─> Polling status (60 tentatives × 0.5s = 30s max)
                      └─> Download image → Convert to base64
                          └─> Return data:image/png;base64,...
```

---

## 🎯 POINTS CRITIQUES IDENTIFIÉS

### 1. **Format de l'Image d'Entrée** ⚠️ CRITIQUE

**Fichier:** `enhance-image/index.ts:484-486`

```typescript
const imageDataUrl = imageBase64.startsWith('data:')
  ? imageBase64
  : `data:image/jpeg;base64,${imageBase64}`;
```

**Analyse:**
- ✅ Conversion en Data URL si nécessaire
- ⚠️ **PROBLÈME POTENTIEL:** Assume toujours JPEG (`image/jpeg`)
- ⚠️ Si l'image source est PNG/WebP, le MIME type sera incorrect
- ⚠️ Replicate pourrait rejeter ou mal interpréter l'image

**Impact:**
- Replicate attend le bon MIME type
- Une image PNG avec MIME `image/jpeg` pourrait causer des erreurs silencieuses

---

### 2. **Paramètres Manquants dans l'Appel API** ⚠️ BLOQUANT POSSIBLE

**Fichier:** `googleAIClient.ts:149-157`

```typescript
const input: any = {
  prompt: prompt,
};

if (imageBase64) {
  input.image = imageBase64;
}
```

**Analyse du Schema Nano Banana Pro:**

D'après la recherche, `google/nano-banana-pro` est un modèle **image editing** qui REQUIERT potentiellement des paramètres supplémentaires :

**Paramètres possibles manquants:**
- `output_format` : (png, jpg, webp)
- `aspect_ratio` : Peut être requis pour certains cas
- `guidance_scale` : Contrôle de la fidélité au prompt (supprimé à tort ?)
- `negative_prompt` : Pour éviter certains artifacts

**Impact:**
- Si l'API attend `output_format` et qu'il n'est pas fourni → Erreur 422 ou timeout
- Sans `guidance_scale`, le modèle pourrait ignorer le prompt

---

### 3. **Gestion d'Erreur Silencieuse** ⚠️ CRITIQUE

**Fichier:** `googleAIClient.ts:173-184`

```typescript
if (!createResponse.ok) {
  const errorText = await createResponse.text();
  console.error(`[googleAIClient] Replicate API error (${createResponse.status}):`, errorText);

  if (createResponse.status === 429) {
    throw new Error("Rate limit exceeded...");
  }
  if (createResponse.status === 402) {
    throw new Error("Replicate API payment required...");
  }
  throw new Error(`Replicate API error: ${createResponse.status} - ${errorText}`);
}
```

**Problèmes potentiels:**
- ✅ Gère 429 (rate limit)
- ✅ Gère 402 (payment)
- ⚠️ **NE GÈRE PAS 422** (Validation Error) - très commun avec mauvais input schema
- ⚠️ **NE GÈRE PAS 400** (Bad Request)
- ⚠️ Les erreurs sont loggées mais peuvent être perdues dans Lovable Cloud

**Impact:**
- Si Replicate renvoie 422 (input invalide), l'erreur est générique
- Le polling continue même si la prédiction est en erreur dès le départ

---

### 4. **Polling Status - Conditions de Sortie** ⚠️ POTENTIEL

**Fichier:** `googleAIClient.ts:194-216`

```typescript
while (result.status !== "succeeded" && result.status !== "failed" && attempts < maxAttempts) {
  // Poll...
}

if (result.status === "failed") {
  console.error("[googleAIClient] Generation failed:", result.error);
  throw new Error(`Image generation failed: ${result.error || "Unknown error"}`);
}

if (result.status !== "succeeded") {
  throw new Error("Image generation timeout (exceeded 30 seconds)");
}
```

**Analyse:**
- ✅ Timeout à 30 secondes (raisonnable)
- ⚠️ **PROBLÈME:** Si status reste "processing" ou "starting", timeout après 30s
- ⚠️ Nano Banana Pro peut prendre **plus de 30s** pour des images complexes
- ⚠️ Status "canceled" n'est PAS géré → boucle infinie potentielle

**Impact:**
- Les générations complexes timeout prématurément
- L'utilisateur voit "ça tourne en boucle" alors que c'est juste lent

---

### 5. **Conversion Base64 de l'Image de Sortie** ⚠️ POTENTIEL

**Fichier:** `googleAIClient.ts:238-248`

```typescript
const imageBuffer = await imageResponse.arrayBuffer();
const base64Image = btoa(String.fromCharCode(...new Uint8Array(imageBuffer)));

return `data:image/png;base64,${base64Image}`;
```

**Problèmes potentiels:**
- ⚠️ **Performance:** Pour images > 2MB, `String.fromCharCode` peut crasher
- ⚠️ Assume toujours PNG en sortie (`data:image/png`)
- ⚠️ Replicate peut renvoyer JPG ou WebP selon le modèle

**Impact:**
- Images volumineuses (> 2-3 MB) : Out of memory ou timeout
- MIME type incorrect dans la data URL de retour

---

## 🔬 DIAGNOSTIC PROBABLE

### Scénario le Plus Probable

**Hypothèse 1: Schema Input Invalide (70% de probabilité)**

```
1. Frontend envoie image + prompt à enhance-image
2. enhance-image appelle callGeminiImageGeneration(prompt, imageDataUrl)
3. Replicate POST avec { model: "google/nano-banana-pro", input: { prompt, image } }
4. ❌ Replicate rejette car schema invalide (manque output_format ou autre param)
5. Retour 422 Unprocessable Entity
6. Code throw une erreur générique
7. enhance-image attrape l'erreur, retries avec même input
8. Boucle infinie car même input = même erreur
```

**Hypothèse 2: Timeout Prématuré (20% de probabilité)**

```
1. Prédiction créée avec succès
2. Status = "processing" pendant 30+ secondes (modèle lent)
3. Polling timeout après 30s (maxAttempts = 60)
4. Erreur "Image generation timeout"
5. Retry avec nouveau prompt
6. Même scénario → boucle
```

**Hypothèse 3: MIME Type Incorrect (10% de probabilité)**

```
1. Image source est PNG
2. Code la convertit en `data:image/jpeg;base64,...`
3. Replicate détecte l'incohérence
4. Rejette silencieusement ou génère une image corrompue
5. Pas d'imageUrl dans result.output
6. Erreur "No image URL in Replicate response"
```

---

## 🧪 TESTS DE DIAGNOSTIC RECOMMANDÉS

### Test 1: Vérifier le Schema Exact de Nano Banana Pro

**Action:**
```bash
curl -X POST https://api.replicate.com/v1/predictions \
  -H "Authorization: Bearer $REPLICATE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "google/nano-banana-pro",
    "input": {
      "prompt": "test"
    }
  }'
```

**Si retour 422 →** Il manque des paramètres requis dans input

---

### Test 2: Augmenter le Timeout

**Fichier:** `googleAIClient.ts:192`

Changer:
```typescript
const maxAttempts = 60; // 30 seconds
```

En:
```typescript
const maxAttempts = 120; // 60 seconds
```

**Si ça marche →** C'est un problème de timeout

---

### Test 3: Logger la Réponse Complète de Replicate

**Fichier:** `googleAIClient.ts:186-187`

Ajouter après:
```typescript
const prediction = await createResponse.json();
console.log("[googleAIClient] FULL PREDICTION RESPONSE:", JSON.stringify(prediction, null, 2));
```

**Permet de voir:**
- Le vrai schema attendu
- Les erreurs de validation exactes
- Le status initial

---

## 📋 ACTIONS CORRECTIVES POTENTIELLES

### ✅ Priorité 1: Ajouter output_format (TRÈS PROBABLE)

**Modification suggérée dans `googleAIClient.ts:149-157`:**

```typescript
const input: any = {
  prompt: prompt,
  output_format: "png",  // ← AJOUTER CECI
};

if (imageBase64) {
  input.image = imageBase64;
}
```

**Justification:**
- Modèles d'editing Replicate requièrent souvent output_format
- Sans ça, l'API peut rejeter avec 422

---

### ✅ Priorité 2: Augmenter le Timeout à 60s

**Modification suggérée dans `googleAIClient.ts:192`:**

```typescript
const maxAttempts = 120; // Max 60 secondes (120 * 0.5s)
```

**Justification:**
- Nano Banana Pro peut prendre 30-60s pour des images complexes
- 30s est trop court pour certains cas

---

### ✅ Priorité 3: Meilleure Gestion du MIME Type

**Modification suggérée dans `enhance-image/index.ts:484-486`:**

```typescript
// Détecter le MIME type correct
let mimeType = 'image/jpeg';
if (imageBase64.startsWith('data:image/')) {
  mimeType = imageBase64.split(';')[0].replace('data:', '');
}

const imageDataUrl = imageBase64.startsWith('data:')
  ? imageBase64
  : `data:${mimeType};base64,${imageBase64}`;
```

**Justification:**
- Respecte le format original de l'image
- Évite les rejets de Replicate

---

### ✅ Priorité 4: Logger les Erreurs 422 Explicitement

**Modification suggérée dans `googleAIClient.ts:173-184`:**

```typescript
if (!createResponse.ok) {
  const errorText = await createResponse.text();
  console.error(`[googleAIClient] Replicate API error (${createResponse.status}):`, errorText);

  if (createResponse.status === 422) {  // ← AJOUTER CECI
    console.error("[googleAIClient] VALIDATION ERROR - Input schema invalid!");
    console.error("[googleAIClient] Sent input:", JSON.stringify(input, null, 2));
    throw new Error(`Replicate validation error: ${errorText}`);
  }
  // ... reste du code
}
```

**Justification:**
- 422 est l'erreur la plus probable
- Permet de debugger le schema exact attendu

---

## 🎯 PLAN D'ACTION RECOMMANDÉ

### Phase 1: Diagnostic (Ne rien modifier)

1. ✅ Vérifier les logs Lovable Cloud pour :
   - Erreurs 422 de Replicate
   - Messages "[googleAIClient] Replicate API error"
   - Timeouts après 30s

2. ✅ Tester manuellement l'API Replicate avec curl (Test 1 ci-dessus)

3. ✅ Confirmer le schema exact attendu par nano-banana-pro

---

### Phase 2: Corrections Ciblées (Avec autorisation)

**Si logs montrent 422 →** Appliquer Priorité 1 (output_format)

**Si logs montrent timeouts →** Appliquer Priorité 2 (augmenter timeout)

**Si logs montrent "No image URL" →** Appliquer Priorité 3 (MIME type)

**Si logs vagues →** Appliquer Priorité 4 (meilleur logging) puis re-tester

---

## 📊 RÉSUMÉ EXÉCUTIF

| Problème | Probabilité | Impact | Fix Estimé |
|----------|-------------|--------|------------|
| Schema input invalide (manque output_format) | **70%** | BLOQUANT | 1 ligne |
| Timeout trop court (30s) | **20%** | BLOQUANT | 1 ligne |
| MIME type image incorrect | **10%** | PARTIEL | 5 lignes |
| Erreur 422 mal loggée | **50%** | DEBUG | 5 lignes |
| Conversion base64 inefficace | **5%** | PERFORMANCE | 10 lignes |

---

## 🚨 ATTENTION - NE PAS MODIFIER SANS CONFIRMATION

**Avant toute modification, il faut :**

1. ✅ Vérifier les logs Lovable Cloud pour confirmer le diagnostic
2. ✅ Tester manuellement l'API Replicate
3. ✅ Obtenir l'autorisation de l'utilisateur
4. ✅ Appliquer UNE correction à la fois
5. ✅ Tester après chaque correction

**Fichiers à NE PAS toucher sans autorisation :**
- `supabase/functions/_shared/googleAIClient.ts`
- `supabase/functions/enhance-image/index.ts`
- `.env`

---

*Analyse réalisée le 2025-11-23*
*Aucune modification effectuée - En attente d'autorisation*

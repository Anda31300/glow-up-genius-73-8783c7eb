# 🔬 HYPOTHÈSES ALTERNATIVES - Erreur "No image content found"

## 🎯 Erreur Réelle des Logs

```
[googleAIClient] Generation failed: No image content found in response
```

**Cette erreur signifie:**
- ✅ La requête API a réussi (pas d'erreur 400/422)
- ✅ La prédiction a été créée
- ✅ Le modèle a traité la requête
- ❌ Mais `result.output` est vide/null

---

## 🧪 HYPOTHÈSES PAR ORDRE DE PROBABILITÉ

### 1. **Endpoint API Incorrect** (60% de probabilité) ⚠️ TRÈS PROBABLE

**Problème:** Les modèles officiels Google sur Replicate utilisent peut-être un endpoint spécifique.

**Endpoint actuel (peut-être faux):**
```
POST https://api.replicate.com/v1/predictions
Body: { "model": "google/nano-banana", "input": {...} }
```

**Endpoint possiblement correct:**
```
POST https://api.replicate.com/v1/models/google/nano-banana/predictions
Body: { "input": {...} }
```

**Test:**
```bash
curl -X POST \
  https://api.replicate.com/v1/models/google/nano-banana/predictions \
  -H "Authorization: Bearer $REPLICATE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "input": {
      "prompt": "A beautiful sunset",
      "image": "data:image/jpeg;base64,..."
    }
  }'
```

**Indice:** La doc Replicate dit que pour les modèles officiels, on peut utiliser soit `/v1/predictions` avec `model`, soit `/v1/models/{owner}/{name}/predictions` sans `model`.

---

### 2. **Paramètre Required Manquant** (30% de probabilité) ⚠️ PROBABLE

**Problème:** Nano Banana requiert peut-être des paramètres obligatoires non documentés.

**Paramètres actuellement envoyés:**
```json
{
  "prompt": "...",
  "image": "data:image/jpeg;base64,..."  // (si présent)
}
```

**Paramètres possiblement requis:**
```json
{
  "prompt": "...",
  "image": "data:image/jpeg;base64,...",
  "output_format": "png",           // ← REQUIS ?
  "output_quality": 80,              // ← REQUIS ?
  "aspect_ratio": "1:1"              // ← REQUIS ?
}
```

**Sources potentielles:**
- Replicate schema: https://replicate.com/google/nano-banana/api/schema
- Exemples officiels: https://replicate.com/google/nano-banana/examples

---

### 3. **Format Data URL Invalide** (8% de probabilité)

**Problème:** Le format de l'image data URL pourrait être rejeté silencieusement.

**Code actuel (enhance-image/index.ts:484-486):**
```typescript
const imageDataUrl = imageBase64.startsWith('data:')
  ? imageBase64
  : `data:image/jpeg;base64,${imageBase64}`;
```

**Problèmes potentiels:**
- Si `imageBase64` ne contient que le base64 (sans "data:"), on ajoute `image/jpeg`
- Si l'image est PNG/WebP, le MIME type sera faux
- Replicate pourrait valider le MIME type vs les magic bytes de l'image

**Solution:**
```typescript
// Détecter le vrai format de l'image
let mimeType = 'image/jpeg';
if (imageBase64.startsWith('data:image/')) {
  mimeType = imageBase64.split(';')[0].replace('data:', '');
} else if (imageBase64.startsWith('iVBORw')) {  // PNG magic bytes en base64
  mimeType = 'image/png';
} else if (imageBase64.startsWith('UklGR')) {   // WebP magic bytes en base64
  mimeType = 'image/webp';
}

const imageDataUrl = imageBase64.startsWith('data:')
  ? imageBase64
  : `data:${mimeType};base64,${imageBase64}`;
```

---

### 4. **Taille d'Image Hors Limites** (1% de probabilité)

**Problème:** L'image est trop grande ou trop petite.

**Limites possibles:**
- Min: 256×256 pixels
- Max: 2048×2048 pixels
- Max size: 4MB

**Log manquant:**
On ne log pas la taille de l'image d'entrée.

**Fix:**
```typescript
console.log(`[googleAIClient] Image size: ${imageBase64.length} bytes (${(imageBase64.length / 1024 / 1024).toFixed(2)} MB)`);
```

---

### 5. **Prompt Vide ou Invalide** (1% de probabilité)

**Problème:** Le prompt pourrait être vide, trop long, ou contenir des caractères interdits.

**Log manquant:**
On log la longueur mais pas le contenu.

**Fix:**
```typescript
console.log(`[googleAIClient] Prompt preview: "${prompt.substring(0, 200)}..."`);
if (!prompt || prompt.trim().length === 0) {
  throw new Error("Prompt cannot be empty");
}
if (prompt.length > 5000) {
  console.warn(`[googleAIClient] Prompt very long: ${prompt.length} chars`);
}
```

---

## 📋 PLAN DE TEST MÉTHODIQUE

### Test 1: Changer l'Endpoint (PRIORITÉ 1)

**Hypothèse:** Utiliser `/v1/models/{owner}/{name}/predictions` au lieu de `/v1/predictions`

**Code à tester:**
```typescript
const createResponse = await fetch(
  "https://api.replicate.com/v1/models/google/nano-banana/predictions",
  {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${REPLICATE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input: input })  // Pas de "model" dans le body
  }
);
```

**Si ça marche →** C'était l'endpoint

**Si ça ne marche pas →** Passer au Test 2

---

### Test 2: Ajouter output_format (PRIORITÉ 2)

**Hypothèse:** Le modèle requiert `output_format`

**Code à tester:**
```typescript
const input: any = {
  prompt: prompt,
  output_format: "png",
};

if (imageBase64) {
  input.image = imageBase64;
}
```

**Si ça marche →** C'était output_format manquant

**Si ça ne marche pas →** Passer au Test 3

---

### Test 3: Tester Sans Image (text-to-image pur) (PRIORITÉ 3)

**Hypothèse:** Le problème vient de l'image d'entrée, pas du prompt

**Code à tester:**
```typescript
const input: any = {
  prompt: "A beautiful sunset over mountains",
  // PAS d'image
};
// Appeler avec input simplifié
```

**Si ça marche →** Le problème est dans le format/contenu de l'image

**Si ça ne marche pas →** Le problème est ailleurs (quota, permissions, etc.)

---

### Test 4: Logger la Réponse Complète de Replicate (DEBUG)

**Hypothèse:** On rate des infos importantes dans la réponse

**Code à ajouter après ligne 186:**
```typescript
const prediction = await createResponse.json();
console.log("[googleAIClient] FULL PREDICTION:", JSON.stringify(prediction, null, 2));

// Et après polling (ligne 210):
console.log("[googleAIClient] FINAL RESULT:", JSON.stringify(result, null, 2));
```

**Permet de voir:**
- Le schema exact attendu
- Les erreurs de validation détaillées
- Le format exact de `result.output`
- Les messages d'erreur cachés

---

## 🎯 RECOMMANDATION FINALE

**Je pense que c'est l'Endpoint (Test 1) - 60% de confiance**

**Raison:**
- L'erreur "No image content found" suggère que le modèle répond mais avec output vide
- Les modèles officiels Google ont souvent des endpoints spécifiques
- La doc Replicate mentionne 2 façons d'appeler (on utilise peut-être la mauvaise)

**Si Test 1 échoue →** C'est probablement Test 2 (output_format manquant)

**Si Test 1 ET Test 2 échouent →** Ajouter le logging détaillé (Test 4) et réanalyser

---

## 📊 CHECKLIST DE DEBUG

Avant de modifier quoi que ce soit d'autre:

- [ ] Tester endpoint `/v1/models/google/nano-banana/predictions`
- [ ] Ajouter `output_format: "png"` dans input
- [ ] Logger la réponse complète de Replicate
- [ ] Tester en mode text-to-image pur (sans image d'entrée)
- [ ] Vérifier la doc officielle Nano Banana sur Replicate
- [ ] Logger la taille et le format de l'image d'entrée

---

*Créé le 2025-11-23 - Analyse basée sur erreur réelle des logs*

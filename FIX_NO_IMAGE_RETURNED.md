# 🔧 FIX: "Impossible de générer des images" (NO_IMAGE_RETURNED)

## 🎯 Problème
L'application affiche l'erreur : **"Impossible de générer des images pour le moment. Veuillez réessayer."**

## 🔍 Cause Racine
La variable d'environnement `GOOGLE_AI_API_KEY` n'est **PAS configurée** dans les Secrets Supabase.

## ✅ SOLUTION (5 minutes)

### Étape 1 : Accéder aux Secrets Supabase
1. Allez sur votre Dashboard Supabase :
   ```
   https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/settings/functions
   ```

2. Cliquez sur **"Secrets"** dans le menu latéral gauche

### Étape 2 : Ajouter la clé API Google
1. Cliquez sur **"Add secret"** (ou "New secret")

2. Remplissez les champs :
   - **Name (Nom)** : `GOOGLE_AI_API_KEY`
   - **Value (Valeur)** : `AIzaSyCQfDHjv34hlUt_-nFxXam-Nv1uGmrzIRw`
     *(Clé Google AI documentée dans `.github/SUPABASE_SETUP.md:50`)*

3. Cliquez sur **"Save"** / **"Create"**

### Étape 3 : Vérification
1. Attendez 30 secondes (propagation du secret)

2. Testez la génération d'image via l'application web

3. **Résultat attendu** :
   - ✅ 4 variantes générées avec succès
   - ✅ Plus d'erreur "Impossible de générer des images"

---

## 🧪 Test de Diagnostic

Si vous voulez vérifier que la clé est bien configurée :

### Option 1 : Via les logs Supabase
```
https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/logs/edge-functions
```
- Cherchez les logs de `enhance-image`
- Vous devriez voir : `[googleAIClient] callGeminiImageGeneration - Using gemini-2.5-flash-image via SDK`
- **Pas d'erreur** : `GOOGLE_AI_API_KEY is required for image generation` ✅

### Option 2 : Via curl (avancé)
```bash
curl -X POST \
  https://ckqnnzdwjujgiotknmsg.supabase.co/functions/v1/enhance-image \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "imageBase64": "BASE64_IMAGE_HERE",
    "category": "Selfie/Portrait",
    "subCategory": "Natural Light",
    "advice": "Test",
    "historyId": "test-123",
    "isFirstIteration": true,
    "enhancementMode": "balanced"
  }'
```

---

## 📋 Checklist Post-Fix

Après avoir configuré `GOOGLE_AI_API_KEY` :

- [ ] Secret ajouté dans Supabase Dashboard
- [ ] Attendu 30 secondes pour propagation
- [ ] Testé la génération d'image dans l'app
- [ ] Vérifié les logs Supabase (aucune erreur API key)
- [ ] 4 variantes générées avec succès

---

## 🚨 Si le problème persiste

### Vérifiez que la clé Google AI est valide :
1. Testez la clé directement via curl :
   ```bash
   curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyCQfDHjv34hlUt_-nFxXam-Nv1uGmrzIRw" \
     -H "Content-Type: application/json" \
     -d '{"contents":[{"parts":[{"text":"Test"}]}]}'
   ```

2. Si erreur 400/403/404 :
   - ✅ **400** : La clé est valide mais mauvais format de requête (OK pour notre test)
   - ❌ **403** : La clé est invalide ou révoquée → Créez une nouvelle clé
   - ❌ **404** : Le modèle n'est pas accessible → Vérifiez les permissions du projet Google Cloud

### Créer une nouvelle clé Google AI (si nécessaire) :
1. Allez sur Google AI Studio : https://aistudio.google.com/apikey
2. Créez une nouvelle API key
3. Remplacez la valeur dans Supabase Secrets
4. Re-testez

---

## 📚 Documentation Technique

**Fichiers impliqués** :
- `supabase/functions/_shared/googleAIClient.ts:10` - Récupération de la clé
- `supabase/functions/_shared/googleAIClient.ts:121-122` - Validation de la clé
- `supabase/functions/enhance-image/index.ts:672-683` - Émission erreur NO_IMAGE_RETURNED
- `src/components/EnhancementFlow.tsx:854-857` - Affichage erreur frontend

**Code de vérification** (googleAIClient.ts:10-18) :
```typescript
const GOOGLE_AI_API_KEY = Deno.env.get("GOOGLE_AI_API_KEY");

if (!GOOGLE_AI_API_KEY) {
  console.warn("[googleAIClient] GOOGLE_AI_API_KEY not configured");
}

const genAI = GOOGLE_AI_API_KEY ? new GoogleGenerativeAI(GOOGLE_AI_API_KEY) : null;
```

**Erreur levée si clé manquante** (googleAIClient.ts:121-123) :
```typescript
if (!genAI) {
  throw new Error("GOOGLE_AI_API_KEY is required for image generation");
}
```

---

## ✅ Résultat Final

Après avoir configuré `GOOGLE_AI_API_KEY` dans Supabase Secrets :
- ✅ Génération d'images fonctionnelle
- ✅ 4 variantes retournées par la première passe
- ✅ Plus d'erreur NO_IMAGE_RETURNED
- ✅ Utilisation de votre quota Google AI personnel (pas de coût Lovable)

**Temps de résolution** : ~2 minutes
**Coût** : 0€ (utilise quota Google AI gratuit)

---

*Documentation créée le 2025-11-20*
*Dernière mise à jour : 2025-11-20*

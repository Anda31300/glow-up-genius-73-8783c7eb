# 🔧 FIX: Configuration Secrets Replicate pour Génération d'Images

## 🎯 DIAGNOSTIC

### Erreur Constatée
```
Impossible de générer des images pour le moment. Veuillez réessayer.
```

### 🔍 Analyse Pointilleuse - Cause Racine

**PROBLÈME IDENTIFIÉ:**
Les edge functions Supabase requièrent deux secrets pour utiliser Replicate Nano Banana Pro, mais ces secrets **NE SONT PAS CONFIGURÉS** dans le dashboard Supabase.

**Fichier concerné:** `supabase/functions/_shared/googleAIClient.ts:138-145`

```typescript
const REPLICATE_API_KEY = Deno.env.get("REPLICATE_API_KEY");
const REPLICATE_NANO_BANANA_VERSION = Deno.env.get("REPLICATE_NANO_BANANA_VERSION");

if (!REPLICATE_API_KEY) {
  throw new Error("REPLICATE_API_KEY is required for image generation");
}
if (!REPLICATE_NANO_BANANA_VERSION) {
  throw new Error("REPLICATE_NANO_BANANA_VERSION is required for image generation (Replicate model version)");
}
```

**IMPORTANT:** Le fichier `.env` local est utilisé UNIQUEMENT par Vite (frontend). Les edge functions Supabase lisent les variables d'environnement depuis les **Supabase Secrets** configurés dans le dashboard.

---

## ✅ SOLUTION - Plan Actionnable

### ÉTAPE 1: Obtenir une Clé API Replicate (5 min)

1. Allez sur https://replicate.com/signin
2. Connectez-vous ou créez un compte
3. Allez sur https://replicate.com/account/api-tokens
4. Cliquez sur **"Create token"** ou copiez un token existant
5. **Copiez la clé** (commence par `r8_...`)

**Note:** Replicate offre un crédit gratuit initial pour tester.

---

### ÉTAPE 2: Configurer les Secrets Supabase (5 min)

**URL:** https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/settings/functions

1. Dans le menu latéral, cliquez sur **"Edge Functions"** → **"Secrets"**

2. **Ajoutez le premier secret:**
   - Cliquez sur **"Add secret"**
   - **Nom:** `REPLICATE_API_KEY`
   - **Valeur:** `r8_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx` (votre clé Replicate)
   - Cliquez sur **"Save"**

3. **Ajoutez le deuxième secret:**
   - Cliquez sur **"Add secret"**
   - **Nom:** `REPLICATE_NANO_BANANA_VERSION`
   - **Valeur:** `944891d151f5463d9e6eca5a6942f04053e664853dca30c21864021b046fea1d`
   - Cliquez sur **"Save"**

---

### ÉTAPE 3: Vérification (2 min)

1. **Attendez 30 secondes** pour la propagation des secrets

2. **Testez la génération d'image:**
   - Ouvrez votre application web
   - Uploadez une image
   - Lancez la génération de variantes

3. **Résultat attendu:**
   - ✅ 4 variantes générées avec succès
   - ✅ Plus d'erreur "Impossible de générer des images"

---

## 🧪 Diagnostic Avancé (Si Problème Persiste)

### Vérifier les Logs Supabase

**URL:** https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/logs/edge-functions

**Cherchez:**
- ❌ `REPLICATE_API_KEY is required for image generation`
- ❌ `REPLICATE_NANO_BANANA_VERSION is required for image generation`
- ✅ `[googleAIClient] Creating prediction with Replicate...`
- ✅ `[googleAIClient] Image generated successfully`

### Erreurs Possibles

| Erreur dans les logs | Cause | Solution |
|---------------------|-------|----------|
| `REPLICATE_API_KEY is required` | Secret manquant | Ajoutez le secret dans Supabase |
| `Invalid API token` | Clé invalide | Vérifiez votre clé sur replicate.com |
| `Replicate API error: 402` | Quota épuisé | Ajoutez du crédit sur Replicate |
| `Replicate API error: 429` | Rate limit | Attendez quelques minutes |
| `Model not found` | Mauvais hash de version | Vérifiez `REPLICATE_NANO_BANANA_VERSION` |

---

## 📋 Checklist Post-Configuration

- [ ] Clé API Replicate obtenue
- [ ] Secret `REPLICATE_API_KEY` ajouté dans Supabase
- [ ] Secret `REPLICATE_NANO_BANANA_VERSION` ajouté dans Supabase
- [ ] Attendu 30 secondes pour propagation
- [ ] Testé la génération d'image dans l'app
- [ ] 4 variantes générées avec succès
- [ ] Vérifié les logs Supabase (aucune erreur)

---

## 🔧 Architecture Technique

### Variables d'Environnement par Contexte

| Variable | `.env` Local (Frontend) | Supabase Secrets (Backend) |
|----------|------------------------|---------------------------|
| `VITE_SUPABASE_URL` | ✅ Utilisé | ❌ Ignoré |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | ✅ Utilisé | ❌ Ignoré |
| `REPLICATE_API_KEY` | ❌ Ignoré | ✅ Utilisé |
| `REPLICATE_NANO_BANANA_VERSION` | ✅ Référence uniquement | ✅ Utilisé |
| `GOOGLE_AI_API_KEY` | ❌ Ignoré | ✅ Utilisé |

**IMPORTANT:** Les edge functions Supabase NE LISENT PAS le fichier `.env` local.

### Flux de Génération d'Images

```
[Frontend]
  └─> Upload image + Click "Générer"
      └─> POST /enhance-image (Edge Function)
          └─> googleAIClient.callGeminiImageGeneration()
              ├─> Lit REPLICATE_API_KEY (Supabase Secret)
              ├─> Lit REPLICATE_NANO_BANANA_VERSION (Supabase Secret)
              └─> POST https://api.replicate.com/v1/predictions
                  └─> Retourne URL de l'image générée
```

---

## 📚 Fichiers Concernés

- `supabase/functions/_shared/googleAIClient.ts:138-145` - Vérification des secrets
- `supabase/functions/_shared/googleAIClient.ts:169-179` - Appel API Replicate
- `supabase/functions/enhance-image/index.ts:664-683` - Gestion erreur NO_IMAGE_RETURNED
- `.env:6` - Configuration locale (frontend uniquement)

---

## 💰 Coûts Estimés

### Replicate Nano Banana Pro
- **Prix:** ~$0.003 par image (peut varier)
- **Crédit gratuit initial:** $5-10 (vérifiez sur Replicate)
- **4 variantes:** ~$0.012 par génération

### Alternative Gratuite
Si vous préférez utiliser Google AI (gratuit avec quota):
1. Obtenez une clé Google AI sur https://aistudio.google.com/apikey
2. Configurez le secret `GOOGLE_AI_API_KEY` dans Supabase
3. **Note:** Nano Banana Pro offre une meilleure qualité que Google AI pour la génération d'images

---

## ✅ Résultat Final Attendu

Après avoir configuré les secrets Supabase:
- ✅ Génération d'images fonctionnelle via Replicate
- ✅ 4 variantes haute qualité retournées
- ✅ Plus d'erreur "Impossible de générer des images"
- ✅ Logs propres dans Supabase

**Temps de résolution:** ~10 minutes
**Difficulté:** Facile (configuration uniquement)

---

*Documentation créée le 2025-11-23*
*Branch: `claude/fix-image-generation-error-0144YKZKPEygCsRFuxPoqZWd`*

# ⚡ SOLUTION - Erreur Génération d'Images Lovable Cloud

## 🎯 Problème Identifié

```
Impossible de générer des images pour le moment. Veuillez réessayer.
```

## 🔍 Cause Racine

Les secrets **REPLICATE_API_KEY** et **REPLICATE_NANO_BANANA_VERSION** ne sont **PAS configurés** dans Lovable Cloud.

**Fichier concerné:** `supabase/functions/_shared/googleAIClient.ts:138-145`

Le code requiert ces variables d'environnement pour appeler l'API Replicate Nano Banana Pro :

```typescript
const REPLICATE_API_KEY = Deno.env.get("REPLICATE_API_KEY");
const REPLICATE_NANO_BANANA_VERSION = Deno.env.get("REPLICATE_NANO_BANANA_VERSION");

if (!REPLICATE_API_KEY) {
  throw new Error("REPLICATE_API_KEY is required for image generation");
}
```

---

## ✅ SOLUTION (10 minutes)

### ÉTAPE 1: Obtenir une Clé API Replicate (5 min)

1. Allez sur **https://replicate.com/signin**
2. Connectez-vous ou créez un compte
3. Allez sur **https://replicate.com/account/api-tokens**
4. Cliquez sur **"Create token"**
5. **Copiez la clé** (format: `r8_xxxxxxxxxxxxx...`)

**💰 Crédit gratuit:** Replicate offre un crédit initial pour tester (~$5-10)

---

### ÉTAPE 2: Configurer les Secrets dans Lovable Cloud (5 min)

#### **Option A: Via Lovable Cloud Tab (Recommandé)**

1. Ouvrez votre projet Lovable : **https://lovable.dev/projects/625068fa-9e3d-4795-b9c0-29000bf62969**

2. Cliquez sur l'icône **"Cloud"** dans la barre supérieure (à côté de "Preview")

3. Allez dans **"Edge Functions"** ou **"Secrets"**

4. **Ajoutez le premier secret :**
   - Nom : `REPLICATE_API_KEY`
   - Valeur : `r8_xxxxxxxxxxxxx...` (votre clé Replicate)
   - Cliquez **"Save"**

5. **Ajoutez le deuxième secret :**
   - Nom : `REPLICATE_NANO_BANANA_VERSION`
   - Valeur : `944891d151f5463d9e6eca5a6942f04053e664853dca30c21864021b046fea1d`
   - Cliquez **"Save"**

#### **Option B: Via Prompt Lovable**

1. Dans le chat Lovable, demandez :
   ```
   Configure les secrets suivants dans Supabase :
   - REPLICATE_API_KEY
   - REPLICATE_NANO_BANANA_VERSION
   ```

2. Lovable devrait afficher un bouton **"Add Key"** dans l'interface

3. Cliquez et remplissez les valeurs de manière sécurisée

**⚠️ IMPORTANT:** Ne collez JAMAIS les secrets directement dans le chat Lovable (risque de fuite dans l'historique public). Utilisez toujours le bouton sécurisé.

---

### ÉTAPE 3: Redéploiement Automatique

Lovable redéploie automatiquement les edge functions quand vous ajoutez des secrets.

**Attendez 2-3 minutes** pour la propagation.

---

### ÉTAPE 4: Test

1. Ouvrez votre application : **https://preview--glow-up-genius-73.lovable.app/**

2. Uploadez une image

3. Cliquez sur **"Générer les variantes"**

4. **Résultat attendu :**
   - ✅ 4 variantes générées avec succès
   - ✅ Plus d'erreur "Impossible de générer des images"

---

## 🧪 Diagnostic Si Ça Ne Marche Pas

### Vérifier les Logs Lovable

1. Dans Lovable, allez dans **Cloud → Logs**

2. Cherchez les erreurs dans `enhance-image` :

| Erreur | Cause | Solution |
|--------|-------|----------|
| `REPLICATE_API_KEY is required` | Secret manquant | Ajoutez le secret dans Lovable Cloud |
| `Invalid API token` | Clé invalide | Vérifiez votre clé sur replicate.com |
| `402 Payment Required` | Quota épuisé | Ajoutez du crédit sur Replicate |
| `429 Rate limit` | Trop de requêtes | Attendez quelques minutes |
| `Model not found` | Mauvais hash | Vérifiez `REPLICATE_NANO_BANANA_VERSION` |

### Vérifier que les Secrets Sont Bien Configurés

Dans Lovable Cloud → Edge Functions, vous devriez voir :

```
✅ REPLICATE_API_KEY: r8_****** (masqué)
✅ REPLICATE_NANO_BANANA_VERSION: 944891d15...
```

---

## 📋 Checklist Post-Configuration

- [ ] Clé API Replicate obtenue
- [ ] Secret `REPLICATE_API_KEY` ajouté dans Lovable Cloud
- [ ] Secret `REPLICATE_NANO_BANANA_VERSION` ajouté dans Lovable Cloud
- [ ] Attendu 2-3 minutes pour redéploiement automatique
- [ ] Testé la génération d'image dans l'app
- [ ] 4 variantes générées avec succès
- [ ] Vérifié les logs Lovable Cloud (aucune erreur)

---

## 🏗️ Architecture Technique

### Comment Ça Marche

```
[Frontend - Lovable Preview]
  └─> Upload image + Click "Générer"
      └─> POST /enhance-image (Edge Function sur Supabase via Lovable)
          └─> googleAIClient.callGeminiImageGeneration()
              ├─> Lit REPLICATE_API_KEY (Secret Lovable Cloud)
              ├─> Lit REPLICATE_NANO_BANANA_VERSION (Secret Lovable Cloud)
              └─> POST https://api.replicate.com/v1/predictions
                  └─> Retourne URL de l'image générée
```

### Lovable Cloud + Supabase

- **Frontend** : Déployé sur Lovable Preview (`preview--glow-up-genius-73.lovable.app`)
- **Backend** : Edge functions sur Supabase (géré par Lovable Cloud)
- **Secrets** : Stockés de manière sécurisée dans Supabase via Lovable
- **Déploiement** : Automatique quand vous modifiez le code ou les secrets

---

## 💰 Coûts Estimés

### Replicate Nano Banana Pro
- **Prix** : ~$0.003 par image
- **Crédit gratuit initial** : $5-10
- **4 variantes** : ~$0.012 par génération (~$0.84 avec crédit gratuit = ~70 générations)

---

## 📚 Historique Technique

### Migrations Récentes

| Date | Changement | Commit |
|------|-----------|--------|
| 2025-11-23 | Migration vers Replicate Nano Banana Pro | `48109c2` |
| 2025-11-23 | Blocage Lovable AI Gateway | `48109c2` |
| 2025-11-23 | Ajout REPLICATE_NANO_BANANA_VERSION | `db36b24` |

### Fichiers Concernés

- `supabase/functions/_shared/googleAIClient.ts:138-253` - Client Replicate
- `supabase/functions/_shared/imageGenerationAdapter.ts:82-89` - Adaptateur
- `supabase/functions/enhance-image/index.ts:664-683` - Gestion erreur
- `.env:6` - Configuration locale (frontend uniquement)

---

## ✅ Résultat Final Attendu

Après configuration des secrets dans Lovable Cloud :

- ✅ Génération d'images fonctionnelle via Replicate
- ✅ 4 variantes haute qualité retournées
- ✅ Plus d'erreur "Impossible de générer des images"
- ✅ Logs propres dans Lovable Cloud

**Temps de résolution** : ~10 minutes
**Difficulté** : Facile (configuration uniquement)

---

## 📖 Sources

- [Supabase integration - Lovable Documentation](https://docs.lovable.dev/integrations/supabase)
- [Lovable on X: Configure Supabase Edge Function environment variables directly in Lovable](https://x.com/lovable_dev/status/1867599482684101097)
- [Lovable on X: Enter your API keys directly in Lovable](https://x.com/lovable_dev/status/1866516589593637289)
- [Environment Variables | Supabase Docs](https://supabase.com/docs/guides/functions/secrets)
- [Replicate Nano Banana Pro API](https://replicate.com/google/nano-banana-pro)

---

*Documentation créée le 2025-11-23*
*Pour projet Lovable: https://lovable.dev/projects/625068fa-9e3d-4795-b9c0-29000bf62969*

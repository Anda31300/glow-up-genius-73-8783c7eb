# ⚠️ ACTIONS REQUISES - Configuration Finale

## 🎯 Résumé du Problème Résolu

**Problème** : L'application utilisait le mauvais projet Supabase (`ckqnnzdwjujgiotknmsg` au lieu de `ebinwihfwaleyhifoocz`)
**Impact** : Les edge functions ne pouvaient pas accéder à `GOOGLE_AI_API_KEY` → erreur "Impossible de générer des images"
**Solution** : ✅ Tous les fichiers ont été mis à jour avec le bon projet ID

---

## 📋 CHECKLIST - Actions à compléter (15 minutes)

### ✅ 1. Mettre à jour la clé PUBLISHABLE_KEY locale

**Fichier** : `.env`

**Action** :
1. Allez sur https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/settings/api
2. Copiez la clé **"anon public"** (commence par `eyJ...`)
3. Ouvrez le fichier `.env` à la racine du projet
4. Remplacez `YOUR_PUBLISHABLE_KEY_HERE` par votre clé

**Résultat attendu** :
```env
VITE_SUPABASE_PROJECT_ID="ebinwihfwaleyhifoocz"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
VITE_SUPABASE_URL="https://ebinwihfwaleyhifoocz.supabase.co"
```

**Documentation complète** : `GET_PUBLISHABLE_KEY.md`

---

### ✅ 2. Configurer les GitHub Secrets

**URL** : https://github.com/Anda31300/glow-up-genius-73-8783c7eb/settings/secrets/actions

**Actions** :
1. Vérifiez/Ajoutez `SUPABASE_PROJECT_REF` :
   - **Nom** : `SUPABASE_PROJECT_REF`
   - **Valeur** : `ebinwihfwaleyhifoocz`

2. Vérifiez/Ajoutez `SUPABASE_ACCESS_TOKEN` :
   - **Nom** : `SUPABASE_ACCESS_TOKEN`
   - **Valeur** : Votre access token Supabase
   - **Comment l'obtenir** : https://supabase.com/dashboard/account/tokens

**Documentation complète** : `.github/SUPABASE_SETUP.md`

---

### ✅ 3. Vérifier GOOGLE_AI_API_KEY sur Supabase

**URL** : https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/functions/secrets

**Action** :
1. Vérifiez que le secret `GOOGLE_AI_API_KEY` existe
2. Si absent, ajoutez-le :
   - **Nom** : `GOOGLE_AI_API_KEY`
   - **Valeur** : `AIzaSyCQfDHjv34hlUt_-nFxXam-Nv1uGmrzIRw`
   - (Ou utilisez votre propre clé Google AI)

**✅ Vous avez dit que cette clé est déjà configurée**, donc normalement rien à faire ici !

---

### ✅ 4. Redéployer les Edge Functions

**Option A : Déploiement automatique** (recommandé)
1. Mergez la branch `claude/fix-missing-variants-015nz6cTkFLdH7j7KLiQtxyz` dans `main`
2. Le workflow GitHub Actions déploiera automatiquement

**Option B : Déploiement manuel**
```bash
# Installer Supabase CLI (si pas déjà fait)
npm install -g supabase

# Se connecter
supabase login

# Déployer les fonctions
supabase functions deploy --project-ref ebinwihfwaleyhifoocz
```

---

### ✅ 5. Tester l'Application

**Test complet** :
1. Redémarrez le serveur de développement :
   ```bash
   npm run dev
   ```

2. Ouvrez l'application dans le navigateur

3. **Testez le flow complet** :
   - Upload une image
   - Attendez l'analyse
   - Cliquez sur "Générer les variantes"
   - **Résultat attendu** : 4 variantes générées ✅

4. **Vérifiez la console** (F12) :
   - ❌ Aucune erreur `Invalid API key`
   - ❌ Aucune erreur `Project not found`
   - ✅ Requêtes vers `https://ebinwihfwaleyhifoocz.supabase.co`

---

## 📊 Vérification Post-Déploiement

### Logs Supabase
```
https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/logs/edge-functions
```

**Cherchez** :
- ✅ `[googleAIClient] callGeminiImageGeneration - Using gemini-2.5-flash-image`
- ✅ Pas d'erreur `GOOGLE_AI_API_KEY is required`

### Test curl (avancé)
```bash
curl -X POST \
  https://ebinwihfwaleyhifoocz.supabase.co/functions/v1/enhance-image \
  -H "Authorization: Bearer VOTRE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "imageBase64": "...",
    "category": "Selfie/Portrait",
    "historyId": "test-123",
    "isFirstIteration": true
  }'
```

---

## 🎯 Résumé des Modifications

**Fichiers modifiés** :
- ✅ `.env` - Project ID + URL mis à jour (PUBLISHABLE_KEY à compléter)
- ✅ `supabase/config.toml` - Project ID mis à jour
- ✅ `.github/SUPABASE_SETUP.md` - Documentation mise à jour
- ✅ `FIX_NO_IMAGE_RETURNED.md` - URLs mises à jour
- ✅ `GET_PUBLISHABLE_KEY.md` - Nouvelles instructions créées

**Secrets à vérifier** :
- 🔑 GitHub Secret : `SUPABASE_PROJECT_REF` = `ebinwihfwaleyhifoocz`
- 🔑 GitHub Secret : `SUPABASE_ACCESS_TOKEN` = Votre token
- 🔑 Supabase Secret : `GOOGLE_AI_API_KEY` = ✅ Déjà configuré selon vous

---

## ✅ Checklist Finale

- [ ] PUBLISHABLE_KEY mise à jour dans `.env`
- [ ] GitHub Secrets configurés (SUPABASE_PROJECT_REF, SUPABASE_ACCESS_TOKEN)
- [ ] GOOGLE_AI_API_KEY vérifiée sur Supabase
- [ ] Edge functions redéployées sur le bon projet
- [ ] Application testée localement
- [ ] 4 variantes générées avec succès
- [ ] Logs Supabase vérifiés (aucune erreur)

---

## 🚨 Si Problème Persiste

### Erreur "Invalid API key"
→ Vérifiez que `VITE_SUPABASE_PUBLISHABLE_KEY` dans `.env` correspond bien au projet `ebinwihfwaleyhifoocz`

### Erreur "Project not found"
→ Vérifiez que `VITE_SUPABASE_PROJECT_ID="ebinwihfwaleyhifoocz"` dans `.env`

### Erreur "NO_IMAGE_RETURNED"
→ Vérifiez les logs Supabase pour voir l'erreur exacte de `enhance-image`

### Erreur déploiement GitHub Actions
→ Vérifiez que `SUPABASE_PROJECT_REF` est bien `ebinwihfwaleyhifoocz` dans GitHub Secrets

---

## 📚 Documentation Complète

- `GET_PUBLISHABLE_KEY.md` - Comment obtenir la clé API Supabase
- `.github/SUPABASE_SETUP.md` - Configuration complète Supabase + GitHub
- `FIX_NO_IMAGE_RETURNED.md` - Diagnostic de l'erreur NO_IMAGE_RETURNED

---

## 🎉 Une Fois Terminé

Votre application devrait :
- ✅ Se connecter au bon projet Supabase (`ebinwihfwaleyhifoocz`)
- ✅ Avoir accès à `GOOGLE_AI_API_KEY`
- ✅ Générer 4 variantes avec succès
- ✅ Plus d'erreur "Impossible de générer des images"

**Temps estimé** : 10-15 minutes
**Difficulté** : Facile (configuration uniquement)

---

*Document créé le 2025-11-20*
*Branch : `claude/fix-missing-variants-015nz6cTkFLdH7j7KLiQtxyz`*

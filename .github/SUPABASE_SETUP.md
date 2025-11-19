# 🚀 Configuration Supabase - Déploiement Automatique

Ce guide explique comment configurer le déploiement automatique des Edge Functions sur Supabase.

## 📋 Prérequis

- Un projet Supabase actif (ID: `ckqnnzdwjujgiotknmsg`)
- Un compte GitHub avec accès au repository

---

## ⚙️ ÉTAPE 1 : Configurer les Secrets GitHub

1. Allez sur votre repository GitHub :
   ```
   https://github.com/Anda31300/glow-up-genius-73-8783c7eb/settings/secrets/actions
   ```

2. Cliquez sur **"New repository secret"** et ajoutez :

### Secret 1 : SUPABASE_ACCESS_TOKEN
- **Nom** : `SUPABASE_ACCESS_TOKEN`
- **Valeur** : Votre access token Supabase
- **Comment l'obtenir** :
  1. Allez sur https://supabase.com/dashboard/account/tokens
  2. Cliquez sur **"Generate new token"**
  3. Donnez-lui un nom (ex: "GitHub Actions")
  4. Copiez le token
  5. Collez-le dans GitHub Secrets

### Secret 2 : SUPABASE_PROJECT_REF
- **Nom** : `SUPABASE_PROJECT_REF`
- **Valeur** : `ckqnnzdwjujgiotknmsg`

---

## 🔑 ÉTAPE 2 : Configurer GOOGLE_AI_API_KEY sur Supabase

1. Allez sur votre Dashboard Supabase :
   ```
   https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/settings/functions
   ```

2. Cliquez sur **"Secrets"** dans le menu latéral

3. Cliquez sur **"Add secret"**

4. Ajoutez :
   - **Nom** : `GOOGLE_AI_API_KEY`
   - **Valeur** : `AIzaSyCQfDHjv34hlUt_-nFxXam-Nv1uGmrzIRw`

5. Cliquez sur **"Save"**

---

## 🚀 ÉTAPE 3 : Déployer

### Déploiement automatique (recommandé)
Une fois les secrets configurés, **chaque push** sur les branches `main` ou `claude/fix-gemini-null-check-01PUD1tFZT47LiFYTGMLJFSW` déploiera automatiquement les fonctions.

### Déploiement manuel
Vous pouvez aussi déclencher un déploiement manuel :
1. Allez sur l'onglet **"Actions"** de votre repository
2. Sélectionnez le workflow **"Deploy Supabase Functions"**
3. Cliquez sur **"Run workflow"**

---

## ✅ Vérification

Après le déploiement, vérifiez que vos fonctions sont actives :

1. Allez sur https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/functions

2. Vous devriez voir toutes vos fonctions listées :
   - `analyze-image`
   - `diagnose-focus`
   - `diagnose-scoring`
   - `enhance-image` ⭐
   - `manual-enhance`
   - `prepare-variant-strategies`
   - `summarize-improvements`
   - `validate-improvements`
   - `refund-credits`

3. Testez une fonction :
   ```bash
   curl -X POST \
     https://ckqnnzdwjujgiotknmsg.supabase.co/functions/v1/enhance-image \
     -H "Authorization: Bearer YOUR_ANON_KEY" \
     -H "Content-Type: application/json" \
     -d '{"imageBase64": "..."}'
   ```

---

## 📊 Logs et Debug

Pour voir les logs des fonctions :
```
https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/logs/edge-functions
```

---

## ❓ Problèmes Courants

### "GOOGLE_AI_API_KEY is required"
→ Vérifiez que vous avez bien configuré le secret sur Supabase (Étape 2)

### "Failed to deploy"
→ Vérifiez que votre SUPABASE_ACCESS_TOKEN est valide et n'a pas expiré

### "Functions not found"
→ Assurez-vous que le chemin `supabase/functions/` existe dans votre repository

---

## 🎯 Résultat Final

Une fois configuré :
- ✅ Push un commit → Déploiement automatique
- ✅ Edge functions disponibles sur Supabase Cloud
- ✅ Génération d'images avec votre API Google personnelle
- ✅ Plus besoin de Lovable Cloud

🚀 **C'est tout ! Votre app devrait maintenant fonctionner !**

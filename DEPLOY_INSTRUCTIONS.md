# 🚀 Instructions de Déploiement - URGENT

## 🎯 Problème Actuel

Les edge functions sont toujours déployées sur l'ANCIEN projet Supabase (`ckqnnzdwjujgiotknmsg`) au lieu du BON projet (`ebinwihfwaleyhifoocz`).

**Résultat** : "Limited mode: backend is temporarily unavailable"

---

## ✅ SOLUTION (5 minutes)

### ÉTAPE 1 : Configurer les GitHub Secrets

**URL** : https://github.com/Anda31300/glow-up-genius-73-8783c7eb/settings/secrets/actions

1. **Vérifiez/Mettez à jour** `SUPABASE_PROJECT_REF` :
   - Cliquez sur `SUPABASE_PROJECT_REF` (s'il existe)
   - Cliquez sur "Update"
   - **Valeur** : `ebinwihfwaleyhifoocz`
   - Cliquez "Update secret"

2. **Si le secret n'existe pas**, créez-le :
   - Cliquez "New repository secret"
   - **Name** : `SUPABASE_PROJECT_REF`
   - **Value** : `ebinwihfwaleyhifoocz`
   - Cliquez "Add secret"

3. **Vérifiez** `SUPABASE_ACCESS_TOKEN` existe :
   - S'il n'existe pas, créez-le :
   - **Name** : `SUPABASE_ACCESS_TOKEN`
   - **Value** : Votre token depuis https://supabase.com/dashboard/account/tokens

---

### ÉTAPE 2 : Déclencher le Déploiement

**Option A : Via GitHub Actions** (Recommandé)

1. Allez sur : https://github.com/Anda31300/glow-up-genius-73-8783c7eb/actions/workflows/deploy-supabase.yml

2. Cliquez sur "Run workflow" (bouton à droite)

3. Sélectionnez la branch `claude/fix-missing-variants-015nz6cTkFLdH7j7KLiQtxyz`

4. Cliquez "Run workflow"

5. Attendez 2-3 minutes que le déploiement se termine

**Option B : Push un commit** (Alternative)

Le déploiement se fera automatiquement au prochain push sur `main` ou sur la branch actuelle.

---

### ÉTAPE 3 : Vérifier le Déploiement

1. **Allez sur** : https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/functions

2. **Vérifiez que les fonctions sont listées** :
   - ✅ `analyze-image`
   - ✅ `enhance-image`
   - ✅ `prepare-variant-strategies`
   - ✅ (et les autres...)

3. **Si les fonctions sont absentes** → Le déploiement n'a pas eu lieu ou a échoué

---

### ÉTAPE 4 : Tester l'Application

1. **Rechargez votre application** (Ctrl+Shift+R pour vider le cache)

2. **Le message "Limited mode" devrait disparaître** ✅

3. **Testez le flow complet** :
   - Upload une image
   - Analyze
   - Generate variants
   - **Résultat attendu** : 4 variantes générées ✅

---

## 🔍 Vérification des Logs

**Logs GitHub Actions** :
https://github.com/Anda31300/glow-up-genius-73-8783c7eb/actions

**Logs Supabase Edge Functions** :
https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/logs/edge-functions

---

## 🚨 Si le Déploiement Échoue

### Erreur : "Invalid project ref"
→ Vérifiez que `SUPABASE_PROJECT_REF` = `ebinwihfwaleyhifoocz` dans GitHub Secrets

### Erreur : "Authentication failed"
→ Vérifiez que `SUPABASE_ACCESS_TOKEN` est valide (créez-en un nouveau si nécessaire)

### Erreur : "Functions not found"
→ Vérifiez que le dossier `supabase/functions/` existe dans votre repo

---

## 📋 Checklist Finale

- [ ] `SUPABASE_PROJECT_REF` = `ebinwihfwaleyhifoocz` dans GitHub Secrets
- [ ] `SUPABASE_ACCESS_TOKEN` configuré dans GitHub Secrets
- [ ] Workflow GitHub Actions executé manuellement OU commit pushé
- [ ] Edge functions visibles sur https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/functions
- [ ] Application rechargée (Ctrl+Shift+R)
- [ ] Message "Limited mode" disparu ✅
- [ ] Test complet : Upload → Analyze → Generate → 4 variantes ✅

---

## 🎯 Résumé

**Avant** :
- Frontend → ebinwihfwaleyhifoocz ✅
- Edge functions → ckqnnzdwjujgiotknmsg ❌
- Résultat : "Limited mode" ❌

**Après déploiement** :
- Frontend → ebinwihfwaleyhifoocz ✅
- Edge functions → ebinwihfwaleyhifoocz ✅
- Résultat : Tout fonctionne ✅

---

*Document créé le 2025-11-20*
*Urgence : HAUTE - Bloque l'utilisation de l'app*

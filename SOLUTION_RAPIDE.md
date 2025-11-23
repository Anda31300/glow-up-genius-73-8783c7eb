# ⚡ SOLUTION RAPIDE - Erreur Génération d'Images

## 🎯 Problème
```
Impossible de générer des images pour le moment. Veuillez réessayer.
```

## 🔍 Cause
Les secrets Replicate ne sont **PAS configurés** dans Supabase.

## ✅ Solution (10 minutes)

### 1. Obtenir Clé Replicate
👉 https://replicate.com/account/api-tokens
- Créez un token (commence par `r8_...`)

### 2. Configurer Secrets Supabase
👉 https://supabase.com/dashboard/project/ckqnnzdwjujgiotknmsg/settings/functions

Ajoutez 2 secrets:

**Secret 1:**
- Nom: `REPLICATE_API_KEY`
- Valeur: `r8_xxxxx...` (votre clé)

**Secret 2:**
- Nom: `REPLICATE_NANO_BANANA_VERSION`
- Valeur: `944891d151f5463d9e6eca5a6942f04053e664853dca30c21864021b046fea1d`

### 3. Tester
- Attendez 30 secondes
- Uploadez une image
- Cliquez "Générer les variantes"
- ✅ Devrait fonctionner !

---

## 📝 Documentation Complète
Voir `FIX_REPLICATE_SECRETS.md` pour les détails techniques complets.

---

*Fix pour branch `claude/fix-image-generation-error-0144YKZKPEygCsRFuxPoqZWd`*

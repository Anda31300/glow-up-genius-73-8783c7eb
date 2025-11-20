# 🔑 Obtenir votre PUBLISHABLE_KEY Supabase

## ⚠️ ACTION REQUISE

Le fichier `.env` a été mis à jour avec le bon projet ID (`ebinwihfwaleyhifoocz`), mais vous devez remplacer `YOUR_PUBLISHABLE_KEY_HERE` par votre vraie clé.

---

## 📋 Instructions (2 minutes)

### Étape 1 : Accéder aux API Settings
1. Allez sur votre Dashboard Supabase :
   ```
   https://supabase.com/dashboard/project/ebinwihfwaleyhifoocz/settings/api
   ```

2. Vous verrez la section **"Project API keys"**

### Étape 2 : Copier la clé "anon public"
1. Cherchez la clé nommée **"anon"** ou **"anon public"**
2. Cliquez sur l'icône 👁️ pour révéler la clé
3. Copiez la clé complète (commence par `eyJ...`)

### Étape 3 : Mettre à jour .env
1. Ouvrez le fichier `.env` à la racine du projet
2. Remplacez cette ligne :
   ```
   VITE_SUPABASE_PUBLISHABLE_KEY="YOUR_PUBLISHABLE_KEY_HERE"
   ```

   Par :
   ```
   VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGc...VOTRE_CLE_ICI"
   ```

3. Sauvegardez le fichier

### Étape 4 : Redémarrer l'application
```bash
npm run dev
```

---

## ✅ Vérification

Après avoir mis à jour la clé :

1. **Ouvrez la console du navigateur** (F12)
2. **Rechargez la page**
3. **Vérifiez qu'il n'y a pas d'erreur** :
   - ❌ Si erreur `Invalid API key` → La clé est incorrecte
   - ❌ Si erreur `Project not found` → Vérifiez le project ID
   - ✅ Aucune erreur → Configuration correcte !

---

## 📝 Contenu final du fichier .env

Après avoir récupéré votre clé, le fichier `.env` devrait ressembler à :

```env
VITE_SUPABASE_PROJECT_ID="ebinwihfwaleyhifoocz"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImViaW53aWhmd2FsZXloaWZvb2N6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzEyNjc3NjYsImV4cCI6MjA0Njg0Mzc2Nn0.VOTRE_SIGNATURE_ICI"
VITE_SUPABASE_URL="https://ebinwihfwaleyhifoocz.supabase.co"
```

**Notes** :
- La clé `anon` commence toujours par `eyJ`
- Elle est sûre à commit dans le code (c'est la clé publique)
- Ne confondez pas avec la `service_role` key (à garder secrète)

---

## 🚨 Sécurité

- ✅ **PUBLISHABLE_KEY (anon)** → Peut être dans le code (publique)
- ❌ **SERVICE_ROLE_KEY** → NE JAMAIS commit (secrète)

La `PUBLISHABLE_KEY` permet uniquement les opérations autorisées par vos Row Level Security (RLS) policies.

---

## ❓ Problème ?

Si vous ne trouvez pas la clé :
1. Vérifiez que vous êtes connecté au bon compte Supabase
2. Vérifiez que le projet `ebinwihfwaleyhifoocz` existe dans votre dashboard
3. Si le projet n'existe pas, contactez l'administrateur du projet

---

*Instructions créées le 2025-11-20*

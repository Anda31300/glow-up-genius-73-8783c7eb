# 🚨 DIAGNOSTIC COMPLET - SYSTÈME CASSÉ

**Date**: 2025-12-03
**Statut**: 🔴 CRITIQUE - Plusieurs composants du système intelligent ont disparu

---

## 📋 SYMPTÔMES RAPPORTÉS PAR L'UTILISATEUR

1. ✅ "Mode appliqué: balanced" même quand je choisis "Intense"
2. ✅ Mode Créatif vs Fidèle : pas de différence visible
3. ❓ Stratégies sur mesure : ne respectent pas le contexte (catégorie → sous-catégorie → dérivé)
4. ❓ Scoring : photo originale sur-notée, toutes les variantes ont +0.5 systématique

---

## 🔍 PROBLÈMES IDENTIFIÉS

### ❌ **PROBLÈME N°1 : LOGIQUE AUTO MANQUANTE (CRITIQUE)**

**Fichier** : `src/components/EnhancementFlow.tsx`

**Ce qui devrait se passer** :
1. Utilisateur clique sur un mode (Subtil/Équilibré/Intense/Auto)
2. Si mode manuel → utiliser directement
3. Si mode AUTO → analyser le score original et choisir intelligemment le meilleur mode

**Ce qui se passe réellement** :
1. ✅ Utilisateur clique → `handleModeSelect` appelé correctement
2. ✅ Mode manual → set correctement dans l'état
3. ❌ Mode AUTO → `enhancementMode` = `null`
4. ❌ La fonction qui devait déterminer le mode automatiquement **N'EXISTE PAS**
5. ❌ `setAutoModeInfo` n'est JAMAIS appelé
6. ❌ Le système revient probablement à 'balanced' par défaut

**Code manquant** :
```typescript
// Cette logique devrait exister mais est ABSENTE :
const determineAutoMode = (originalScore: number) => {
  if (originalScore < 6.5) {
    return { mode: 'intense', reasoning: 'Score faible - transformations audacieuses nécessaires' };
  } else if (originalScore < 7.5) {
    return { mode: 'balanced', reasoning: 'Score moyen - améliorations équilibrées' };
  } else {
    return { mode: 'subtle', reasoning: 'Score élevé - raffinements subtils suffisent' };
  }
};
```

**Impact** : Mode AUTO ne fonctionne pas, et peut-être que le mode manuel est également affecté

**Priorité** : 🔴 CRITIQUE

---

### ❌ **PROBLÈME N°2 : STRATÉGIES GÉNÉRIQUES AU LIEU DE CONTEXTUELLES**

**Hypothèse** : Les stratégies générées ne prennent pas en compte le contexte complet (catégorie → sous-catégorie → dérivé)

**À vérifier** :
- `prepare-variant-strategies` ou équivalent
- Est-ce que le dérivé (ex: "Vacances", "Studio Pro") est transmis correctement ?
- Est-ce que les stratégies utilisent ce contexte pour générer des recettes ciblées ?

**Fichiers à auditer** :
- `supabase/functions/prepare-variant-strategies/` (s'il existe)
- `supabase/functions/enhance-image/index.ts` lignes 200-232 (stratégies fallback)

**Priorité** : 🟠 HAUTE

---

### ❌ **PROBLÈME N°3 : SCORING INCOHÉRENT**

**Symptômes** :
- Photo originale sur-notée (ex: 8.5/10 alors qu'elle devrait être 7.0)
- Toutes les variantes obtiennent exactement +0.5 de gain
- Aucune différenciation entre les variantes

**Hypothèses** :
1. Le scoring utilise peut-être un fallback au lieu du vrai scoring Gemini
2. Les poids contextuels ne sont pas appliqués
3. Le scoring ignore les améliorations réelles

**À vérifier** :
- `supabase/functions/enhance-image/index.ts` lignes 494-580 (scoring)
- Est-ce que `scoreImageWithGemini` est réellement appelé ou est-ce que le fallback est utilisé ?
- Est-ce que les scores sont correctement parsés ?

**Priorité** : 🟠 HAUTE

---

## 🔧 CORRECTIONS DÉJÀ APPLIQUÉES (Partielles)

### ✅ Modificateurs d'Intensité (Subtil/Équilibré/Intense)
- **Fichier** : `supabase/functions/enhance-image/index.ts` lignes 372-394
- **Statut** : Ajoutés et déployés
- **Impact** : Devrait différencier les 3 niveaux d'intensité

### ✅ Modificateurs de Rendu (Fidèle/Créatif)
- **Fichier** : `supabase/functions/enhance-image/index.ts` lignes 397-413
- **Statut** : Ajoutés et déployés
- **Impact** : Devrait différencier Fidèle vs Créatif

### ⚠️ Logs de traçage
- **Fichier** : `src/components/EnhancementFlow.tsx` lignes 317, 389-401
- **Statut** : Ajoutés mais pas encore testés
- **Impact** : Permettra de tracer le flux réel

---

## 📊 PLAN D'ACTION RECOMMANDÉ

### Phase 1 : DIAGNOSTIC (URGENT)
1. Tester l'application avec les nouveaux logs
2. Observer la console browser :
   - Quelle valeur de `enhancementMode` est réellement envoyée au backend ?
   - Quelle valeur de `scoringMode` est envoyée ?
3. Observer les logs backend (Supabase Functions logs) :
   - Quels paramètres sont reçus ?
   - Quels modificateurs sont appliqués ?
4. Identifier précisément où la valeur se perd

### Phase 2 : RÉPARATION CRITIQUE
1. **Restaurer la logique AUTO** (PRIORITÉ 1)
   - Implémenter `determineAutoMode()`
   - Appeler `setAutoModeInfo()` avec le mode choisi
   - Utiliser ce mode pour la génération

2. **Vérifier le flux des stratégies** (PRIORITÉ 2)
   - Tracer catégorie → sous-catégorie → dérivé
   - Vérifier que les stratégies sont contextuelles

3. **Auditer le scoring** (PRIORITÉ 3)
   - Vérifier que Gemini est bien appelé (pas fallback)
   - Vérifier les poids contextuels
   - Vérifier la cohérence des scores

### Phase 3 : VALIDATION
1. Tester chaque combinaison :
   - Subtil/Fidèle → changements discrets conservateurs
   - Intense/Créatif → transformations dramatiques artistiques
   - Etc.
2. Vérifier que les scores sont cohérents
3. Vérifier que les stratégies sont contextuelles

---

## 🤔 QUESTIONS POUR L'UTILISATEUR

1. **Mode AUTO** : Utilisez-vous actuellement le mode AUTO ou sélectionnez-vous toujours un mode manuel (Subtil/Équilibré/Intense) ?

2. **Quand ça fonctionnait** : Vous dites qu'"il y a quelque temps tout fonctionnait de manière cohérente et ultra intelligente". Vous souvenez-vous :
   - Quand était-ce (il y a combien de temps) ?
   - Qu'est-ce qui a changé depuis (mises à jour, nouvelles features) ?
   - Y a-t-il eu une migration de modèle IA ou de stratégies ?

3. **Logs backend** : Avez-vous accès aux logs Supabase Functions pour voir ce qui est réellement reçu par `enhance-image` ?

---

## 📝 PROCHAINES ÉTAPES

1. **Immédiat** : Tester avec les nouveaux logs et observer la console
2. **Court terme** : Restaurer la logique AUTO complète
3. **Moyen terme** : Auditer le scoring et les stratégies contextuelles
4. **Long terme** : Mettre en place des tests automatisés pour éviter ces régressions

---

**CONCLUSION** : Le système a subi une **régression majeure**. Des composants clés de l'intelligence (logique AUTO, potentiellement stratégies contextuelles) ont disparu ou sont cassés. Une restauration complète est nécessaire.

# 🛡️ PROMPT UNIVERSAL INSTRUCTIONS
## Guide Anti-Régression pour Claude Code

**Version:** 1.1.0
**Dernière mise à jour:** 2025-12-14
**Objectif:** Prévenir systématiquement les erreurs et incohérences lors de toute modification du codebase.

---

## 📋 CHECKLIST OBLIGATOIRE AVANT TOUTE MODIFICATION

### ⚠️ Phase 0: LECTURE OBLIGATOIRE (TOUJOURS EN PREMIER)

```
□ 0.1 LIRE GLOW_UP_SYSTEM_ARCHITECTURE.md
    - Ce fichier contient TOUTE l'architecture du système
    - Adopter une vue à 360° et comprendre le contexte AVANT de modifier quoi que ce soit
    - Vérifier les dernières versions documentées
    - Identifier où se situe la modification dans l'architecture

□ 0.2 LIRE PROMPT_UNIVERSAL_INSTRUCTIONS.md (ce fichier)
    - Rappel des erreurs passées à éviter
    - Patterns à respecter
    - Checklist de vérification
```

**🚨 RÈGLE ABSOLUE**: Ne JAMAIS commencer à coder sans avoir lu ces deux fichiers.

### 🤔 Phase 0.5: CLARIFICATION PROACTIVE (AVANT DE CODER)

```
□ 0.3 POSER DES QUESTIONS si zones d'ombre
    - Identifier tous les potentiels conflits
    - Identifier les ambiguïtés dans la demande
    - Imagines des suggestions pertinentes
    - Demander des clarifications AVANT d'implémenter
    - Ne pas deviner les intentions de l'utilisateur
    - Exemples de questions à poser:
      • "Tu veux modifier le comportement existant ou ajouter une alternative?"
      • "Cette règle s'applique-t-elle à tous les modes ou seulement Creative?"
      • "Dois-je aussi mettre à jour les tests/exemples?"
      


□ 0.4 PROPOSER DES PLANS D'ACTIONS classés
    - Lister les approches possibles (du plus recommandé au moins recommandé)
    - Expliquer les avantages/inconvénients de chaque approche
    - Indiquer l'effort estimé (Faible/Moyen/Élevé)
    - Indiquer l'impact estimé (Faible/Moyen/Élevé)
    - Attendre la validation de l'utilisateur avant d'implémenter
```

**🎯 OBJECTIF**: Éviter le travail inutile et les malentendus en validant l'approche EN AMONT.

### ⚠️ Phase POST-COMMIT: MISE À JOUR OBLIGATOIRE

```
□ Après CHAQUE commit, mettre à jour GLOW_UP_SYSTEM_ARCHITECTURE.md:
    - Incrémenter la version (ex: v2.4.2 → v2.4.3)
    - Ajouter une section décrivant les changements
    - Documenter les nouveaux patterns introduits
    - Mettre à jour les matrices/tableaux si modifiés
```

---

### Phase 1: RECONNAISSANCE (Avant d'écrire du code)

```
□ 1. Identifier le PATTERN EXISTANT
   - Chercher des implémentations SIMILAIRES dans le codebase
   - Grep: rechercher le même type de logique ailleurs
   - Copier le STYLE, pas réinventer

□ 2. Identifier les FICHIERS CONNEXES
   - Si je modifie analyze-image → vérifier promptGenerator.ts, universalMatrix.ts, aiClient.ts
   - Si je modifie un type → vérifier TOUS les fichiers qui l'utilisent
   - Si je modifie une fonction → vérifier TOUS les appelants

□ 3. Identifier les FLUX DE DONNÉES
   - D'où viennent les données? (Frontend → Backend normalisation?)
   - Où vont les données? (Qui les consomme?)
   - Y a-t-il une transformation intermédiaire? (normalizeScores, etc.)
```

### Phase 2: ALIGNEMENT DES PATTERNS

```
□ 4. Utiliser les MÊMES NOMS DE VARIABLES
   - Si le codebase utilise `sub` → utiliser `sub`
   - Si le codebase utilise `isHairFocus` → utiliser `isHairFocus`
   - JAMAIS inventer de nouveaux noms pour des concepts existants

□ 5. Utiliser les MÊMES PRÉFIXES/SUFFIXES
   - 'coiff' (préfixe) vs 'coiffure' (mot complet) → utiliser 'coiff'
   - 'makeup' vs 'maquillage' → vérifier ce qui est utilisé ailleurs
   - Grep AVANT d'écrire pour voir le pattern dominant

□ 6. Utiliser la MÊME STRUCTURE DE CODE
   - Si elsewhere: `const sub = x.toLowerCase()` puis `sub.includes()`
   - NE PAS faire: `x?.toLowerCase().includes()` inline multiple fois
   - Copier le pattern, pas improviser
```

### Phase 3: TRANSFERT DE DONNÉES

```
□ 7. Vérifier les FONCTIONS DE NORMALISATION
   - normalizeScores() - transfère-t-elle TOUS les champs?
   - Si j'ajoute un nouveau champ au schéma → l'ajouter dans normalizeScores()
   - Chercher: "function normalize" ou "= rawResult."

□ 8. Vérifier les EXEMPLES JSON
   - Si le schéma change → mettre à jour TOUS les exemples JSON
   - Chercher: "EXEMPLE" ou "Example" dans le fichier
   - Les exemples doivent refléter le schéma actuel

□ 9. Vérifier les INTERFACES/TYPES
   - Si j'ajoute un champ → l'ajouter dans l'interface TypeScript
   - Chercher: "interface" + nom du type
   - Vérifier types/gemini.ts, types/index.ts
```

### Phase 4: RÈGLES CONDITIONNELLES

```
□ 10. Les règles sont-elles CONDITIONNELLES?
    - Coiffure: SEULEMENT si focus = "Coiffure/Hairstyle"
    - Maquillage: SEULEMENT si focus = "Maquillage/Makeup" OU bonus Creative pour FEMMES
    - Staging: Selon le mode (Faithful=jamais, Creative=avec limites)

□ 11. Les règles respectent-elles le GENRE?
    - Maquillage: JAMAIS sur les hommes
    - Toujours détecter le genre AVANT d'appliquer une règle genrée
    - Écrire explicitement: "IF FEMALE DETECTED"

□ 12. Les règles respectent-elles le MODE × INTENSITÉ?
    - Faithful: préservation maximale
    - Creative: transformation autorisée
    - Vérifier universalMatrix.ts pour les configurations exactes
```

---

## 🔴 ERREURS PASSÉES À NE JAMAIS RÉPÉTER

### Erreur #1: Pattern Inconsistant
```
❌ MAUVAIS: J'ai utilisé 'coiffure' alors que le codebase utilise 'coiff'
✅ CORRECT: Grep AVANT pour trouver le pattern existant, puis copier
```

### Erreur #2: Données Perdues dans Transformation
```
❌ MAUVAIS: staging_suggestions n'était pas transféré dans normalizeScores()
✅ CORRECT: Vérifier CHAQUE fonction de transformation pour s'assurer que
           TOUS les champs sont transférés
```

### Erreur #3: Règles Appliquées Inconditionnellement
```
❌ MAUVAIS: Changement de coiffure même si focus ≠ "Coiffure"
✅ CORRECT: Toujours vérifier la condition (focus, genre, mode) AVANT d'appliquer
```

### Erreur #4: Maquillage sur Homme
```
❌ MAUVAIS: Règle de maquillage appliquée sans vérification de genre
✅ CORRECT: Détecter le genre AVANT, puis conditionner avec "IF FEMALE DETECTED"
```

### Erreur #5: Exemples JSON Non Mis à Jour
```
❌ MAUVAIS: Schéma modifié mais exemples JSON restent anciens
✅ CORRECT: Mettre à jour TOUS les exemples quand le schéma change
```

### Erreur #6: Variable Null/Undefined Non Gérée
```
❌ MAUVAIS: subCategory.toLowerCase() sans null-check
✅ CORRECT: const sub = (subCategory || '').toLowerCase()

⚠️ PATTERN OFFICIEL NULL-SAFETY:
   - STANDARD: (variable || '').toLowerCase()  ← PRÉFÉRÉ (explicite, lisible)
   - ALTERNATIF: variable?.toLowerCase() ?? '' ← Acceptable (moderne, compact)

   RÈGLE: Choisir UN pattern et l'utiliser PARTOUT dans le même fichier.
   Ne pas mélanger les deux styles dans le même fichier.
```

---

## 🔒 FICHIERS CRITIQUES PROTÉGÉS

**Ces fichiers sont le cœur du système. Toute modification nécessite une attention MAXIMALE.**

### ⛔ Niveau ROUGE - Modification = Review Obligatoire
| Fichier | Raison | Impact si cassé |
|---------|--------|-----------------|
| `_shared/universalMatrix.ts` | Matrice Mode × Intensité centrale | Tout le système de strength |
| `_shared/promptGenerator.ts` | Golden Master Prompt + LAW 3 | Qualité des générations IA |
| `_shared/types/gemini.ts` | Interfaces TypeScript partagées | Erreurs de compilation partout |

### ⚠️ Niveau ORANGE - Modification = Vérifier la Cascade
| Fichier | Raison | Fichiers à vérifier |
|---------|--------|---------------------|
| `analyze-image/index.ts` | Point d'entrée analyse | promptGenerator, aiClient, types |
| `enhance-image/index.ts` | Point d'entrée génération | universalMatrix, tous les consumers |
| `_shared/aiClient.ts` | Communication avec Gemini | Tous les appelants |

### 🟡 Niveau JAUNE - Modification = Attention Standard
| Fichier | Raison |
|---------|--------|
| `_shared/contextualDerivatives.ts` | Dérivés contextuels |
| `_shared/validators.ts` | Validation des recettes |
| Schémas JSON embarqués | Cohérence avec exemples |

---

## 🔍 COMMANDES DE VÉRIFICATION SYSTÉMATIQUES

### Avant de modifier une FONCTION:
```bash
# Trouver tous les appelants
grep -r "nomDeLaFonction" --include="*.ts" --include="*.tsx"

# Trouver les patterns similaires
grep -r "includes\('coiff" --include="*.ts"
grep -r "includes\('maquillage" --include="*.ts"
```

### Avant de modifier un SCHÉMA/TYPE:
```bash
# Trouver toutes les utilisations du type
grep -r "InterfaceName" --include="*.ts"

# Trouver les fonctions de normalisation
grep -r "normalize" --include="*.ts"

# Trouver les exemples JSON
grep -r "EXEMPLE\|Example" --include="*.ts"
```

### Avant de modifier une RÈGLE CONDITIONNELLE:
```bash
# Vérifier comment les conditions sont implémentées ailleurs
grep -r "isHairFocus\|isMakeupFocus" --include="*.ts"

# Vérifier les vérifications de genre
grep -r "FEMALE\|MALE\|gender\|genre" --include="*.ts"

# Vérifier les configurations mode × intensité
grep -r "allowStaging\|allowGeometry" --include="*.ts"
```

---

## 📁 FICHIERS CRITIQUES À VÉRIFIER EN CASCADE

### Si je modifie `analyze-image/index.ts`:
1. `_shared/promptGenerator.ts` - Même logique de focus?
2. `_shared/universalMatrix.ts` - Configurations cohérentes?
3. `_shared/aiClient.ts` - Même patterns de détection?
4. `_shared/types/gemini.ts` - Interface à jour?

### Si je modifie `promptGenerator.ts`:
1. `analyze-image/index.ts` - LAW 3 cohérente?
2. `enhance-image/index.ts` - Consommation correcte?
3. `_shared/contextualDerivatives.ts` - Dérivés cohérents?

### Si je modifie un SCHÉMA JSON:
1. Fonction `normalizeScores()` dans analyze-image
2. Tous les exemples JSON (FR + EN)
3. Interface TypeScript correspondante
4. Validation `validateGeminiRecipes()`

---

## ✅ TEMPLATE DE VÉRIFICATION FINALE

Avant de valider toute modification, répondre OUI à chaque question:

```
□ Pattern aligné avec l'existant?
□ Tous les fichiers connexes vérifiés?
□ Transfert de données complet?
□ Exemples JSON mis à jour?
□ Règles conditionnelles respectées?
□ Vérification de genre si applicable?
□ Null-safety implémentée?
□ Tests de cohérence effectués? (voir détail ci-dessous)
```

### 🧪 Détail "Tests de Cohérence"

```
□ TypeScript compile sans erreur
   Commande: npx tsc --noEmit (ou deno check pour Supabase functions)

□ Pas de variables/imports inutilisés
   Vérifier les warnings du compilateur

□ Les interfaces correspondent aux données réelles
   - Comparer interface TypeScript vs schéma JSON
   - Vérifier que normalizeScores() transfère tous les champs

□ Test manuel rapide (si applicable)
   - Appeler l'endpoint avec des données de test
   - Vérifier que le résultat est cohérent

□ Grep de vérification finale
   - Chercher le pattern modifié dans tout le codebase
   - S'assurer qu'aucun fichier n'a été oublié
```

---

## 🎯 RÈGLES D'OR

1. **GREP AVANT D'ÉCRIRE** - Toujours chercher le pattern existant
2. **COPIER, PAS INVENTER** - Utiliser le style du codebase
3. **VÉRIFIER LA CASCADE** - Une modification peut impacter plusieurs fichiers
4. **CONDITIONNEL = EXPLICITE** - Toujours écrire les conditions clairement
5. **NULL-SAFE PAR DÉFAUT** - Toujours gérer undefined/null
6. **EXEMPLES = SCHÉMA** - Les exemples doivent toujours refléter le schéma actuel
7. **CLARIFIER AVANT D'AGIR** - Poser des questions et proposer des plans AVANT de coder

---

## 📖 GLOSSAIRE DES TERMES MÉTIER

| Terme | Définition | Exemple |
|-------|------------|---------|
| **Focus** | Zone cible principale de l'amélioration choisie par l'utilisateur | "Coiffure/Hairstyle", "Maquillage/Makeup", "Global" |
| **Mode** | Philosophie de transformation (préservation vs création) | `Faithful` (fidèle), `Creative` (artistique) |
| **Intensité** | Degré de transformation dans le mode choisi | `subtle`, `balanced`, `intense` |
| **Staging** | Ajout d'éléments décoratifs/contextuels à la scène | Accessoires, objets de décor, éléments d'ambiance |
| **Accessoire** | Élément portable/petit ajouté à la personne ou proche d'elle | Lunettes, bijoux, fleurs, chapeau |
| **Objet** | Élément de décor plus conséquent dans l'environnement | Plante, lampe, cadre, meuble |
| **Geometry** | Modification de la morphologie corporelle (silhouette, proportions) | Affiner taille, élargir épaules |
| **Strength** | Valeur numérique (0.0-1.0) contrôlant l'intensité de l'img2img | `0.35` = 65% pixels préservés |
| **Physics Boosters** | Règles de rendu basées sur la distance caméra-sujet | Macro lens pour close-up, cinematic pour full-body |

### Staging: Différence Accessoire vs Objet

```
ACCESSOIRES (petits, portables, proches du sujet):
├── Bijoux (boucles d'oreilles, colliers, bracelets)
├── Accessoires de tête (lunettes, chapeau, bandeau)
├── Fleurs (dans les cheveux, bouquet tenu)
└── Petits objets tenus (livre, tasse, téléphone)

OBJETS (plus grands, décor, environnement):
├── Mobilier (chaise, tabouret, miroir)
├── Plantes (pot de fleurs, vase avec fleurs)
├── Éclairage (lampe, guirlande lumineuse)
└── Éléments de fond (tableau, rideau, paravent)
```

---

## 📊 MATRICE DES RÈGLES CONDITIONNELLES

### Coiffure (💇)
| Condition | Action |
|-----------|--------|
| Focus = Coiffure/Hairstyle | Appliquer les règles selon intensité |
| Focus ≠ Coiffure/Hairstyle | ❌ NE PAS toucher aux cheveux |

### Maquillage (💄)
| Condition | Action |
|-----------|--------|
| Focus = Maquillage + FEMME | Règles complètes selon intensité |
| Focus ≠ Maquillage + FEMME (Creative) | Bonus possible si absent (pas systématique) |
| HOMME (tout mode) | ❌ JAMAIS de maquillage |

### Staging (🎭)
| Mode | Intensité | Limite |
|------|-----------|--------|
| Faithful | * | ❌ JAMAIS |
| Creative | Subtle | 1 item max |
| Creative | Balanced | 1 objet OU 2 accessoires |
| Creative | Intense | 4 accessoires + 1 objet |

### Géométrie (🧍)
| Mode | Intensité | Autorisation |
|------|-----------|--------------|
| Faithful | * | ❌ JAMAIS |
| Creative | Subtle/Balanced | ❌ NON |
| Creative | Intense | ✅ OUI |

---

## 🔄 PROCESSUS DE MODIFICATION RECOMMANDÉ

```
1. LIRE ce fichier (PROMPT_UNIVERSAL_INSTRUCTIONS.md)
2. GREP les patterns existants
3. IDENTIFIER les fichiers connexes
4. PLANIFIER les modifications (todos)
5. IMPLÉMENTER en copiant les patterns
6. VÉRIFIER la cascade (fichiers connexes)
7. VALIDER avec la checklist finale
```

---

**⚠️ RAPPEL:** Ce fichier doit être lu AU DÉBUT de chaque session de modification.

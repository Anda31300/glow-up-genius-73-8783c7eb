# 🛡️ PROMPT UNIVERSAL INSTRUCTIONS
## Guide Anti-Régression pour Claude Code

**Version:** 2.5.4 (v30.0 Semantic Weight Propagation + Derivative Contract — weight-aware philosophy/motors/mono-path + hierarchical directive in top-of-prompt)
**Dernière mise à jour:** 2026-04-20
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
    - ⚠️ MINIMUM 2 PLANS obligatoires (+ si nécessaire selon la complexité)
    - Lister les approches possibles (du plus recommandé au moins recommandé)
    - 🏆 TOUJOURS indiquer clairement le plan RECOMMANDÉ avec justification
    - Expliquer les avantages/inconvénients de chaque approche
    - Indiquer l'effort estimé (Faible/Moyen/Élevé)
    - Indiquer l'impact estimé (Faible/Moyen/Élevé)
    - Attendre la validation de l'utilisateur avant d'implémenter

    Exemple de format:
    ┌─────────────────────────────────────────────────────────────┐
    │ 🏆 PLAN A (RECOMMANDÉ): [Titre]                             │
    │    Avantages: ...                                           │
    │    Inconvénients: ...                                       │
    │    Effort: Moyen | Impact: Élevé                            │
    │    → Recommandé car: [raison principale]                    │
    ├─────────────────────────────────────────────────────────────┤
    │ PLAN B: [Titre]                                             │
    │    Avantages: ...                                           │
    │    Inconvénients: ...                                       │
    │    Effort: Faible | Impact: Moyen                           │
    └─────────────────────────────────────────────────────────────┘
```

**🎯 OBJECTIF**: Éviter le travail inutile et les malentendus en validant l'approche EN AMONT.

---

## ❓ QUESTIONNEMENT CONTINU (RÈGLE UNIVERSELLE)

**🚨 RÈGLE ABSOLUE:** Poser des questions TOUT AU LONG du processus, pas seulement avant de coder.

### Quand poser des questions?

```
□ AVANT de coder (Phase 0.5 - Clarification)
   - Zones d'ombre dans la demande
   - Choix d'architecture/approche
   - Priorités en cas de contraintes multiples

□ PENDANT le développement
   - Blocage technique inattendu
   - Découverte d'une dépendance non anticipée
   - Choix entre plusieurs implémentations équivalentes
   - Comportement existant qui semble incohérent

□ PENDANT l'audit
   - Incohérence détectée: demander quelle version est correcte
   - Conflit de règles: demander la priorité
   - Zone d'ombre: demander le comportement attendu

□ ENTRE la completion et la résolution de l'audit
   - Élaborer un plan de résolution AVEC l'utilisateur
   - Valider les choix de correction avant d'implémenter
   - S'assurer que les corrections n'introduisent pas de régressions
```

### Signaux d'alerte = Question obligatoire

```
⚠️ BLOCAGE TECHNIQUE
   "J'ai découvert que X dépend de Y qui n'est pas documenté..."
   → Question: "Comment voulez-vous gérer cette dépendance?"

⚠️ DOUTE SUR L'INTENTION
   "Le code actuel fait X mais la demande suggère Y..."
   → Question: "Le comportement actuel est-il voulu ou est-ce un bug?"

⚠️ PLUSIEURS OPTIONS VALIDES
   "Je peux implémenter cela via A, B ou C..."
   → Question: "Quelle approche préférez-vous? Voici les avantages de chaque..."

⚠️ INCOHÉRENCE DÉTECTÉE (audit)
   "Le fichier X dit A mais le fichier Y dit B..."
   → Question: "Quelle est la source de vérité?"
```

### Anti-patterns à éviter

```
❌ Deviner l'intention de l'utilisateur
❌ Prendre une décision importante silencieusement
❌ Continuer malgré un doute "parce que ça ira probablement"
❌ Attendre la fin pour signaler un problème rencontré en cours de route
❌ Résoudre un conflit/incohérence sans validation
```

**🎯 PRINCIPE:** Mieux vaut poser une question "évidente" que de livrer une solution inadaptée.

---

### ⚠️ Phase POST-COMMIT: MISE À JOUR OBLIGATOIRE

```
□ Après CHAQUE commit, mettre à jour GLOW_UP_SYSTEM_ARCHITECTURE.md:
    - Incrémenter la version (ex: v2.4.2 → v2.4.3)
    - Ajouter une section décrivant les changements
    - Documenter les nouveaux patterns introduits
    - Mettre à jour les matrices/tableaux si modifiés

□ AJOUTER DES REPÈRES DE LOCALISATION (OBLIGATOIRE):
    - Créer/mettre à jour une table "OÙ DOCUMENTER" dans le fichier d'architecture
    - Indiquer les numéros de lignes approximatifs (~ligne X)
    - Lister les fichiers concernés par type de modification
    - Exemple de format:
      | Type de modif | Section dans doc | Fichier source |
      |---------------|------------------|----------------|
      | FAITHFUL      | #### FAITHFUL... | promptGenerator.ts |
      | CREATIVE      | #### CREATIVE... | promptGenerator.ts |

    ⚠️ POURQUOI: Sans repères, les futures modifications risquent d'être
    placées au mauvais endroit, causant des incohérences et duplications.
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

### Erreur #7: SkinTone Injecté pour Non-Humains (v9.0.3)
```
❌ MAUVAIS: skinToneBucket calculé AVANT détection de catégorie
   const skinToneBucket = normalizeSkinToneBucket(skinTone);  // Pour TOUTES catégories
   const colorPalette = getDerivativeColorPalette(..., skinToneBucket, ...);

   RÉSULTAT: E005 Safety Filter - L'IA refuse les animaux avec instructions "skin tone"

✅ CORRECT: skinToneBucket calculé APRÈS détection de catégorie
   const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion']
     .some(h => catLower.includes(h));
   const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';

⚠️ RÈGLE SKIN_TONE_ROUTING:
   - skinTone/skinToneBucket = 'neutral' pour Food/Product/Pet/Animal
   - Jamais d'instructions "preserve skin tone" pour non-humains
   - Appliquer dans: buildCreativeMotorSubtle, Balanced, Intense
   - Appliquer dans: generateTechnicalFocusPrompt (safeSkinTone)
```

### Erreur #8: Animaux Rendus en Style Cartoon/Pixar (v9.0.7)
```
❌ MAUVAIS: Vocabulaire "fun/playful/festive" + Saturation élevée pour animaux
   PETS.PARTY = { mood: ['happy playful fun', 'festive colorful bright'], ... }
   saturationMultiplier = 1.4 (INTENSE mode)

   RÉSULTAT: Animaux rendus avec apparence Pixar/Disney (fourrure lisse, couleurs vives)

✅ CORRECT: Style Documentary Wildlife pour TOUS les animaux
   PETS.PARTY = { mood: ['candid documentary style sharp focus authentic'], ... }
   saturationMultiplier = 0.75 FORCÉ pour categoryType === 'animal'
   TEXTURE ENFORCER: "FUR MUST LOOK COARSE AND ORGANIC"

⚠️ RÈGLE ANIMAL_REALISM_ROUTING:
   - Vocabulaire: JAMAIS "fun", "playful", "festive", "colorful" pour animaux
   - Saturation: FORCÉE à 0.75 (NATURAL) - ignorer le mode Intense
   - Fourrure: Texture organique, PAS lisse/stylisée
   - Style cible: National Geographic Wildlife Photography
   - Fichiers concernés:
     • creativeZoneSystem.ts: PETS.* derivatives
     • derivativeColorPalettes.ts: getDerivativeColorPalette() branch animal
     • promptGenerator.ts: TEXTURE ENFORCER dans motorDirective ANIMAL
```

---

## ⛔⛔⛔ DOUBLE CONFIRMATION OBLIGATOIRE - CREATIVE & FAITHFUL ⛔⛔⛔

### 🎨 CREATIVE MODE - Intelligence Dynamique Fragile

**AVANT de toucher à QUOI QUE CE SOIT affectant Creative mode:**

```
1️⃣ DEMANDER: "Je vais modifier [X] qui affecte Creative mode. Es-tu sûr?"
   → ATTENDRE RÉPONSE

2️⃣ DEMANDER: "Confirmation finale: cela peut impacter les noms dynamiques. On y va?"
   → ATTENDRE RÉPONSE

3️⃣ SEULEMENT ALORS: Procéder avec EXTRÊME prudence
```

**Fichiers concernés:**
- `goldenMasterPrompt.ts` (buildRecipeGenerationGuidelines, buildExampleOutput)
- `contextualDerivatives.ts`
- `enhance-image/index.ts` (sections Creative)

**Ce qui peut être DÉTRUIT par une mauvaise modif:**
- Noms de recettes dynamiques (Golden Hour, Pro LinkedIn, etc.)
- Combinaisons contextuelles uniques
- Adaptation aux derivatives (LinkedIn, Vacances, Dating...)

### 🔒 FAITHFUL MODE - PRO RETOUCHING Critique

**AVANT de toucher à QUOI QUE CE SOIT affectant Faithful mode:**

```
1️⃣ DEMANDER: "Je vais modifier [X] qui affecte Faithful mode. Es-tu sûr?"
   → ATTENDRE RÉPONSE

2️⃣ DEMANDER: "Confirmation finale: cela peut impacter le PRO RETOUCHING. On y va?"
   → ATTENDRE RÉPONSE

3️⃣ SEULEMENT ALORS: Procéder avec EXTRÊME prudence
```

**Fichiers concernés:**
- `promptGenerator.ts` (signatureBlend, colorimetry)
- `enhance-image/index.ts` (sections Faithful, COLORIMETRY_PREFIX)

**Ce qui peut être DÉTRUIT par une mauvaise modif:**
- Techniques Luminosity Masking / Dodge & Burn
- Colorimétrie zone-based (V1-V4 signatures)
- Alignement signatureBlend
- Qualité professionnelle des rendus

### 🚨 INTERDIT ABSOLU

```
❌ Modifier Creative ou Faithful SANS les 2 confirmations
❌ "Améliorer" un mode sans comprendre l'architecture complète
❌ Ajouter des structures forcées (ex: "4 RECIPE STRUCTURE")
❌ Copier des patterns d'un mode vers l'autre sans validation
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
4. **`_shared/goldenMasterPrompt.ts`** - ⚠️ VÉRIFICATION OBLIGATOIRE (v9.0.9)

### 🚨 ALERTE v9.0.9: TOUJOURS VÉRIFIER `goldenMasterPrompt.ts`

**Leçon apprise:** Le fichier `goldenMasterPrompt.ts` est le **MASTER PROMPT** envoyé à Gemini pour l'analyse.
Si ce fichier autorise un comportement (ex: "ALLOWED: Adjust head angle"), Gemini le suggérera dans ses réponses.

**AVANT toute modification concernant les ANIMAUX, POSES, ou ACCESSOIRES:**
1. ⚠️ LIRE `goldenMasterPrompt.ts` lignes 950-990 (POSE RULES FOR PETS)
2. ⚠️ Vérifier que les ALLOWED/FORBIDDEN sont cohérents avec ta modification
3. ⚠️ Si tu ajoutes un filtre dans enhance-image, vérifie que goldenMasterPrompt ne l'autorise pas!

**Exemple réel de bug:**
- enhance-image bloquait "bow tie" via regex
- MAIS goldenMasterPrompt disait "ALLOWED: Add accessories (bow tie)"
- Résultat: Gemini continuait à suggérer des nœuds papillon

**RÈGLE:** Le filtre en aval (enhance-image) ne suffit pas si la source (Gemini) est mal configurée.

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
8. **RÈGLE "30 TO 3"** - Appliquer systématiquement pour toute décision technique significative
9. **ÉCONOMIE DE CONTEXTE** — (1) Grep avant tout read sur fichier >300 lignes. (2) read_file avec start_line+end_line après grep. (3) `rtk` sur toutes commandes console. (4) Recherche externe = résumé 5 lignes. (5) Consulter ARCHITECTURE.md avant d'explorer aveuglément.

---

## ⚡ RÈGLE 0 : ÉCONOMIE DE CONTEXTE (Obligatoire, chaque session)

**Origine:** Audit de consommation tokens — appliqué automatiquement à toute mission.

### 5 Contraintes Absolues

```
1. GREP AVANT READ
   - Interdiction de lire un fichier de plus de 300 lignes sans grep préalable.
   - Utiliser grep/Grep pour localiser la ligne cible, PUIS lire ±30 lignes autour.
   - Exception : lecture initiale de phase 0 (PROMPT_UNIVERSAL_INSTRUCTIONS.md).

2. RTK SUR TOUTES LES COMMANDES CONSOLE
   - Préfixer CHAQUE commande bash avec `rtk` : rtk git, rtk tsc, rtk vitest, rtk grep, etc.
   - Jamais de commande nue sans rtk sauf si rtk n'a pas de filtre pour cette commande.

3. RECHERCHE DOCUMENTAIRE = RÉSUMÉ 5 LIGNES
   - Si recherche externe nécessaire (Senje try API, Supabase docs, Replicate, GitHub...)
   - Résumer les trouvailles en ≤5 lignes AVANT de les appliquer au code.
   - Ne pas inliner la doc brute dans le contexte.

4. RANGE READING (lecture ciblée)
   - Après grep, toujours utiliser read_file avec start_line + end_line.
   - Jamais de lecture des imports/code mort en dehors de la zone d'action.
   - Si une zone suffit (±30 lignes), ne pas lire le fichier entier.

5. MAP ACCESS (navigation par carte)
   - Consulter ARCHITECTURE.md / PROMPT_UNIVERSAL_INSTRUCTIONS.md pour localiser
     les modules AVANT d'explorer aveuglément les répertoires.
   - Ne jamais faire plusieurs read/glob successifs sur un même répertoire
     si la carte d'architecture répond déjà à la question.
```

### Application
- S'applique à TOUTES les sessions, TOUTES les vagues, sans demande explicite.
- Priorité : aussi haute que les règles anti-régression.
- Violation = correction immédiate avant de continuer.

---

## 🧠 RÈGLE "30 TO 3" — Méthodologie de Décision Optimale

**Origine:** Nexus Oracle (consult-oracle/index.ts) — Utilisée par l'IA pour évaluer les corrections.
**Portée:** S'applique à TOUTE décision technique significative (architecture, vagues, bug fixes, refactoring).

### Principe

```
1. SIMULER MENTALEMENT 30 PLANS possibles
   - Varier les approches: refactoring, ajout, suppression, remplacement, contournement...
   - Considérer les angles: performance, UX, maintenabilité, sécurité, coût API, rétrocompatibilité
   - Inclure les plans "fous" (parfois le meilleur plan est contre-intuitif)

2. ÉVALUER CHAQUE PLAN sur 3 axes:
   - Impact (1-10): Quel gain concret pour l'utilisateur/le système ?
   - Faisabilité (1-10): Complexité d'implémentation, risque de régression ?
   - Rapport effort/valeur (1-10): Le jeu en vaut-il la chandelle ?

3. NE PRÉSENTER QUE LES 3 MEILLEURS au format:
   ┌─────────────────────────────────────────────────────────────┐
   │ 🏆 PLAN A (RECOMMANDÉ): [Titre]                            │
   │    Impact: X/10 | Faisabilité: X/10 | Effort/Valeur: X/10  │
   │    Pourquoi: [1-2 phrases]                                  │
   │    Fichiers: [liste des fichiers impactés]                  │
   │    Risques: [régressions possibles]                         │
   ├─────────────────────────────────────────────────────────────┤
   │ PLAN B: [Titre]                                             │
   │    Impact: X/10 | Faisabilité: X/10 | Effort/Valeur: X/10  │
   │    Pourquoi: [1-2 phrases]                                  │
   ├─────────────────────────────────────────────────────────────┤
   │ PLAN C: [Titre]                                             │
   │    Impact: X/10 | Faisabilité: X/10 | Effort/Valeur: X/10  │
   │    Pourquoi: [1-2 phrases]                                  │
   └─────────────────────────────────────────────────────────────┘
```

### Quand appliquer la règle "30 TO 3" ?

```
✅ OBLIGATOIRE:
   - Planification d'une nouvelle vague de développement
   - Décision d'architecture (nouveau composant, refactoring majeur)
   - Correction d'un bug CRITICAL ou HIGH de l'audit
   - Choix entre plusieurs approches d'implémentation
   - Réponse à un feedback Oracle (Fix A / Fix B / Fix C)

❌ PAS NÉCESSAIRE:
   - Fix trivial (typo, import manquant)
   - Tâche explicitement spécifiée par l'utilisateur (pas de choix)
   - Ajout d'un champ simple dans un type
```

### Anti-patterns

```
❌ Présenter les 30 plans (surcharge cognitive)
❌ Présenter 1 seul plan sans alternatives (biais de confirmation)
❌ Évaluer sur un seul axe (ex: "le plus rapide" sans considérer la maintenabilité)
❌ Ignorer les plans non-conventionnels (parfois supprimer du code > en ajouter)
```

---

## 🔒 RÈGLES DE TEMPLATES PROMPT (v9.2.3)

### TITRES DES LOCKS - HARDCODÉS UNIQUEMENT

**INTERDICTION ABSOLUE** d'utiliser des variables dans les titres de LOCKS.

```typescript
// ❌ INTERDIT - Variables dans les titres (cause bugs "ghost text")
const BIOMETRIC_LOCK = `
🦴 BIOMETRIC_LOCK (${framing} - ${version}):
• Face proportions are ${framing}.
`.trim();

// ✅ CORRECT - Titres hardcodés, pas de versions
const BIOMETRIC_LOCK = `
BIOMETRIC_LOCK (IMMUTABLE):
BONE STRUCTURE: Lock cheekbone width, jawline shape, eye spacing.
Face proportions are LOCKED.
`.trim();
```

**Raisons:**
1. Les variables peuvent être `undefined` → texte fantôme "(background - )"
2. Les versions (v9.x.x) sont supprimées par le sanitizer → parenthèses vides
3. Certains mots ("SACRED") sont filtrés par Replicate → remplacés par "background"

**MOTS À ÉVITER DANS LES PROMPTS:**
- `SACRED` → Utiliser `IMMUTABLE` ou `LOCKED`
- Versions `vX.X.X` → Ne pas inclure dans le texte visible
- Variables `${anything}` dans les titres de sections

### NOMS STANDARDS DES LOCKS

| Lock | Titre Correct |
|------|---------------|
| SCENE_GEOMETRY_LOCK | `(ABSOLUTE)` |
| BIOMETRIC_LOCK | `(IMMUTABLE)` |
| CLOTHING_LOCK | `(ABSOLUTE)` |
| POSE_LOCK | `(ABSOLUTE)` |
| SMART_RESTORATION_LOCK | `(HIGH-FIDELITY)` |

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

## 🧩 PROTOCOLE D'EXTENSION v8.0.3 (NOUVELLE ENTITÉ)

**🚨 RÈGLE CARDINALE:** Si tu ajoutes une nouvelle entité, tu DOIS toucher à TOUS les fichiers listés. Sinon, tu crées une **DÉCONNEXION SYSTÉMIQUE**.

---

### 📦 NOUVELLE CATÉGORIE (ex: Architecture, Automotive)

**Fichiers OBLIGATOIRES:**

| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `_shared/organicVocabulary.ts` | Vocabulaire physique/optique | Export |
| `_shared/creativeZoneSystem.ts` | Zones Hero/Support/Atmosphere | DERIVATIVE_COMPONENTS |
| `_shared/promptGenerator.ts` | Routing catégorie dans moteurs | buildFaithfulPrompt, buildCreativeEngine |
| `src/lib/translations.ts` | Traduction UI 6 langues | categories |
| `src/lib/categoryMappings.ts` | Mapping Frontend→Backend | categoryToBackend |

**Checklist Catégorie:**
```
□ Vocabulaire physique/optique défini dans organicVocabulary.ts?
□ Zones Hero/Support/Atmosphere définies?
□ Est-ce une catégorie HUMAINE? (→ BIOMETRIC_LOCK, SKIN_PROTECTION)
□ Est-ce une catégorie FOOD? (→ STEAM_ENGINE_FOOD dans buildCreativeEngine)
□ Est-ce une catégorie FASHION? (→ ANTI_MOIRE_GUARD dans buildFaithfulPrompt)
□ Existe-t-elle dans le dropdown frontend (translations.ts)?
□ Mapping correct dans categoryMappings.ts?
```

**Exemple d'intégration dans promptGenerator.ts:**
```typescript
// Dans buildFaithfulPrompt - ligne ~1147
const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty', 'NOUVELLE_CATEGORIE']
  .some(h => category.toLowerCase().includes(h));

// Dans buildCreativeEngine - ligne ~1374
const isFoodCategory =
  category.toLowerCase().includes('food') ||
  category.toLowerCase().includes('NOUVELLE_CATEGORIE'); // si applicable
```

---

### 🎨 NOUVEAU DÉRIVÉ — Scene Archetype System v11.1

**PRINCIPE v11.0:** Chaque dérivé est défini par **6 ARCHETYPES DE SCÈNE** complets. Chaque archetype est un package **auto-cohérent** — TOUTES les dimensions sont conçues ENSEMBLE. Rien n'est laissé au hasard.

**Fichiers OBLIGATOIRES:**

| Fichier | Modification |
|---------|--------------|
| `_shared/sceneArchetypes/<category>.ts` | 6 SceneArchetype complets (11 dimensions + styling) |
| `_shared/derivativeColorPalettes.ts` | Palette couleur Hex |
| `src/lib/categoryMappings.ts` | Mapping Frontend→Backend (derivativeToBackend) |
| `src/lib/translations.ts` | Traduction UI 6 langues |

**⚠️ STRUCTURE OBLIGATOIRE v11.0 — SCENE ARCHETYPE:**

```typescript
// Dans sceneArchetypes/<category>.ts, ajouter au Record existant:
NOUVEAU_DERIVE: [
  {
    name: 'The Descriptive Scene Name',       // Nom évocateur unique

    // === ENVIRONNEMENT (3 options COHERENTES entre elles) ===
    background: ['option1', 'option2', 'option3'],
    lighting: ['option1', 'option2', 'option3'],   // Raccord avec CE background
    shadows: ['option1', 'option2', 'option3'],     // Direction/dureté pour CE setup
    colors: ['option1', 'option2', 'option3'],      // Palette raccord avec CETTE ambiance
    bokeh: ['option1', 'option2', 'option3'],       // SHARP par défaut (blur=RARE)

    // === SUJET (vocabulaire adapté par catégorie) ===
    expression: ['option1', 'option2', 'option3'],  // Humain: muscles faciaux nommés
    pose: ['option1', 'option2', 'option3'],         // Humain: posture corps précise
    action: ['option1', 'option2', 'option3'],       // Humain: geste, interaction

    // === POST-TRAITEMENT ===
    retouching: ['option1', 'option2', 'option3'],   // Niveau retouche raccord
    props: ['prop1', 'prop2', 'prop3'],              // Accessoires de scène (optionnel)

    // === STYLING (catégories humaines uniquement) ===
    styling: {                                        // Outfit + accessoires + beauté
      subtle: 'Look naturel cohérent avec cette scène',
      balanced: 'Look raffiné cohérent avec cette scène',
      intense: 'Full glamour cohérent avec cette scène',
    },
  },
  // ... 5 autres archetypes (6 TOTAL par dérivé)
],
```

**POURQUOI 6 archetypes × 3 options par dimension?**
- Le picker choisit **UN archetype** par variante (4 variantes = 4 archetypes différents)
- Dans cet archetype, il pioche **UNE option** par dimension
- Cohérence GARANTIE: toutes les dimensions sont conçues pour cette scène exacte
- 6 archetypes > 4 variantes = rotation sans répétition

**🎯 PRINCIPE CLÉ: COHERENCE INTER-DIMENSIONS**

L'ancien système (DERIVATIVE_COMPONENTS) piochait INDÉPENDAMMENT dans chaque array.
"beach sunset" + "corporate lighting" + "tech dystopia mood" = INCOHÉRENT.

Le nouveau système (Scene Archetypes) pioche TOUT depuis UN SEUL archetype cohérent.
L'archetype "The Golden Hour Café" a son background, SA lighting, SES shadows, SON expression,
SA pose — TOUT raccord avec CETTE scène spécifique.

**📐 VOCABULAIRE TECHNIQUE OBLIGATOIRE PAR CATÉGORIE:**

| Catégorie | expression | pose | action |
|-----------|-----------|------|--------|
| **Portrait/Couple** | Muscles faciaux nommés (Duchenne, squinch, orbicularis oculi, zygomaticus major) | Posture corps, angles caméra, head tilt | Geste, mouvement, interaction prop |
| **Pets** | Oreilles (forward/perked/relaxed), yeux (catchlight, bright), gueule, queue | Assis/couché/debout/show stack, sphinx | Regard caméra/jouet/maître, course, jeu |
| **Food** | Vapeur, brillance sauce, texture croûte, fraîcheur couleur | Plating (clock/diamond/Z), angle hero (45°/overhead) | Versement sauce, coupe, saupoudrage |
| **Products** | Angle hero, lisibilité label, shape definition | Centrage, surface staging (marble/white) | Reflet lumière, condensation, texture macro |
| **Architecture** | Mood ambiance (chaleur, grandeur, minimalisme) | Perspective (one-point, two-point, low angle) | Vie (rideaux, lumière fenêtre, silhouette) |
| **Nature** | Conditions météo, atmosphère, moment journée | Composition (rule of thirds, leading lines, S-curve) | Élément dynamique (eau, vent, nuages) |

**🔧 VOCABULAIRE TECHNIQUE — DIMENSIONS ENVIRONNEMENT:**

```
LIGHTING:
- Kelvin: 3200K (tungsten), 4500K (warm), 5500K (daylight), 6500K (overcast)
- Ratios: 2:1, 3:1, 4:1, 8:1 (key to fill)
- Patterns: Rembrandt, butterfly, clamshell, split, loop, broad
- Equipment: softbox, octabox, beauty dish, V-flat, scrim, reflector

SHADOWS:
- Direction raccord avec lighting (même source)
- Dureté: soft falloff, medium-soft, hard edge
- Fill ratio: 40% (dramatic) → 70% (bright)
- Spécifiques: Rembrandt triangle, loop shadow, jawline shadow

BOKEH (DÉFAUT = SHARP):
- f/5.6 à f/8 = SHARP ENVIRONMENT (défaut pour 90% des dérivés)
- f/2.8 à f/4 = Exception documentée (headshot, macro, memorial)
- f/1.4 à f/2 = Rarissime (astro, bokeh-orbs décoratifs)
- L'environnement EST l'histoire — le flouter = perdre le contexte

COLORS:
- RGB shifts: RGB(+8,+5,+2), RGB(0,+15,+20)
- Color theory: complementary, analogous, split-tone
- Température: raccord avec lighting Kelvin

RETOUCHING:
- Peau: texture PRÉSERVÉE (pores, imperfections, rides d'expression)
- Interdiction: smoothing plastique, effacement rides permanentes
- Autorisé: correction rougeurs temporaires, blemishes < 2mm
- Focus: adapté par sous-catégorie (skin_face, clothing, fur, product)
```

**🎯 EXEMPLE COMPLET — ARCHETYPE PORTRAIT/LINKEDIN:**

```typescript
{
  name: 'The Corner Office',
  background: [
    'floor-to-ceiling windows overlooking a city skyline at midday, muted glass reflections',
    'modern executive office with walnut desk and minimal decor, neutral tones',
    'sleek coworking lounge with concrete pillars and brushed-steel accents',
  ],
  lighting: [
    'large soft window light from camera-left, natural daylight 5600K',
    'dual softbox key-fill at 3:1 ratio, clean white balance',
    'overcast window wrap-around light, no harsh specular highlights',
  ],
  shadows: [
    'gentle shadow under jaw and camera-right cheekbone, soft falloff',
    'subtle loop shadow on nose camera-right, fill keeps shadow detail at 60%',
    'minimal shadows, near-flat lighting with slight modeling on brow ridge',
  ],
  colors: [
    'navy suit against warm taupe wall, desaturated earth tones',
    'charcoal and slate palette with a single muted blue accent',
    'cool grays with warm skin undertones preserved, no color cast',
  ],
  bokeh: [
    'sharp environment at f/5.6 showing clean office geometry',
    'very slight depth separation at f/4, background legible but secondary',
    'no bokeh, full scene sharpness at f/8 emphasizing professional setting',
  ],
  expression: [
    'confident squinch — lower eyelid raised 20%, slight narrowing, closed-mouth power smile with mentalis engaged',
    'direct authoritative gaze, relaxed jaw, subtle closed-lip smile with levator labii superioris barely activated',
    'approachable micro-smile — zygomaticus major at 30%, orbicularis oculi contraction, brow relaxed',
  ],
  pose: [
    'shoulders angled 30 degrees, chin slightly forward and down, head tilted 5 degrees',
    'seated leaning forward with forearms on desk edge, torso open to camera',
    'standing three-quarter turn, weight on back foot, hands clasped at waist level',
  ],
  action: [
    'one hand resting on desk surface with fingers relaxed, other arm at side',
    'adjusting cuff link with deliberate calm gesture',
    'holding a leather portfolio at hip level, free hand gesturing subtly',
  ],
  retouching: [
    'skin texture fully preserved — pores visible, natural T-zone shine kept, only stray hairs removed',
    'minimal frequency separation to even redness without losing texture, no skin smoothing',
    'color-correct under-eye circles by 30% without removing them, preserve all freckles and lines',
  ],
  styling: {
    subtle: 'Current professional attire with fit enhanced, clean groomed nails, natural skin glow, existing accessories only',
    balanced: 'Well-tailored blazer with visible fabric quality, classic watch, minimal stud earrings, natural professional makeup (even tone, groomed brows, nude lip), neat styled hair',
    intense: 'Premium designer suit with peak lapel, luxury chronograph, subtle gold rings, statement earrings, editorial corporate makeup (defined contour, brow lamination, highlighted inner corner), salon-finish hair',
  },
},
```

**v11.1 STYLING — REMPLACEMENT OUTFIT_DIRECTIVE + GLAMOUR_INJECTION:**

Le champ `styling` dans les archetypes remplace les systèmes génériques:
- ~~OUTFIT_DIRECTIVE~~ (4 dérivés couverts sur ~50) → styling.subtle/balanced/intense par archetype
- ~~GLAMOUR_INJECTION~~ (même bijoux pour TOUS les dérivés) → styling cohérent par scène

Si un archetype a `styling`, les directives OUTFIT_DIRECTIVE et GLAMOUR_INJECTION de `creativeEngine.ts` sont **automatiquement ignorées** (détection via `STYLING DIRECTIVE:` dans le prompt).

Les catégories non-humaines (food, products, architecture, nature) n'ont PAS de styling.

**🔄 SOUS-CATÉGORIES (SubCategoryModifier):**

Le framing (Face, Upper Body, Full Body, etc.) MODULE l'application des dimensions:

| Sous-catégorie | expression | pose | action | retouching focus |
|----------------|-----------|------|--------|-----------------|
| Face/Closeup | 100% | Tête seulement | Micro-geste | skin_face |
| Upper Body | 100% | Buste + bras | Geste mains | skin_upper |
| Full Body | 80% | Complet | Complet | skin_full |
| Full Image | 80% | Complet | Complet | full |
| Outfit/Tenue | 50% | Complet | Complet | clothing |
| Makeup | 100% | Tête seulement | Micro-geste | makeup |
| Hairstyle | 60% | Tête seulement | Micro-geste | hair |

**Checklist Nouveau Dérivé v11.1:**
```
□ 6 SceneArchetype complets dans sceneArchetypes/<category>.ts?
□ Chaque archetype a un name unique et évocateur?
□ 3 options MIN par dimension (background, lighting, shadows, colors, bokeh, expression, pose, action, retouching)?
□ Toutes dimensions conçues ENSEMBLE pour la même scène (cohérence inter-dimensions)?
□ Bokeh = SHARP par défaut (exceptions documentées)?
□ Expression utilise vocabulaire de muscles faciaux nommés (catégories humaines)?
□ Retouching préserve texture peau + imperfections?
□ styling { subtle, balanced, intense } cohérent avec CETTE scène (catégories humaines)?
□ Palette couleur définie dans derivativeColorPalettes.ts?
□ Mapping dans categoryMappings.ts (derivativeToBackend)?
□ Traductions 6 langues dans translations.ts?
□ Le dérivé est passé à buildCreativeEngine via le paramètre derivative?
```

**⚠️ ANTI-PATTERNS À ÉVITER:**

```
❌ Dimensions INDÉPENDANTES (ancien système)
   BAD:  background random + lighting random + mood random = INCOHÉRENT
   GOOD: 1 archetype = 1 scène complète, toutes dimensions raccord

❌ Options trop similaires (pas de variance entre archetypes)
   BAD:  6 archetypes tous "studio blanc" → 4 variantes identiques
   GOOD: 6 scènes distinctes (bureau, rooftop, café, studio, extérieur, événement)

❌ Descriptions vagues sans valeur technique
   BAD:  'beautiful soft light'
   GOOD: 'Rembrandt 45° key from camera-left, 3:1 fill ratio, 5500K daylight'

❌ Bokeh systématique
   BAD:  bokeh: ['dreamy f/1.4 blur'] sur tous les archetypes
   GOOD: bokeh: ['sharp environment at f/5.6'] sauf exception documentée

❌ Expression vague
   BAD:  'happy confident look'
   GOOD: 'Duchenne smile — orbicularis oculi + zygomaticus major at 60%, jaw relaxed'

❌ Styling générique identique entre archetypes
   BAD:  même styling copié-collé sur les 6 archetypes d'un dérivé
   GOOD: styling adapté à CHAQUE scène (café ≠ bureau ≠ rooftop)

❌ Retouching qui lisse la peau
   BAD:  'smooth flawless skin, poreless finish'
   GOOD: 'skin texture fully preserved — pores visible, imperfections kept, only temporary blemishes corrected'
```

---

### 📐 NOUVEAU FRAMING (ex: Macro, Drone)

**Fichiers OBLIGATOIRES:**

| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `_shared/derivativeConstraints.ts` | FULL_IMAGE_TEMPLATE ou nouveau template | Templates |
| `_shared/promptGenerator.ts` | Zoom Guard calibration | buildFaithfulPrompt |
| `_shared/creativeZoneSystem.ts` | Routing si nécessaire | getCreativeAtmosphere |

**Checklist Framing:**
```
□ Template défini dans derivativeConstraints.ts (faithful + creative)?
□ Zoom Guard calibré dans buildFaithfulPrompt (High/Low risk)?
□ buildCreativeEngine sait-il quoi geler? (Face-only = Outfit Lock)
□ framingType passé correctement à buildCreativeEngine?
```

**Exemple Zoom Guard:**
```typescript
// Dans buildFaithfulPrompt - Section LIGHTING_DIRECTIVE
const isCloseUp = framingType?.toLowerCase().includes('face') ||
                  framingType?.toLowerCase().includes('NOUVEAU_FRAMING');
```

---

### ⚡ NOUVELLE INTENSITÉ (ex: Extreme, Ultra)

**Fichiers OBLIGATOIRES:**

| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `_shared/universalMatrix.ts` | Strength value + config | getModeIntensityConfig |
| `_shared/promptGenerator.ts` | Nouveau Moteur ou fallback | buildCreativeEngine |
| `_shared/derivativeConstraints.ts` | Contraintes par intensité | Templates |

**Structure Moteur v8.0.3:**
```typescript
// Dans buildCreativeEngine - Routing exclusif
if (intensity === 'extreme') {
  // === MOTEUR 4: EXTREME (THE VISIONARY) ===
  const motor = buildCreativeMotorExtreme(params); // À créer
  fullDirective = `${motor.motorDirective}...`;
}
```

**Checklist Intensité:**
```
□ Strength value définie dans universalMatrix.ts?
□ Moteur dédié créé (buildCreativeMotorXXX) ou fallback défini?
□ Routing exclusif ajouté dans buildCreativeEngine?
□ Contraintes dérivées à jour pour cette intensité?
□ Pas de contamination avec les autres moteurs (LOI ÉTANCHÉITÉ)?
```

---

### 🔧 NOUVEAU GUARD/ENGINE (ex: Anti-Blur, HDR Engine)

**v8.0.3 Pattern d'intégration:**

```typescript
// 1. Définir la constante dans universalMatrix.ts
export const NEW_GUARD = `
🛡️ NEW_GUARD (v8.0.3):
• Règle 1
• Règle 2
`.trim();

// 2. Importer dans promptGenerator.ts
import { getModeIntensityConfig, NEW_GUARD } from './universalMatrix.ts';

// 3. Intégrer DANS le moteur (pas en externe!)
// buildFaithfulPrompt ou buildCreativeEngine selon le mode cible

// Dans buildFaithfulPrompt:
const isApplicableCategory = category.toLowerCase().includes('xxx');
const GUARD_SECTION = isApplicableCategory ? NEW_GUARD : '';
// Ajouter à sections[]

// Dans buildCreativeEngine:
if (isApplicableCategory) {
  fullDirective = `${NEW_GUARD}\n\n${fullDirective}`;
}
```

**⛔ INTERDIT (LOI UNICITÉ):**
```typescript
// ❌ MAUVAIS - Injection externe dans enhance-image/index.ts
variantPrompt = buildFaithfulPrompt({...});
variantPrompt += NEW_GUARD; // 🚨 VIOLATION LOI UNICITÉ
```

---

### 🎯 PRO TOOLS: MANIPULATION SPATIALE v9.6 (Crop, Remove, Outpainting)

**v9.6 Règles cardinales pour toute fonctionnalité de manipulation spatiale:**

```
□ 1. TOUJOURS passer par l'analyseur Gemini pour traduction sémantique
    - Coordonnées brutes (x,y) → Description d'objet/personne
    - Gemini identifie CE QUI se trouve aux coordonnées marquées
    - L'instruction devient: "Remove [Object Name] at [Location]"

□ 2. MODE CRÉATIF DÉVERROUILLÉ (v9.6.14)
    - Le mode Créatif est maintenant AUTORISÉ avec removalPoints
    - Utilise GENERATIVE FILL pour reconstruire les zones supprimées
    - Permet: suppression de vêtements, objets complexes, personnes
    - L'IA hallucine de manière créative pour remplir le vide

□ 3. AJOUTER une exception explicite au SCENE_LOCK
    - SCENE_LOCK interdit toute modification du background
    - Magic Eraser a besoin de modifier le background pour inpainter
    - Exception: "For removal areas ONLY, background modification is AUTHORIZED"
```

**Fichiers OBLIGATOIRES pour une nouvelle fonctionnalité spatiale:**

| Fichier | Modification |
|---------|--------------|
| `src/components/[NouvelOutil].tsx` | Composant UI (marqueurs, sélection zone) |
| `src/pages/Upload.tsx` | Intégration + logique de verrouillage |
| `_shared/aiClient.ts` | Passer les données à Gemini pour traduction sémantique |
| `_shared/promptGenerator.ts` | Directive d'exécution dans buildFaithfulPrompt |
| `supabase/functions/analyze-image/index.ts` | Extraction du body + passage à aiClient |

**Pattern UI v9.6.14 (DÉVERROUILLÉ):**
```typescript
// Dans Upload.tsx - Removal points n'affectent plus le mode
<DualModeSelector
  currentMode={renderMode}  // Pas de forçage
  currentIntensity={enhancementMode}
  onModeSelect={(mode, intensity) => {
    setRenderMode(mode);  // Libre choix Faithful/Creative
    setEnhancementMode(intensity);
  }}
/>
// Note: removalPoints est passé à buildCreativeEngine pour GENERATIVE FILL
```

**Pattern d'injection promptGenerator.ts:**
```typescript
// Exception chirurgicale au SCENE_LOCK
const hasRemovalPoints = removalPoints && removalPoints.length > 0;
if (hasRemovalPoints) {
  MAGIC_ERASER_DIRECTIVE = `
🎯 SURGICAL REMOVAL (MAGIC ERASER):
EXCEPTION TO SCENE_LOCK: For removal areas ONLY, background modification is AUTHORIZED.
// ... directives de suppression ...
`.trim();
}
```

---

### 📋 CHECKLIST UNIVERSELLE AVANT COMMIT (Extension)

```
□ PHASE 1: FICHIERS
  □ Tous les fichiers obligatoires modifiés?
  □ Imports ajoutés dans les fichiers qui en ont besoin?
  □ Exports créés pour les nouvelles constantes/fonctions?

□ PHASE 2: INTÉGRATION MOTEURS
  □ Nouvelle logique intégrée DANS buildFaithfulPrompt ou buildCreativeEngine?
  □ Pas d'injection externe (LOI UNICITÉ respectée)?
  □ Routing conditionnel correct (catégorie, framing, etc.)?

□ PHASE 3: FRONTEND
  □ Traductions 6 langues dans translations.ts?
  □ Mappings dans categoryMappings.ts?
  □ Option visible dans les dropdowns UI?

□ PHASE 4: DOCUMENTATION
  □ GLOW_UP_SYSTEM_ARCHITECTURE.md mis à jour?
  □ PROMPT_UNIVERSAL_INSTRUCTIONS.md mis à jour si nouvelle règle?

□ PHASE 5: AUDIT
  □ TypeScript compile sans erreur (npx tsc --noEmit)?
  □ Pas de [object Object] ou undefined dans les prompts?
  □ Test manuel si applicable?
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
8. AUDIT POST-MODIFICATION (voir ci-dessous) ← NOUVEAU
```

---

## 🔍 AUDIT POST-MODIFICATION OBLIGATOIRE (v6.4.0+)

**🚨 RÈGLE ABSOLUE:** Après CHAQUE travail effectué, réaliser un audit de vérification AUTOMATIQUE.

### Checklist d'Audit (à exécuter systématiquement)

```
□ 1. INCOHÉRENCES
   - Grep les termes clés modifiés dans TOUS les fichiers connexes
   - Vérifier que la même logique n'est pas définie différemment ailleurs
   - Exemples: allowBackgroundReplace, isBackgroundFocus, etc.

□ 2. CONFLITS
   - Vérifier qu'aucune règle contradictoire n'existe
   - Chercher les patterns comme "50/50", "REPLACE", "PRESERVE" qui pourraient entrer en conflit
   - S'assurer que les permissions (mode × intensité) sont cohérentes

□ 3. DUPLICATIONS
   - Vérifier que la logique ajoutée n'existe pas déjà ailleurs
   - Exemples: contextualDerivatives.ts vs promptGenerator.ts pour les backgrounds
   - Si duplication détectée: FUSIONNER ou DÉLÉGUER à un seul fichier

□ 4. CONNEXIONS
   - Vérifier que les imports/exports sont corrects
   - S'assurer que les fonctions modifiées sont appelées aux bons endroits
   - Tracer le flux: Frontend → Backend → Prompt Generation

□ 5. ZONES D'OMBRE
   - Identifier les cas edge non couverts
   - Vérifier les conditions nullables (variable?.toLowerCase())
   - S'assurer que tous les dérivés/modes/intensités sont gérés
```

### Commandes d'Audit Type

```bash
# Vérifier les incohérences sur un terme
grep -r "TERME_CLÉ" --include="*.ts" --include="*.tsx"

# Vérifier les duplications de logique
grep -r "LOGIQUE_PATTERN" --include="*.ts" | head -20

# Vérifier les connexions (imports)
grep -r "import.*FICHIER_MODIFIÉ" --include="*.ts"
```

### Format du Rapport d'Audit

```
## ✅ RAPPORT D'AUDIT

### 1. [Catégorie] - [STATUS: COHÉRENT/CONFLIT/DUPLICATION]
| Fichier | Logique | Connexion |
|---------|---------|-----------|
| fichier1.ts | description | ✅/❌ |

### Conclusion
- Incohérences: X trouvées / corrigées
- Conflits: X trouvés / résolus
- Duplications: X trouvées / fusionnées
- Connexions: Toutes vérifiées ✅
```

### 🔄 Processus de Résolution (si problèmes détectés)

```
ÉTAPE 1: IDENTIFIER les problèmes
   → Lister clairement chaque incohérence/conflit/duplication

ÉTAPE 2: PROPOSER DES PLANS DE RÉSOLUTION ← OBLIGATOIRE
   ⚠️ MINIMUM 2 PLANS par problème détecté

   Format:
   ┌─────────────────────────────────────────────────────────────┐
   │ PROBLÈME 1: [Description de l'incohérence/conflit]         │
   ├─────────────────────────────────────────────────────────────┤
   │ 🏆 PLAN A (RECOMMANDÉ): [Solution]                         │
   │    → Recommandé car: [justification]                       │
   │    Risque de régression: Faible/Moyen/Élevé                │
   ├─────────────────────────────────────────────────────────────┤
   │ PLAN B: [Alternative]                                       │
   │    Risque de régression: Faible/Moyen/Élevé                │
   └─────────────────────────────────────────────────────────────┘

ÉTAPE 3: QUESTIONNER l'utilisateur
   → "J'ai détecté X problèmes. Voici mes plans de résolution:"
   → Présenter les plans pour CHAQUE problème
   → Attendre validation AVANT de corriger

ÉTAPE 4: PLANIFIER avec l'utilisateur
   → Discuter les priorités de correction
   → Identifier les risques de régression
   → Valider l'ordre d'exécution

ÉTAPE 5: RÉSOUDRE (après validation)
   → Implémenter les corrections validées
   → Vérifier qu'aucune régression n'est introduite

ÉTAPE 6: RE-AUDIT
   → Relancer l'audit pour confirmer 100% résolu
```

**⚠️ INTERDIT:** Résoudre les problèmes d'audit sans consultation utilisateur.

---

## 📦 COMMIT + PUSH AUTOMATIQUE POST-AUDIT (v6.4.0+)

**🚨 RÈGLE ABSOLUE:** Une fois l'audit complété à 100%, créer un commit ET push automatiquement. **NE JAMAIS DEMANDER** - toujours exécuter directement.

### Conditions pour le Commit Automatique

```
□ Audit complété à 100%:
   - Incohérences: 0 restantes (toutes corrigées)
   - Conflits: 0 restants (tous résolus)
   - Duplications: 0 restantes (toutes fusionnées)
   - Connexions: Toutes vérifiées ✅
   - Zones d'ombre: Toutes couvertes

□ Documentation mise à jour:
   - GLOW_UP_SYSTEM_ARCHITECTURE.md incrémenté
   - Changements documentés avec version
```

### Procédure de Commit

```bash
# 1. Vérifier les fichiers modifiés
git status

# 2. Ajouter les fichiers modifiés
git add [fichiers modifiés]

# 3. Créer le commit avec message structuré
git commit -m "$(cat <<'EOF'
vX.Y.Z: [Titre court du changement]

## Changements
- [Liste des modifications principales]

## Fichiers modifiés
- fichier1.ts: [description]
- fichier2.tsx: [description]

## Audit ✅
- Incohérences: 0
- Conflits: 0
- Duplications: 0
- Connexions: OK

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
)"

# 4. Push automatique (NE JAMAIS DEMANDER)
git push origin main
```

**⚠️ INTERDIT:** Demander "Voulez-vous push?" - TOUJOURS push automatiquement après commit.

---

## 📋 MISE À JOUR DES DOCUMENTS DE SUGGESTIONS (v8.0.14+)

**🚨 RÈGLE ABSOLUE:** Après implémentation d'une suggestion issue d'un document de roadmap/suggestions, TOUJOURS mettre à jour ce document pour marquer la suggestion comme complétée.

### Documents concernés

Tout fichier contenant des listes de suggestions à implémenter:
- `FLUX_COMPLET_FAITHFUL_VS_CREATIVE.txt` (suggestions de fusion/simplification)
- Tout fichier `*_ROADMAP.md` ou `*_SUGGESTIONS.txt`
- Tout document avec une matrice de priorité de features

### Procédure Obligatoire

```
□ 1. IDENTIFIER le document source de la suggestion
   → Quel fichier contenait la recommandation implémentée?

□ 2. METTRE À JOUR la matrice/liste avec:
   → Ajouter colonne "Statut" si absente
   → Marquer ✅ + numéro de version (ex: "✅ v8.0.14")
   → Mettre ⏳ Pending pour les items non faits

□ 3. METTRE À JOUR les recommandations textuelles:
   → Préfixer avec ✅ les items complétés
   → Ajouter "- FAIT vX.Y.Z" à la fin de la ligne

□ 4. INCLURE le document dans le commit
   → git add [document_suggestions.txt]
```

### Exemple de Mise à Jour

```
AVANT:
| # | Suggestion              | Priorite |
| 1 | AVOID_SECTION Creative  | P1       |

RECOMMANDATION:
- Implementer #1 (AVOID_SECTION)

APRÈS:
| # | Suggestion              | Priorite | Statut     |
| 1 | AVOID_SECTION Creative  | P1       | ✅ v8.0.14 |

RECOMMANDATION:
- ✅ Implementer #1 (AVOID_SECTION) - FAIT v8.0.14
```

**POURQUOI:** Permet de tracker la progression, évite de ré-implémenter des features déjà faites, et donne une vue claire de l'état du projet.

---

### Exemple de Message de Commit

```
v6.4.0: Pro Retouching Techniques + Faithful Background Lock

## Changements
- V1: Luminosity Masking (5 zones) - toujours actif
- V2: Dodge & Burn + Luminosity Masking - WOW effect
- Background: Strictement verrouillé en Faithful (sauf focus Background)
- DERIVATIVE CONTEXT: Zones prioritaires par dérivé

## Fichiers modifiés
- _shared/promptGenerator.ts: V1/V2 refonte, BACKGROUND RULE
- PROMPT_UNIVERSAL_INSTRUCTIONS.md: Audit obligatoire
- GLOW_UP_SYSTEM_ARCHITECTURE.md: Documentation v6.4.0

## Audit ✅
- Incohérences: 0
- Conflits: 0
- Duplications: 1 → corrigée
- Connexions: OK

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
```

---

## 🧹 SANITIZER RULES - v6.8.0 (Mise à jour Zone System)

### Règle Obligatoire: Sanitizer pour les Prompts Gemini

Toute modification touchant aux prompts envoyés à Gemini/Nano Banana DOIT respecter les règles du sanitizer définies dans `promptGenerator.ts`.

### ❌ FEAR TERMS BLACKLIST (Termes Interdits - CAUSE DE MÉDIOCRITÉ)

Ces termes causent la paralysie de l'IA (under-enhancement) et doivent être **BANNIS** du vocabulaire système :
TERMES INTERDITS (Blacklist Stricte):
conservative → Déclenche sous-amélioration
under-enhance → Explicitement sous-améliorer
minimal change → Empêche amélioration significative
barely → Réduit la confiance de l'IA
don't touch → Préservation absolue = aucune amélioration
leave as-is → Préservation absolue
keep original lighting → ENNEMI #1 du Semantic Relighting
preserve original lighting → Variante ENNEMI #1
original lighting → À retirer du contexte lighting
slight (sauf colorimétrie) → Réduit l'impact
subtle preservation → Contradiction (subtle + preserve)
no enhancement needed → Dit à l'IA de ne rien faire
avoid changes → Peur du changement
minimize changes → Réduit l'impact
code
Code
### ✅ PRESERVE → LOCK Replacement (Chirurgie Sémantique)

"Preserve" est ambigu (préserver pixels vs préserver identité).
"LOCK" est chirurgical: verrouille des éléments spécifiques tout en permettant l'optimisation autour.
❌ "Preserve the image" → SUPPRIMER (trop large)
❌ "Preserve lighting" → SUPPRIMER (on re-éclaire)
❌ "Preserve original" → SUPPRIMER (trop large)
✅ "Preserve bone structure" → "LOCK bone structure"
✅ "Preserve identity" → "LOCK identity"
✅ "Preserve skin tone" → "LOCK skin tone"
✅ "Preserve clothing hue" → "LOCK clothing luminance"
code
Code
### 🎯 WHITELIST (Termes Techniques Autorisés - NE PAS STRIPPER)

Le Sanitizer ne doit JAMAIS supprimer ces termes techniques, car ils sont la base du **Zone System** et du **Creative Engine**.
WHITELISTED (DOIT PASSER LE SANITIZER):
Laplacian, Deconvolution, High-frequency, Frequency Separation
Zone System, D65, D50, Split Toning, Micro-contrast
RGB values (RGB: +12, +6, -4)
Percentages (+15%, -8%)
Luminance zones (0-25%, 25-75%, 75-100%)
Dodge, Burn, Curves, Levels, Clarity, Vibrance
Volumetric, Key Light, Rim Light, Fill Light, Kicker
Photometric, Transmissive, Subsurface Scattering
Gradient, Linear, Radial
code
Code
### 📋 Checklist Sanitizer Avant Commit
□ Aucun terme de la FEAR TERMS BLACKLIST présent?
□ Les "preserve" génériques convertis en "LOCK" spécifiques?
□ Les termes techniques WHITELIST (RGB, %, Light names) passent le regex?
□ Pas de termes français dans le prompt final?
□ Pas d'orphan prepositions ("with .", "without .")?
---

**⚠️ RAPPEL:** Ce fichier doit être lu AU DÉBUT de chaque session de modification.

---

## 🧠 LE MODÈLE MENTAL (L'ARCHITECTE & LE CHEF DE CHANTIER)

Pour comprendre ce système, visualise ce flux de travail. **Si tu brises cette chaîne, le résultat est médiocre.**

### LES RÔLES :

| Acteur | Rôle | Analogie |
|--------|------|----------|
| **GEMINI** | L'Architecte | Il analyse et fait le plan (`coherentPrompt`). Il donne un diagnostic ("C'est flou, c'est sombre"). **Ce n'est pas lui qui peint.** |
| **NANO BANANA** | L'Ouvrier | Il peint l'image pixel par pixel. Il est très obéissant mais a besoin d'ordres précis. |
| **enhance-image (Toi)** | Le Chef de Chantier | C'est l'étape critique. Si tu donnes le plan de l'Architecte directement à l'Ouvrier, il fera n'importe quoi. **Tu dois traduire le plan en Instructions Techniques Blindées.** |

### LE FLUX MILLISECONDE PAR MILLISECONDE :

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 1️⃣ LA RÉCEPTION (Matière Première)                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ Gemini envoie : "Photo sombre, bruit numérique." (Observation).         │
│ C'est un DIAGNOSTIC, pas une commande.                                  │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 2️⃣ L'ASSEMBLAGE (La Sauce Secrète)                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ Si FAITHFUL (Restauration) :                                            │
│   → Tu construis une ARMURE.                                            │
│   → Tu ajoutes les verrous ("TOUCHE PAS AUX OS")                        │
│   → Tu ajoutes la recette ("V1 : Chauffe les ombres")                   │
│   → Tu envoies : "LOCK BONES. APPLY V1 STYLE. SUR CETTE IMAGE: [Gemini]"│
│                                                                         │
│ Si CREATIVE (Transformation) :                                          │
│   → Tu utilises Gemini comme base, mais tu réécris tout via CreativeEngine│
│   → Tu configures le Moteur ("Intensité 0.85")                          │
│   → Tu injectes le Dérivé ("LinkedIn")                                  │
│   → Tu génères les ordres ("CHANGE LE FOND. RELIGHTING SOFTBOX.")       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 3️⃣ LE DOUANIER (Sanitizer)                                              │
├─────────────────────────────────────────────────────────────────────────┤
│ Avant que le texte ne sorte, il passe le portique.                      │
│ → Il TUE les mots interdits ("Barely", "Conservative")                  │
│ → Il CORRIGE les bugs ([object Object])                                 │
│ → Il VIRE le blabla inutile                                             │
│ → Il ne laisse passer que des ORDRES SECS                               │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ 4️⃣ L'ENVOI (Le Rendu)                                                   │
├─────────────────────────────────────────────────────────────────────────┤
│ Nano Banana reçoit ce "Super-Prompt" nettoyé.                           │
│ Sans ton système intermédiaire, il serait PERDU.                        │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ PROTOCOLE D'ASSEMBLAGE PROMPT (ANTI-FRANKENSTEIN)

**Objectif :** Empêcher la création de prompts "Mille-feuilles" contenant des instructions contradictoires, des doublons ou du code legacy.

### RÈGLE 1 : L'ASSIGNATION UNIQUE (NO +=)

Dans `enhance-image/index.ts` (ou tout assembleur final), l'utilisation de l'opérateur `+=` pour construire le prompt principal est **STRICTEMENT INTERDITE**.

```typescript
// ❌ INTERDIT (Patchwork) :
let prompt = basePrompt;
if (creative) prompt += creativeRules;     // 🚨 DANGER : Risque de doublons
if (derivative) prompt += derivativeRules; // 🚨 DANGER : Risque de conflit

// ✅ OBLIGATOIRE (Source de Vérité Unique v8.0) :
// FAITHFUL:
variantPrompt = buildFaithfulPrompt({...}); // Une seule fonction, tout dedans

// CREATIVE:
const engine = buildCreativeEngine({...});  // Le moteur gère toute la logique interne
variantPrompt = engine.fullDirective;       // Une seule assignation propre
```

### RÈGLE 2 : L'ENCAPSULATION TOTALE

Si une logique (ex: Outfit, Lighting, Safety) dépend du contexte, elle doit être calculée **À L'INTÉRIEUR** du Moteur (`buildFaithfulPrompt`, `buildCreativeEngine` ou `signatureBlend`), **jamais ajoutée comme une verrue externe** dans le fichier principal.

**Pourquoi ?** Si l'Outfit est ajouté à l'extérieur, il ne "sait" pas que le Moteur a décidé d'un fond "Plage", et il risque d'injecter "Costume".

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ❌ MAUVAIS : Logique externe                                            │
├─────────────────────────────────────────────────────────────────────────┤
│ const engine = buildCreativeEngine({...});                              │
│ variantPrompt = engine.fullDirective;                                   │
│ if (outfit) variantPrompt += outfitSection;  // VERRUE EXTERNE          │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│ ✅ BON : Logique encapsulée                                             │
├─────────────────────────────────────────────────────────────────────────┤
│ const engine = buildCreativeEngine({...});  // Outfit calculé DEDANS    │
│ variantPrompt = engine.fullDirective;       // Tout est inclus. FIN.    │
└─────────────────────────────────────────────────────────────────────────┘
```

### RÈGLE 3 : LA LOI DU REMPLACEMENT (KILL ON SIGHT)

Dès qu'une nouvelle logique est implémentée (ex: `CreativeEngine`), toute ancienne logique remplissant une fonction similaire (ex: `generateContextualDerivativePrompt`) doit être **PHYSIQUEMENT SUPPRIMÉE** du fichier d'appel.

```
⛔ Pas de code commenté.
⛔ Pas de "au cas où".
⛔ Si le nouveau Moteur est actif, l'ancien Code doit MOURIR à l'instant T.
```

### RÈGLE 4 : TYPE SAFETY & SANITIZATION

Avant tout envoi à l'API, une double vérification est **obligatoire** :

```typescript
// 1. Regex Check : Vérifier l'absence de bugs
if (finalPrompt.includes('[object Object]')) {
  finalPrompt = finalPrompt.replace(/\[object Object\]/g, '');
}
if (finalPrompt.includes('undefined')) {
  finalPrompt = finalPrompt.replace(/undefined/g, '');
}

// 2. Sanitizer : Dernière étape OBLIGATOIRE (dans aiClient.ts)
const cleanPrompt = sanitizePromptForGeneration(finalPrompt, renderMode);
// → Envoyer cleanPrompt à l'API, JAMAIS finalPrompt directement
```

### 📋 CHECKLIST ANTI-FRANKENSTEIN (Avant Commit)

```
□ ZÉRO += dans l'assemblage du prompt principal ?
□ Toute logique contextuelle est ENCAPSULÉE dans le Moteur ?
□ Aucun code legacy commenté "au cas où" ?
□ sanitizePromptForGeneration() est la DERNIÈRE étape avant envoi ?
□ Regex check pour [object Object] et undefined présent ?
```

---

## 🧠 RÈGLE 5 : GEMINI INTELLIGENCE INTEGRATION (v8.0.3)

**Objectif:** L'intelligence de Gemini (global context + recipe-specific instructions) doit être intégrée **À L'INTÉRIEUR** des moteurs, jamais en injection externe.

### Paramètres Obligatoires

| Paramètre | Source | Destination |
|-----------|--------|-------------|
| `recipeContext` | `strategy.description \|\| strategy.rationale` | buildFaithfulPrompt + buildCreativeEngine |
| `coherentPrompt` | `currentStrategy.coherentPrompt` | buildFaithfulPrompt (déjà existant) + buildCreativeEngine (NEW) |

### Structure des Sections Gemini

```typescript
// FAITHFUL MODE - Section GEMINI_RECIPE
🎯 GEMINI RECIPE (Variant-Specific Instruction):
${recipeContext}

// CREATIVE MODE - Sections GEMINI_GUIDANCE + CONTEXT
🎯 GEMINI GUIDANCE (Variant-Specific Instruction):
${recipeContext}

📸 CONTEXT (Gemini Analysis):
${coherentPrompt}
```

### ❌ INTERDIT (Injection Externe)

```typescript
// ❌ MAUVAIS : Gemini data ajoutée APRÈS le moteur
const engine = buildCreativeEngine({...});
variantPrompt = engine.fullDirective;
variantPrompt += `\n\nGemini says: ${recipeContext}`; // 🚨 VERRUE EXTERNE
```

### ✅ OBLIGATOIRE (Intégration Interne)

```typescript
// ✅ BON : Gemini data passée AU MOTEUR
const engine = buildCreativeEngine({
  ...params,
  recipeContext: recipeInstructions,  // Intégré dedans
  coherentPrompt: safeCoherentPrompt  // Intégré dedans
});
variantPrompt = engine.fullDirective; // Tout est inclus. FIN.
```

### 📋 CHECKLIST GEMINI INTEGRATION

```
□ recipeInstructions extrait de strategy.description || strategy.rationale ?
□ recipeContext passé à buildFaithfulPrompt ?
□ recipeContext + coherentPrompt passés à buildCreativeEngine ?
□ Aucune injection externe de Gemini data après le moteur ?
```

---

## 🚶 RÈGLE 6 : LOGIQUE DE POSE (SÉPARATION STRICTE FAITHFUL/CREATIVE) - v9.0.12b

**🚨 RÈGLE CARDINALE:** La gestion de la POSE est STRICTEMENT DIFFÉRENTE entre les deux modes. Ne JAMAIS confondre.

### 🎯 CATÉGORIES APPLICABLES (RESTRICTION v9.0.12b)

**POSE s'applique UNIQUEMENT aux sujets vivants (humains + animaux) :**

```
┌─────────────────────────────────────────────────────────────────────────┐
│ CATÉGORIES AVEC POSE (isPosableCategory = true)                         │
├─────────────────────────────────────────────────────────────────────────┤
│ ✅ HUMAINES: selfie, portrait, couple, group, fashion, headshot, beauty │
│ ✅ ANIMALES: pet, animal                                                 │
├─────────────────────────────────────────────────────────────────────────┤
│ CATÉGORIES SANS POSE (isPosableCategory = false)                        │
├─────────────────────────────────────────────────────────────────────────┤
│ ❌ OBJETS: product, object, tech                                         │
│ ❌ NOURRITURE: food, cuisine, dish                                       │
│ ❌ ARCHITECTURE: real estate, interior, building                         │
│ ❌ AUTRES: art, nature, landscape                                        │
└─────────────────────────────────────────────────────────────────────────┘
```

**CODE DE VÉRIFICATION (v9.0.12b):**
```typescript
const isPosableCategory =
  ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => category.toLowerCase().includes(h)) ||
  category.toLowerCase().includes('pet') ||
  category.toLowerCase().includes('animal');

// POSE_LOCK / POSE_FLEX / DYNAMIC POSE s'activent SEULEMENT si isPosableCategory = true
```

**⚠️ POURQUOI:** Les objets, produits et nourriture n'ont pas de "pose" - ils sont inanimés. Injecter des directives POSE crée de la confusion pour le modèle AI.

### MODE FAITHFUL = VERROUILLAGE TOTAL (100% STATIQUE)

Dans `buildFaithfulPrompt` et ses sous-composants (V1-V4, signatureBlend) :

```
┌─────────────────────────────────────────────────────────────────────────┐
│ FAITHFUL MODE : POSE_LOCK ABSOLU                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ Intensité SUBTLE   : POSE_LOCK ✅                                       │
│ Intensité BALANCED : POSE_LOCK ✅                                       │
│ Intensité INTENSE  : POSE_LOCK ✅                                       │
├─────────────────────────────────────────────────────────────────────────┤
│ Directive OBLIGATOIRE :                                                 │
│ "POSE LOCK: STRICTLY PRESERVE original body position, head angle,      │
│  and gesture. NO movement authorized."                                  │
└─────────────────────────────────────────────────────────────────────────┘
```

**⛔ INTERDIT:** Introduire "Dynamic Pose" ou "Pose Adjustment" en Faithful, quelle que soit l'intensité.

### MODE CREATIVE = VERROUILLAGE CONDITIONNEL

Dans `buildCreativeEngine` (Moteurs 1, 2, 3) :

```
┌─────────────────────────────────────────────────────────────────────────┐
│ CREATIVE MODE : LOGIQUE CONDITIONNELLE                                  │
├─────────────────────────────────────────────────────────────────────────┤
│ MOTEUR 1 (SUBTLE) : POSE_LOCK forcé                                     │
│   → "Strictly preserve original pose"                                   │
├─────────────────────────────────────────────────────────────────────────┤
│ MOTEUR 2 & 3 (BALANCED / INTENSE) :                                     │
│   PAR DÉFAUT : POSE_UNLOCK                                              │
│   → "Dynamic Pose: Allow natural movement and better posture"           │
│                                                                         │
│   EXCEPTION DE SÉCURITÉ (Framing):                                      │
│   if (framing === 'face-only' || framing === 'closeup') {               │
│       poseDirective = "POSE LOCK: Preserve head angle for close-up";    │
│   } else {                                                              │
│       poseDirective = "DYNAMIC POSE: Improve stance and angle";         │
│   }                                                                     │
└─────────────────────────────────────────────────────────────────────────┘
```

### 📋 CHECKLIST POSE AVANT COMMIT

```
□ POSE directives UNIQUEMENT pour isPosableCategory (humains/animaux) ?
□ FAITHFUL : POSE_LOCK dans TOUTES les intensités (V1-V4) ?
□ CREATIVE SUBTLE : POSE_LOCK forcé ?
□ CREATIVE BALANCED/INTENSE : POSE_UNLOCK par défaut ?
□ EXCEPTION face-only/closeup gérée en CREATIVE ?
□ Aucun "Dynamic Pose" en mode FAITHFUL ?
□ Objects/Food/Products : AUCUNE mention de "pose" ?
```

### ❌ ERREURS À NE JAMAIS RÉPÉTER

```
❌ MAUVAIS: POSE_FLEX en Faithful Intense (confusion avec Creative)
✅ CORRECT: Faithful = 100% statique, Creative = dynamique conditionnel

❌ MAUVAIS: Même logique POSE pour Faithful et Creative
✅ CORRECT: Séparation stricte des deux modes

❌ MAUVAIS: POSE_UNLOCK en Creative face-only (risque de déformation)
✅ CORRECT: Exception de sécurité pour les cadrages serrés
```

---

## 🐾 RÈGLE 7 : ANIMAL BIOMETRIC LOCK (Protection Identité Animale) - v9.0.13

**🚨 RÈGLE CARDINALE:** Les animaux perdent leur identité en Faithful mode car les verrous humains (os du visage) ne s'appliquent pas à leur morphologie.

### PROBLÈME RÉSOLU

```
┌─────────────────────────────────────────────────────────────────────────┐
│ AVANT v9.0.13: BIOMETRIC_LOCK humain pour TOUTES les catégories        │
│                                                                         │
│ • Zygomatic arch, Mandibular angle, IPD = termes HUMAINS               │
│ • Un chat flou → devient un chat DIFFÉRENT (race, couleur, pose)       │
│ • Aucune protection pour: museau, oreilles, patterns de fourrure       │
└─────────────────────────────────────────────────────────────────────────┘
```

### SOLUTION: BIOMETRIC LOCK ADAPTÉ PAR ESPÈCE

```typescript
// buildFaithfulPrompt (L1341-1372)
const isAnimalCategoryBio = catLower.includes('pet') || catLower.includes('animal');

const BIOMETRIC_LOCK = isAnimalCategoryBio
  ? ANIMAL_BIOMETRIC_LOCK   // 🐾 Morphologie animale
  : HUMAN_BIOMETRIC_LOCK;   // 🦴 Osteologie humaine
```

### ANIMAL_BIOMETRIC_LOCK (Contenu)

```
🐾 ANIMAL_BIOMETRIC_LOCK (SACRED - v9.0.13):
• STRICT MORPHOLOGY LOCK: Preserve EXACT snout length, ear shape/position, eye placement.
• BREED IDENTITY: Do NOT change breed. A tabby stays a tabby.
• FUR PATTERN LOCK: Markings are ID. Stripes, spots, patches = PIXEL-PERFECT.
• EYE COLOR: Lock original iris color. No brightening, no color shift.
• POSE FREEZE: Keep original body position, head tilt, limbs EXACTLY.
• FORBIDDEN: Breed mixing, pattern alteration, snout reshaping, ear repositioning.
• If unclear features (blur), PRESERVE AMBIGUITY. Do NOT invent details.
```

### SMART_RESTORATION_LOCK (Restauration Intelligente - PAS Conservation du Flou)

```
🔬 SMART_RESTORATION_LOCK (v9.0.13b - HIGH-FIDELITY DEBLUR):
• DEBLUR STRATEGY: High-Fidelity Restoration. Sharpen and recover details AGGRESSIVELY.
• CONSTRAINT: Every reconstructed feature must ALIGN PERFECTLY with original blurred pixels.
• Do NOT move features. Do NOT change gaze direction. Do NOT shift eye position.
• REVEAL the true underlying subject - do NOT generate a new one.
• Reconstructed snout, ears, eyes must occupy the SAME pixel locations as source.
• GOAL: Sharp version of THIS animal, not a sharp version of A SIMILAR animal.
```

**⚠️ IMPORTANT:** On veut RESTAURER l'image, pas "respecter le flou". L'IA doit reconstruire agressivement MAIS en alignant parfaitement avec les pixels originaux.

### 📋 CHECKLIST ANIMAL AVANT COMMIT

```
□ isAnimalCategoryBio détecte correctement 'pet' et 'animal' ?
□ ANIMAL_BIOMETRIC_LOCK activé si isAnimalCategoryBio = true ?
□ HUMAN_BIOMETRIC_LOCK activé si isAnimalCategoryBio = false ?
□ SMART_RESTORATION_LOCK inclus dans sections[] pour animaux ?
□ Logs "[FaithfulEngine] 🐾 ANIMAL_BIOMETRIC_LOCK" présents ?
□ Logs "[FaithfulEngine] 🔬 SMART_RESTORATION_LOCK" présents ?
```

---

---

## 🧠 RÈGLE 8 : MÉTHODOLOGIE 30→3 (Décision Architecturale Optimale) - v9.1.0

**🚨 RÈGLE OBLIGATOIRE pour TOUTE mission non-triviale.**

### Principe

Avant de proposer un plan d'action, Claude DOIT générer mentalement **30 approches possibles** (combinant deep research web d'ingénierie/techniques si besoin), puis sélectionner et présenter uniquement les **3 meilleures** à l'utilisateur.

### Processus

```
ÉTAPE 1: DEEP RESEARCH (Silencieux)
  → Rechercher les best practices, patterns d'ingénierie, solutions existantes
  → Explorer les approches communautaires (GitHub, Stack Overflow, docs officielles)
  → Considérer les contraintes spécifiques du projet (architecture, performance, DX)

ÉTAPE 2: GÉNÉRATION MENTALE (30 plans)
  → Brainstormer 30 approches couvrant:
    • Solutions minimalistes vs architecturales
    • Patterns éprouvés vs innovations
    • Quick wins vs refactorings profonds
    • Approches frontend vs backend vs full-stack

ÉTAPE 3: FILTRAGE (30 → 3)
  → Critères de sélection:
    • Alignement avec l'architecture existante (GLOW_UP_SYSTEM_ARCHITECTURE.md)
    • Rapport effort/impact
    • Risque de régression (ZERO TOLERANCE)
    • Maintenabilité long terme
    • Performance et scalabilité

ÉTAPE 4: PRÉSENTATION (3 plans)
  → Format obligatoire:

  ┌─────────────────────────────────────────────────────────────┐
  │ 🏆 PLAN A (RECOMMANDÉ): [Titre]                             │
  │    Approche: [Description technique]                         │
  │    Avantages: ...                                           │
  │    Inconvénients: ...                                       │
  │    Effort: Faible/Moyen/Élevé | Impact: Faible/Moyen/Élevé │
  │    Fichiers touchés: [liste]                                 │
  │    → Recommandé car: [justification principale]              │
  ├─────────────────────────────────────────────────────────────┤
  │ PLAN B: [Titre]                                              │
  │    ... (même structure)                                      │
  ├─────────────────────────────────────────────────────────────┤
  │ PLAN C: [Titre]                                              │
  │    ... (même structure)                                      │
  └─────────────────────────────────────────────────────────────┘
```

### Quand appliquer

```
✅ OBLIGATOIRE pour:
  - Toute nouvelle feature ou système
  - Tout refactoring impactant 3+ fichiers
  - Tout choix d'architecture ou de pattern
  - Toute mission où plusieurs approches sont viables

❌ PAS NÉCESSAIRE pour:
  - Corrections de typos / bugs évidents / one-liners
  - Tâches avec instructions ultra-précises de l'utilisateur
  - Recherche / exploration pure (pas d'implémentation)
```

---

## 🛡️ RÈGLE 9 : STANDARDS MODERN TYPESCRIPT 2026 & REACT 19+ - v9.1.0

**🚨 RÈGLE OBLIGATOIRE pour TOUT code écrit ou modifié.**

### Principes Fondamentaux

```
1. MODERN TYPESCRIPT 2026 EXCLUSIVEMENT
   → Utiliser les features stables de TypeScript 5.x+
   → Satisfies operator, const type parameters, decorators natifs
   → Template literal types pour les strings typées
   → NoInfer<T>, NoUncheckedIndexedAccess quand pertinent

2. REACT 19+ PATTERNS OBLIGATOIRES
   → Server Components par défaut (si applicable)
   → use() hook pour les promesses et contextes
   → Actions et useActionState pour les formulaires
   → useOptimistic pour les UI optimistes
   → ref comme prop (plus besoin de forwardRef)
   → Cleanup functions dans les refs

3. PATTERNS OBSOLÈTES INTERDITS
   ❌ forwardRef → ✅ ref comme prop directe
   ❌ useContext(Ctx) → ✅ use(Ctx) (React 19)
   ❌ React.FC / React.FunctionComponent → ✅ function Component()
   ❌ enum → ✅ const object as const + type union
   ❌ namespace → ✅ modules ES
   ❌ any → ✅ unknown + type guards
   ❌ class components → ✅ function components
   ❌ PropTypes → ✅ TypeScript interfaces/types

4. CONCISION ET PERFORMANCE
   → Privilégier la concision sans sacrifier la lisibilité
   → Éviter le boilerplate inutile
   → Utiliser les patterns idiomatiques modernes
   → Préférer les one-liners quand la lisibilité est maintenue
   → Minimiser les re-renders avec les bons patterns React
```

### Checklist Avant Commit

```
□ Aucun pattern obsolète utilisé (forwardRef, React.FC, enum, any)?
□ Types stricts et inférés correctement?
□ Patterns React 19+ utilisés quand applicable?
□ Code concis et idiomatique?
□ Performance: pas de re-renders inutiles?
```

---

## RÈGLE 10 : AUDIT-DRIVEN QUALITY ANTICIPATION — VISER 100/100 ONE-SHOT

### Philosophie

> **Zéro retour en arrière.** Chaque mission doit être exécutée avec une anticipation 360° de son impact sur la qualité globale du système. Avant d'écrire la moindre ligne de code, tu dois mentalement auditer comment ton travail affecte CHAQUE dimension de l'audit UltraDeep, et viser le 100/100 sur chaque axe. Il n'y a pas de "on corrigera plus tard" — c'est maintenant ou jamais.

### Les 11 Dimensions d'Audit (Référence: AUDIT_ULTRADEEP_GLOW_UP_GENIUS.md)

| # | Dimension | Score Actuel | Objectif |
|---|-----------|-------------|----------|
| 1 | Vision & Architecture Système | 93/100 | **100/100** |
| 2 | Architecture Backend (_shared) | 85/100 | **100/100** |
| 3 | Type Safety & Contrats | 72/100 | **100/100** |
| 4 | Connectivité des Flux | 88/100 | **100/100** |
| 5 | Cohérence Inter-Modules | 80/100 | **100/100** |
| 6 | Code Mort & Dette Technique | 70/100 | **100/100** |
| 7 | Sécurité & Sanitization | 90/100 | **100/100** |
| 8 | Qualité Code | 78/100 | **100/100** |
| 9 | Documentation | 91/100 | **100/100** |
| 10 | Infrastructure & Résilience | 82/100 | **100/100** |
| 11 | Frontend & UX | 75/100 | **100/100** |

### Protocole Obligatoire : PRE-MISSION AUDIT SCAN

**AVANT chaque mission**, effectue mentalement ce scan en te posant ces 11 questions :

```
1. VISION & ARCHITECTURE
   → Ma modification respecte-t-elle l'architecture Dual-Mode (Faithful/Creative),
     le Quantum Scoring 16 critères, le Master Canvas Hub ?
   → Est-ce que j'introduis une incohérence architecturale ?

2. ARCHITECTURE BACKEND
   → Mes modules _shared sont-ils bien structurés, sans exports morts ?
   → Les Edge Functions suivent-elles le pattern établi (CORS, auth, error handling) ?
   → Pas de valeurs dupliquées entre modules ?

3. TYPE SAFETY & CONTRATS
   → ZÉRO `any` — chaque variable, paramètre, retour est typé strictement ?
   → Les interfaces couvrent tous les champs réels de l'API ?
   → Les génériques sont utilisés quand approprié ?

4. CONNECTIVITÉ DES FLUX
   → Le pipeline analyze→enhance→score reste fluide ?
   → Le SSE streaming fonctionne sans interruption ?
   → Les retry/fallback logic sont préservés ?

5. COHÉRENCE INTER-MODULES
   → Les patterns de null-safety sont uniformes partout ?
   → Les validations sont cohérentes entre frontend et backend ?
   → Les noms de variables/fonctions suivent les mêmes conventions ?

6. CODE MORT & DETTE TECHNIQUE
   → Ai-je supprimé tout code mort introduit ou découvert ?
   → Pas d'imports inutilisés, pas d'exports orphelins ?
   → Les God Components sont-ils décomposés quand je les touche ?
   → Pas de hooks morts ni de variables jamais lues ?

7. SÉCURITÉ & SANITIZATION
   → Input sanitization sur toute donnée utilisateur ?
   → Pas de secrets en dur, pas d'injection possible (SQL, XSS, command) ?
   → FEAR TERMS blacklist respectée dans les prompts ?
   → Auth vérifié sur chaque endpoint sensible ?

8. QUALITÉ CODE
   → Nommage clair et cohérent (camelCase fonctions, PascalCase composants) ?
   → Fonctions < 50 lignes, fichiers < 500 lignes quand possible ?
   → Patterns idiomatiques modernes (pas de forwardRef, pas de React.FC, pas d'enum) ?
   → DRY sans sur-abstraction ?

9. DOCUMENTATION
   → La doc d'architecture reflète-t-elle mes changements ?
   → Les JSDoc sont présents sur les fonctions publiques complexes ?
   → Les PROMPT_UNIVERSAL_INSTRUCTIONS restent à jour ?

10. INFRASTRUCTURE & RÉSILIENCE
    → Error boundaries préservés et enrichis ?
    → Retry logic fonctionnelle ?
    → Monitoring/Sentry correctement intégré ?
    → Les Edge Functions ont leur config dans config.toml ?

11. FRONTEND & UX
    → Pas de God Component créé ou agrandi ?
    → useState minimisés (préférer useReducer si > 5 states liés) ?
    → Accessibilité (a11y) respectée ?
    → Performance : pas de re-renders inutiles, lazy loading quand pertinent ?
```

### Règle d'Or : ONE-SHOT EXCELLENCE

```
INTERDIT :
  ❌ "On corrigera le typage plus tard"
  ❌ "Je laisse ce any pour l'instant"
  ❌ "Le code mort sera nettoyé dans une autre PR"
  ❌ "La doc sera mise à jour après"
  ❌ "Ce God Component sera décomposé ultérieurement"

OBLIGATOIRE :
  ✅ Chaque mission AMÉLIORE au minimum 1 score d'audit
  ✅ Aucune mission ne DÉGRADE un score existant
  ✅ Si tu touches un fichier, tu le laisses MEILLEUR qu'avant
  ✅ Le code livré est PRODUCTION-READY, pas "prototype à revoir"
  ✅ Les 11 dimensions sont TOUTES considérées, pas seulement celle du scope
```

### Impact Attendu

En appliquant systématiquement ce protocole :
- Score global actuel : **82/100**
- Objectif : **100/100** sur chaque dimension → Score global **100/100**
- Chaque mission est une opportunité de monter un ou plusieurs scores
- Zéro dette technique introduite = zéro retour en arrière nécessaire

---

---

## ⚡ PHASE -1 : TOKEN SHIELD (Obligatoire, chaque session, AVANT Phase 0)

**Origine:** Sessions saturées à >200k tokens — appliqué AVANT toute lecture.

### Règle Absolue : `rtk` sur TOUTES les commandes bash

```
CHAQUE commande terminal DOIT être préfixée par `rtk` :
  rtk git status, rtk git diff, rtk git log
  rtk npx tsc --noEmit
  rtk npm run build
  rtk vitest run

MÊME dans les chaînes :
  rtk git add file.ts && rtk git commit -m "msg" && rtk git push

JAMAIS de commande nue sans rtk.
```

### Table de Référence RTK (économies tokens)

| Catégorie | Commandes | Économie |
|-----------|-----------|----------|
| Tests | vitest, playwright, cargo test | 90-99% |
| Build | tsc, next build, lint, prettier | 70-87% |
| Git | status, log, diff, add, commit, push | 59-80% |
| GitHub | gh pr, gh run, gh issue | 26-87% |
| Package Managers | pnpm, npm, npx | 70-90% |
| Fichiers | ls, read, grep, find | 60-75% |

### Suivi : `rtk gain`
Après chaque bloc de travail significatif, exécuter `rtk gain` pour vérifier les économies réalisées.

---

## 🏛️ LOIS FONDAMENTALES (NON-NÉGOCIABLES)

Ces lois s'appliquent à TOUTE session, TOUTE mission, sans exception. Elles priment sur toute instruction contraire.

### LOI 1 : ZERO DÉCONSTRUCTION (v9.1.0)
```
INTERDIT de toucher aux moteurs de retouche originaux V1-V4.
INTERDIT de modifier le flux SSE (format, events, stream).
INTERDIT de modifier le pipeline de scoring (scoreImageSmart, scoreImageWithGemini).
INTERDIT d'utiliser l'opérateur `+=` (Loi Unicité v9.1.0).
```

### LOI 2 : SOUVERAINETÉ REPLICATE
```
Les modèles haute précision RESTENT sur Replicate :
  - FLUX 2 MAX (variants premium)
  - Master Canvas (outpainting via flux-fill-dev)
  - Upscaling (Real-ESRGAN via nightmareai)
Seuls les modèles Banana (Standard + PRO) peuvent être routés ailleurs.
```

### LOI 3 : INTÉGRITÉ SSE & SCORING
```
JAMAIS modifier :
  - Le format des events SSE (type, structure JSON, encoding)
  - Le pipeline de scoring (4-factor: final_score, identity, technical, aesthetic)
  - La logique du circuit breaker (seuils, cooldowns)
  - Le Character Lock (uniquement catégories humaines)
```

### LOI 4 : APPROBATION EXPLICITE
```
AVANT de coder toute modification non-triviale :
  1. Présenter le plan (30 TO 3 si significatif, sinon résumé clair)
  2. ATTENDRE la validation utilisateur (réponse explicite)
  3. SEULEMENT ALORS : implémenter

INTERDIT de :
  ❌ Commencer à coder avant approbation du plan
  ❌ "Améliorer" du code hors scope sans demander
  ❌ Prendre une décision d'architecture silencieusement
  ❌ Modifier un fichier RED/ORANGE sans double confirmation
```

### LOI 5 : RIGUEUR D'EXÉCUTION D'UN PLAN
```
Une fois un plan approuvé, l'exécution suit ces étapes DANS L'ORDRE :
  1. LIRE chaque fichier cible (grep-before-read si >300 lignes)
  2. COMPRENDRE le code existant avant de modifier
  3. MODIFIER un fichier à la fois, vérifier la compilation après chaque modification
  4. VÉRIFIER la cascade (fichiers connexes impactés)
  5. tsc --noEmit = 0 erreurs AVANT de passer au fichier suivant
  6. NE PAS dévier du plan sans re-validation utilisateur

ANTI-PATTERNS :
  ❌ Modifier 5 fichiers d'un coup puis vérifier
  ❌ "Pendant que j'y suis" — ajouter des changements hors plan
  ❌ Sauter la vérification cascade "parce que c'est trivial"
  ❌ Ignorer une erreur tsc "temporaire"
```

---

## 🤖 AUTO-ACTIVATION DES SKILLS (Chaque session, sans demande utilisateur)

### Skills à activation AUTOMATIQUE

| Skill | Quand | Déclencheur |
|-------|-------|-------------|
| `glow-up-protocol` | DÉBUT de session | Toute session sur le projet Glow Up Genius |
| `glow-up-ui-patterns` | PENDANT la session | Tout edit sur `src/components/*.tsx`, Tailwind/CSS, useState/useEffect dans composant visuel |
| `skill-creator` (Step 6 Iterate) | FIN de session | Enrichir chaque skill utilisé + créer si nouveau pattern récurrent |
| `proactive-skill-capture` | FIN de session | Checklist finale de capture — confirmer qu'aucun pattern n'a été oublié |

### Skills à activation CONTEXTUELLE (selon le type de tâche)

| Skill | Déclencheur contextuel |
|-------|----------------------|
| `feature-connectivity-audit` | L'utilisateur dit qu'une feature "ne marche pas" / "ne s'affiche pas" |
| `critical-interface-audit` | Avant une nouvelle vague, ou quand quelque chose "marche mais semble off" |
| `ultra-deep-audit` | Demande d'audit complet, ou incertitude sur la qualité globale |
| `photo-research` | Recherche de photos stock / images before/after |
| `react-best-practices` | Toute optimisation React/performance frontend |
| `senior-backend` | Architecture backend, API design, DB optimization |
| `senior-frontend` | Architecture frontend, composants complexes |
| `webapp-testing` | Tests UI, vérification Playwright |

### Skills JAMAIS auto-activés (invocation utilisateur uniquement)

```
3d-web-experience, algorithmic-art, analytics-tracking, app-builder,
canvas-design, copywriting, frontend-design, marketing-psychology,
mobile-design, onboarding-cro, remotion, remotion-best-practices,
theme-factory, ui-design-system, ui-ux-pro-max, ux-researcher-designer,
viral-generator-builder
```

### Règle de non-pollution
```
Un skill activé qui n'ajoute PAS de valeur à la session en cours :
  → Le noter dans le bilan de fin de session (Step 3)
  → Si cela arrive ≥3 fois → mettre à jour sa description de déclenchement
```

---

## 📋 PHASE POST-SESSION : CHECKLIST DE FERMETURE (6 étapes, NON-NÉGOCIABLE)

Avant le commit final de toute session avec travail significatif. Aucune exception, y compris les micro-sessions.

### STEP 1 — TypeScript Zero Errors
```bash
rtk npx tsc --noEmit   # ou: node_modules/.bin/tsc --noEmit si rtk absent
```
Résultat requis : 0 erreurs. Si erreurs → corriger AVANT de continuer.

### STEP 2 — Mission Coverage Matrix Self-Check
```
Demander : "Cette session a-t-elle touché toutes les dimensions pertinentes ?"

13 DIMENSIONS :
  1. Backend (Edge Functions, API)
  2. Frontend (React, composants, state)
  3. Database (Supabase, RLS, migrations)
  4. Security (CORS, auth, injection, secrets)
  5. i18n (6 langues : en, fr, es, de, it, pt)
  6. UX (flow utilisateur, feedback, loading states)
  7. Performance (bundle size, API latency, renders)
  8. Skill Capture (patterns réutilisables identifiés)
  9. Anticipation (dette technique prévenue)
  10. Testing (tsc, vitest, manual verification)
  11. Documentation (MEMORY.md, architecture docs)
  12. Cost (API costs, token usage, Replicate vs Higgsfield)
  13. Observability (Sentry, console.log, monitoring)

Si une NOUVELLE dimension est découverte → l'ajouter immédiatement à cette liste.
```

### STEP 3 — Skill Utility Review (répondre explicitement)
```
Q1: Quels 1-3 skills ont eu un impact mesurable cette session ? Comment ?
Q2: Un skill activé sans ajouter de valeur ? (flag pour mise à jour description)
Q3: Un skill qui a ralenti ou induit en erreur ? → le corriger maintenant
```

### STEP 4 — Enrichissement Autonome des Skills
```
SANS ATTENDRE DE DEMANDE UTILISATEUR :
  1. Invoquer skill-creator (via Skill tool) → Step 6 (Iterate) sur chaque skill utilisé
  2. Pour chaque skill invoqué : relire son SKILL.md → nouveau pattern / edge case / "never do this" ?
     → Si oui : METTRE À JOUR le fichier immédiatement
  3. Session a produit un pattern non couvert par aucun skill ?
     → CRÉER un nouveau skill (filtre Pareto : récurrent ≥3 sessions ET économise >30 min)
  4. Confirmer dans l'output : "skill-creator enrichissement OK / skill créé: [nom] / aucun changement"
```

### STEP 5 — Mettre à jour MEMORY.md
```
Ajouter dans la section SESSION LOG :
  - Date + résumé 1 ligne de la session
  - Fixes importants (avec numéros de version)
  - Patterns découverts
  - Tout changement d'architecture
Vérifier que MEMORY.md reste < 150 lignes. Si dépassement → archiver dans SPRINT_HISTORY.md.
```

### STEP 6 — Commit
```
Uniquement si l'utilisateur le demande explicitement.
Format : type(scope): description courte
Exemples : fix(v20): Higgsfield routing, feat(scoring): new dimension
```

---

## 🗺️ PHASE 0 : ORDRE DE LECTURE CLARIFIÉ

```
ÉTAPE 1 : instructions.txt (mission courante — peut ne pas exister)
ÉTAPE 2 : PROMPT_UNIVERSAL_INSTRUCTIONS.md (ce fichier — 200 premières lignes suffisent si contexte limité)
ÉTAPE 3 : MEMORY.md (état courant, rules, audit API)
ÉTAPE 4 : CLAUDE.md (déjà chargé automatiquement — vérifier les auto-protocols)

SI un fichier n'existe pas → le signaler mais continuer sans bloquer.
NE PAS chercher GLOW_UP_SYSTEM_ARCHITECTURE.md s'il n'existe pas — MEMORY.md le remplace.
```

---

**🔒 VERSION:** v11.3.0 - V28.0 Weight-Tiered Vocabulary Gating + V28.1 Refinement Surgical Fix
**📅 Dernière mise à jour:** 2026-04-17

### V28.0 — Weight-Tiered Vocabulary Gating (2026-04-17)
**Problème**: 10% cyberpunk + 90% selfie → résultat ~70% cyberpunk. Les labels `[X%]` dans le prompt n'affectent pas le poids visuel — des mots spécifiques ("FROST LOCK", "neon") écrasent des mots génériques ("natural", "soft") quel que soit le pourcentage.
**Solution**: Contrôle de la QUANTITÉ de vocabulaire injecté par tier de poids.
**Constantes** (`signatureBlend.ts`): `WEIGHT_TIER = { DOMINANT: 55, SIGNIFICANT: 30, ACCENT: 15 }` + `getWeightTier()`
**Fichiers modifiés**:
- `signatureBlend.ts`: WEIGHT_TIER + getWeightTier() exports
- `faithfulEngine.ts:1255-1285`: Mandate gating — TRACE=skip, ACCENT=condensed, DOMINANT=emphasis + dominance preamble
- `contextualDerivatives.ts:3358-3383`: Physics gating — TRACE=omit, ACCENT=CCT-only + dominance instruction
- `derivativeBlender.ts:370-405`: Creative prompt gating — TRACE=omit, ACCENT=2-word keyword + dominance preamble
- `enhance-image/index.ts:1579`: `derivatives[0]` → `derivative` (PRIMARY from V27.2 reduce(), pas l'ordre de liste)
**Cascade**: `faithfulEngine.ts` ← `contextualDerivatives.ts` ← `signatureBlend.ts` (leaf, pas de circular dependency)

### V28.1 — Refinement Surgical Fix (2026-04-17)
**Problème**: Le raffinement ne corrigeait pas les 3 scores les plus faibles et perdait même -0.1 en score global.
**3 Root Causes**: (A) Strength trop faible (subtle=0.30 invisible), (B) Bloc correctif en HEAD noyé par le biais de récence, (C) EQUAL EFFORT dilue les corrections sur 3 cibles.
**3 Fixes**:
- **Fix A — Strength elevation** (`enhance-image/index.ts:1917-1959`): Tous les raffinements → minimum 'balanced' (FLUX 0.30→0.40). Aesthetics → 'intense' (FLUX 0.40→0.50). Zero 'subtle' restant.
- **Fix B — Dual Injection** (`faithfulEngine.ts:1672-1682`): CORRECTIVE_REINFORCEMENT ajouté en FIN de prompt (étage END) — répète la mission PRIMARY + liste les secondaires. Pattern v10.14 (HEAD + END).
- **Fix C — Hiérarchie 60/20/20** (`faithfulEngine.ts:486-515`): PRIMARY goal reçoit 60% du budget correctif (vocabulaire SOTA complet). Secondaires reçoivent 20% chacun (1 ligne condensée, PRIMARY technician uniquement).
**Audit**: Blending 4.75→8.5/10 (+3.75). Refinement 3.0→8.0/10 (+5.0). Rapport: `docs/audits/VERIFICATION_V28_PROPORTIONAL_BLENDING_REFINEMENT.md`

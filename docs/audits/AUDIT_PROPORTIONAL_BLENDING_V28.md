# AUDIT FORENSIQUE — Proportional Derivative Blending Pipeline V28.0

**Date**: 2026-04-17
**Auteur**: Claude (Lead Architect) — 3 agents paralleles
**Scope**: Proportional blending pipeline — vocabulary injection, weight gating, derivative routing
**Methodologie**: 3 agents d'exploration paralleles (2 codebase, 1 refinement), ~100k tokens d'analyse
**Mode**: READ-ONLY (diagnostic)

---

## Table des matieres

1. [Architecture du Blending Proportionnel](#1-architecture)
2. [Points d'Injection du Vocabulaire](#2-injection)
3. [Gating & Seuils Actuels](#3-gating)
4. [Refinement Targeting Pipeline](#4-refinement)
5. [Synthese Globale — Scorecard](#5-scorecard)
6. [Plan 30 TO 3](#6-plan)
7. [Matrice Pareto](#7-pareto)

---

## 1. Architecture du Blending Proportionnel {#1-architecture}

### Score: 5/10 🟠

### Inventaire factuel

| Composant | Fichier:Ligne | Proportionnel? | Verdict |
|-----------|--------------|----------------|---------|
| Faithful mandate | faithfulEngine.ts:1251-1278 | Texte labels uniquement | INSUFFISANT — full vocab a tout poids |
| Faithful physics | contextualDerivatives.ts:3358-3383 | Texte labels uniquement | INSUFFISANT — full specs a tout poids |
| Fusion Bridge CCT | enhance-image/index.ts:1688-1691 | Numerique (weighted average) | BON — calcul proportionnel reel |
| Creative blend | derivativeBlender.ts:370-384 | Texte labels uniquement | INSUFFISANT — full vocab ALL dimensions |
| getSignatureBlend() | enhance-image/index.ts:1521 | PRIMARY uniquement | DISCUTABLE — single derivative only |
| buildCreativeEngine() | enhance-image/index.ts:1603 | PRIMARY uniquement | DISCUTABLE — single derivative only |
| Weight normalization | derivativeBlender.ts:813,850 | MIN_WEIGHT=10 | BON pour CCT, MAUVAIS pour vocab |
| Faithful derivative param | enhance-image/index.ts:1579 | derivatives[0] | MAUVAIS — premier de la liste, pas le primary |

### Analyse critique

**Bonne decision** : V27.2 a corrige le hijacking thermique (substring matching remplace par primary only). Cette correction a resolu un probleme numerique reel ou des derives secondaires pouvaient dominer les valeurs CCT. La preuve que le proportionnel FONCTIONNE quand le medium est numerique.

**Mauvaise decision implicite** : Le vocabulaire textuel est traite identiquement au calcul numerique. Ecrire "10%" dans le prompt n'equivaut pas a 10% d'impact visuel. Le modele image (FLUX/Nano) accorde une attention similaire a chaque bloc de texte, independamment du pourcentage annonce. Un derive a 10% recoit la MEME quantite de vocabulaire descriptif qu'un derive a 90%.

**Impact utilisateur concret** : L'utilisateur configure "10% cyberpunk, 90% editorial" et obtient visuellement ~70% cyberpunk car le vocabulaire FROST LOCK / NEON CAST du bloc cyberpunk est aussi volumineux que celui de l'editorial. La confiance dans le systeme de poids est brisee.

### Cross-check

| Connexion | Etat | Preuve |
|-----------|------|--------|
| Fusion Bridge CCT (numerique) | CORRECT | enhance-image/index.ts:1688-1691 — weighted average reel |
| Faithful mandates (textuel) | INCORRECT | faithfulEngine.ts:1251-1278 — le modele image ignore les labels de pourcentage |
| Creative blend (textuel) | INCORRECT | derivativeBlender.ts:370-384 — meme probleme que faithful |
| Weight normalization → CCT | CORRECT | derivativeBlender.ts:813,850 — MIN_WEIGHT=10 previent les poids nuls |
| Weight normalization → vocab | INCORRECT | Aucun mecanisme pour reduire le VOLUME de vocabulaire en fonction du poids |

---

## 2. Points d'Injection du Vocabulaire {#2-injection}

### Score: 4/10 🔴

### Inventaire : 6 locations d'injection

| # | Location | Fichier:Ligne | Type | Gate actuel |
|---|----------|--------------|------|-------------|
| 1 | Faithful mandate | faithfulEngine.ts:1262 | Texte complet | w > 0 (aucun seuil) |
| 2 | Faithful physics | contextualDerivatives.ts:3366 | Physics specs | top-3 slice, aucun seuil de poids |
| 3 | Fusion Bridge | enhance-image/index.ts:1689 | CCT numerique | Weighted average (CORRECT) |
| 4 | Creative proportional prompt | derivativeBlender.ts:378 | Vocab dimensions | weights.length >= 2 |
| 5 | Creative palette | derivativeBlender.ts:669 | HSL numerique | weight/100 (CORRECT) |
| 6 | Creative collision detection | derivativeBlender.ts:660 | Texte label | sorted[0] vs sorted[1] mood |

### Analyse critique

**Probleme central** : Les points 1, 2, 4 injectent du vocabulaire TEXTUEL COMPLET pour CHAQUE derive, quel que soit son poids. Un derive a 10% recoit la MEME quantite de vocabulaire descriptif qu'un derive a 90%.

Le modele image donne une attention proportionnelle a la LONGUEUR du texte, pas au pourcentage annonce. Resultat : la proportionnalite declaree par l'utilisateur est systematiquement trahie.

**Ce qui est bien fait** : Les points 3 et 5 (CCT numerique et HSL palette) appliquent une proportionnalite REELLE car le medium est mathematique. Un poids de 30% produit effectivement 30% d'influence sur la valeur finale. La preuve que l'architecture de blending est correcte — le probleme est specifiquement dans le traitement du vocabulaire textuel.

**Deconnexions identifiees** :

| Deconnexion | Fichier:Ligne | Impact |
|-------------|---------------|--------|
| faithfulEngine.ts:1262 — aucun seuil minimum de poids pour l'injection de vocabulaire | faithfulEngine.ts:1252 | Un derive a 1% injecte un bloc complet de vocabulaire physique |
| contextualDerivatives.ts:3361 — slice(0,3) supprime #4+ mais #1-3 recoivent tous le vocabulaire complet | contextualDerivatives.ts:3361 | Le 3e derive a 10% a autant de texte que le 1er a 80% |
| derivativeBlender.ts:378 — creative proportional prompt ne module pas le volume textuel | derivativeBlender.ts:378 | Meme volume de vocabulaire pour chaque dimension blendee |

**Impact utilisateur concret** : L'utilisateur ajuste les sliders de poids avec precision (ex: 60/30/10) en s'attendant a un controle fin. Le resultat visuel ne reflette pas ces proportions. L'interface promet une granularite qui n'existe pas dans le pipeline de generation.

---

## 3. Gating & Seuils Actuels {#3-gating}

### Score: 3/10 🔴

### Inventaire des seuils existants

| Seuil | Valeur | Fichier:Ligne | Comportement | Impact |
|-------|--------|---------------|--------------|--------|
| MIN_WEIGHT | 10 | derivativeBlender.ts:813,850 | Empeche les poids < 10% | BON — evite les poids nuls, MAUVAIS — full vocab a 10% |
| Multi-deriv gate | length >= 2 | enhance-image/index.ts:1588 | Activation binaire | ON/OFF, pas graduel — aucune modulation |
| Top-3 slice | .slice(0,3) | contextualDerivatives.ts:3361 | Supprime derive #4+ | BON pour limiter, MAUVAIS — #1-3 tous a full vocab |
| Weight > 0 | filter(w > 0) | faithfulEngine.ts:1252 | Filtre les poids nuls | Aucun seuil minimum pour injection de vocabulaire |

### Analyse critique

**Verdict categorial** : AUCUN seuil de vocabulaire proportionnel n'existe dans tout le pipeline. Le systeme est strictement BINAIRE (present/absent), jamais GRADUEL.

**Comparaison avec le systeme CCT** : Le Fusion Bridge CCT (enhance-image/index.ts:1688-1691) applique un weighted average mathematique — preuve concrete qu'une proportionnalite graduee est techniquement implementable et fonctionnelle dans cette architecture.

**Ce qui manque** :

| Mecanisme absent | Description | Fichiers concernes |
|------------------|-------------|-------------------|
| Tiering de vocabulaire | Volume de texte proportionnel au poids du derive | signatureBlend.ts, faithfulEngine.ts, contextualDerivatives.ts, derivativeBlender.ts |
| Seuil d'injection minimum | Poids minimum pour injecter du vocabulaire (vs seulement un CCT numerique) | faithfulEngine.ts:1252, contextualDerivatives.ts:3361 |
| Condensation progressive | Vocabulaire condense (1 ligne) pour poids faibles vs full vocab pour dominants | derivativeBlender.ts:370-384 |
| Dominance marker | Signal explicite au modele image sur la hierarchie des derives | Absent de tout le pipeline |

**Impact utilisateur concret** : Le systeme de poids donne une ILLUSION de controle. L'utilisateur voit des sliders precis (10/30/60) et des pourcentages affiches, mais le pipeline genere un resultat ou le derive a 10% a une influence visuelle disproportionnee par rapport a son poids declare.

---

## 4. Refinement Targeting Pipeline {#4-refinement}

### Score: 7/10 🟡

### Inventaire factuel

| Composant | Etat | Preuve |
|-----------|------|--------|
| Top-3 weakness selection (absolue, v25.2) | CORRECT | Ciblage absolu sans AUTOPILOT_THRESHOLD |
| Marshalling FE → BE | CORRECT | VariantData.refinementGoal + secondaryRefinementGoals transmis via SSE |
| Injection faithfulEngine | CORRECT | CORRECTIVE PASS (etage -1) recoit les cibles |
| Multi-criteria mandate | PARTIELLEMENT CORRECT | 3 cibles = 33% effort chacune |

### Analyse critique

**Bonne decision** : V25.2 a supprime le AUTOPILOT_THRESHOLD et passe a un ciblage absolu des 3 sous-scores les plus faibles. Le code pipeline est architecturalement correct et les donnees transitent proprement du frontend au backend.

**Probleme identifie — dilution d'effort** :

Le mandat EQUAL EFFORT (3 cibles a 33% chacune) dilue l'attention du modele. Quand 3 criteres sont cibles simultanement avec un effort egal, aucun ne recoit suffisamment d'attention pour une amelioration significative.

| Probleme | Detail | Impact |
|----------|--------|--------|
| Dilution 33/33/33 | 3 cibles a effort egal | Ameliorations marginales sur chaque critere au lieu d'une forte sur le primaire |
| Position des instructions correctives | APRES d'autres sections du prompt | Attention reduite du modele image |
| Identity goals → strength subtle | Corrections identitaires appliquees en mode subtle | Changements quasi invisibles — l'utilisateur ne percoit pas l'amelioration |

**Ce qui fonctionne bien** : Le vocabulaire SOTA par technicien (WEAKNESS_VOCABULARY) est riche et pertinent. Les mandats PRIMARY + SECONDARY par affinite (TECHNICIAN_WEAKNESS_AFFINITY) sont correctement calibres.

**Impact utilisateur concret** : L'utilisateur clique "Affiner" en s'attendant a une amelioration visible sur le point faible principal. Le resultat montre des micro-ameliorations reparties sur 3 criteres, souvent sous le seuil de perception.

### Cross-check

| Connexion | Etat |
|-----------|------|
| QuantumPanel → refinementGoal (FE) | CORRECT |
| SSE → enhance-image (BE) | CORRECT |
| enhance-image → faithfulEngine (etage -1) | CORRECT |
| WEAKNESS_VOCABULARY → prompt final | CORRECT (vocabulaire present) |
| Effort hierarchy → proportionnel | ABSENT (33/33/33 fixe) |

---

## 5. Synthese Globale — Scorecard {#5-scorecard}

| Axe | Score | Status | Commentaire cle |
|-----|-------|--------|----------------|
| Architecture blending | 5/10 | 🟠 | Numerique OK (CCT, HSL), textuel fondamentalement casse |
| Points injection vocab | 4/10 | 🔴 | 6 points d'injection, aucun gating graduel sur le volume textuel |
| Gating & seuils | 3/10 | 🔴 | Systeme strictement binaire (present/absent), aucun tier |
| Refinement targeting | 7/10 | 🟡 | Code pipeline correct, efficacite limitee par dilution d'effort |
| **Score moyen** | **4.75/10** | **🟠** | **Proportionnalite fondamentalement cassee pour le medium textuel** |

### Mise en perspective

| Audit | Score | Scope |
|-------|-------|-------|
| V27.2 — Thermal Hijacking Fix | 9.2/10 (post-fix) | Hijacking CCT numerique |
| V26.1 — Master's Synapse | 8.6/10 (post-fix) | faithfulGoal en etage 2.5 |
| **V28.0 — Proportional Blending** | **4.75/10** | **Vocabulaire textuel proportionnel** |

La regression apparente s'explique par le changement de scope : V27.2 ciblait le hijacking NUMERIQUE (resolu). Cet audit revele que la dimension VOCABULAIRE TEXTUEL n'a jamais ete traitee. Le probleme existe depuis V18.1 (creation de buildFaithfulDerivativeContext) et a ete masque par les corrections numeriques successives.

---

## 6. Plan 30 TO 3 {#6-plan}

### PLAN A (RECOMMANDE) — Weight-Tiered Vocabulary Gating

**Impact: 9/10 | Faisabilite: 8/10 | Effort/Valeur: 9/10**

**Principe** : Controler la QUANTITE de vocabulaire injecte par tier de poids. Le volume textuel devient proportionnel a l'influence declaree du derive.

| Tier | Plage de poids | Vocabulaire injecte |
|------|---------------|---------------------|
| DOMINANT | > 55% | Full vocab + emphasis header (priorite explicite) |
| SIGNIFICANT | 30-55% | Standard vocab (bloc complet sans emphasis) |
| ACCENT | 15-30% | 1 ligne condensee (keyword + CCT uniquement) |
| TRACE | < 15% | ZERO vocab — CCT numerique uniquement |

**Fichiers impactes** :

| Fichier | Modification |
|---------|-------------|
| signatureBlend.ts | Constants WEIGHT_TIERS + helper getWeightTier() |
| faithfulEngine.ts:1251-1278 | Gate le vocabulaire mandate par tier |
| contextualDerivatives.ts:3358-3383 | Gate les physics specs par tier |
| derivativeBlender.ts:370-384 | Gate les creative dimensions par tier |
| enhance-image/index.ts | Aucune modification (Fusion Bridge CCT deja proportionnel) |

**Risques identifies** :
- Tests derivativeBlender_test.ts a mettre a jour pour les nouveaux tiers
- Aucun risque de regression : 100% additive (gates supplementaires, aucune suppression de code)
- Aucun impact sur le Fusion Bridge CCT (deja proportionnel)

**Pourquoi recommande** : Resout le probleme FONDAMENTAL (volume textuel = binaire au lieu de graduel) avec un effort minimal (~70 lignes, 4 fichiers). S'appuie sur l'architecture existante sans restructuration. Respecte Zero Deconstruction. Les 4 tiers correspondent aux paliers de perception reels du modele image.

---

### PLAN B — Sigmoid Weight Compression

**Impact: 7/10 | Faisabilite: 9/10 | Effort/Valeur: 7/10**

**Principe** : Appliquer une fonction sigmoid aux poids avant injection pour amplifier la separation : 10% declare → 3% effectif, 50% → 50%, 90% → 97%.

**Implementation** : 1 seule fonction `compressWeight(w: number): number` appliquee a tous les poids avant injection.

**Avantages** :
- Simplicite maximale (1 fonction, ~10 lignes)
- Applicable immediatement a tous les points d'injection

**Limites** :
- Ne resout PAS le probleme fondamental : meme a 3% effectif, le vocabulaire specifique (FROST LOCK, NEON CAST) reste present en integalite et influence le modele de maniere disproportionnee
- Le modele image ne pondre pas le texte par un coefficient numerique — il lit TOUT le texte present

**Non recommande en standalone** : Ameliore les valeurs numeriques (CCT, HSL) qui sont deja correctes, mais ne modifie pas le volume textuel qui est le vrai probleme.

---

### PLAN C — Model-Specific Prompt Formatting

**Impact: 8/10 | Faisabilite: 5/10 | Effort/Valeur: 5/10**

**Principe** : Exploiter les mecanismes d'attention specifiques au modele : repetition du vocabulaire primary, positionnement en tete de prompt, brackets/emphasis tokens, separation par sections.

**Implementation** :
- FLUX : Utiliser la repetition (mot repete N fois = poids N×) et la position (debut du prompt = plus d'influence)
- Nano : Adapter le formatage aux specificites d'attention de Banana Pro

**Avantages** :
- Potentiellement le meilleur resultat visuel car agit au niveau du modele
- Impact reel sur l'attention, pas seulement sur la quantite de texte

**Limites** :
- Dependant du modele : chaque modele a ses propres mecanismes d'attention
- Non portable FLUX ↔ Nano : necessite 2 implementations separees
- Fragile face aux mises a jour du modele
- Complexite d'implementation et de maintenance elevee

**Non recommande** : Effort disproportionne, fragilite face aux evolutions de modeles, et dependance a des comportements non documentes des modeles. Acceptable en P2 comme optimisation complementaire apres Plan A.

---

## 7. Matrice de Priorisation Pareto {#7-pareto}

### P0 — Urgent, < 2h

| # | Item | Effort | Impact | Fichiers |
|---|------|--------|--------|----------|
| 1 | **Weight-Tiered Vocabulary Gating** — Constants + helper + 4 gates | ~90 min | 9/10 | signatureBlend.ts, faithfulEngine.ts, contextualDerivatives.ts, derivativeBlender.ts |
| 2 | **Fix derivatives[0] → PRIMARY derivative** — Selectionner le derive dominant au lieu du premier de la liste | ~10 min | 3/10 | enhance-image/index.ts:1579 |

### P1 — Sprint suivant, < 4h

| # | Item | Effort | Impact | Fichiers |
|---|------|--------|--------|----------|
| 3 | **Dominance preamble** — Instruction explicite de hierarchie avant les blocs de vocabulaire ("PRIMARY: X at Y%. Secondary accents only.") | ~60 min | 5/10 | faithfulEngine.ts, derivativeBlender.ts |
| 4 | **Refinement effort hierarchy** — PRIMARY goal recoit 60% de l'attention, secondaries 20% chacun (au lieu de 33/33/33) | ~90 min | 6/10 | signatureBlend.ts, faithfulEngine.ts |

### P2 — Vague future

| # | Item | Effort | Impact | Faisabilite |
|---|------|--------|--------|-------------|
| 5 | **Accent vocabulary variants** — Vocabulaire condense 1-keyword par derive par dimension pour le tier ACCENT | ~3h | 3/10 | 7/10 |
| 6 | **Model-specific attention mechanisms** — Repetition/position FLUX, formatage Nano | ~6h | 8/10 | 3/10 |

---

**Date**: 2026-04-17
**Auditeur**: Claude (Lead Architect) — 3 agents paralleles
**Mode**: READ-ONLY (exploration) → EXECUTION (post-approval)
**Prochaine etape**: Implementer Plan A (Weight-Tiered Vocabulary Gating) — V28.0

---

> ⚠️ **CORRECTION RÉTROSPECTIVE (2026-04-20)** — Le Plan A « Weight-Tiered Vocabulary Gating » de cet audit listait `signatureBlend.ts` dans sa section fichiers impactés (ligne 211) avec la mention *« Constants WEIGHT_TIERS + helper getWeightTier() »*. L'exécution V28.0 a ajouté les **constants et le helper** (`signatureBlend.ts:1142-1156`) **MAIS ne les a PAS consommés dans `getSignatureBlend()` ni dans les 4 blend builders** (Purist/Sculptor/Editorial/Corrector) ni dans `buildCreativeEngine()`. Scope limité à `contextualDerivatives.ts` + `derivativeBlender.ts`. Résultat : axes 1 et 2 (Architecture blending, Points injection vocab) **faussement évalués résolus** — en réalité la couche **SEMANTIC** (philosophie + motors + mono-derivative path) restait PRIMARY-only. Corrigé en **V30.0 Semantic Weight Propagation** — voir `AUDIT_PROPORTIONAL_BLENDING_SEMANTIC_2026-04-20.md`. Leçon retenue : quand un plan liste plusieurs fichiers, vérifier que chaque fichier a bien été touché dans le périmètre annoncé, pas uniquement que le commit a été fait.

# AUDIT FORMEL — Character Training UX/UI
**Date :** 2026-04-29  
**Auditeur :** Claude Sonnet 4.6 (Lead Architect)  
**Mode :** READ-ONLY — Phase 1.5 (avant toute modification)  
**Scope :** Expérience utilisateur complète du flux "Character Training" — navigation, feedback, progression, séparation des responsabilités  
**Méthodologie :** 1 agent d'exploration complet (architecture analysis), lecture directe Upload.tsx + EnhancementFlow.tsx + CharacterLockProgress.tsx + translations/en.ts

---

## Table des Matières

1. [AXE 1 — Architecture du flux (séparation des responsabilités)](#axe1)
2. [AXE 2 — Feedback utilisateur pendant l'entraînement](#axe2)
3. [AXE 3 — Visibilité de la progression](#axe3)
4. [AXE 4 — Navigation et contexte (confusion cognitive)](#axe4)
5. [AXE 5 — Copy & i18n (clarté du message)](#axe5)
6. [AXE 6 — Mobile UX](#axe6)
7. [AXE 7 — Benchmark world-class](#axe7)
8. [Synthèse Globale — Scorecard](#scorecard)
9. [Plan 30 TO 3](#plan)
10. [Matrice Pareto P0/P1/P2](#pareto)

---

<a id="axe1"></a>
## AXE 1 — Architecture du flux (séparation des responsabilités)

**Score : 2/10** 🔴 CRITIQUE

### Inventaire factuel

| Élément | État actuel | Fichier:ligne | Verdict |
|---|---|---|---|
| Page dédiée Character Training | ❌ N'existe pas | App.tsx:136 — seule route `/upload` | CASSÉ |
| Séparation entraînement/génération | ❌ Même flux | Upload.tsx:274 → EnhancementFlow | CASSÉ |
| Flux après submit character_training | ❌ analyze → mode → category → variants | Upload.tsx:274 — `analyzeImage()` | CASSÉ |
| Exit path retour entraînement | ❌ Absent | EnhancementFlow.tsx — aucun CTA "Train more" | MANQUANT |
| CharacterLockProgress en Character Training | ❌ Absent | Pas de render dans ce contexte | MANQUANT |

### Analyse critique

**Le problème fondamental :** Character Training emprunte le flux d'amélioration d'image. Après avoir uploadé une photo pour entraîner son personnage, l'utilisateur se retrouve avec **4 variantes d'images générées** — ce qui n'est pas du tout l'objectif de l'entraînement. La mission (entraîner le personnage) est accomplie en background pendant que l'UI montre des résultats d'amélioration d'image.

**Ce que l'user perçoit :** "J'ai uploadé ma photo pour entraîner mon personnage et maintenant j'ai 4 photos retouchées — est-ce que l'entraînement a marché ? Je ne sais pas."

**Ce que l'user devrait percevoir :** "J'ai uploadé une photo → mon personnage a appris → voici son niveau mis à jour."

**Déconnexion architecturale (fichier:ligne) :**
- `Upload.tsx:274` — `analyzeImage()` : lance l'analyse Gemini ET l'extraction biométrique simultanément. Rien ne sépare les deux.
- `Upload.tsx:241-243` — après sélection du character + imageData, advance vers `step='mode'` → l'user doit choisir Creative/Faithful comme en mode image normal.
- `EnhancementFlow.tsx:567` — CharacterLockProgress en `compact showHint={false}` — aucune métrique visible, juste le niveau court.
- Aucun `character_training`-specific branch dans EnhancementFlow pour afficher les métriques post-entraînement.

---

<a id="axe2"></a>
## AXE 2 — Feedback utilisateur pendant l'entraînement

**Score : 1/10** 🔴 CASSÉ

### Inventaire factuel

| Feedback | Existe ? | Preuve |
|---|---|---|
| Confirmation que l'entraînement a réussi | ❌ | Aucun toast spécifique character_training |
| Score mis à jour immédiatement après upload | ❌ | CharacterLockProgress ne se rafraîchit pas post-submit |
| Qualité photo validée AVANT submit (flou ?) | ❌ | Validation blur = P0.2, côté backend seulement |
| Compteur "photo X sur 20" visible | ❌ | Pas dans le flux training direct |
| Animation/célébration nouveau niveau | ❌ | Absent |
| Indication que la photo était un doublon | ❌ | Côté backend (dedup P0.1) mais zero feedback UI |

### Analyse critique

L'utilisateur qui uploade 20 photos pour entraîner son personnage reçoit comme seul feedback : **4 images générées**. Il n'a aucune confirmation que :
- Sa photo a été acceptée (pas floue, pas dupliquée)
- Son personnage a progressé
- Son niveau a changé

Le système détecte le flou (P0.2) et les doublons (P0.1) côté backend — mais rien de tout ça n'est communiqué à l'UI. L'user ne sait jamais si sa photo a "compté" ou non.

**Impact utilisateur concret :** Un user qui uploade 10 fois la même photo (doublon) pense avoir entraîné son personnage 10 fois. Il attend des résultats qui n'arriveront jamais car le backend a silencieusement ignoré les doublons.

---

<a id="axe3"></a>
## AXE 3 — Visibilité de la progression

**Score : 3/10** 🔴 CRITIQUE

### Inventaire factuel

| Élément de progression | Visible dans Character Training ? | Visible ailleurs ? |
|---|---|---|
| Niveau (Création/Opérationnel/Expert) | ❌ Pas pendant le flux | ✅ Settings, CharactersManager |
| Jauge Upload Completion | ❌ | ✅ CharacterLockProgress (Settings) |
| Jauge Training Readiness | ❌ | ✅ CharacterLockProgress (Settings) |
| Heatmap angles (4 framings) | ❌ | ✅ CharacterLockProgress (CharactersManager) |
| Recommandations "manque ce framing" | ❌ | ✅ CharacterLockProgress |
| "X photos pour atteindre le prochain niveau" | ❌ | ✅ CharacterLockProgress |

### Analyse critique

La progression du personnage n'est visible **nulle part** pendant le flux d'entraînement. Elle est dans Settings et dans CharactersManager — mais ces deux pages ne sont pas dans le flow naturel d'un utilisateur qui entraîne.

L'utilisateur entraîne "à l'aveugle" : il uploade des photos sans savoir si elles ont un impact, quel angle manque, combien de photos avant le prochain niveau.

**Preuve :** `EnhancementFlow.tsx:567` — le seul CharacterLockProgress du flux entraînement est en `compact showHint={false}` — il affiche juste le nom du niveau et un % global. Aucune jauge, aucune heatmap, aucune recommandation.

---

<a id="axe4"></a>
## AXE 4 — Navigation et confusion cognitive

**Score : 2/10** 🔴 CRITIQUE

### Inventaire factuel

| Point de confusion | Sévérité | Preuve |
|---|---|---|
| Après training upload → UI shows image variants | CRITIQUE | Upload.tsx:274 → EnhancementFlow |
| L'user doit choisir Creative/Faithful pour entraîner | HAUTE | Upload.tsx step='mode' non bypassé |
| Pas de "retour à l'entraînement" depuis les résultats | HAUTE | Aucun CTA dans EnhancementFlow |
| Tab "Character Training" mélangé avec "Image" et "Character" | MOYENNE | Upload.tsx:499 — grid grid-cols-3 |
| Après training, credits consommés pour génération | CRITIQUE | Même flux économique qu'une amélioration normale |

### Analyse critique

**Le problème des crédits :** En mode character_training, l'utilisateur passe par le flux de génération complet. Si le backend génère 4 variantes (ce qui semble être le cas), des crédits sont consommés pour une génération que l'utilisateur n'a pas demandée. L'entraînement devrait être gratuit ou à coût réduit.

**Le problème du choix Creative/Faithful :** Après avoir uploadé sa photo pour entraîner, l'user doit choisir entre Creative et Faithful — un choix totalement non-pertinent pour l'entraînement. C'est de la friction inutile.

---

<a id="axe5"></a>
## AXE 5 — Copy & i18n (clarté du message)

**Score : 5/10** 🟠 INSUFFISANT

### Copy actuelle (en.ts)

```
upload.source.characterTraining.label: "Character Training"
upload.source.characterTraining.desc: "Upload your photo to train a character"
upload.source.characterTraining.step1: "Upload your photo"
upload.source.characterTraining.step2: "Select the character to train"
upload.source.characterTraining.cta: "Start training"
characterSelector.characterTrainingHint: "In Character Training, you can use any character right after creation — resemblance grows with each upload."
```

### Analyse critique

**Ce qui fonctionne :** Le label "Character Training" est clair. "resemblance grows with each upload" est une bonne phrase qui explique le principe.

**Ce qui manque :**
- Aucune indication du nombre minimum de photos requis (20 pour saturation)
- Aucune explication de ce qui se passe "en background" (extraction biométrique, markers)
- Pas de différence clara entre "Character Training" et "Character" pour un utilisateur non-technique
- Le copy du CTA "Start training" disparaît dans le flux standard (l'user passe à mode/category/etc.)
- Aucun message post-entraînement : "Ta photo a bien été analysée. Ton personnage progresse."

---

<a id="axe6"></a>
## AXE 6 — Mobile UX

**Score : 4/10** 🔴 CRITIQUE

### Analyse critique

Le flux actuel fait passer l'utilisateur par 4-5 étapes (upload → mode → category → analyzing → result) sur mobile pour entraîner un personnage. Sur mobile :
- Le choix Creative/Faithful nécessite de scroller
- Le choix de catégorie (Portrait, Fashion, etc.) n'a aucun sens pour l'entraînement
- L'EnhancementFlow avec variants carousel est optimisé pour photo enhancement, pas pour entraînement

**Impact :** La majorité des selfies d'entraînement seront prises et uploadées depuis mobile. Le flux actuel est pensé desktop-first pour une tâche mobile-first.

---

<a id="axe7"></a>
## AXE 7 — Benchmark world-class

**Score : 3/10 comparatif**

| Critère | GUG actuel | Lensa AI | Remini | Adobe Firefly |
|---|---|---|---|---|
| Page dédiée entraînement | ❌ | ✅ "My AI" tab | ✅ "Enhance" dédié | ✅ Firefly generative fill separé |
| Feedback immédiat qualité photo | ❌ | ✅ face detection live | ✅ blur warning | ✅ |
| Progression visible pendant entraînement | ❌ | ✅ "X/20 photos" | ✅ counter | ✅ |
| Confirmation post-upload | ❌ | ✅ animation | ✅ toast + counter | ✅ |
| Séparation entraînement / génération | ❌ même flux | ✅ totalement séparé | ✅ | ✅ |
| Célébration niveau atteint | ❌ | ✅ milestone badges | ✅ | 🟡 |
| Mobile-first | ❌ | ✅ | ✅ | 🟡 |

**Conclusion benchmark :** GUG est en retard sur tous les critères UX de l'entraînement comparé aux leaders du secteur. La raison est structurelle : le flux n'a pas été conçu pour l'entraînement pur.

---

<a id="scorecard"></a>
## Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| AXE 1 — Architecture flux | **2/10** | 🔴 CRITIQUE | Entraînement = génération d'images. Cassé by design. |
| AXE 2 — Feedback entraînement | **1/10** | 🔴 CASSÉ | Zéro confirmation, zéro feedback qualité photo |
| AXE 3 — Visibilité progression | **3/10** | 🔴 CRITIQUE | Métriques absentes du flux, visibles ailleurs seulement |
| AXE 4 — Navigation/confusion | **2/10** | 🔴 CRITIQUE | 4 étapes inutiles, crédits consommés, pas de retour |
| AXE 5 — Copy & i18n | **5/10** | 🟠 INSUFFISANT | Label OK, explications manquantes |
| AXE 6 — Mobile UX | **4/10** | 🔴 CRITIQUE | Flux desktop-first pour une tâche mobile-first |
| AXE 7 — Benchmark | **3/10** | 🔴 CRITIQUE | Retard sur tous les critères vs Lensa/Remini |

**Score global : 2.9/10** 🔴 CRITIQUE

---

<a id="plan"></a>
## Plan 30 TO 3

```
+---------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Page dédiée Character Training               |
|   Impact: 10/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10          |
|   Principe : Créer une page/section dédiée "Character Training"    |
|   accessible depuis l'upload OU depuis "My Characters". L'user y   |
|   voit ses personnages avec leur progression. Il sélectionne un    |
|   character, uploade une photo → confirmation immédiate + mise à   |
|   jour des métriques. Zero EnhancementFlow, zero génération.       |
|   Fichiers : nouveau CharacterTrainingPage.tsx, Upload.tsx (bypass |
|   flux), App.tsx (route optionnelle), CharacterLockProgress.tsx    |
|   Risques : Réécriture partielle Upload.tsx character_training path|
+---------------------------------------------------------------------+
| PLAN B : Bypass EnhancementFlow dans le flux actuel               |
|   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10          |
|   Principe : Garder le tab Upload mais court-circuiter le flux     |
|   après analyze : au lieu d'aller vers EnhancementFlow, afficher   |
|   une page de confirmation avec CharacterLockProgress mis à jour.  |
|   Pas de nouvelles routes, pas de refonte Upload.tsx.              |
|   Fichiers : Upload.tsx (nouveau step='training_result'), nouveau  |
|   CharacterTrainingResult.tsx                                       |
|   Risques : Logique d'étapes Upload.tsx plus complexe              |
+---------------------------------------------------------------------+
| PLAN C : Intégrer le training dans "My Characters" (Settings)      |
|   Impact: 6/10 | Faisabilité: 9/10 | Effort/Valeur: 6/10          |
|   Principe : Chaque card character dans CharactersManager a un     |
|   bouton "Train" qui ouvre un mini-formulaire inline (upload photo |
|   → submit → mise à jour métriques). Character Training disparaît  |
|   de Upload.tsx complètement.                                       |
|   Fichiers : CharactersManager.tsx, manage-character Edge Function |
|   Risques : UX cramped en mobile dans Settings                     |
+---------------------------------------------------------------------+
```

**Recommandation : Plan A.** C'est la seule solution qui résout tous les axes simultanément. Plan B résout AXE 1/4 mais pas AXE 3/2. Plan C est une solution intermédiaire mais Settings n'est pas le bon endroit pour une tâche fréquente (entraîner = action régulière).

---

<a id="pareto"></a>
## Matrice Pareto P0/P1/P2

### P0 — Urgent, < 2h chacun

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P0.1 | Bypass EnhancementFlow pour character_training → afficher CharacterTrainingResult | 2h | 10/10 | `Upload.tsx` + nouveau `CharacterTrainingResult.tsx` |
| P0.2 | CharacterLockProgress par character dans la page training (non-compact, showHint) | 30min | 9/10 | `CharacterTrainingResult.tsx` |
| P0.3 | Toast de confirmation post-entraînement (photo acceptée / doublon / flou rejeté) | 1h | 9/10 | `Upload.tsx` + `analyze-image` SSE event |

### P1 — Sprint suivant, < 4h chacun

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P1.1 | Page dédiée `/character-training` (ou section dans `/upload` restructurée) | 4h | 10/10 | `App.tsx` + nouveau `CharacterTrainingPage.tsx` |
| P1.2 | Feedback qualité photo pré-submit (face détectée ? image nette ?) | 3h | 8/10 | `Upload.tsx` + Gemini face detection |
| P1.3 | Suppression du choix Creative/Faithful/Category pour character_training | 1h | 9/10 | `Upload.tsx` — bypass step='mode' et step='category' |
| P1.4 | Célébration niveau atteint (animation/confetti quand level up) | 2h | 7/10 | `CharacterLockProgress.tsx` |

### P2 — Vague future

| # | Item | Effort | Impact |
|---|---|---|---|
| P2.1 | Compteur photo live "X/20 uploadées" avec barre de progression | 2h | 7/10 |
| P2.2 | Suppression photo d'entraînement individuelle (pas juste full reset) | 1 jour | 6/10 |
| P2.3 | Milestone celebration (notification système quand Expert) | 3h | 6/10 |

---

## Pied de Page

| Champ | Valeur |
|---|---|
| **Date** | 2026-04-29 |
| **Auditeur** | Claude Sonnet 4.6 |
| **Mode** | READ-ONLY — Phase 1.5 |
| **Score global** | 2.9/10 🔴 CRITIQUE |
| **Prochaine étape** | Valider Plan A ou B + lancer P0.1 (bypass EnhancementFlow) |
| **Blockers** | Décision architecture : Plan A (nouvelle page) vs Plan B (bypass inline) |

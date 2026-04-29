# AUDIT FORMEL — Cohérence Biometric Locks : Frontend vs Backend
**Date :** 2026-04-29
**Auteur :** Claude Sonnet 4.6 (Lead Architect)
**Scope :** Settings.tsx · translations ×6 · DeactivationConfirmDialog · CharacterLockIntroDialog · CharacterLockProgress · enhance-image/index.ts · faithfulEngine.ts · personaEngine.ts · characterLockEngine.ts · analyze-image/index.ts
**Méthodologie :** Grep exhaustif sur tous fichiers biometric-related · Lecture ciblée enhance-image:1555-1650 · faithfulEngine:785-830 · personaEngine:1-263 · characterLockEngine:90-131 · analyze-image:1550-1576 · Cross-check fr.ts:194-400 · Inventaire complet ×25 locks réels

---

## Table des matières

1. [AXE 1 — Inventaire complet des Biometric Locks backend](#axe-1)
2. [AXE 2 — Ce que le Frontend dit réellement](#axe-2)
3. [AXE 3 — Matrice de cohérence Frontend vs Backend](#axe-3)
4. [AXE 4 — Bugs secondaires détectés](#axe-4)
5. [Synthèse Globale — Scorecard](#synthese)
6. [Plan 30 TO 3](#plan)
7. [Matrice Pareto P0/P1/P2](#pareto)

---

## AXE 1 — Inventaire complet des Biometric Locks backend {#axe-1}

### Score : 9/10 ✅ (qualité des locks) — 2/10 🔴 (visibilité frontend)

**Le backend protège 5 couches distinctes, 25+ locks individuels :**

#### Couche 1 — CHARACTER LOCK BIOMETRIC CONSTRAINTS (enhance-image/index.ts:1563-1624)

*Gate : `characterLockActive && characterLockProfile` (confidence > 0.3)*

| # | Lock | Variable source | Fichier:ligne | Clé DB |
|---|---|---|---|---|
| 1 | SKIN TONE LOCK | `detected_skin_tone` | `enhance-image:1566` | `characters.detected_skin_tone` |
| 2 | GENDER PRESERVATION | `detected_gender` | `enhance-image:1569` | `characters.detected_gender` |
| 3 | AGE GROUP LOCK | `detected_age_group` | `enhance-image:1572` | `characters.detected_age_group` |
| 4 | REFERENCE ANCHOR | `referencePhotoUrl` | `enhance-image:1577` | `characters.reference_photo_url` |
| 5 | PHENOTYPIC PROFILE | `markers_jsonb.phenotypic` | `personaEngine:211-221` | `characters.markers_jsonb` |
| 6 | CEPHALOMETRIC ANCHORS | `markers_jsonb.cephalometric` | `personaEngine:224-232` | `characters.markers_jsonb` |
| 7 | DISTINCTIVE MARKS | `markers_jsonb.distinctive_marks` | `personaEngine:236-248` | `characters.markers_jsonb` |
| 8 | BODY MORPHOLOGY | `markers_jsonb.body_morphology` | `personaEngine:250-260` | `characters.markers_jsonb` |

#### Couche 2 — HUMAN_BIOMETRIC_LOCK / CEPHALOMETRIC_ANCHORS (faithfulEngine:787-808)

*Gate : mode Faithful + catégorie humaine*

| # | Lock | Contenu | Fichier:ligne |
|---|---|---|---|
| 9 | DNA LOCK | Bigonial width, mandibular angle, zygomatic arch, frontal bone, nasal bridge, orbital spacing — IMMUTABLE | `faithfulEngine:791` |
| 10 | MYOLOGY FREEDOM | Expressions autorisées SI bones pixel-fixés | `faithfulEngine:792` |
| 11 | IRIS LOCK | Couleur des yeux immutable | `faithfulEngine:794` |
| 12 | HAIR COVERAGE LOCK | Calvitie / rasé préservés (pas de cheveux générés) | `faithfulEngine:795` |
| 13 | SKIN MAPPING | Moles/taches de rousseur/cicatrices locked ; acné atténuée 30% | `faithfulEngine:796` |
| 14 | BODY INFERENCE | Somatotype déduit depuis largeur du cou | `faithfulEngine:797` |
| 15 | NASION-POGONION | Distance nasion-pogonion ±1.5° | `faithfulEngine:802` |
| 16 | GONIAL ANGLE | Angle gonial ±1.5° | `faithfulEngine:802` |
| 17 | BIGONIAL WIDTH | Largeur bi-angulaire mâchoire ±1.5% | `faithfulEngine:803` |
| 18 | IPD | Interpupillary distance — IMMUTABLE | `faithfulEngine:804` |
| 19 | CANTHAL TILT | ±2° | `faithfulEngine:805` |
| 20 | FACIAL THIRDS RATIO | Proportions verticales locked | `faithfulEngine:806` |
| 21 | NASAL INDEX | Width÷height ±0.05 | `faithfulEngine:807` |
| 22 | TRICHOLOGICAL LOCK | Position receding hairline preserved | `faithfulEngine:808` |

#### Couche 3 — FACE LOCK per-session Gemini (enhance-image:1632-1650)

*Gate : `isHumanCategoryScope && face_descriptions.length >= 1`*

| # | Lock | Contenu | Fichier:ligne |
|---|---|---|---|
| 23 | FACE IDENTITY LOCK | Bone structure, skin tone, distinguishing features, hair, approximate age — par Gemini à chaque session | `enhance-image:1639-1643` |

#### Couche 4 — Anti-Drift System (characterLockEngine:126-130)

*Gate : chaque analyse entrante — bloque si dérive trop forte*

| # | Lock | Détecte | Fichier:ligne |
|---|---|---|---|
| 24 | SKIN_RADICAL drift | Changement de teint radical → analyse bloquée | `characterLockEngine:127` |
| 25 | GENDER_FLIP | Changement de genre → analyse bloquée | `characterLockEngine:128` |
| 26 | AGE_RADICAL_GAP | Écart d'âge radical → analyse bloquée | `characterLockEngine:129` |

#### Couche 5 — MULTI_SUBJECT_BIOMETRIC_LOCK (faithfulEngine:811-820)

*Gate : couple/group + `isGroupLogicActive`*

| # | Lock | Contenu | Fichier:ligne |
|---|---|---|---|
| 27 | INDIVIDUAL FACE LOCKS | Bone structure, skin tone, iris, hair texture/color par sujet | `faithfulEngine:813-814` |
| 28 | CEPHALOMETRIC PARITY | IPD, canthal tilt, nasal index par sujet ±2% | `faithfulEngine:815` |
| 29 | ZERO CROSS-CONTAMINATION | Aucun mélange de features entre sujets | `faithfulEngine:816` |
| 30 | SPATIAL RELATIONSHIP LOCK | Positions relatives immutables | `faithfulEngine:817` |

---

## AXE 2 — Ce que le Frontend dit réellement {#axe-2}

### Score : 1/10 🔴 CRITIQUE (cohérence description vs réalité)

#### Settings.tsx:297 — HARDCODED English (pas de t() key!)

```
"Preserve your identity across enhancement sessions. Prevents AI from changing your skin tone, gender, or age group."
```

**3 protections mentionnées sur 30+ réelles. Double bug : hardcoded (pas i18n) + underdescribes.**

#### fr.ts:196 — Translation clé `settings.characterLock.description`

```
"Préservez votre identité entre les sessions d'amélioration. Empêche l'IA de modifier votre teint, genre ou tranche d'âge."
```

Même contenu limité que le hardcode. **Mais Settings.tsx:297 ne l'utilise même pas (`t('settings.characterLock.description')` n'est pas appelé)** — mismatch total entre la clé i18n et l'affichage réel.

#### DeactivationDialog bullets (fr.ts:390-396)

| Bullet | Mapping backend | Couche |
|---|---|---|
| `phenotypic` — Profil phénotypique (forme du visage, traits, pigmentation, cheveux) | markers_jsonb.phenotypic | Couche 1, lock #5 |
| `cephalometric` — Anchors céphalométriques (IPD, indices forensiques) | markers_jsonb.cephalometric | Couche 1, lock #6 |
| `distinctiveMarks` — Marques distinctives (grains de beauté, cicatrices, etc.) | markers_jsonb.distinctive_marks | Couche 1, lock #7 |
| `referencePhotos` — Photos de référence | reference_photo_url | Couche 1, lock #4 |
| `driftHistory` — Historique d'apprentissage, compteurs Anti-Drift | consecutive_drift_blocks | Couche 4, locks #24-26 |
| `styleMatrix` — Empreinte esthétique | style_matrix | Style (non-biometric) |

**DeactivationDialog manque :** body_morphology (#8), iris lock (#11), hair coverage lock (#12), skin mapping moles/scars (#13), DNA LOCK/osteological (#9), MYOLOGY FREEDOM (#10), CEPHALOMETRIC_ANCHORS (#15-22), TRICHOLOGICAL LOCK (#22), multi-subject locks (#27-30).

#### CharacterLockIntroDialog

Parle uniquement de "générer des images fidèles depuis vos personnages" et "Studio Restore préserve / Magic Transform réinvente" — aucune mention spécifique des mécanismes biométriques.

---

## AXE 3 — Matrice de cohérence Frontend vs Backend {#axe-3}

### Score : 2/10 🔴 CRITIQUE

| Lock backend | N° | Mentionné Settings description | Mentionné DeactivationDialog | Mentionné ailleurs frontend |
|---|---|---|---|---|
| Skin tone lock | 1 | ✅ | ✅ (phéno) | — |
| Gender preservation | 2 | ✅ | ✅ (phéno) | — |
| Age group lock | 3 | ✅ | ✅ (phéno) | — |
| Reference photo anchor | 4 | ❌ | ✅ (referencePhotos) | — |
| Phenotypic profile (visage/traits/pigmentation/cheveux) | 5 | ❌ | ✅ (phenotypic) | — |
| Cephalometric anchors (IPD, indices) | 6 | ❌ | ✅ (cephalometric) | — |
| Distinctive marks (moles, freckles, scars) | 7 | ❌ | ✅ (distinctiveMarks) | — |
| Body morphology (Sheldon somatotype + ratios) | 8 | ❌ | ❌ | ❌ **GAP** |
| DNA LOCK / Osteological (mandibular angle, zygomatic, etc.) | 9 | ❌ | ❌ | ❌ **GAP** |
| MYOLOGY FREEDOM (expressions autorisées) | 10 | ❌ | ❌ | ❌ **GAP** |
| IRIS LOCK (couleur des yeux) | 11 | ❌ | ❌ | ❌ **GAP** |
| HAIR COVERAGE LOCK (calvitie, rasé) | 12 | ❌ | ❌ | ❌ **GAP** |
| SKIN MAPPING (moles/cicatrices locked, acné 30%) | 13 | ❌ | ❌ | ❌ **GAP** |
| BODY INFERENCE (somatotype depuis cou) | 14 | ❌ | ❌ | ❌ **GAP** |
| CEPHALOMETRIC FORENSIC (bigonial, facial thirds, canthal tilt, nasal index) | 15-22 | ❌ | ❌ | ❌ **GAP** |
| TRICHOLOGICAL LOCK (hairline position) | 22 | ❌ | ❌ | ❌ **GAP** |
| FACE LOCK per-session Gemini | 23 | ❌ | ❌ | ❌ **GAP** |
| Anti-drift (skin_radical, gender_flip, age_radical) | 24-26 | ❌ | ✅ (driftHistory) | — |
| Multi-subject locks (couples, groupes) | 27-30 | ❌ | ❌ | ❌ **GAP** |

**Bilan : Settings description couvre 3/30 locks. DeactivationDialog couvre 8/30. 12 locks avec ZÉRO présence frontend.**

### Critique rétrospective

**MAUVAISE DÉCISION** : La description Settings a été écrite à V1 ("skin tone, gender, age group") et n'a jamais été mise à jour malgré 30+ versions d'ajouts backend. Le résultat : le produit est beaucoup plus puissant que ce que l'utilisateur perçoit, ce qui nuit à la valeur perçue ET à la confiance (l'utilisateur ne sait pas ce qu'il active).

**Impact utilisateur concret** : L'utilisateur active Character Lock en croyant protéger 3 choses. En réalité le système protège 30 dimensions biométriques incluant IPD forensique, osteological locks, iris color, calvitie, moles et cicatrices. Cette sous-description est un manque à gagner commercial majeur (feature selling point non exploité) et une inconsistance RGPD potentielle (l'utilisateur consent à la collecte de données dont il ignore la portée complète).

---

## AXE 4 — Bugs secondaires détectés {#axe-4}

### Score : 4/10 🔴

| # | Bug | Fichier:ligne | Impact |
|---|---|---|---|
| B1 | Settings.tsx:297 — description HARDCODED ENGLISH — n'utilise pas `t('settings.characterLock.description')` malgré clé i18n existante en 6 langues | `Settings.tsx:297` | 🔴 Utilisateurs non-anglais voient EN même si langue FR/ES/DE/PT/IT sélectionnée |
| B2 | fr.ts:196 / en.ts (**à vérifier**) — `characterLock.description` existe mais n'est pas consommé dans Settings.tsx | `Settings.tsx:297` + `translations/fr.ts:196` | 🟡 Clé i18n orpheline |
| B3 | `markers_jsonb.body_morphology` non mentionné dans DeactivationDialog bullets alors que le système le collecte et le stocke | `fr.ts:390-396` (×6 langues) | 🟡 RGPD Art. 13 — incomplétude de l'information collectée |

---

## Synthèse Globale — Scorecard {#synthese}

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| AXE 1 — Qualité biometric locks backend | 9/10 | ✅ | Architecture solide, 30+ locks, 5 couches |
| AXE 2 — Description frontend | 1/10 | 🔴 | Settings hardcoded EN, 3/30 locks mentionnés |
| AXE 3 — Cohérence FE↔BE | 2/10 | 🔴 | 12 locks avec zéro présence frontend |
| AXE 4 — Bugs secondaires | 4/10 | 🔴 | i18n non utilisé, body_morphology absent RGPD |
| **GLOBAL** | **4/10** | 🔴 | Backend excellent, frontend sous-décrit |

**Score moyen pondéré : 4/10** — Le gap n'est pas technique (le backend fonctionne), il est de **communication produit** et de **cohérence RGPD**.

**Référence audit précédent** : AUDIT_PERSONA_SETTINGS_PRESET_2026-04-29 (P0.2 — styles silencieux) révèle un second gap : même quand le character lock N'est PAS actif (confidence < 0.3), les styles esthétiques (qui ne sont PAS des biometric locks) devraient quand même s'appliquer. Les deux audits partagent la même root cause : une gate `characterLockActive` trop large qui couple biometrics ET aesthetics.

---

## Plan 30 TO 3 {#plan}

### PLAN A (RECOMMANDÉ) — Fix description + i18n wire-up + DeactivationDialog enrichi
**Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10**

1. **Settings.tsx:297** — Remplacer la description hardcoded par `t('settings.characterLock.description')` (clé i18n déjà existante → 0 travail traduction)
2. **translations/*.ts ×6** — Enrichir `characterLock.description` avec les locks réels (grouper en 3 phrases : biométrique visage + corps + défense anti-drift)
3. **DeactivationDialog bullets** — Ajouter `body_morphology` bullet + enrichir descriptions existantes (iris, hair coverage, DNA lock)

**Fichiers :** Settings.tsx + translations ×6 + DeactivationConfirmDialog.tsx (si les bullets y sont rendus)
**Risques :** Aucun sur le backend. Strings trop longues → adapter pour rester concises.

### PLAN B — + Tooltip enrichi sur Settings Character Lock
**Impact: 8/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10**

Plan A + remplacer la `<p>` description Settings par un composant Tooltip qui liste les protections en 6 catégories visuelles (avec icônes).
**Risques :** Complexité UI légèrement plus élevée, impact moindre sur RGPD clarity.

### PLAN C — Page dédiée "Biometric Protection Explained"
**Impact: 7/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10**

Créer une page expliquant toutes les protections, liée depuis Settings.
**Risques :** Nouvelle page = routage + SEO + maintenance.

---

## Matrice Pareto P0/P1/P2 {#pareto}

### P0 — Urgent (< 2h, bug UX + risque RGPD)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P0.1 | Fix Settings.tsx:297 hardcode → utiliser `t('settings.characterLock.description')` | 5 min | 🔴 RGPD + i18n fix | `Settings.tsx:297` |
| P0.2 | Enrichir `characterLock.description` ×6 langues (3 phrases : face biometrics + body + anti-drift) | 30 min | Valeur perçue + RGPD | `translations/*.ts` ×6 |
| P0.3 | Ajouter bullet `body_morphology` dans DeactivationDialog ×6 langues | 15 min | RGPD Art. 13 complétude | `translations/*.ts` ×6 |

### P1 — Sprint suivant (< 4h, amélioration significative)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P1.1 | Enrichir DeactivationDialog bullets : iris lock, hair coverage, DNA lock, MYOLOGY, skin mapping | 1h | Complétude RGPD | `translations/*.ts` ×6 |
| P1.2 | Ajouter sous-section Settings "Ce qui est protégé ▾" (collapsible, 6 catégories avec icônes) | 2h | Valeur perçue premium | `Settings.tsx` + nouvelles clés i18n |

### P2 — Vague future

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P2.1 | CharacterLockIntroDialog — ajouter liste des protections (5 bullets animés) | 3h | Onboarding premium | `CharacterLockIntroDialog.tsx` |
| P2.2 | CharacterLockProgress — badge "30 dimensions protégées" au niveau Expert | 2h | Gamification | `CharacterLockProgress.tsx` |

---

## Pied de page

**Date :** 2026-04-29 | **Auditeur :** Claude Sonnet 4.6 | **Mode :** READ-ONLY (audit seul, aucun code écrit)

**Prochaine étape recommandée :** Approbation Plan A (P0.1 + P0.2 + P0.3 en < 1h) → puis exécution AUDIT_PERSONA_SETTINGS_PRESET_2026-04-29 Plan A (P0.1 + P0.2 + P1.1).

**Prévention future :** Toute nouvelle couche biométrique ajoutée au backend doit synchroniser :
1. `translations/*.ts` — `characterLock.description` (Settings)
2. `translations/*.ts` — `deactivationDialog.bullet.*` (RGPD Art. 17)
3. Ce fichier d'audit (inventaire de référence)

**Références croisées :**
- AUDIT_PERSONA_SETTINGS_PRESET_2026-04-29.md — AXE 2 (styles silencieux, même gate `characterLockActive`)
- VERIFICATION_V35_1_CHARACTER_STYLE_2026-04-28.md — gap BE→génération non détecté
- faithfulEngine.ts:787-808 — HUMAN_BIOMETRIC_LOCK + CEPHALOMETRIC_ANCHORS (source de vérité)
- personaEngine.ts:207-263 — buildPersonaIdentityBlock (phenotypic + cephalometric + distinctive_marks + body_morphology)

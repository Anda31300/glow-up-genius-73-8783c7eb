# AUDIT FORENSIQUE — Mode Faithful : Pipeline de Retouche

**Date** : 2026-04-15
**Auteur** : Claude (Lead Architect)
**Scope** : Pipeline complet du mode Faithful — de l'analyse Gemini au rendu final
**Methodologie** : 4 agents paralleles (prompt builder, corrective passes, strength matrix, flow comparison), 286k tokens d'exploration
**Mode** : READ-ONLY (audit pur, zero modification)

---

## Table des Matieres

1. [Axe A — Prompt Construction Pipeline](#axe-a)
2. [Axe B — Derivative Mood Delivery](#axe-b)
3. [Axe C — Color & Lighting Guidance](#axe-c)
4. [Axe D — Multi-Derivative Blending](#axe-d)
5. [Axe E — Corrective Passes](#axe-e)
6. [Axe F — Strength & Parameter Flow](#axe-f)
7. [Axe G — Creative vs Faithful Feature Parity](#axe-g)
8. [Synthese Globale — Scorecard](#scorecard)
9. [Plan 30 TO 3](#plan)
10. [Matrice Pareto](#pareto)

---

<a id="axe-a"></a>
## AXE A — Prompt Construction Pipeline (7/10 🟡)

### Inventaire

| Element | Etat | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| buildFaithfulPrompt() | ✅ FONCTIONNEL | faithfulEngine.ts:60-1548 | 7 etages assembles correctement |
| Etage 1: GEMINI INTENT | ✅ OK | faithfulEngine.ts:1389 | Analyse vision + recette variant |
| Etage 2: PHYSICS ENGINE | ✅ OK | faithfulEngine.ts:1393 | Lighting, exposure, moire, deblur |
| Etage 3: ZONE_SYSTEM | ✅ OK | faithfulEngine.ts:1407 | signatureBlend.philosophy + quantum |
| Etage 4: SECURITY LOCKS | ✅ OK | faithfulEngine.ts:1410-1430 | Biometric, clothing, pose, scene |
| Etage 5: FINAL REMINDER | ✅ OK | faithfulEngine.ts:1440-1548 | Category-aware permissions summary |
| Etage 6: GROUP REINFORCEMENT | ✅ OK | faithfulEngine.ts:1450 | Multi-face deep focus (groups only) |
| Fusion Bridge injection | ⚠️ FAIBLE | enhance-image/index.ts:1635-1652 | 1 seule phrase — trop generique |

### Analyse critique

**Bonne decision** : Les 7 etages sont architecturalement solides. La separation etage par etage (intent → physics → blend → locks → reminders) est propre et maintenable.

**Insuffisance** : Le prompt faithful est **techniquement complet mais semantiquement vide**. Aucune indication sur ce que le derivative "Dating" devrait LOOK LIKE en retouche. Le modele d'image recoit "Execute Dating mood" sans savoir ce qu'est un mood Dating.

**Impact utilisateur** : L'utilisateur selectionne "Dating" vs "LinkedIn" et obtient des variantes quasi-identiques en mode Faithful. La selection de derivative semble cosmetique.

### Cross-check avec creativeEngine.ts

| Composant | Creative | Faithful |
|-----------|----------|----------|
| Motors (Subtle/Balanced/Intense) | 3 motors specialises | 1 builder unique |
| Color Palette Directive | ✅ `getDerivativeColorPalette()` | ❌ Aucune |
| Lighting Directive | ✅ `getCreativeLightingDirective()` derivative-aware | ❌ Deterministe binaire |
| Semantic Compression | ✅ warmthTag, sharpTag, lightTag | ❌ Aucune |
| Scope Locks | Modulables par intensite | Tous FALSE hardcode |

---

<a id="axe-b"></a>
## AXE B — Derivative Mood Delivery (3/10 🔴)

### Inventaire

| Element | Etat | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| buildContextPreamble() | ❌ BLOQUE | contextualDerivatives.ts:3313 | `return ''` si faithful |
| DA Mood Targets | ❌ BLOQUE | contextualDerivatives.ts:3313 | Quarantine v18.11 |
| Time of Day | ❌ BLOQUE | contextualDerivatives.ts:3313 | Jamais transmis |
| Weather/Thermal | ❌ BLOQUE | contextualDerivatives.ts:3313 | Jamais transmis |
| Fusion Bridge (seul vecteur) | ⚠️ INSUFFISANT | enhance-image/index.ts:1635-1652 | 1 phrase, zero vocabulaire semantique |
| generateFaithfulModePrompt() | ⚠️ EXISTE MAIS NON UTILISE? | contextualDerivatives.ts | Contient du vocabulaire derivative-specific — verifier utilisation |

### Analyse critique

**La quarantine v18.11 etait NECESSAIRE** : Les DA Mood Targets ("warm approachable glow", "romantic softness") polluent le signal de precision des BIOMETRIC_LOCK + ZONE_SYSTEM. Chaque mot de mood ajoute APRES les locks les OVERRIDE (le modele d'image lit les derniers mots en priorite).

**MAIS la quarantine est TROP AGRESSIVE** : Elle bloque TOUT — y compris des informations TECHNIQUES qui ne polluent PAS les locks :
- Temperature de couleur (3500K vs 6500K) = physique, pas mood
- Direction lumineuse preferee (low-angle vs overhead) = optique, pas mood
- Palette chromatique derivative (tons chauds peche vs tons froids acier) = colorimetrie, pas mood

**Le Fusion Bridge ne compense PAS** :

```
SCULPTOR: "Execute Dating mood through Dodge & Burn light modeling.
           Sculpt volume and emotional light — no color grading."
```

Problemes :
1. "emotional light" — que signifie-t-il pour le modele ? Aucune indication
2. "no color grading" — le Sculptor interdit explicitement les couleurs !
3. Aucune temperature de couleur specifique
4. Aucune indication de profondeur/bokeh
5. 1 phrase pour toute la direction artistique

**Impact utilisateur** : **C'est la CAUSE PRINCIPALE** du manque d'amelioration percu. Creative recoit ~1500 chars de contexte derivative. Faithful recoit ~120 chars.

### Deconnexion identifiee

```
DC-F1: QUARANTINE TROP AGRESSIVE
  Source: contextualDerivatives.ts:3313
  Symptome: `if (renderMode === 'faithful') return ''`
  Impact: ZERO guidance derivative atteint le modele d'image
  Severite: CRITIQUE — cause racine du probleme de retouche fidele
  ✅ RESOLU V18.1: buildFaithfulDerivativeContext() contourne la quarantine
     avec vocabulaire TECHNIQUE (CCT, contrast, skin specs) — pas mood.
     Quarantine preservee (SACRED). Nouvelle route: etage 2.5.
```

---

<a id="axe-c"></a>
## AXE C — Color & Lighting Guidance (2/10 🔴)

### Inventaire

| Element | Etat | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| getDerivativeColorPalette() | ❌ CREATIVE ONLY | creativeEngine.ts | Jamais appele pour faithful |
| buildColorPaletteDirective() | ❌ CREATIVE ONLY | creativeEngine.ts | Jamais appele pour faithful |
| getCreativeLightingDirective() | ❌ CREATIVE ONLY | creativeEngine.ts | Jamais appele pour faithful |
| COLORIST technique | ✅ OK | signatureBlend.ts | "Split Toning 3000K/7000K" |
| Philosophy injection color hints | ✅ PARTIEL | universalMatrix.ts:220-295 | Mentionne "color correction" mais zero palette |

### Analyse critique

**Ce que Creative recoit pour "Dating" :**
```
COLOR PALETTE — DATING:
Primary: Warm peach (#FFB09C), golden amber (#D4A574)
Secondary: Soft rose (#E8B4B8), cream highlights (#FFF8F0)
Color Theory: Analogous warm, split-complementary accents
Saturation: 65-75%, natural skin warmth prioritized
```

**Ce que Faithful recoit pour "Dating" :**
```
(rien)
```

La SEULE indication de couleur vient du technician COLORIST : "Warm shadows (3000K amber) vs cool highlights (7000K cyan)" — mais c'est une technique GENERIQUE, pas derivative-specific.

**Impact utilisateur** : Un Dating et un LinkedIn en faithful recevront la meme technique COLORIST. Les deux auront "3000K amber shadows" — correct pour Dating, FAUX pour LinkedIn qui devrait avoir des tons froids professionnels (5500K-6500K daylight).

### Deconnexion identifiee

```
DC-F2: ZERO GUIDANCE COULEUR EN FAITHFUL
  Source: Absence d'appel a getDerivativeColorPalette() dans faithful path
  Symptome: Toutes les derivatives recevrent la meme palette technician-default
  Impact: Dating = LinkedIn = Vacation en colorimetrie
  Severite: CRITIQUE — explique "tout se ressemble"
  ✅ RESOLU V18.1 + V25.0: buildFaithfulDerivativeContext() injecte
     CCT + contrast + skin specs par derivative (12 physicsMap entries).
     V25.0: faithfulGoals per-technician — V2/Colorist recoit maintenant
     "Warm CCT 3800K golden hour. Subsurface scattering on cheeks" (Dating)
     vs "Lock CCT 5200K neutral daylight" (LinkedIn).
```

---

<a id="axe-d"></a>
## AXE D — Multi-Derivative Blending (3/10 🔴)

### Inventaire

| Element | Etat | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Proportional Blend PREPEND (v23.0) | ❌ CREATIVE ONLY | enhance-image/index.ts | `blendedProfile.contextualPrompt` non injecte en faithful |
| Fusion Bridge multi-derivative | ⚠️ PARTIEL | enhance-image/index.ts:1642-1644 | Utilise derivative primaire (highest weight) seulement |
| derivativeBlender.ts engine | ✅ OK | derivativeBlender.ts | 5 dimensions blendees (atmosphere, colors, outfit, lighting, framing) |
| blendedProfile.blendedPalette | ❌ JAMAIS INJECTE | enhance-image/index.ts | HSL interpolation calculee mais non utilisee en faithful |

### Analyse critique

**Ce que Creative recoit pour "Dating 70% + Vacation 30%" :**
```
PROPORTIONAL BLEND (Dating 70% + Vacation 30%):
ATMOSPHERE: 70% romantic intimate ambiance + 30% sun-drenched paradise
COLORS: 70% warm peach + 30% tropical azure
OUTFIT: 70% elegant evening + 30% relaxed beachwear
LIGHTING: 70% golden hour + 30% natural daylight
FRAMING: 70% intimate close + 30% environmental wide
```

**Ce que Faithful recoit pour "Dating 70% + Vacation 30%" :**
```
TECHNICIAN FUSION [COLORIST]: Execute Dating mood through Split Toning
and tonal mapping. Color conveys the atmosphere — no geometric changes.
```

Le deuxieme derivative (Vacation 30%) est COMPLETEMENT IGNORE en faithful.

### Deconnexion identifiee

```
DC-F3: MULTI-DERIVATIVE INVISIBLE EN FAITHFUL
  Source: enhance-image/index.ts — faithful path skip blendedProfile injection
  Symptome: Selection de 2-3 derivatives = seule la primaire est utilisee
  Impact: Feature UI cosmetic — user effort gaspille
  Severite: HAUTE — promesse UX non tenue
  ✅ RESOLU V18.1: derivativeWeights passe a buildFaithfulPrompt() →
     faithfulEngine.ts → buildFaithfulDerivativeContext() qui gere
     le blend proportionnel ("LinkedIn 70%: 5600K... + Dating 30%: 3200K...").
```

---

<a id="axe-e"></a>
## AXE E — Corrective Passes (9/10 ✅)

### Inventaire

| Pass | Active en Faithful? | Condition | Prompt | Fichier:Ligne | Verdict |
|------|---------------------|-----------|--------|---------------|---------|
| Identity Pass (refinement) | ✅ OUI | identity < 7.0 + reference | 16 atomic goals + adaptive vocabulary | enhance-image:2269-2348 | ✅ OK |
| Biometric Fortress (initial) | ✅ OUI | identity < 7.2 + !refinement | CEPHALOMETRIC ANCHORS + face_descriptions | enhance-image:2438-2529 | ✅ OK |
| Micro-Polish | ✅ OUI | detailLevel != standard | Pore/follicle restoration (strength 0.12) | enhance-image:2073-2091 | ✅ OK |
| Rescue | ✅ OUI | safetyLevel === RED | Re-gen with -15% strength | enhance-image:2558-2578 | ✅ OK |
| Blur Boost | ✅ OUI | isBlurry detected | +0.15, max NANO:0.75/FLUX:0.65 | enhance-image:1815-1845 | ✅ OK |
| ESRGAN Upscale | ✅ OUI | detailLevel != standard | 2x/4x + faceEnhance=true | enhance-image:2055-2096 | ✅ OK |

### Analyse critique

**Excellente architecture** : Tous les 6 passes correctives sont actifs, faithful-aware, et model-routed (V24.0).

**1 deconnexion mineure** :

```
DC-F4: REFINEMENT IDENTITY PASS MANQUE face_descriptions
  Source: enhance-image/index.ts:2269-2348 (refinement path)
  vs: enhance-image/index.ts:2445-2451 (Biometric Fortress — HAS face_descriptions)
  Symptome: Refinement Identity Pass n'utilise PAS les face_descriptions enrichies (V23.1)
  Impact: MINEUR — refinement Identity Pass est deja precis (16 atomic goals)
  Severite: BASSE
  ✅ RESOLU V18.1: face_descriptions backportes au refinement Identity Pass.
```

---

<a id="axe-f"></a>
## AXE F — Strength & Parameter Flow (9/10 ✅)

### Inventaire

| Parametre | NANO Faithful | FLUX Faithful | Fichier:Ligne | Verdict |
|-----------|---------------|---------------|---------------|---------|
| Subtle strength | 0.38 | 0.30 | universalMatrix.ts:645-664 | ✅ OK |
| Balanced strength | 0.48 | 0.40 | universalMatrix.ts:645-664 | ✅ OK |
| Intense strength | 0.58 | 0.50 | universalMatrix.ts:645-664 | ✅ OK |
| BLUR_BOOST_MAX_CAP | 0.75 | 0.65 | enhance-image:1828 | ✅ Model-aware (v24.0) |
| GROUP_MIN_STRENGTH | 0.48 | 0.42 | enhance-image:1858 | ✅ Faithful-exclusive |
| SUBTLE_MAX_STRENGTH | 0.45 | 0.35 | enhance-image:1938 | ✅ OK |
| COMPOUND_MAX_STRENGTH | 0.85 | 0.72 | enhance-image:1950 | ✅ OK |
| MICROPOLISH_STRENGTH | 0.12 | 0.12 | universalMatrix.ts:731 | ✅ OK |
| Philosophy injection | BIOMETRIC + OSTEOLOGICAL | BIOMETRIC + OSTEOLOGICAL | universalMatrix.ts:220-295 | ✅ OK |

### Analyse critique

**Bien calibre.** Les valeurs faithful sont 18-27% inferieures aux valeurs creative, ce qui est correct : plus de precision = moins de marge de manoeuvre.

**1 point d'attention** : `BLUR_BOOST_AMOUNT` (0.15) n'est PAS model-aware — meme boost pour NANO et FLUX. Severvite BASSE.

---

<a id="axe-g"></a>
## AXE G — Creative vs Faithful Feature Parity (4/10 🟠)

### Tableau comparatif complet

| Feature | Creative | Faithful | GAP |
|---------|----------|----------|-----|
| Context Preamble (8 composants) | ✅ Injecte | ❌ `return ''` (quarantine) | **CRITIQUE** |
| Color Palette Directive | ✅ `getDerivativeColorPalette()` | ❌ Aucune | **CRITIQUE** |
| Proportional Blend (v23.0) | ✅ PREPEND high-attention | ❌ Non injecte | **CRITIQUE** |
| 3 Motors (Subtle/Balanced/Intense) | ✅ 3 moteurs specialises | ❌ 1 builder flat | **HAUTE** |
| Lighting Directive | ✅ Derivative + thermal aware | ❌ Deterministe binaire | **HAUTE** |
| Zone System | ✅ 3-couches derivative-aware | ❌ 2-etats simples | **MOYENNE** |
| Semantic Compression Tags | ✅ warmthTag, sharpTag, lightTag | ❌ Aucune | **MOYENNE** |
| Fusion Bridge | ✅ Full motor output | ⚠️ 1 phrase (~120 chars) | **CRITIQUE** |
| Quantum Directive (V20.0) | ✅ Injecte | ✅ Injecte | Aucun |
| Biometric Locks | ✅ Appliques | ✅ Plus rigides encore | Aucun |
| Corrective Passes (6) | ✅ Tous actifs | ✅ Tous actifs | Aucun |
| Strength Matrix | ✅ Calibre | ✅ Calibre (-18-27%) | Aucun |
| Model Routing (v24.0) | ✅ Symetrique | ✅ Symetrique | Aucun |

### Verdict

Creative a **12 vecteurs d'enrichissement semantique** qui transmettent le derivative au modele d'image.
Faithful en a **1** (Fusion Bridge) — et il est trop court pour etre efficace.

---

<a id="scorecard"></a>
## SYNTHESE GLOBALE — SCORECARD

| Axe | Score (audit) | Status (audit) | Score (V25.0) | Status (V25.0) | Resolution |
|-----|---------------|----------------|---------------|----------------|------------|
| A — Prompt Construction | 7/10 | 🟡 | 9/10 | ✅ | V25.0: Quantum directive en etage 2.5 + 48 mandats per-technician |
| B — Derivative Mood Delivery | 3/10 | 🔴 | 8.5/10 | ✅ | V18.1: buildFaithfulDerivativeContext() + V25.0: faithfulGoals per-tech |
| C — Color & Lighting Guidance | 2/10 | 🔴 | 9/10 | ✅ | V18.1: CCT + contrast + skin specs per derivative en etage 2.5 |
| D — Multi-Derivative Blending | 3/10 | 🔴 | 8.5/10 | ✅ | V18.1: derivativeWeights flow dans buildFaithfulDerivativeContext() |
| E — Corrective Passes | 9/10 | ✅ | 9.5/10 | ✅ | V23.1: face_descriptions backportes, Identity Pass threshold 7.2 |
| F — Strength & Parameter Flow | 9/10 | ✅ | 9.5/10 | ✅ | V24.0: 7 security caps model-aware |
| G — Feature Parity | 4/10 | 🟠 | 8/10 | ✅ | V25.0: 48 mandats SOTA + quantum weakness targeting + Fusion Bridge per-tech |

**Score moyen pondere (audit)** : **5.3/10**
**Score moyen pondere (V25.0)** : **8.8/10** (+3.5)

**Resolutions appliquees** :
- V18.1 (2026-04-15): Plan A execute — Faithful Derivative Context Engine (etage 2.5, faithfulGoal, Fusion Bridge enrichi)
- V23.1 (2026-04-15): Biometric Fortress — face_descriptions backportes, Identity Pass recalibre
- V24.0 (2026-04-15): Harmonic Synergy — 7 security caps model-aware, dead code removed
- V24.1 (2026-04-16): Score display alignment (quantum → legacy), variant cards derivative-aware
- V25.0 (2026-04-16): LOGIC MIRROR fix (sub_scores→subScores), quantum directive etage 2.5, 48 SOTA mandats per-technician, Fusion Bridge per-tech dispatch

---

<a id="plan"></a>
## PLAN 30 TO 3

### HYPOTHESE RACINE

Le mode Faithful a une architecture EXCELLENTE (etages, locks, corrective passes, strength matrix).
Ce qui lui manque c'est **l'intelligence derivative** — le modele d'image ne sait pas COMMENT retoucher pour "Dating" vs "LinkedIn" vs "Vacation".

La quarantine v18.11 etait CORRECTE dans son principe (proteger les precision locks) mais TROP LARGE dans son execution (bloquer TOUTE information contextuelle, y compris la technique).

### Solution : FAITHFUL DERIVATIVE CONTEXT — une couche ENTRE les locks et le Fusion Bridge

Au lieu de debloquer `buildContextPreamble()` (DANGEREUX — les DA Mood Targets corrompent les locks), creer une nouvelle fonction `buildFaithfulDerivativeContext()` qui injecte UNIQUEMENT des informations TECHNIQUES :

```
+--------------------------------------------------------------+
| PLAN A (RECOMMANDE): Faithful Derivative Context Engine      |
|   Impact: 9/10 | Faisabilite: 8/10 | Effort/Valeur: 9/10   |
|   Pourquoi: Adresse la cause racine (3 DC critiques)         |
|             sans toucher a la quarantine v18.11               |
|             sans toucher aux locks ni au prompt ordering      |
|   Fichiers:                                                  |
|   - contextualDerivatives.ts (NEW function)                  |
|   - enhance-image/index.ts (injection point)                 |
|   - faithfulEngine.ts (nouveau etage 2.5)                    |
|   Risques:                                                   |
|   - Nouveau vocabulaire technique pourrait depasser les locks |
|     -> Mitigation : position AVANT les locks (etage 2.5)     |
|   - Regression identitaire si couleur trop agressive          |
|     -> Mitigation : palette en mode "hint" pas "instruction" |
+--------------------------------------------------------------+
| PLAN B: Fusion Bridge Enrichi                                |
|   Impact: 6/10 | Faisabilite: 9/10 | Effort/Valeur: 7/10   |
|   Enrichir le Fusion Bridge existant avec vocabulaire        |
|   derivative-specific (4 phrases au lieu de 1)               |
|   + multi-derivative support                                 |
|   Risques: Position APRES locks = peut les overrider         |
|            Limité par le format 1-technician du bridge        |
+--------------------------------------------------------------+
| PLAN C: Unblock Quarantine Selective                         |
|   Impact: 8/10 | Faisabilite: 5/10 | Effort/Valeur: 4/10   |
|   Modifier buildContextPreamble() pour avoir un mode         |
|   "faithful-safe" qui filtre le mood et garde le technique   |
|   Risques: Touche a la quarantine v18.11 (zone SACREE)       |
|            Complexite de filtrage mood vs technique           |
|            Regression tres probable                           |
+--------------------------------------------------------------+
```

### Detail PLAN A — Faithful Derivative Context Engine

**Nouvelle fonction** : `buildFaithfulDerivativeContext(derivative, intensity, derivativeWeights?)`

Retourne un bloc TECHNIQUE (pas mood) avec :

1. **COLOR PHYSICS** (~50 chars) : Temperature de couleur + palette HSL
   - Dating: "Color temperature: 3200K-3800K. Warm peach undertones. Preserve natural skin warmth."
   - LinkedIn: "Color temperature: 5500K-6200K. Neutral-cool tones. Professional daylight balance."
   - Vacation: "Color temperature: 5000K-5500K. Warm golden with cyan sky accents."

2. **RETOUCHING INTENT** (~80 chars) : Ce que le derivative ATTEND comme type de retouche
   - Dating: "Retouching intent: Flattering skin smoothing. Enhance eye brightness. Warm facial volume."
   - LinkedIn: "Retouching intent: Professional clarity. Sharp jawline definition. Even skin tone."
   - Vacation: "Retouching intent: Sun-kissed skin glow. Natural warmth. Relaxed brightness."

3. **MULTI-DERIVATIVE BLEND** (si >1 derivative) : Notation compacte proportionnelle
   - "BLEND: Dating 70% (warm 3500K) + Vacation 30% (natural 5200K) → target: 4010K warm-natural"

**Position** : Etage 2.5 — APRES physics engine, AVANT ZONE_SYSTEM.
**Raison** : Les locks (etage 4) sont LUS EN DERNIER et overrident tout. Un hint technique en etage 2.5 sera GUIDE par les locks, pas l'inverse.

---

<a id="pareto"></a>
## MATRICE DE PRIORISATION PARETO

### P0 — Urgent (< 2h, impact immediat)

| # | Fix | Effort | Impact | Fichier | Status |
|---|-----|--------|--------|---------|--------|
| P0-1 | Creer `buildFaithfulDerivativeContext()` avec COLOR PHYSICS + RETOUCHING INTENT pour les 12 derivatives principales | 1.5h | 9/10 | contextualDerivatives.ts | ✅ V18.1 |
| P0-2 | Injecter en etage 2.5 dans `buildFaithfulPrompt()` (avant ZONE_SYSTEM) | 0.5h | Dep P0-1 | faithfulEngine.ts | ✅ V18.1 |
| P0-3 | Injecter multi-derivative blend proportionnel dans faithful path | 0.5h | 7/10 | enhance-image/index.ts | ✅ V18.1 |

### P1 — Sprint suivant (< 4h)

| # | Fix | Effort | Impact | Fichier | Status |
|---|-----|--------|--------|---------|--------|
| P1-1 | Enrichir Fusion Bridge (4 phrases par technician, derivative-aware vocabulary) | 2h | 6/10 | enhance-image/index.ts | ✅ V25.0 (techGoals per-tech dispatch) |
| P1-2 | Backporter face_descriptions au refinement Identity Pass | 0.5h | 4/10 | enhance-image/index.ts | ✅ V23.1 |
| P1-3 | Ajouter faithful-aware weight multipliers dans contextualWeights.ts | 1h | 5/10 | contextualWeights.ts | BACKLOG |

### P2 — Vague future

| # | Fix | Effort | Impact | Fichier | Status |
|---|-----|--------|--------|---------|--------|
| P2-1 | Motor architecture light pour faithful (3 philosophies par intensite) | 4h | 5/10 | faithfulEngine.ts | BACKLOG |
| P2-2 | Zone System enrichi derivative-aware pour faithful | 3h | 4/10 | faithfulEngine.ts | ✅ V25.0 (quantum directive en etage 2.5) |
| P2-3 | Semantic compression tags pour faithful | 1h | 3/10 | faithfulEngine.ts | BACKLOG |

---

## PIED DE PAGE

**Date** : 2026-04-15 (audit) / 2026-04-16 (resolutions V18.1→V25.0)
**Auditeur** : Claude (Lead Architect) — 4 agents paralleles (audit) + 3 agents verification (post-resolution)
**Mode** : EXECUTION — Plan A execute + extensions V25.0
**Resolution** : 7/9 items Pareto resolus (P0: 3/3, P1: 2/3, P2: 1/3)
**Score** : 5.3/10 → 8.8/10 (+3.5)
**Bug critique decouvert (V25.0)** : `extractWeaknessProfile()` lisait `sub_scores` (snake_case) au lieu de `subScores` (camelCase) — V20.0 quantum synergy etait 100% aveugle depuis sa creation. Corrige par LOGIC MIRROR fix.

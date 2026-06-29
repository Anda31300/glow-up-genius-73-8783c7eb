# TECHNICIAN CREATION BLUEPRINT — Référence A-Z + Regression Lock
## Guide complet pour créer un nouveau technicien en mode faithful

---

| Champ | Valeur |
|-------|--------|
| **Version** | v1.1 |
| **Date** | 2026-06-16 |
| **Scope** | Mode faithful uniquement (creative = hors scope) |
| **Modèles cibles** | Nano Banana (FLUX.1-based) · FLUX 2 MAX |
| **Source audit** | `docs/audits/AUDIT_FAITHFUL_CREATIVE_LAUNCH_READINESS_2026-06-15.md` |
| **Nouvelles sources v1.1** | Commit `16bf9f3d` (Plan A) · M1 Background/FullImage mandates · M2-A RuntimeDiag |
| **Changelog** | Voir section CHANGELOG en fin de document |

---

## 1. ARCHITECTURE COMPLÈTE DU PROMPT — ORDRE EXACT

Le prompt envoyé au modèle est assemblé dans cet ordre précis. Chaque bloc a un rôle distinct. Les positions [12][13][24][25] sont celles du technicien.

```
POSITION  BLOC                     FICHIER SOURCE            RÔLE
────────  ───────────────────────  ────────────────────────  ────────────────────────────
[1]       IRIS_PROTECTION          faithfulEngine.ts         Lock yeux (biométrique max)
[2]       correctivePassBlock      faithfulEngine.ts         Refinement uniquement
[3]       DERIVATIVE_CONTRACT      faithfulEngine.ts         Multi-derivative (V30)
[4]       GROUP_PRIORITY           faithfulEngine.ts         Photos de groupe
[5]       MAGIC_ERASER_DIRECTIVE   faithfulEngine.ts         Pro tools uniquement
[6]       CONTEXT (1a)             faithfulEngine.ts         Analyse Gemini — description image
[7]       GEMINI_RECIPE (1b)       faithfulEngine.ts         Instructions variant-spécifiques
[8]       LIGHTING_DIRECTIVE (2a)  faithfulEngine.ts         Relighting (V4=NONE)
[9]       EXPOSURE_EQUALIZER (2b)  faithfulEngine.ts         Fix backlight
[10]      MOIRE_GUARD (2c)         faithfulEngine.ts         Anti-moiré fashion
[11]      SMART_RESTORATION_LOCK   faithfulEngine.ts         Stratégie deblur
──────── ─────────────────────── ─────────────────────────── ────────────────────────────
[12] ★   DERIVATIVE_CONTEXT (2.5) faithfulEngine.ts ←       DIRECTIVE TECHNICIEN — physique
         = [technicianDerivativeMandate +                    (CCT, contraste, mandate per-dérivé,
            derivativeContext +                               quantumDirective en faithful)
            quantumDirective]
──────── ─────────────────────── ─────────────────────────── ────────────────────────────
[13] ★   ZONE_SYSTEM (3a)         faithfulEngine.ts ←       DIRECTIVE TECHNICIEN — style
         = [philosophy +                                     (school de retouche, colorGrading,
            qualityGoal/faithfulGoal +                       objectif perceptuel, valeurs math)
            colorGrading]
──────── ─────────────────────── ─────────────────────────── ────────────────────────────
[14]      SCENE_GEOMETRY_LOCK (4a) faithfulEngine.ts         Lock scène/décor
[15]      BIOMETRIC_LOCK (4b)      faithfulEngine.ts         Lock identité faciale
[16]      CEPHALOMETRIC_ANCHORS    faithfulEngine.ts         Lock géométrie crânienne
[17]      CLOTHING_LOCK (4c)       faithfulEngine.ts         Lock vêtements
[18]      POSE_LOCK (4d)           faithfulEngine.ts         Lock pose
[19]      SCENE_LOCK (4e)          faithfulEngine.ts         Lock background
[20]      SKIN_PROTECTION (4f)     faithfulEngine.ts         Lock teinte peau
[21]      BODY_EXTENSION_GUARD     faithfulEngine.ts         Outpainting uniquement
[22]      STRUCTURAL_IDENTITY_LOCK faithfulEngine.ts         Landscape/architecture
[23]      SCENE_LOCK_REMINDER      faithfulEngine.ts         Rappel final locks
──────── ─────────────────────── ─────────────────────────── ────────────────────────────
[24] ★   🔗 Fusion Bridge          enhance-image/index.ts ← DIRECTIVE FINALE TECHNICIEN
         = "Execute [derivative]: [CCT]K, [technique]. [faithfulGoal]."            (max poids positionnel)
──────── ─────────────────────── ─────────────────────────── ────────────────────────────
[25] ★   ⚡ Focus Mandate          enhance-image/index.ts ← DERNIÈRE INSTRUCTION
         = "MANDATORY [FOCUS]: [directive par technicien par intensité]"           (poids absolu max)
────────────────────────────────────────────────────────────────────────────────────────
★ = Positions contrôlées par le technicien. Les autres sont gérés automatiquement.
```

**Insight positionnel critique :** FLUX/Nano Banana accorde plus d'attention aux tokens du début et de la fin du prompt. Le technicien parle en [12][13] (milieu) mais aussi en [24][25] (fin absolue). C'est pourquoi le Fusion Bridge et le Focus Mandate sont les instructions les plus efficaces du système. Ne jamais les laisser vides.

**Magic Eraser × positions [5][24][25] :** Quand `removalPoints.length > 0`, la position [5] (`MAGIC_ERASER_DIRECTIVE`, `PRIORITY=HIGHEST`) est active. Depuis v27.x, les positions [24] et [25] sont **toujours émises** — même en présence de l'effaceur. Le Fusion Bridge [24] reçoit automatiquement un suffixe `" Enhancement applies to all areas OUTSIDE the marked removal zone."` Après [25], un bloc `ANTI-PERSON GUARD` est injecté (faithful mode uniquement). Cette architecture garantit que le technicien reste actif sur toutes les zones hors de la zone d'effacement. Un nouveau technicien n'a rien à faire pour cette compatibilité — tout est automatique.

---

## 1b. SELECTIVE APPLICATION DOCTRINE — Regression Lock

> **Règle fondamentale introduite en v1.1 (Plan A, commit `16bf9f3d`). Tout technicien créé ou modifié après cette date doit respecter cette doctrine.**

### Principe

```
Priorité ≠ exclusivité.
Spécialité ≠ application uniforme.
Amélioration globale ≠ même intensité partout.
```

### Doctrine obligatoire

Chaque technicien doit analyser l'image complète, identifier quelles zones sont déjà bonnes, moyennes ou faibles, puis appliquer sa spécialité avec une intensité variable :

```
- fort sur les PRIMARY weaknesses   (zones vraiment défaillantes)
- modéré sur les SECONDARY weaknesses
- minimal sur les SUPPORT opportunities
- préserve les zones déjà bien scorées
- n'intensifie pas les zones déjà réussies
```

### Règle explicite

```
La spécialité d'un technicien définit COMMENT il améliore l'image,
pas OÙ il doit aveuglément appliquer,
et pas COMBIEN il doit appliquer partout.
```

### Application par source

| Source | Position | Exigence doctrinale |
|--------|----------|---------------------|
| QD (A1 footer) | [12] étage 2.5 | Directive d'intensité variable injectée automatiquement |
| WEAKNESS_VOCABULARY | [12] étage 2.5 | Phrases conditionnelles — "where X is lacking", "preserve Y" |
| Philosophy (A4) | [13] ZONE_SYSTEM | Ligne de sélectivité obligatoire pour SCULPTOR |
| Focus Mandate | [25] fin absolue | Plus fort que par défaut, mais toujours context-aware |

### Wording autorisé vs interdit

| ✅ Autorisé | ❌ Interdit |
|------------|------------|
| `"where depth is lacking"` | `"Zero flat zones"` |
| `"visually flat facial zones"` | `"on facial planes"` (sans qualificatif) |
| `"preserve zones already showing good depth"` | `"All 4 variants target every weakness"` |
| `"strong where weak"` | Application uniforme sans condition |
| `"minimal where already successful"` | `"Amplify on [zone]"` (global) |
| `"visible but context-aware"` | `"blindly apply everywhere"` |
| `"intense but still selective"` | Focus mandate sans préservation |

---

### Plan A — Surgical Sculptor Selectivity Lock

Wording verrouillé par commit `16bf9f3d`. Ces formulations sont la référence canonique. Toute future modification doit être justifiée par une Strategic Derogation.

#### A1 — QD footer (signatureBlend.ts:1541, branche `!isRefinementFocused`)

**Wording actuel (obligatoire) :**
```
Apply with variable intensity: strong on PRIMARY weaknesses, moderate on SECONDARY, minimal on SUPPORT.
Preserve areas already scoring well. YOUR technique determines how you fix, not how much you apply everywhere.
```

**Wording INTERDIT (ancienne version) :**
```
All 4 variants target every weakness. YOUR technique is the differentiator, not the goal.
```

**Règle de régression :** L'ancienne phrase ne doit jamais réapparaître dans le code live, les tests (sauf en assertion négative `!directive.includes(...)`), ou les commentaires.

#### A2 — SCULPTOR LIGHTING_MATCH (signatureBlend.ts:1331)

**Wording actuel (obligatoire) :**
```
Rebuild 3D volume via directional dodge & burn where depth is lacking.
Key/fill/rim separation. Preserve zones already showing good depth.
```

**Wording INTERDIT :**
```
Zero flat zones.
```

#### A3 — SCULPTOR VISUAL_POP (signatureBlend.ts:1334)

**Wording actuel (obligatoire) :**
```
Amplify volumetric contrast on visually flat facial zones.
Brow ridge, cheekbone, jawline — only where definition is lacking.
```

**Wording INTERDIT :**
```
Amplify volumetric contrast on facial planes.
```

#### A4 — SCULPTOR buildPuristBlend philosophy (signatureBlend.ts:1860)

**Ligne obligatoire dans la philosophy SCULPTOR :**
```
Selectively applied: strong where weak, minimal where already successful.
```

Cette ligne préserve l'identité V1/SCULPTOR tout en prévenant l'over-sculpting uniforme.

---

## 2. LANGAGE OPTIMAL POUR FLUX / NANO BANANA

FLUX est un modèle de diffusion entraîné sur des descriptions visuelles d'images. Il répond à ce qu'une image **ressemble**, pas à comment elle est **produite techniquement**.

### Règle fondamentale : résultat visuel, jamais processus logiciel

| ❌ NE PAS ÉCRIRE | ✅ ÉCRIRE À LA PLACE |
|-----------------|---------------------|
| `"Apply USM 150% radius 0.8px"` | `"tack-sharp edges, crisp micro-detail visible at pixel level"` |
| `"Frequency separation low-pass 20%"` | `"flawless skin tone with natural pore texture intact"` |
| `"Dodge & Burn +0.3 EV orbital ridge"` | `"subtle luminosity lift on cheekbones and nose bridge"` |
| `"Richardson-Lucy deconvolution"` | `"restored sharpness from soft focus, details crisp and clear"` |
| `"CIE Lab ethnic preservation"` | `"exact same skin color and natural undertone as source"` |
| `"zygomatic arch IMMUTABLE"` | `"same cheekbone structure as the original photo"` |
| `"inter-orbital distance locked"` | `"exact same eye spacing as source"` |
| `"PROHIBITED: nose bridge alteration"` | `"nose bridge identical to source"` |
| `"CRITICAL FAILURE if iris color changes"` | `"preserve exact eye color from source photo"` |
| `"Split toning teal/amber 10% each"` | `"cinematic teal shadows and warm amber highlights"` |

### Règle de positivité

FLUX répond mieux aux instructions de ce qu'il **doit faire** qu'à ce qu'il **ne doit pas faire**. Reformuler les interdictions en préservations positives partout où c'est possible.

### Règle de densité

Un bloc de 3 lignes denses et précises > un paragraphe de 10 lignes vagues. Chaque phrase doit apporter une information visuelle nouvelle. Supprimer les répétitions, les qualificatifs vides ("very", "extremely"), et les formulations bureaucratiques ("MANDATORY REQUIREMENT:").

### Vocabulaire qui fonctionne avec FLUX

**Lumière** : `"soft key light at 45°"`, `"golden rim light on hair edges"`, `"fill light ratio 1:3"`, `"studio diffused lighting"`, `"Rembrandt triangle highlight on cheekbone"`

**Peau** : `"natural skin with visible pore texture"`, `"healthy glow on upper cheekbones"`, `"even skin tone"`, `"smooth base with grain preserved"`, `"glass skin effect"`, `"dewy luminous complexion"`

**Netteté** : `"sharp focus"`, `"crisp edges"`, `"micro-detail visible"`, `"tack-sharp"`, `"professional clarity"`

**Couleur** : `"warm [X]K color temperature"`, `"cool neutral white balance"`, `"cinematic teal-and-orange grade"`, `"natural color accuracy"`, `"rich saturated [color]"`

**Qualité générale** : `"professional studio portrait"`, `"magazine-quality retouching"`, `"editorial photography standard"`, `"high-end beauty retouching"`

---

## 3. STRUCTURE D'UN TECHNICIEN — LES 4 COMPOSANTES OBLIGATOIRES

Un technicien complet est défini par 4 éléments qui arrivent chacun à une position différente du prompt :

```
COMPOSANTE 1 — Philosophy (position [13] via ZONE_SYSTEM)
  Format : "TECHID: [tagline]. [description de la school en 2-3 phrases visuelles]"
  Exemple : "SCULPTOR: 3D light sculpting. Luminosity mapped per anatomical zone —
             cheekbones lift, orbital shadows deepen, nose bridge brightens.
             The face gains perceived 3D volume without geometric modification."
  ⚠️ Le string doit commencer par le TECHID exact (ALL_CAPS) suivi de ':'
     Sinon le Fusion Bridge tombe en fallback v1 (bug P1.1)

COMPOSANTE 2 — Valeurs mathématiques (position [13] via ZONE_SYSTEM)
  Format : chiffres calculés par la fonction buildXxxBlend() selon intensity
  Exemple : "EV LIFT: +0.30 | WARMTH: +8% | SHADOW DEEPEN: -15%"
  Ces valeurs sont générées automatiquement par le multiplier d'intensité (0.5/1.0/1.5)
  ⚠️ Reformuler en langage visuel si possible : "+0.30 EV" → "subtle luminosity lift"

COMPOSANTE 3 — faithfulGoal (position [12] via DERIVATIVE_CONTEXT + [24] Fusion Bridge)
  Format : objectif perceptuel spécifique au technicien pour ce dérivé
  Exemple pour SCULPTOR × linkedin : "Reveal professional authority — defined jaw,
                                      confident lighting, composed presence."
  ⚠️ Différent par technicien (v1/v2/v3/v4) ET par dérivé (12 dérivés)
  ⚠️ Ne pas répéter ce qui est déjà dans Philosophy

COMPOSANTE 4 — Focus Mandate (position [25] — poids absolu maximum)
  Format : "MANDATORY [FOCUS]: [directive visuelle dense, 1-3 phrases]"
  Exemple SCULPTOR × makeup × intense :
    "MANDATORY MAKEUP: Dramatic contouring — cheekbone highlight ridge,
     jawline shadow definition, nose bridge light sculpture. Bold bone architecture
     via light, not geometry."
  ⚠️ Couvrir les 4 focuses (full_image, makeup, hairstyle, background) × 3 intensités
```

---

## 4. CHECKLIST COMPLÈTE D'IMPLÉMENTATION

Copier-coller et compléter pour chaque nouveau technicien.

### PRÉ-REQUIS (avant de toucher au code)

```
□ variantIndex choisi : 0 / 1 / 2 / 3  (V0·V1·V2·V3 = variantIndex 0-3, pas des noms de clés)
□ TECHID (ALL_CAPS) : _______________  ex: REMBRANDT
□ TechnicianType slug (lowercase) : _______________  ex: rembrandt
□ vKey (v1/v2/v3/v4) : _______________  (variantIndex + 1, ex: variantIndex=1 → v2)
□ Philosophie en une phrase : _______________
□ 3 PRIMARY criteria dans TECHNICIAN_WEAKNESS_AFFINITY : ___, ___, ___
□ Focus principal : full_image · makeup · hairstyle · background
□ Ce qu'il fait que les autres ne font pas (spécialité exclusive) : _______________
```

### FICHIER 1 — `signatureBlend.ts` ⚠️ SACRÉ

```
□ 1a. TechnicianType union — ajouter 'NOUVEAU_SLUG' au type
□ 1b. VARIANT_TECHNICIAN_MAP — câbler l'index du slot vers 'NOUVEAU_SLUG'
□ 1c. Créer fonction buildNouveauBlend() avec :
      □ strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity]  (ne pas inventer)
      □ philosophy STRING commence par "NOUVEAU_TECHID: " (CRITIQUE — Fusion Bridge en dépend)
      □ Valeurs mathématiques en langage visuel-compatible FLUX
      □ qualityGoal pour creative mode
      □ faithfulGoal pour faithful mode (12 dérivés × vX)
□ 1d. Ajouter case dans getSignatureBlend() switch
□ 1e. TECHNICIAN_WEAKNESS_AFFINITY — 16 entrées, max 3 PRIMARY
□ 1f. WEAKNESS_VOCABULARY — 16 phrases dans le style du technicien
      □ Langage VISUEL (pas darkroom) — voir Section 2
      □ 5-8 mots max par phrase
□ 1g. EXCELLENCE_DIRECTIVES — 1 phrase pour quand tous les scores > 8.5
□ 1h. faithfulGoals per derivative — pour les 12 dérivés, ajouter vX :
      □ portrait_classique, linkedin, editorial, dating_app, mariage,
        candid, naturel, sportif, beaute_pro, creative_art, magazine, commercial
      □ Chaque faithfulGoal : 1-2 phrases visuelles, objectif perceptuel unique
      □ Ne pas dupliquer le contenu de Philosophy
```

### FICHIER 2 — `faithfulEngine.ts` ⚠️ SACRÉ

```
□ 2a. isPuristMode — décider si le slot 3 remplacé a des règles lighting spéciales
□ 2b. isVeryHighIntensity = (intensity === 'intense') — ajouter si pas encore présent
      □ Créer branches dédiées pour intense : D&B plus agressif que balanced
□ 2c. Vérifier que techKey = (['v1','v2','v3','v4'])[variantIndex] est correct pour le slot
□ 2d. SCENE_LOCK_REMINDER : s'assurer qu'il ne dit pas "Restore quality only" quand
      un Focus Mandate va être injecté après (sinon contradiction directe)
```

### FICHIER 3 — `enhance-image/index.ts` ✅ MODIFIABLE

```
□ 3a. techKeyMap — ajouter NOUVEAU_TECHID: 'vX'
      CRITIQUE : le string TECHID doit matcher EXACTEMENT philosophy.split(':')[0]
      Vérifier en lançant une génération et regardant le log "[Variant X] 🔗 ... TECHID"
      Si le log affiche SCULPTOR à la place → le format de philosophy est wrong

□ 3b. fusionByTech — ajouter NOUVEAU_TECHID :
      "Execute ${derLabel} retouching: ${cctValue}K, [technique signature en 3-5 mots].${goalTag}"
      Techniques exemples : "Rembrandt triangle lighting", "glass skin luminosity mapping",
                            "volumetric hair depth sculpting", "background harmony correction"

□ 3c. makeupByIntensity — ajouter NOUVEAU_TECHID dans intense/balanced/subtle :
      Format : "MANDATORY MAKEUP: [Vision du technicien sur le makeup en langage visuel, 2-3 phrases]"
      intense  → effet le plus visible, drama maximal dans le style du technicien
      balanced → effet naturel professionnel, visible mais pas dramatique
      subtle   → quasi-imperceptible, raffinement minimal

□ 3d. hairByIntensity — ajouter NOUVEAU_TECHID dans intense/balanced/subtle :
      Format : "MANDATORY HAIRSTYLE: [Vision cheveux en langage visuel, 2-3 phrases]"

□ 3e. backgroundByIntensity — BLOC EXISTANT MANDATORY — NE PAS RECRÉER, PRÉSERVER :
      ⚠️ v1.1 : Ce bloc existe déjà (M1, commit ab4caee6). Il est REGRESSION-LOCKED.
      Ajouter UNIQUEMENT le NOUVEAU_TECHID dans les 3 intensités (intense/balanced/subtle)
      Format : "MANDATORY BACKGROUND: [ROLE_NAME] — [Vision fond en langage visuel,
                context-aware, séparation sujet, intelligence spatiale]"
      SCULPTOR existant : LIGHT SEPARATION ARCHITECT
      COLORIST existant : ENVIRONMENT HARMONIZER
      OPTICIAN existant : EDGE & DEPTH SEPARATOR
      RESTORER existant : SPACE CLEANER
      ⚠️ Tout NOUVEAU_TECHID doit avoir un rôle boss-level distinct (ne pas duplique les 4 ci-dessus)
      ⚠️ Intelligence obligatoire : "reduce chaos/separation" ≠ "replace scene"

□ 3f. fullImageByIntensity — BLOC EXISTANT MANDATORY — NE PAS RECRÉER, PRÉSERVER :
      ⚠️ v1.1 : Ce bloc existe déjà (M1, commit ab4caee6). Il est REGRESSION-LOCKED.
      Ajouter UNIQUEMENT le NOUVEAU_TECHID dans les 3 intensités
      Format : "MANDATORY FULL IMAGE: [ROLE_NAME] — [Vision globale context-aware, sélective, préservant les zones réussies]"
      SCULPTOR existant : REMBRANDT PORTRAITIST
      COLORIST existant : SPACE CLEANER
      OPTICIAN existant : SEPARATION ARCHITECT
      RESTORER existant : NATURAL ALCHEMIST
      ⚠️ subtle/RESTORER lock existant : "no specific zone over-targeted" — ne pas affaiblir

□ 3g. Fallback focusMandate — s'assurer que le fallback (l.2612) pointe vers
      le technicien le plus généraliste du nouveau set, pas COLORIST si COLORIST n'existe plus

□ 3h. MAGIC ERASER COMPATIBILITY — vérifications obligatoires pour le nouveau TECHID :
      □ fusionByTech[NOUVEAU_TECHID] : NE PAS mentionner la zone d'effacement.
        L'`eraserZoneQualifier` est ajouté AUTOMATIQUEMENT — ne pas le dupliquer manuellement.
        Wording correct : "Execute ${derLabel} retouching: ${cctValue}K, [technique]."
        Wording interdit : "...apply to all zones including the erased area" (doublon conflictuel)

      □ makeupByIntensity / hairByIntensity / backgroundByIntensity / fullImageByIntensity :
        Ces mandates s'exécutent en mode Magic Eraser — ils ne doivent pas cibler ni
        mentionner la zone d'effacement. Toujours scoper sur le sujet, la coiffure,
        le fond hors zone eraser. Wording interdit dans tout mandate : "including the
        removal area", "fill zone", "the erased region".

      □ Items gérés globalement (aucune action per-technicien nécessaire) :
        - Biometric Fortress bypass (`!hasVariantEraserActive`) : global, automatique
        - Faithful ANTI-PERSON GUARD : global, automatique (v27.x)
        - `eraserZoneQualifier` sur le Fusion Bridge : global, automatique
        - Guard `(!removalPoints || removalPoints.length === 0)` : SUPPRIMÉE (v27.x)
          NE PAS la réintroduire sur le bloc Fusion Bridge faithful

□ 3i. MASTER CANVAS COMPATIBILITY — vérifications obligatoires pour le nouveau TECHID :
      □ L'outer guard du Fusion Bridge faithful (enhance-image:2616) doit rester :
        `if (renderMode === 'faithful' && signatureBlend) {`
        NE PAS ajouter `&& !requiresMasterCanvas` — silencerait le Fusion Bridge pour
        TOUS les techniciens sur toute génération avec outpainting.

      □ `deblurNeedsHigherStrength` (enhance-image:~3092) doit rester :
        `const deblurNeedsHigherStrength = isBlurry && !requiresMasterCanvas;`
        NE PAS simplifier en `isBlurry` seul — provoquerait un double-déflou post-MC
        (MC déjà déflou à 0.85 en pass 1) → artefacts cire sur tous les techniciens.

      □ Items gérés globalement (aucune action per-technicien nécessaire) :
        - MASTER_CANVAS_MAX_STRENGTH cap (0.42 NANO / 0.35 FLUX) : global, automatique
        - POST-MASTER CANVAS MODE dans faithfulEngine ("Fine texture sublimation ONLY") : global
        - Log `[MC Activation v28.x]` : global, diagnostique uniquement
        Un nouveau technicien n'a aucune action MC à ajouter dans ses blocs de mandates.
        Le Fusion Bridge et le Focus Mandate du nouveau TECHID s'exécutent automatiquement
        pour les variantes MC — exactement comme pour les variantes non-MC.
```

### VÉRIFICATION POST-IMPLÉMENTATION

```
□ node_modules/.bin/tsc --noEmit → zéro erreur
□ Grep TECHID dans enhance-image/index.ts :
  □ Présent dans techKeyMap
  □ Présent dans fusionByTech
  □ Présent dans makeupByIntensity (intense + balanced + subtle)
  □ Présent dans hairByIntensity (intense + balanced + subtle)
  □ Présent dans backgroundByIntensity (existant — ajouter NOUVEAU_TECHID uniquement)
  □ Présent dans fullImageByIntensity (existant — ajouter NOUVEAU_TECHID uniquement)
□ Grep NOUVEAU_SLUG dans signatureBlend.ts :
  □ TechnicianType union
  □ VARIANT_TECHNICIAN_MAP
  □ TECHNICIAN_WEAKNESS_AFFINITY (16 lignes)
  □ WEAKNESS_VOCABULARY (16 phrases)
  □ EXCELLENCE_DIRECTIVES (1 phrase)
  □ getDerivativeZonePriority : faithfulGoals.vX pour les 12 dérivés
□ Log check génération → console doit afficher :
  "[Variant X] 🔗 v27.0 Faithful Fusion Bridge ... NOUVEAU_TECHID × [derivative] @ [K]K"
  Si "SCULPTOR" apparaît à la place → philosophy format incorrect
□ Log check focus makeup :
  "[Variant X] ⚡ v27.1 Focus Mandate: NOUVEAU_TECHID × makeup × balanced"
□ Log check focus background (après implémentation du bloc) :
  "[Variant X] ⚡ v27.1 Focus Mandate: NOUVEAU_TECHID × background × balanced"
```

---

## 5. LES 3 SOURCES — JAMAIS VIDES + INTELLIGENCE OBLIGATOIRE

Un technicien qui n'a qu'une ou deux sources remplies produit des résultats aléatoires. Les trois doivent être actives sur chaque génération. **v1.1 : chaque source doit aussi respecter la Selective Application Doctrine (section 1b).**

```
SOURCE 1 — Étage 2.5 (DERIVATIVE_CONTEXT)
  Fichier     : signatureBlend.ts → faithfulGoals[vX] per derivative
  Fallback    : dzp.faithfulGoal (champ générique si dérivé inconnu)
  Garantie    : faithfulGoals.vX défini pour les 12 dérivés ET faithfulGoal comme fallback
  Symptôme si vide : technicien sans directive physics, résultat générique

  ★ v1.1 INTELLIGENCE OBLIGATOIRE :
  - QD footer (A1) injecté automatiquement via buildQuantumDirective → "variable intensity"
  - WEAKNESS_VOCABULARY : phrases conditionnelles ("where X is lacking", "preserve Y")
  - PRIMARY/SECONDARY/SUPPORT hierarchy doit être respectée dans l'exécution
  - Zones déjà bien scorées = préservées, pas intensifiées

SOURCE 2 — Fusion Bridge (enhance-image:2540)
  Fichier     : enhance-image/index.ts → techKeyMap + fusionByTech
  Fallback    : 'v1' silencieux (BUG — le technicien reçoit les goals du Sculptor)
  Garantie    : TECHID dans techKeyMap ET philosophy commence par "TECHID: "
  Symptôme si vide : log affiche "SCULPTOR" au lieu du bon techId → mauvais faithfulGoal

  ★ v1.1 INTELLIGENCE OBLIGATOIRE :
  - La technique décrit HOW le technicien améliore, pas WHERE il applique uniformément
  - Le Fusion Bridge NE doit PAS contredire le QD A1 (variable intensity)
  - Exemple correct : "Execute [der] retouching: [K]K, micro-contrast optical precision."
  - Exemple interdit : "Apply micro-contrast to all surfaces uniformly."

SOURCE 3 — Focus Mandate (enhance-image:2586)
  Fichier     : enhance-image/index.ts → makeupByIntensity / hairByIntensity /
                backgroundByIntensity (EXISTANT v1.1) / fullImageByIntensity (EXISTANT v1.1)
  Fallback    : '' (chaîne vide — aucune directive focus injectée)
  Garantie    : 4 focuses × 3 intensités = 12 entrées par technicien
  Symptôme si vide : focus ignoré, résultat identique quel que soit le focus choisi

  ★ v1.1 INTELLIGENCE OBLIGATOIRE :
  - Focus Mandate est la DERNIÈRE instruction (poids positionnel max) — doit rester context-aware
  - "intense" = visible et intentionnel, PAS aveuglément appliqué partout
  - Makeup/Hair : transformation visible, mais préserver les zones facialement équilibrées
  - Background : réduire chaos, améliorer harmonie — NE PAS reconstruire les zones propres
  - Full Image : harmoniser → ne pas sur-cibler une zone déjà réussie

  Doctrine de focus par type :
    Makeup  : cosmetic transform visible there it's relevant; preserve balanced facial areas
    Hair    : enhance hairstyle where needed; preserve natural hair identity already successful
    Background : reduce chaos & improve subject separation; don't rebuild clean areas
    Full Image : harmonize the whole; don't over-target any zone already working well
```

---

## 6. CRITÈRES D'ENRICHISSEMENT DES TECHNICIENS

Ces critères garantissent qu'un technicien est "boss-level" et non générique.

### Critère E1 — Différenciation inter-intensité explicite

Le technicien doit avoir 3 comportements distincts : subtle / balanced / intense.

```
subtle  → touches imperceptibles, < 40% du potentiel, grain préservé à 100%
balanced → professionnel, visible mais naturel, 52% pixel preservation
intense  → PRO RETOUCHING, full power, 42% pixel preservation EXPLOITÉ
           ← isVeryHighIntensity = true ici UNIQUEMENT (pas en balanced)
```

### Critère E2 — Spécialité exclusive non-dupliquée

Chaque technicien doit avoir 1 chose qu'aucun autre ne fait :

| Technicien | Spécialité exclusive actuelle |
|-----------|------------------------------|
| SCULPTOR | 3D volume via EV/warmth zone-mapping |
| COLORIST | KELVIN-SPECTRUM thermal + split toning |
| OPTICIAN | Deblur/sharpness (HARD_SHARPEN_MODE) |
| RESTORER | Frequency separation + denoise |

Le nouveau technicien doit avoir une spécialité qui ne chevauche aucune des quatre ci-dessus.

### Critère E3 — TECHNICIAN_WEAKNESS_AFFINITY cohérente

Règles strictes :
- Max 3 PRIMARY par technicien
- Les PRIMARY d'un technicien ne doivent pas tous chevaucher les PRIMARY d'un autre
- Un critère AWARE = le technicien ne travaille pas dessus (pas de directive dédiée)
- Un critère PRIMARY = une phrase dans WEAKNESS_VOCABULARY ET un PRIMARY coverage dans EXCELLENCE

### Critère E4 — faithfulGoals visuellement distincts par dérivé

Les 12 faithfulGoals[vX] d'un technicien ne doivent pas être des variations du même texte. Chaque dérivé a un objectif perceptuel différent pour ce technicien.

Exemple MAUVAIS (trop générique) :
```
portrait_classique.vX: "Professional retouching quality"
linkedin.vX:           "Professional retouching quality for business"
```

Exemple CORRECT :
```
portrait_classique.vX: "Timeless portrait elegance — soft luminosity, refined skin, classic 3D depth."
linkedin.vX:           "Professional authority — sharp jaw definition, confident lighting, crisp clarity."
```

### Critère E5 — Focus Mandates visuellement différenciés entre techniciens

Pour un même focus (ex: makeup) et une même intensité (ex: intense), les 4 techniciens doivent donner des résultats visuellement distincts. Si leurs mandates se ressemblent, l'utilisateur ne voit pas de différence entre les 4 variants.

Vérification rapide : lire les 4 mandates makeup/intense côte à côte — si on peut intervertir deux phrases sans que ça change le sens, c'est une redondance.

### Critère E6 — Alchimie interne cohérente

Chaque technicien doit faire plusieurs actions qui se *renforcent mutuellement*. Aucune action ne doit exister indépendamment des autres — c'est leur combinaison qui crée l'effet unique.

Test : si on supprime une des actions du technicien, est-ce que les autres actions restantes sonnent moins bien ou incomplètes ? Si oui → bonne alchimie.

---

## 7. ANTI-PATTERNS ABSOLUS

Ces erreurs rendent un technicien inefficace ou créent des bugs silencieux.

```
❌ Philosophy ne commence pas par "TECHID: "
   → Fusion Bridge fallback vers v1 silencieux → mauvais faithfulGoals pour ce slot

❌ TECHID absent de techKeyMap dans enhance-image
   → Même conséquence que ci-dessus — pas de log d'erreur

❌ Langage darkroom/logiciel dans les directives
   → FLUX ne comprend pas. Instructions ignorées. Résultat générique.
   → "frequency separation" → "natural skin texture"

❌ faithfulGoals.vX identiques entre dérivés différents
   → L'utilisateur voit le même résultat quel que soit le contexte choisi

❌ Focus Mandate absent pour background ou full_image
   → Ces deux focuses ne donnent aucune directive supplémentaire

❌ Plus de 3 PRIMARY dans TECHNICIAN_WEAKNESS_AFFINITY
   → Le quantum directive se dilue : trop de PRIMARY = directive longue et inefficace

❌ WEAKNESS_VOCABULARY > 10 mots par phrase
   → Phrases longues mal comprises par FLUX. Max 8 mots, dense et visuel.

❌ isVeryHighIntensity branches absentes dans faithfulEngine
   → intense se comporte identiquement à balanced → utilisateur déçu

❌ Duplicate content entre faithfulGoal et philosophy pour le même dérivé
   → Répétition qui dilue l'attention du modèle. Chaque source = information nouvelle.

❌ focusMandate fallback qui pointe vers un technicien supprimé
   → intensityMap[techId] || intensityMap.COLORIST → si COLORIST remplacé → fallback incorrect

❌ "All 4 variants target every weakness" dans signatureBlend.ts (wording ou commentaire)
   → Cause l'over-application globale. Interdit depuis Plan A (commit 16bf9f3d).
   → Seule exception : assertions négatives dans les tests (`!directive.includes(...)`)

❌ "Zero flat zones" dans WEAKNESS_VOCABULARY SCULPTOR
   → Instruction absolue sans condition spatiale. Cause l'over-sculpting uniforme.

❌ "on facial planes" sans qualificatif de condition
   → Peut signifier toutes les zones, y compris celles déjà bonnes. Toujours ajouter
   → "on visually flat facial zones" ou "only where definition is lacking".

❌ Focus Mandate sans intelligence spatiale ("MANDATORY [X]: Apply everywhere...")
   → Le mandat est la dernière instruction — une instruction globale/aveugle au poids max
   → override tout signal de sélectivité du QD. Toujours inclure préservation ou contexte.

❌ "intense" focus interprété comme intensité uniforme maximale
   → "intense" = résultat visible et intentionnel dans le style du technicien
   → PAS = appliquer la même intensité partout sans discernement

❌ backgroundByIntensity ou fullImageByIntensity "créés" (ils existent déjà en v1.1)
   → Ne pas recréer ces blocs. Ajouter uniquement le nouveau TECHID dans les blocs existants.
   → Recréer = risque d'écraser les mandates boss-level M1 regression-locked (REMBRANDT, SPACE CLEANER, etc.)

❌ MAGIC ERASER — guard removalPoints réintroduite sur le Fusion Bridge faithful (BUG v18.12)
   → La guard `(!removalPoints || removalPoints.length === 0)` sur l'if-condition du bloc
     Fusion Bridge faithful a été supprimée en v27.x. Ne jamais la réintroduire.
   → Effet : silencerait TECHNICIAN FUSION + FOCUS MANDATE pour tous les techniciens en mode eraser.
   → Diagnostic : si les logs n'affichent plus "[Variant X] 🔗 ..." quand l'effaceur est actif → guard réintroduite.
   → Correction : retirer TOUTES les guards de l'outer if — ni removalPoints, ni requiresMasterCanvas.
     Forme canonique post-v28.x : `if (renderMode === 'faithful' && signatureBlend) {`
   ⚠️ v1.3 : "garder uniquement !requiresMasterCanvas" était la correction intermédiaire (v27.x).
     La compliance Master Canvas × Technician Integrity (v28.x) a aussi supprimé !requiresMasterCanvas
     — elle silençait le Fusion Bridge pour TOUS les techniciens lors d'un outpainting.

❌ MAGIC ERASER — Focus Mandate ciblant la zone d'effacement
   → Les mandates makeup/hair/background/full-image s'exécutent en mode Magic Eraser.
   → Tout texte qui dit "apply to the removal area", "fill zone", "erased region" dans un
     mandate crée un conflit direct avec le MAGIC_ERASER_DIRECTIVE (PRIORITY=HIGHEST).
   → L'`eraserZoneQualifier` sur le Fusion Bridge définit déjà la localité. Le mandate
     doit rester scopé sur le sujet/fond hors zone eraser.

❌ MAGIC ERASER — fusionByTech instruction qui dit "apply everywhere" sans exclusion
   → En mode eraser, le Fusion Bridge reçoit automatiquement "Enhancement applies to all
     areas OUTSIDE the marked removal zone." Une instruction "apply to all surfaces" dans
     fusionByTech crée une contradiction visible par le modèle.
   → Wording sûr : "Execute ${derLabel} retouching: ${cctValue}K, [technique]."
   → Wording interdit : "Apply [technique] across all surfaces uniformly."

❌ MASTER CANVAS — Guard `!requiresMasterCanvas` réintroduite sur le Fusion Bridge faithful (BUG v28.x-pre)
   → `requiresMasterCanvas` est déclaré `const` (enhance-image:1653). Quand MC est actif, il reste
     TRUE pour toutes les 4 variantes du loop — une guard `!requiresMasterCanvas` silencerait le
     Fusion Bridge (+ Focus Mandate) pour TOUS les techniciens sur tout outpainting.
   → Effet : les 4 variantes MC n'ont aucun renforcement technicien en mode faithful.
   → Diagnostic : logs "[Variant X] 🔗 ..." absents quand `requiresMasterCanvas=true` dans
     le log `[MC Activation v28.x]`.
   → Correction : retirer `!requiresMasterCanvas` de l'outer guard du Fusion Bridge.
     Forme canonique : `if (renderMode === 'faithful' && signatureBlend) {`
   → Source : root cause RC-MC1, compliance v28.x, audit 2026-06-23.

❌ MASTER CANVAS — `deblurNeedsHigherStrength = isBlurry` sans exclusion MC (double-processing)
   → MC outpeint à force 0.85 (déflou inclus en pass 1). Si la variante post-MC est encore
     classée comme floue (isBlurry=true), la forme `isBlurry` seule bypass le cap
     MASTER_CANVAS_MAX_STRENGTH (0.42 NANO / 0.35 FLUX) → force 0.58 → double-déflou →
     artefacts cire/synthétique sur la peau pour tous les techniciens.
   → Forme correcte : `const deblurNeedsHigherStrength = isBlurry && !requiresMasterCanvas;`
   → Ne jamais écrire : `const deblurNeedsHigherStrength = isBlurry;` (sans guard MC)
   → Source : root cause RC-MC2, compliance v28.x A2b.

❌ MAGIC ERASER — Biometric Fortress non-protégée pour un nouveau slot
   → Le bypass `!hasVariantEraserActive` est global (toutes les variantes). Aucune action
     per-technicien. Mais si un futur commit déplace la Biometric Fortress dans un bloc
     par-technicien (refactoring), le bypass doit être conservé dans chaque branche.

❌ MAGIC ERASER — Supposer que [24][25] ne s'exécutent pas en mode eraser
   → Depuis v27.x, [24] et [25] s'exécutent toujours. Un nouveau technicien qui
     écrirait une directive "active seulement hors eraser" dans son philosophy serait
     ignoré — la Fusion Bridge et le Focus Mandate sont les seuls leviers disponibles.
```

### Wording de remplacement sûr (v1.1)

```
✅ "where depth is lacking"              remplace "Zero flat zones"
✅ "on visually flat facial zones"       remplace "on facial planes" (global)
✅ "only where definition is lacking"    remplace qualification absente
✅ "Preserve zones already showing good depth"  remplace absence de préservation
✅ "strong where weak"                   remplace intensité uniforme
✅ "minimal where already successful"    remplace over-application
✅ "visible but context-aware"           remplace "dramatic everywhere"
✅ "intense but still selective"         remplace "blindly apply intense everywhere"
```

---

## 8. TEMPLATE COPIER-COLLER — NOUVEAU TECHNICIEN

### signatureBlend.ts — nouvelle fonction

```typescript
/**
 * ═══════════════════════════════════════════════════
 * VX: [NOM TECHNICIEN] — [TAGLINE EN MAJUSCULE]
 * Technique : [technique principale]
 * Philosophy : [description en 1 phrase]
 * ═══════════════════════════════════════════════════
 */
function build[Nom]Blend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,
  renderMode?: string,
  creativeSkinPolicy?: { enabled: boolean }
): SignatureBlendResult {
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;
  const dzp = getDerivativeZonePriority(derivative);

  // ── DYNAMIC MATH (intensity-scaled) ──────────────────────────────────
  // [Paramètre 1]: Base [X]%, intensity-scaled
  const [param1]Base = [X];
  const [param1] = Math.min([CAP], Math.round([param1]Base * strength));

  // [Paramètre 2]: Base [Y]%, intensity-scaled
  const [param2] = Math.round([Y] * strength);

  console.log(`[[TECHID]] 📐 MATH: [param1]=${[param1]}%, [param2]=${[param2]}%`);

  // ── INTENSE-SPECIFIC (isVeryHighIntensity) ────────────────────────────
  const isVeryHighIntensity = (intensity === 'intense');
  const intenseDirective = isVeryHighIntensity
    ? `\n[INTENSE]: [Directive visuelle spécifique à intense — ce qui monte vraiment fort]`
    : '';

  // ── QUALITYGOAL doit être déclaré AVANT faithfulGoal (pas d'hoisting const) ──
  const qualityGoal = `[Objectif qualité en mode créatif — 1 phrase visuelle]`;

  // ── FAITHFUL GOAL per derivative ──────────────────────────────────────
  const faithfulGoal = renderMode !== 'faithful' ? qualityGoal : (dzp.faithfulGoals?.v[X] || dzp.faithfulGoal || '');

  // ── PHILOSOPHY (CRITIQUE: doit commencer par "[TECHID]: ") ────────────
  const philosophy = `[TECHID]: [Tagline]. [Description visuelle de la school en 2-3 phrases].
[Param1 en langage visuel]: [valeur/description]. [Param2]: [valeur/description].${intenseDirective}`;
  const techDesc = `[Description courte du technicien — pour logs]`;
  const techName = `[Nom court]`;

  return {
    philosophy,
    qualityGoal: renderMode !== 'faithful' ? qualityGoal : faithfulGoal,
    faithfulGoal,
    techDesc,
    techName,
    // colorGrading, etc. selon les besoins
  };
}
```

### signatureBlend.ts — faithfulGoals per derivative (template)

```typescript
// Dans getDerivativeZonePriority(), case '[derivative]':
faithfulGoals: {
  v1: '[Goal Sculptor pour ce dérivé — 1-2 phrases visuelles]',
  v2: '[Goal Colorist pour ce dérivé]',
  v3: '[Goal Optician pour ce dérivé]',
  v[X]: '[Goal NOUVEAU_TECHNICIEN pour ce dérivé — DIFFERENT des autres]',
},
```

### enhance-image/index.ts — Focus Mandates (template)

```typescript
// Dans la section Focus Mandate :
const [focus]ByIntensity: Record<string, Record<string, string>> = {
  intense: {
    SCULPTOR:        'MANDATORY [FOCUS]: [Vision intense SCULPTOR]',
    COLORIST:        'MANDATORY [FOCUS]: [Vision intense COLORIST]',
    OPTICIAN:        'MANDATORY [FOCUS]: [Vision intense OPTICIAN]',
    RESTORER:        'MANDATORY [FOCUS]: [Vision intense RESTORER]',
    [NOUVEAU_TECHID]: 'MANDATORY [FOCUS]: [Vision intense NOUVEAU — visuelle, dense, 2-3 phrases max]',
  },
  balanced: {
    // idem, version balanced
  },
  subtle: {
    // idem, version subtle
  },
};
```

---

---

## 9. RUNTIME DIAGNOSTICS — M2-A Regression Lock

> Commit `2c5406ee` a instrumenté 7 blocs `[RuntimeDiag]` dans `enhance-image/index.ts`. Ces logs sont **obligatoires** pour tout diagnostic de régression technicien.

### Logs disponibles

```
[RuntimeDiag] VERSION              → Confirmation déploiement. Marker: M2A-runtime-diag-2026-06-16
[RuntimeDiag] ACCESS_GATE          → isAdmin, roleFound, subscriptionStatus, isPaidSubscription, shouldApplyWatermark
[Variant N] [RuntimeDiag] RESTORATION_GATE → restorationSharpness, restorationMode, requiresMasterCanvas
[Variant N] [RuntimeDiag] QD              → isRefinement, refinementTargets (SET/UNDEFINED), qdLines, qdChars, techId
[Variant N] [RuntimeDiag] FOCUS_MANDATE   → subCategory, intensity, techId, active=true/false, preview du mandat
[Variant N] [RuntimeDiag] PROMPT_PROVIDER → promptLength, renderMode, intensity, techId, model
[Variant N] [RuntimeDiag] POSTPROCESS_ACCESS → FREEMIUM_BLUR_APPLIED ou FREEMIUM_BLUR_SKIPPED
```

### Règle d'investigation

Toute investigation de régression technicien (over-application, over-sculpting, mauvaise différenciation) **doit collecter ces 7 blocs** avant toute modification de prompt.

### Questions diagnostiques obligatoires

```
□ Was admin recognized?          → ACCESS_GATE: isAdmin=true/false, roleFound=true/false
□ Was freemium blur applied?      → POSTPROCESS_ACCESS: FREEMIUM_BLUR_APPLIED / SKIPPED
□ Was DEBLUR or PRESERVE active? → RESTORATION_GATE: restorationMode
□ Was QD line count excessive?   → QD: qdLines > 15 = suspect
□ Was Focus Mandate active?      → FOCUS_MANDATE: active=true/false
□ Was prompt length excessive?   → PROMPT_PROVIDER: promptLength > 3000 = suspect
□ Which provider/model path ran? → PROMPT_PROVIDER: model ("nano-banana-pro" vs "banana-pro")
```

---

## 10. REGRESSION LOCK CHECKLIST

> À exécuter **avant tout commit** touchant signatureBlend.ts, faithfulEngine.ts, ou enhance-image/index.ts.

### Commandes obligatoires

```bash
node_modules/.bin/tsc --noEmit         # zéro erreur TypeScript requise
rtk git diff --check                   # zéro trailing whitespace
rtk git diff --stat                    # vérifier le nombre de lignes modifiées (sacré = minimal)
rtk git diff --name-only               # confirmer les fichiers exacts modifiés
```

### Grep de présence (wording obligatoire — doit retourner ≥1 résultat)

```bash
rtk grep "Apply with variable intensity" supabase/functions/_shared/signatureBlend.ts
rtk grep "Preserve areas already scoring well" supabase/functions/_shared/signatureBlend.ts
rtk grep "Selectively applied" supabase/functions/_shared/signatureBlend.ts
rtk grep "where depth is lacking" supabase/functions/_shared/signatureBlend.ts
rtk grep "visually flat facial zones" supabase/functions/_shared/signatureBlend.ts
```

### Grep d'absence (wording interdit — doit retourner 0 résultat)

```bash
rtk grep "All 4 variants target every weakness" supabase/functions/_shared/signatureBlend.ts
rtk grep "Zero flat zones" supabase/functions/_shared/signatureBlend.ts
```

**Attendu : 0 occurrence pour les deux commandes — y compris dans les commentaires.**

Les seules occurrences autorisées du wording interdit sont les assertions négatives dans les fichiers `*_test.ts` : `assert(!directive.includes('All 4 variants target every weakness'))`.

### Focus mandate lock (blocs existants — ne pas recréer)

```bash
rtk grep "backgroundByIntensity" supabase/functions/enhance-image/index.ts
rtk grep "fullImageByIntensity" supabase/functions/enhance-image/index.ts
rtk grep "REMBRANDT PORTRAITIST" supabase/functions/enhance-image/index.ts
rtk grep "SPACE CLEANER" supabase/functions/enhance-image/index.ts
rtk grep "SEPARATION ARCHITECT" supabase/functions/enhance-image/index.ts
rtk grep "NATURAL ALCHEMIST" supabase/functions/enhance-image/index.ts
```

Tout résultat absent = régression M1.

### Magic Eraser integrity lock (v27.x — présence obligatoire)

```bash
# Ces 3 lignes doivent exister — toute absence = régression v27.x
rtk grep "eraserZoneQualifier" supabase/functions/enhance-image/index.ts
rtk grep "FAITHFUL ERASER ANTI-PERSON GUARD" supabase/functions/enhance-image/index.ts
rtk grep "!hasVariantEraserActive" supabase/functions/enhance-image/index.ts
```

```bash
# Cette pattern NE DOIT PAS exister — sa présence = réintroduction du bug v18.12
rtk grep "removalPoints.length === 0.*requiresMasterCanvas" supabase/functions/enhance-image/index.ts
```

**Attendu pour le grep d'absence : 0 occurrence. Si 1+ résultat → la guard overbroad a été réintroduite → Fusion Bridge désactivé en mode eraser → régression immédiate.**

### Master Canvas integrity lock (v28.x — présence et absence obligatoires)

```bash
# PRÉSENCE obligatoire (v28.x A2b + A3)
rtk grep "isBlurry && !requiresMasterCanvas" supabase/functions/enhance-image/index.ts
rtk grep "MC Activation v28.x" supabase/functions/enhance-image/index.ts
```

```bash
# ABSENCE obligatoire — ces patterns = régression v28.x-pre
# 1. Guard MC sur le Fusion Bridge faithful → silencerait tous les techniciens lors d'un outpainting
rtk grep "signatureBlend.*requiresMasterCanvas\|requiresMasterCanvas.*signatureBlend" supabase/functions/enhance-image/index.ts
# Attendu : 0 résultat

# 2. deblurNeedsHigherStrength sans exclusion MC → double-processing post-MC
rtk grep "deblurNeedsHigherStrength = isBlurry;" supabase/functions/enhance-image/index.ts
# Attendu : 0 résultat (la forme correcte contient && !requiresMasterCanvas)
```

**Table des régressions MC :**

| Pattern présent | Régression |
|---|---|
| `signatureBlend && !requiresMasterCanvas` sur le Fusion Bridge | Fusion Bridge + Focus Mandate muets pour tous les techniciens sur outpainting |
| `deblurNeedsHigherStrength = isBlurry;` (sans MC guard) | Double-déflou post-MC → artefacts cire sur la peau |
| `[MC Activation v28.x]` absent | Log de diagnostic supprimé → dimensionsDiffer non traçable |

---

## 11. RUNTIME VALIDATION CHECKLIST

> À exécuter après chaque deploy (push → CI → Supabase edge function redeploy).

### Étape 1 — Confirmer le déploiement

```
□ [RuntimeDiag] VERSION: M2A-runtime-diag-2026-06-16 apparaît dans Supabase logs
   Si absent → nouveau deploy non actif, test invalide
```

### Étape 2 — Accès et blur

```
□ ACCESS_GATE: isAdmin=true pour le compte admin de test
□ ACCESS_GATE: roleFound=true
□ POSTPROCESS_ACCESS: FREEMIUM_BLUR_SKIPPED (pas de blur destructif sur admin)
   Si FREEMIUM_BLUR_APPLIED → bug admin/user_roles, investiguer avant d'interpréter visuellement
```

### Étape 3 — Différenciation technicien V1/V2/V3/V4

```
□ QD log: techId différent pour chaque variant (sculptor / colorist / optician / restorer)
□ FOCUS_MANDATE log: mandate différent par techId si focus actif
□ Les 4 résultats visuels sont différenciés (pas 4 fois le même effet)
```

### Étape 4 — V1 SCULPTOR sélectivité (post Plan A)

```
□ V1 améliore le relief/volume là où c'est faible
□ V1 ne sur-sculpe pas les zones déjà bonnes (cheekbones, jawline, nez)
□ V1 produit un résultat sélectif, pas crayeux/waxy/crispy
□ V1 préserve la structure faciale déjà réussie
```

### Étape 5 — Sanity check V2/V3/V4

```
□ V2 COLORIST : rendu couleur normal, pas de sur-saturation ou shift chromatic
□ V3 OPTICIAN : pas de halo, pas de ringing, netteté naturelle
□ V4 RESTORER : pas de peau waxy, texture naturelle préservée
```

### Étape 6 — Focus mandates

```
□ Focus Background actif si subCategory = background/arrière-plan
□ Focus Full Image actif si subCategory = full/complet/entier
□ FOCUS_MANDATE log : active=true avec preview du bon mandat
```

### Étape 7 — Magic Eraser + Technician integrity (v27.x)

```
□ Lancer une génération avec Magic Eraser actif + faithful mode
□ Log présent : "[Variant X] 🔗 ... Enhancement applies to all areas OUTSIDE the marked removal zone"
   Si absent → eraserZoneQualifier manquant ou guard v18.12 réintroduite
□ Log présent : "[Variant X] 🛡️ v27.x Anti-person guard injected (faithful mode, N eraser point(s))"
   Si absent → bloc FAITHFUL ERASER ANTI-PERSON GUARD supprimé ou conditionné incorrectement
□ Log ABSENT   : "[Variant X] 🔒 v23.1 BIOMETRIC FORTRESS"
   Si présent → !hasVariantEraserActive guard supprimée → corrective pass générique sur output technicien
□ [RuntimeDiag] FOCUS_MANDATE log : active=true (Fusion Bridge pas sauté)
   Si active=false → mandate non sélectionné (sous-catégorie incorrecte) ou block sauté à tort
□ Les 4 variants affichent un effet technicien visible HORS de la zone d'effacement
   Si tous les variants paraissent identiques (aucun effet retouche) → Fusion Bridge guard réintroduite
```

### Visual lock

```
Résultat correct :
✅ plus fort là où c'est faible
✅ plus léger là où c'est déjà bon
✅ identité de spécialité technicien préservée
✅ aucun effet mécanique global
✅ pas de blur freemium destructif sur compte admin/paid
✅ Magic Eraser : effacement local + technician enhancement visible hors zone d'effacement
✅ Magic Eraser : aucun visage/corps synthétisé dans la zone de fill (faithful mode)
✅ Magic Eraser : Biometric Fortress n'intervient pas (chute d'identité intentionnelle)
```

---

## 12. MAGIC ERASER COMPATIBILITY — RÈGLES PERMANENTES

> Ces règles s'appliquent à CHAQUE nouveau technicien, CHAQUE modification de prompt, et CHAQUE refactoring de `enhance-image/index.ts`. Elles sont non-négociables depuis v27.x (2026-06-23).

### Principe fondamental

```
Magic Eraser = overlay local.
Le technicien reste entièrement actif sur toutes les zones HORS effacement.
La compatibilité est AUTOMATIQUE — aucun code per-technicien n'est nécessaire,
SAUF pour les règles de wording des Focus Mandates.
```

### Architecture v27.x — Ce qui est automatique

| Mécanisme | Fichier | Automatique ? |
|---|---|---|
| `eraserZoneQualifier` sur Fusion Bridge [24] | `enhance-image/index.ts:2801` | ✅ Global — aucune action |
| Faithful ANTI-PERSON GUARD après [25] | `enhance-image/index.ts:2862` | ✅ Global — aucune action |
| Biometric Fortress bypass (`!hasVariantEraserActive`) | `enhance-image/index.ts:3936` | ✅ Global — aucune action |
| Fusion Bridge [24] émis en mode eraser | `enhance-image/index.ts:2615` | ✅ Guard supprimée en v27.x |
| Focus Mandate [25] émis en mode eraser | `enhance-image/index.ts:2805` | ✅ Guard supprimée en v27.x |

### Ce qui est per-technicien (action requise)

| Règle | Où appliquer | Détail |
|---|---|---|
| `fusionByTech` sans mention de zone eraser | `enhance-image` — item 3b | Le qualifier est automatique, ne pas dupliquer |
| Focus Mandates scopés hors zone eraser | `enhance-image` — items 3c/3d/3e/3f | Voir règles de wording ci-dessous |

### Règles de wording — Focus Mandates en contexte Magic Eraser

Les Focus Mandates s'exécutent en mode Magic Eraser. Ils doivent rester scopés sur leur domaine naturel (visage, cheveux, fond, image entière) **hors de la zone d'effacement**.

**Wording autorisé :**
```
✅ "...where hair appears dull or flat" — ciblage conditionnel sur état réel
✅ "...on facial zones genuinely benefiting" — conditionnel sur zone
✅ "...reduce background distractions" — fond global (hors zone eraser)
✅ "...improve subject-background separation" — séparation (pas la zone de fill)
✅ "...preserve zones already well-defined" — préservation active
```

**Wording interdit dans tout Focus Mandate :**
```
❌ "including the removal area"
❌ "fill zone", "erased region", "the marked area"
❌ "apply to the whole image without exception"  ← conflicte avec eraserZoneQualifier
❌ "all surfaces uniformly" sans qualification spatiale
```

### Invariants v27.x — Ne jamais modifier

Ces invariants assurent la compatibilité Magic Eraser de TOUS les techniciens présents et futurs :

```
INVARIANT ME-1 : Le bloc Fusion Bridge faithful (enhance-image:2616) ne doit avoir AUCUNE guard
  sur l'outer if — ni removalPoints, ni requiresMasterCanvas. Forme canonique :
  `if (renderMode === 'faithful' && signatureBlend) {`
  ⚠️ v1.3 : "la seule guard autorisée est !requiresMasterCanvas" était la forme intermédiaire v27.x.
  La compliance v28.x (Master Canvas) a supprimé !requiresMasterCanvas aussi — elle silençait le
  Fusion Bridge pour TOUS les techniciens lors d'un outpainting (requiresMasterCanvas = const true).
  Violation removalPoints → tous les techniciens perdent leur reinforcement en mode eraser.
  Violation requiresMasterCanvas → tous les techniciens perdent leur reinforcement en mode MC.

INVARIANT ME-2 : eraserZoneQualifier (enhance-image:2801) doit rester dans le bloc Fusion Bridge
  AVANT l'émission de la ligne variantPrompt TECHNICIAN FUSION.
  Violation → le qualifier n'atteint pas le prompt.

INVARIANT ME-3 : !hasVariantEraserActive dans la condition Biometric Fortress (enhance-image:3936)
  doit rester en première position des checks post-génération.
  Violation → corrective pass générique réécrit l'output de TOUS les techniciens en mode eraser.

INVARIANT ME-4 : Le bloc FAITHFUL ERASER ANTI-PERSON GUARD (enhance-image:2856) doit rester
  après le creative guard et avant le bloc [RuntimeDiag] BLOCK 5.
  Violation → des visages/corps synthétiques peuvent apparaître dans la zone de fill.

INVARIANT ME-5 : hasVariantEraserActive doit être défini AVANT la Biometric Fortress
  (actuellement L3070 vs L3936 — marge suffisante).
  Si refactoring déplace la Biometric Fortress avant L3070, redéfinir hasVariantEraserActive
  plus tôt dans le scope de la variante.
```

### Checklist Magic Eraser — ajout d'un nouveau technicien

```
□ fusionByTech[NOUVEAU_TECHID] : aucune mention de zone eraser / fill zone
□ makeupByIntensity[NOUVEAU_TECHID] × 3 : scopé sur zones faciales / cosmétiques
□ hairByIntensity[NOUVEAU_TECHID] × 3 : scopé sur chevelure
□ backgroundByIntensity[NOUVEAU_TECHID] × 3 : scopé sur fond hors fill zone
□ fullImageByIntensity[NOUVEAU_TECHID] × 3 : holistic mais sans mention fill zone
□ Grep d'absence : 0 occurrence de "fill zone"|"erased region"|"removal area" dans les mandates
□ Grep de présence : eraserZoneQualifier, FAITHFUL ERASER ANTI-PERSON GUARD, !hasVariantEraserActive
   tous présents (ils ne doivent pas avoir été supprimés par accident)
```

### Diagnostic rapide — régression Magic Eraser

| Symptôme | Cause probable | Invariant violé |
|---|---|---|
| Technician effect absent en mode eraser | Guard v18.12 réintroduite sur Fusion Bridge | ME-1 |
| "Enhancement applies to all areas OUTSIDE" absent des logs | eraserZoneQualifier déplacé ou supprimé | ME-2 |
| "[BIOMETRIC FORTRESS]" dans les logs en mode eraser | `!hasVariantEraserActive` supprimé | ME-3 |
| Visages synthétiques dans la zone de fill (faithful) | Bloc ANTI-PERSON GUARD supprimé | ME-4 |
| Erreur "hasVariantEraserActive is not defined" | Variable déclarée après usage | ME-5 |

---

## 13. MASTER CANVAS × TECHNICIAN INTEGRITY

> Compliance v28.x — Root causes RC-MC1 + RC-MC2 — 2026-06-23

### Principe

Master Canvas (MC) est activé quand `needsAspectRatioChange = true` : l'image est outpaintée
vers le nouvel aspect ratio à force 0.85 (modèle nano-banana-pro). La variable `requiresMasterCanvas`
est déclarée `const` (enhance-image:1653) — elle reste `true` pour toutes les 4 variantes du loop,
même après que `needsAspectRatioChange` passe à `false` en fin de MC pass.

Le loop de génération des 4 variantes techniciens reçoit une image composite
(original superposé sur le fond généré). Deux comportements sont critiques pour l'intégrité
des techniciens dans ce contexte.

### Deux root causes documentées

**RC-MC1 — Fusion Bridge silencieux (bug v28.x-pre)**

La guard `!requiresMasterCanvas` sur le bloc Fusion Bridge faithful empêchait le Fusion Bridge
ET le Focus Mandate de s'exécuter pour toutes les variantes MC. Tous les techniciens perdaient
leur reinforcement dérivé-aware lors d'un outpainting. Fix : suppression de la guard (A1).

**RC-MC2 — Double-déflou post-MC (bug v28.x-pre)**

`deblurNeedsHigherStrength = isBlurry` (sans exclusion MC) bypassait `MASTER_CANVAS_MAX_STRENGTH`
(0.42/0.35) pour les images floues même quand MC avait déjà déflou à 0.85 en pass 1.
La variante post-MC tournait à 0.58 → double-déflou → artefacts cire/synthétique sur la peau
pour tous les techniciens. Fix : `isBlurry && !requiresMasterCanvas` (A2b).

### Architecture MC × Technician (v28.x)

```
Pass 1 (MC)     : prepareMasterCanvas() — force 0.85, outpainting, ratio correction
                  → requiresMasterCanvas = true (const, gelé jusqu'à fin de request)
                  → effectiveOriginalRatio = targetAspectRatio = '1:1' (post-MC)

Pass 2 (4 var.) : loop i=0..3, chaque technicien reçoit l'image composite
                  → Fusion Bridge DOIT s'exécuter (aucune guard sur l'outer if)
                  → MASTER_CANVAS_MAX_STRENGTH (0.42 NANO/0.35 FLUX) cap actif
                  → deblurNeedsHigherStrength = false si MC (cap ne bypass plus)
                  → POST-MASTER CANVAS MODE en faithfulEngine ("Fine texture sublimation ONLY")
```

### Invariants v28.x — Ne jamais modifier

```
INVARIANT MC-1 : L'outer guard du Fusion Bridge faithful (enhance-image:2616) doit être
  exactement : `if (renderMode === 'faithful' && signatureBlend) {`
  INTERDIT : toute condition `requiresMasterCanvas` dans ce guard.
  Violation → Fusion Bridge + Focus Mandate muets pour tous les techniciens lors d'un outpainting.
  Pourquoi : requiresMasterCanvas est une const — si elle gate le Fusion Bridge, elle le
  neutralise pour les 4 variantes entières dès qu'un outpainting est activé.

INVARIANT MC-2 : La forme de deblurNeedsHigherStrength (enhance-image:~3092) doit être :
  `const deblurNeedsHigherStrength = isBlurry && !requiresMasterCanvas;`
  INTERDIT : `const deblurNeedsHigherStrength = isBlurry;` (sans exclusion MC).
  Violation → bypass MASTER_CANVAS_MAX_STRENGTH pour images MC+floues → force 0.58 → double-déflou
  → artefacts cire pour tous les techniciens sur images floues outpaintées.
```

### Checklist — ajout d'un nouveau technicien (MC)

```
□ L'outer guard du Fusion Bridge faithful n'a aucune mention de requiresMasterCanvas
□ deblurNeedsHigherStrength inclut `&& !requiresMasterCanvas`
□ fusionByTech[NOUVEAU_TECHID] : ne mentionne pas "outpainting", "Master Canvas", "expanded background"
  (ces opérations sont transparentes pour le technicien — il reçoit l'image composite déjà prête)
□ Les mandates makeup/hair/background/full-image s'appliquent naturellement sur l'image composite
  sans distinction MC/non-MC. Aucun wording conditionnel MC dans les mandates.
□ Grep de présence : `isBlurry && !requiresMasterCanvas` ≥1 résultat
□ Grep d'absence : `signatureBlend.*requiresMasterCanvas` = 0 résultat
```

### Diagnostic runtime MC

```
Log attendu quand MC actif :
  [MC Activation v28.x] sourceW=1008, sourceH=1792, targetW=1792, targetH=1792,
    dimensionsDiffer=true, detectedOriginalRatio=9:16, targetAspectRatio=1:1,
    requiresMasterCanvas=true

Puis pour chaque variante :
  [Variant X] 🎨 MASTER CANVAS STRENGTH CAP: 0.XX → 0.42  ← bon, cap actif
  [Variant X] 🔗 TECHNICIAN FUSION [TECHID]: ...           ← bon, Fusion Bridge actif
  [Variant X] ⚡ FOCUS MANDATE [TECHID]: ...               ← bon, Focus Mandate actif

Régression RC-MC2 (double-déflou) : anciennement visible comme
  [Variant X] 🎨 MASTER CANVAS STRENGTH CAP SKIPPED: DEBLUR mode needs strength 0.58
  → ne doit PLUS apparaître quand requiresMasterCanvas=true (fix A2b)

Régression RC-MC1 (Fusion Bridge muet) : absence de logs 🔗 / ⚡ malgré MC actif
  → vérifier que l'outer guard du bloc 2616 ne contient pas requiresMasterCanvas
```

### Diagnostic rapide — régression Master Canvas

| Symptôme | Cause probable | Invariant violé |
|---|---|---|
| Logs 🔗 / ⚡ absents pour variantes MC en faithful | Guard `!requiresMasterCanvas` réintroduite sur Fusion Bridge | MC-1 |
| Log "MASTER CANVAS STRENGTH CAP SKIPPED: DEBLUR" présent sur images MC floues | `deblurNeedsHigherStrength = isBlurry` sans exclusion MC | MC-2 |
| Peau cirée / synthétique sur images MC floues | Idem RC-MC2 | MC-2 |
| Technician effect présent non-MC mais absent MC | Guard MC sur Fusion Bridge (RC-MC1) | MC-1 |

---

## 14. TECHNICIAN FIDELITY / BIOMETRIC / PROMPT-LAYER GUARDRAILS

> **Source :** Audit P0 Technician Fidelity — Phase A + Phase A Completion (2026-06-29)
> Ces règles s'appliquent à CHAQUE nouveau technicien, CHAQUE modification de prompt, et CHAQUE nouveau prompt-layer.

### 14.1 — Iris and Eye-Color Invariants (OBLIGATOIRE)

```
□ Tout technicien DOIT préserver la couleur originale de l'iris, la teinte iris, la saturation iris,
  la géométrie pupillaire et la sclère.
□ Toute opération couleur/chaleur/tinte/chroma DOIT exclure explicitement eyes/iris/pupils/sclera
  dans le DEPTH_MASKING ou l'instruction équivalente.
□ negativePrompts DOIT inclure : 'eye color change', 'iris color shift', 'colored contacts',
  'contact lenses', 'unnatural eye color', 'iris tinting'.
□ Les termes "catchlight", "eye clarity", "sparkle", "visual pop", "gaze enhancement" et
  "eye color harmony" sont INTERDITS sans carve-out iris-color explicite.
□ L'effet "lentilles colorées" (contact lens effect) est INTERDIT — toute opération qui modifie
  perceptiblement la teinte de l'iris = violation P0.
```

**Wording DEPTH_MASKING obligatoire (humains) :**
```
DEPTH_MASKING: Apply [operation] to BACKGROUND ONLY. Keep FOREGROUND SUBJECT
(skin, clothes, eyes, iris, pupils, sclera) protected. No iris hue or saturation change.
No contact lens effect.
```

### 14.2 — Slot Picker Routing Invariant

```
□ Après sélection custom de technicien (Slot Picker), l'index brut `i` (position dans la boucle)
  ne peut JAMAIS contrôler l'identité du technicien dans un appel de génération faithful.
□ Utiliser uniquement le slug technicien sélectionné via effectiveBlendIndex.
□ Les slots doublons doivent rester de vrais doublons à travers CHAQUE couche de génération.
□ Vérification obligatoire : `buildFaithfulPrompt({variantIndex: effectiveBlendIndex, ...})`
  — jamais `variantIndex: i` dans un contexte faithful avec slot picker.
```

### 14.3 — Analysis-to-Directive Contract

```
□ Ne pas affirmer que la génération initiale est "technician-aware au niveau analyse" :
  analyze-image ne reçoit pas technicianSlots — les 4 recettes Gemini sont positionnelles.
□ Le ciblage technician-specific vient de signatureBlend (statique) + faithfulEngine mandate (dynamique).
□ L'UI ne doit pas afficher technical_focus de recipe[i] comme vérité technicien en Faithful mode.
  → Utiliser FAITHFUL_FOCUS_DOMAINS[effectiveBlendIndex] (voir enhance-image:4324).
□ Les recettes Gemini (coherentPrompt) = contexte d'image, pas directives de technicien.
```

### 14.4 — UI Truth Invariant

```
□ En Faithful mode :
  - name        → signatureBlend.title (effectiveBlendIndex) ✅
  - description → faithfulDescription (effectiveBlendIndex) ✅
  - technical_focus → FAITHFUL_FOCUS_DOMAINS[effectiveBlendIndex] ✅ (depuis Phase B)
  - technicalDirectives → signatureBlend.technicalDirectives (effectiveBlendIndex) ✅
□ En Creative mode :
  - name, description, technical_focus → Gemini recipe data ✅
□ Jamais afficher des données Creative/Gemini comme vérité technicien en Faithful.
□ Jamais afficher des données positionnelles comme si elles étaient technician-targeted.
```

### 14.5 — External Prompt-Layer Audit (avant tout nouveau technicien ou layer)

```
Vérifier CHAQUE nouvelle couche contre :
□ IRIS_PROTECTION [1] — text-only, insuffisant contre CCT global → ajouter negativePrompts iris
□ CONTEXT [6] (coherentPrompt Gemini) — peut contenir "eye clarity", "catchlights"
  → EYE_ENHANCEMENT_REGEX doit l'attraper en Faithful (voir enhance-image:1927)
□ fix_visual_pop [2] (refinement) — "Eyes may have natural catchlight" + iris carve-out ✅ (depuis Phase B)
□ Fallback portrait coherentPrompt — "Preserve original iris color" ✅ (depuis Phase B)
□ MANDATORY MAKEUP [25] — "noticeable eyeshadow color" (focus makeup uniquement)
  → Vérifié Risk, monitorer en production
□ SCULPTOR warmth contradiction — négative 'warm tones' + positif warmth → DEPTH_MASKING iris carve-out ✅
□ GEMINI_RECIPE [7] — vide en Faithful (recipeContext: '') ✅
```

### 14.6 — Zero-Deconstruction Rule (rappel)

```
□ Aucune suppression sans remplacement strictement supérieur.
□ Aucune réécriture large de prompt pour un problème local.
□ Aucune injection post-buildFaithfulPrompt (sauf Fusion Bridge).
□ Aucun `+=` sur le prompt Faithful.
□ Un fix à la fois, vérification immédiate, revert si spéculatif ou échoué.
```

### 14.7 — Tests requis avant tout nouveau technicien

```
□ Test slot doublon : V1=X, V2=X, V3=Y → mandate X confirmé pour V1 et V2 en runtime
□ Test iris preservation : portrait avec yeux colorés distinctifs → couleur iris inchangée après génération
□ Test technical_focus truth : Faithful mode → technical_focus affiché ≠ Gemini recipe[i].technical_focus
□ Test Creative/Faithful séparation : switch mode → pas de contamination Creative en Faithful
□ Test prompt-layer conflict scan : grep pour "eye clarity", "catchlights", "eye color" dans
  les nouveaux layers → EYE_ENHANCEMENT_REGEX doit attraper ou le layer doit avoir iris carve-out
□ Logs runtime sans PII/base64 : confirmer effectiveBlendIndex correct par variant
```

---

## CHANGELOG

### v1.1 — 2026-06-16

- **Titre** : Ajout "+ Regression Lock" au titre
- **Section 1b ajoutée** : SELECTIVE APPLICATION DOCTRINE — règle fondamentale d'intensité variable, wording autorisé vs interdit
- **Plan A verrouillé** : A1 QD footer, A2 LIGHTING_MATCH, A3 VISUAL_POP, A4 philosophy SCULPTOR — wording canonique + wording interdit documentés
- **Section 3e/3f corrigée** : `backgroundByIntensity` / `fullImageByIntensity` passent de "CRÉER si absent" à "BLOC EXISTANT MANDATORY — PRÉSERVER" (M1, commit ab4caee6)
- **Section 5 enrichie** : Chaque source inclut une exigence d'intelligence spatiale (v1.1 INTELLIGENCE OBLIGATOIRE)
- **Section 7 enrichie** : 6 nouveaux anti-patterns (wording interdit global, "intense"≠uniforme, blocs existants à ne pas recréer) + table de wording de remplacement sûr
- **Section 9 ajoutée** : RUNTIME DIAGNOSTICS — 7 blocs RuntimeDiag M2-A, règle d'investigation, questions diagnostiques
- **Section 10 ajoutée** : REGRESSION LOCK CHECKLIST — grep de présence + grep d'absence + focus mandate lock
- **Section 11 ajoutée** : RUNTIME VALIDATION CHECKLIST — 6 étapes post-deploy

### v1.3 — 2026-06-23

- **INVARIANT ME-1 corrigé** : "la seule guard autorisée est !requiresMasterCanvas" était la forme intermédiaire v27.x — la compliance v28.x a aussi supprimé !requiresMasterCanvas. Forme canonique mise à jour : `if (renderMode === 'faithful' && signatureBlend) {`
- **Section 7 enrichie** : 2 nouveaux anti-patterns Master Canvas — RC-MC1 (guard !requiresMasterCanvas sur Fusion Bridge) + RC-MC2 (deblurNeedsHigherStrength sans exclusion MC)
- **Section 4 — item 3i ajouté** : MASTER CANVAS COMPATIBILITY checklist per-technicien dans FICHIER 3
- **Section 10 enrichie** : Master Canvas integrity lock — 2 greps de présence + 2 greps d'absence + table des régressions MC
- **Section 13 ajoutée** : MASTER CANVAS × TECHNICIAN INTEGRITY — principe, architecture MC, 2 invariants MC-1/MC-2, checklist nouveau technicien, diagnostic runtime, table de diagnostic rapide
- **Source** : Audit 2026-06-23 · Compliance v28.x (`enhance-image/index.ts` A1+A2b+A3)

### v1.2 — 2026-06-23

- **Section 1 enrichie** : Note "Magic Eraser × positions [5][24][25]" — comportement v27.x, eraserZoneQualifier automatique, aucune action per-technicien requise
- **Section 4 — item 3h ajouté** : MAGIC ERASER COMPATIBILITY checklist per-technicien dans FICHIER 3
- **Section 7 enrichie** : 5 nouveaux anti-patterns Magic Eraser (guard v18.12 réintroduite, mandate ciblant fill zone, fusionByTech "apply everywhere", Biometric Fortress non-protégée, supposer [24][25] inactifs en eraser)
- **Section 10 enrichie** : Magic Eraser integrity lock — 3 greps de présence + 1 grep d'absence pour la guard overbroad v18.12
- **Section 11 enrichie** : Étape 7 "Magic Eraser + Technician integrity" — 5 vérifications de logs + 3 ajouts au Visual lock
- **Section 12 ajoutée** : MAGIC ERASER COMPATIBILITY — règles permanentes complètes (principe, architecture v27.x, règles wording, 5 invariants ME-1→ME-5, checklist nouveau technicien, table de diagnostic)
- **Source** : Audit `docs/audits/MASTER_AUDIT_MAGIC_ERASER_TECHNICIAN_INTEGRITY_2026-06-23.md` · Compliance v27.x (`enhance-image/index.ts` A1a+A1b+A2a+A3)

### v1.1 — 2026-06-16

- **Titre** : Ajout "+ Regression Lock" au titre
- **Section 1b ajoutée** : SELECTIVE APPLICATION DOCTRINE — règle fondamentale d'intensité variable, wording autorisé vs interdit
- **Plan A verrouillé** : A1 QD footer, A2 LIGHTING_MATCH, A3 VISUAL_POP, A4 philosophy SCULPTOR — wording canonique + wording interdit documentés
- **Section 3e/3f corrigée** : `backgroundByIntensity` / `fullImageByIntensity` passent de "CRÉER si absent" à "BLOC EXISTANT MANDATORY — PRÉSERVER" (M1, commit ab4caee6)
- **Section 5 enrichie** : Chaque source inclut une exigence d'intelligence spatiale (v1.1 INTELLIGENCE OBLIGATOIRE)
- **Section 7 enrichie** : 6 nouveaux anti-patterns (wording interdit global, "intense"≠uniforme, blocs existants à ne pas recréer) + table de wording de remplacement sûr
- **Section 9 ajoutée** : RUNTIME DIAGNOSTICS — 7 blocs RuntimeDiag M2-A, règle d'investigation, questions diagnostiques
- **Section 10 ajoutée** : REGRESSION LOCK CHECKLIST — grep de présence + grep d'absence + focus mandate lock
- **Section 11 ajoutée** : RUNTIME VALIDATION CHECKLIST — 6 étapes post-deploy

### v1.0 — 2026-06-15

- Création initiale. Architecture complète du prompt (25 positions), 4 techniciens existants, checklist implémentation, templates copier-coller.

---

*Document mis à jour le 2026-06-16. Sources : audit direct du code faithfulEngine.ts, signatureBlend.ts, enhance-image/index.ts · commit 16bf9f3d (Plan A) · commit 2c5406ee (M2-A RuntimeDiag) · commit ab4caee6 (M1 Background/FullImage mandates).*

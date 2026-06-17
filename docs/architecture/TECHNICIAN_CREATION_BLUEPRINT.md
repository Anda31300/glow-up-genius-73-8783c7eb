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

### Visual lock

```
Résultat correct :
✅ plus fort là où c'est faible
✅ plus léger là où c'est déjà bon
✅ identité de spécialité technicien préservée
✅ aucun effet mécanique global
✅ pas de blur freemium destructif sur compte admin/paid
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

### v1.0 — 2026-06-15

- Création initiale. Architecture complète du prompt (25 positions), 4 techniciens existants, checklist implémentation, templates copier-coller.

---

*Document mis à jour le 2026-06-16. Sources : audit direct du code faithfulEngine.ts, signatureBlend.ts, enhance-image/index.ts · commit 16bf9f3d (Plan A) · commit 2c5406ee (M2-A RuntimeDiag) · commit ab4caee6 (M1 Background/FullImage mandates).*

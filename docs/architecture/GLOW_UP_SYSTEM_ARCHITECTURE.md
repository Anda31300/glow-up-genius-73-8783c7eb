# 🧠 GLOW UP GENIUS - ARCHITECTURE SYSTÉMIQUE

**Version**: v13.2 - LE PARADOXE DE L'OVERLAY
**Date**: 2026-01-11
**Type**: Context Loader / Mémoire Systémique
**Statut**: Production-Ready (Overlay Conditionnel + Grain Normalization)

---

## 🎬 v13.2 - LE PARADOXE DE L'OVERLAY (CURRENT)

### Le Problème Découvert

Si l'image originale est **FLOUE** et que Nano (Passe 1) fait un super boulot pour la rendre **NETTE**...
alors l'Étape 7 (Overlay) venait **RECRASER** le travail de Nano en recollant les pixels flous originaux par-dessus !

**Résultat** : Le visage reste flou, peu importe la puissance de l'IA.

### La Solution : Overlay Conditionnel

```typescript
// v13.2: OVERLAY CONDITIONNEL - Ne pas écraser le travail de Nano si source floue
const shouldApplyOverlayFinal = shouldApplyOverlay && !isBlurrySource;

// isBlurry = true  → OVERLAY OFF (on garde le résultat déflouté de Nano)
// isBlurry = false → OVERLAY ON (on protège les pixels originaux nets)
```

### Nouvelles Directives v13.2

| Directive | Description |
|-----------|-------------|
| **OVERLAY CONDITIONNEL** | Si source floue → pas d'overlay (trust Nano's deblur) |
| **GRAIN NORMALIZATION** | Match film grain entre sujet restauré et fond généré |
| **STRENGTH BIAS CLARIFIED** | 0.20 = morphologie (forme), pas netteté. HIGH energy pour sharpness, ZERO pour shape. |
| **ENVIRONMENT_TYPE SCHEMA** | Ajouté au schema Gemini (pas juste instruction) |

### Chronologie Corrigée du Master Canvas

```
ÉTAPE 1-4 : Inchangées (Detect, Contain, Stretch, Eraser)

ÉTAPE 5 : PROMPT "FORCE ASYMÉTRIQUE"
  - Zone Sujet : Force MAX (Deblur), Liberté MIN (Identity)
  - Zone Extension : Force MAX (Outpainting)

ÉTAPE 6 : APPEL NANO BANANA (ordre des mots = loi)
  1. LOI DE RÉPARATION (Priorité 0) : BIOMETRIC DEBLUR
  2. LOI DE SCÈNE : CONTINUITY LOCK
  3. LOI D'ANATOMIE : STRUCTURAL ANCHOR
  4. IDENTITY SHIELD : ZERO MORPHOLOGY CHANGE
  5. GRAIN NORMALIZATION : Match film grain

ÉTAPE 7 : OVERLAY CONDITIONNEL ⚡
  - SI FLOUE : OVERLAY OFF → Trust Nano's deblurred result
  - SI NETTE : OVERLAY ON → Protect original crisp details

ÉTAPE 8 : EDGE BLENDING (si overlay appliqué)
```

### Fichiers Modifiés v13.2

| Fichier | Modification |
|---------|--------------|
| `aiClient.ts` | Overlay conditionnel (`shouldApplyOverlayFinal = shouldApplyOverlay && !isBlurrySource`) |
| `aiClient.ts` | Grain Normalization dans MASTER_CANVAS_PROMPT |
| `aiClient.ts` | Strength Bias clarification (0.20 = forme, pas netteté) |
| `analyze-image/index.ts` | `environment_type` processing + interface |

---

## 🎬 v13.1 - FORENSIC CATEGORY AUDIT & SEMANTIC ANCHORING

### Vision Architecturale

v13.1 implémente un système de **3 LOIS DE FER** pour prévenir les échecs critiques observés (tête coupée, hallucination de décor, parties flottantes). Le Master Canvas est maintenant une **forteresse de préservation** avec détection d'environnement et ancres sémantiques par catégorie.

### Problèmes Résolus (Crash Chat)

| Problème | Cause | Solution v13.1 |
|----------|-------|----------------|
| **Tête coupée** | Pas de règle de connexion anatomique | **LOI 2: CONNEXION ANATOMIQUE** |
| **Jardin halluciné** | extensionType trop permissif | **LOI 1: CONTINUITÉ DE SCÈNE** + environment_type |
| **Tête flottante** | Pas de rattachement corporel | **SUBJECT INTEGRITY** (Neck→Torso→Limbs) |
| **Flou non détecté** | sharpness avec valeurs inattendues | **FALLBACK BLUR DETECTION** (keyword-based) |
| **Yeux modifiés** | Pas de verrou d'iris | **IRIS LOCK** (pigmentation immutable) |

### Les 3 LOIS DE FER

#### LOI 1 : CONTINUITÉ DE SCÈNE (Strict Mode)

```typescript
// Détection automatique via Gemini (analyze-image)
environment_type: 'indoor' | 'outdoor' | 'studio'

// Directive Master Canvas
"EXTEND CURRENT SCENE: Use the EXACT same environment type: ${envTypeLabel}.
Clone and extend existing textures, colors, and materials.
Hallucinating a different location is STRICTLY FORBIDDEN."
```

#### LOI 2 : CONNEXION ANATOMIQUE (Structural Anchor)

```
SUBJECT INTEGRITY: The visible subject is part of a unified body.
If the original image is a close-up, the generated extension MUST connect anatomically:
- Neck → Torso
- Torso → Limbs
- Head → Neck
NO FLOATING PARTS AUTHORIZED.
```

#### LOI 3 : BIOMETRIC DEBLUR (Identity Shield v2)

```
Apply HIGH STRENGTH for deblurring original pixels (to restore sharpness).
Apply ZERO CREATIVE FREEDOM for morphology (to preserve identity).
Match the restored pixels' grain to the new outpainted areas.
```

### Ancres Sacrées par Catégorie

| Catégorie | Ancres Sacrées |
|-----------|----------------|
| **Animaux** | EAR PROTECTION (tips/edges), IRIS LOCK (color/reflection), Kajiya-Kay fur shading |
| **Humains** | Subject Integrity (anatomical connection), No baby-face, No face rounding |
| **Groupes** | Position Lock (contact points), Anti-Fusion (no member merging), All faces pixel-perfect |

### Fallback Robuste de Détection de Flou

```typescript
// v13.1: Keyword-based detection (plus robuste que valeurs exactes)
const BLUR_KEYWORDS = ['soft', 'blur', 'motion', 'unfocus', 'out_of_focus', 'hazy', 'fuzzy'];
const SHARP_KEYWORDS = ['sharp', 'crisp', 'clear', 'high_sharpness', 'tack_sharp'];

const isExplicitlyBlurry = BLUR_KEYWORDS.some(k => sharpnessLower.includes(k));
const isExplicitlySharp = SHARP_KEYWORDS.some(k => sharpnessLower.includes(k));
const isBlurrySource = isExplicitlyBlurry && !isExplicitlySharp;
```

### Fichiers Modifiés v13.1

| Fichier | Modification |
|---------|--------------|
| `goldenMasterPrompt.ts` | Ajout `environment_type` detection dans schema Gemini |
| `aiClient.ts` | Interface MasterCanvasInstructions (sacredAnchors, textureDirective) |
| `aiClient.ts` | getMasterCanvasInstructions() avec ancres par catégorie |
| `aiClient.ts` | prepareMasterCanvas() + environmentType parameter |
| `aiClient.ts` | MASTER_CANVAS_PROMPT avec 3 Lois de Fer |
| `aiClient.ts` | Fallback blur detection (keyword-based) |
| `enhance-image/index.ts` | Passage environment_type à prepareMasterCanvas |
| `creativeZoneSystem.ts` | LightingSetup.edgeDefinition + rimLight fixes |

---

## 🎬 v13.0 - MASTER CANVAS HUB & SURGICAL BLENDING

### Vision Architecturale

v13.0 centralise la restauration en **ÉTAPE 0 (Passe 1)** pour livrer un canevas 100% propre aux variantes. Le Master Canvas devient le **HUB central** de traitement, éliminant les doubles traitements et les artefacts de couture.

### Problèmes Résolus

| Problème | Cause | Solution v13.0 |
|----------|-------|----------------|
| **Halos radioactifs** | "rim light" / "edge glow" dans les prompts | **Luminance-Based Edge Occlusion** (paradigme inversé) |
| **Coutures visibles (seams)** | Feathering 8-12px insuffisant | **Plancher 20px minimum** pour tous |
| **Doubles contours (ghosting)** | Deblur en Passe 1 + Passe 2 | **VARIANT BYPASS** si masterCanvasUsed=TRUE |
| **Identité déformée** | Strength uniforme sur tout le canvas | **IDENTITY SHIELD** (0.20 centre / 0.85 bords) |
| **Flou non traité en Passe 1** | Master Canvas ignorait technicalDiagnosis | **SMART_RESTORATION_LOCK** conditionnel |

### Nouvelles Directives

#### 1. SMART_RESTORATION_LOCK (Passe 1)

```typescript
// v13.0: Détection du flou et défloutage conditionnel pendant outpainting
const isBlurrySource = technicalDiagnosis?.sharpness === 'soft' ||
                       technicalDiagnosis?.sharpness === 'motion_blur' ||
                       technicalDiagnosis?.sharpness === 'out_of_focus';

const SMART_RESTORATION_BLOCK = isBlurrySource
  ? `PRIORITY 1 - SMART_RESTORATION_LOCK (HIGH-FIDELITY DEBLUR):
     DEBLUR aggressively while generating outpainting...`
  : `PRIORITY 1 - PRESERVATION MODE:
     Source image is SHARP. Maintain existing detail quality...`;
```

#### 2. IDENTITY SHIELD (Force Asymétrique)

```
PRIORITY 2 - IDENTITY SHIELD (STRENGTH BIAS):
• ORIGINAL PIXELS ZONE (center): Minimal correction (bias 0.20)
• EXTENSION AREA (edges): Full generation (bias 0.85)
• TRANSITION ZONE: Smooth 20px alpha gradient
```

#### 3. LUMINANCE-BASED EDGE OCCLUSION (Anti-Halo)

**AVANT (v12.x)** - Light Wrap :
```
🌟 RIM LIGHT INTEGRATION:
• Background light source → Creates rim/hair light on subject
```

**APRÈS (v13.0)** - Edge Occlusion :
```
🎭 EDGE DEFINITION (TONAL SEPARATION):
• Use LUMINANCE CONTRAST for natural edge separation
• SHADOW OCCLUSION at subject boundary - NOT light glow
• FORBIDDEN: rim lighting, edge glow, backlit halo, glowing edges
```

#### 4. ALPHA FEATHERING (Plancher 20px)

| Catégorie | Avant v13.0 | Après v13.0 | Raison |
|-----------|-------------|-------------|--------|
| Architecture | 8px | **20px** | Lignes droites = coutures visibles |
| Portraits/Selfies | 12px | **20px** | Edges de visage trop nets |
| Animaux | 50px | 50px | Inchangé - parfait pour poils |
| Autres | 20-35px | 20-35px | Inchangé |

#### 5. VARIANT BYPASS (Anti-Double-Traitement)

```typescript
// v13.0: Passe 2 skip le deblur si Passe 1 l'a déjà fait
if (masterCanvasUsed) {
  SMART_RESTORATION_LOCK = `
POST-MASTER CANVAS MODE (v13.0):
Image already restored by Master Canvas. Fine texture sublimation ONLY.
NO deconvolution. NO aggressive sharpening. NO structure reconstruction.
Polish existing detail. Sublimate pores and fine lines.`.trim();
}
```

### Purge Sémantique Globale

**creativeZoneSystem.ts** - 15+ remplacements :
- `rim light` → `tonal separation` / `edge definition`
- `rim lighting` → `luminance contrast`
- `rimLight:` → `edgeDefinition:`

**universalMatrix.ts** :
- `PHOTOMETRIC LIGHT WRAP` → `LUMINANCE-BASED EDGE OCCLUSION`
- `RIM LIGHT INTEGRATION` → `EDGE DEFINITION (TONAL SEPARATION)`

### Fichiers Modifiés v13.0

| Fichier | Modifications |
|---------|---------------|
| `aiClient.ts` | +technicalDiagnosis param, SMART_RESTORATION_LOCK, IDENTITY SHIELD, feathering 20px |
| `enhance-image/index.ts` | Passage de technical_diagnosis à prepareMasterCanvas() |
| `universalMatrix.ts` | Paradigme "Light Wrap" → "Edge Occlusion" |
| `creativeZoneSystem.ts` | Purge globale "rim light" (15+ occurrences) |
| `promptGenerator.ts` | VARIANT BYPASS si masterCanvasUsed=TRUE |

### Flux de Traitement v13.0

```
┌─────────────────────────────────────────────────────────────────┐
│                    MASTER CANVAS HUB v13.0                      │
├─────────────────────────────────────────────────────────────────┤
│ PASSE 1 (Nano Banana) - Strength 0.42                           │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 1. SMART_RESTORATION_LOCK (si blurry)                       │ │
│ │ 2. IDENTITY SHIELD (0.20 centre / 0.85 bords)               │ │
│ │ 3. OUTPAINTING + EDGE OCCLUSION                             │ │
│ │ 4. ALPHA FEATHERING (20px minimum)                          │ │
│ │ 5. EDGE BLENDING PASS                                       │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                              ↓                                  │
│                   Image NETTE + SANS COUTURE                    │
│                              ↓                                  │
├─────────────────────────────────────────────────────────────────┤
│ PASSE 2 (Flux Variantes) - masterCanvasUsed=TRUE                │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ VARIANT BYPASS ACTIVÉ:                                      │ │
│ │ - NO deconvolution                                          │ │
│ │ - NO aggressive sharpening                                  │ │
│ │ - Fine texture sublimation ONLY                             │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎬 v12.9.10 - MASTER CANVAS ACTIVATION FIX (Dimension-Based)

### Problème Résolu

| Problème | Cause | Solution v12.9.10 |
|----------|-------|-------------------|
| **Master Canvas ne s'active pas** | Comparaison de ratios arrondis au lieu de dimensions réelles | **Comparaison par dimensions pixels** |
| **Image presque-carrée ignorée** | 1000x1050 arrondi à "1:1" = même que target "1:1" | **sourceWidth !== targetWidth détecte la différence** |
| **Faux négatifs sur tous ratios** | `detectAspectRatio()` arrondit au ratio standard | **Dimensions exactes comparées** |

### Logique d'Activation v12.9.10

```typescript
// ANCIENNE LOGIQUE (BROKEN) - Comparait des strings arrondis
let needsAspectRatioChange = targetAspectRatio !== 'original' && targetAspectRatio !== effectiveOriginalRatio;
// ❌ 1000x1050 → "1:1" === "1:1" → SKIPPED même si dimensions différentes!

// NOUVELLE LOGIQUE v12.9.10 - Compare les dimensions réelles
const dimensionsDiffer = sourceWidth !== targetWidth || sourceHeight !== targetHeight;
const userRequestedRatioChange = targetAspectRatio !== 'original';
let needsAspectRatioChange = userRequestedRatioChange && dimensionsDiffer;
const requiresMasterCanvas = needsAspectRatioChange;
// ✅ 1000x1050 vs 1050x1050 → dimensions différentes → ACTIVÉ!
```

### Exemples de Comportement

| Image Source | Ratio Demandé | Dimensions Cibles | Résultat |
|--------------|---------------|-------------------|----------|
| 1000x1050 | 1:1 | 1050x1050 | **ACTIVÉ** ✅ |
| 1024x768 | 16:9 | 1024x576 | **ACTIVÉ** ✅ |
| 800x600 | 4:3 | 800x600 | SKIPPED (inchangé) |
| 1920x1080 | 9:16 | 1080x1920 | **ACTIVÉ** ✅ |
| 512x512 | 1:1 | 512x512 | SKIPPED (identique) |

### Fichiers Modifiés v12.9.10

| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts` | Logique d'activation basée sur dimensions pixels |

---

## 🎬 v12.9.9 - MASTER CANVAS CONTEXTUAL INSTRUCTIONS (All Categories)

### Problème Résolu

| Problème | Cause | Solution v12.9.9 |
|----------|-------|------------------|
| **Master Canvas générique** | Prompt "central subject" trop vague | **Instructions contextuelles par catégorie** |
| **Marche pour portrait, pas autres** | Instructions pensées pour visages humains | **7 catégories avec règles spécifiques** |
| **Découpage/collage sur animaux** | IA ne sait pas quoi préserver | **Règles de préservation explicites** |

### Interface MasterCanvasInstructions

```typescript
interface MasterCanvasInstructions {
  subjectDescriptor: string;    // Ce qu'on protège
  extensionType: string;        // Ce qu'on génère
  preservationRules: string;    // Règles de préservation
  forbiddenActions: string;     // Actions interdites
}
```

### Instructions par Catégorie

#### 1. HUMAINS (Selfie/Portrait/Headshot/Beauty)

```typescript
{
  subjectDescriptor: 'person (face, body, skin, clothing)',
  extensionType: 'background environment (wall, landscape, studio backdrop)',
  preservationRules: 'Face bone structure, skin texture, skin tone, outfit colors and fabric details',
  forbiddenActions: 'Do NOT alter facial features, smooth skin, modify clothing, or change pose'
}
```

#### 2. GROUPES (Couple/Group/Family)

```typescript
{
  subjectDescriptor: 'group of people (all faces, bodies, relative positions)',
  extensionType: 'background behind the group',
  preservationRules: 'All faces pixel-perfect, relative distances between people, all clothing',
  forbiddenActions: 'Do NOT move any person, change any face, or alter group composition'
}
```

#### 3. MODE (Fashion/Outfit/Clothing)

```typescript
{
  subjectDescriptor: 'clothing and outfit (fabric texture, seams, colors, patterns)',
  extensionType: 'surface underneath for flat lay, or studio backdrop for worn clothing',
  preservationRules: 'Fabric weave texture, stitching details, exact color hues, pattern alignment, garment silhouette',
  forbiddenActions: 'Do NOT alter fabric texture, change colors, modify garment shape, or add wrinkles'
}
```

#### 4. NOURRITURE (Food/Beverage/Dish/Cuisine)

```typescript
{
  subjectDescriptor: 'dish and beverage (food items, garnishes, steam, liquid surface)',
  extensionType: 'table surface, tablecloth, plate edges, surrounding props and cutlery',
  preservationRules: 'Food colors and textures, garnish placement, steam wisps, liquid reflections, sauce drips',
  forbiddenActions: 'Do NOT modify food appearance, remove garnishes, alter plating composition, or change food colors'
}
```

#### 5. PRODUITS (Product/Packshot/Ecommerce/Object)

```typescript
{
  subjectDescriptor: 'product (packaging, labels, reflections, cast shadows)',
  extensionType: 'studio surface continuation, neutral or contextual background',
  preservationRules: 'Product shape, label text legibility, reflection accuracy, shadow direction and softness',
  forbiddenActions: 'Do NOT alter product shape, blur labels, change reflection angles, or modify shadow direction'
}
```

#### 6. ANIMAUX (Pet/Animal/Dog/Cat)

```typescript
{
  subjectDescriptor: 'animal (fur/feathers texture, eyes, snout, ears, breed-specific markings)',
  extensionType: 'natural environment (grass, floor, furniture, outdoor ground)',
  preservationRules: 'Fur pattern and texture, eye color and shine, breed-specific features, exact body position',
  forbiddenActions: 'Do NOT change fur pattern, alter breed appearance, modify eye color, or reposition limbs'
}
```

#### 7. ARCHITECTURE (Architect/Real Estate/Interior/Building/Room)

```typescript
{
  subjectDescriptor: 'building or room (architectural lines, windows, doors, furniture)',
  extensionType: 'sky continuation, surrounding environment, floor or ground extension',
  preservationRules: 'Straight architectural lines, perspective vanishing points, window reflections, furniture placement',
  forbiddenActions: 'Do NOT bend straight lines, alter perspective, change window reflections, or move furniture'
}
```

#### FALLBACK (Catégorie inconnue)

```typescript
{
  subjectDescriptor: 'main subject in the center of the image',
  extensionType: 'surrounding background and environment',
  preservationRules: 'Central subject appearance, colors, textures, and position',
  forbiddenActions: 'Do NOT alter the central subject in any way'
}
```

### Prompt Master Canvas v12.9.9

```
Outpainting task. Extend the canvas by generating natural background around the subject.

SUBJECT TO PRESERVE: The ${instructions.subjectDescriptor} must remain UNTOUCHED and pixel-perfect.
EXTENSION GOAL: Generate realistic ${instructions.extensionType} to fill the stretched color bands on the edges.

CRITICAL PRESERVATION RULES:
- ${instructions.preservationRules}
- The subject position and scale must remain EXACTLY as in the original.

FORBIDDEN ACTIONS:
- ${instructions.forbiddenActions}
- Do NOT crop, resize, or reposition the subject.

TECHNICAL INSTRUCTIONS:
- The edges contain stretched pixel artifacts (solid color bands) - transform these into realistic background.
- Match perspective, lighting direction, and color temperature from the original image.
- Create seamless transitions - no visible seam between original and generated content.
```

### Fichiers Modifiés v12.9.9

| Fichier | Modification |
|---------|--------------|
| `aiClient.ts` | `getMasterCanvasInstructions(category)` fonction |
| `aiClient.ts` | `prepareMasterCanvas()` utilise instructions contextuelles |

---

## 🎬 v12.9.4 - ATOMIC REFINEMENT COMPLETE

### Problèmes Résolus

| Problème | Cause | Solution v12.9.4 |
|----------|-------|------------------|
| **Goals mismatch** | calculateRefinementGoal vs promptGenerator noms différents | **16 ATOMIC GOALS**: Noms identiques partout |
| **Image originale sans ref** | Refinement sans originalImageUrl | **IDENTITY PASS**: Pass originalImageBase64 pour restauration |
| **Seulement 6/16 critères** | calculateRefinementGoal incomplet | **FULL CHECK**: 16 sous-critères vérifiés |
| **Original sans Quantum** | analyze-image = 4 scores legacy | **QUANTUM SCORING**: 16 sous-critères pour l'original aussi |
| **Bouton Affiner manquant** | Pas dans VariantCarousel | **UI BUTTON**: Bouton Wand2 à côté de Select |

### 16 Atomic Refinement Goals (Aligned)

```typescript
// IDENTITY (Priority 1-4)
'fix_osteological'       // Bone structure restoration
'fix_feature_fidelity'   // Facial proportions
'fix_skin_texture'       // Anti-plasticity
'fix_skin_tone'          // Color cast removal

// TECHNICAL (Priority 5-8)
'fix_sharpness'          // Deconvolution
'fix_denoise'            // Noise/detail balance
'fix_exposure'           // Dynamic range
'fix_resolution'         // Detail restoration

// THEME (Priority 9-12)
'fix_lighting_match'     // Subject/BG lighting
'fix_background_logic'   // Context coherence
'fix_outfit_coherence'   // Wardrobe logic
'fix_mood_alignment'     // Atmosphere

// AESTHETICS (Priority 13-16)
'fix_color_harmony'      // Palette balance
'fix_depth_bokeh'        // Depth separation
'fix_composition'        // Framing
'fix_visual_pop'         // Impact/punch

// META
'general_polish'         // Minor multi-axis
'no_refinement_needed'   // Score >= 8.5
```

### Identity Restoration Flow

```
1. calculateRefinementGoal() détecte needsOriginalReference=true
2. handleRefine() convertit originalImageUrl → originalBase64
3. API enhance-image reçoit originalImageBase64 + shouldReinforceIdentity=true
4. Identity Pass activé avec prompt BIOMETRIC RESTORATION
5. Strength réduit (0.22) pour restauration chirurgicale
```

### Fichiers Modifiés v12.9.4

| Fichier | Modification |
|---------|--------------|
| `EnhancementFlow.tsx` | calculateRefinementGoal avec 16 critères, handleRefine passe originalImageBase64, prop initialQuantumScores |
| `enhance-image/index.ts` | Support originalImageBase64, Identity Pass pour refinement |
| `analyze-image/index.ts` | Quantum Scoring pour image originale (16 sous-critères) |
| `VariantCarousel.tsx` | Bouton Affiner (Wand2) à côté de Select |
| `Upload.tsx` | Pass quantum_scores + legacy scores à EnhancementFlow |
| `promptGenerator.ts` | 16 cases dans switch (déjà présents) |

---

## 🎬 v12.5 - SMART MASTER CANVAS (ARCHITECTURE ÉCONOMIQUE)

### Objectifs Résolus

| Problème | Cause | Solution v12.5 |
|----------|-------|----------------|
| **Bordures Noires** | Fond noir = pas d'indices colorimétriques | **BLURRED FILL**: Fond flou via downscale/upscale |
| **Syndrome du Nain** | Marge anatomique 85% trop agressive | **SMART CONTAIN**: Math.min(scaleX, scaleY) centré |
| **Instructions Uniformes** | Prompt "jambes" pour tous les sujets | **ALL CATEGORIES**: Instructions dynamiques par catégorie |

### SMART CONTAIN GEOMETRY

```
OBJECTIF: L'image est agrandie au MAXIMUM pour toucher les bords SANS être coupée.
EFFET: Taille maximale du sujet garantie (ANTI-NAIN).

// Algorithme
const scaleX = targetWidth / sourceWidth;
const scaleY = targetHeight / sourceHeight;
const smartContainScale = Math.min(scaleX, scaleY);  // CONTAIN

// Positionnement CENTRÉ (pas top-aligned)
const offsetX = (targetWidth - scaledWidth) / 2;
const offsetY = (targetHeight - scaledHeight) / 2;
```

### BLURRED FILL BACKGROUND

```
MÉTHODE: Downscale → Upscale = Pseudo-blur rapide
L'image source est réduite à 32x32 puis agrandie à la taille cible.
Cela crée une "moyenne locale des couleurs" = fond flou naturel.

const BLUR_DOWNSCALE_SIZE = 32;
const blurredTiny = sourceImage.resize(32, 32);
const blurredBackground = blurredTiny.resize(targetWidth, targetHeight);

RÉSULTAT: Zéro bordure noire, base colorimétrique pour l'IA.
```

### INSTRUCTIONS DYNAMIQUES PAR CATÉGORIE

| Catégorie | Condition | Instruction |
|-----------|-----------|-------------|
| **HUMAINS** | !FULL_BODY | "Generate anatomically correct legs and feet. Ground feet on floor." |
| **HUMAINS** | FULL_BODY | "Ensure full body visibility. Extend environment." |
| **ANIMAUX** | Toujours | "Complete paws, tail, or ears consistent with breed. Ground paws on surface." |
| **FOOD** | Toujours | "Complete dish/plate/glass geometry. Extend table setting." |
| **PRODUIT** | Toujours | "Complete object shape and geometry. Maintain symmetry." |
| **ARCHITECTURE** | Toujours | "Extend architectural lines and perspective." |
| **DÉFAUT** | Toujours | "Extend scenery and perspective lines." |

### Flux Complet v12.5

```
USER: Portrait 9:16 (Buste) → Demande 1:1

BACKEND (prepareMasterCanvas):
1. Détecte "MEDIUM_SHOT" (pas FULL_BODY)
2. Crée fond FLOU via downscale/upscale
3. Colle image NET au centre (Smart Contain)
4. Prompt: "Outpainting + Generate legs" (humain) ou "Complete paws" (animal)
5. NANO génère les jambes/pattes + décor (Strength: 0.65)
6. OVERLAY: Recolle l'original au centre (si Faithful + pas Eraser)

VARIANTES (Flux):
- Reçoivent image 1:1, sujet COMPLET
- needsAspectRatioChange = FALSE (car effectiveOriginalRatio = targetAspectRatio)
- Prompt: SCENE_LOCK standard ("Sublimate Quality")
- Flux: Rendu HD homogène
```

### Fichiers Modifiés v12.5

| Fichier | Modification | Impact |
|---------|--------------|--------|
| `aiClient.ts` | `prepareMasterCanvas()` avec Blurred Fill + Dynamic Instructions | Génération outpainting |
| `aiClient.ts` | Paramètres `detectedFraming` + `category` | Intelligence contextuelle |
| `enhance-image/index.ts` | Passage des nouveaux paramètres | Connexion Frontend-Backend |
| `promptGenerator.ts` | NATURAL_CANVAS v12.5 en mode FALLBACK | Sécurité si Master Canvas échoue |

---

## 🎬 v12.4 - TEMPLATE NEUTRALIZATION + GHOST CLEANUP

### Diagnostic des Conflits v12.3

| Problème | Source | Symptôme |
|----------|--------|----------|
| **Double Extension** | FULL_BODY_TEMPLATE active phrases | AI tries to "Extend frame" after Master Canvas already extended |
| **Ghost Prompts** | NATURAL CANVAS INTEGRATION v12.0 | Redundant extension prompts for 1:1 images |

### Solution v12.4: Neutralization + Flag Cleanup

#### 1. FULL_BODY_TEMPLATE NEUTRALIZATION (derivativeConstraints.ts)

**BEFORE (Active - Conflicting):**
```typescript
faithful: {
  balanced: "Extend frame to reveal more body naturally...",
  intense: "Full head-to-feet framing. Bold composition adjustments..."
},
creative: {
  balanced: "Full body with natural pose. Generate missing parts...",
  intense: "GENERATE missing parts with PERFECT anatomy..."
}
```

**AFTER (Passive - Post-Canvas Compatible):**
```typescript
faithful: {
  balanced: "Full body composition. Optimize visible anatomy...",
  intense: "Full head-to-feet framing. Professional polish..."
},
creative: {
  balanced: "Full body with natural pose. Ensure anatomical coherence.",
  intense: "Perfect anatomical presentation. Dynamic pose AUTHORIZED."
}
```

**Rationale**: After Master Canvas, the image is already 1:1 with complete anatomy. The AI should ENHANCE, not EXTEND again.

#### 2. GHOST PROMPT ELIMINATION (Flag-Based)

In `enhance-image/index.ts`, after Master Canvas completes:
```typescript
// CRITICAL: Disables CANVAS EXTENSION in prompts
effectiveOriginalRatio = targetAspectRatio;

// CRITICAL: Clears eraser for variants
if (removalPoints.length > 0) {
  removalPoints = [];
}
```

In `promptGenerator.ts`, the calculation:
```typescript
const needsAspectRatioChange = Boolean(
  targetAspectRatio !== originalAspectRatio
);
// After Master Canvas: target === original → FALSE → No v12.0 block
```

### Fichiers Modifiés

| Fichier | Modification | Ligne |
|---------|--------------|-------|
| `derivativeConstraints.ts` | FULL_BODY_TEMPLATE neutralized | ~72-85 |
| `enhance-image/index.ts` | Flag cleanup post-Master Canvas | ~408-419 |

---

## 🎬 v12.3 - ANATOMICAL MARGIN GEOMETRY + PRE-MASKING

### Diagnostic des Échecs v12.2

| Problème | Cause | Symptôme |
|----------|-------|----------|
| **Syndrome du Nain** | Fit-Height 100% ne laisse pas d'espace pour les pieds | IA compresse le sujet pour créer de l'espace |
| **Échec Magic Eraser** | L'IA ne peut pas "ignorer" les pixels existants | Hallucinations au lieu d'effacement |

### Solution v12.3: Marge Anatomique + Pre-Masking

#### 1. ANATOMICAL MARGIN GEOMETRY

```typescript
const ANATOMICAL_SAFETY_MARGIN = 0.85;  // 85% de la hauteur
const HEAD_MARGIN_PERCENT = 0.03;       // 3% marge tête

// Scale réduit pour laisser de l'espace en bas
const scaleY = (targetHeight / sourceHeight) * ANATOMICAL_SAFETY_MARGIN;

// Position: Aligné HAUT (pas centré)
const offsetY = targetHeight * HEAD_MARGIN_PERCENT;
```

| Zone | Position | Contenu |
|------|----------|---------|
| Haut (3%) | Marge | Espace tête |
| Milieu (85%) | Source | Image originale |
| Bas (12%) | Padding | Zone vide pour pieds |

#### 2. PRE-MASKING ERASER

Au lieu de demander à l'IA d'ignorer des pixels, on les **détruit par code**:

```typescript
if (hasEraserPoints) {
  translatedPoints.forEach(point => {
    // Dessiner un cercle GRIS pour "détruire" les pixels
    const MASK_COLOR = 0x808080FF;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (Math.sqrt(dx*dx + dy*dy) <= radius) {
          masterCanvas.setPixelAt(px + dx, py + dy, MASK_COLOR);
        }
      }
    }
  });
}
```

**Résultat**: L'IA reçoit une image avec des "taches grises" à remplir, ce qui est beaucoup plus facile que d'ignorer un visage existant.

#### 3. PROMPT ANATOMIQUE ADAPTÉ

```
GEOMETRY CONTEXT:
- The subject is positioned at the TOP with space below for feet/legs.
- The black areas at the BOTTOM need anatomical completion.
- The black areas on the SIDES need seamless background extension.

BOTTOM AREA (Anatomical Extension):
Generate complete legs and feet to finish the subject naturally.
DO NOT shrink or compress the existing subject - EXTEND DOWNWARD only.
```

### Flux d'Exécution v12.3

```
1. DETECTION DIMENSIONS: Source → Target
2. ANATOMICAL MARGIN: 85% scale, aligned TOP
3. CREATE MASTER CANVAS: Black background
4. COMPOSITE SOURCE: Position top-aligned
5. PRE-MASKING: Draw gray circles on eraser zones
6. CALL NANO: With prepared canvas + anatomical prompt
7. OVERLAY (if no eraser): Paste original at top-aligned position
```

### Fichiers Modifiés

| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `aiClient.ts` | `prepareMasterCanvas()` v12.3 avec anatomical margin | ~2519-2798 |

---

## 🎬 v12.2 - MASTER CANVAS CONDITIONNEL (Deprecated → Enhanced by v12.3)

### Contexte
v12.1 introduisait le Master Canvas mais s'activait pour tout changement de ratio. v12.2 optimise l'économie et intègre le Magic Eraser.

### Architecture Économique

| Condition | Master Canvas | Magic Eraser | Coût Nano |
|-----------|---------------|--------------|-----------|
| Outpainting Fidèle + Eraser | ✅ ACTIVÉ | Embarqué dans Master Canvas | 1 unité |
| Outpainting Fidèle SEUL | ✅ ACTIVÉ | N/A | 1 unité |
| Eraser SANS Outpainting | ❌ IGNORÉ | Flux standard (prompt variantes) | 0 unité |
| Pas d'Outpainting | ❌ IGNORÉ | N/A | 0 unité |

### Règle d'Activation

```typescript
const isOutpainting = needsAspectRatioChange && (targetWidth > sourceWidth || targetHeight > sourceHeight);
const requiresMasterCanvas = isFaithfulMode && isOutpainting;
```

**EXPANSION ONLY**: Le Master Canvas ne s'active que pour l'extension de matière, pas pour le crop.

### Nouvelle Signature prepareMasterCanvas

```typescript
interface MasterCanvasResult {
  image: string;   // base64
  width: number;
  height: number;
}

async function prepareMasterCanvas(
  originalImageBase64: string,
  targetWidth: number,
  targetHeight: number,
  removalPoints: Array<{ x: number; y: number; radius?: number }> = []
): Promise<MasterCanvasResult | null>
```

### Flux d'Exécution v12.2

```
1. DÉTECTION DIMENSIONS:
   - sourceDimensions = detectImageDimensions(workingImage)
   - targetDimensions = calculer via max(source) × targetRatio

2. CONDITION D'ACTIVATION:
   - isOutpainting = (targetWidth > sourceWidth OR targetHeight > sourceHeight)
   - requiresMasterCanvas = isFaithfulMode && isOutpainting

3. SI MASTER CANVAS ACTIVÉ:
   A. CONTAIN FIT: Source redimensionnée pour tenir dans le canvas sans crop
   B. CENTRAGE: Calcul offsetX, offsetY pour centrer
   C. TRANSLATION ERASER: Coordonnées recalculées pour nouvelle géométrie
   D. OVERLAY CONDITIONNEL:
      - Si Eraser présent: Overlay DÉSACTIVÉ (sinon objet revient)
      - Si pas d'Eraser: Overlay ACTIVÉ (protection sujet)
   E. APPEL NANO: Strength 0.85, prompt dynamique (outpainting + eraser si présent)
   F. NETTOYAGE FLAGS:
      - effectiveOriginalRatio = targetAspectRatio
      - removalPoints = [] (si traités)

4. SI MASTER CANVAS IGNORÉ:
   - Magic Eraser reste géré par prompt variantes (coût: 0)
```

### Composite Overlay Safety v12.2

| Situation | Overlay | Raison |
|-----------|---------|--------|
| Outpainting SEUL | ✅ Appliqué | Protège le sujet (PIXEL PERFECT) |
| Outpainting + Eraser | ❌ Désactivé | L'objet gommé reviendrait sinon |

### Translation Coordonnées Eraser

Formule pour recalculer les coordonnées (pourcentages 0-1) vers le nouveau canvas:

```typescript
const newX = (point.x * scaledWidth + offsetX) / targetWidth;
const newY = (point.y * scaledHeight + offsetY) / targetHeight;
```

### Fichiers Modifiés

| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `aiClient.ts` | `prepareMasterCanvas()` - nouvelle signature | ~2519-2740 |
| `aiClient.ts` | `detectImageDimensions()` - export | ~46 |
| `aiClient.ts` | `MasterCanvasResult` interface | ~2513-2517 |
| `enhance-image/index.ts` | Logique conditionnelle Master Canvas | ~333-435 |
| `enhance-image/index.ts` | `let removalPoints` (mutable) | ~152 |

### Localisation

```
📍 MasterCanvasResult interface: aiClient.ts:2513-2517
📍 prepareMasterCanvas: aiClient.ts:2519-2740
📍 Master Canvas Condition: enhance-image/index.ts:377-381
📍 Master Canvas Interception: enhance-image/index.ts:383-435
```

---

## 🎬 v12.1 - MASTER CANVAS PRE-PROCESSING (Deprecated → Enhanced by v12.2)

### Contexte
v12.0 (NATURAL CANVAS INTEGRATION) améliorait les prompts mais l'outpainting échouait encore avec le "Syndrome du Nain" et le "Cadre dans le Cadre" car l'IA tentait de faire tout en une seule passe.

### Solution: Architecture à 2 Passes

| Passe | Modèle | Rôle | Strength |
|-------|--------|------|----------|
| **Passe 1 (Master Canvas)** | Nano Banana (économique) | Géométrie, composition, anatomie | 0.80 |
| **Passe 2 (Variantes)** | Flux 2 Max (premium) | Texture HD, lumière, détails fins | 0.40-0.60 |

---

## 🎬 v12.0 - NATURAL CANVAS INTEGRATION PROTOCOL (Deprecated → Enhanced by v12.2)

### Contexte
Malgré les corrections v10.16/v10.17, l'outpainting fidèle échouait toujours avec :
1. **Syndrome du Nain** : Sujet apparaît trop petit/lointain
2. **Cadre dans le Cadre** : Bordures rectangulaires visibles de l'image source

### Causes Racines Identifiées

| Cause | Problème dans l'ancien code | Effet |
|-------|----------------------------|-------|
| **Contradiction d'Échelle** | `"SAME SCALE"`, `"same size"`, `"DO NOT shrink"` | Ordres physiquement impossibles lors d'extension de cadrage serré vers large |
| **Absence de Fusion Globale** | Aucune directive pour dissoudre les bordures | Cadre rectangulaire visible |

### Solution: NATURAL CANVAS INTEGRATION PROTOCOL v12.0

#### 4 Piliers de la Nouvelle Stratégie

1. **Abandon du "SAME SCALE"** → `NATURAL PROPORTIONAL INTEGRATION`
2. **Directive de Dissolution Globale** → `GLOBAL BLENDING DIRECTIVE`
3. **Maintien Verrous Vitaux** → Identité IMMUTABLE, Proportions ZERO DISTORTION
4. **Intégration Biométrique** → Complétion anatomique parfaite

#### Nouveau Bloc (remplace intégralement l'ancien CANVAS EXTENSION)
```
🎥 NATURAL CANVAS INTEGRATION PROTOCOL v12.0 (FIDELITY + SEAMLESS BLENDING)

MISSION: Expand canvas by creating a seamless, natural photograph.

🔓 CRITICAL GLOBAL BLENDING DIRECTIVE:
The rectangular boundaries of the original source photograph MUST BE
COMPLETELY DISSOLVED. NO visible hard edge, frame, box, or seam.

🔒 ABSOLUTE IDENTITY LOCK:
Face and identity are IMMUTABLE and UNTOUCHABLE.

📐 NATURAL PROPORTIONAL INTEGRATION (THE NEW SCALE RULE):
DO NOT force subject to stay "SAME SIZE" as in cropped original.
Subject scaled proportionally to sit naturally in new environment.
Retain STRONG visual presence, NOT tiny or distant.

🦴 ABSOLUTE ANATOMICAL RULE:
HEAD-TO-BODY RATIO must remain EXACTLY as in original.
NO BOBBLEHEAD, NO PINHEAD, NO STRETCHING, NO COMPRESSION.

🧬 CRITICAL BIOMETRIC EXTENSION:
Complete cropped body naturally. Biometric synthesis for missing limbs.
Clothing continuation seamless. Grounding with contact shadows.

🌍 ENVIRONMENT GENERATION:
Entire scene (old + new) must feel like ONE SINGLE, NATIVE photograph.
```

### Fichiers Modifiés
| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `promptGenerator.ts` | NATURAL CANVAS INTEGRATION v12.0 | ~1334-1413 |
| `promptGenerator.ts` | FINAL REMINDER v12.0 | ~2031-2041 |

### Localisation dans promptGenerator.ts
```
📍 NATURAL CANVAS INTEGRATION v12.0: lignes 1334-1413 (bloc principal)
📍 FINAL REMINDER v12.0: lignes 2031-2041 (rappel cohérent)
```

---

## 🎬 v10.17 - CRITICAL BIOMETRIC EXTENSION (Deprecated → Merged into v12.0)

> **Note**: Cette version a été fusionnée dans v12.0. Le bloc BIOMETRIC EXTENSION
> fait maintenant partie intégrante du NATURAL CANVAS INTEGRATION PROTOCOL.

---

## 🎬 v10.16 - CANVAS EXTENSION (Deprecated → Replaced by v12.0)

### Contexte
v10.15 (PROPORTIONAL INTEGRATION) causait le "Syndrome du Nain" - le sujet apparaissait trop petit après outpainting.
La terminologie toxique ("wide angle", "stepping back", "RESCALE") instruisait le modèle à rétrécir le sujet pour simuler une distance de caméra.

### Problème Identifié
| Terme Toxique v10.15 | Effet Négatif |
|---------------------|---------------|
| `WIDE ANGLE photograph` | Simule un grand angle → rétrécit le sujet |
| `Simulate stepping back` | Implique distance → sujet plus petit |
| `RESCALE the entire subject` | Autorise explicitement le rétrécissement |
| `photograph taken from further away` | Implique distance → sujet plus petit |
| `Subject may appear smaller` | Permission de rétrécir |

### Solution: Doctrine "Extension Canevas à Focale Constante"

#### Nouveaux Termes (v10.16)
| Ancien (Toxique) | Nouveau (Sûr) |
|------------------|---------------|
| `WIDE ANGLE MODE` | `CONSTANT FOCAL LENGTH MODE` |
| `Simulate stepping back` | `ADD pixels around existing content` |
| `RESCALE the entire subject` | `MAINTAIN SAME SCALE` |
| `further away` | `MORE ENVIRONMENT revealed` |
| `may appear smaller` | `KEEPS same size and visual prominence` |

#### Nouveau Bloc CANVAS_EXTENSION v10.16
```
MISSION: Extend the canvas by ADDING pixels around the existing image content.
This is a CANVAS EXTENSION, not a zoom.

FOCAL LENGTH RULE (CRITICAL):
The perspective and focal length must match EXACTLY those of the original
photograph. DO NOT simulate a different lens. The camera position is FIXED.
The subject maintains the SAME scale and visual presence in the new frame.
```

#### Nouveau Garde-Fou
```
FORBIDDEN DISTORTIONS:
• ❌ DWARF EFFECT: Subject appearing smaller than in original = FAILURE
```

### Fichiers Modifiés
| Fichier | Modification | Ligne Approx. |
|---------|--------------|---------------|
| `promptGenerator.ts` | CANVAS_EXTENSION v10.16 block | ~1318-1437 |
| `promptGenerator.ts` | SCENE_LOCK_REMINDER v10.16 | ~2053-2063 |

### Localisation dans promptGenerator.ts
```
📍 CANVAS_EXTENSION v10.16: lignes 1318-1437 (bloc principal)
📍 SCENE_LOCK_REMINDER: lignes 2053-2063 (rappel final)
```

---

## 🎬 v9.8 - Expression Liberation + Deep Clothing Removal

### Contexte
Le verrouillage facial v9.7 était trop strict, empêchant les expressions adaptatives.
Le Magic Eraser "nettoyait" les vêtements au lieu de les supprimer complètement.

### Changements Principaux

#### 1. IDENTITY BONE LOCK + DYNAMIC EXPRESSION ENGINE (promptGenerator.ts)
Remplace le FACE_STRUCTURE_LOCK rigide par la logique "OS vs MUSCLES":

```
IDENTITY BONE LOCK: Keep Skull Structure (Cheekbone width, Jawline shape, Eye spacing). THESE ARE IMMUTABLE.
DYNAMIC EXPRESSION ENGINE: ALLOW natural facial movements matching context.
Authorized: Smile, Smirk, Soft Gaze, Confidence. ADAPT emotion to scene.
```

- **Os (Immutables)**: Structure crânienne, largeur pommettes, forme mâchoire, espacement yeux
- **Muscles (Libres)**: Expressions faciales adaptées au contexte (sourire, regard confiant)

#### 2. DEEP REMOVAL pour vêtements (aiClient.ts)
Nouvelle catégorie séparée pour les vêtements avec commande STRIP explicite:

| Type | Action | Commande |
|------|--------|----------|
| Accessoire (lunettes, chapeau) | REMOVE | "REMOVE [Item]. REVEAL [layer]." |
| **Vêtement (veste, chemise)** | **STRIP** | "STRIP ITEM: [Clothing]. REVEAL [Skin/Underlayer]. DELETE completely." |

#### 3. PRIORITÉ DE SUPPRESSION (promptGenerator.ts)
Si `recipeContext` contient REMOVE/DELETE/STRIP/REVEAL → écrase `outfitDirective`:

```typescript
if (recipeContext.includes('STRIP') || recipeContext.includes('REMOVE')) {
  outfitDirective = "OUTFIT MODIFICATION: EXECUTING REMOVAL REQUEST.";
}
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts` | IDENTITY_EXPRESSION_ENGINE (Balanced + Intense) |
| `promptGenerator.ts` | DEEP REMOVAL PRIORITY override |
| `aiClient.ts` | SEMANTIC ERASER v9.8 avec STRIP ITEM |

---

## 🎬 v9.7 - FLUX Calibration + Semantic Eraser + Face Structure Lock

### Contexte
Le modèle FLUX 2 MAX était trop puissant à 0.85, causant des déformations faciales ("Baby face effect").
Le Magic Eraser manquait de finesse pour distinguer les intentions de l'utilisateur.

### Changements Principaux

#### 1. RECALIBRAGE DES STRENGTHS (universalMatrix.ts)
Valeurs FLUX-SAFE pour éviter le morphing facial:

| Intensité | Ancien | Nouveau | Raison |
|-----------|--------|---------|--------|
| Subtle    | 0.45   | **0.40** | Anti-hallucination précoce |
| Balanced  | 0.65   | **0.60** | Stabilité faciale |
| Intense   | 0.85   | **0.72** | Seuil de sécurité anti-baby-face |

#### 2. FACE STRUCTURE LOCK (promptGenerator.ts)
Nouvelle directive injectée dans les moteurs Balanced et Intense:

```
FACIAL STRUCTURE LOCK: Maintain original jawline width and cheekbone structure.
Do NOT round the face. Do NOT baby-face. Keep original facial volume.
```

Injection: APRÈS les directives de style, AVANT IDENTITY_SAFETY.

#### 3. SEMANTIC ERASER v9.7 (aiClient.ts)
Logique conditionnelle intelligente pour distinguer les intentions:

| Type détecté | Action | Format |
|--------------|--------|--------|
| SPOT/STAIN | CLEAN | "CLEAN stain on [Item]. Keep the item." |
| ITEM/ACCESSORY | REMOVE + REVEAL | "REMOVE [Item]. REVEAL [Underlying layer]." |
| PERSON | REMOVE + FILL | "REMOVE person at [location]. Fill with background." |
| OBJECT/CLUTTER | REMOVE + EXTEND | "REMOVE [Object]. Extend [surrounding] seamlessly." |

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `universalMatrix.ts` | Strengths: 0.40/0.60/0.72 (FLUX-SAFE) |
| `promptGenerator.ts` | FACE_STRUCTURE_LOCK dans Balanced + Intense |
| `aiClient.ts` | SEMANTIC ERASER v9.7 (Intent Detection) |

---

## 🎬 v9.6.14 - UNLOCK CREATIVE ERASER (Generative Fill)

### Contexte
Le Magic Eraser était précédemment verrouillé en mode Faithful uniquement.
Cette version débloque le mode Créatif pour permettre le GENERATIVE FILL:
- Suppression d'objets complexes (vêtements, personnes, objets)
- Réinvention du fond avec hallucination créative
- Utilisation de l'intelligence créative pour remplir les vides

### Changements Principaux

#### 1. DÉVERROUILLAGE FRONTEND (Upload.tsx)
- Suppression du AUTO-LOCK qui forçait Faithful quand `removalPoints > 0`
- Retrait de la prop `isCreativeLocked` du DualModeSelector
- L'utilisateur peut maintenant librement choisir Faithful OU Creative avec des points de suppression

#### 2. NETTOYAGE DualModeSelector.tsx
- Retrait complet de la prop `isCreativeLocked`
- Suppression de l'icône Lock et du message d'avertissement rouge
- Tous les boutons Creative sont maintenant toujours actifs

#### 3. CREATIVE ERASER dans buildCreativeEngine (promptGenerator.ts)
Nouvelle directive CREATIVE ERASER injectée en PRIORITÉ HAUTE:

```typescript
// Interface mise à jour
interface CreativeEngineParams {
  // ... autres params
  removalPoints?: { x: number; y: number; id: string }[];
}

// Injection dans buildCreativeEngine
if (removalPoints && removalPoints.length > 0) {
  const CREATIVE_ERASER_BLOCK = `
  🎯 CREATIVE ERASER (HIGH PRIORITY):
  TASK: Remove objects at marked coordinates using GENERATIVE FILL.
  📍 REMOVAL TARGETS: [coordonnées formatées]
  🔧 INPAINTING STRATEGY: GENERATIVE FILL
  • Hallucinate missing details to fill the void REALISTICALLY
  • If clothing is removed, generate underlying texture/skin/fabric
  • Match lighting, perspective, and style of surrounding area
  `;
}
```

#### 4. CÂBLAGE Backend (enhance-image/index.ts)
- `removalPoints` est maintenant passé à `buildCreativeEngine`
- Correction du paramètre `framing` → `framingType`

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `src/pages/Upload.tsx` | Suppression AUTO-LOCK + isCreativeLocked prop |
| `src/components/DualModeSelector.tsx` | Retrait complet de isCreativeLocked |
| `supabase/functions/_shared/promptGenerator.ts` | CreativeEngineParams + CREATIVE ERASER |
| `supabase/functions/enhance-image/index.ts` | Passage de removalPoints + fix framingType |

### Cas d'Usage Débloqués
1. **Suppression de vêtements** (veste, manteau) → génère texture sous-jacente appropriée
2. **Suppression d'objets complexes** → réinvente le fond de manière créative
3. **Suppression de personnes** → hallucine l'environnement manquant

---

## 🎬 v9.6.13 - FLUX 2 MAX Engine + DualModeSelector UI

### Contexte
Migration du moteur de génération d'images standard vers FLUX 2 MAX (Black Forest Labs).
Nouvelle interface utilisateur avec DualModeSelector combinant mode et intensité.

### Changements Principaux

#### 1. NOUVEAU MOTEUR FLUX 2 MAX (Backend)
**Fichier:** `aiClient.ts` - Nouvelle fonction `callFlux2MaxGeneration`

```typescript
// Model: black-forest-labs/flux-2-max
// Endpoint: /v1/models/black-forest-labs/flux-2-max/predictions
const input = {
  prompt: cleanPrompt,
  input_images: [imageBase64],  // Array format for FLUX
  aspect_ratio: finalRatio,
  output_format: "jpg",
  output_quality: 90,
  safety_tolerance: 2,
  prompt_strength: finalStrength  // 0.45 to 0.85
};
```

#### 2. ROUTAGE MIS À JOUR (enhance-image/index.ts)
```typescript
if (bananaModel === 'banana-pro') {
  // Premium: Banana Pro (inchangé)
  await callNanoBananaProGeneration(...)
} else {
  // Standard: FLUX 2 MAX (nouveau!)
  await callFlux2MaxGeneration(...)
}
```

#### 3. NOUVEAU COMPOSANT UI: DualModeSelector
**Fichier:** `src/components/DualModeSelector.tsx`

Design sombre avec effet glow organique. Combine:
- **Studio Restore** (Faithful): Subtle, Medium, Intense
- **Magic Transform** (Creative): Subtle, Medium, Intense

```tsx
<DualModeSelector
  currentMode={renderMode}
  currentIntensity={enhancementMode}
  onModeSelect={(mode, intensity) => {
    setRenderMode(mode);
    setEnhancementMode(intensity);
  }}
  isCreativeLocked={removalPoints.length > 0}
/>
```

#### 4. BananaModelSelector MIS À JOUR
- **Bouton Standard**: "FLUX 2 MAX" 🌲🌲 (vert émeraude)
- **Bouton Pro**: "Banana Pro" 🍌🍌 (inchangé)

### Logs Attendus
```
[Variant 0] 🌲🌲 Calling FLUX 2 MAX...
[aiClient] 🌲🌲 Calling FLUX 2 MAX (attempt 1/4)
[aiClient] 🌲🌲 Mode: BALANCED, Prompt: 2345 chars, Optimizer: BYPASSED
[aiClient] 🌲🌲 ✅ FLUX 2 MAX generation complete
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `aiClient.ts` | +callFlux2MaxGeneration (L2095-2330) |
| `enhance-image/index.ts` | Import + routage FLUX 2 MAX |
| `DualModeSelector.tsx` | Nouveau composant UI |
| `BananaModelSelector.tsx` | 🌲🌲 FLUX 2 MAX + couleur verte |
| `Upload.tsx` | Import DualModeSelector |

---

## 🎬 v9.6.12 - FLUX UPGRADE: Group Identity Protection Restored

### Contexte
Préparation au passage au modèle FLUX. FLUX est suffisamment puissant pour restaurer la netteté des photos de groupe SANS avoir besoin de désactiver les locks d'identité.

### Changements Principaux

#### 1. RÉACTIVATION DES LOCKS POUR LES GROUPES
**Fichier:** `promptGenerator.ts` lignes 1843-1848

**Avant (v9.6.11 - Locks désactivés):**
```typescript
isGroupCategory ? '' : SCENE_GEOMETRY_LOCK,  // DISABLED for groups
BIOMETRIC_LOCK,                               // KEEP
isGroupCategory ? '' : CLOTHING_LOCK,        // DISABLED for groups
isGroupCategory ? '' : POSE_LOCK,            // DISABLED for groups
isGroupCategory ? '' : SCENE_LOCK,           // DISABLED for groups
```

**Après (v9.6.12 - Tous les locks actifs):**
```typescript
SCENE_GEOMETRY_LOCK,  // Active for all
BIOMETRIC_LOCK,       // Uses MULTI_SUBJECT version for groups
CLOTHING_LOCK,        // Active for all
POSE_LOCK,            // Active for all
SCENE_LOCK,           // Active for all
```

#### 2. NOUVEAU BIOMETRIC_LOCK MULTI-SUJET
**Fichier:** `promptGenerator.ts` lignes 1270-1277

```typescript
const MULTI_SUBJECT_BIOMETRIC_LOCK = `
MULTI-SUBJECT IDENTITY PROTECTION (${effectivePersonCount} people):
For EACH person in the photo: lock face structure, bone structure, and facial features.
Every individual must remain clearly recognizable as themselves.
Do not reshape any nose, jaw, cheekbones, or eye spacing on any subject.
Do not blend features between subjects. Each identity is distinct and protected.
Improve skin quality only. All ${effectivePersonCount} faces get equal identity protection.`.trim();
```

#### 3. GROUP_PRIORITY (f/16) MAINTENU
Le bloc de mise au point profonde reste actif pour garantir la netteté de tous les visages :
```
🔥🔥 GROUP RESTORATION PRIORITY (f/16 DEEP FOCUS):
• CRITICAL: IGNORE depth of field. ALL faces must be TACK SHARP.
• f/16 SIMULATION: Treat this as if shot with a small aperture - everything in focus.
```

### Ordre Final du Prompt pour Groupes (v9.6.12)
```
1. GROUP_PRIORITY (f/16 Deep Focus) → L'Ordre Optique
2. PRO TOOLS (Magic Eraser / Outpainting)
3. GEMINI (Context + Recipe)
4. PHYSICS (Lighting, Exposure)
5. BLEND (Zone System)
6. LOCKS (TOUS actifs):
   - SCENE_GEOMETRY_LOCK
   - MULTI_SUBJECT_BIOMETRIC_LOCK
   - CLOTHING_LOCK
   - POSE_LOCK
   - SCENE_LOCK
   - SKIN_PROTECTION
```

### Objectif
Des groupes **nets** (grâce à FLUX + f/16) ET **fidèles** (grâce aux locks réactivés).

### Logs Attendus
```
[FaithfulEngine] 🛡️ Building FAITHFUL v9.6.12 for Variant X (intensity) | 🔥 GROUP_LOGIC: true | 👥 N person(s)
[FaithfulEngine] 👥 MULTI_SUBJECT_BIOMETRIC_LOCK v9.6.12: ACTIVATED for N people
[FaithfulEngine] ✅ FAITHFUL v9.6.12 complete: ... | GROUP_PRIORITY(N) | ALL_LOCKS_ACTIVE
```

---

## 🎬 v9.6.7 - GROUP DEBLUR FIX v2 (Toxic Instruction Removed)

### Problème Résolu
Le prompt contenait : `"preserve natural masculine appearance exactly as-is"`
L'IA interprétait ça comme : **"Ne touche pas aux visages masculins = garde-les FLOUS"**

### Solution
**Fichier:** `analyze-image/index.ts` ligne 982

**Avant (TOXIQUE):**
```javascript
coherentPrompt += ' CRITICAL MIXED GROUP RULE: Apply makeup ONLY to female subjects. Male subjects: NO makeup, NO manicure, preserve natural masculine appearance exactly as-is.';
```

**Après (CORRIGÉ):**
```javascript
coherentPrompt += ' CRITICAL MIXED GROUP RULE: Apply makeup ONLY to female subjects. Male subjects: NO makeup, NO manicure. IMPORTANT: SHARPEN and DEBLUR ALL faces equally (male AND female). LOCK masculine identity but IMPROVE image quality on everyone.';
```

### Impact
- Maquillage : toujours réservé aux femmes ✅
- Défloutage : s'applique maintenant à TOUS les visages (hommes ET femmes) ✅
- Identité : préservée (LOCK) mais qualité améliorée (IMPROVE) ✅

---

## 🎬 v9.6.6 - GROUP DEBLUR FIX (3 Critical Fixes)

### Problèmes Résolus
1. **Visages flous dans les groupes** - L'IA n'avait pas assez de force pour reconstruire les visages lointains
2. **Sanitizer cassé** - "FORBIDDEN:" et "AVOID:" étaient strippés → les interdictions devenaient des instructions positives
3. **Philosophie inadaptée** - "Enhance what EXISTS" préservait le flou au lieu de le corriger

### Solutions Implémentées

#### FIX 1: GROUP STRENGTH BOOST (enhance-image/index.ts)
```typescript
const GROUP_MIN_STRENGTH = 0.62;
if (isGroupCategory && renderMode === 'faithful' && finalStrength < GROUP_MIN_STRENGTH) {
  finalStrength = GROUP_MIN_STRENGTH;
}
```
**Raison:** En dessous de 0.62, le défloutage des visages lointains est mathématiquement impossible.

#### FIX 2: SANITIZER BUG (promptGenerator.ts)
```typescript
// v9.6.6 FIX: AVOID: and FORBIDDEN: REMOVED from stripping!
// /\bAVOID\s*:/gi,     ❌ REMOVED - Stripping this inverts negative instructions
// /\bFORBIDDEN\s*:/gi, ❌ REMOVED - Stripping this inverts negative instructions
```
**Bug:** "⛔ FORBIDDEN: Add objects" → "⛔ Add objects" = instruction POSITIVE !

#### FIX 3: GROUP RESTORATION PROTOCOL (promptGenerator.ts)
```
🚨 RESTORATION PROTOCOL (CRITICAL FOR GROUPS):
The input has motion blur/defocus on background faces. Do NOT preserve the blur.
RECONSTRUCT lost facial features. INFER details from context.
Sharpening is PRIORITY 1. ALL faces must be EQUALLY sharp.
```
**Avant:** "Enhance what EXISTS" → préservait le flou
**Après:** "HIGH-FIDELITY RESTORATION" → reconstruit agressivement

### Logs Attendus
```
[Variant 0] 👥 GROUP STRENGTH BOOST v9.6.6: Couple/Group Faithful → strength 0.50 → 0.62
[FaithfulEngine] 👥 v9.6.6 GROUP RESTORATION PROTOCOL: Aggressive face reconstruction enabled
```

---

## 🎬 v9.6.5 - FAITHFUL MODE: Group Composition for Couple

### Changement
Le framing "Group Composition" / "Composition de groupe" est maintenant autorisé en mode Faithful pour la catégorie Couple/Group.

### Fichier modifié
`src/components/FaithfulModePopup.tsx`:
- `FAITHFUL_ALLOWED_FOCUS.couple`: `[0]` → `[0, 3]` (Full Image + Group Composition)
- Ajout `GROUP_COMPOSITION_EQUIVALENTS` (6 langues)
- `isFocusValidForFaithful()`: Validation pour couple + Group Composition

### Options Faithful pour Couple (après v9.6.5)
| Index | Focus | Autorisé |
|-------|-------|----------|
| 0 | Full Image | ✅ |
| 1 | Faces Only | ❌ |
| 2 | Upper Body | ❌ |
| 3 | Group Composition | ✅ |
| - | Background | ✅ (toujours) |

---

## 🎬 v9.6.4 - DEBLUR FIX (prompt_strength applied)

### Problème Résolu
Le BLUR BOOST calculait `finalStrength` mais ne l'envoyait JAMAIS à Replicate.
L'input API n'avait pas de `prompt_strength` → images floues restaient floues.

### Solution: Injection prompt_strength

```typescript
// aiClient.ts - callNanoBananaImageGeneration & callNanoBananaProGeneration
const defaultStrength = explicitMode === 'subtle' ? 0.45 : explicitMode === 'intense' ? 0.55 : 0.50;
const finalStrength = options?.strength ?? defaultStrength;

const input: any = {
  prompt: cleanPrompt,
  aspect_ratio: finalRatio,
  output_format: "png",
  prompt_strength: finalStrength  // 🔬 v9.6.4: BLUR BOOST strength applied
};
```

### Logs Attendus
```
[Variant 0] 🔬 BLUR BOOST ACTIVATED: sharpness="soft" → strength 0.50 → 0.62
[aiClient] 🔬 Strength: provided=0.62, default=0.50, final=0.62
```

---

## 🎬 v9.6.3 - ASPECT RATIO FIX (OUTPAINTING REPAIR)

### Problème Résolu
L'utilisateur choisissait un format (ex: "Carré 1:1") mais recevait le format original (Portrait).
La fonction `detectAspectRatio()` écrasait systématiquement le choix utilisateur.

### Solution: Priorité User > Auto-detection

```typescript
// aiClient.ts - callNanoBananaImageGeneration & callNanoBananaProGeneration
const finalRatio = options?.aspectRatio && options.aspectRatio !== 'original'
  ? options.aspectRatio   // User choice PRIORITY
  : detectAspectRatio()   // Auto fallback only if 'original'
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts` | +Import detectAspectRatio, +logs, +passage originalAspectRatio |
| `aiClient.ts` | +Options interface (aspectRatio, strength), +logique priorité |

### Logs Attendus
```
[enhance-image] 📐 User requested Ratio: 1:1
[enhance-image] 📐 Original detected Ratio: 9:16
[aiClient] 📐 Aspect Ratio: user=1:1, detected=9:16, final=1:1
[FaithfulEngine] 🔲 ASPECT RATIO EXTENSION v9.6: 9:16 → 1:1
```

---

## 🎬 v9.6.2 - BLUR BOOST + SMART_RESTORATION_LOCK Uniformization

### Nouveautés v9.6

**v9.6.2 - BLUR BOOST IMPLÉMENTÉ:**
- Détection automatique: sharpness = "soft" | "motion_blur" | "out_of_focus"
- Boost: +0.12 à la strength de base, cap 0.70
- Synergie avec SMART_RESTORATION_LOCK: prompt + latitude

**v9.6.1 - UNIFORMIZATION:**
- SMART_RESTORATION_LOCK: Maintenant pour TOUS les sujets (pas seulement animaux)
- V3 buildEditorialBlend: Exception Magic Eraser intégrée
- V4 buildCorrectorBlend: Clarification DEBLUR ≠ RELIGHTING

---

## 🎬 v9.2.4 - FINITION DE PRÉCISION (Bugs Textuels & Gemini)

### Problèmes Résolus

**PROBLÈME 1: Bug "Deep shadowsII"**
L'optimiseur remplaçait "Zone I" dans "Zone II", créant "deep shadowsI".

**PROBLÈME 2: Gemini "Private Jet"**
En Faithful, Gemini proposait de transformer l'intérieur en "Private Jet".

**PROBLÈME 3: Versions dans templates**
"(v8.0.21)", "(v9.1.4)" apparaissaient dans les prompts générés.

### Solution: 3 FIXES

#### FIX 1: Regex Word Boundaries (aiClient.ts)
```typescript
// Sort by length (longest first) + word boundaries
const sortedEntries = Object.entries(technicalToVisual)
  .sort((a, b) => b[0].length - a[0].length);
const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
```

#### FIX 2: Tueur de Transformations Gemini (enhance-image/index.ts)
```typescript
.replace(/\b(interior|setting|environment)\s+(to|into)\s+[^,.;!?]+/gi, "")
.replace(/private\s+jet|yacht|mansion|penthouse|luxury\s+villa/gi, "")
```

#### FIX 3: Suppression Versions (promptGenerator.ts)
- `(SACRED - v8.0.21)` → `(IMMUTABLE)`
- `(ANTI-FILTER v9.1.3)` → `(ANTI-FILTER)`
- ~30 suppressions de numéros de version

---

## 🎬 v9.2.3 - CRITICAL FIX (Variables Fantômes + V4 Markers)

### Problèmes Résolus

**PROBLÈME 1: Bug "Background" dans BIOMETRIC_LOCK**
BIOMETRIC_LOCK affichait `(background - )` au lieu du titre prévu.
Le mot "SACRED" était filtré par Replicate (content filter externe).

**PROBLÈME 2: Parenthèses vides "(ULTIMATE SECURITY - )"**
Les numéros de version étaient strippés par le sanitizer, laissant des parenthèses vides.

**PROBLÈME 3: Contradiction V1 "NO COLOR GRADING"**
V1 disait "NO COLOR GRADING" puis la directive thermique mentionnait "Teal/Amber split".

**PROBLÈME 4: Optimiseur ignorait V1/V2/V3**
Les V4 PURIST markers incluaient 'PHYSICS:' qui matchait aussi V1!

### Solution: 3 FIXES CRITIQUES

#### FIX 1: Titres HARDCODÉS (promptGenerator.ts)
```
AVANT: BIOMETRIC_LOCK (SACRED - ${version})
APRÈS: BIOMETRIC_LOCK (IMMUTABLE)

AVANT: SCENE_GEOMETRY_LOCK (ULTIMATE SECURITY - ${version})
APRÈS: SCENE_GEOMETRY_LOCK (ABSOLUTE)
```

**Mots bannis** (filtrés par Replicate):
- "SACRED" → remplacé par "IMMUTABLE" ou "LOCKED"
- Numéros de version (v8.0, v9.1.5, etc.)

#### FIX 2: Harmonisation V1 (promptGenerator.ts)
```
AVANT: "NO COLOR GRADING. This is LUMINOSITY ONLY."
APRÈS: "LUMINOSITY GRADING: No global filter overlay.
        Color adjustments apply strictly to specific zones."
```

#### FIX 3: V4 Markers Corrigés (aiClient.ts)
```typescript
// SUPPRIMÉS (trop larges - matchaient V1/V2/V3):
// 'PHYSICS:', 'White Balance', 'Frequency Separation', 'Neutral Grey'

// CONSERVÉS (spécifiques V4):
'D65', 'V4 THE PURIST', 'V4 CORRECTOR', 'V4 RESTORER',
'TECHNICAL REFERENCE', 'CALIBRATED NEUTRAL', 'Color Checker'
```

---

## 🎬 v9.2.2 - NANO BANANA OPTIMIZER (Mission 1000$)

### Problèmes Résolus

**PROBLÈME 1: CONFLIT THERMAL**
Cyberpunk recevait NEUTRAL au lieu de DEEP_COOL.

**PROBLÈME 2: Prompts trop longs**
~900 mots → cible ~200 mots.

**PROBLÈME 3: Jargon technique**
"Zone I", "High-Pass filter" incompréhensibles pour Nano Banana.

**PROBLÈME 4: Trop de LOCKS**
8 types différents → consolidés en 3 MEGA-LOCKS.

### Solution: THERMAL INTELLIGENCE + OPTIMIZER

#### DERIVATIVE OVERRIDE (promptGenerator.ts)
```typescript
getThermalProfile(lightingConditions, derivative)

// COLD derivatives → Force DEEP_COOL:
cyberpunk, neon, night, blue hour, blade runner, matrix

// WARM derivatives → Force DEEP_WARM:
golden hour, sunset, sunrise, vintage, autumn, amber
```

#### NANO BANANA OPTIMIZER (aiClient.ts)
```typescript
optimizeForNanoBanana(prompt: string): string

// Traduction Zone System → Langage visuel:
"Zone I" → "deep shadows"
"Zone V" → "neutral gray"
"High-Pass filter" → "edge sharpening"
"Frequency Separation" → "skin texture preservation"

// Consolidation LOCKS:
8 locks → IDENTITY LOCK, SCENE LOCK, COLOR LOCK
```

---

## 🎬 v9.1.4 - SANITIZATION + COLOR SCIENCE (White Point Protection)

### Problèmes Résolus

**PROBLÈME 1: Gemini injectait des verbes créatifs en Faithful mode**
"Transform", "Add", "Create" excitaient l'IA et brisaient la promesse de préservation.

**PROBLÈME 2: Effet "filtre Instagram" - lumières blanches deviennent jaunes/vertes**
Les HIGHLIGHTS n'étaient pas protégées. Manque de "White Point Protection".

**PROBLÈME 3: CLOTHING_LOCK faible - "preserve" en minuscule ignoré**
L'IA interprétait "preserve" comme une suggestion, pas un ordre.

### Solution: 4 CHANTIERS CHIRURGICAUX

#### CHANTIER 1: Variables statiques (déjà clean)
Les constantes BIOMETRIC_LOCK sont statiques - pas d'injection `${framingType}`.

#### CHANTIER 2: Filtre Gemini Hardened (enhance-image/index.ts L371-413)
```typescript
// 1. TUEUR DE VERBES
.replace(/\b(Transform|Change|Alter|Modify|Replace|Improve|Upgrade|Modernize|Add|Create|Insert)\b/gi, "Analyze")

// 2. TUEUR DE PHRASES TOXIQUES
.replace(/Dramatic changes are AUTHORIZED/gi, "Identity is LOCKED")
.replace(/You may .* to .*/gi, "")

// 3. TUEUR D'OBJETS
.replace(/\b(suit|tuxedo|gown|dress|outfit|pose|stance|pocket square|watch|jewelry)\b/gi, "")
```

#### CHANTIER 3: Color Science Anti-Filtre (promptGenerator.ts)

**V1 (SCULPTOR)**: White Point Protection
```
⚡ WHITE POINT PROTECTION (v9.1.4):
• SPECULAR highlights MUST remain PURE WHITE - no color cast
• Light sources (catchlights, lamps, sun reflections) = untinted

🌫️ ATMOSPHERIC PERSPECTIVE:
• Color grade intensity INCREASES with depth (background stronger)
• Foreground subject remains CLOSER TO NEUTRAL
```

**V2 (COLORIST)**: Specular Lock
```
→ SPECULAR LOCK (Zone V 80-100%): Pure White (255,255,255). No color cast on light sources.
```

**V3 (OPTICIAN)**: Chromatic Purity
```
🌈 CHROMATIC PURITY (v9.1.4):
• Boost Vibrance in MIDTONES/SHADOWS only (Zones I-III)
• HIGHLIGHTS MUST REMAIN NEUTRAL (Zone IV-V)
• No color fringing or saturation artifacts in bright areas
```

#### CHANTIER 4: CLOTHING_LOCK Emphatic (promptGenerator.ts L1379)
```
• STRICTLY PRESERVE original clothing HUE and LUMINANCE values.
```
Majuscules = ordre, minuscules = suggestion.

---

## 🎬 v9.1.1 - DERIVATIVE-AWARE FAITHFUL + INVERTED PYRAMID

### Problèmes Résolus

**PROBLÈME 1: Le paramètre `derivative` était ignoré**
Les 4 variantes Faithful recevaient le dérivé (LinkedIn, Dating, etc.) mais ne l'utilisaient pas. Résultat = TOUTES les variantes identiques quelle que soit la cible.

**PROBLÈME 2: Structure "Security-First" paralysait l'IA**
Les LOCKS étaient en début de prompt. L'IA lisait "NE TOUCHE PAS À..." avant de lire "APPLIQUE cette technique". Résultat = IA paralysée, directives ignorées.

### Solution: CHANTIER 1 - Intelligence Dérivée (getDerivativeZonePriority)

Nouvelle fonction centrale qui retourne des modificateurs spécifiques par dérivé:

```typescript
// promptGenerator.ts (L4411-4651)
export function getDerivativeZonePriority(derivative: string): DerivativeZonePriority {
  // 12 DÉRIVÉS SUPPORTÉS:
  // LinkedIn, Dating, Vacation, Wedding, Fitness, Social,
  // Cyberpunk, Editorial, Family, Supercars, Party, Default
}

interface DerivativeZonePriority {
  microContrastMod: number;   // -30 to +30 (LinkedIn: +20, Dating: -10)
  skinFinish: 'matte' | 'natural' | 'radiant' | 'glowy';
  warmthShift: number;        // Kelvin offset (Dating: +400K, LinkedIn: -200K)
  vibranceMod: number;        // Vacation: +20, LinkedIn: -5
  lightingStyle: string;      // "Studio Butterfly" vs "Golden Hour"
  // ... plus d'autres modificateurs
}
```

### Exemple: LinkedIn vs Dating

| Paramètre | LinkedIn (Pro) | Dating (Romantic) |
|-----------|----------------|-------------------|
| **microContrastMod** | +20% | -10% |
| **skinFinish** | matte | radiant |
| **warmthShift** | -200K (cool) | +400K (warm) |
| **lightingStyle** | Studio Butterfly/Rembrandt | Golden Hour/Candlelight |
| **vibranceMod** | -5% | +10% |
| **glowFactor** | 0.2 | 0.8 |

### Solution: CHANTIER 2 - Pyramide Inversée (buildFaithfulPrompt)

**ANCIEN ORDRE (problématique):**
```
1. GEMINI_RECIPE
2. CONTEXT
3. BIOMETRIC_LOCK ← SÉCURITÉ D'ABORD = IA PARALYSÉE
4. CLOTHING_LOCK
5. ...locks...
9. LIGHTING_DIRECTIVE ← TROP TARD
10. ZONE_SYSTEM ← TROP TARD
```

**NOUVEL ORDRE (v9.1.1):**
```
1. CONTEXT           ← L'IA comprend d'abord
2. GEMINI_RECIPE
3. ZONE_SYSTEM       ← PHILOSOPHIE & TECHNIQUE (derivative-aware)
4. LIGHTING_DIRECTIVE ← PHYSIQUE OPTIQUE
5. AVOID_SECTION     ← CE QU'IL FAUT ÉVITER
6. BIOMETRIC_LOCK    ← SÉCURITÉ À LA FIN
7. ...tous les locks...
```

**POURQUOI:** L'IA exécute les techniques AVANT de lire les restrictions.

---

## 🎬 v9.1.0 - DIGITAL DARKROOM (Faithful Mode Engine Overhaul)

### Problème Résolu
**Mode Faithful = "Filtre Instagram"**: Les 4 variantes appliquaient des teintes globales (Golden Hour, Teal/Cool) au lieu d'opérations mathématiques par zones. Résultat = aspect "filtre" au lieu de "retouche pro".

### Solution: DIGITAL DARKROOM - Opérations Mathématiques par Zones

Le paradigme passe de **"Color Grading Global"** à **"Zone-Based Mathematical Operations"** :

```typescript
// promptGenerator.ts (L4348-4355)
export const DIGITAL_DARKROOM_NEGATIVES = [
  'global color tint', 'instagram filter', 'vsco preset', 'sepia', 'washed out',
  'flat lighting', 'plastic skin', 'airbrushed', 'glowing skin', 'soft focus', 'dreamy haze',
  'HDR look', 'over-saturated', 'cartoon', 'painted look', 'digital noise pattern'
] as const;
```

### LES 4 NOUVEAUX MOTEURS FAITHFUL (v9.1.0)

| Variante | Ancien Nom | Nouveau Nom | Technique |
|----------|------------|-------------|-----------|
| **V1** | Golden Presence | **LE SCULPTEUR** | Dodge & Burn + Luminosity Masking |
| **V2** | Editorial Depth | **LE COLORISTE** | Split Toning Cinématique (Teal/Amber) |
| **V3** | Optical Clarity | **L'OPTICIEN** | Micro-Contrast + Dehaze |
| **V4** | Technical Reference | **LE RESTAURATEUR** | Frequency Separation Cleaning |

### V1: LE SCULPTEUR (buildPuristBlend)
```
Technique: Global Dodge & Burn + Luminosity Masking
Philosophy: 3D Facial Sculpting via Luminosity Masks (NO color, pure volume)

LUMINOSITY MASKING (5 zones):
• Zone I (0-20%): Deep shadows - DEEPEN
• Zone II (20-40%): Shadow midtones - subtle lift
• Zone III (40-60%): True midtones - LIFT +0.3 EV
• Zone IV (60-80%): Highlight midtones - preserve
• Zone V (80-100%): Pure highlights - protect

⚠️ CRITICAL: NO COLOR GRADING. Pure light/dark operations.
```

### V2: LE COLORISTE (buildSculptorBlend)
```
Technique: Cinematic Split Toning (Teal/Amber complementary)
Philosophy: Hollywood Color Science with Protected Skin Tones

COLOR CHANNEL SEPARATION:
• SHADOWS: Teal/Cyan shift (-10 tint) → Zone I-II
• HIGHLIGHTS: Warm Amber shift (+10 tint) → Zone IV-V
• MIDTONES: PROTECTED - NEUTRAL (skin lives here) → Zone III

⚠️ CRITICAL: SKIN TONES MUST REMAIN NEUTRAL/NATURAL
```

### V3: L'OPTICIEN (buildEditorialBlend)
```
Technique: Micro-Contrast + Dehaze (Optical Lens Simulation)
Philosophy: f/5.6 Optical Clarity - Zero Haze, True-to-Life Colors

OPERATIONS:
• Dehaze: +20% (remove atmospheric haze)
• Micro-contrast: +15% (texture boost)
• Vibrance: +20% (saturate weak colors)
• Sharpness: Optical lens quality +30%

⚠️ CRITICAL: NO HDR EFFECT. Natural dynamic range only.
```

### V4: LE RESTAURATEUR (buildCorrectorBlend)
```
Technique: Frequency Separation Cleaning (Texture/Color Split)
Philosophy: Perfect Skin via Layer Separation - Grain Preserved, Tones Unified

LAYER SEPARATION:
• HIGH-FREQUENCY: Grain, pores, texture → KEEP 100%
• LOW-FREQUENCY: Color transitions → SMOOTH 50%

+ Dynamic Gemini Diagnosis Corrections (PRESERVED):
  - Underexposed → Shadows lift
  - Overexposed → Highlights recover
  - Soft/Blur → Deconvolution sharpness
  - High Noise → Luminance denoise

⚠️ CRITICAL: This is RESTORATION, not creative grading.
```

### Modulation par Intensité (PRESERVED)

Toutes les valeurs sont modulées par intensité:
```
strength = { subtle: 0.5, balanced: 1.0, intense: 1.5 }

Example V1 (EV Lift):
• subtle:   +0.15 EV
• balanced: +0.30 EV
• intense:  +0.45 EV
```

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts:4348-4355` | DIGITAL_DARKROOM_NEGATIVES créée |
| `promptGenerator.ts:4362-4367` | SIGNATURE_BLEND_TITLES mis à jour |
| `promptGenerator.ts:4417-4492` | V1 buildPuristBlend → THE SCULPTOR |
| `promptGenerator.ts:4494-4576` | V2 buildSculptorBlend → THE COLORIST |
| `promptGenerator.ts:4578-4666` | V3 buildEditorialBlend → THE OPTICIAN |
| `promptGenerator.ts:4668-4791` | V4 buildCorrectorBlend → THE RESTORER |

---

## 🐾 v9.0.13b - ANIMAL BIOMETRIC LOCK + SMART RESTORATION (Faithful Identity Protection)

### Problème Résolu
**Perte d'identité animale en Faithful mode**: Les photos floues d'animaux généraient un animal totalement différent (race, pose, couleur) car le BIOMETRIC_LOCK était humain-spécifique (os du visage).

### Solution: BIOMETRIC LOCK ADAPTÉ PAR ESPÈCE

```typescript
// buildFaithfulPrompt (L1341-1372)
const isAnimalCategoryBio = catLower.includes('pet') || catLower.includes('animal');

// 🐾 ANIMAL BIOMETRIC LOCK
const ANIMAL_BIOMETRIC_LOCK = `
🐾 ANIMAL_BIOMETRIC_LOCK (SACRED - v9.0.13):
• STRICT MORPHOLOGY LOCK: Preserve EXACT snout length, ear shape/position, eye placement.
• BREED IDENTITY: Do NOT change breed. A tabby stays a tabby. A golden retriever stays golden.
• FUR PATTERN LOCK: Markings are ID. Stripes, spots, patches = PIXEL-PERFECT.
• EYE COLOR: Lock original iris color. No brightening, no color shift.
• POSE FREEZE: Keep original body position, head tilt, limbs EXACTLY.
• FORBIDDEN: Breed mixing, pattern alteration, snout reshaping.
• If unclear features (blur), PRESERVE AMBIGUITY. Do NOT invent details.
`;

// Sélection dynamique
const BIOMETRIC_LOCK = isAnimalCategoryBio ? ANIMAL_BIOMETRIC_LOCK : HUMAN_BIOMETRIC_LOCK;
```

### SMART_RESTORATION_LOCK (Restauration Intelligente - v9.6 ALL SUBJECTS)

```typescript
// buildFaithfulPrompt (L1418-1428) - v9.6: NOW UNCONDITIONAL
const SMART_RESTORATION_LOCK = `
🔬 SMART_RESTORATION_LOCK (v9.6 - HIGH-FIDELITY DEBLUR):
• DEBLUR STRATEGY: High-Fidelity Restoration. Sharpen AGGRESSIVELY.
• Remove blur, Remove noise, Restore details - these are AUTHORIZED technical operations.
• CONSTRAINT: Every reconstructed feature must ALIGN PERFECTLY with original blurred pixels.
• Do NOT move features. Do NOT change gaze direction.
• REVEAL the true underlying subject - do NOT generate a new one.
• GOAL: Sharp version of THIS subject, not a sharp version of A SIMILAR subject.
• TECHNICAL OPERATIONS ALLOWED: Remove blur, Remove noise, Remove chromatic aberration, Restore iris details.
`;
// sections[] at L1733: SMART_RESTORATION_LOCK injected for ALL variants (V1-V4)
```

**⚠️ v9.6.1 UPDATE:** SMART_RESTORATION_LOCK est maintenant INCONDITIONNEL - appliqué à TOUTES les catégories (humains, animaux, objets), pas seulement les animaux.

**🔧 v9.6.1 - Uniformization des variantes:**
- V3 (buildEditorialBlend): Exception Magic Eraser - permet "SURGICAL REMOVAL" si removalPoints actif
- V4 (buildCorrectorBlend): Clarification "DEBLUR ≠ RELIGHTING" - texture restoration autorisée malgré NO RELIGHTING

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts` | +ANIMAL_BIOMETRIC_LOCK (L1344-1354) avec EXPRESSION LOCK |
| `promptGenerator.ts` | +HUMAN_BIOMETRIC_LOCK (L1356-1363) |
| `promptGenerator.ts` | SMART_RESTORATION_LOCK (L1418-1428) - v9.6 ALL SUBJECTS |
| `promptGenerator.ts` | getSignatureBlend accepte removalPoints (L5080) |
| `promptGenerator.ts` | buildEditorialBlend Magic Eraser exception (L5515-5524) |
| `promptGenerator.ts` | buildCorrectorBlend DEBLUR clarification (L5815-5818) |
| `promptGenerator.ts` | sections[] L1733 - SMART_RESTORATION_LOCK pour TOUS |

### Logs Attendus
```
[FaithfulEngine] 🐾 ANIMAL_BIOMETRIC_LOCK v9.0.13b: ACTIVATED for Pets
[FaithfulEngine] 🔬 SMART_RESTORATION_LOCK v9.6: ACTIVATED for ${category}
[V3 OPTICIAN] 🎯 MAGIC ERASER ACTIVE: X removal point(s) - Surgical inpainting ALLOWED
```

---

## 🎯 v9.0.12b - POSE CATEGORY RESTRICTION (Human/Animal Only)

### Problème Résolu
**POSE sur objets inanimés**: Les directives POSE (POSE_LOCK, DYNAMIC POSE) étaient injectées même pour les catégories non-vivantes (objets, produits, nourriture), causant de la confusion pour le modèle AI.

### Solution: RESTRICTION PAR CATÉGORIE

```typescript
// buildFaithfulPrompt - Détection de catégorie "posable" (L1364-1367)
const isPosableCategory =
  ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
    .some(h => catLower.includes(h)) ||
  catLower.includes('pet') || catLower.includes('animal');

// POSE_LOCK s'active SEULEMENT si isPosableCategory = true
let POSE_LOCK = '';
if (isPosableCategory) {
  POSE_LOCK = `...directive POSE_LOCK...`;
}
```

| Catégorie | POSE Directive |
|-----------|----------------|
| selfie, portrait, couple, group, fashion | ✅ POSE_LOCK / DYNAMIC POSE |
| pet, animal | ✅ POSE_LOCK / POSE_FLEX |
| food, product, object, real estate | ❌ AUCUNE |

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts` | POSE_LOCK conditionnel sur isPosableCategory (L1364-1382) |
| `PROMPT_UNIVERSAL_INSTRUCTIONS.md` | +Section CATÉGORIES APPLICABLES dans RÈGLE 6 |

---

## 🚶 v9.0.12 - POSE SEPARATION FIX (Faithful Static / Creative Dynamic)

### Problème Résolu
**Confusion POSE Faithful/Creative**: La logique de POSE n'était pas clairement séparée entre les deux modes, causant des comportements incohérents.

### Solution: SÉPARATION STRICTE

**MODE FAITHFUL = 100% STATIQUE (toutes intensités)**
```typescript
// buildFaithfulPrompt - Nouvelle section POSE_LOCK (L1310-1319)
🚶 POSE_LOCK (ABSOLUTE - v9.0.12 - FAITHFUL MODE):
• STRICTLY PRESERVE original body position, head angle, and gesture.
• NO movement authorized - subject stance is SACRED.
• NO posture correction, NO angle adjustment, NO repositioning.
• Limbs, torso, head orientation: FROZEN as photographed.
• This applies to ALL intensities (Subtle, Balanced, Intense) in Faithful mode.
```

**MODE CREATIVE = DYNAMIQUE CONDITIONNEL**

| Intensité | Comportement | Exception |
|-----------|--------------|-----------|
| SUBTLE | POSE_LOCK ✅ | Aucune |
| BALANCED | DYNAMIC POSE ✅ | POSE_LOCK si framing=face-only/closeup |
| INTENSE | DYNAMIC POSE ✅ | POSE_LOCK si framing=face-only/closeup |

```typescript
// buildCreativeMotorBalanced & buildCreativeMotorIntense (L917-943, L1085-1111)
const isCloseUpFraming = framingLower.includes('face') ||
                         framingLower.includes('close') ||
                         framingLower.includes('head');

if (isCloseUpFraming) {
  poseDirective = "POSE LOCK: Preserve head angle for close-up";
} else {
  poseDirective = "DYNAMIC POSE: Improve stance and angle";
}
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts` | +POSE_LOCK dans buildFaithfulPrompt (L1310-1319) |
| `promptGenerator.ts` | +poseDirective dynamique dans BALANCED (L917-954) |
| `promptGenerator.ts` | +poseDirective dynamique dans INTENSE (L1085-1122) |
| `PROMPT_UNIVERSAL_INSTRUCTIONS.md` | +RÈGLE 6: Logique POSE (L1452-1527) |

---

## 🔓 v9.0.11 - POSE_FLEX & SANITIZER UPGRADE

### Correctifs Appliqués

**1. LOGIQUE DE POSE DYNAMIQUE (promptGenerator.ts)**
- **SUBTLE**: POSE_LOCK conservé (verrouillé) ✅
- **BALANCED/INTENSE**: POSE_FLEX (déverrouillé) - liberté créative tout en préservant l'anatomie

```typescript
// BALANCED Animal (ligne 961-965):
🔐 POSE_FLEX (v9.0.11 - BALANCED CREATIVE FREEDOM):
• PRESERVE breed identity and anatomical correctness
• ALLOW subtle pose adjustments for better composition
• KEEP authentic animal expression and natural movement
• NO extreme distortions - maintain realistic animal proportions

// INTENSE Animal (ligne 1107-1112):
🔐 POSE_FLEX (v9.0.11 - INTENSE CREATIVE FREEDOM):
• PRESERVE breed identity and core anatomical features
• ALLOW dynamic pose adjustments for artistic expression
• CREATIVE liberty on positioning while respecting species anatomy
• NO anatomical impossibilities - keep realistic animal physics
```

**2. RENFORCEMENT TRANSMISSIVE ZONE (creativeZoneSystem.ts:3252)**
```
For ANIMALS: Opaque fur density. Sharp edge definition. No light bleed. No rim glow.
```

**3. NETTOYAGE SANITIZER (promptGenerator.ts:4111-4139)**
Nouveau STEP 7.5 ajouté avec patterns pour:
- Orphan articles: `"Add a to the cat"` → `"Add to the cat"`
- Multiple commas: `", , , ,"` → `","`
- Duplicate "the the" → "the"
- Orphan prepositions: `"Add to ."` → `"Add."`
- Double periods: `".."` → `"."`
- Orphan colons: `": ."` → `"."`

**4. BAGRED NUCLEAR EXTERMINATION (3 points de filtrage)**

Le typo "bagRED" provient d'une source inconnue (possiblement hallucination Gemini).
**Solution : Filtrage en 3 couches pour garantir l'extermination.**

```typescript
// Regex appliqué dans 3 fichiers:
.replace(/\bbagRED\b/gi, 'background')
.replace(/\bbag\s*RED\b/gi, 'background')
.replace(/\bbackgr[oe]und\s*RED\b/gi, 'background')
```

| Point de filtrage | Fichier | Ligne |
|-------------------|---------|-------|
| 1. Gemini Response | `types/gemini.ts` | 134-138 |
| 2. Recipe Processing | `enhance-image/index.ts` | 329-333 |
| 3. Final Sanitizer | `promptGenerator.ts` | 3567-3575 |

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts` | POSE_FLEX + STEP 7.5 sanitizer + STEP 2.7b bagRED |
| `creativeZoneSystem.ts` | TRANSMISSIVE zone renforcée pour animaux |
| `types/gemini.ts` | Filtre bagRED sur coherentPrompt Gemini |
| `enhance-image/index.ts` | Filtre bagRED sur recipeCoherentPrompt |

---

## 🔆 v9.0.10 - ANTI-HALO FIX (Élimination Halos Lumineux Animaux)

### Problème Résolu
**Halo Lumineux (Glowing Edge)**: Les animaux étaient rendus avec un contour lumineux non naturel ("radioactive fur") à cause des termes "rim lighting", "backlighting", "halo" et "glow" dans les prompts.

### Solution: ANTI_HALO_REGEX + Nettoyage Vocabulaire

**1. Filtre Gemini (enhance-image/index.ts:315-317)**
```typescript
// v9.0.10: ANTI-HALO FILTER - Rim lighting causes unnatural glowing edges on fur
const ANTI_HALO_REGEX = /\b(rim lighting|rim light|backlighting|backlit|halo|glow|glowing|dramatic lighting|edge lighting|edge light|contour lighting|contour light)\b/gi;
```
Appliqué UNIQUEMENT si `isAnimalCategory = true` (humains préservés).

**2. Vocabulaire Physique Animal (creativeZoneSystem.ts + promptGenerator.ts)**
- REMPLACÉ: "Hair transmissive rim lighting for edge definition"
- PAR: "Soft edge definition. Natural fur boundary. NO rim glow. NO halo."

- REMPLACÉ: "Background light spills onto fur edges (rim lighting)"
- PAR: "Soft fur-to-background transition. NO glowing edges. NO halo effect."

**3. DERIVATIVE_COMPONENTS PETS (creativeZoneSystem.ts:1860, 1976)**
- REMPLACÉ: "sunset backlight with translucent ear glow and fur halo"
- PAR: "sunset warmth with soft fur edge definition no glow no halo"

**4. LIGHTING SETUP PETS (creativeZoneSystem.ts:3868-3873)**
```
LIGHTING SETUP: PET/ANIMAL PHOTOGRAPHY (v9.0.10 ANTI-HALO)
- NO rim light, NO glow, NO halo - use CONTRAST for separation
- Soft fur-to-background transition via tonal separation
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts` | +ANTI_HALO_REGEX, appliqué aux animaux |
| `creativeZoneSystem.ts` | TRANSMISSIVE, DERIVATIVE_COMPONENTS.PETS, LIGHTING SETUP |
| `promptGenerator.ts` | FUR/COAT RENDERING, SCENE INTEGRATION, LIGHTING ENHANCEMENT |

---

## 🔐 v9.0.9 - SÉCURITÉ ANIMAUX (Anti-Délire + POSE_LOCK Forcé)

### Problèmes Résolus
1. **Hallucinations Gemini**: Gemini suggérait des props dangereux pour animaux (champagne, verre, costume)
2. **POSE_LOCK manquant en Intense**: Les animaux pouvaient avoir leur pose modifiée
3. **bagRED persistant**: Le typo apparaît encore dans les prompts générés malgré le code corrigé

### Solution 1: ANTI-DÉLIRE FILTER - ZERO TOLERANCE (enhance-image/index.ts)

Ajouté 3 filtres regex agressifs pour les catégories animales:

```typescript
// v9.0.9: AGGRESSIVE ACCESSORY REMOVAL - Zero tolerance for anthropomorphism
const ANIMAL_ACCESSORY_REGEX = /\b(bow tie|bowtie|tie|necktie|hat|top hat|party hat|cap|glasses|sunglasses|eyeglasses|spectacles|monocle|clothing|outfit|shirt|shoes|boots|sneakers|collar with tag|decorative collar|ribbon|bandana|scarf|jewelry|necklace|bracelet|watch|earrings|crown|tiara|costume|suit|tuxedo|dress|jacket|vest|sweater|hoodie)\b/gi;

// v9.0.9: ALCOHOL & HUMAN BEHAVIOR REMOVAL
const ANIMAL_BEHAVIOR_REGEX = /\b(champagne|wine|beer|alcohol|cocktail|whiskey|vodka|martini|drinking|glass of|holding glass|paw holding|holding in paw|holding a|gripping|grasping|human.?like pose|standing upright|bipedal|two legs|walking upright|sitting at table|using phone|reading|writing|typing)\b/gi;

// v9.0.9: POSE MODIFICATION REMOVAL - Animals are PERFECT as photographed
const ANIMAL_POSE_REGEX = /\b(adjust head angle|improve body stance|reposition|change pose|modify stance|alter position|tilt head|turn head|rotate body|adjust ears|perk ears|flatten ears)\b/gi;
```

### Solution 1b: GEMINI MASTER PROMPT FIX (goldenMasterPrompt.ts)

**CAUSE RACINE TROUVÉE**: Le fichier `goldenMasterPrompt.ts` lignes 964-971 autorisait explicitement:
- "Adjust head angle for better framing"
- "Improve body stance"
- "Add accessories (bandana, bow tie)"

**CORRECTION**: Remplacé par `FORBIDDEN` dans INTENSE et BALANCED modes:
```typescript
🔒 INTENSE - Hero Shot BUT POSE LOCKED (v9.0.9):
- FORBIDDEN: Adjust head angle - animal pose is SACRED as photographed
- FORBIDDEN: Change body stance - animals are PERFECT in their natural position
- FORBIDDEN: Add ANY accessories (bow tie, hat, glasses, bandana, clothing)
```

### Solution 2: POSE_LOCK FORCÉ POUR ANIMAUX

Ajouté `POSE_LOCK (v9.0.9 - MANDATORY FOR ANIMALS)` dans:
- `buildCreativeMotorIntense()` - section ANIMAL EDITION
- `buildCreativeMotorBalanced()` - section ANIMAL EDITION
- `buildCreativeMotorSubtle()` - déjà présent (POSE_LOCK existait)

```typescript
🔐 POSE_LOCK (v9.0.9 - MANDATORY FOR ANIMALS):
• IDENTICAL body position, angle, and composition as original
• NO "Adjust head angle" - head position is SACRED
• NO "Improve body stance" - body posture is FROZEN
• Animals do NOT need "pose optimization" - they are PERFECT as photographed
• ANY pose modification = REJECTED output
```

### Solution 3: bagRED - DIAGNOSTIC

**STATUT: ZÉRO INSTANCE DANS LE CODE SOURCE**
```bash
grep -r "bagRED" supabase/functions/ → 0 résultats
```

Toutes les instances utilisent `SACRED`:
- Ligne 825: `SACRED - v8.0.21` (Subtle)
- Ligne 955: `SACRED - v8.0.21` (Balanced)
- Ligne 1101: `SACRED - v9.0.2` (Intense)

**SI bagRED APPARAÎT ENCORE DANS LES PROMPTS:**
→ Les fonctions Supabase n'ont PAS été redéployées
→ Solution: `npx supabase functions deploy enhance-image`

---

## 📸 v9.0.8 - INTELLIGENT DEPTH & SANITIZER GOLDEN MASTER

### Problèmes Résolus
1. **Flou systématique en INTENSE**: Le bokeh était appliqué "tout flou" même quand le fond racontait une histoire (Tour Eiffel, landmarks)
2. **Phrases cassées**: "Reduce overexposure by ." causées par variables vides
3. **bagRED vs SACRED**: Confusion sur la terminologie

### Solution 1: INTELLIGENT DEPTH STRATEGY (creativeZoneSystem.ts)

Ajouté dans `buildCreativeZoneDirective()`:

```typescript
// CAS A: SUBTLE/BALANCED - Préserver la profondeur originale
if (intensity === 'subtle' || intensity === 'balanced') {
  directive += `DEPTH: MAINTAIN ORIGINAL DEPTH OF FIELD.
  Do NOT add artificial blur. Zero fake "Portrait Mode" effect.`;
}
// CAS B: INTENSE - Décision contextuelle intelligente
else {
  directive += `DEPTH STRATEGY: Context-Aware Optical Intelligence.
  • IF background adds NARRATIVE VALUE → USE f/8-f/11 (SHARP)
  • IF background is CLUTTER/NOISE → USE f/1.8 (Creamy Bokeh)
  • DEFAULT: f/4 (slight separation)`;
}
```

### Solution 2: SHARPNESS OPTIONS (DERIVATIVE_COMPONENTS)

Ajouté aux listes bokeh de chaque catégorie:
- `hyperfocal sharpness (background visible)`
- `deep depth of field f/11`
- `environmental context clear`
- `sharp cinematic background`

Catégories: LINKEDIN, DATING, VACATION, DEFAULT (HUMAN, FASHION, PRODUCTS, PETS)

### Solution 3: SANITIZER FIX (promptGenerator.ts)

```typescript
// v9.0.8: Added "by" to orphan preposition cleanup
sanitized = sanitized.replace(/\b(with|without|using|via|through|by)\s+\./g, '.');
sanitized = sanitized.replace(/\s+by\s*\.\s*/gi, '. ');  // " by ." → ". "
sanitized = sanitized.replace(/\s+with\s*\.\s*/gi, '. '); // " with ." → ". "
```

### Vérification bagRED

**STATUT: INEXISTANT DANS LE CODE**
- Ligne 825: `SACRED - v8.0.21`
- Ligne 955: `SACRED - v8.0.21`
- Ligne 1095: `SACRED - v9.0.2`
- `grep "bagRED" supabase/` → 0 résultats

Si tu vois "bagRED" dans les prompts → **redéployer les fonctions Supabase**

---

## 🐾 v9.0.7 - ANTI-CARTOON Animal Realism (Documentary Photography Style)

### Problème Résolu
Malgré les corrections précédentes (TOXIC_CARTOON_REGEX, HUMAN_ANATOMY_REGEX), les animaux en mode "PARTY" ou avec intensité "intense" rendaient toujours avec une apparence Pixar/cartoon:
- Couleurs trop vives (saturées façon dessin animé)
- Fourrure lisse "plush toy" au lieu de texture réaliste
- Ambiance "festive colorful fun" = vocabulaire cartoon

### Solution Triple: Documentary Photography Enforcement

#### 1. PETS.PARTY Recalibré (creativeZoneSystem.ts)

**Vocabulaire SUPPRIMÉ:**
- "fun", "playful", "festive", "cheerful", "colorful", "bright"

**Vocabulaire REMPLAÇANT:**
```typescript
PARTY: {
  // v9.0.7 FIX: Documentary style - NO cartoon/playful terms
  background: ['domestic celebration setting with real decorations', ...],
  lighting: ['real flash photography distinct shadows', ...],  // v9.0.7
  colors: ['natural color palette unprocessed', ...],          // NO vibrant
  bokeh: ['real optical lens blur f/2.8', ...],                // Real optics
  mood: ['candid documentary style sharp focus authentic moment', ...]  // NatGeo
}
```

#### 2. TEXTURE ENFORCER (promptGenerator.ts)

Ajouté dans `buildCreativeMotorIntense()` section ANIMAL:

```typescript
🔒 TEXTURE ENFORCER (v9.0.7 - ANTI-CARTOON):
• TEXTURE PRIORITY: FUR MUST LOOK COARSE AND ORGANIC
• Do NOT smooth fur - preserve individual strand visibility
• Do NOT stylize - this is DOCUMENTARY photography
• Every hair follicle must be photorealistic
• NO plush toy appearance, NO CGI smoothness
```

#### 3. Saturation NATURAL Forcée (derivativeColorPalettes.ts)

**Avant:** Animals héritaient la saturation de l'intensité (Intense = 1.4 = VIVID = cartoon)

**Maintenant:** Override FORCÉ pour les animaux:

```typescript
else if (categoryType === 'animal') {
  // v9.0.7 FIX: Animals ALWAYS get natural/documentary saturation
  basePalette = {
    name: 'Documentary Wildlife',
    primary: '#8B7355',     // Natural earth brown
    secondary: '#6B7B4D',   // Organic green
    accent: '#D4A574',      // Natural tan
    theory: 'neutral',
    bias: 'neutral'
  };
  // FORCE NATURAL saturation - ignore intensity setting
  return { ...basePalette, saturationMultiplier: 0.75, contrastMultiplier: 1.0 };
}
```

### Architecture de Protection v9.0.7

```
┌─────────────────────────────────────────────────────────────────┐
│ NIVEAU 1: Gemini coherentPrompt Sanitizer (enhance-image)       │
│   → TOXIC_CARTOON_REGEX nettoie avant passage aux moteurs       │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 2: Motor Branching (promptGenerator.ts)                  │
│   → isHumanCategory / isAnimalCategory / isObject routing       │
│   → TEXTURE ENFORCER (v9.0.7) dans section ANIMAL               │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 3: Atmosphere Selection (creativeZoneSystem.ts)          │
│   → PETS.PARTY recalibré: Documentary vocabulary (v9.0.7)       │
│   → UNREALISTIC_VENUE_REGEX pour contextes irréalistes          │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 4: Color Palette (derivativeColorPalettes.ts)            │
│   → Animals: saturationMultiplier = 0.75 FORCÉ (v9.0.7)         │
│   → "Documentary Wildlife" palette - earth tones only           │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 5: FINAL SAFETY Filter (buildCreativeEngine)             │
│   → HUMAN_ANATOMY_REGEX supprime shoulders/arms/legs/skin tone  │
│   → Dernière ligne de défense APRÈS assemblage complet          │
└─────────────────────────────────────────────────────────────────┘
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `_shared/creativeZoneSystem.ts` | PETS.PARTY recalibré: vocabulaire documentaire |
| `_shared/promptGenerator.ts` | TEXTURE ENFORCER ajouté au motor Intense/Animal |
| `_shared/derivativeColorPalettes.ts` | Animal saturation forcée à 0.75 (NATURAL) |

### Style Cible
**National Geographic Wildlife Photography** - Photorealistic, Documentary, Authentic

---

## 🛡️ v9.0.6 - FINAL SAFETY: Human Anatomy Filter for Animals (E005 Fix)

### Problème Résolu
Malgré les corrections précédentes, le prompt FINAL envoyé à Nano Banana contenait encore des termes d'anatomie humaine ("shoulders", "arms", "legs", "skin tone") pour les catégories animales. Cela déclenchait le Safety Filter E005 (body horror/human-animal hybrid).

### Cause Identifiée
Même si les moteurs étaient correctement branchés (Human vs Animal), le **coherentPrompt de Gemini** pouvait contenir ces termes car Gemini analysait l'image sans savoir qu'il ne fallait pas mentionner l'anatomie humaine.

### Solution: FINAL SAFETY Filter

Dans `buildCreativeEngine()` (promptGenerator.ts), ajout d'un filtre FINAL qui s'exécute APRÈS l'assemblage du prompt complet:

```typescript
// v9.0.6 FINAL SAFETY: Remove human anatomy terms from ANIMAL prompts
if (isAnimalCategory) {
  const HUMAN_ANATOMY_REGEX = /\b(shoulders|arms|legs|skin tone|human skin|hands|
    fingers|torso|chest|waist|hips|ankles|wrists|elbows|knees|human body|
    human proportions|human anatomy|anatomical integrity|generate shoulders|
    generate arms|generate legs|SAME skin tone|preserve skin tone|skin texture|
    facial planes|bone structure|facial geometry|cheekbone|jawline|chin|forehead)\b/gi;

  fullDirective = fullDirective.replace(HUMAN_ANATOMY_REGEX, '');
}
```

### Corrections Additionnelles

**"party animal energy" → "happy energetic playful pet"** (creativeZoneSystem.ts)
- Le terme "party animal" déclenchait aussi les filtres de sécurité

**Typo "bagRED"**
- Recherche effectuée: **AUCUN MATCH** dans le code (seulement dans la documentation)

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `_shared/promptGenerator.ts` | HUMAN_ANATOMY_REGEX filter dans buildCreativeEngine |
| `_shared/creativeZoneSystem.ts` | "party animal energy" → "happy energetic playful pet" |

### Architecture de Protection Finale

```
┌─────────────────────────────────────────────────────────────────┐
│ NIVEAU 1: Gemini coherentPrompt Sanitizer (enhance-image)       │
│   → TOXIC_CARTOON_REGEX nettoie avant passage aux moteurs       │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 2: Motor Branching (promptGenerator.ts)                  │
│   → isHumanCategory / isAnimalCategory / isObject routing       │
│   → Chaque catégorie a son propre motorDirective                │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 3: Atmosphere Selection (creativeZoneSystem.ts)          │
│   → Category normalization + UNREALISTIC_VENUE_REGEX            │
├─────────────────────────────────────────────────────────────────┤
│ NIVEAU 4: FINAL SAFETY Filter (buildCreativeEngine)             │
│   → HUMAN_ANATOMY_REGEX supprime shoulders/arms/legs/skin tone  │
│   → Dernière ligne de défense APRÈS assemblage complet          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🐾 v9.0.5 - ANTI-CARTOON & PARTY ANIMAL REALISM

### Problèmes Résolus
1. **Mot "anthropomorphic"** dans le prompt positif forçait le rendu cartoon
2. **Contexte irréaliste**: Animal dans "Nightclub VIP" forçait le mode cartoon

### Solution 1: Durcissement du Sanitizer

Dans `promptGenerator.ts`, ajout d'une liste anti-cartoon dans le sanitizer final:

```typescript
// STEP 2.6b: ANTI-CARTOON TERMS - v9.0.5 CRITICAL
const antiCartoonTerms = [
  /\banthropomorphic\b/gi,    // Forces cartoon animal-human hybrid
  /\bhumanized\b/gi,          // Forces human features on animals
  /\bhumanoid\b/gi,           // Forces human-like appearance
  /\bmascot\b/gi,             // Character design term
  /\bcharacter design\b/gi,   // Animation/illustration term
  /\bcartoon\b/gi,            // Obvious cartoon trigger
  /\bpixar\b/gi, /\bdisney\b/gi, /\bdreamworks\b/gi, /\bghibli\b/gi,
  /\b3d render(ed)?\b/gi, /\bcgi\b/gi, /\billustration\b/gi,
  /\bplush\b/gi, /\bstuffed\b/gi, /\btoy.?like\b/gi,
  /\bfurry art\b/gi, /\bchibi\b/gi, /\bstylized\b/gi
];
```

**Également mis à jour**: `TOXIC_CARTOON_REGEX` dans `enhance-image/index.ts`

### Solution 2: Logique PARTY ANIMAL Réaliste

Dans `creativeZoneSystem.ts`:

**A. Normalisation de catégorie** (ligne 2436-2453):
```typescript
// Frontend sends "Pets/Animals" but DERIVATIVE_COMPONENTS uses "PETS"
if (rawCat.includes('PET') || rawCat.includes('ANIMAL')) {
  cat = 'PETS';  // Ensures PETS.PARTY is used, not PORTRAIT.PARTY
}
```

**B. Filtre post-sélection** (ligne 2509-2520):
```typescript
// PARTY ANIMAL REALISM - Remove unrealistic venue terms
if (isAnimalCategory) {
  const UNREALISTIC_VENUE_REGEX = /\b(nightclub|club|vip|bar|lounge|dance floor|champagne|disco|rave|festival crowd)\b/gi;
  if (UNREALISTIC_VENUE_REGEX.test(background)) {
    background = 'cozy living room with colorful party decorations, birthday balloons, festive streamers';
  }
  mood = mood.replace(/\b(vip|nightlife|clubbing|glamour)\b/gi, 'festive celebration');
}
```

### Règle Ajoutée
**🐾 PARTY ANIMAL REALISM**:
- Un chat dans un salon avec des ballons = PHOTO réaliste
- Un chat dans une boîte de nuit = CARTOON (interdit)
- Les lieux domestiques festifs sont OBLIGATOIRES pour animaux + Party

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts` | TOXIC_CARTOON_REGEX étendu avec anthropomorphic/humanized/mascot |
| `_shared/promptGenerator.ts` | antiCartoonTerms dans sanitizePromptForGeneration |
| `_shared/creativeZoneSystem.ts` | Category normalization + UNREALISTIC_VENUE_REGEX filter |

---

## 🧹 v9.0.4 - CARTOON POLLUTION FIX (Gemini Context Sanitizer)

### Problème Résolu
Les images d'animaux (et parfois humains) avaient un rendu cartoon/CGI au lieu de photoréaliste.
**CAUSE**: Gemini analysait l'image et incluait des mots comme "Pixar-like", "Disney style", "cartoon aesthetic" dans son `coherentPrompt`. Ces mots étaient ensuite passés directement à Nano Banana, qui les interprétait comme une instruction de style.

### Solution Implémentée

Dans `enhance-image/index.ts`, un sanitizer filtre les mots toxiques **AVANT** de passer le context aux moteurs:

```typescript
// v9.0.4 FIX: Clean toxic cartoon/CGI words from Gemini analysis
const TOXIC_CARTOON_REGEX = /\b(cartoon|pixar|disney|cgi|3d render|illustration|animated|anime|comic|claymation|stop.?motion|dreamworks|ghibli|rendered|stylized)\b/gi;

const recipeDescription = rawRecipeDescription
  .replace(TOXIC_CARTOON_REGEX, '')
  .replace(/\s{2,}/g, ' ')
  .trim();

const recipeCoherentPrompt = rawCoherentPrompt
  .replace(TOXIC_CARTOON_REGEX, '')
  .replace(/\s{2,}/g, ' ')
  .trim();
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts` | TOXIC_CARTOON_REGEX sanitizer pour coherentPrompt et recipeDescription |

### Mots Filtrés
- `cartoon`, `pixar`, `disney`, `cgi`, `3d render`, `illustration`
- `animated`, `anime`, `comic`, `claymation`, `stop-motion`
- `dreamworks`, `ghibli`, `rendered`, `stylized`

### Note sur "bagRED"
Recherche effectuée: **AUCUN MATCH TROUVÉ**. Le typo n'existait pas dans le codebase.

---

## 🛡️ v9.0.3 - SAFETY FILTER FIX (Human Anatomy Leak to Animals)

### Problème Résolu
L'IA refusait de générer des images d'animaux avec erreur E005 (Safety Filter).
**CAUSE**: Les moteurs Creative (Subtle, Balanced, Intense) injectaient des instructions d'anatomie humaine (shoulders, legs, skin tone) même pour les catégories ANIMAL.

L'IA interprétait cela comme une demande de hybride Humain-Animal et déclenchait le filtre de sécurité.

### Solution Implémentée

#### 1. SkinTone Category Protection
Dans `promptGenerator.ts`, le calcul de `skinToneBucket` a été déplacé **APRÈS** la détection de catégorie, et n'est appliqué qu'aux humains:

```typescript
// v9.0.3 FIX: Category detection BEFORE skinTone to prevent human leak to animals
const catLower = (category || '').toLowerCase();
const isHumanCategory = ['selfie', 'portrait', 'couple', 'group', 'fashion', 'headshot', 'beauty']
  .some(h => catLower.includes(h));

// Color palette - v9.0.3 FIX: skinTone ONLY for human categories (prevents E005 safety filter)
const skinToneBucket = isHumanCategory ? normalizeSkinToneBucket(skinTone) : 'neutral';
```

**Appliqué à:**
- `buildCreativeMotorSubtle()` (line ~782)
- `buildCreativeMotorBalanced()` (line ~906)
- `buildCreativeMotorIntense()` (line ~1042)

#### 2. TechnicalFocus Protection
Dans `contextualDerivatives.ts`, la fonction `generateTechnicalFocusPrompt()` utilise maintenant `safeSkinTone`:

```typescript
// v9.0.3 FIX: skinTone protection ONLY for human categories
const safeSkinTone = isHumanCategory ? skinTone : undefined;
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `_shared/promptGenerator.ts` | skinToneBucket conditionnel dans 3 moteurs |
| `_shared/contextualDerivatives.ts` | safeSkinTone dans generateTechnicalFocusPrompt |

### Règle Ajoutée
**⚠️ SKIN_TONE_ROUTING (v9.0.3)**:
- `skinTone` et `skinToneBucket` ne doivent JAMAIS être passés aux palettes couleurs pour catégories non-humaines
- Utiliser `'neutral'` comme fallback pour Food/Product/Pet/Animal
- Cette protection prévient le trigger E005 Safety Filter

### Vérification
Pour vérifier qu'aucun leak n'existe:
```bash
grep -n "skinToneBucket = normalize" _shared/promptGenerator.ts
# Doit montrer le pattern: isHumanCategory ? normalize... : 'neutral'
```

---

## 🔧 v8.0.19 - SCENE_LOCK ANTI-HALLUCINATION (Critical Faithful Fix)

### Problème Résolu
Le mode Faithful (surtout Balanced/Intense) remplaçait l'arrière-plan de l'image (ex: change les meubles, la ville) alors que le framing est "Full Image". C'est interdit - Faithful doit RESTAURER le fond, pas le REMPLACER.

### Solution
Ajout d'un **SCENE_LOCK** conditionnel dans `buildFaithfulPrompt()` avec logique:
1. **S'applique UNIQUEMENT si** framing = "Full Image" (ou équivalent)
2. **Ne s'applique PAS si** l'utilisateur a choisi "Background" comme focus

### Logique Implémentée
```typescript
// CONDITIONS:
const isFullImageFraming = framingLower.includes('full') || framingLower.includes('body') || ...;
const isBackgroundFocus = ['background', 'arrière-plan', 'fond'].includes(subCategoryLower);

// SCENE_LOCK only if: Full Image framing AND focus ≠ Background
if (isFullImageFraming && !isBackgroundFocus) {
  SCENE_LOCK = "🏠 SCENE_LOCK: STRICTLY PRESERVE background geometry..."
}
```

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `_shared/promptGenerator.ts` | `FaithfulEngineParams` + `subCategory` + `framingType`, SCENE_LOCK logic |
| `enhance-image/index.ts` | Pass `subCategory` and `framingType` to `buildFaithfulPrompt()` |

### Comportement
| Framing | Focus (subCategory) | SCENE_LOCK |
|---------|---------------------|------------|
| Full Image | Portrait, Face, etc. | ✅ ACTIF |
| Full Image | Background | ❌ SKIPPED |
| Face / Upper Body | Any | ❌ SKIPPED |

---

## 🔧 v8.0.18 - SINGLE COLOR PALETTE SOURCE (Prompt Deduplication)

### Problème Résolu
Double instruction de couleur dans les prompts Creative envoyés à Nano Banana. Deux sources de palette étaient concaténées.

### Cause Racine
1. `buildAtmospherePrompt()` incluait `COLOR PALETTE: ${atmosphere.colors}` (texte simple)
2. `buildColorPaletteDirective()` incluait une palette riche avec HEX values, théorie des couleurs

Les deux étaient assemblées dans le prompt final, causant confusion pour l'IA.

### Correction
Suppression de la ligne `COLOR PALETTE:` dans `buildAtmospherePrompt()` (creativeZoneSystem.ts:2319-2335).

La palette riche de `derivativeColorPalettes.ts` (avec valeurs HEX, théorie des couleurs, adaptation skin tone) est maintenant la **source unique de vérité** pour les couleurs.

### Fichiers Modifiés
| Fichier | Modification |
|---------|--------------|
| `_shared/creativeZoneSystem.ts` | Retiré `COLOR PALETTE:` de `buildAtmospherePrompt()` |

---

## 🔧 v8.0.17 - EXTENDED DERIVATIVES FIX (Critical Bug Fix)

### Problème Résolu
Les dérivés créatifs (Supercars, Cyberpunk, Party, etc.) utilisaient l'atmosphère DEFAULT au lieu de leurs atmosphères spécifiques définies dans DERIVATIVE_COMPONENTS.

### Cause Racine
`normalizeDerivative()` dans creativeZoneSystem.ts ne gérait que 4 dérivés (linkedin, dating, vacation, casual) et retournait `'default'` pour tous les autres.

### Corrections

#### 1. Extension de DerivativeType (creativeZoneSystem.ts:41-45)
```typescript
export type DerivativeType =
  | 'linkedin' | 'dating' | 'vacation' | 'casual'
  | 'wedding' | 'fitness' | 'family' | 'editorial' | 'social'
  | 'cyberpunk' | 'supercars' | 'party'
  | 'default';
```

#### 2. Nouvelles palettes RGB (creativeZoneSystem.ts:293-495)
Ajout de 8 nouvelles palettes avec RGB zones:
- `wedding`: Romantic Elegance
- `fitness`: Dynamic Power
- `family`: Warm Togetherness
- `editorial`: Magazine Polish
- `social`: Vibrant Social
- `cyberpunk`: Neon Dystopia
- `supercars`: Racing Heritage
- `party`: Celebration Glow

#### 3. normalizeDerivative() étendu (creativeZoneSystem.ts:2814-2867)
Supporte maintenant TOUS les dérivés avec aliases multilingues.

#### 4. Routing complet des atmosphères (promptGenerator.ts)
`getCreativeZoneDirective()` reçoit maintenant `category` et `variantIndex`:
```typescript
getCreativeZoneDirective(derivative, intensity, scopeLocks, category, variantIndex)
```

### Autres Fixes

#### Flèches → converties en ASCII (promptGenerator.ts:3157-3161)
```typescript
sanitized = sanitized.replace(/[→⇒]/g, '>');  // "Basic cotton → Premium" devient "Basic cotton > Premium"
```

#### EYE_REFLECTION_SAFEGUARD simplifié (promptGenerator.ts:189-193)
Supprimé la ligne FORBIDDEN redondante (déjà dans CONVERGENCE_NEGATIVES).

### Fichiers modifiés
- `_shared/creativeZoneSystem.ts`: DerivativeType, palettes, normalizeDerivative
- `_shared/promptGenerator.ts`: getCreativeZoneDirective calls, sanitizer, EYE_RULES

---

## 🔄 v8.0.15 - BEFORE/AFTER SLIDER (Quick Win)

### Nouveau Composant
`BeforeAfterSlider.tsx` - Comparaison avant/après avec slider draggable.

### Fonctionnalités
- Slider horizontal pour comparer original vs enhanced
- Utilise @radix-ui/react-slider (déjà installé, zéro dépendance)
- Clip-path CSS pour effet de révélation
- Labels "Avant" / "Après" intégrés
- Handle visuel au centre de la ligne de séparation

### Intégration
- Nouveau bouton (icône SplitSquareHorizontal) à côté de la loupe dans VariantCarousel
- Ouvre un Dialog fullscreen avec le comparateur
- `originalImageUrl` passé depuis EnhancementFlow

### Fichiers modifiés
- `src/components/BeforeAfterSlider.tsx` (NEW)
- `src/components/VariantCarousel.tsx` (import + prop + bouton)
- `src/components/EnhancementFlow.tsx` (passe originalImageUrl)

---

## 🛡️ v8.0.14 - CREATIVE MODE SECURITY ELEVATION

### Changements
Duplication des mécanismes de sécurité de Faithful vers Creative pour cohérence et protection renforcée.

### Modifications (promptGenerator.ts)

#### 1. AVOID_SECTION pour Creative (ligne ~1544)
```typescript
// Previously: CONVERGENCE_NEGATIVES only returned as array, NOT in prompt
// Now: Explicitly injected like Faithful's signatureBlend.negativePrompts
const AVOID_SECTION_CREATIVE = `
🚫 AVOID (ANTI-HALLUCINATION v8.0.14):
${CONVERGENCE_NEGATIVES.map(neg => `• ${neg}`).join('\n')}
• orb, halo, glow around body, light orb
• floating head, pasted subject, cutout effect
• cartoon, illustration, digital painting, CGI
`.trim();
fullDirective = `${fullDirective}\n\n${AVOID_SECTION_CREATIVE}`;
```

#### 2. BIOMETRIC_LOCK élevé pour Creative (ligne ~1502)
```typescript
// Previously: FACE GEOMETRY LOCK buried inside each motor
// Now: Top-level section like Faithful (belt & suspenders approach)
const BIOMETRIC_LOCK_CREATIVE = `
🦴 BIOMETRIC_LOCK (CREATIVE v8.0.14 - SACRED):
• OSTEOLOGICAL ANCHORS: Lock Zygomatic arch, Mandibular angle, IPD
• IRIS PIGMENT LOCK: Do NOT change eye color
• FACIAL GEOMETRY: Touch TEXTURE only, NEVER bone structure
• FORBIDDEN: Golden ratio, facial symmetry, nose refinement
`.trim();
fullDirective = `${BIOMETRIC_LOCK_CREATIVE}\n\n${fullDirective}`;
```

### Ordre final du prompt Creative (v8.0.14)
```
1. GEMINI_BLOCK (recipeContext + coherentPrompt)
2. BIOMETRIC_LOCK_CREATIVE (NEW - top-level protection)
3. MOTOR DIRECTIVE (Subtle/Balanced/Intense)
4. STEAM_ENGINE_FOOD (if food category)
5. NON_HUMAN_SAFEGUARD (if non-human category)
6. AVOID_SECTION_CREATIVE (NEW - anti-hallucination)
```

### Impact
- **Réduction des hallucinations** (orb, halo, glow) en mode Creative
- **Protection identitaire renforcée** (BIOMETRIC_LOCK visible, pas enfoui)
- **Cohérence** entre Faithful et Creative sur les mécanismes de sécurité

---

## 📡 v8.0.10 - FRONTEND SSE SYNC (Images Visibles)

### Problème Résolu
**Symptôme:** Les images générées n'apparaissaient pas dans l'UI. Écran vide malgré génération réussie.
**Cause racine:** Déconnexion Frontend/Backend sur le protocole SSE.

### Déconnexions Identifiées

| Problème | Backend envoie | Frontend attendait |
|----------|----------------|-------------------|
| **variant_start ignoré** | `{ type: 'variant_start', name, description }` | ❌ Non écouté |
| **variant images non stockées** | `{ type: 'variant', url, scores }` | Ignorait `url`, mettait juste à jour progress |
| **complete sans images** | `{ type: 'complete' }` (pas d'images) | Attendait `data.images` |

### Solution: 3 Corrections dans EnhancementFlow.tsx

#### FIX 1: Écoute `variant_start` (ligne ~1020)
```typescript
else if (data.type === 'variant_start') {
  const variantLabel = data.name || data.description;
  setGenerationMessage(`⏳ ${variantLabel} en cours...`);
}
```

#### FIX 2: Accumulation images dans `variant` (ligne ~1033)
```typescript
else if (data.type === 'variant') {
  // 1. ACCUMULATE IMAGE (without overwriting)
  setEnhancedImages(prev => {
    if (prev.some(img => img.url === data.url)) return prev;
    return [...prev, { url: data.url, scores: data.scores, ... }];
  });
  // 2. Update progress
  setGenerationProgress({ current: variantIndex + 1, total: 4 });
}
```

#### FIX 3: Simplification `complete` (ligne ~1153)
```typescript
else if (data.type === 'complete') {
  // Images already in state via 'variant' events
  // Just finalize: setEnhancing(false), switch tab
  setActiveTab('combis');
  setEnhancing(false);
}
```

### Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `src/components/EnhancementFlow.tsx` | 3 corrections SSE parsing |
| `GLOW_UP_SYSTEM_ARCHITECTURE.md` | Documentation v8.0.10 |

---

## 🧠 v8.0.9 - GEMINI PRIORITY (Restauration Intelligence)

### Problème Résolu
**Symptôme:** Les instructions Gemini (recipeContext, coherentPrompt) étaient "noyées" en fin de prompt.
**Cause racine:** GEMINI_RECIPE et CONTEXT étaient en positions 7-8 dans buildFaithfulPrompt, et suffixés (à la fin) dans buildCreativeEngine.
**Conséquence:** L'intention créative de Gemini était overridée par les couches de sécurité.

### Solution: GEMINI EN TÊTE (Ordre INTENTION → MOTEUR → SÉCURITÉ)

#### MODE FAITHFUL - Structure 8 Étages (Nouveau)

```typescript
// promptGenerator.ts - buildFaithfulPrompt() - Ligne ~1282
const sections = [
  GEMINI_RECIPE,      // 1. L'INTENTION (Gemini recipe-specific)
  CONTEXT,            // 2. L'ANALYSE (Gemini global context)
  BIOMETRIC_LOCK,     // 3. SÉCURITÉ - Verrou biométrique
  CLOTHING_LOCK,      // 4. SÉCURITÉ - Verrou vêtements
  SKIN_PROTECTION,    // 5. SÉCURITÉ - Protection peau
  LIGHTING_DIRECTIVE, // 6. MOTEUR - Directive éclairage
  ZONE_SYSTEM,        // 7. MOTEUR - Système de zones
  MOIRE_GUARD         // 8. SÉCURITÉ FINALE - Anti-moiré (Fashion)
].filter(s => s.length > 0);
```

#### MODE CREATIVE - Empilage Moteur (Nouveau)

```
Ordre d'assemblage v8.0.9:
┌──────────────────────────────────────────────────────────────┐
│ 1. GEMINI_GUIDANCE  ← PRÉFIXÉ EN DERNIER (donc EN TÊTE)      │
│ 2. CONTEXT          ← Analyse globale Gemini                 │
│ 3. MOTOR            ← Routing Intense/Balanced/Subtle        │
│ 4. STEAM/NON_HUMAN  ← SUFFIXÉS (après motor)                 │
└──────────────────────────────────────────────────────────────┘
```

**Changements dans buildCreativeEngine:**
| Élément | Avant v8.0.9 | Après v8.0.9 |
|---------|--------------|--------------|
| GEMINI_GUIDANCE | Suffixé (fin) ❌ | Préfixé (tête) ✅ |
| CONTEXT | Suffixé (fin) ❌ | Préfixé (tête) ✅ |
| STEAM_ENGINE_FOOD | Préfixé (avant motor) | Suffixé (après motor) ✅ |
| NON_HUMAN_SAFEGUARD | Préfixé (avant motor) | Suffixé (après motor) ✅ |

### Pourquoi c'est Critique

Les LLM (dont Nano Banana) accordent plus de poids aux instructions EN TÊTE du prompt.
Avec Gemini en fin de prompt, ses intentions étaient "écrasées" par les guards de sécurité.
Maintenant l'intention créative guide le rendu, les guards contrôlent les limites.

### Fichiers Modifiés

| Fichier | Modification | Ligne |
|---------|--------------|-------|
| `promptGenerator.ts` | Réordonnancement sections Faithful (GEMINI en 1-2) | ~1282 |
| `promptGenerator.ts` | GEMINI_BLOCK préfixé en dernier dans Creative | ~1482 |
| `promptGenerator.ts` | STEAM_ENGINE suffixé au lieu de préfixé | ~1432 |
| `promptGenerator.ts` | NON_HUMAN_SAFEGUARD suffixé au lieu de préfixé | ~1471 |

---

## 📡 v8.0.8 - SSE VARIANT_START (Real-Time Feedback)

### Problème Résolu
**Symptôme:** Le Frontend n'affichait plus les descriptions des variantes pendant le chargement ("loading aveugle").
**Cause racine:** Les métadonnées (titre, description) n'étaient envoyées qu'à la FIN de la génération.

### Solution: Événement SSE `variant_start`

```typescript
// enhance-image/index.ts - Ligne ~337
sendEvent({
  type: 'variant_start',
  index: i,
  name: variantMeta.name,           // "Variante 1 : Texture Peau Naturelle" ou "Creative Intense"
  description: variantMeta.description,  // "Skin Focus" ou "The Director - Maximum Transformation"
  philosophy: variantMeta.philosophy,    // Première ligne de la philosophie
  settings: { mode, intensity, derivative }
});
```

### Métadonnées par Mode

| Mode | `name` | `description` |
|------|--------|---------------|
| **Faithful V1** | Variante 1 : Texture Peau Naturelle | Skin Focus |
| **Faithful V2** | Variante 2 : Équilibre Lumière | Light Balance |
| **Faithful V3** | Variante 3 : Précision Couleur | Color Accuracy |
| **Faithful V4** | Variante 4 : Correction Complète | Full Technical |
| **Creative Subtle** | Creative Subtle | The Subtle - Minimal Enhancement |
| **Creative Balanced** | Creative Balanced | The Editorial - Semantic Relighting |
| **Creative Intense** | Creative Intense | The Director - Maximum Transformation |

---

## 🔬 v8.0.7 - PHYSICS RESTORATION & SAFETY PROTOCOL

### Problème Résolu
**Symptôme:** "Soleil dans les yeux" en Creative mode + Manque de physique optique en Faithful V1-V3.
**Cause racine:** Le nettoyage Greenfield a supprimé l'intelligence métier en même temps que la dette technique.

### 4 Correctifs Appliqués

| FIX | Fichier | Description |
|-----|---------|-------------|
| **1** | `creativeZoneSystem.ts` | **EYE_CATCHLIGHT_SAFEGUARD** - Yeux sanctuarisés (WHITE_ONLY), Metal/Glass gardent palettes colorées |
| **2** | `promptGenerator.ts` | **PHYSICS V1-V3** - Ambient Bounce, Directional Sync, Atmospheric Falloff restaurés |
| **3** | `creativeZoneSystem.ts` | **DUCHENNE MARKERS** - Lock orbicularis oculi, crow's feet, nasolabial folds |
| **4** | `promptGenerator.ts` | **NON-HUMAN SAFEGUARD** - Interdit vocabulaire humain sur objets/produits |

### Nouvelles Constantes

| Constante | Fichier | Ligne | Rôle |
|-----------|---------|-------|------|
| `EYE_CATCHLIGHT_SAFEGUARD` | creativeZoneSystem.ts | ~49 | Catchlights blancs sur yeux, colorés sur métal/verre |
| `NON_HUMAN_SAFEGUARD` | promptGenerator.ts | ~1423 | Interdit skin/pores/facial sur objets |

### Physics V1-V3 Restaurés

| Signature | Directive Physics | Action |
|-----------|-------------------|--------|
| **V1** | AMBIENT BOUNCE | Shadows inherit 20% BG tint |
| **V2** | DIRECTIONAL SYNC | Key light = BG light direction |
| **V3** | ATMOSPHERIC FALLOFF | Edge blur based on depth |
| **V4** | PHYSICS_LOCK | NO relighting (inchangé) |

### Duchenne Markers (Anti-Botox)

```
👁️ DUCHENNE MARKERS (Anti-Botox/AI Smile):
• LOCK orbicularis oculi activation (eye crinkles during genuine smiles)
• PRESERVE crow's feet depth and pattern
• PRESERVE nasolabial fold patterns (smile lines)
• A genuine smile = eyes crinkle. An AI smile = eyes stay smooth.
```

---

## 🏗️ v8.0.0 - GREENFIELD ARCHITECTURE (Single Source of Truth)

### Problème Résolu
**Symptôme:** Code spaghetti dans `enhance-image/index.ts` avec logique Faithful/Creative éparpillée, termes toxiques dans les fonctions, et risque de contamination croisée.
**Cause racine:** Absence d'encapsulation totale et de fonction dédiée pour le mode Faithful.

### Solution: Architecture GREENFIELD

**3 LOIS CARDINALES:**

| Loi | Nom | Règle |
|-----|-----|-------|
| **LOI 1** | ÉTANCHÉITÉ | Zero crossing Faithful↔Creative. Chemins mutuellement exclusifs. |
| **LOI 2** | ENCAPSULATION | Toute logique dans des fonctions dédiées. Pas de verrues externes. |
| **LOI 3** | UNICITÉ | Assignment unique du prompt (`=`). Interdit: `+=` |

### Nouvelles Fonctions

| Fonction | Emplacement | Rôle |
|----------|-------------|------|
| `buildFaithfulPrompt()` | promptGenerator.ts:1113 | Encapsule 100% de la logique Faithful |
| `buildCreativeEngine()` | promptGenerator.ts:1286 | Encapsule 100% de la logique Creative |
| `sanitizePromptForGeneration()` | promptGenerator.ts | Dernière étape avant API |

### buildFaithfulPrompt() - Contenu

```typescript
export function buildFaithfulPrompt(params: FaithfulEngineParams): string {
  // 1. BIOMETRIC_LOCK (v8.0) - Iris Pigment + Bone Structure
  // 2. CLOTHING_LOCK (v8.0) - Absolute HUE/LUMINANCE preservation
  // 3. SKIN_PROTECTION (v8.0) - CIE Lab color space + Ethnic tones
  // 4. LIGHTING_LOGIC - V4 Purist vs V1-V3 Studio
  // 5. ZONE_SYSTEM - Signature Blend integration
  // 6. CONTEXT - coherentPrompt injection
}
```

### V4 Purist vs V1-V3 Studio

| Variant | Mode | Relighting | Description |
|---------|------|------------|-------------|
| **V4 (index 3)** | PURIST | ❌ INTERDIT | Correction optique uniquement. NO relighting. |
| **V1-V3** | STUDIO | ✅ Autorisé | Semantic Relighting selon intensité |

### buildCreativeEngine() - 3 Moteurs Exclusifs

| Moteur | Intensité | Strength | Permissions |
|--------|-----------|----------|-------------|
| `buildCreativeMotorSubtle` | subtle | 0.55 | Downgraded. No pose/composition shift. |
| `buildCreativeMotorBalanced` | balanced | 0.65 | Normal. Semantic Relighting OK. |
| `buildCreativeMotorIntense` | intense | 0.85 | Full capabilities. Max enhancement. |

### Purification Toxique (Sanitizer v8.0)

**15+ lignes corrigées:**

| Avant (TOXIQUE) | Après (SAFE) |
|-----------------|--------------|
| `preserve bone structure` | `LOCK bone structure` |
| `preserve identity` | `LOCK identity` |
| `Keep original eye color` | `LOCK original eye color` |
| `Preserve original lighting mood` | `Respect lighting mood authenticity` |
| `preserve design exactly` | `LOCK design exactly` |

### Routing dans enhance-image/index.ts

```typescript
// v8.0 GREENFIELD - SINGLE SOURCE OF TRUTH
if (isFaithfulMode) {
  variantPrompt = buildFaithfulPrompt({...}); // UNIQUE CALL
} else {
  const creativeEngine = buildCreativeEngine({...});
  variantPrompt = creativeEngine.fullDirective; // UNIQUE CALL
}

// Sanitization OBLIGATOIRE avant API
finalPrompt = sanitizePromptForGeneration(finalPrompt, currentSanitizeMode);
```

### Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts` | +buildFaithfulPrompt(), +FaithfulEngineParams, purification 15 lignes toxiques |
| `enhance-image/index.ts` | Routing simplifié v8.0, imports GREENFIELD, sanitization centralisée |

### Audit de Conformité

| Critère | Status |
|---------|--------|
| BIOMETRIC_LOCK avec Iris Pigment | ✅ |
| CLOTHING_LOCK absolute | ✅ |
| SKIN_PROTECTION CIE Lab | ✅ |
| V4 Purist logic | ✅ |
| 3 Moteurs exclusifs | ✅ |
| Zero termes toxiques | ✅ |
| LOI 1 ÉTANCHÉITÉ | ✅ |
| LOI 2 ENCAPSULATION | ✅ |
| LOI 3 UNICITÉ | ✅ |

---

## 🧠 v8.0.3 - GEMINI INTELLIGENCE INTEGRATION

### Problème Résolu
**Symptôme:** L'intelligence Gemini (recipe-specific instructions + global context) n'était pas intégrée dans les moteurs.
**Cause racine:** `recipeContext` (description/rationale de chaque variante) n'était pas passé aux constructeurs.

### Solution: Intégration Totale

**NOUVELLES INTERFACES:**

```typescript
// FaithfulEngineParams (promptGenerator.ts:1089-1097)
export interface FaithfulEngineParams {
  variantIndex: number;
  signatureBlend: SignatureBlendResult;
  coherentPrompt: string;           // Gemini global analysis
  intensity: 'subtle' | 'balanced' | 'intense';
  skinTone?: string;
  category: string;
  recipeContext?: string;           // ✅ NEW: Gemini recipe-specific instruction
}

// CreativeEngineParams (promptGenerator.ts:1067-1077)
export interface CreativeEngineParams {
  variantIndex: number;
  intensity: 'subtle' | 'balanced' | 'intense';
  category: string;
  derivative: string;
  framingType?: string;
  lightingConditions?: GeminiLightingCondition;
  skinTone?: string;
  recipeContext?: string;           // ✅ NEW: Gemini recipe-specific instruction
  coherentPrompt?: string;          // ✅ NEW: Gemini global analysis context
}
```

### Extraction dans enhance-image/index.ts

```typescript
// Ligne 1175 - Extraction de l'intelligence Gemini par variante
const recipeInstructions = currentStrategy.description || currentStrategy.rationale || '';

// Ligne 1259 - Passé à buildFaithfulPrompt
recipeContext: recipeInstructions

// Lignes 1285-1286 - Passé à buildCreativeEngine
recipeContext: recipeInstructions,
coherentPrompt: safeCoherentPrompt
```

### Structure des Prompts Finaux

| Mode | Sections (dans l'ordre) |
|------|-------------------------|
| **FAITHFUL** | MOIRE_GUARD → BIOMETRIC_LOCK → CLOTHING_LOCK → SKIN_PROTECTION → LIGHTING → ZONE_SYSTEM → **GEMINI_RECIPE** → CONTEXT |
| **CREATIVE** | MOTOR → SCOPE → LIGHTING → ZONES → COLOR → STEAM_ENGINE → **GEMINI_GUIDANCE** → **CONTEXT** |

### Dead Code Purge v8.0.3

| Fonction Supprimée | Fichier | Raison |
|--------------------|---------|--------|
| `generateCategorySpecificPrompt` | promptGenerator.ts | Wrapper jamais appelé |
| `getCompositionRules` | derivativeConstraints.ts | Remplacé par Zone System |
| `buildHumanPhysics` | promptGenerator.ts | Remplacé par Zone System |
| `buildAnimalPhysics` | promptGenerator.ts | Remplacé par Zone System |
| `buildFoodPhysics` | promptGenerator.ts | Remplacé par Zone System |
| `buildProductPhysics` | promptGenerator.ts | Remplacé par Zone System |
| `buildCategoryPhysics` | promptGenerator.ts | Remplacé par Zone System |
| `buildTechnicalCorrections` | promptGenerator.ts | Jamais appelé |
| `extractLightDirection` | promptGenerator.ts | Jamais appelé |
| `buildSemanticRelightingDirective` | promptGenerator.ts | Jamais appelé |
| `buildLightingAdaptation` | promptGenerator.ts | Jamais appelé |

### Dead Variables Supprimées

| Variable | Fichier | Ligne |
|----------|---------|-------|
| `safeSkinTone` | enhance-image/index.ts | 1173 (ancienne) |
| `safeRendering` | enhance-image/index.ts | 1174 (ancienne) |

### Audit de Conformité v8.0.3

| Critère | Status |
|---------|--------|
| recipeContext dans FaithfulEngineParams | ✅ |
| recipeContext + coherentPrompt dans CreativeEngineParams | ✅ |
| GEMINI_RECIPE section dans buildFaithfulPrompt | ✅ |
| GEMINI_GUIDANCE + CONTEXT dans buildCreativeEngine | ✅ |
| recipeInstructions extrait dans index.ts | ✅ |
| Dead code physiquement supprimé | ✅ |
| LOI UNICITÉ respectée | ✅ |

---

## 🧹 v8.0.4 - ENHANCE-IMAGE PURGE (enhance-image/index.ts)

### Problème Résolu
**Symptôme:** Le fichier `enhance-image/index.ts` faisait 2345 lignes avec du code legacy dupliqué, causant des prompts incohérents et des échecs de déploiement.
**Cause racine:** Accumulation de code legacy, doublons, et architecture non-encapsulée.

### Solution: Purge Totale

**AVANT (2345 lignes):**
- Code SSE complexe jamais utilisé correctement
- Logique Faithful/Creative éparpillée
- Multiples wrappers inutiles
- Duplications massives

**APRÈS (425 lignes):**
- Architecture propre GREENFIELD
- `buildFaithfulPrompt()` + `buildCreativeEngine()` comme seules sources
- Watermarking intégré
- Rate limiting intégré
- LOI UNICITÉ respectée (pas de +=)

### Structure Simplifiée

```typescript
// 🔧 IMPORTS (lignes 1-16)
// 🎨 WATERMARK CONFIG (lignes 18-52)
// 🎨 WATERMARK FUNCTION (lignes 54-120)
// 🚀 MAIN HANDLER (lignes 122-425)
//    └── 🔐 Auth + Rate Limit
//    └── 🎨 Premium Detection
//    └── 🔄 Variant Loop
//         └── 🛡️ FAITHFUL: buildFaithfulPrompt()
//         └── 🎨 CREATIVE: buildCreativeEngine()
//         └── 🧹 Sanitization
//         └── 🍌 Generation
//         └── 🎨 Watermark
//         └── 📤 Upload
//         └── 📊 Scoring
```

### Réduction de Code

| Métrique | Avant | Après | Gain |
|----------|-------|-------|------|
| Lignes de code | 2345 | 425 | -82% |
| Handlers `serve()` | 1 | 1 | = |
| Duplications | ~1920 | 0 | ✅ |

### Audit de Conformité v8.0.4

| Critère | Status |
|---------|--------|
| buildFaithfulPrompt() seule source Faithful | ✅ |
| buildCreativeEngine() seule source Creative | ✅ |
| sanitizePromptForGeneration() avant envoi | ✅ |
| Watermarking intégré | ✅ |
| Rate limiting intégré | ✅ |
| LOI UNICITÉ (pas de +=) | ✅ |
| LOI ÉTANCHÉITÉ (if/else exclusif) | ✅ |

---

## 🧬 v7.8.0 - SEMANTIC ATOMIC LIBRARY (creativeZoneSystem.ts)

### Problème Résolu
**Symptôme:** Les 4 variantes générées étaient visuellement IDENTIQUES (même background, même lighting, même mood).
**Cause racine:** Descriptions statiques au lieu de composants randomisés.

### Solution: Combinatoire Infinie

**AVANT (v7.7.0):**
```typescript
linkedin: {
  backgrounds: 'sleek modern office, executive library, glass conference room', // STRING UNIQUE
  mood: 'confident, competent, trustworthy'
}
// → 4 variantes utilisent la MÊME description
```

**APRÈS (v7.8.0):**
```typescript
LINKEDIN: {
  background: ['neutral gray gradient', 'soft office blur', 'clean wall', 'corporate window light'],
  lighting: ['soft diffused professional', 'Rembrandt executive', 'flat even corporate'],
  colors: ['neutral grays', 'warm beige tones', 'cool blue-gray'],
  bokeh: ['smooth cream blur', 'subtle depth', 'professional soft background'],
  mood: ['confident authority', 'approachable expertise', 'trustworthy professional']
}
// → 4 variantes = 4 combinaisons UNIQUES
```

### Nouvelles Structures

| Structure | Emplacement | Description |
|-----------|-------------|-------------|
| `DERIVATIVE_COMPONENTS` | creativeZoneSystem.ts:303 | Base atomique: Category → Derivative → Dimension → Array |
| `getCreativeAtmosphere()` | creativeZoneSystem.ts:1776 | Moteur Mix & Match avec randomisation |
| `generate4DistinctAtmospheres()` | creativeZoneSystem.ts:1845 | Garantit 4 variantes uniques |
| `buildAtmospherePrompt()` | creativeZoneSystem.ts:1878 | Construit le prompt à partir de l'atmosphère |

### Catégories Couvertes

| Catégorie | Dérivés | Options par Dimension |
|-----------|---------|----------------------|
| **PORTRAIT** | linkedin, dating, vacation, wedding, fitness, social, cyberpunk, editorial, family, supercars, **party** | 4-6 options × 5 dimensions |
| **COUPLE** | dating, wedding, vacation, family, cyberpunk, supercars, **party** | 4-6 options × 5 dimensions |
| **FASHION** | ecommerce, editorial, lookbook, streetwear, luxury | 4-6 options × 5 dimensions |
| **PRODUCTS** | ecommerce, luxury, tech, lifestyle | 4-6 options × 5 dimensions |
| **PETS** | adoption, social, professional, **party** | 4-6 options × 5 dimensions |
| **FOOD** | restaurant, social, menu, dating | 4-6 options × 5 dimensions |
| **ARCHITECTURE** | realestate, luxury, commercial, editorial | 4-6 options × 5 dimensions |

### Palettes Couleurs v7.8.0

| Dérivé | Palettes | Couleurs Primaires |
|--------|----------|-------------------|
| **CYBERPUNK** | neon, bladerunner, matrix | #00FFFF (Cyan), #FF00FF (Magenta), #22C55E (Matrix Green) |
| **SUPERCARS** | racing, metallic, exotic | #DC2626 (Ferrari Red), #9CA3AF (Chrome), #16A34A (Verde Mantis) |
| **PARTY** | vibrant, celebration, cocktail | #8B5CF6 (Neon Purple), #F59E0B (Gold), #14B8A6 (Teal) |

### Connexion Frontend (v7.8.0)

| Fichier | Rôle | Modifications |
|---------|------|---------------|
| `src/lib/translations.ts` | Labels UI 6 langues | +Cyberpunk, +Supercars, +Party/Fête/Fiesta/Festa pour selfie, couple, pets |
| `src/lib/categoryMappings.ts` | Normalisation Frontend→Backend | +Party→Fête, +Cyberpunk→Cyberpunk, +Supercars→Supercars |

### Intégration dans le Flux

```typescript
// Dans buildCreativeZoneDirective()
const atmosphere = getCreativeAtmosphere(category, derivative, variantIndex, true);
const atmospherePrompt = buildAtmospherePrompt(atmosphere);

// Exemple de sortie:
// BACKGROUND ATMOSPHERE: cozy café interior with Edison bulbs
// LIGHTING SETUP: magic hour radiance
// COLOR PALETTE: sunset oranges and pinks
// DEPTH/BOKEH: dreamy light orbs floating
// EMOTIONAL MOOD: approachable warmth
```

### Combinatoire Mathématique

```
5 dimensions × 5 options moyennes = 5^5 = 3,125 combinaisons par dérivé
7 catégories × ~5 dérivés × 3,125 = ~109,375 atmosphères uniques possibles
```

### Modifications fichiers

| Fichier | Modification |
|---------|--------------|
| `creativeZoneSystem.ts` | +DERIVATIVE_COMPONENTS, +getCreativeAtmosphere(), +generate4DistinctAtmospheres(), +PARTY (3 catégories) |
| `derivativeColorPalettes.ts` | +CYBERPUNK_PALETTES, +SUPERCARS_PALETTES, +routing dans getDerivativeColorPalette() |
| `translations.ts` | +Cyberpunk, +Supercars, +Party dans 6 langues (en, fr, es, de, pt, it) |
| `categoryMappings.ts` | +Mappings Frontend→Backend pour nouveaux dérivés |
| `PROMPT_UNIVERSAL_INSTRUCTIONS.md` | Protocole "RÈGLE ATOMIQUE" + translations.ts obligatoire + checkbox dropdown |

---

## 🔥 v7.7.0 - PROMPT ASSEMBLY REWRITE (enhance-image/index.ts)

### Problème Critique Résolu
**Bugs Production:**
1. `[object Object]` dans les prompts (concaténation objet/string)
2. Header "CREATIVE INTENSE" + milieu "CREATIVE BALANCED" (conflit d'intensité)
3. `LAW 3 transformations ARE AUTHORIZED` (code mort legacy)
4. `Adapt to DERIVATIVE CONTEXT (professional outfit...)` → costume en vacances

### Solution: Réécriture Totale de l'Assemblage

**RÈGLE ABSOLUE v7.7.0:**
- FAITHFUL: Une seule assignation `variantPrompt = ...`
- CREATIVE: `variantPrompt = creativeEngine.fullDirective` (SOURCE UNIQUE)
- **INTERDIT:** `variantPrompt +=` après l'assemblage initial

### Modifications enhance-image/index.ts

| Bloc | Avant | Après |
|------|-------|-------|
| **LAW 3 legacy** | "LAW 3 transformations ARE AUTHORIZED" | Supprimé |
| **Framing text** | 8 lignes + LAW 3 | 1 ligne compacte |
| **coherentPrompt** | Injection directe sans check | `safeCoherentPrompt` avec validation type |
| **FAITHFUL assembly** | 1 ligne dense | Template structuré avec sections |
| **CREATIVE assembly** | `fullDirective + outfit + coherentPrompt + safety` | `fullDirective` ONLY |
| **FALLBACK CREATIVE** | `fullDirective + skinTone + framing + rendering + basePrompt` | `fullDirective` ONLY |
| **POSTURE CORRECTION** | `variantPrompt += ...` pour Creative Intense | Supprimé (géré par Creative Engine) |
| **Recipe instructions** | Appliqué aux deux modes | FAITHFUL ONLY |
| **Final sanitization** | Aucune | Check `[object Object]` + `undefined` |

### Code Clé: Validation coherentPrompt

```typescript
// 🚨 v7.7.0 CRITICAL: Validate coherentPrompt is a string (not an object)
let safeCoherentPrompt = '';
if (currentStrategy.coherentPrompt) {
  if (typeof currentStrategy.coherentPrompt === 'string') {
    safeCoherentPrompt = currentStrategy.coherentPrompt;
  } else {
    console.error(`🚨 coherentPrompt is an OBJECT, not a string!`);
    safeCoherentPrompt = JSON.stringify(currentStrategy.coherentPrompt);
  }
}
```

### Code Clé: CREATIVE Source Unique

```typescript
// 🎯 v7.7.0 SOURCE DE VÉRITÉ UNIQUE
variantPrompt = creativeEngine.fullDirective;

// Ajouter outfit SEULEMENT si visible (Framing Guard appliqué)
if (outfitSection) {
  variantPrompt += outfitSection;
}

// ⛔ FIN - RIEN D'AUTRE
```

### Code Clé: Final Sanitization

```typescript
// 🧹 v7.7.0 FINAL SANITIZATION
if (finalPrompt.includes('[object Object]')) {
  finalPrompt = finalPrompt.replace(/\[object Object\]/g, '');
}
if (finalPrompt.includes('undefined')) {
  finalPrompt = finalPrompt.replace(/undefined/g, '');
}
```

### Résultat
- Plus de `[object Object]` dans les prompts
- Plus de conflit INTENSE/BALANCED
- Plus de LAW 3 legacy text
- Creative mode = fullDirective PURE (pas de pollution)

---

## 🧹 v7.6.0 - PROMPT MONSTER CLEANUP (-404 lignes)

### Objectif
**Diagnostic:** Prompts obèses avec littérature explicative, redondances, bruit conversationnel.
**Objectif:** Prompt final dense, sec, technique. Zéro littérature.

### Fonctions Compactées (promptGenerator.ts)

| Fonction | Avant | Après | Réduction |
|----------|-------|-------|-----------|
| `buildIdentityShield()` | ~50 lignes | 15 lignes | -70% |
| `buildGlobalQualityPhysics()` | ~35 lignes | 8 lignes | -77% |
| `buildHumanPhysics()` | ~100 lignes | 40 lignes | -60% |
| `buildPuristBlend (V1)` | 30+ lignes | 8 lignes | -73% |
| `buildSculptorBlend (V2)` | 30+ lignes | 8 lignes | -73% |
| `buildEditorialBlend (V3)` | 65+ lignes | 15 lignes | -77% |

### Nettoyages universalMatrix.ts
- 3 lignes `WHY:` supprimées (explications conversationnelles)
- 2 lignes `RESULT:` supprimées (conclusions narratives)

### Sanitizer v7.6.0 (+9 nouvelles règles)

```typescript
// v7.6.0: Prompt Monster cleanup - conversational noise
/\bThink like:?\s*[^.\n]+\.?\s*/gi,        // Think like: Professional photographer...
/\bWHY THIS MATTERS[^:\n]*:?\s*/gi,        // WHY THIS MATTERS AT 0.65:
/\bWHY:\s*[^\n]+\n?/gi,                    // WHY: explanation lines
/\bRESULT:\s*[^\n]+\n?/gi,                 // RESULT: explanation lines
/\bThis creates the\s+[^\n]+\n?/gi,        // This creates the SIBLING EFFECT
/\bZone\s*\d+:\s*/gi,                      // Zone 1: Zone 2:
/\(\d+-\d+%\s*lum\)/gi,                    // (0-25% lum) (25-50% lum)
/═{3,}/g,                                  // ═══════════ decorative lines
/─{3,}/g,                                  // ─────────── decorative lines
```

### Résultat
- **-404 lignes** de code supprimées
- Prompts 40-60% plus courts en output
- Directives techniques pures, sans narration

---

## 👁️ v7.5.3 - EYE SAFETY (ANTI-TERMINATOR FIX)

### Problème Critique Résolu
**Bug:** La règle "IRIS CATCHLIGHT SYNCHRONIZATION" provoquait des hallucinations graves.
**Effet:** L'IA dessinait des soleils, orbes lumineux dans les pupilles (effet "Laser Eye" / "Cyborg").
**Cause:** Logique trop complexe (Sunset → warm reflection, Studio → softbox, etc.)

### Solution: Simplification Radicale

**Nouvelle directive `EYE_REFLECTION_SAFEGUARD` (promptGenerator.ts:171-195):**
```
👁️ EYE_REFLECTION_SAFEGUARD v7.5.3 (ANTI-TERMINATOR):
• Eyes must have STANDARD SOFT WHITE specular highlights (catchlights)
• Catchlight position: 10 o'clock OR 2 o'clock (natural overhead light)
• NO complex environment reflections in eyes
• NO glowing iris, NO light emission from eyes
• IF IN DOUBT: Leave eyes EXACTLY as they are
```

### Modifications Apportées

| Fichier | Modification |
|---------|-------------|
| `promptGenerator.ts` | `CREATIVE_IRIS_CATCHLIGHT_DIRECTIVE` → `EYE_REFLECTION_SAFEGUARD` |
| `promptGenerator.ts` | "EYE COHERENCE (Catchlight Sync)" → "NATURAL EYE GLOSS" |
| `promptGenerator.ts` | +11 nouveaux négatifs oculaires dans `CONVERGENCE_NEGATIVES` |
| `universalMatrix.ts` | CATCHLIGHT UPDATE → EYE SAFETY v7.5.3 |

### Nouveaux Negative Prompts (CONVERGENCE_NEGATIVES)
```
'glowing eyes', 'bioluminescent eyes', 'laser eyes', 'sun in eye',
'bright pupil', 'demonic eyes', 'cyborg eyes', 'heterochromia',
'mismatched eyes', 'glowing iris', 'eye light emission'
```

### Résultat
- Plus de "reflets d'horizon" complexes dans les yeux
- Catchlights simples, blancs, standard (photo portrait classique)
- Aucun effet cyborg/laser/terminator

---

## 🌐 v7.5.2 - INTELLIGENCE SPATIALE & CORPORELLE (V1-V3)

### Problème Résolu
**Faille:** Trop de focus sur le "visage" uniquement. L'intégration environnementale ne s'appliquait pas au corps entier (Cou, Mains, Bras, Vêtements).
**Effet:** "Tête collée" ou "Montage amateur" - sujet semble "photoshoppé" sur le fond.

### Solution: 3 Nouvelles Directives Full-Body

**Fichier modifié:** `supabase/functions/_shared/promptGenerator.ts` (lignes 4657-4858)

| Variante | Nouvelle Directive | Objectif |
|----------|-------------------|----------|
| V1 (Golden) | 🌐 HOLISTIC AMBIENT BOUNCE | 20% tint du background dans TOUTES les ombres (face, cou, mains, vêtements) |
| V2 (Editorial) | 🎯 FULL-BODY DIRECTIONAL SYNC | Direction lumière alignée sur tout le corps + Black Point matching |
| V3 (Vibrant) | 📊 GLOBAL EXPOSURE EQUILIBRIUM | Luminosité sujet = ambiance background (±0.5 EV) + edge roll-off |
| V4 (Puriste) | ❌ Non modifié | Reste strictement "Safe Haven" |

### Détail V1: HOLISTIC AMBIENT BOUNCE
```
INTEGRATION PHYSICS: Mix 20% of background tint into ALL subject shadows:
• Face shadows → +20% background tint
• Neck shadows → +20% background tint
• Hands/Arms shadows → +20% background tint
• Clothing shadows → +20% background tint
• Hair shadows → +15% background tint
```

### Détail V2: FULL-BODY DIRECTIONAL SYNC
```
DIRECTIONAL COHERENCE:
• Background light from LEFT → Subject key light from LEFT (face + body)
• Shadow fall-off on BODY must match shadow fall-off on FACE

BLACK POINT MATCHING:
• Match subject Black Point (clothing included) to background Black Point
• Prevents "floating" effect
```

### Détail V3: GLOBAL EXPOSURE EQUILIBRIUM
```
EXPOSURE MATCHING:
• Subject overall brightness must be within ±0.5 EV of background
• NO "flash-lit subject on ambient background" mismatch

SILHOUETTE EDGE BLENDING:
• Micro-contrast must ROLL OFF at silhouette edges (shoulders, hair, torso)
• Creates natural atmospheric depth integration
```

### Nouveaux Negative Prompts Ajoutés
- V1: `floating head`, `pasted subject`, `cutout effect`
- V2: `floating subject`, `composited look`, `mismatched shadows`
- V3: `flash lit`, `cut-out subject`, `cardboard effect`

---

## 🚨 v7.5.1 HOTFIX - IRIS COLOR PROTECTION (FAITHFUL MODE)

### Problème Critique Résolu
**Régression:** L'IA changeait la couleur des yeux en mode Faithful Intense (Marron → Bleu).
**Cause:** Les BIOMETRIC_ANCHORS protégeaient la structure osseuse (forme) mais PAS la pigmentation (couleur).
**Impact:** Violation de la promesse "Fidèle" - modification de l'identité biométrique.

### Solution Implémentée

**Fichier modifié:** `supabase/functions/_shared/universalMatrix.ts`

**Nouvelle constante `BIOMETRIC_ANCHORS` (lignes 145-166):**
```typescript
export const BIOMETRIC_ANCHORS = `
🦴 OSTEOLOGICAL & PIGMENT LOCK (MANDATORY IDENTITY PROTECTION):
• LOCK: Zygomatic arch width (cheekbone distance)
• LOCK: Mandibular angle (jawline shape)
• LOCK: Nasal bridge width and dorsum profile
• LOCK: Orbital bone structure (eye socket shape)
• LOCK: Interpupillary distance (IPD) - EXACT pixel match
• LOCK: Canthal tilt (eye angle) - CRITICAL
• LOCK: IRIS COLOR/MELANIN - STRICTLY PRESERVE ORIGINAL HUE. Do not brighten dark eyes to blue/green.

🧬 TEXTURE-AWARE SEPARATION (ANTI-FILTER PROTOCOL):
• PRESERVE: Macro-pores (>0.5mm) = IDENTITY MARKERS
• SMOOTH: Micro-roughness (<0.3mm) = NOISE/BAD LIGHTING
• PRESERVE: Moles, freckles, birthmarks = BIOMETRIC DATA
• SMOOTH: Uneven redness, temporary blemishes = CORRECTABLE
`;
```

### Injection dans les 3 niveaux d'intensité Faithful

| Intensité | Version | Protection IRIS |
|-----------|---------|-----------------|
| Subtle (0.38) | v7.5.1 | ✅ `${BIOMETRIC_ANCHORS}` |
| Balanced (0.48) | v7.5.1 | ✅ `${BIOMETRIC_ANCHORS}` |
| Intense (0.58) | v7.5.1 | ✅ `${BIOMETRIC_ANCHORS}` + mention explicite |

### Renforcement Intense (0.58)

Message supplémentaire ajouté pour l'intensité la plus risquée:
```
⚠️ CRITICAL v7.5.1: The higher strength (0.58) is ONLY for texture/lighting, NOT for morphology or pigmentation.
IRIS COLOR MUST BE PRESERVED - Do NOT brighten dark eyes to blue/green (aesthetic bias).

🔒 STILL LOCKED: [...], IRIS COLOR/MELANIN
🔓 ALLOWED: [...] (NO eye color changes)
```

---

## 👔 v7.2.0 - ANTI_MOIRE_GUARD (Fashion/Outfit Preservation)

### Problème Résolu
**Bug:** Les tissus à haute fréquence (herringbone, pinstripe, houndstooth) créaient des artefacts moiré quand sur-sharpénés.
**Effet:** Rainbow/wavy patterns visibles sur les costumes et chemises à motifs fins.

### Solution Implémentée

**Fichier:** `supabase/functions/_shared/universalMatrix.ts` (lignes 74-102)

**Constante `ANTI_MOIRE_GUARD`:**
```
👔 ANTI-MOIRÉ GUARD v7.2.0 (Fashion/Outfit - CRITICAL):

🎯 PATTERN PRESERVATION:
• Herringbone weave → Preserve exact stripe angle and spacing
• Pinstripe suits → Maintain stripe width and contrast
• Houndstooth → Keep check pattern integrity
• Fine shirt weave → Preserve fabric texture frequency
• Plaid/Tartan → Maintain color crossing accuracy

🔧 PROCESSING RULES:
• REDUCE sharpening on repetitive fabric patterns by 40%
• AVOID edge enhancement on suit lapels and shirt collars
• DO NOT boost micro-contrast on fine weave areas
• Maintain natural fabric softness at fold points

🚫 FORBIDDEN (Causes Moiré):
• Over-sharpening repetitive patterns
• Boosting contrast on pinstripes
• Edge enhancement on fine weave
• High-frequency texture projection on suits
```

---

## 🍲 v7.2.0 - STEAM_ENGINE_FOOD (Creative Food Enhancement)

### Problème Résolu
**Constat:** Les plats chauds manquaient l'effet "fraîchement servi" qui déclenche l'appétit.
**Solution:** Ajout subtil de vapeur pour les photos culinaires en mode Creative.

### Solution Implémentée

**Fichier:** `supabase/functions/_shared/universalMatrix.ts` (lignes 110-143)

**Constante `STEAM_ENGINE_FOOD`:**
```
🍲 STEAM ENGINE v7.2.0 (Hot Food - Creative Atmosphere):

🌫️ STEAM GENERATION RULES:
• Add subtle rising steam wisps above hot food
• Steam should be soft, not dense fog
• Steam direction: Slight curve upward (not straight)
• Steam color: Warm white with slight food color tint
• Steam opacity: 15-25% maximum (subtle, not obvious)

🍳 DISH-SPECIFIC STEAM:
• Soup/Broth → Gentle steam across entire surface
• Grilled meat → Steam concentrated at fresh-cut sections
• Hot beverages → Curling steam from cup rim
• Fresh-baked → Warm vapor from crust breaks
• Stir-fry → Dynamic steam suggesting sizzle

🚫 FORBIDDEN:
• Dense fog obscuring food
• Steam on cold dishes (salads, sushi, ice cream)
• Unnatural steam color (pink, blue)
• Steam blocking key food features
```

### Injection
- **Mode:** Creative uniquement (pas en Faithful)
- **Catégorie:** Food/Beverage avec détection de température "hot"
- **Résultat:** "Just served" appearance qui déclenche l'appétit

---

## 🏆 v7.5.0 GOLDEN MASTER - CONVERGENCE FINALE

### Objectif
Nettoyer le code legacy et imposer la logique V4 PURISTE stricte.

### Chantier 1: Nettoyage Architectural (enhance-image/index.ts)

| Action | Statut |
|--------|--------|
| Suppression imports orphelins (buildBackgroundColorGrading, getModulatedCreativeScope, buildCreativeScopeDirective) | ✅ |
| Suppression generateContextualDerivativePrompt pour FAITHFUL | ✅ |
| Signature Blends = Single Source of Truth pour FAITHFUL | ✅ |

#### Détail des Modifications (enhance-image/index.ts)

**AVANT (v7.4.1):**
```typescript
// Ligne 8 - Imports avec orphelins
import { ..., buildBackgroundColorGrading, getModulatedCreativeScope,
         buildCreativeScopeDirective, ... } from "../_shared/promptGenerator.ts";

// Ligne 13 - Import legacy
import { generateContextualDerivativePrompt, ... } from "../_shared/contextualDerivatives.ts";

// Lignes 1536-1570 - Appel legacy pour FAITHFUL
if (derivative && shouldUseLegacyDerivatives) {
  derivativePrompt = generateContextualDerivativePrompt({...});
}
```

**APRÈS (v7.5.0):**
```typescript
// Ligne 8-9 - Imports nettoyés
// v7.5.0 GOLDEN MASTER: Cleaned orphan imports
import { generateContextualPrompt, calculateZoomRisk, getSignatureBlend,
         SIGNATURE_BLEND_TITLES, applyBlendGuards, buildCreativeEngine,
         CONVERGENCE_NEGATIVES, ... } from "../_shared/promptGenerator.ts";

// Ligne 13-14 - generateContextualDerivativePrompt SUPPRIMÉ
// v7.5.0 - generateContextualDerivativePrompt REMOVED (legacy)
import { generateFramingPrompt, ... } from "../_shared/contextualDerivatives.ts";

// Lignes 1536-1547 - Legacy SUPPRIMÉ
// v7.5.0 GOLDEN MASTER: LEGACY generateContextualDerivativePrompt REMOVED
// AFTER: Signature Blends now contain all context (Zone System philosophy)
```

### Chantier 2: Nettoyage promptGenerator.ts

| Action | Statut |
|--------|--------|
| Suppression buildPreservationRules() | ✅ |
| STRUCTURE_LOCKS + Signature Blends remplacent les "preservation rules" | ✅ |

#### Détail des Modifications (promptGenerator.ts)

**AVANT (v7.4.1):**
```typescript
// Lignes 2178-2182 - Appel legacy
if (effectiveRenderMode === 'faithful') {
  sections.push(buildPreservationRules(category, subCategory));
}

// Lignes 2348-2382 - Fonction legacy
function buildPreservationRules(category: string, subCategory: string): string {
  // 34 lignes de code générique...
}
```

**APRÈS (v7.5.0):**
```typescript
// Lignes 2178-2184 - Commentaire explicatif
// 🧹 v7.5.0 GOLDEN MASTER: buildPreservationRules REMOVED
// REPLACED BY: STRUCTURE_LOCKS + Signature Blend philosophies

// Lignes 2348-2356 - Fonction SUPPRIMÉE
// 🧹 v7.5.0 GOLDEN MASTER: buildPreservationRules REMOVED
// This function was a generic "preservation rules" generator.
// REPLACED BY: STRUCTURE_LOCKS + Signature Blend philosophies
```

### Chantier 3: V4 PURISTE - LIGHT_PHYSICS_LOCK

**RÈGLE CRITIQUE:** V4 est le "Safe Haven" pour les utilisateurs qui ne veulent AUCUN changement de physique lumineuse.

#### Localisation du Code
- **Fichier:** `promptGenerator.ts`
- **Fonction:** `buildCorrectorBlend()` (lignes ~4810-4887)
- **Nouveaux negativePrompts:** 17 items (vs 6 avant)

#### Matrice V1-V4 Complète (FAITHFUL MODE)

| Variante | Nom | Semantic Relighting | Light Wrap | Corrections Optiques |
|----------|-----|---------------------|------------|---------------------|
| **V1** | Golden Hour | ✅ (balanced/intense) | ✅ (intense) | ✅ |
| **V2** | Editorial | ✅ (balanced/intense) | ✅ (intense) | ✅ |
| **V3** | Vibrant | ✅ (balanced/intense) | ✅ (intense) | ✅ |
| **V4** | Technical Polish | ❌ **JAMAIS** | ❌ **JAMAIS** | ✅ UNIQUEMENT |

#### Code V4 PURISTE (buildCorrectorBlend)

```typescript
// promptGenerator.ts:4810-4817
// ═══════════════════════════════════════════════════════════════════════════
// 🔒 v7.5.0 GOLDEN MASTER: V4 PURISTE - LIGHT_PHYSICS_LOCK
// ═══════════════════════════════════════════════════════════════════════════
// V4 is the "Safe Haven" for users who want ZERO light physics changes.
// NO Semantic Relighting, NO Light Wrap, NO creative light manipulation.
// ONLY optical corrections: Denoise, Sharpness, White Balance, Histogram.
// This is IMMUTABLE regardless of intensity (subtle/balanced/intense).
// ═══════════════════════════════════════════════════════════════════════════
```

#### Philosophy V4 (injectée dans le prompt)
```
🔒 LIGHT_PHYSICS_LOCK (V4 PURISTE MODE - IMMUTABLE)
═══════════════════════════════════════════════════════════════════════════
LIGHTING: PRESERVE ORIGINAL. NO RELIGHTING. OPTICAL CORRECTION ONLY.

This variant is the USER'S SAFE HAVEN. They chose V4 because they want:
• ZERO light direction changes
• ZERO shadow manipulation
• ZERO rim light addition
• ZERO light wrap effects
• ZERO semantic relighting

⚠️ CRITICAL: Even if intensity is "intense", V4 NEVER adds creative lighting.
```

#### Technical Directives V4 (injectées dans le prompt)
```
🔒 LIGHT_PHYSICS_LOCK ACTIVE:
• PRESERVE original light direction - DO NOT MODIFY
• PRESERVE original shadow positions - DO NOT FILL/MOVE
• PRESERVE original highlight positions - DO NOT SHIFT
• NO rim light, kicker light, or any light addition
• NO light wrap from background to subject
• NO semantic relighting based on context

✅ ALLOWED OPTICAL CORRECTIONS:
• White Balance: D65 neutral (6500K reference)
• Exposure: Histogram-centered, no clipping
• Color: sRGB accurate, no grading
• Sharpness: Optical clarity restoration
• Denoise: Luminance noise reduction

❌ FORBIDDEN (V4 PURISTE = ABSOLUTE):
• Semantic Relighting
• Light Wrap / Photometric Light Wrap
• Shadow fill that changes light direction
• Rim light addition
• Creative light manipulation
```

#### Negative Prompts V4 (17 items)
```typescript
negativePrompts: [
  // Original V4 negatives (6)
  'color grading', 'warm cast', 'cool cast', 'film look', 'cinematic', 'artistic',
  // v7.5.0 PURISTE: Light physics negatives (11)
  'semantic relighting', 'light wrap', 'photometric light wrap', 'relighting',
  'rim light', 'added rim light', 'kicker light', 'creative lighting',
  'shadow fill', 'light direction change', 'dramatic lighting'
]
```

### Chantier 4: Vérifications (Déjà Implémenté)

| Module | Statut | Version |
|--------|--------|---------|
| CONVERGENCE_NEGATIVES (20 items) | ✅ | v7.2.0 |
| Injection dans Faithful + Creative | ✅ | v7.2.0 |
| antiSiblingRules (balanced/intense) | ✅ | v7.0.1 |
| Wedding DRESS_LOCK | ✅ | v7.1.0 |
| Group Consistency | ✅ | v7.1.0 |
| Material Physics (Animal/Food/Product/Architecture/Nature) | ✅ | v7.4.1 |
| Framing Guard (Outfit Directive) | ✅ | v7.4.0 |

### Fichiers Modifiés v7.5.0

| Fichier | Lignes Avant | Lignes Après | Delta |
|---------|--------------|--------------|-------|
| `enhance-image/index.ts` | ~2100 | ~2060 | -40 |
| `promptGenerator.ts` | ~5050 | ~5100 | +50 (V4 PURISTE) |
| `GLOW_UP_SYSTEM_ARCHITECTURE.md` | ~350 | ~450 | +100 |

### Imports Supprimés (Code Mort)

| Import | Fichier Source | Raison |
|--------|----------------|--------|
| `buildBackgroundColorGrading` | promptGenerator.ts | Non utilisé |
| `getModulatedCreativeScope` | promptGenerator.ts | Non utilisé |
| `buildCreativeScopeDirective` | promptGenerator.ts | Non utilisé |
| `ModulatedCreativeScope` (type) | promptGenerator.ts | Non utilisé |
| `generateContextualDerivativePrompt` | contextualDerivatives.ts | Legacy FAITHFUL |

### Fonctions Supprimées

| Fonction | Fichier | Lignes | Remplacée Par |
|----------|---------|--------|---------------|
| `buildPreservationRules()` | promptGenerator.ts | 34 | STRUCTURE_LOCKS + signatureBlend |

### Architecture Finale v7.5.0

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FAITHFUL MODE                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ STRUCTURE_LOCKS (enhance-image/index.ts:XXX)                     │   │
│  │ ├── CLOTHING_LOCK: Preserve exact garment                       │   │
│  │ └── OSTEOLOGICAL_ANCHORS: Preserve bone structure               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ zoneSystemPrefix (Zone System V1-V4)                             │   │
│  │ ├── SOURCE zones (light emitters)                                │   │
│  │ ├── RECEIVER zones (lit surfaces)                                │   │
│  │ ├── REFLECTIVE zones (bounced light)                             │   │
│  │ └── TRANSMISSIVE zones (translucent materials)                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ coherentPrompt (Gemini strategy)                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ signatureBlend (getSignatureBlend → buildXxxBlend)               │   │
│  │                                                                   │   │
│  │  V1: buildPuristBlend()    → Golden Hour (Semantic Relighting OK)│   │
│  │  V2: buildSculptorBlend()  → Editorial (Semantic Relighting OK)  │   │
│  │  V3: buildEditorialBlend() → Vibrant (Semantic Relighting OK)    │   │
│  │  V4: buildCorrectorBlend() → 🔒 PURISTE (LIGHT_PHYSICS_LOCK)     │   │
│  │                                                                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ CONVERGENCE_NEGATIVES (20 items - shared with Creative)         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ FLUX API (Strength: 0.40)                                        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           CREATIVE MODE                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ buildCreativeEngine() - SINGLE SOURCE OF TRUTH                   │   │
│  │ (promptGenerator.ts:1053)                                        │   │
│  │                                                                   │   │
│  │  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  │ MOTOR ROUTING (intensity-based)                          │    │   │
│  │  │ ├── subtle   → buildCreativeMotorSubtle()   (0.45)       │    │   │
│  │  │ ├── balanced → buildCreativeMotorBalanced() (0.65)       │    │   │
│  │  │ └── intense  → buildCreativeMotorIntense()  (0.85)       │    │   │
│  │  └─────────────────────────────────────────────────────────┘    │   │
│  │                              ↓                                   │   │
│  │  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  │ MODULES (appelés par chaque Motor)                       │    │   │
│  │  │ ├── scopeDirective (getModulatedCreativeScope)           │    │   │
│  │  │ ├── lightingDirective (getCreativeLightingDirective)     │    │   │
│  │  │ ├── zoneDirective (getCreativeZoneDirective)             │    │   │
│  │  │ └── colorDirective (getDerivativeColorPalette)           │    │   │
│  │  └─────────────────────────────────────────────────────────┘    │   │
│  │                              ↓                                   │   │
│  │  ┌─────────────────────────────────────────────────────────┐    │   │
│  │  │ SPECIAL MODULES (wrapper level)                          │    │   │
│  │  │ ├── groupConsistencyDirective (if Group/Couple)          │    │   │
│  │  │ ├── weddingSpecialDirective (if Wedding derivative)      │    │   │
│  │  │ ├── materialPhysicsDirective (if !isHuman)               │    │   │
│  │  │ └── antiSiblingRules (if isHuman && balanced/intense)    │    │   │
│  │  └─────────────────────────────────────────────────────────┘    │   │
│  │                                                                   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ outfitDirective (getOutfitDirective + Framing Guard)            │   │
│  │ creativeZoneSystem.ts:1394                                       │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ coherentPrompt (Gemini strategy)                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ CONVERGENCE_NEGATIVES (20 items - shared with Faithful)         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                              ↓                                          │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ FLUX API (Strength: 0.45 / 0.65 / 0.85)                         │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Comparaison V4 vs V1-V3 (Décision UX)

```
┌────────────────────────────────────────────────────────────────────────┐
│                    MATRICE DE COMPORTEMENT LUMINEUX                    │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  Intensité    │    V1-V3 (Studio)      │    V4 (PURISTE)               │
│  ─────────────┼────────────────────────┼────────────────────────────── │
│  SUBTLE       │ ❌ No Relighting        │ ❌ No Relighting               │
│               │ ❌ No Light Wrap        │ ❌ No Light Wrap               │
│  ─────────────┼────────────────────────┼────────────────────────────── │
│  BALANCED     │ ✅ Semantic Relighting  │ ❌ FORBIDDEN (LIGHT_PHYSICS_LOCK)│
│               │ ❌ No Light Wrap        │ ❌ No Light Wrap               │
│  ─────────────┼────────────────────────┼────────────────────────────── │
│  INTENSE      │ ✅ Semantic Relighting  │ ❌ FORBIDDEN (LIGHT_PHYSICS_LOCK)│
│               │ ✅ Light Wrap           │ ❌ FORBIDDEN (LIGHT_PHYSICS_LOCK)│
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

Légende:
• V1-V3: Autorisés à sublimer la lumière (selon intensité)
• V4: JAMAIS de modification de physique lumineuse (Safe Haven)
```

---

## 🔍 v7.4.1 CREATIVE AUDIT FIX - Material Physics Parity

### Problème Identifié
L'audit v7.4.0 a ciblé principalement le flux **Faithful**. Le flux **Creative** manquait de parité pour les catégories non-humaines (Architecture et Nature).

| Module | Architecture (avant) | Nature (avant) |
|--------|---------------------|----------------|
| **Lighting** | ✅ v7.4.0 (Architectural Light) | ✅ OK (Natural Outdoor Light) |
| **Color Palettes** | ✅ v7.4.0 (Derivative routing) | ✅ v7.4.0 (Derivative routing) |
| **Material Physics** | ❌ Generic fallback | ❌ Generic fallback |

### Solution v7.4.1

Ajout de Material Physics spécifiques dans `buildCreativeEngine()` (promptGenerator.ts):

#### Architecture Material Physics (NOUVEAU)
```typescript
🏛️ ARCHITECTURE-SPECIFIC PHYSICS v7.4.1:
• PROJECT: Material textures (brick, concrete, glass, wood, stone, metal)
• PRESERVE: Structural lines and geometric patterns
• PRESERVE: Surface weathering and patina
• ENHANCE: Material reflections (Glass IOR 1.52, Metal Fresnel, Stone SSS)
• PRESERVE: Spatial depth and perspective accuracy
• ❌ FORBIDDEN: Skin texture algorithms on BUILDING surfaces
• ❌ FORBIDDEN: Portrait lighting patterns (Rembrandt, Loop)
• ❌ FORBIDDEN: Bokeh blur on structural elements
```

#### Nature Material Physics (NOUVEAU)
```typescript
🏞️ NATURE-SPECIFIC PHYSICS v7.4.1:
• PROJECT: Natural textures (bark, leaves, rocks, water, sand, grass)
• PRESERVE: Organic patterns and fractal irregularities
• ENHANCE: Natural light interactions (leaf SSS, water caustics, grass detail)
• PRESERVE: Atmospheric perspective (distant objects cooler/hazier)
• ❌ FORBIDDEN: Skin texture algorithms on NATURAL elements
• ❌ FORBIDDEN: Over-sharpening (unnatural HDR look)
```

### Catégories Détectées

| Catégorie | Keywords de Détection |
|-----------|----------------------|
| **Architecture** | architecture, interior, intérieur, real estate, immobilier, building, room, exterior |
| **Nature** | nature, landscape, paysage, outdoor, forest, beach, mountain |

### Résultat v7.4.1

| Module | Architecture | Nature | Animal | Food | Product |
|--------|-------------|--------|--------|------|---------|
| Lighting | ✅ Architectural | ✅ Natural Outdoor | ✅ Pet/Animal | ✅ Food Photography | ✅ Product Studio |
| Color Palettes | ✅ Derivative | ✅ Derivative | ✅ Derivative | ✅ Derivative | ✅ Derivative |
| Material Physics | ✅ v7.4.1 | ✅ v7.4.1 | ✅ OK | ✅ OK | ✅ OK |

**Couverture Creative Mode: 100%**

---

## 🏆 v7.4.0 GOLDEN MASTER - 100% Architectural Perfection

### Objectif
Atteindre 100% de perfection architecturale en corrigeant les 4 gaps identifiés par l'AUDIT FINAL.

### Résumé des Corrections

| Métrique | Avant (v7.3.0) | Après (v7.4.0) |
|----------|----------------|----------------|
| Couverture Matricielle | 90% | **100%** |
| Conflits Détectés | 3 | **0** |
| Fichiers Zombies | 1 | **0** |
| Flux Single Source | ✅ | ✅ |

### Action 1: ZOMBIE CLEANUP

**Fichier supprimé**: `supabase/functions/_shared/aspectWeightsMatrix.ts`

| Métrique | Valeur |
|----------|--------|
| Imports trouvés | 0 |
| Références trouvées | 0 |
| Lignes supprimées | 119 |
| Impact | Aucun - code mort |

### Action 2: OUTFIT CENTRALIZATION + FRAMING GUARD

**Problème résolu**: Double injection (Outfit vs Zone System) + Framing Mismatch (Face + Blazer)

**Solution**: Centraliser `getOutfitDirective()` dans `creativeZoneSystem.ts` avec Framing Guard.

#### Migration de Code
| Source | Destination | Raison |
|--------|-------------|--------|
| `derivativeConstraints.ts:1711-1858` | `creativeZoneSystem.ts:1394-1617` | Éliminer double injection |

#### Framing Guard Logic (NOUVEAU)
```typescript
// Si framing === 'face-only', l'IA ne doit PAS essayer de dessiner un costume
if (isFaceOnly) {
  return {
    directive: "FOCUS: Collar/neckline only. No outfit change below neck.",
    framingGuardActive: true
  };
}
```

#### Nouvelle Signature de Fonction
```typescript
// AVANT (v7.3.0)
getOutfitDirective(derivative: string): OutfitDirective

// APRÈS (v7.4.0)
getOutfitDirective(derivative: string, framingType?: FramingType): OutfitDirective
```

#### Imports Mis à Jour (enhance-image/index.ts)
```typescript
// AVANT
import { getFramingConstraint, getCompositionRules, getOutfitDirective } from "../_shared/derivativeConstraints.ts";

// APRÈS
import { getFramingConstraint, getCompositionRules } from "../_shared/derivativeConstraints.ts";
import { getOutfitDirective, buildOutfitPromptSection } from "../_shared/creativeZoneSystem.ts";
```

### Action 3: ARCHITECTURE LIGHTING SUPPORT

**Problème résolu**: Architecture recevait "Generic Object Light" au lieu d'un éclairage spécialisé.

**Solution**: Ajouter branche dédiée dans `getNonHumanLightingSetup()`.

#### Nouveau Setup: Architectural Light
```typescript
{
  name: 'Architectural Light',
  keyLight: {
    position: 'Golden Hour Angle (low horizon) or Window Light',
    quality: 'Long shadows emphasizing structure and texture',
    temperature: 'Warm 4500K for exterior, Neutral 5600K for interior'
  },
  fillLight: 'Natural ambient bounce from sky/walls',
  rimLight: 'Edge light for architectural line definition'
}
```

#### Catégories Couvertes
| Catégorie | Match Keywords |
|-----------|---------------|
| Architecture | architecture, interior, intérieur, real estate, immobilier, building, room, exterior, extérieur |

### Action 4: NATURE/ANIMAL DERIVATIVE ROUTING

**Problème résolu**: Non-humains ignoraient les derivatives (Wedding, Party) et recevaient un fallback générique.

**Solution**: Routing contextuel complet pour TOUTES les catégories non-humaines.

#### Nouvelles Combinaisons (derivativeColorPalettes.ts)

| Category | Derivative | Palette Résultante |
|----------|------------|-------------------|
| **Nature** | Wedding | Garden Wedding (Soft Floral) |
| **Nature** | Party | Cocktail Chic |
| **Nature** | Dating | Golden Hour Romance |
| **Nature** | Vacation | Tropical Paradise |
| **Animal** | Wedding | Romantic Wedding (Pet in ceremony) |
| **Animal** | Party | Golden Celebration |
| **Animal** | Dating | Soft Coral (Cute pet vibes) |
| **Animal** | Vacation | Tropical Paradise |
| **Architecture** | Wedding | Evening Elegance |
| **Architecture** | Vacation | Mediterranean Dream |
| **Architecture** | Professional | Sleek Minimalist |
| **Food** | Wedding | Romantic Wedding |
| **Food** | Party | Golden Celebration |
| **Product** | Wedding | Evening Elegance |
| **Product** | Party | Vibrant Party |

### Fichiers Modifiés (v7.4.0)

| Fichier | Lignes | Modification |
|---------|--------|--------------|
| `aspectWeightsMatrix.ts` | -119 | **SUPPRIMÉ** |
| `creativeZoneSystem.ts` | +259 | Phase 7: Outfit Directive + buildOutfitPromptSection |
| `derivativeColorPalettes.ts` | +83 | Routing Nature/Animal/Architecture par derivative |
| `derivativeConstraints.ts` | -152 | Outfit retiré (migré vers creativeZoneSystem) |
| `enhance-image/index.ts` | +12 | Imports + Framing Guard integration |

### Matrice de Couverture Finale

```
              subtle   balanced   intense
              ────────────────────────────
Human          ✅        ✅         ✅
Animal         ✅        ✅         ✅
Food           ✅        ✅         ✅
Product        ✅        ✅         ✅
Nature         ✅        ✅         ✅
Architecture   ✅        ✅         ✅   (NEW: Architectural Light)
```

### Conflits Résolus

| Conflit | Localisation | Solution |
|---------|--------------|----------|
| Double Injection Outfit | enhance-image:1272-1280 | Centralisation dans creativeZoneSystem |
| Framing vs Outfit Mismatch | enhance-image:935 vs 1272 | Framing Guard dans getOutfitDirective |
| Zone RGB vs Color Overlap | promptGenerator:817-822 | Harmonisation couleurs (plus de duplication) |

### Audit Final

| Critère | Résultat |
|---------|----------|
| Zombies | 0 ✅ |
| Conflits | 0 ✅ |
| Couverture | 100% ✅ |
| TypeScript | Compile sans erreur ✅ |

---

## 🆕 v7.3.0 PURGE FINALE - Single Source of Truth

### Objectif
Éliminer les "Monstres de Frankenstein" (prompts redondants, code legacy, hallucinations contextuelles).

### Changements Majeurs

#### 1. SUPPRESSION CODE LEGACY (promptGenerator.ts)
| Élément | Action | Raison |
|---------|--------|--------|
| `CREATIVE_PHOTOREALISM_DIRECTIVE` | PURGED | Remplacé par Creative Engine 3-Motor |
| `CREATIVE_OSTEOLOGICAL_ANCHORS` | PURGED | Remplacé par `antiSiblingRules` centralisé |
| `CREATIVE_TRANSFORM_SCOPES[].photorealismDirective` | Vidé | Creative Engine gère |
| `CREATIVE_TRANSFORM_SCOPES[].osteologicalAnchors` | Vidé | antiSiblingRules gère |

#### 2. FIX YEUX (IRIS SAFETY)
| Avant | Après |
|-------|-------|
| "Replace existing iris catchlights" | "ADD environment reflection on TOP of iris" |
| ❌ Causait changement couleur yeux | ✅ Préserve couleur iris |

**Nouveau texte**: `CATCHLIGHT UPDATE v7.3.0 (Additive, NOT Destructive)`

#### 3. OUTFIT DIRECTIVE DYNAMIQUE (derivativeConstraints.ts)
Nouvelle fonction `getOutfitDirective(derivative)`:
| Derivative | Outfit Directive |
|------------|------------------|
| Vacation/Beach | Summer casual, linen, NO SUITS |
| LinkedIn/Professional | Blazer, structured, polished |
| Dating | Smart casual, approachable |
| Wedding | Formal event wear |

#### 4. ASSEMBLAGE variantPrompt PURIFIÉ (enhance-image/index.ts)

**FAITHFUL MODE** (inchangé):
```
LOCKS → zoneSystemPrefix → coherentPrompt → signatureBlend
```

**CREATIVE MODE** (purifié):
```
creativeEngine.fullDirective → outfitDirective → coherentPrompt → safety
```

**PHASES DÉSACTIVÉES pour Creative**:
- ❌ PHASE 4 (contextualEnrichment) → Creative Engine gère
- ❌ PHASE 4.2 (Background Color Grading) → Creative Engine gère
- ❌ PHASE 4.5 sections A, B, D → Creative Engine gère
- ❌ PLAN E → Creative Engine gère
- ✅ PHASE 4.5 section C (Posture Correction) → Gardée (permission grant)

### Fichiers Modifiés
| Fichier | Modifications |
|---------|---------------|
| `promptGenerator.ts` | Legacy constants supprimées, IRIS CATCHLIGHT v7.3.0 |
| `derivativeConstraints.ts` | +getOutfitDirective() function |
| `enhance-image/index.ts` | Assemblage purifié, PHASES conditionnées |

### Audit
- Incohérences: 0
- Conflits: 0
- Duplications: 0
- TypeScript: ✅ Compile sans erreur

---

## ⛔⛔⛔ ZONES CRITIQUES PROTÉGÉES - LIRE AVANT TOUTE MODIFICATION ⛔⛔⛔

### 🎨 CREATIVE MODE - ZONE ULTRA-SENSIBLE

```
╔══════════════════════════════════════════════════════════════════════════════╗
║  ⚠️⚠️⚠️  ATTENTION MAXIMALE - CREATIVE MODE  ⚠️⚠️⚠️                          ║
║                                                                              ║
║  AVANT DE TOUCHER À UN SEUL CHEVEU DU SYSTÈME CREATIVE:                     ║
║                                                                              ║
║  1️⃣  DEMANDER CONFIRMATION À L'UTILISATEUR                                  ║
║  2️⃣  ATTENDRE SA RÉPONSE                                                    ║
║  3️⃣  DEMANDER UNE DEUXIÈME FOIS SI VRAIMENT SÛR                             ║
║  4️⃣  ATTENDRE SA RÉPONSE                                                    ║
║  5️⃣  SEULEMENT ALORS, PROCÉDER AVEC EXTRÊME PRUDENCE                        ║
║                                                                              ║
║  L'intelligence dynamique de Creative mode est FRAGILE.                      ║
║  Une seule modification mal placée peut DÉTRUIRE:                            ║
║  - Les noms de recettes dynamiques                                           ║
║  - Les combinaisons contextuelles uniques                                    ║
║  - L'adaptation aux derivatives (LinkedIn, Vacances, Dating...)              ║
║                                                                              ║
║  FICHIERS CONCERNÉS:                                                         ║
║  - goldenMasterPrompt.ts (buildRecipeGenerationGuidelines)                   ║
║  - goldenMasterPrompt.ts (buildExampleOutput)                                ║
║  - contextualDerivatives.ts                                                  ║
║  - enhance-image/index.ts (sections Creative mode)                           ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

### 🔒 FAITHFUL MODE - ZONE ULTRA-SENSIBLE

```
╔══════════════════════════════════════════════════════════════════════════════╗
║  ⚠️⚠️⚠️  ATTENTION MAXIMALE - FAITHFUL MODE  ⚠️⚠️⚠️                          ║
║                                                                              ║
║  AVANT DE TOUCHER À UN SEUL CHEVEU DU SYSTÈME FAITHFUL:                     ║
║                                                                              ║
║  1️⃣  DEMANDER CONFIRMATION À L'UTILISATEUR                                  ║
║  2️⃣  ATTENDRE SA RÉPONSE                                                    ║
║  3️⃣  DEMANDER UNE DEUXIÈME FOIS SI VRAIMENT SÛR                             ║
║  4️⃣  ATTENDRE SA RÉPONSE                                                    ║
║  5️⃣  SEULEMENT ALORS, PROCÉDER AVEC EXTRÊME PRUDENCE                        ║
║                                                                              ║
║  Le système PRO RETOUCHING de Faithful mode est CRITIQUE.                    ║
║  Une seule modification mal placée peut DÉTRUIRE:                            ║
║  - Les techniques Luminosity Masking / Dodge & Burn                          ║
║  - La colorimétrie zone-based (V1-V4 signatures)                             ║
║  - L'alignement signatureBlend                                               ║
║  - La qualité professionnelle des rendus                                     ║
║                                                                              ║
║  FICHIERS CONCERNÉS:                                                         ║
║  - promptGenerator.ts (signatureBlend)                                       ║
║  - universalMatrix.ts (strength values, biometric anchors)                   ║
║  - enhance-image/index.ts (LIGHT_BEHAVIOR_PREFIX_FAITHFUL)                   ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

### 🚨 RÈGLE D'OR: DOUBLE CONFIRMATION OBLIGATOIRE

Avant TOUTE modification touchant Creative OU Faithful:
1. **Question 1**: "Je vais modifier [X] qui affecte [Creative/Faithful]. Es-tu sûr?"
2. **Question 2**: "Confirmation finale: cette modification peut impacter [conséquences]. On y va?"

**INTERDIT**: Modifier ces systèmes sans les deux confirmations explicites.

---

### 📍 OÙ DOCUMENTER LES MODIFICATIONS (RÉFÉRENCE RAPIDE)

| Mode | Section dans ce document | Fichiers concernés |
|------|-------------------------|-------------------|
| **FAITHFUL** | `#### FAITHFUL MODE = SIGNATURE BLEND` (~ ligne 232) | `promptGenerator.ts` (getSignatureBlend, Zone System) |
| **CREATIVE** | `#### CREATIVE MODE = MODULATED TRANSFORM SCOPES` (~ ligne 245) | `promptGenerator.ts` (Creative scopes, directives) |
| **IRIS/YEUX** | Sous section v6.9.2 dans CREATIVE MODE | `promptGenerator.ts` (irisCatchlightDirective) |
| **COLOR PALETTES** | Sous section v6.9.3 dans CREATIVE MODE | `derivativeColorPalettes.ts` (Dynamic Color Harmony) |
| **ZONE SYSTEM** | `#### 1. ZONE-BASED COLORIMETRY` (~ ligne 163) | `promptGenerator.ts` (zone signatures V1-V4) |
| **SEMANTIC LIGHTING** | `#### 2. SEMANTIC RELIGHTING` (~ ligne 203) | `promptGenerator.ts` (lighting matrices) |
| **CREATIVE ENGINE v2.0** | Sous section v7.0.0 | `promptGenerator.ts` (3-Motor Architecture) |
| **MOTOR SUBTLE** | Sous section v7.0.0 | `promptGenerator.ts` (buildCreativeMotorSubtle) |
| **MOTOR BALANCED** | Sous section v7.0.0 | `promptGenerator.ts` (buildCreativeMotorBalanced) |
| **MOTOR INTENSE** | Sous section v7.0.0 | `promptGenerator.ts` (buildCreativeMotorIntense) |
| **CREATIVE ZONES** | Sous section v6.9.5 Phase 3 | `creativeZoneSystem.ts` (SOURCE/RECEIVER/REFLECTIVE/TRANSMISSIVE) |
| **CREATIVE LIGHTING** | Sous section v6.9.5 Phase 4 | `creativeZoneSystem.ts` (Semantic Lighting Engine) |

---

## 🆕 GOLDEN MASTER v6.6.0 - PRO RETOUCHING UNLOCKED

### Changements majeurs

#### 1. STRENGTH VALUES DÉBRIDÉES (Faithful Mode)

**Avant (v6.5.x)** - Trop conservateur, frustration utilisateur ("pas assez de différence"):
| Intensité | Strength | Problème |
|-----------|----------|----------|
| Subtle | 0.35 | Changement invisible |
| Balanced | 0.45 | Amélioration minimale |
| Intense | 0.50 | Encore trop timide |

**Après (v6.6.0)** - PRO RETOUCHING avec sécurités biométriques:
| Intensité | Strength | Sécurité |
|-----------|----------|----------|
| Subtle | **0.38** (+0.03) | Osteological Anchors |
| Balanced | **0.48** (+0.03) | Texture-Aware Separation |
| Intense | **0.58** (+0.08) | Full Biometric Lock |

**Justification scientifique**: Les études sur img2img (SDXL, Flux) montrent que jusqu'à strength=0.58, la structure géométrique est préservée à >95%. La sécurité est assurée par les **OSTEOLOGICAL ANCHORS** (prompts biométriques), pas seulement par des caps.

#### 2. OSTEOLOGICAL ANCHORS (Nouvelle Protection Biométrique)

Remplacement de la "Protection Globale" par la "Protection Structurelle":

```
🦴 OSTEOLOGICAL ANCHOR (MANDATORY):
• LOCK: Zygomatic arch width (cheekbone distance)
• LOCK: Mandibular angle (jawline shape)
• LOCK: Nasal bridge width and dorsum profile
• LOCK: Orbital bone structure (eye socket shape)
• LOCK: Interpupillary distance (IPD) - PIXEL-PERFECT
• LOCK: Canthal tilt (eye angle) - DO NOT MODIFY
• LOCK: Philtrum length and width
• LOCK: Ear position and shape
```

#### 3. TEXTURE-AWARE FREQUENCY SEPARATION

Logique de "Texture-Aware Denoising" dans les prompts:
- **Préserver**: Macro-pores (>0.5mm) = Marqueurs d'identité
- **Lisser**: Micro-rugosité (<0.3mm) = Bruit numérique/mauvaise lumière
- **Sacré**: Grains de beauté, taches de rousseur = Biométrique

#### 4. LIGHT BEHAVIOR PREFIX (Remplace COLORIMETRY_PREFIX)

**Problème v6.5.x**: Les variantes V1-V4 se différenciaient uniquement par la teinte (warm/cool), ce qui créait des résultats trop similaires.

**Solution v6.6.0**: Différenciation par **COMPORTEMENT LUMINEUX** (pas juste couleur):

| Variante | Light Behavior | Color Tendency | Résultat |
|----------|----------------|----------------|----------|
| V1 | Soft Beauty (Softbox) | Golden Warmth | Flatteur, approachable |
| V2 | Sculpted Drama (Hard Light) | Cool Editorial | Harcourt/Vogue |
| V3 | Rim & Glow (Backlit) | Natural Vibrant | Fashion, mémorable |
| V4 | Natural Window | Technical Polish | Authentique, honnête |

**Fichier modifié**: `enhance-image/index.ts` → `LIGHT_BEHAVIOR_PREFIX_FAITHFUL`

#### 5. Fichiers modifiés

| Fichier | Changement |
|---------|------------|
| `universalMatrix.ts` | Strength values 0.38/0.48/0.58 + Osteological Anchors |
| `enhance-image/index.ts` | LIGHT_BEHAVIOR_PREFIX_FAITHFUL (remplace COLORIMETRY) |

---

## 📜 HISTORIQUE - GOLDEN MASTER v6.4.11 - DYNAMIC RECIPE NAMES RESTORED

### Problème résolu

La section "4 RECIPE STRUCTURE" dans `buildRecipeGenerationGuidelines()` **FORÇAIT** Gemini à aligner les recettes sur des philosophies PRO RETOUCHING:
- Recipe 0 → "THE PURIST" (Texture/Sharpness)
- Recipe 1 → "THE SCULPTOR" (Lighting/Volume)
- Recipe 2 → "THE EDITORIAL" (Color/Mood)
- Recipe 3 → "THE CORRECTOR" (Problem-solving)

Cela **DÉTRUISAIT** l'intelligence dynamique de Creative mode qui devait générer des noms contextuels.

### Symptômes observés

Au lieu de noms dynamiques comme:
- "Golden Hour Cinématique" (pour Vacances)
- "Pro LinkedIn Portrait" (pour LinkedIn)
- "Séduction Naturelle" (pour Dating)

Le système générait des noms techniques forcés:
- "Netteté Optimale"
- "Éclairage Volumétrique"
- "Ambiance Colorée"

### Solution appliquée

1. **SUPPRIMÉ**: Section "4 RECIPE STRUCTURE" (lignes 1498-1537)
2. **RESTAURÉ**: Exemples originaux neutres permettant liberté à Gemini:
   - FR: "Lumière Naturelle", "Contraste Pro", "Profondeur Optique", "Clarté Optique"
   - EN: "Natural Light", "Pro Contrast", "Optical Depth", "Optical Clarity"

### Fichier modifié

| Fichier | Fonction | Modification |
|---------|----------|--------------|
| `goldenMasterPrompt.ts` | `buildRecipeGenerationGuidelines()` | Suppression section 4 RECIPE STRUCTURE |
| `goldenMasterPrompt.ts` | `buildExampleOutput()` | Restauration exemples originaux |

### Leçon apprise

**NE JAMAIS** ajouter de structure forcée pour les recettes sans:
1. Vérifier si ça affecte Creative mode
2. Demander confirmation 2 fois à l'utilisateur
3. Tester que les noms restent dynamiques

---

## 🆕 GOLDEN MASTER v6.4.10 - MODE-SPECIFIC PROMPT ARCHITECTURE (Fusion v4.2)

### Problème résolu

**signatureBlend** (philosophy + technicalDirectives) était appliqué aux DEUX modes, alors qu'il était conçu **EXCLUSIVEMENT** pour Faithful mode.

Creative mode recevait des instructions PRO RETOUCHING (Luminosity Masking, Dodge & Burn, zone-based colorimetry) qui **bridaient les combinaisons dynamiques**.

### Cause racine identifiée

Dans `enhance-image/index.ts` ligne 1169, le prompt était assemblé ainsi:
```typescript
variantPrompt = colorimetryPrefix + coherentPrompt + signatureBlend.philosophy + signatureBlend.technicalDirectives
```

**Peu importe le mode**, signatureBlend était toujours inclus. Or:
- `signatureBlend.philosophy` = PRO TECHNIQUES (Luminosity Masking, Dodge & Burn) → Faithful only
- `signatureBlend.technicalDirectives` = Zone-based colorimetry → Faithful only

### Solution: Fusion Architecture v4.2 (Mode-Specific Prompts)

```
AVANT (v6.4.9):                              APRÈS (v6.4.10):
┌────────────────────────────────────┐       ┌────────────────────────────────────────┐
│ TOUS LES MODES:                    │       │ FAITHFUL MODE (PRO RETOUCHING):        │
│ colorimetryPrefix (conditionnel)   │       │ ├── colorimetryPrefix                  │
│ + coherentPrompt                   │       │ ├── coherentPrompt                     │
│ + signatureBlend.philosophy   ← ❌ │       │ ├── signatureBlend.philosophy          │
│ + signatureBlend.technicalDir ← ❌ │       │ └── signatureBlend.technicalDirectives │
│ + derivativePrompt                 │       ├────────────────────────────────────────┤
└────────────────────────────────────┘       │ CREATIVE MODE (CONTEXTUAL TRANSFORM):  │
                                             │ ├── coherentPrompt (Gemini dynamique)  │
                                             │ ├── safety modifiers                   │
                                             │ └── derivativePrompt (contextual)      │
                                             │     PAS de signatureBlend!             │
                                             └────────────────────────────────────────┘
```

### Architecture des Prompts par Mode

#### FAITHFUL MODE = PRO RETOUCHING (signatureBlend)

| Composant | Source | Rôle |
|-----------|--------|------|
| `colorimetryPrefix` | enhance-image | Couleur FIXE en TÊTE (V1-V4 signatures) |
| `coherentPrompt` | Gemini via goldenMasterPrompt | Direction spécifique à l'image |
| `signatureBlend.philosophy` | promptGenerator | PRO TECHNIQUES (Luminosity Masking, Dodge & Burn, etc.) |
| `signatureBlend.technicalDirectives` | promptGenerator | Zone-based colorimetry + technical stacks |

#### CREATIVE MODE = MODULATED TRANSFORM SCOPES (v6.9.2)

| Composant | Source | Rôle |
|-----------|--------|------|
| `getModulatedCreativeScope()` | promptGenerator (v6.9.1) | **MATRICE DYNAMIQUE** - intensity × category × framing |
| `creativeScopeDirective` | promptGenerator | Différenciation des 4 variantes + permissions remappées |
| `coherentPrompt` | Gemini via goldenMasterPrompt | Combinaisons dynamiques, noms uniques |
| `derivativePrompt` | contextualDerivatives | LinkedIn/Dating/Vacation transformations |

**v6.9.1 MATRICE DYNAMIQUE (Intensity × Category × Framing)**:

Les scopes sont maintenant **calculés dynamiquement** selon 3 facteurs:

**1. MODULATION PAR INTENSITÉ**:
| Intensity | Effet sur Scope |
|-----------|-----------------|
| subtle | Downgrade (C4→C2, C3→C1): Pose, Composition, Expression bloqués |
| balanced | Comportement normal |
| intense | Permissions maximales débloquées |

**2. REMAPPING PAR CATÉGORIE**:
| Category | Clothing → | Expression → | Pose → |
|----------|------------|--------------|--------|
| Human | CLOTHING | EXPRESSION | POSE |
| Food | PLATING/DISHWARE | GARNISH/STYLING | COMPOSITION/ANGLE |
| Product | PRESENTATION/PACKAGING | ARRANGEMENT/PROPS | COMPOSITION/ANGLE |
| Architecture | STAGING/DECOR | LIGHTING/AMBIANCE | PERSPECTIVE/ANGLE |
| Animal | ACCESSORIES/PROPS | EXPRESSION/GAZE | POSE/POSITION |

**3. OVERRIDE PAR FRAMING**:
| Framing | Effet |
|---------|-------|
| face-only | Bloque POSE et CLOTHING (corps non visible) |
| upper-body | POSE limité au haut du corps |
| full-body | Toutes permissions autorisées |

**PHOTOREALISM ENFORCEMENT** (tous les scopes):
- Pas de filtres Instagram/VSCO
- Pas de color grading artificiel (teal-orange, lifted blacks)
- Préservation des textures de peau naturelles

**IDENTITY LOCKS** (catégories humaines - mêmes que Faithful):
- Zygomatic arch, Mandibular angle, Interpupillary distance
- Moles, freckles, birthmarks

---

### v6.9.2 - IRIS CATCHLIGHT SYNCHRONIZATION

**PROBLÈME RÉSOLU**: Quand le fond change (ex: cuisine → plage golden hour), les yeux du sujet reflètent encore l'éclairage original (néon blanc), ce qui crée un effet "photo composite" détectable inconsciemment.

**SOLUTION**: Directive `CREATIVE_IRIS_CATCHLIGHT_DIRECTIVE` injectée pour les catégories humaines.

**RÈGLES OBLIGATOIRES**:
| Type de fond | Catchlight attendu |
|--------------|-------------------|
| Sunset/Golden Hour | Reflet chaud orange/or à l'horizon |
| Studio/Office | Softbox rectangulaire ou fenêtre |
| Outdoor daylight | Reflet bleu-blanc du ciel, diffus naturel |
| Evening/Restaurant | Points lumineux chauds (bougies) |
| Beach/Tropical | Ciel bleu + highlight soleil vif |
| Urban/City | Sources artificielles mixtes, tons froids |

**TECHNIQUE**:
1. Identifier la source lumineuse DOMINANTE du nouveau fond
2. Remplacer les catchlights existants par le reflet approprié
3. Maintenir la TAILLE du catchlight proportionnelle à la distance de la source
4. Préserver la COULEUR et le DÉTAIL de l'iris (seul le reflet change)

**FICHIER MODIFIÉ**: `_shared/promptGenerator.ts`
- Nouvelle constante `CREATIVE_IRIS_CATCHLIGHT_DIRECTIVE` (lignes 143-164)
- Champ `irisCatchlightDirective` ajouté à `CreativeTransformScope` (ligne 83)
- Injection dans `buildCreativeScopeDirective()` pour catégories humaines (ligne 666)

---

### v6.9.3 - DERIVATIVE COLOR PALETTES (Dynamic Color Harmony)

**PROBLÈME RÉSOLU**: Les dérivés (LinkedIn, Dating, etc.) définissaient le sujet mais pas la palette. Les images étaient chromatiquement incohérentes avec le contexte.

**SOLUTION**: Nouveau fichier `derivativeColorPalettes.ts` avec logique d'ADAPTATION CHROMATIQUE.

**ARCHITECTURE**:
```
getColorPaletteDirective(derivative, category, skinTone, intensity)
    │
    ├── normalizeSkinToneBucket() → 'warm' | 'cool' | 'neutral'
    │
    ├── IF HUMAN (Color Theory):
    │   └── LinkedIn + Warm Skin → Teal (Complementary)
    │   └── LinkedIn + Cool Skin → Slate (Analogous)
    │   └── Dating → Always warm, adapted tint
    │
    ├── IF NON-HUMAN (Commercial Psychology):
    │   └── Food + Dating → Gourmet Warmth
    │   └── Product + LinkedIn → Sleek Minimalist
    │
    └── buildColorPaletteDirective() → HEX prompt string
```

**SKIN TONE BUCKETS**:
| Bucket | Keywords détectés |
|--------|-------------------|
| WARM | warm, golden, olive, yellow, brown, dark, tan, caramel, amber |
| COOL | cool, pink, rosy, pale, fair, porcelain, ivory |
| NEUTRAL | neutral, beige, medium, ou non détecté |

**PALETTES PAR DÉRIVÉ (HUMAINS)**:
| Dérivé | Warm Skin | Cool Skin | Neutral Skin |
|--------|-----------|-----------|--------------|
| LinkedIn | Teal #008080 (Comp.) | Slate #708090 (Ana.) | Navy #1E3A5F |
| Dating | Sunset #DD6B20 | Soft Coral #FC8181 | Golden #D69E2E |
| Vacation | Tropical Teal-Orange | Tropical Teal-Orange | Tropical Teal-Orange |

**FICHIER CRÉÉ**: `_shared/derivativeColorPalettes.ts`
- `normalizeSkinToneBucket()` - Normalise skin tone vers bucket
- `getDerivativeColorPalette()` - Logique principale
- `buildColorPaletteDirective()` - Génère le prompt HEX
- `getColorPaletteDirective()` - One-shot function pour enhance-image

---

### v6.9.4 - FAITHFUL MODE CRITICAL FIX (Pose Leak + Undefined Variable)

**PROBLÈMES RÉSOLUS**:
1. **Pose Leak**: Les instructions de pose Creative s'infiltraient dans Faithful mode
2. **Undefined Variable**: `colorimetryPrefix` était undefined dans le fallback path

**FICHIERS CORRIGÉS**:

| Fichier | Ligne | Bug | Fix |
|---------|-------|-----|-----|
| `contextualDerivatives.ts` | ~242 | `poseInstruction` généré sans vérifier `renderMode` | `renderMode === 'faithful' ? 'POSE: STRICTLY LOCKED...'` |
| `enhance-image/index.ts` | ~1346 | `colorimetryPrefix` undefined | Remplacé par `ZONE_SYSTEM_PREFIX_FAITHFUL[variantIndex]` |

**AVANT (Bug)**:
```typescript
// contextualDerivatives.ts - poseInstruction fuitait vers Faithful
const poseInstruction = isGroupCategory ? '...' : (intensityMode === 'intense' ? 'VERY DIFFERENT...' : ...);
```

**APRÈS (Fix)**:
```typescript
const poseInstruction = renderMode === 'faithful'
  ? 'POSE: STRICTLY LOCKED. COMPOSITION: PRESERVED.'
  : (isGroupCategory ? '...' : ...);
```

---

### v6.9.5 - CREATIVE ENGINE v1.0 (4-Phase Unified System)

**PROBLÈME RÉSOLU**: Le mode Creative manquait de cohérence physique (fond éclairé à gauche, visage éclairé à droite = effet collage).

**SOLUTION**: Unification de 4 phases dans un seul wrapper `buildCreativeEngine`.

#### ARCHITECTURE CREATIVE ENGINE

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        buildCreativeEngine()                             │
│                      promptGenerator.ts (WRAPPER)                        │
├─────────────────────────────────────────────────────────────────────────┤
│  1. SCOPE (Phase 1)        │ getModulatedCreativeScope()                 │
│     Permissions/Locks      │ buildCreativeScopeDirective()               │
│     Anti-Sibling Rules     │ CREATIVE_OSTEOLOGICAL_ANCHORS               │
├─────────────────────────────────────────────────────────────────────────┤
│  2. LIGHTING (Phase 4)     │ getCreativeLightingDirective()              │
│     Direction/Quality      │ Preserve / Enhance / Relight                │
│     Category Routing       │ Human → Portrait, Food → Commercial         │
├─────────────────────────────────────────────────────────────────────────┤
│  3. ZONES (Phase 3)        │ getCreativeZoneDirective()                  │
│     Physics Engine         │ SOURCE → RECEIVER → REFLECTIVE              │
│     Anti-Collage           │ Photometric Light Wrap                      │
├─────────────────────────────────────────────────────────────────────────┤
│  4. PALETTE (Phase 2)      │ getDerivativeColorPalette()                 │
│     Color Harmony          │ Skin tone adaptation                        │
│     RGB Anchors            │ buildColorPaletteDirective()                │
└─────────────────────────────────────────────────────────────────────────┘
```

#### PHASE 3: CREATIVE ZONE SYSTEM (creativeZoneSystem.ts)

**4 ZONES DE LUMIÈRE**:
| Zone | Éléments | Rôle |
|------|----------|------|
| `SOURCE` | Background, Lights | Émet la lumière principale, dicte la colorimétrie |
| `RECEIVER` | Skin, Solid Objects | Reçoit lumière et ombres (TEXTURE_ONLY pour peau) |
| `REFLECTIVE` | Eyes, Metal, Glass | Reflète SOURCE (catchlights synchro) |
| `TRANSMISSIVE` | Hair edges, Thin fabric | SSS/Rim Light anti-collage |

**INTÉGRITÉ PAR ZONE**:
```
PIXEL_LOCK → TEXTURE_ONLY → ADAPTIVE → FULL_FREEDOM
```

**PALETTES PAR DÉRIVÉ**:
| Dérivé | Palette | Mood |
|--------|---------|------|
| LinkedIn | Corporate Authority | Cool teal, trustworthy |
| Dating | Romantic Warmth | Golden hour, approachable |
| Vacation | Vibrant Adventure | Saturated, energetic |
| Casual | Natural Authentic | Balanced, effortless |

**SOURCE BEHAVIOR (Par intensité)**:
| Intensité | Action | Directive |
|-----------|--------|-----------|
| Subtle | ENHANCE | Clean background, no replacement |
| Balanced | TRANSFORM | Blur/grade, Atmospheric Isolation |
| Intense | REPLACE | New contextual environment |

#### PHASE 4: SEMANTIC LIGHTING ENGINE (creativeZoneSystem.ts)

**LIGHTING BEHAVIOR**:
| Intensité | Behavior | Description |
|-----------|----------|-------------|
| Subtle | PRESERVE | Keep existing light direction, polish only |
| Balanced | ENHANCE | Keep key light, add rim/fill, color grade |
| Intense | RELIGHT | Full creative freedom, match new background |

**DERIVATIVE LIGHTING SETUPS**:
| Dérivé | Setup | Key Light |
|--------|-------|-----------|
| LinkedIn | Corporate Softbox | 45° Front-Left, Neutral 5600K |
| Dating | Romantic Rembrandt | 45° Side, Warm 3200-4000K |
| Vacation | Natural Sunlight High-Key | High overhead, Daylight 5600K |
| Casual | Natural Window Light | Side window, Neutral 5000K |

**CATEGORY ROUTING (Anti-Rembrandt-sur-Pizza)**:
```typescript
if (isHumanCategory(category)) {
  return DERIVATIVE_LIGHTING[derivativeType]; // Portrait lighting
} else {
  return getNonHumanLightingSetup(category);  // Food/Product/Nature lighting
}
```

**NON-HUMAN LIGHTING**:
| Catégorie | Setup |
|-----------|-------|
| Food/Beverage | Side-back rim, Warm 4000K |
| Product | Large overhead softbox, Neutral 5600K |
| Nature/Landscape | Preserve natural sun position |
| Pet/Animal | Soft fur-flattering light |

#### ANTI-SIBLING RULES (CREATIVE_OSTEOLOGICAL_ANCHORS)

Ajoutées dans v6.9.5 pour renforcer la préservation d'identité:
```
🛡️ ANTI-SIBLING RULES (Identity vs Fake):
• Preserve natural facial ASYMMETRY (eye height, mouth tilt)
• Perfect symmetry = FAKE identity
• Project ORIGINAL skin details onto new geometry
• Do NOT generate synthetic skin
• Synthetic skin = Sibling effect = FAILURE
```

#### FICHIERS CRÉÉS/MODIFIÉS (v6.9.5)

| Fichier | Lignes | Modification |
|---------|--------|--------------|
| `_shared/creativeZoneSystem.ts` | 1-1077 | **NOUVEAU** - Zone System + Semantic Lighting Engine |
| `_shared/promptGenerator.ts` | 25-36 | Imports creativeZoneSystem + derivativeColorPalettes |
| `_shared/promptGenerator.ts` | 132-164 | CREATIVE_OSTEOLOGICAL_ANCHORS enrichi (Anti-Sibling) |
| `_shared/promptGenerator.ts` | 691-813 | **NOUVEAU** - buildCreativeEngine() WRAPPER |
| `enhance-image/index.ts` | 8 | Import buildCreativeEngine |
| `enhance-image/index.ts` | 1263-1291 | Utilise buildCreativeEngine (remplace 50+ lignes) |
| `enhance-image/index.ts` | 1345-1361 | Fallback path avec buildCreativeEngine |

#### LOGS DE DIAGNOSTIC (v6.9.5)

```
[CreativeEngine] 🎨 Built engine for variant 0: linkedin @ balanced
[CreativeEngine] 📊 Scope: Conservative Transform, Lighting: well_lit
[Variant 0] 🎨 CREATIVE ENGINE v1.0: Full 4-phase stack
[Variant 0] 📊 Derivative: linkedin | Intensity: balanced | Lighting: well_lit
```

---

### v7.0.0 - CREATIVE ENGINE v2.0 (3-Motor Architecture)

**PROBLÈME RÉSOLU**: Le Creative Engine v1.0 était monolithique - mêmes directives pour toutes les intensités.

**SOLUTION**: Architecture 3-Moteurs où chaque intensité a son propre moteur spécialisé.

#### ARCHITECTURE 3-MOTEURS

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        buildCreativeEngine()                             │
│                      promptGenerator.ts (ROUTER)                         │
├─────────────────────────────────────────────────────────────────────────┤
│  switch(intensity) {                                                     │
│    case 'subtle':   → buildCreativeMotorSubtle()   "The Glow Up"        │
│    case 'balanced': → buildCreativeMotorBalanced() "The Editorial"      │
│    case 'intense':  → buildCreativeMotorIntense()  "The Director"       │
│  }                                                                       │
├─────────────────────────────────────────────────────────────────────────┤
│  Each motor calls: Scope + Lighting + Zones + Palette modules            │
│  + adds its own intensity-specific directives                            │
└─────────────────────────────────────────────────────────────────────────┘
```

#### MOTOR 1: SUBTLE - "The Glow Up" (0.45 Strength) - v7.2.0 lowered to prevent hallucinations

| Directive | Description |
|-----------|-------------|
| SKIN (Frequency Separation) | Smooth LOW-FREQ, preserve HIGH-FREQ (pores intact) |
| LIGHT (Micro Dodge & Burn) | Subtle catchlight, gentle highlight boost |
| LOCKS | BACKGROUND_LOCK, OUTFIT_LOCK, POSE_LOCK, EXPRESSION_LOCK |
| RESULT | "A better lit, better captured version of the SAME moment" |

#### MOTOR 2: BALANCED - "The Editorial" (0.65 Strength)

| Directive | Description |
|-----------|-------------|
| STYLE (Texture Upscaling) | Basic cotton → Premium weave appearance |
| POSTURE (Structural Correction) | Straighten spine, relax shoulders, elongate neck |
| DEPTH (85mm f/1.8 Optical) | Natural bokeh, subject isolation |
| IDENTITY (Anti-Sibling) | Preserve natural facial ASYMMETRY |
| RESULT | "Magazine-worthy version that is UNMISTAKABLY the same person" |

#### MOTOR 3: INTENSE - "The Director" (0.85 Strength)

| Directive | Description |
|-----------|-------------|
| INTEGRATION (Photometric Light Wrap) | Background light spills onto subject edges |
| EYES (Catchlight Synchronization) | Update iris reflections to match new environment |
| GENERATION (Anatomical Infilling) | Generate missing limbs/torso with perfect proportions |
| HAIR (Transmissive Physics) | Light passes through hair edges - no hard cutout |
| IDENTITY (Anti-Sibling) | Project ORIGINAL skin details onto new geometry |
| PHYSICS (Material Rules) | Shadow stays shadow, correct reflections |
| RESULT | "Cinematic transformation that could NOT be another person" |

#### NON-HUMAN ROUTING (Intense Motor)

Pour les catégories non-humaines (Food, Product), le moteur Intense applique:
- MATERIAL_PHYSICS au lieu de BIOMETRIC (Glass, Metal, Fresnel)
- COMMERCIAL_LIGHTING au lieu de Portrait lighting

#### FICHIERS MODIFIÉS (v7.0.0)

| Fichier | Lignes | Modification |
|---------|--------|--------------|
| `_shared/promptGenerator.ts` | 703-997 | **NOUVEAU** - 3 Motor functions + MotorOutput interface |
| `_shared/promptGenerator.ts` | 1032-1092 | buildCreativeEngine refactorisé en ROUTER |
| `enhance-image/index.ts` | 827-842 | renderingModeModifiers['creative'] simplifié |
| `enhance-image/index.ts` | 1242-1249 | Comments mis à jour pour v2.0 |
| `enhance-image/index.ts` | 1267, 1338 | Logs mis à jour pour v2.0 |

#### LEGACY PURGE (v7.0.0)

Blocs supprimés/simplifiés:
- `renderingModeModifiers['creative']`: 45 lignes → 15 lignes (motor handles details)
- Les directives détaillées sont maintenant dans les motors, pas hardcodées

#### LOGS DE DIAGNOSTIC (v7.0.0)

```
[CreativeEngine] 🚀 MOTOR: "The Editorial" (balanced) for variant 0
[CreativeEngine] 🎯 Target Strength: 0.65 | Derivative: linkedin | Lighting: well_lit
[Variant 0] 🎨 CREATIVE ENGINE v2.0: 3-Motor Architecture
```

---

### Fichiers modifiés (v6.9.1)

| Fichier | Lignes | Modification |
|---------|--------|--------------|
| `_shared/promptGenerator.ts` | 213-505 | **NOUVEAU** - ModulatedCreativeScope + getModulatedCreativeScope() |
| `_shared/promptGenerator.ts` | 516-639 | buildCreativeScopeDirective() avec permissions remappées |
| `enhance-image/index.ts` | 1275-1295 | Utilise getModulatedCreativeScope(variant, intensity, category, framing) |
| `enhance-image/index.ts` | 1348-1363 | Fallback path avec modulation aussi |

### Logs de diagnostic (v6.9.1)

```
[ModulatedScope] 🎯 Calculating scope: variant=0, intensity=subtle, category="Food/Beverage", framing="full-image"
[ModulatedScope] 📦 Category type: food
[IntensityMod] ⚡ SUBTLE: Variant 0 unchanged
[ModulatedScope] ✅ Final: BG:true PLATING/DISHWARE:false GARNISH/STYLING:false COMPOSITION/ANGLE:false

[Variant 0] 🎨 CREATIVE MODE v6.9.1: "Conservative Transform" (food)
[Variant 0] 🎨 Scope: PLATING/DISHWARE:false GARNISH/STYLING:false COMPOSITION/ANGLE:false
[Variant 0] 📊 Modulations: intensity=false category=true framing=false
```

### Impact

| Mode | Avant v6.4.10 | Après v6.4.10 |
|------|---------------|---------------|
| **Faithful** | PRO RETOUCHING ✅ | Inchangé ✅ |
| **Creative** | Bridé par signatureBlend ❌ | Libéré - combinaisons dynamiques ✅ |

---

## 📜 GOLDEN MASTER v6.4.9 - MODE-AWARE COLORIMETRY (Fusion v4.1)

### Problèmes résolus:

1. **Mode Creative cassé** → COLORIMETRY_PREFIX s'appliquait à TOUS les modes
2. **V1-V4 en Creative avaient des signatures Faithful** → Séparation mode Faithful/Creative
3. **Variantes pas assez différenciées** → Enrichissement Plan C "Hybrid Expert"

### Cause racine identifiée

Le COLORIMETRY_PREFIX ajouté en v6.4.8 s'appliquait indistinctement à Faithful ET Creative mode, alors que Creative mode devrait avoir une liberté artistique totale sur les couleurs.

### Solution: Fusion Architecture v4.1 (Mode-Aware Colorimetry)

```
AVANT (v6.4.8):                           APRÈS (v6.4.9):
┌───────────────────────────────┐         ┌─────────────────────────────────────┐
│ COLORIMETRY PREFIX            │ ← TOUS  │ IF (mode === 'faithful'):           │
│ (appliqué à Faithful + Creative)        │   → COLORIMETRY PREFIX enrichi      │
└───────────────────────────────┘         │ ELSE (mode === 'creative'):         │
                                          │   → Pas de prefix (liberté AI)      │
                                          └─────────────────────────────────────┘
```

### Plan C "Hybrid Expert" - Colorimetry Prefixes enrichis (Faithful ONLY)

| Variante | VISUAL REFERENCE | ZONE-BASED SPLIT TONING | FORBIDDEN |
|----------|------------------|-------------------------|-----------|
| **V1 Golden Warmth** | Golden hour, luxury brand | Shadows: warm orange +15-25%, Highlights: soft cream | Global orange filter, orange skin |
| **V2 Cool Editorial** | Vogue/GQ covers, high-fashion | Shadows: teal +10-20%, Highlights: crisp whites | Eye color change, rim glow/halo |
| **V3 Natural Vibrant** | Documentary, National Geographic | NO temp shift, Vibrance +10-20%, micro-contrast | Any warm/cool cast, HDR look |
| **V4 Technical Polish** | Lab reference, product photography | Correction to neutral D65 only | Any color grading, split toning |

### Creative Mode = Full AI Freedom

En mode Creative, l'IA a une liberté totale sur les couleurs:
- Pas de COLORIMETRY_PREFIX injecté
- Pas de signature colorimétrique forcée
- Gemini décide les transformations créatives

### Fichiers modifiés

| Fichier | Ligne | Modification |
|---------|-------|--------------|
| `enhance-image/index.ts:1009` | `isFaithfulMode` | Détection du mode |
| `enhance-image/index.ts:1011-1127` | `COLORIMETRY_PREFIX_FAITHFUL` | Prefixes enrichis Plan C |
| `enhance-image/index.ts:1131` | Conditional | Application Faithful-only |
| `enhance-image/index.ts:1106` | Bug fix | `currentRenderModeForFraming` au lieu de `currentRenderMode` |

### Logs de diagnostic

```
[Variant X] 🎨 COLORIMETRY PREFIX applied (FAITHFUL mode, XXX chars)
[Variant X] 🎨 COLORIMETRY PREFIX skipped (CREATIVE mode - full AI color freedom)
[Variant X] ✅✅✅ FUSION v4.1 (FAITHFUL): Colorimetry LEADS + Gemini...
[Variant X] ✅✅✅ FUSION v4.1 (CREATIVE): Full AI Freedom + Gemini...
```

---

## 📜 GOLDEN MASTER v6.4.8 - COLORIMETRY FIRST (Fusion v4.0)

### Problèmes résolus:

1. **V2 changeait la couleur des yeux** → Protection explicite ajoutée
2. **V2 créait un orbe/halo autour de la silhouette** → NO rim light directive
3. **V1/V3/V4 quasi-identiques** → Colorimetry PREFIX en TÊTE de prompt

### Cause racine identifiée

Les instructions de colorimétrie étaient en FIN de prompt (dans `technicalDirectives`) et ignorées par le modèle IA. Le modèle priorise les premiers mots du prompt.

### Solution: Fusion Architecture v4.0 (Colorimetry-First Order)

```
AVANT (v6.4.7):                        APRÈS (v6.4.8):
┌───────────────────────┐              ┌───────────────────────────────┐
│ 1. coherentPrompt     │              │ 1. 🎨 COLORIMETRY PREFIX      │ ← NEW (FIRST)
│ 2. Safety modifiers   │              │ 2. coherentPrompt             │
│ 3. philosophy         │              │ 3. Safety modifiers           │
│ 4. technicalDirectives│              │ 4. philosophy                 │
│    (colorimetry ici)  │ ← IGNORÉ     │ 5. technicalDirectives        │
└───────────────────────┘              └───────────────────────────────┘
```

### Colorimetry Prefixes (courts, directs, en TÊTE)

| Variante | PREFIX Injecté |
|----------|----------------|
| **V1** | `WARM golden tones to SHADOWS ONLY, CREAM highlights, PROTECT skin` |
| **V2** | `TEAL shadows, CLEAN whites + EYE COLOR: DO NOT CHANGE + NO rim light` |
| **V3** | `NO color shift, VIBRANCE +10-20%, MICRO-CONTRAST, amplify existing` |
| **V4** | `NO artistic grading, NEUTRAL D65, pure technical corrections` |

### Protection V2 (Anti-Yeux/Anti-Orbe)

```
🛡️ CRITICAL PROTECTION:
  - EYE COLOR: DO NOT CHANGE - preserve original iris color exactly
  - NO rim light or edge glow around silhouette
  - NO halo effect around subject
```

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts:1003-1042` | COLORIMETRY_PREFIX map ajouté |
| `enhance-image/index.ts:1065` | Fusion v4.0: colorimetryPrefix en TÊTE |
| `enhance-image/index.ts:1104` | Fallback: colorimetryPrefix aussi en TÊTE |

---

## 🆕 GOLDEN MASTER v6.4.7 - GEMINI-ADAPTIVE ZONE COLORIMETRY

### Problèmes résolus:

1. **V1/V2 appliquaient des filtres Instagram globaux** → Zone-based split toning
2. **Skin tones modifiées** → Midtones PROTECTED (0% shift)
3. **Intensité non-adaptative** → Gemini-Adaptive (selon lighting_conditions)

### Refonte des 4 variantes

| Variante | Signature | Approche |
|----------|-----------|----------|
| **V1** | Golden Warmth | Split toning zones (highlights=crème, shadows=orange chaud) |
| **V2** | Cool Editorial | Split toning zones (highlights=bleu-blanc, shadows=teal) |
| **V3** | Natural Vibrant | Vibrance + micro-contrast (NO color shift) |
| **V4** | Technical Polish | Pure corrections (exposure/noise/sharpness) |

### Gemini-Adaptive Intelligence

```typescript
// Intensité adaptée selon ce que Gemini détecte
${lightingConditions === 'golden_hour' || lightingConditions === 'warm'
  ? '→ Image already WARM: Apply SUBTLE warmth'
  : lightingConditions === 'cool' || lightingConditions === 'blue'
  ? '→ Image is COOL: Apply STRONGER warmth'
  : '→ Standard application'}
```

### Zone-Based Split Toning

```
┌─────────────────────────────────────────────────────────────────┐
│ HIGHLIGHTS (Zone 1 - Brightest 15%): Color grading active       │
├─────────────────────────────────────────────────────────────────┤
│ MIDTONES (Zones 2-4 - 15-85%): 🛡️ PROTECTED - 0% color shift    │
│ • Skin tones SACRED (preserve ethnicity)                        │
├─────────────────────────────────────────────────────────────────┤
│ SHADOWS (Zone 5 - Darkest 15%): Color grading active            │
└─────────────────────────────────────────────────────────────────┘
```

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `promptGenerator.ts:3170-3227` | V1 Gemini-Adaptive Zone Colorimetry |
| `promptGenerator.ts:3507-3567` | V2 Gemini-Adaptive Zone Colorimetry |
| `promptGenerator.ts:3803-3869` | V3 Natural Vibrant (vibrance, no shift) |
| `promptGenerator.ts:3984-4087` | V4 Technical Polish (zone-based corrections) |

---

## 🆕 GOLDEN MASTER v6.4.6 - COLORIMETRY SIGNATURES + 50/50 RULE REMOVED

### Problèmes résolus:

1. **Variantes V1-V3 quasi identiques** → Palettes de colorimétrie distinctes
2. **V4 génère des arrière-plans en Faithful** → Règle 50/50 supprimée

### 1. SUPPRESSION RÈGLE 50/50 (Contradiction Faithful)

**Problème**: La règle 50/50 permettait à V3-V4 de remplacer le background en Faithful mode, contredisant la règle "PRESERVE LOCATION".

**Solution**: Suppression complète du bloc 50/50 dans `enhance-image/index.ts`

```
AVANT (v5.9.9 - PROBLÉMATIQUE):
├── Faithful + Full Image:
│   ├── V1-V2: PRESERVE background
│   └── V3-V4: REPLACE background ← CONTRADICTION!

APRÈS (v6.4.6 - CORRIGÉ):
├── Faithful mode = Background LOCKED pour TOUS (V1-V4)
├── Exception UNIQUE: Focus = "Background" → UNLOCKED
└── Différenciation via COLORIMÉTRIE, pas le background
```

### 2. COLORIMETRY SIGNATURES (Différenciation Variantes)

Chaque variante a maintenant une **signature de couleur distinctive**:

| Variante | Signature | Description |
|----------|-----------|-------------|
| **V1** | 🌅 Golden Warmth | Tons chauds, dorés, golden hour, lumineux |
| **V2** | ❄️ Cool Editorial | Tons froids, contrastés, magazine, Vogue/GQ |
| **V3** | 🌿 Natural True | Neutres, fidèles, true-to-life, documentaire |
| **V4** | ⚙️ Pure Technical | Aucun style, correction pure Gemini |

### Détail des palettes:

```
V1 "GOLDEN WARMTH":
├── Température: +500K à +1200K (chaud)
├── Shadows: Orange/brown +15-25%
├── Midtones: Golden, honey tones
├── Highlights: Creamy warm whites
├── Saturation: Boost warm colors +10-20%
└── Mood: Sun-kissed, luxury, approachable

V2 "COOL EDITORIAL":
├── Température: -300K à -800K (froid)
├── Shadows: Teal/cyan +10-20%
├── Midtones: Neutral to cool, desaturated
├── Highlights: Clean blue-white, crisp
├── Contrast: HIGH (S-curve punchy)
└── Mood: Fashion magazine, sophisticated

V3 "NATURAL TRUE":
├── Température: D65 neutre (aucun shift)
├── Shadows: Grey-black neutre
├── Midtones: TRUE skin tones
├── Highlights: Pure white
├── Saturation: Preserved +3-8%
└── Mood: Documentary, photojournalism

V4 "PURE TECHNICAL":
├── Température: Correct TO D65
├── NO colorimetry signature (intentional)
├── Pure Gemini-driven correction
├── Reference baseline for V1-V3
└── Mood: What the image needs technically
```

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `enhance-image/index.ts:1335-1348` | Règle 50/50 SUPPRIMÉE |
| `promptGenerator.ts:3170` | V1 Colorimetry: Golden Warmth |
| `promptGenerator.ts:3487` | V2 Colorimetry: Cool Editorial |
| `promptGenerator.ts:3771` | V3 Colorimetry: Natural True |
| `promptGenerator.ts:3925` | V4 Colorimetry: Pure Technical |

---

## 🆕 GOLDEN MASTER v6.4.5 - ADMIN = PREMIUM

### Problème résolu: Les comptes admin étaient affichés comme "Freemium"

**Symptôme**: Les admins voyaient "freemium" sur leur profil alors qu'ils devraient être considérés comme "Premium".

**Solution**:
1. Frontend: Affichage conditionnel "Premium" pour les admins
2. Backend: Admins exemptés du watermark (vérification `user_roles`)
3. Logique watermark simplifiée: SEULS les Freemium ont le watermark

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `Profile.tsx:117` | Affiche "Premium" si `role === 'admin'` |
| `Plans.tsx` | Charge le vrai plan via `user_roles` + `profiles`, admins = "Pro" |
| `enhance-image/index.ts:467-508` | Vérifie admin via `user_roles`, watermark uniquement si `freemium` |

### Nouvelle logique watermark

```
WATERMARK LOGIC (v6.4.5):
├── Admin (user_roles.role = 'admin') → ✅ NO watermark
├── Freemium (subscription_status = 'freemium') → 🎨 WATERMARK
└── Any other plan (Basic, Standard, Pro, Premium) → ✅ NO watermark
```

---

## 🆕 GOLDEN MASTER v6.4.2 - BACKGROUND FOCUS CONNECTION FIX

### Problème résolu: Background mode n'appliquait jamais de background

**Symptôme**: En mode Faithful avec focus "Background", le background n'était jamais remplacé.

**Cause racine**: Connexion manquante entre `enhance-image/index.ts` et `contextualDerivatives.ts`

```
AVANT (v6.4.0):
enhance-image/index.ts → generateContextualDerivativePrompt({ renderMode: 'faithful', ... })
                                           ↓
contextualDerivatives.ts → if (renderMode === 'faithful') → "Do NOT change background"
                                           ↓
                              ❌ Bloquait TOUJOURS le background (ne savait pas si focus = Background)

APRÈS (v6.4.2):
enhance-image/index.ts → generateContextualDerivativePrompt({ renderMode: 'faithful', focus: subCategory, ... })
                                           ↓
contextualDerivatives.ts → if (isBackgroundFocus) → generateFaithfulBackgroundFocusPrompt()
                                           ↓
                              ✅ Génère un prompt spécifique pour remplacer le background
```

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `contextualDerivatives.ts` | Ajout `focus` dans interface, check `isBackgroundFocus`, nouvelle fonction `generateFaithfulBackgroundFocusPrompt` |
| `enhance-image/index.ts` | Ajout `focus: subCategory` dans l'appel |

### Nouvelle fonction: `generateFaithfulBackgroundFocusPrompt`

Génère des suggestions de background intelligentes selon le dérivé:
- LinkedIn/Professional → modern office, executive library, conference room
- Vacation → tropical beach, resort pool, scenic vista
- Dating → cozy café, rooftop bar, romantic park
- Wedding → elegant garden, floral arch, reception hall
- Family → warm home, beautiful garden, cozy living space

---

## 🆕 GOLDEN MASTER v6.4.0 - PRO RETOUCHING TECHNIQUES + FAITHFUL BACKGROUND LOCK

### Objectif: Techniques de retouche pro différenciées + Background strictement contrôlé en Faithful

---

### 1. V1 Refonte Complète - LUMINOSITY MASKING (Zone-Based Tonal Control)

**Problème résolu**: V1 (anciennement Skin Focus) ne produisait pas de changement visible car les techniques étaient conditionnelles.

**Nouvelle approche v6.4.0**: Luminosity Masking TOUJOURS ACTIF

```
LUMINOSITY MASKING (5-Zone System):
├── Zone 1: HIGHLIGHTS (brightest 15%)
│   → Polish/recover blown areas
├── Zone 2: UPPER MIDTONES (65-85%)
│   → Smooth transition optimization
├── Zone 3: MIDTONES (35-65%) ← CRITICAL
│   → Skin tone zone - SACRED
├── Zone 4: LOWER MIDTONES (15-35%)
│   → Shadow transition refinement
└── Zone 5: SHADOWS (darkest 15%)
    → Depth and richness control
```

**Effet visible**: Image "professionnellement exposée" - comme si un retoucheur pro avait optimisé chaque zone de luminosité.

---

### 2. V2 Refonte Complète - DODGE & BURN + LUMINOSITY MASKING (WOW Effect)

**Problème résolu**: V2 (anciennement Fill Light Simulation) n'avait pas l'effet "WOW" attendu.

**Nouvelle approche v6.4.0**: Dodge & Burn = LA technique standard industrie beauté (Vogue, GQ)

```
DODGE & BURN (Facial Sculpting):
├── DODGE ZONES (brighten):
│   ├── Forehead center (T-zone)
│   ├── Nose bridge (refinement)
│   ├── Cheekbone peaks (KEY!)
│   ├── Cupid's bow (lip definition)
│   ├── Chin center (balance)
│   └── Inner eye corners (awake look)
│
└── BURN ZONES (deepen):
    ├── Cheek hollows (MOST IMPACTFUL)
    ├── Temple shadows (slim face)
    ├── Nose sides (narrower look)
    ├── Jawline shadow (definition)
    └── Hairline edge (frame face)
```

**Effet visible**: Visage SCULPTÉ et DÉFINI - l'effet "magazine cover" que les pros appliquent.

---

### 3. DERIVATIVE CONTEXT - Zones Prioritaires par Dérivé

Les techniques V1/V2 s'adaptent intelligemment selon le dérivé choisi:

| Dérivé | V1 (Luminosity) Priority | V2 (Sculpting) Priority |
|--------|--------------------------|-------------------------|
| **LinkedIn/Pro** | Midtones clean, highlights controlled | Jawline > Cheekbones, subtle |
| **Dating** | Warm midtones, soft glow | Cheekbones > Jawline, flattering |
| **Social Media** | Punchy highlights, contrast | Impact over subtlety, dramatic |
| **Vacation** | Bright, sunny feel | Natural, sun-kissed |

---

### 4. FAITHFUL MODE - Background STRICTEMENT VERROUILLÉ

**Problème résolu**: La règle "50/50" contradictoire permettait le remplacement du background pour V3-V4 même en mode Faithful.

**Changements v6.4.0**:

1. **Suppression règle 50/50**: Plus de "Variants 1-2 preserve, 3-4 replace"
2. **Règle unique**: `allowBackgroundReplace === false` → Background LOCKED pour TOUS variants
3. **Exception unique**: Focus = "Background/Arrière-plan" → Background UNLOCKED

```
FAITHFUL MODE Background Rules:
├── Focus ≠ Background → LOCKED (tous variants V1-V4)
│   ├── ALLOWED: Blur enhancement, lighting, color grading
│   ├── ALLOWED: Minor cleanup (small distractions)
│   └── FORBIDDEN: Replacement, scene change, environment swap
│
└── Focus = Background → UNLOCKED
    ├── Subject: MASK and PROTECT
    └── Background: Intelligent replacement per derivative
```

---

### 5. BACKGROUND RULE - Simplification (Anti-Duplication)

**Problème identifié**: La section BACKGROUND RULE dans `promptGenerator.ts` dupliquait la logique de `contextualDerivatives.ts`.

**Solution v6.4.0**:
- `promptGenerator.ts`: Gère uniquement les PERMISSIONS (lock/unlock)
- `contextualDerivatives.ts`: Gère les SUGGESTIONS intelligentes de background

---

### 6. AUDIT POST-MODIFICATION OBLIGATOIRE

**Nouvelle règle ajoutée dans PROMPT_UNIVERSAL_INSTRUCTIONS.md**:

Après CHAQUE travail effectué, réaliser un audit vérifiant:
- Incohérences entre fichiers
- Conflits de règles
- Duplications de logique
- Connexions correctes (imports/exports)
- Zones d'ombre (cas edge non couverts)

---

### Fichiers Modifiés v6.4.0

| Fichier | Changements |
|---------|-------------|
| `_shared/promptGenerator.ts` | V1 Luminosity Masking, V2 Dodge & Burn, BACKGROUND RULE simplifié, DERIVATIVE CONTEXT enrichi |
| `PROMPT_UNIVERSAL_INSTRUCTIONS.md` | Section Audit Post-Modification Obligatoire |
| `GLOW_UP_SYSTEM_ARCHITECTURE.md` | Documentation v6.4.0 |

---

### Résumé Signature Blends v6.4.0

| Variant | Technique | Effet |
|---------|-----------|-------|
| **V1** | Luminosity Masking (5 zones) | Exposition pro optimisée |
| **V2** | Dodge & Burn + Luminosity | Sculpture faciale WOW |
| **V3** | 3-Way Color Wheels | Couleurs précises |
| **V4** | Gemini Corrections | Intelligence IA |

---

## GOLDEN MASTER v6.3.1 - HEARTBEAT SSE + FAITHFUL MODE FIXES

### Objectif: Corriger la perte de progression pendant la génération + Finaliser Faithful Mode

---

### Fix 1: Heartbeat SSE (Perte de progression)

**Problème résolu**: La barre de progression disparaissait pendant la génération des variantes, obligeant l'utilisateur à recliquer sur "Continuer les améliorations".

**Cause identifiée**:
- Frontend: Watchdog timer de **75 secondes** annule la connexion SSE si aucun message reçu
- Backend: Appel Nano Banana peut prendre **30-90 secondes** sans envoyer de message
- Résultat: Si génération > 75s → Watchdog fire → Connexion annulée

**Solution v6.3.1**: Heartbeat SSE toutes les 20 secondes pendant la génération

```
Flow corrigé:
1. Backend envoie "progress: variant 1/4"
2. Backend démarre heartbeat interval (20s)
3. Appel Nano Banana (30-60s)
4. Heartbeat envoyé à 20s, 40s, 60s...
5. Frontend reset watchdog à chaque heartbeat
6. Backend stop heartbeat après génération
7. Connexion maintenue → Progress bar stable
```

**Fichiers modifiés:**
| Fichier | Changement |
|---------|------------|
| `enhance-image/index.ts` | Ajout `setInterval` heartbeat autour de `callNanoBananaImageGeneration` |
| `EnhancementFlow.tsx` | Ajout handler pour `data.type === 'heartbeat'` |

---

### Fix 2: Faithful Mode Popup - Check au bouton Continuer

**Problème résolu**: La popup ne s'affichait pas si l'utilisateur ne changeait pas de mode (faithful = défaut).

**Cause identifiée**: Le check ne se faisait que dans `onToggle` du ScoringModeToggle, pas quand on cliquait "Continuer".

**Solution**: Ajout du check dans le `onClick` du bouton "Continuer" avant `handleModeSelect`.

---

### Fix 3: Faithful Mode Popup - Focus valides non reconnus

**Problème résolu**: La popup s'affichait même avec un focus autorisé (ex: "Image complète").

**Cause identifiée**: Le `subCategory` est normalisé (ex: "Image complète" → "Photo Complète") mais la fonction `isFocusValidForFaithful` comparait avec les valeurs UI non-normalisées.

**Solution**: Ajout de listes d'équivalents multilingues:
- `FULL_IMAGE_EQUIVALENTS`: Toutes variations de "Full Image"
- `MAKEUP_EQUIVALENTS`: Toutes variations de "Make-up"
- `HAIRSTYLE_EQUIVALENTS`: Toutes variations de "Hairstyle"
- `BACKGROUND_EQUIVALENTS`: Toutes variations de "Background"

---

### Fix 4: Hairstyle retiré des focus autorisés (Faithful Mode)

**Changement**: Pour Selfie/Portrait en mode Faithful, seuls ces focus sont maintenant autorisés:
- Full Image / Photo Complète
- Make-up / Maquillage
- Background / Arrière-plan
- ~~Hairstyle / Coiffure~~ (retiré)

---

### Fichiers Modifiés v6.3.1

| Fichier | Changements |
|---------|-------------|
| `supabase/functions/enhance-image/index.ts` | Heartbeat SSE pendant génération Nano Banana |
| `src/components/EnhancementFlow.tsx` | Handler heartbeat SSE |
| `src/pages/Upload.tsx` | Check Faithful mode au bouton Continuer |
| `src/components/FaithfulModePopup.tsx` | Équivalents multilingues + retrait Hairstyle |

---

## GOLDEN MASTER v6.3.0 - FILL LIGHT SIMULATION (V2 Visual Differentiation)

### Objectif: Créer une différence visuelle CLAIRE entre V1, V2, V3

**Problème résolu**: V1 et V2 produisaient des résultats visuellement identiques malgré des techniques différentes (Luminosity Masking vs Frequency Separation). Les utilisateurs ne voyaient pas la différence.

**Cause identifiée**: Les deux variantes travaillaient sur des aspects trop similaires (ajustements tonaux subtils) qui ne créaient pas de différence perceptible en sortie.

**Solution v6.3.0**: Remplacement complet de la philosophie V2:
- ❌ **Luminosity Masking** (ajustements tonaux globaux)
- ✅ **Fill Light Simulation** (ajoute de la lumière DANS les ombres)

### Le Concept: Fill Light Simulation

```
🎬 ANALOGIE STUDIO PHOTO:

Photo originale = éclairage naturel (souvent contrasté)
                  ↓
V2 simule l'ajout d'un RÉFLECTEUR ou FLASH DE REMPLISSAGE
                  ↓
Résultat = Ombres adoucies, visage "lifted", look studio pro
```

### Différence Visuelle Garantie

| Variante | Focus | Ce que ça change | Résultat visuel |
|----------|-------|------------------|-----------------|
| **V1** | TEXTURE | Netteté peau, pores, grain | Même éclairage, peau plus nette |
| **V2** | LUMIÈRE | AJOUTE lumière dans ombres | Ombres plus douces, visage "éclairé" |
| **V3** | COULEUR | Balance blancs, saturation | Même éclairage, couleurs corrigées |

### Technique Fill Light en Détail

**Zones ciblées (ombres faciales):**
- Sous les yeux (cernes/ombres)
- Ombre du nez
- Sous le menton
- Creux des joues
- Tempes si trop sombres

**Propriétés du fill light simulé:**
- Température: Même que la lumière existante (pas de color cast)
- Douceur: Très diffuse (comme un grand softbox)
- Direction: D'en bas/devant (comme réflecteur tenu au niveau poitrine)
- Dégradé: Naturel, pas plat

**Ce qui est PRÉSERVÉ (ne pas toucher):**
- Highlights (front, arête du nez, pommettes)
- Direction de lumière originale
- Catchlights dans les yeux
- Highlights sur cheveux

### Conditions Spéciales

| Condition | Fill Light Behavior |
|-----------|---------------------|
| Harsh shadows | Réflecteur bounce simulation |
| Backlit/Contre-jour | Fill flash simulation (révèle visage) |
| Flat/Overcast | Minimal fill (ajoute contraste inversement) |
| Low light | Fill doux pour révéler sans amplifier bruit |
| Golden hour | Fill qui matche température chaude |

### Fix Additionnel: Faithful Mode Popup (v6.2.1)

**Bug corrigé**: La popup de restriction Faithful mode ne s'affichait pas si l'utilisateur ne changeait pas de mode (faithful = défaut).

**Solution**: Check ajouté au bouton "Continuer" dans Upload.tsx - vérifie si le focus est valide AVANT de lancer l'analyse.

### Fichiers Modifiés v6.3.0

| Fichier | Changements |
|---------|-------------|
| `_shared/promptGenerator.ts` | `buildSculptorBlend()` - remplacement Luminosity Masking → Fill Light Simulation |
| `src/pages/Upload.tsx` | Bouton Continuer - ajout check Faithful mode avant analyse |

---

## GOLDEN MASTER v6.2.0 - ANTI-HALO FIX (V2 Light Balance Rework)

### Objectif: Éliminer le halo/contour lumineux créé par V2

**Problème résolu**: V2 (Light Balance) créait un contour de lumière très clair autour du sujet - un "edge glow" ressemblant à un filtre Instagram plutôt qu'à une retouche pro.

**Cause identifiée**: Les techniques Dodge & Burn permettaient à l'IA de "peindre de la lumière" basée sur la POSITION (bords, contours) plutôt que sur la VALEUR DE LUMINOSITÉ des pixels.

**Solution v6.2.0**: Remplacement complet des techniques V2:
- ❌ **Dodge & Burn** → ✅ **Luminosity Masking** (cible la luminosité, pas les bords)
- ❌ **Zone System** → ✅ **Curves & Levels** (ajustements globaux, pas zonaux)

### Principe Anti-Halo Fondamental

```
🚫 INTERDIT: Ajuster basé sur POSITION (bords, contours, silhouettes)
✅ OBLIGATOIRE: Ajuster basé sur VALEUR DE LUMINOSITÉ du pixel

Exemple:
- MAUVAIS: "Éclaircir les bords du sujet" → crée un halo
- BON: "Éclaircir les pixels >70% luminosité" → ajustement naturel
```

### Nouvelles Techniques V2 (Luminosity Masking)

| Masque | Plage de Luminosité | Action |
|--------|---------------------|--------|
| **Highlights Mask** | 70-100% brightness | Récupérer détails dans les hautes lumières |
| **Midtones Mask** | 30-70% brightness | Équilibrer les tons moyens (visage) |
| **Shadows Mask** | 0-30% brightness | Ouvrir les ombres sans écraser les noirs |

**Règles Anti-Halo Critiques**:
1. JAMAIS éclaircir basé sur la position (edges, contours, silhouettes)
2. SEULEMENT ajuster basé sur la valeur de luminosité du pixel
3. Pas de "rim light" artificiel, pas de "edge enhancement"
4. Le sujet doit se fondre naturellement avec l'arrière-plan

### Nouvelles Techniques V2 (Curves & Levels)

| Technique | Paramètres | Effet |
|-----------|------------|-------|
| **S-Curve** | Anchor midtones, gentle S | Contrast naturel sans halos |
| **Black Point** | Set to darkest natural shadow | Profondeur sans écraser |
| **White Point** | Set to brightest natural highlight | Brillance sans brûler |

### Negative Prompts Ajoutés (Anti-Halo)

```
- "edge glow"
- "rim lighting on subject edges"
- "bright outline"
- "halo effect"
- "glowing contour"
- "backlit edge enhancement"
- "luminous border around subject"
```

### Fichiers Modifiés v6.2.0

| Fichier | Changements |
|---------|-------------|
| `_shared/promptGenerator.ts` | `buildSculptorBlend()` - remplacement Dodge&Burn → Luminosity Masking |
| `_shared/promptGenerator.ts` | `buildSculptorBlend()` - remplacement Zone System → Curves & Levels |
| `_shared/promptGenerator.ts` | `buildSculptorBlend()` - ajout règles anti-halo explicites |
| `_shared/promptGenerator.ts` | Ajout negative prompts pour edge glow/halo |

---

## GOLDEN MASTER v6.1.0 - CONDITIONAL PRO TECHNIQUES (Visual Differentiation)

### Objectif: Résoudre la similarité visuelle entre V1-V3

**Problème résolu**: Après v6.0.0, les variantes V1-V3 produisaient des résultats trop similaires car les techniques pro (Frequency Separation, Dodge & Burn, Color Wheels) avaient été SUPPRIMÉES au lieu d'être rendues CONDITIONNELLES.

**Observation clé**: Les techniques pro donnent des résultats visuellement différents, mais ne doivent s'activer QUE si Gemini détecte les problèmes correspondants.

**Solution v6.1.0**: Techniques Pro CONDITIONNELLES - activées uniquement si `technical_diagnosis` de Gemini indique le besoin.

### Architecture des Techniques Pro Conditionnelles

| Variante | Technique Pro #1 | Condition d'Activation | Technique Pro #2 | Condition d'Activation |
|----------|-----------------|----------------------|-----------------|----------------------|
| **V1** | Frequency Separation | `noise_level = moderate/high` OU corrections_needed contient "skin/texture" | Deconvolution | `sharpness = soft/blurry/motion_blur` |
| **V2** | **Fill Light Simulation** (v6.3.0) | Toujours actif (signature V2) | **Reflector Bounce** | `lighting_conditions = harsh/hard_light` |
| **V3** | 3-Way Color Wheels | `white_balance ≠ neutral` (warm/cool/green/mixed) | Split Toning | `lighting_conditions = golden_hour/blue_hour` |

### Principe Clé: Activation Conditionnelle

```
SI Gemini détecte issue → PRO TECHNIQUE ACTIVÉE (avec instructions détaillées)
SINON → Correction standard (pas de technique lourde inutile)
```

Exemple pour V1 (Skin Focus):
```typescript
// Frequency Separation s'active SI:
const needsFrequencySeparation =
  diagnosis?.noise_level === 'moderate' ||
  diagnosis?.noise_level === 'high' ||
  corrections_needed.some(c => c.includes('skin') || c.includes('texture'));

// Deconvolution s'active SI:
const needsDeconvolution =
  diagnosis?.sharpness === 'soft' ||
  diagnosis?.sharpness === 'blurry' ||
  diagnosis?.sharpness === 'motion_blur';
```

### Détail des Techniques Pro par Variante

#### V1 - Skin Focus (Frequency Separation + Deconvolution)

**Frequency Separation** (si activé):
- Split image en HIGH FREQ (texture, pores) + LOW FREQ (couleur, forme)
- LOCK high-freq → préserve toute la micro-texture
- Smoothing UNIQUEMENT sur low-freq → réduit imperfections
- Intensité modulée: Subtle=15-25%, Balanced=30-45%, Intense=50-65%

**Deconvolution Sharpening** (si activé):
- Algorithme Richardson-Lucy pour récupérer le flou
- Estimation du kernel de flou (motion vs optical)
- Restaure définition des pores sans halos
- Intensité modulée: Subtle=10-20%, Balanced=25-40%, Intense=45-60%

#### V2 - Light Balance (Fill Light Simulation) ⚠️ v6.3.0 Visual Differentiation

> **⚠️ MISE À JOUR v6.3.0**: Luminosity Masking REMPLACÉ par Fill Light Simulation pour créer une différence visuelle CLAIRE avec V1 et V3.

**Fill Light Simulation** (toujours actif - signature V2):
- **CONCEPT**: Simule l'ajout d'un réflecteur ou flash de remplissage
- **CIBLE**: Zones d'ombre du visage (sous yeux, nez, menton, joues)
- **ACTION**: AJOUTE de la lumière douce dans les ombres
- **PRÉSERVE**: Highlights, direction lumière, catchlights yeux
- Intensité modulée: Subtle=15-25%, Balanced=30-45%, Intense=50-65%

**Reflector Bounce** (si harsh light):
- Simule réflecteur argenté/blanc qui bounce la lumière
- Réduit contraste des ombres dures
- Résultat: Look éclairage professionnel

**Différence visuelle garantie**:
- V1 (Skin): Même éclairage, texture améliorée
- **V2 (Light): Ombres adoucies, visage "lifted"** ← DIFFÉRENT
- V3 (Color): Même éclairage, couleurs corrigées

**Ce qui est PRÉSERVÉ**:
- ✅ Highlights (ne pas toucher)
- ✅ Direction de lumière originale
- ✅ Catchlights dans les yeux
- ✅ Rim light naturel sur cheveux

#### V3 - Color Accuracy (3-Way Color Wheels + Split Toning)

**3-Way Color Wheels** (si activé):
- Shadows Wheel: Correction des tons sombres (30% image)
- Midtones Wheel: Correction des tons moyens (40% - inclut la peau)
- Highlights Wheel: Correction des tons clairs (30% image)
- Direction calculée selon le cast détecté (warm→cool, cool→warm, green→magenta)
- CRITICAL: Protection des skin tones pendant les ajustements

**Split Toning** (si activé):
- Shadow Toning: Couleur complémentaire dans les ombres (bleu/teal/purple)
- Highlight Toning: Couleur chaude dans les highlights (golden/peach)
- Balance favorise highlights pour portraits (glow sur le visage)
- Appliqué APRÈS correction WB (polish, pas correction)

### Impact Attendu sur la Différenciation Visuelle

| Photo Type | V1 Résultat | V2 Résultat | V3 Résultat |
|------------|-------------|-------------|-------------|
| Selfie bruité + flou | Frequency Sep + Deconv = Peau claire, texture préservée | **Fill Light = Ombres adoucies, visage "lifted"** | Color Wheels si cast |
| Portrait contre-jour | Léger si skin issues | **Fill Flash Simulation = Face révélée, rim light préservé** | Split Toning si ambiance |
| Photo harsh shadows | Freq Sep si bruit | **Reflector Bounce = Contraste réduit, look pro** | 3-Way Wheels si cast |
| Photo tungsten (orange) | Freq Sep si bruit | Fill Light matche température chaude | **3-Way Wheels = Neutralisation cast** |

### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `_shared/promptGenerator.ts` | `buildPuristBlend()` - ajout Frequency Separation + Deconvolution conditionnels |
| `_shared/promptGenerator.ts` | `buildSculptorBlend()` - **Fill Light Simulation** (v6.3.0) - visually distinct |
| `_shared/promptGenerator.ts` | `buildEditorialBlend()` - ajout 3-Way Color Wheels + Split Toning conditionnels |

---

## GOLDEN MASTER v6.0.0 - 4×CORRECTOR ARCHITECTURE (Intelligent Correction Focus)

### Objectif: Éliminer l'effet "filtre Instagram" - Toutes les variantes = corrections intelligentes

**Problème résolu**: Les variantes V1-V3 appliquaient des "philosophies artistiques" (texture agressive, éclairage dramatique, color grading cinématique) qui donnaient un aspect "filtre Instagram" au lieu de vraies retouches professionnelles.

**Observation clé**: V4 (THE CORRECTOR) fonctionnait bien car elle était 100% pilotée par l'intelligence Gemini sans biais artistique.

**Solution v6.0.0**: Transformer V1-V3 en variations intelligentes de V4, toutes pilotées par `technical_diagnosis` de Gemini avec des **priorités de correction différentes** (pas des styles différents).

### Nouvelle Architecture des 4 Variantes

| Variante | Ancien Nom | Nouveau Nom | Nouvelle Priorité |
|----------|------------|-------------|-------------------|
| **V1** | The Purist (Texture) | **Skin Focus** | Texture peau naturelle, préservation identité, skin tone |
| **V2** | The Sculptor (Lumière) | **Light Balance** | Équilibrage exposure/shadows/highlights, dynamic range |
| **V3** | The Editorial (Couleur) | **Color Accuracy** | White balance, saturation naturelle, color casts |
| **V4** | The Corrector | **Full Technical** | Correction complète équilibrée (inchangé) |

### Changement Fondamental

```
AVANT v6.0.0 (Philosophies Artistiques):
├── V1: "Maximum optical clarity" → Sharpening agressif → Effet "HDR"
├── V2: "Dodge & Burn volumétrique" → Éclairage dramatique → Effet "filtre"
├── V3: "Cinematic color grading" → Split toning → Effet "Instagram"
└── V4: "Zero artistic bias" → Corrections Gemini → ✅ Retouche pro

APRÈS v6.0.0 (4×CORRECTOR - Priorités de Correction):
├── V1: Priorité PEAU → Texture naturelle, pores, identité préservée
├── V2: Priorité LUMIÈRE → Exposure, ombres, highlights, HDR naturel
├── V3: Priorité COULEUR → White balance, color casts, saturation naturelle
└── V4: Priorité COMPLÈTE → Toutes corrections équilibrées
```

### Principe Clé: "Zero Artistic Bias"

Toutes les variantes suivent maintenant la philosophie de V4:
- **AUCUN style artistique imposé** (pas de color grading, pas de dodge & burn dramatique)
- **Corrections basées sur `technical_diagnosis`** de Gemini (détection intelligente des défauts)
- **Préservation de l'identité** (skin tone, texture, character markers)
- **Résultats distincts** car les PRIORITÉS de correction sont différentes (pas les styles)

### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `_shared/promptGenerator.ts` | Réécriture de `buildPuristBlend()`, `buildSculptorBlend()`, `buildEditorialBlend()` |
| `_shared/promptGenerator.ts` | Mise à jour `SIGNATURE_BLEND_TITLES` (nouveaux noms) |
| `_shared/promptGenerator.ts` | Mise à jour `getIntensityModulation()` (nouveaux types: skin, light, color) |

### Nouveaux Titres Frontend

```typescript
SIGNATURE_BLEND_TITLES = {
  0: { title: 'Texture Peau Naturelle', subtitle: 'Skin Focus' },
  1: { title: 'Équilibre Lumière', subtitle: 'Light Balance' },
  2: { title: 'Précision Couleur', subtitle: 'Color Accuracy' },
  3: { title: 'Correction Complète', subtitle: 'Full Technical' }
}
```

### Impact Attendu

| Variante | Avant v6.0.0 | Après v6.0.0 |
|----------|--------------|--------------|
| **V1** | Sharpening agressif, effet HDR | Peau naturelle avec texture préservée |
| **V2** | Éclairage dramatique, dodge & burn | Exposure équilibrée, ombres naturelles |
| **V3** | Color grading cinématique | Couleurs vraies, WB neutre |
| **V4** | (inchangé) | Correction technique complète |

---

## 🆕 GOLDEN MASTER v5.9.10 - GROUP SAFETY + 50/50 BACKGROUND RULE

### Objectif: Corriger les 2 dernières failles logiques détectées par le Crash Test

**Crash Test effectué**: 7 scénarios critiques simulés sur la logique du système.
**Résultat**: 6/7 passaient, 2 failles détectées et corrigées.

---

### 🛡️ FAILLE #1: POSES GROUPE (Monstre à 3 Bras)

**Problème**: En mode Creative + Intense, les poses "VERY DIFFERENT" étaient autorisées même pour les groupes/couples. L'IA tentait de changer les poses d'interaction, créant des fusions de membres (bras supplémentaires, corps fusionnés).

**Localisation**: `supabase/functions/_shared/contextualDerivatives.ts` (lignes 232-262)

**Solution v5.9.10**: Détection explicite des groupes + verrouillage des poses

```typescript
// 🛡️ v5.9.10 GROUP SAFETY: Detect group/couple for pose protection
const isGroupCategory = category === 'Couple/Group';

const poseInstruction = isGroupCategory
  ? 'STRICTLY PRESERVED - PRESERVE original relative positions EXACTLY.
     Do NOT change interaction poses or body positions to prevent
     anatomical errors (fused limbs, extra arms).'
  : (intensityMode === 'intense' ? 'VERY DIFFERENT...' : ...);
```

**Protections ajoutées**:
| Framing | Protection Groupe |
|---------|-------------------|
| `full-body` | Poses verrouillées + "GROUP SAFETY LOCK" |
| `face-only` | Positions relatives préservées |
| `upper-body` | "prevent limb fusion" instruction |

**Règle finale**: Même en mode Creative Intense, les groupes ne peuvent modifier que:
- ✅ Lighting / Couleurs / Atmosphère
- ✅ Fond (si focus le permet)
- ❌ Poses / Positions relatives des sujets

---

### 🎯 FAILLE #2: RÈGLE 50/50 (Dilemme du Fond)

**Problème**: La documentation promettait une règle 50/50 pour le mode Fidèle + Focus "Image Complète":
- Variantes 1-2: Préservent le fond original
- Variantes 3-4: Peuvent remplacer le fond

Cette règle était **documentée mais jamais vraiment activée** (condition trop restrictive).

**Localisation**: `supabase/functions/enhance-image/index.ts` (lignes 1326-1370)

**Solution v5.9.10**: Amélioration de la détection + logs explicites

```typescript
// 🎯 v5.9.10: Détection élargie pour le focus "Image complète"
const isImageEntiereFocus = subCategoryLower.includes('image') ||
                            subCategoryLower.includes('complète') ||
                            subCategoryLower.includes('complete') ||
                            subCategoryLower.includes('entière') ||
                            subCategoryLower.includes('whole') ||  // NOUVEAU
                            subCategoryLower.includes('full');     // NOUVEAU

// Variable explicite pour clarté
const should5050Apply = currentRenderMode === 'faithful' &&
                        isFullImageFocus &&
                        isImageEntiereFocus;

// Log clair au début du batch
if (variantIndex === 0 && should5050Apply) {
  console.log(`[50/50 RULE] ✅ ACTIVATED for this batch:`);
  console.log(`[50/50 RULE]   - Variants 1-2: PRESERVE | Variants 3-4: REPLACE`);
}
```

**Directives injectées**:

| Variante | Directive | Comportement |
|----------|-----------|--------------|
| 0, 1 | `🔒 BACKGROUND DIRECTIVE (CONSERVATIVE)` | Préserve le fond, améliore lighting/blur |
| 2, 3 | `🎨 BACKGROUND DIRECTIVE (EXPLORATORY)` | Permission de remplacer le fond |

---

### 📊 RÉSUMÉ DES CORRECTIONS v5.9.10

| Scénario Crash Test | Status Avant | Status Après |
|---------------------|--------------|--------------|
| 1. Selfie Lointain (Zoom Guard) | ✅ PASS | ✅ PASS |
| 2. Monstre 3 Bras (Groupe) | ⚠️ WARN | ✅ PASS |
| 3. Burger Humain (Food) | ✅ PASS | ✅ PASS |
| 4. Logo Fondu (Produit OCR) | ✅ PASS | ✅ PASS |
| 5. Chien Cartoon (Animaux) | ✅ PASS | ✅ PASS |
| 6. Jogging LinkedIn (Mode Fidèle) | ✅ PASS | ✅ PASS |
| 7. Dilemme du Fond (50/50) | 🚨 FAIL | ✅ PASS |

**Score final**: 7/7 scénarios passent (100%)

---

## 🆕 GOLDEN MASTER v5.9.9 - WATERMARK FREEMIUM PROTECTION

### Objectif: Protéger les images générées contre l'abus (comptes gratuits en boucle)

**Problème identifié**: Les utilisateurs créaient des comptes gratuits en boucle pour obtenir des images HD sans payer.

**Solution v5.9.9**: Système de protection multi-couches:
1. **Watermark Logo Pattern** (style Adobe Stock) sur les images Freemium
2. **Blocage des emails jetables** (yopmail, tempmail, etc.)
3. **Rate Limiting distribué** (5 req/min/user)

### Architecture du Watermark

**Localisation**: `supabase/functions/enhance-image/index.ts`

**Bibliothèque utilisée**: `imagescript` (compatible Deno Edge, pas de bindings natifs)

```typescript
import { Image, decode } from "https://deno.land/x/imagescript@1.2.15/mod.ts";
```

### Configuration

```typescript
const WATERMARK_CONFIG = {
  opacity: 0.25,           // 25% transparence (effet fantôme)
  scale: 0.15,             // Logo = 15% de la largeur image
  gap: 0.35,               // Espacement entre logos = 35%
  rotation: -30,           // Rotation diagonale
  offsetAlternate: true    // Pattern quinconce (Adobe Stock style)
};
```

**Variable d'environnement requise**:
```
WATERMARK_LOGO_URL=https://votre-projet.supabase.co/storage/v1/object/public/assets/logo-watermark.png
```

### Flux de Protection

```
┌─────────────────────────────────────────────────────────────────────┐
│ REQUÊTE UTILISATEUR                                                 │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  [1] AUTH CHECK
    ↓ (401 si non authentifié)
  [2] TEMP EMAIL CHECK → isDisposableEmail()
    ↓ (403 si yopmail, tempmail, guerrillamail, etc.)
  [3] RATE LIMIT CHECK → checkRateLimit()
    ↓ (429 si > 5 req/min)
  [4] PREMIUM STATUS CHECK
    │
    ├── isPremium = true  → shouldApplyWatermark = false
    │
    └── isPremium = false → shouldApplyWatermark = true
    ↓
  [5] GÉNÉRATION IMAGE (Nano Banana / Replicate)
    ↓
  [6] WATERMARK CONDITIONNEL
    │
    ├── Premium    → Image HD propre
    │
    └── Freemium   → applyLogoWatermark() → Logo diagonal tuilé
    ↓
  [7] UPLOAD vers Supabase Storage
    ↓
  [8] RETOUR URL publique (image protégée si freemium)
```

### Détection Premium

```typescript
// profiles table fields checked:
// - is_premium: boolean
// - subscription_status: 'premium' | 'pro' | 'enterprise' | 'active' | 'paid'

const isPremium = profile.is_premium === true ||
  ['premium', 'pro', 'enterprise', 'active', 'paid']
    .includes(profile.subscription_status?.toLowerCase());

shouldApplyWatermark = !isPremium;
```

### Blocklist Emails Jetables

```typescript
const DISPOSABLE_EMAIL_DOMAINS = [
  'yopmail.com', 'tempmail.com', 'guerrillamail.com',
  '10minutemail.com', 'mailinator.com', 'throwaway.email',
  'fakeinbox.com', 'getnada.com', 'mohmal.com',
  'trashmail.com', 'maildrop.cc', 'sharklasers.com',
  'burnermail.io', 'anonymbox.com', 'emailondeck.com'
  // ... 30+ domaines bloqués
];
```

### Fonction Watermark (ImageScript)

```typescript
async function applyLogoWatermark(base64Image: string): Promise<string> {
  // 1. Décode l'image principale
  const mainImage = await decode(base64ToUint8Array(base64Image));

  // 2. Charge le logo (avec cache)
  const logo = await fetchAndCacheLogo();

  // 3. Redimensionne (15% largeur image)
  logo.resize(mainImage.width * 0.15, ...);

  // 4. Rotation (-30°)
  logo.rotate(-30);

  // 5. Transparence (25%)
  logo.opacity(0.25);

  // 6. Tiling diagonal (quinconce)
  for (let y = 0; y < height; y += gap) {
    const offset = (row % 2) ? gap/2 : 0;  // Quinconce
    for (let x = offset; x < width; x += gap) {
      mainImage.composite(logo, x, y);
    }
  }

  // 7. Encode en PNG
  return uint8ArrayToBase64DataUrl(await mainImage.encode());
}
```

### Rendu Visuel

```
┌────────────────────────────────────────┐
│  🎨      🎨      🎨      🎨      🎨   │
│      🎨      🎨      🎨      🎨      │  ← Quinconce pattern
│  🎨      🎨      🎨      🎨      🎨   │
│      🎨      🎨      🎨      🎨      │  ← Logo semi-transparent
│  🎨      🎨      🎨      🎨      🎨   │
│      🎨      🎨      🎨      🎨      │  ← Rotation -30°
│  🎨      🎨      🎨      🎨      🎨   │
└────────────────────────────────────────┘
```

### Fallback

Si le logo ne peut pas être chargé, un pattern diagonal subtil est appliqué:
```typescript
async function applyTextWatermark(image: Image): Promise<string> {
  // Pattern de damier léger (assombrissement 3%)
  // Visible mais non-intrusif
}
```

---

## 🆕 GOLDEN MASTER v5.9.7 - GEMINI-FIRST ORDER (Inversion de priorité)

### Objectif: Gemini dirige, Philosophy supporte (sans conflit)

**Problème v5.9.6**: La `philosophy` était EN PREMIER dans le prompt, ce qui "forçait" une direction par blend (Texture/Lighting/Color/Correction) même si Gemini avait détecté autre chose.

**Solution v5.9.7**: Inverser l'ordre pour que Gemini soit EN PREMIER (priorité maximale).

### Nouvelle Architecture du Prompt (FUSION v3.0):

```typescript
// AVANT (philosophy dominait):
variantPrompt = `${philosophy} → ${coherentPrompt} → ${technicalDirectives}`;

// APRÈS (Gemini dirige, philosophy supporte):
variantPrompt = `${coherentPrompt} → ${safetyModifiers} → ${philosophy} → ${technicalDirectives}`;
```

### Logique:
1. **coherentPrompt** (Gemini) = Direction spécifique à l'image (PRIORITÉ MAXIMALE)
2. **safetyModifiers** = Skin tone, framing, rendering mode
3. **philosophy** = Techniques pro EN SUPPORT (pas en override)
4. **technicalDirectives** = Stacks techniques pro

### Ce qui est PRÉSERVÉ:
- ✅ Noms dynamiques de Gemini
- ✅ Philosophy (Dodge & Burn, Color Grading, etc.) - mais en SUPPORT
- ✅ Technical Directives (Deconvolution, Zone system, 3-way color wheels)
- ✅ Toutes les retouches pro

### Ce qui CHANGE:
- 🔄 Gemini donne la DIRECTION principale (pas le Blend)
- 🔄 Philosophy vient EN SUPPORT (pas en override)

---

## ⚠️ RÈGLE CRITIQUE v8.0.15 - ORDRE DU PROMPT NANO-BANANA

### Règle Absolue: GEMINI TOUJOURS EN PREMIER

**Dans le prompt final envoyé à Nano-Banana, GEMINI doit TOUJOURS être en position HEAD (premier).**

```
┌─────────────────────────────────────────────────────────────────┐
│ ORDRE OBLIGATOIRE DU PROMPT NANO-BANANA                        │
├─────────────────────────────────────────────────────────────────┤
│ 1. 🧠 GEMINI BLOCK        → Analyse contextuelle (PRIORITÉ MAX)│
│ 2. 🎯 Technical Directives → Moteurs et stacks techniques      │
│ 3. 🚫 AVOID_SECTION       → Anti-hallucination + protection    │
│ 4. (autres suffixes)      → Safety modifiers, etc.             │
└─────────────────────────────────────────────────────────────────┘
```

### Pourquoi cette règle ?
- Nano-Banana donne **plus de poids aux premiers tokens** du prompt
- Si un autre block (ex: BIOMETRIC_LOCK) passe avant Gemini, il **override** la direction de Gemini
- Gemini fournit le **contexte intelligent** de l'image → doit guider tout le reste

### Implémentation dans promptGenerator.ts:
```typescript
// CORRECT - Gemini PREFIX (sera en HEAD du prompt final)
prefixes.push({ text: GEMINI_BLOCK, priority: 1000 });

// CORRECT - Autres éléments en SUFFIX (après Gemini)
suffixes.push({ text: AVOID_SECTION, priority: 100 });

// ❌ INTERDIT - Ne jamais mettre un autre PREFIX avec priority > GEMINI
// prefixes.push({ text: BIOMETRIC_LOCK, priority: 1001 }); // WRONG!
```

### Erreur Historique v8.0.14:
Le `BIOMETRIC_LOCK_CREATIVE` était ajouté comme PREFIX avec haute priorité, ce qui le plaçait AVANT Gemini dans le prompt final. Cela cassait la direction intelligente de Gemini et figeait la posture de manière non désirée.

**Solution v8.0.15**: Suppression de BIOMETRIC_LOCK_CREATIVE et ajout des protections d'identité dans AVOID_SECTION (suffixe).

---

## 📰 v8.0.16 - BALANCED MODE POSE/ANGLE FIX + PROMPT OPTIMIZATION

### Problème Détecté
Le mode Creative BALANCED verrouillait la pose pour les variants 0-2, alors que les règles dans:
- `goldenMasterPrompt.ts:680-687`: "MODERATELY DIFFERENT pose/angle"
- `contextualDerivatives.ts:251`: "optimized natural pose with subtle angle refinements"
- `derivativeConstraints.ts:41`: "Pose and angle adjustments authorized"

Ces règles étaient IGNORÉES car `CREATIVE_TRANSFORM_SCOPES` avait `allowPoseAdjustment: false` pour V0-V2.

### Solution: `applyBalancedUpgrade()` (promptGenerator.ts:413-431)
```typescript
// BALANCED = POSE/ANGLE UNLOCKED pour tous les variants
if (intensity === 'balanced') {
  const balancedUpgrade = {
    ...baseScope,
    allowPoseAdjustment: true,      // UNLOCK
    allowCompositionShift: true,    // UNLOCK
  };
}
```

### Règles Pose/Angle par Intensité (Creative Mode)
| Intensité | Pose | Angle | Comportement |
|-----------|------|-------|--------------|
| SUBTLE | Très proche original | Préservé | Minimal changes |
| BALANCED | Modérément différente | Légers ajustements | Natural improvements |
| INTENSE | Dramatiquement différente | Changements audacieux | Magazine-worthy |

### Optimisation Prompt (-82% tokens)
| Section | Avant | Après | Réduction |
|---------|-------|-------|-----------|
| EYE_REFLECTION_SAFEGUARD | 24 lignes | 4 lignes | -83% |
| ZONE SYSTEM | ~80 lignes | ~10 lignes | -87% |
| SCOPE DIRECTIVE | ~20 lignes | ~6 lignes | -70% |
| LIGHTING (ENHANCE) | ~25 lignes | ~5 lignes | -80% |
| LIGHTING (PRESERVE) | ~22 lignes | ~3 lignes | -86% |
| LIGHTING (RELIGHT) | ~28 lignes | ~6 lignes | -79% |
| **TOTAL** | ~200 lignes | ~35 lignes | **-82%** |

---

## 🔧 GOLDEN MASTER v5.9.4 - SAFETY GUARDRAILS v2.0 (Sharp → Gemini Vision)

### Objectif: Corriger le bug des Safety Guardrails désactivées

**Problème identifié**: Les Safety Guardrails (Phase 2.1) étaient **100% désactivées** en production depuis leur création !

**Cause racine**: La bibliothèque **Sharp** (traitement d'image) utilise des bindings natifs C++ (libvips) qui sont **incompatibles** avec Supabase Edge Functions (Deno runtime).

```
Error: Could not load the "sharp" module using the runtime
Possible solutions: Manually install libvips >= 8.15.0
```

**Impact du bug**:
- Toutes les variantes passaient sans vérification de sur-traitement
- Les variantes sur-saturées, sur-sharpened, ou avec artefacts n'étaient jamais rejetées
- Le code avait un `try-catch` qui "avalait" silencieusement l'erreur

### Solution Implémentée: Gemini Vision

**Philosophie**: Utiliser l'ultra-intelligence de Gemini pour détecter le sur-traitement au lieu de calculs de pixels bruts.

| Aspect | v1.0 (Sharp - BROKEN) | v2.0 (Gemini Vision - FIXED) |
|--------|----------------------|------------------------------|
| **Méthode** | Statistiques pixels (contrast, sharpness, noise) | Analyse visuelle IA |
| **Runtime** | ❌ Incompatible Deno | ✅ Compatible Deno |
| **Intelligence** | Calculs mathématiques | Compréhension contextuelle |
| **Détection** | Seuils numériques | Détection sémantique |

### Nouvelle Fonction: `detectOverProcessingWithGemini()`

**Localisation**: `_shared/aiClient.ts` (lignes 1104-1315)

```typescript
export async function detectOverProcessingWithGemini(
  originalBase64: string,
  variantBase64: string
): Promise<{
  accepted: boolean;
  safetyLevel: 'GREEN' | 'YELLOW' | 'RED';
  severity: number;
  flags: {
    overSaturation: boolean;
    overSharpening: boolean;
    luminanceClipping: boolean;
    unnaturalContrast: boolean;
    artifactIntroduction: boolean;
  };
  recommendation: string;
}>
```

**Comportement**:
- Envoie les 2 images (original + variant) à Gemini 2.0 Flash
- Gemini compare et détecte les artefacts de sur-traitement
- Retourne un score de sévérité (0-100) et des flags spécifiques

### Critères de Détection (Prompt Gemini)

| Critère | Description | Seuils |
|---------|-------------|--------|
| **Over-Saturation** | Couleurs néon, teint orange/rose | Safe: +0-30%, Warning: +30-50%, Critical: >50% |
| **Over-Sharpening** | Halos blancs autour des contours | Safe: naturel, Warning: halos visibles, Critical: halos prononcés |
| **Luminance Clipping** | Noirs bouchés, blancs cramés | Safe: plage tonale complète, Critical: perte de détails |
| **Unnatural Contrast** | Contraste HDR artificiel | Safe: naturel, Warning: +40-60%, Critical: >60% |
| **Artifacts** | Artefacts, banding, hallucinations IA | Safe: aucun, Critical: artefacts visibles |

### Niveaux de Sécurité

| Niveau | Sévérité | Action |
|--------|----------|--------|
| 🟢 **GREEN** | 0-30 | Accepté sans pénalité |
| 🟡 **YELLOW** | 31-60 | Accepté avec pénalité score (-15% max) |
| 🔴 **RED** | 61-100 | **REJETÉ** - Variante trop dégradée |

### Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `_shared/aiClient.ts` | +`detectOverProcessingWithGemini()` (~210 lignes) |
| `_shared/safetyGuardrails.ts` | Réécrit pour utiliser Gemini au lieu de Sharp |
| `enhance-image/index.ts` | Simplifié - passe base64 directement (plus de conversion Uint8Array) |

### Fallback Behavior

En cas d'échec de l'appel Gemini (timeout, rate limit, etc.):
- **Accepter la variante par défaut** (Option A choisie par l'utilisateur)
- Log warning pour monitoring
- Ne pas bloquer le flux de génération

### Impact Performance

- **+1 appel Gemini** par variante (4 appels supplémentaires par génération)
- **Latence**: ~1-2s par analyse (Gemini 2.0 Flash est rapide)
- **Coût**: Minimal (images compressées, prompt court)

### Fonctions Dépréciées

Les fonctions Sharp suivantes sont marquées `@deprecated`:
- `computeImageStatistics()` - Retourne des valeurs dummy
- `detectOverProcessing()` - Retourne toujours GREEN

---

## 🆕 GOLDEN MASTER v5.9.3 - BIOMETRIC GUARD FAITHFUL FIX (Full Body + Upper Body)

### Objectif: Résoudre le conflit Faithful + Target Corps (Full/Upper) + Image Closeup

**Problème identifié**: Le BIOMETRIC GUARD s'activait même en mode Faithful, créant une contradiction:
- **FAITHFUL**: "Do NOT change geometry/pose/shape" = Ne pas inventer de pixels
- **BIOMETRIC GUARD**: "Generate body extension" = Inventer ~40-70% de l'image

**Conflit**: Mode Faithful + Target "Full Body" ou "Upper Body" + Source "Closeup" = Instructions contradictoires!

**v5.9.3 Extension**: Même logique maintenant appliquée pour **Upper Body** (Haut du corps):
- Si l'image source = visage uniquement (CLOSEUP/EXTREME_CLOSEUP)
- Et target = "Upper Body" / "Haut du corps"
- En mode Faithful → BLOQUER l'extension (générer des épaules/torse = inventer ~40% de l'image)

### Solution Implémentée

**BIOMETRIC GUARD maintenant conditionnel au mode ET gère les deux targets:**

| Mode | Source Closeup + Target (Full Body OU Upper Body) | Action |
|------|---------------------------------------------------|--------|
| **CREATIVE** | ✅ BIOMETRIC GUARD s'active | Extension biométrique avec proportions anatomiques |
| **FAITHFUL** | 🛡️ FRAMING_CONFLICT_BLOCKED | Bloquer l'extension, préserver le framing original |

### Code Implémenté (analyze-image:760-792)

```typescript
// 🛡️ GUARD 1: BIOMETRIC BODY EXTENSION
// ⚠️ v2.4.2 FIX: Only in Creative mode - Faithful cannot invent body pixels
// Handles BOTH Full Body AND Upper Body targets when source is closeup (face only)
const isBodyExtensionNeeded = isCloseupSource && (isFullBodyTarget || isUpperBodyTarget);
const targetFramingLabel = isFullBodyTarget ? 'full-body' : 'upper-body';

if (isBodyExtensionNeeded) {
  if (isCreativeMode) {
    // Creative mode: Allow biometric body extension
    const extensionInstruction = isFullBodyTarget
      ? ' CRITICAL: Generate anatomically precise full-body extension...'
      : ' CRITICAL: Generate anatomically precise upper-body extension...';
    coherentPrompt += extensionInstruction;
    modifications.push('BIOMETRIC_EXTENSION');
  } else if (isFaithfulMode) {
    // Faithful mode: BLOCK body extension - log conflict
    console.log(`[Guard] ⚠️ FRAMING CONFLICT DETECTED - ${targetFramingLabel} requested...`);
    coherentPrompt += ` FRAMING OVERRIDE: Source is closeup, target is ${targetFramingLabel}, but FAITHFUL mode prohibits body generation.`;
    modifications.push('FRAMING_CONFLICT_BLOCKED');
  }
}
```

### Variables Ajoutées (analyze-image:699-700)

```typescript
const isFullBodyTarget = sub.includes('full body') || sub.includes('corps entier') || sub.includes('full_body');
const isUpperBodyTarget = sub.includes('upper body') || sub.includes('haut du corps') || sub.includes('upper_body');
```

### Logs de Diagnostic

```
// Full Body case:
[Guard] ⚠️ FRAMING CONFLICT DETECTED - Recipe 1: full-body requested but source is CLOSEUP.
FAITHFUL mode cannot extend body - preserving original framing. Use CREATIVE mode for body generation.

// Upper Body case:
[Guard] ⚠️ FRAMING CONFLICT DETECTED - Recipe 1: upper-body requested but source is CLOSEUP.
FAITHFUL mode cannot extend body - preserving original framing. Use CREATIVE mode for body generation.
```

### Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `analyze-image/index.ts` | +isUpperBodyTarget variable (ligne 700) |
| `analyze-image/index.ts` | BIOMETRIC GUARD gère Full Body + Upper Body |
| `analyze-image/index.ts` | Instructions différenciées selon target (full-body vs upper-body) |
| `analyze-image/index.ts` | v2.4.2-BIOMETRIC-UPPER-BODY |

---

## 🔧 GOLDEN MASTER v5.9.1 - COMPLIANCE GUARDS V2 FIXED (All Rules Reconnected)

### Objectif: Reconnecter TOUTES les règles déconnectées du système

**Problème résolu v5.9.0**: Plusieurs règles documentées n'étaient pas réellement appliquées:
- Règles maquillage par intensité (Creative) → Dépendait 100% de Gemini
- Règles pose/angle par intensité → `allowGeometryCorrection` loggé mais jamais utilisé
- Limites staging par intensité → Aucune vérification du nombre d'éléments
- Règles gender (male = jamais maquillage) → Passées mais pas vérifiées

**Corrections v5.9.1** (audit post-implémentation):
- ✅ **Groupes mixtes (F+M)**: Ajout instruction spécifique "Apply makeup ONLY to female subjects"
- ✅ **Faux positifs "angle"**: Utilisation de termes précis (viewing angle, camera angle) au lieu de juste "angle"
- ✅ **Staging TRIM réel**: Les données sont vraiment modifiées, pas juste un warning
- ✅ **FAITHFUL + focus=Maquillage**: Support ajouté selon la documentation

**Solution**: **Compliance Guards v2.0.0** - 4 nouveaux guards d'enforcement:

### Nouveaux Guards Implémentés

| Guard | Trigger | Action |
|-------|---------|--------|
| 💄 **MAKEUP GUARD** | Creative + Female + Adult + Human | Injecte instructions maquillage selon intensité |
| 🎭 **POSE/ANGLE GUARD** | Human category | Block/Limit/Authorize selon mode×intensité |
| 📦 **STAGING LIMIT GUARD** | staging_suggestions.add > 0 | Trim selon limites (intense=5, balanced=2, subtle=1) |
| 🚫 **GENDER ENFORCEMENT** | Male + Human | Supprime toute instruction de maquillage |

### Matrice d'Application

**💄 MAKEUP GUARD:**
| Mode | Intensité | Focus=Makeup | Focus=Autre |
|------|-----------|--------------|-------------|
| Creative | Intense | Bold cosplay + manicure | OBLIGATOIRE si absent |
| Creative | Balanced | Polished colorful | POSSIBLE (suggestion) |
| Creative | Subtle | Visible aesthetic | Non applicable |
| Faithful | Intense | Très visible, élégant + manucure légère | ❌ Skip |
| Faithful | Balanced | Visible, élégant + couleur légère | ❌ Skip |
| Faithful | Subtle | Subtil, pas de manucure | ❌ Skip |

**🎭 POSE/ANGLE GUARD:**
| Mode | Intensité | Comportement |
|------|-----------|--------------|
| Faithful | * | BLOCK - Supprime toute instruction de pose |
| Creative | Subtle | BLOCK - Supprime toute instruction de pose |
| Creative | Balanced | LIMIT - Bloque "dramatic", autorise "moderate" |
| Creative | Intense | AUTHORIZE - Injecte autorisation si absente |

**📦 STAGING LIMIT GUARD:**
| Intensité | Max Items | Exemple |
|-----------|-----------|---------|
| Intense | 5 | 4 accessoires + 1 objet |
| Balanced | 2 | 1 objet OU 2 accessoires |
| Subtle | 1 | 1 item max |

### Logs de Diagnostic

```
[Guard] 🛡️ COMPLIANCE GUARD SYSTEM v2.0.0 - Checking 4 recipes...
[Guard] 📊 Context: category="Selfie/Portrait", subCategory="Face", framing="MEDIUM_SHOT"
[Guard] 📊 Extended: gender="female", confidence=0.92, age="adult", intensity="intense"
[Guard] 🔍 NEW guards: MAKEUP=true, POSE=true, STAGING_LIMIT=false, GENDER=false
[Guard] 💄 MAKEUP GUARD ACTIVATED - Recipe 1: Missing mandatory makeup for Creative Intense
[Guard] 🎭 POSE GUARD ACTIVATED - Recipe 2: Authorizing pose changes for Creative Intense
[Guard] ✅ COMPLIANCE ENFORCEMENT COMPLETE: 2 guard injection(s) applied
```

### Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `analyze-image/index.ts` | +4 nouveaux guards dans `applyComplianceGuards()` |
| `analyze-image/index.ts` | `ComplianceContext` étendu avec gender/age/staging/intensity |
| `analyze-image/index.ts` | +Support groupes mixtes (isMixed) |
| `analyze-image/index.ts` | +Détection pose/angle améliorée (viewing angle, camera angle) |
| `analyze-image/index.ts` | +Pre-trim staging_suggestions avant la boucle |
| `analyze-image/index.ts` | +Support FAITHFUL + focus=Maquillage |
| `analyze-image/index.ts` | v2.4.0-COMPLIANCE-GUARDS-V2-FIXED |

---

## 🔬 BLUR BOOST v9.6.2 - Automatic Quality Restoration ✅ IMPLEMENTED

### Objectif: Corriger automatiquement les images floues sans compromis

**Problème résolu**: Les images floues restaient avec du grain au lieu d'être nettes car la strength était trop conservative. Le système n'avait pas assez de "latitude" pour reconstruire les détails perdus.

**Solution**: **BLUR BOOST** - Détection automatique du flou et augmentation de la strength.

**✅ STATUS: IMPLÉMENTÉ en v9.6.2** (était documenté mais non implémenté jusqu'à v9.6.2)

### Mécanisme

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    BLUR BOOST v9.6.2 - Auto-Detection                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  1. Gemini détecte: technical_diagnosis.sharpness = "soft" | "motion_blur" | "out_of_focus"
│                                                                          │
│  2. enhance-image détecte ce flag et BOOST la strength:                 │
│     - FAITHFUL Intense: 0.50 → 0.62 (+0.12)                             │
│     - FAITHFUL Balanced: 0.45 → 0.57 (+0.12)                            │
│     - CREATIVE Balanced: 0.65 → 0.70 (capped)                           │
│                                                                          │
│  3. Cap de sécurité: JAMAIS > 0.70 (préservation identité)              │
│                                                                          │
│  AVANT: Image floue → strength 0.50 → grain au lieu de netteté          │
│  APRÈS: Image floue → strength 0.62 → reconstruction détails propre     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Implémentation v9.6.2 (enhance-image/index.ts L655-673)

```typescript
// 🔬 BLUR BOOST v5.8.0 - Automatic Quality Restoration
const BLUR_BOOST_AMOUNT = 0.12;
const BLUR_BOOST_MAX_CAP = 0.70;

const sharpnessValue = geminiAnalysisData?.technical_diagnosis?.sharpness || 'sharp';
const isBlurry = sharpnessValue === 'soft' ||
                 sharpnessValue === 'motion_blur' ||
                 sharpnessValue === 'out_of_focus';

let finalStrength = modeConfig.strength;
if (isBlurry) {
  finalStrength = Math.min(BLUR_BOOST_MAX_CAP, modeConfig.strength + BLUR_BOOST_AMOUNT);
  console.log(`[Variant ${i}] 🔬 BLUR BOOST ACTIVATED: strength ${modeConfig.strength} → ${finalStrength}`);
}
```

### Synergie v9.6

| Composant | Rôle | Fichier |
|-----------|------|---------|
| SMART_RESTORATION_LOCK | Prompt: "Sharpen aggressively" (QUOI faire) | promptGenerator.ts |
| BLUR BOOST | Strength: +0.12 latitude (COMBIEN changer) | enhance-image/index.ts |

### Paramètres

| Paramètre | Valeur | Raison |
|-----------|--------|--------|
| `BLUR_BOOST_AMOUNT` | +0.12 | 12% de latitude supplémentaire pour reconstruction |
| `BLUR_BOOST_MAX_CAP` | 0.70 | Ne jamais dépasser 70% même avec boost (préserve identité) |

### Conditions de Déclenchement

| Valeur sharpness | Boost activé? | Raison |
|------------------|---------------|--------|
| `"sharp"` | ❌ Non | Image déjà nette |
| `"soft"` | ✅ Oui | Légèrement floue |
| `"motion_blur"` | ✅ Oui | Flou de mouvement |
| `"out_of_focus"` | ✅ Oui | Hors focus |

### Logs Attendus

```
[Variant 0] 🔬 BLUR BOOST ACTIVATED: sharpness="soft" → strength 0.50 → 0.62 (+0.12)
[Variant 1] 🔬 Image sharp: sharpness="sharp" → strength 0.50 (no boost)
```

### Ordre des Guards (Important)

```
1. Calcul strength initial (universalMatrix)
2. 🔬 BLUR BOOST ← Augmente si flou (+0.12, cap 0.70)
3. 📸 ZOOM GUARD ← Peut réduire si zoom risk
4. 🛡️ BIOMETRIC CAP ← Peut réduire si Creative Intense + Human
5. → finalStrength utilisée pour génération
```

---

## 🔗 GOLDEN MASTER v5.7.0 - RECIPE-BLEND ALIGNMENT (The Missing Link)

### Objectif: Connecter les Recettes Gemini aux Signature Blends

**Problème résolu**: Les 4 recettes générées par Gemini n'étaient PAS structurées pour correspondre aux 4 Signature Blends. Gemini générait des recettes dans un ordre arbitraire, causant des CONFLITS lors de la fusion avec les blends.

**Exemple du conflit:**
```
AVANT (Désalignement):
Recipe 0 de Gemini: "Optimize lighting..."  ←→  V0 Purist dit: "Enhance TEXTURE..."
= CONTRADICTION → L'IA reçoit des instructions conflictuelles
```

**Solution**: Ajouter une instruction explicite dans le Golden Master Prompt pour que Gemini structure ses 4 recettes dans l'ordre des blends.

### Nouvelle Instruction dans goldenMasterPrompt.ts

```
🎨 CRITICAL: 4 RECIPE STRUCTURE (Aligned with Visual Philosophies)

RECIPE 0 (INDEX 0) - "THE PURIST" → TEXTURE & OPTICAL EXCELLENCE
- technical_focus[0] MUST be: "texture" OR "sharpness"
- coherentPrompt MUST emphasize: High-frequency detail, deconvolution, optical clarity

RECIPE 1 (INDEX 1) - "THE SCULPTOR" → LIGHTING & VOLUME
- technical_focus[0] MUST be: "lighting" OR "contrast"
- coherentPrompt MUST emphasize: Shadow sculpting, volumetric light, dodge & burn

RECIPE 2 (INDEX 2) - "THE EDITORIAL" → COLOR & MOOD
- technical_focus[0] MUST be: "color_grading"
- coherentPrompt MUST emphasize: Cinematic grading, split toning, mood

RECIPE 3 (INDEX 3) - "THE CORRECTOR" → INTELLIGENT PROBLEM-SOLVING
- technical_focus[0] is FREE (best overall fix for THIS image)
- coherentPrompt MUST emphasize: The BIGGEST technical problem detected
```

### Architecture Corrigée

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    ARCHITECTURE ALIGNÉE (v5.7.0)                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  GEMINI GÉNÈRE (ordre FORCÉ):               BLENDS (par index):         │
│  ┌──────────────────────────────┐           ┌─────────────────────────┐ │
│  │ Recipe 0: Focus TEXTURE      │    ===    │ V0: PURIST (Texture)    │ │
│  │ Recipe 1: Focus LIGHTING     │    ===    │ V1: SCULPTOR (Light)    │ │
│  │ Recipe 2: Focus COLOR        │    ===    │ V2: EDITORIAL (Color)   │ │
│  │ Recipe 3: Focus INTELLIGENT  │    ===    │ V3: CORRECTOR (Intel)   │ │
│  └──────────────────────────────┘           └─────────────────────────┘ │
│                                                                          │
│  FUSION COHÉRENTE (plus de conflit):                                    │
│  V0 dit: "ENHANCE TEXTURE..." + Recipe 0 dit: "texture sharpening..."   │
│  = SYNERGIE → Instructions complémentaires                              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Le Chaînon Manquant

| Élément | Existait Avant | Manquait |
|---------|----------------|----------|
| Signature Blends (4 philosophies) | ✅ `promptGenerator.ts` | - |
| Fusion blend + coherentPrompt | ✅ `enhance-image/index.ts` | - |
| technical_focus dans recettes | ✅ Schema Gemini | - |
| **Instruction d'alignement à Gemini** | ❌ | ✅ Ajouté v5.7.0 |

### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `_shared/goldenMasterPrompt.ts` | +40 lignes: Section "4 RECIPE STRUCTURE" dans `buildRecipeGenerationGuidelines()` |
| `_shared/goldenMasterPrompt.ts` | Exemples JSON mis à jour avec les bons technical_focus alignés |

### Impact Attendu

| Variante | Avant v5.7.0 | Après v5.7.0 |
|----------|--------------|--------------|
| **V0 (Purist)** | Recevait parfois "lighting" de Gemini → Conflit | Reçoit toujours "texture/sharpness" → Synergie |
| **V1 (Sculptor)** | Recevait parfois "color" de Gemini → Conflit | Reçoit toujours "lighting/contrast" → Synergie |
| **V2 (Editorial)** | Recevait parfois "texture" de Gemini → Conflit | Reçoit toujours "color_grading" → Synergie |
| **V3 (Corrector)** | Fonctionnait déjà (philosophie adaptative) | Toujours intelligent et adaptatif |

---

## 🎨 GOLDEN MASTER v5.6.0 - SMART FAITHFUL (Atmosphere Unlocked)

### Objectif: Libérer l'Atmosphère tout en Préservant l'Identité

**Problème résolu**: Les Guards 3 et 4 (Faithful + Editorial, Faithful + ALL) tuaient l'identité visuelle des blends. En mode Faithful, les variantes 1-3 produisaient des résultats génériques car l'atmosphère (éclairage, couleur, texture) était bloquée.

**Solution**: **SMART FAITHFUL** - Nouvelle philosophie qui distingue IDENTITÉ et ATMOSPHÈRE:
- **IDENTITÉ** (toujours préservée): Visage, corps, pose, expression, anatomie
- **ATMOSPHÈRE** (maintenant débloquée): Éclairage, color grading, texture enhancement

### Philosophie SMART FAITHFUL

```
┌─────────────────────────────────────────────────────────────────────┐
│                     SMART FAITHFUL v1.0                              │
│         "Préserver l'identité, libérer l'atmosphère"                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   AVANT (Guards 3 & 4):                                             │
│   ├── Mode Faithful + Editorial = Color grading DÉSACTIVÉ           │
│   ├── Mode Faithful + ALL = "Preserve everything" universel         │
│   └── Résultat: 3 variantes génériques, 1 seule (Corrector) unique  │
│                                                                      │
│   APRÈS (SMART FAITHFUL):                                           │
│   ├── Mode Faithful = Identité préservée                            │
│   ├── Atmosphère = Débloquée pour tous les blends                   │
│   └── Résultat: 4 variantes distinctes et professionnelles          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Rationale du Changement

Un retoucheur professionnel sait que changer l'éclairage ou la colorimétrie ne change PAS l'identité d'une personne:
- Ajouter un dodge & burn volumétrique ≠ Changer le visage
- Appliquer un color grading cinématique ≠ Modifier l'expression
- Rehausser les textures haute fréquence ≠ Altérer l'anatomie

### Guards Conservés (2 Guards)

| Guard | Condition | Action | Rationale |
|-------|-----------|--------|-----------|
| **🔍 Guard 1: Zoom** | zoomRisk HIGH + Purist | Désactive sharpening agressif | Évite l'hallucination de détails |
| **👥 Guard 2: Group** | >2 personnes + Sculptor | Désactive lighting dramatique | Évite les ombres incohérentes |

### Guards Supprimés (v5.6.0)

| Guard | Ancienne Condition | Raison Suppression |
|-------|-------------------|-------------------|
| ~~Guard 3: Editorial~~ | Faithful + Editorial | Bloquait tout color grading, tuant l'identité Editorial |
| ~~Guard 4: Universal~~ | Faithful + ALL (sauf V4) | "Preserve everything" rendait V1-V3 génériques |

### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `_shared/promptGenerator.ts` | Suppression Guards 3 & 4, commentaire explicatif SMART FAITHFUL |
| `_shared/promptGenerator.ts` | Suppression negative prompts associés (color grading, cinematic color, etc.) |

### Impact sur les Variantes

| Variante | Avant v5.6.0 | Après v5.6.0 |
|----------|--------------|--------------|
| **V1 (Purist)** | Générique en Faithful | Texture haute fréquence active |
| **V2 (Sculptor)** | Générique en Faithful | Dodge & burn volumétrique actif |
| **V3 (Editorial)** | Color grading bloqué | Color grading cinématique actif |
| **V4 (Corrector)** | Seule variante distinctive | Toujours intelligent et adaptatif |

---

## 🔒 GOLDEN MASTER v5.5.0 - COMPLIANCE GUARDS (Belt & Suspenders Enforcement)

### Objectif: Garantir l'Exécution des Lois Critiques

**Problème résolu**: Gemini reçoit les instructions (Biometric Body, Restoration, OCR Protection) mais les applique de manière aléatoire dans son `coherentPrompt`.

**Solution**: **Compliance Guards** - Stratégie "ceinture ET bretelles":
1. **Pédagogie (Ceinture)**: Exemples BAD vs GOOD dans le prompt système
2. **Force (Bretelles)**: Injection post-traitement si Gemini a oublié

### Guards Implémentés (8 Guards Total - v2.0.0)

**Guards Originaux v1.0.0:**

| Guard | Trigger | Injection si Manquant |
|-------|---------|----------------------|
| **🧬 BIOMETRIC GUARD** | Source=CLOSEUP + Target=(Full Body **OU** Upper Body) + **CREATIVE** | Analyse biacromial, somatotype, proportions squelettiques |
| ↳ *v5.9.3 FIX* | Source=CLOSEUP + Target=(Full Body **OU** Upper Body) + **FAITHFUL** | FRAMING_CONFLICT_BLOCKED (préserver framing original) |
| **🔬 RESTORATION GUARD** | technical_diagnosis.sharpness ≠ sharp | Deconvolution, Laplacian edge enhancement, motion deblur |
| **📦 OCR GUARD** | category = Product | Protection texte/logo, OCR integrity, zero distortion |
| **🐾 ANTI-CARTOON GUARD** | category = Animal + mode = Creative | National Geographic style, Kajiya-Kay fur, NO CGI/cartoon |

**Nouveaux Guards v2.0.0 (voir section v5.9.0):**

| Guard | Trigger | Injection si Manquant |
|-------|---------|----------------------|
| **💄 MAKEUP GUARD** | Creative + Female + Adult + Human | Instructions maquillage selon intensité |
| **🎭 POSE/ANGLE GUARD** | Human category | Block/Limit/Authorize pose selon mode×intensité |
| **📦 STAGING LIMIT GUARD** | staging_suggestions.add > limite | Trim au maximum autorisé par intensité |
| **🚫 GENDER ENFORCEMENT** | Male + Human + maquillage détecté | Supprime toute instruction de maquillage |

### Architecture avec Compliance Guards

```
FLUX ANALYSE IMAGE (analyze-image/index.ts)

1. Gemini Vision Analysis
   → Reçoit Golden Master Prompt avec COMPLIANCE EXAMPLES
   → Génère coherentPrompt (devrait suivre les règles)
   ↓
2. normalizeStrategies()
   → Formate les recettes
   → Smart-Rescue si coherentPrompt manquant
   ↓
3. validateGeminiRecipes()
   → Valide la structure des données
   ↓
4. 🛡️ applyComplianceGuards() ← NOUVEAU v5.5.0
   → Vérifie présence des termes critiques dans coherentPrompt
   → Injecte les règles manquantes avec préfixe "CRITICAL:"
   → Log chaque activation: [Guard] 🛡️ BIOMETRIC GUARD ACTIVATED
   ↓
5. Final strategies → Frontend
```

### Exemples de Compliance (dans goldenMasterPrompt.ts)

Le système inclut maintenant des exemples pédagogiques BAD vs GOOD pour chaque guard:

```
❌ BAD (générique): "Extend the image to show full body."
✅ GOOD (compliant): "CRITICAL: ACTIVATING BIOMETRIC EXTENSION.
   Analyzed neck width indicates mesomorphic structure.
   Biacromial ratio ~1:2.3. Generate anatomically precise body..."
```

### Logs de Diagnostic

```
[Guard] 🛡️ COMPLIANCE GUARD SYSTEM v2.0.0 - Checking 4 recipes...
[Guard] 📊 Context: category="Selfie/Portrait", subCategory="Full Body", framing="CLOSEUP"
[Guard] 🔍 Guard eligibility: BIOMETRIC=true, RESTORATION=false, OCR=false, ANTI-CARTOON=false
[Guard] 🛡️ BIOMETRIC GUARD ACTIVATED - Recipe 1: Missing body extension physics
[Guard] 📝 Recipe 1 compliance injections: BIOMETRIC_EXTENSION
[Guard] ✅ COMPLIANCE ENFORCEMENT COMPLETE: 1 guard injection(s) applied
```

### Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `_shared/goldenMasterPrompt.ts` | +`buildComplianceExamples()` - Section pédagogique BAD vs GOOD |
| `analyze-image/index.ts` | +`applyComplianceGuards()` - Fonction d'injection post-traitement |
| `analyze-image/index.ts` | v2.4.1-BIOMETRIC-FAITHFUL-FIX - 8 guards + framing conflict resolution |

---

## 🔒 GOLDEN MASTER v5.4.0 - BLEND GUARDS (Law Hierarchy Enforcement)

### Objectif: Empêcher les Conflits de Lois

**Problème résolu**: Les Signature Blends pouvaient violer des lois supérieures (Zoom Guard, Group Safety, Faithful Mode).

**Solution**: **Blend Guards** - Système de gardes-fous qui vérifie la hiérarchie des lois AVANT d'appliquer un blend.

### Hiérarchie des Lois

```
PRIORITÉ 1: ZOOM GUARD (anti-hallucination)
    │
    ▼
PRIORITÉ 2: GROUP SAFETY (protection multi-personnes)
    │
    ▼
PRIORITÉ 3: MODE CONSTRAINTS (Faithful/Creative)
    │
    ▼
PRIORITÉ 4: BLEND INSTRUCTIONS (philosophie visuelle)
```

### Guards Implémentés (Mis à jour v5.6.0)

| Conflit | Guard | Action | Statut |
|---------|-------|--------|--------|
| **Zoom HIGH + Purist** | Zoom Guard Override | Désactive sharpening agressif → Gentle USM only | ✅ Actif |
| **>2 personnes + Sculptor** | Group Safety Override | Désactive lighting dramatique → Soft wraparound fill | ✅ Actif |
| ~~**Faithful + Editorial**~~ | ~~Mode Override~~ | ~~Désactive color grading~~ | ❌ Supprimé v5.6.0 |
| ~~**Faithful + ALL**~~ | ~~Universal Constraint~~ | ~~Préserve composition, pose~~ | ❌ Supprimé v5.6.0 |

> **Note v5.6.0**: Les Guards 3 et 4 ont été supprimés car ils tuaient l'identité visuelle des blends. Voir section SMART FAITHFUL v5.6.0 pour le détail du rationale.

### Architecture avec Guards

```
                    ┌──────────────────────────────────────┐
                    │     EARLY ZOOM RISK CALCULATION       │
                    │   (AVANT création du blend)           │
                    └──────────────────────────────────────┘
                                      │
                                      ▼
                    ┌──────────────────────────────────────┐
                    │     SIGNATURE BLEND CREATION          │
                    │   (getSignatureBlend())               │
                    └──────────────────────────────────────┘
                                      │
                                      ▼
                    ┌──────────────────────────────────────┐
                    │     🛡️ BLEND GUARDS APPLICATION       │
                    │   (applyBlendGuards())                │
                    │   - Check Zoom Risk vs Blend          │
                    │   - Check Person Count vs Blend       │
                    │   - Check Render Mode vs Blend        │
                    │   → Inject override warnings          │
                    │   → Add guard-specific negatives      │
                    └──────────────────────────────────────┘
                                      │
                                      ▼
                    ┌──────────────────────────────────────┐
                    │     GUARDED BLEND → FINAL PROMPT      │
                    └──────────────────────────────────────┘
```

### Corrections Anti-Contamination Sémantique (Physics Only)

Les Signature Blends utilisent désormais un vocabulaire **100% physique/optique**:

| Avant (Contaminant) | Après (Physics Only) | Raison |
|---------------------|----------------------|--------|
| `"Softbox Corporate Lighting"` | `"45° Diffused Key Light"` | "Corporate" = contexte destination |
| `"warm, romantic contrast"` | `"warm golden-hour contrast (3200K)"` | "Romantic" = contexte destination |
| `"High-Key Fashion Lighting"` | `"Ring Light Setup"` | "Fashion" = contexte destination |
| `"classic romantic film look"` | `"Kodak Portra 400 Film Emulation"` | "Romantic" = contexte destination |
| `"Studio quality"` | `"Controlled illumination"` | "Studio" = contexte lieu |

### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `promptGenerator.ts` | +120 lignes: `applyBlendGuards()`, `BlendGuardConditions` interface |
| `promptGenerator.ts` | Corrections Physics Only dans les 4 builders |
| `enhance-image/index.ts` | Early zoom calculation + guards integration |

### Code d'Intégration

```typescript
// 1. Early Zoom Risk Calculation
const earlyZoomRisk = calculateZoomRisk(analysisData?.detected_framing, subCategory, category);
const personCount = analysisData?.person_count || 1;

// 2. Create Blend
let signatureBlend = getSignatureBlend(variantIndex, analysisData, derivative, intensity);

// 3. Apply Guards (BEFORE using blend)
const guardConditions: BlendGuardConditions = {
  zoomRiskLevel: earlyZoomRisk.riskLevel,
  personCount: personCount,
  renderMode: renderMode
};
signatureBlend = applyBlendGuards(signatureBlend, variantIndex, guardConditions);

// 4. Use guarded blend in prompt
variantPrompt = `${signatureBlend.philosophy}...`;
```

---

## 🎨 GOLDEN MASTER v5.3.0 → v6.0.0 - SIGNATURE BLENDS (4×CORRECTOR Architecture)

### Objectif: Diversité Visuelle des 4 Variantes SANS effet filtre

**Problème original v5.3.0**: Les 4 variantes générées étaient visuellement trop similaires.
**Nouveau problème v5.x**: Les philosophies artistiques (Purist/Sculptor/Editorial) donnaient un effet "filtre Instagram".

**Solution v6.0.0**: **4×CORRECTOR** - Toutes les variantes sont des corrections intelligentes avec des PRIORITÉS différentes:

| Variante | Nom Frontend | Philosophie | Priorité de Correction |
|----------|--------------|-------------|------------------------|
| **V1** | Texture Peau Naturelle | SKIN FOCUS | Texture peau, pores, identité, skin tone |
| **V2** | Équilibre Lumière | LIGHT BALANCE | Exposure, shadows, highlights, dynamic range |
| **V3** | Précision Couleur | COLOR ACCURACY | White balance, color casts, saturation naturelle |
| **V4** | Correction Complète | FULL TECHNICAL | 100% piloté par Gemini (tous défauts) |

### Architecture de Fusion (inchangée)

```
                    ┌──────────────────────────────────────┐
                    │   INTELLIGENT CORRECTION PRIORITY     │
                    │   (Skin / Light / Color / Full)       │
                    └──────────────────────────────────────┘
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                      SAFETY MODIFIERS                                     │
│  (Skin Tone Protection + Framing Constraint + Rendering Mode)            │
└──────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    GEMINI COHERENT PROMPT                                 │
│  (Observations visuelles spécifiques: "ombre sur le nez", "WB jaune"...) │
└──────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────┐
│               CORRECTION TECHNICAL DIRECTIVES                             │
│                     + BASE HYGIENE (Always On)                           │
└──────────────────────────────────────────────────────────────────────────┘
```

### Principe v6.0.0: Corrections basées sur `technical_diagnosis`

Chaque blend utilise l'analyse Gemini pour construire des corrections SPÉCIFIQUES à l'image:

| Variante | Données Gemini Utilisées | Type de Corrections |
|----------|--------------------------|---------------------|
| **V1** | `detected_skin_tone`, `detected_gender`, `sharpness` | Texture peau, pores, identité |
| **V2** | `exposure`, `lighting_conditions` | Exposure, shadows, highlights |
| **V3** | `white_balance`, `saturation` | WB neutre, color casts |
| **V4** | Toutes les données `technical_diagnosis` | Correction complète |

### Modulation d'Intensité (v6.0.0 - Correction-focused)

| Intensité | Action | Philosophie |
|-----------|--------|-------------|
| **SUBTLE** | Fix critical issues only | "If you can't see it at arm's length, don't fix it" |
| **BALANCED** | Complete professional polish | "Professional restoration - fix everything, show nothing" |
| **INTENSE** | Maximum quality achievable | "Salvage and elevate - rescue any image to pro quality" |

### BASE HYGIENE (Always On)

Standards techniques minimaux appliqués systématiquement:
- Perfect White Balance
- Zero Chromatic Aberration
- High Dynamic Range (Natural)
- Correct Lens Distortion
- Clean Signal (denoise + texture)
- No compression artifacts

### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `promptGenerator.ts` | +500 lignes: `getSignatureBlend()`, 4 builders, `BASE_HYGIENE` |
| `enhance-image/index.ts` | Import + injection blend dans boucle génération |

### Impact Frontend

L'objet `strategy` renvoyé contient désormais:
```typescript
{
  name: "Variante 1 : Texture & Haute Fidélité",  // Blend title
  blendSubtitle: "The Purist",                     // Blend philosophy
  description: "...",                              // Gemini description
  // ... autres champs préservés
}
```

---

## 🔒 GOLDEN MASTER v5.2.0 - SEMANTIC PURITY

### Problème résolu: CONTAMINATION CONTEXTUELLE

**Bug identifié**: L'utilisateur sélectionne "Réseaux Sociaux" mais reçoit des suggestions de style "LinkedIn/Corporate".

**Cause racine**: Les mots décrivant la QUALITÉ étaient interprétés par Gemini comme des instructions de CONTENU:
- `"Professional Polish"` → Gemini interprète: "Rends-le corporate/LinkedIn"
- `"Studio Sublimation"` → Gemini interprète: "Mets un fond studio blanc"
- `"LinkedIn/Professional"` listé EN PREMIER → Gemini priorise ce contexte

### Corrections Sémantiques Appliquées (v2.8.0 Golden Master Prompt)

| Avant (Contaminant) | Après (Neutre) | Fichier |
|---------------------|----------------|---------|
| `"Professional Polish"` | `"Expert Polish"` | `goldenMasterPrompt.ts`, `universalMatrix.ts` |
| `"Professionally Retouched by a Studio"` | `"Expertly Retouched by a Master"` | `goldenMasterPrompt.ts` |
| `"Studio Sublimation"` | `"Expert Sublimation"` | `goldenMasterPrompt.ts`, `universalMatrix.ts` |
| `"High-End Restoration Studio"` | `"High-End Restoration Lab"` | `goldenMasterPrompt.ts` |
| `"Studio atmosphere lighting"` | `"Controlled atmosphere lighting"` | `universalMatrix.ts` |
| `"LinkedIn/Professional"` (premier) | `"Réseaux Sociaux"` (premier) | `goldenMasterPrompt.ts` |

### Audit Sémantique Préventif

Termes audités et leur statut de risque:

| Terme | Occurrences | Risque | Action |
|-------|-------------|--------|--------|
| `Cinematic/Dramatic` | 8 | 🟡 MEDIUM | Surveillance |
| `Editorial/Fashion` | 12 | 🟢 LOW | Aucune (bien scopé) |
| `Luxury/Premium/High-end` | 15 | 🟠 MEDIUM-HIGH | Surveillance |
| `Studio` (hors technique) | 23 | 🔴 HIGH | ✅ Corrigé |
| `Gourmet` | 3 | 🟡 MEDIUM | Surveillance |

### Impact Technique

- **Golden Master Prompt**: v2.7.0 → v2.8.0
- **Universal Matrix**: Behavioral descriptions corrigées
- **Derivative Examples**: Réordonnés (Réseaux Sociaux premier, LinkedIn séparé)

---

## 📌 INTRODUCTION - PHILOSOPHIE DU SYSTÈME

**Glow Up Genius** est un système d'amélioration d'image piloté par IA avec architecture neuronale distribuée:

- **Cerveau** (Gemini 2.0 Flash) → Analyse contextuelle + Génération de recettes stratégiques
- **Mains** (Nano Banana img2img) → Exécution des transformations visuelles
- **Magicien** (DÉSACTIVÉ v3.0.9) → Feature Magic Edit retirée (dysfonctionnements UI/Backend)
- **Juge** (Gemini Flash) → Scoring post-génération + Validation qualité
- **Visage** (Frontend React) → Affichage strict (Data Passthrough, zéro fallback)

**Principe fondamental**: Le système est une **chaîne de confiance** où chaque maillon préserve l'intégrité des données du précédent. Aucune couche ne doit inventer de données.

---

## 🌐 GOLDEN MASTER v2.0: UNIVERSAL MATRIX CONSOLIDATION

### PHILOSOPHIE: Fusion de la Précision avec l'Intelligence Abstraite

**Problème résolu**: Éliminer le hardcoding catégoriel tout en maintenant une matrice chirurgicale Mode × Intensité.

**Nouveautés v2.0**:

1. **🌐 UNIVERSAL MATRIX** (`_shared/universalMatrix.ts`):
   - **Mode × Intensity** → Strength calculation systématique
   - **FAITHFUL MODE** (Structure Guardian) - v6.6.0 calibration:
     - subtle: `0.38` (Invisible Cleanup - 62% pixels preserved)
     - balanced: `0.48` (Expert Sublimation - 52% pixels preserved)
     - intense: `0.58` (High-Fidelity Restoration - 42% pixels preserved)
   - **CREATIVE MODE** (Artistic Director) - v7.2.0 calibration:
     - subtle: `0.45` (Cosmetic improvements, glow authorized - lowered from 0.55 to prevent hallucinations)
     - balanced: `0.65` (Style upgrade, expert polish)
     - intense: `0.85` (FULL UNLOCK - Staging + Geometry)

2. **🔬 PHYSICS BOOSTERS** (Distance-Based, NOT Category-Based):
   - **CLOSE-UP** (EXTREME_CLOSEUP, CLOSEUP):
     - Optics: "Simulate Macro Lens Physics"
     - Vocabulary: Subsurface scattering, high-frequency texture, biological micro-structure
     - Forbidden: Smooth skin, uniform texture, plastic look
   - **MEDIUM** (MEDIUM_SHOT):
     - Optics: "Balanced Focus & Detail Preservation"
     - Vocabulary: Natural detail preservation, optical clarity
   - **DISTANT** (FULL_BODY, LONG_SHOT):
     - Optics: "Sharp Focus & High Optical Resolution"
     - Vocabulary: Sharp edges, global contrast, atmospheric perspective
     - Forbidden: Pores (invisible at this distance), micro-detail

3. **🧠 SEMANTIC STAGING** (Abstract & Universal):
   - Gemini analyse contexte sémantique: "What elements are typically present in ${context} but missing?"
   - Retourne: `staging_suggestions: { add: ["laptop", "steam"], remove: ["distracting_element"] }`
   - Injection si `mode.allowStaging === true` (tous les modes Creative avec limites différentes)
   - Limites: Intense = 4 accessoires + 1 objet | Balanced = 1 objet OU 2 accessoires | Subtle = 1 item max
   - Exemples: Food → steam/garnish, LinkedIn → laptop/pen, Dating → natural setting

4. **🎯 MODE PHILOSOPHY INJECTION** (v2.3.0 - Pose & Angle Matrix):
   - FAITHFUL (all intensities): "Do NOT change geometry/pose/shape. Technical improvements only."
   - CREATIVE Intense: "DRAMATICALLY DIFFERENT - Dramatic pose/angle authorized. Transform clothing, correct posture."
   - CREATIVE Balanced: "MODERATELY DIFFERENT - Subtle pose/angle adjustments. Professional polish."
   - CREATIVE Subtle: "STRICTLY PRESERVED - NO pose/angle change. Lighting/color only."
   - Propagated via LAW 3 in Golden Master Prompt → coherentPrompt

**Impact technique**:
- Suppression de `INTENSITY_STRENGTH_MAP` (ancien système 0.75/1.0/1.65)
- Remplacement par `getModeIntensityConfig()` dans analyze-image
- Organic Vocabulary catégoriel → Physics Boosters distance-based
- Nouveau champ: `staging_suggestions` dans l'output Gemini

### 🐛 BUGFIX v2.4.1 - staging_suggestions Passthrough

**Problèmes corrigés**:

1. **BUG CRITIQUE**: `staging_suggestions` perdu dans `normalizeScores()`
   - **Cause**: La fonction `normalizeScores()` créait un nouvel objet sans transférer `staging_suggestions`
   - **Fix**: Ajout de `staging_suggestions: rawResult.staging_suggestions || { add: [], remove: [] }` (ligne 168)
   - **Impact**: Les suggestions de staging de Gemini n'arrivaient jamais jusqu'à `promptGenerator.ts`

2. **Exemples JSON incomplets**:
   - **Cause**: Les exemples de réponse JSON dans le prompt Gemini n'incluaient pas `staging_suggestions`
   - **Fix**: Ajout de `"staging_suggestions": { "add": [], "remove": [] }` aux deux exemples (FR/EN)
   - **Impact**: Gemini pouvait oublier d'inclure ce champ dans sa réponse

3. **Incohérence allowStaging dans LAW 3**:
   - **Cause**: Le header LAW 3 disait `allowStaging: FALSE` pour Creative subtle/balanced
   - **Fix**: Changé en `allowStaging: TRUE (with limits: ...)` avec limites par intensité
   - **Impact**: Clarté pour Gemini sur ce qui est autorisé

4. **universalMatrix.ts format incomplet**:
   - **Cause**: `getSemanticContextPrompt()` ne mentionnait que `add`, pas `remove`
   - **Fix**: Ajout de `"remove": ["distracting_element"]` au format de retour

**Flux corrigé**:
```
Gemini → normalizeScores (✅ staging_suggestions) → result → enhance-image → generatePrompt → coherentPrompt
```

### 🔧 BUGFIX v2.4.3 - Pattern Alignment & Anti-Regression

**Problèmes corrigés**:

1. **INCOHÉRENCE PATTERN COIFFURE**:
   - **Cause**: Utilisation de `'coiffure'` (mot complet) au lieu de `'coiff'` (préfixe) dans certains fichiers
   - **Fix**: Alignement sur le pattern standard `'coiff'` partout
   - **Fichiers modifiés**:
     - `analyze-image/index.ts` ligne 976, 1091: `sub.includes('coiff')`
     - `analyze-image/index.ts` ligne 1701: `sub.includes('coiff')`
     - `promptGenerator.ts` ligne 105: `target.includes('coiff')`
   - **Impact**: Cohérence avec le pattern existant dans promptGenerator.ts lignes 928, 953

2. **OPTIMISATION NULL-SAFETY IIFE**:
   - **Cause**: Appels multiples `.toLowerCase().includes()` inline
   - **Fix**: Variable `const sub = (subCategory || '').toLowerCase();` créée une fois
   - **Pattern aligné avec**: `promptGenerator.ts` ligne 923 `const sub = subCategory.toLowerCase();`

3. **CRÉATION PROMPT_UNIVERSAL_INSTRUCTIONS.md**:
   - **Objectif**: Guide anti-régression pour Claude Code
   - **Contenu**:
     - Checklist obligatoire en 4 phases
     - 6 erreurs passées documentées
     - Commandes de vérification systématiques
     - Matrices des règles conditionnelles
   - **Règle**: Lecture obligatoire AVANT toute modification

**Pattern standard établi**:
```typescript
// ✅ CORRECT (pattern aligné)
const sub = (subCategory || '').toLowerCase();
const isHairFocus = sub.includes('coiff') || sub.includes('hair');
const isMakeupFocus = sub.includes('maquillage') || sub.includes('makeup');

// ❌ INCORRECT (ne pas utiliser)
subCategory?.toLowerCase().includes('coiffure')
```

**Fichiers de référence créés**:
- `PROMPT_UNIVERSAL_INSTRUCTIONS.md` - Guide anti-régression obligatoire
- Phase 0 obligatoire: Lire GLOW_UP_SYSTEM_ARCHITECTURE.md avant toute modification

### 🚺 NEW v2.5.0 - Gender & Age Detection + Group Rules

**Objectif**: Règles conditionnelles basées sur le genre et l'âge détectés par Gemini.

**Nouveaux champs dans `analysisData`** (`types/gemini.ts`):

```typescript
interface GeminiAnalysisData {
  // ... existing fields ...
  // 🆕 v2.5.0 - Gender Detection
  detected_gender?: 'female' | 'male' | 'mixed' | 'unknown';
  gender_confidence?: number; // 0.0-1.0
  // 🆕 v2.5.0 - Age Detection
  detected_age_group?: 'child' | 'teen' | 'adult' | 'senior' | 'unknown';
}
```

**Règles conditionnelles maquillage (LAW 3)**:

| Condition | Action |
|-----------|--------|
| `detected_gender = "male"` | ❌ JAMAIS de maquillage |
| `gender_confidence < 0.80` | ❌ Skip maquillage (genre incertain) |
| `detected_age_group = "child"` | ❌ Skip maquillage (inapproprié pour l'âge) |
| `detected_age_group = "teen"` | ❌ Skip maquillage en Creative général (OK si focus Maquillage) |
| `detected_gender = "female" + confidence >= 0.80 + adult/senior` | ✅ Appliquer selon les règles d'intensité |

**Règles pour groupes mixtes (LAW 4 étendue)**:

| Scenario | Action |
|----------|--------|
| Couple (F+M) | Appliquer maquillage uniquement sur le sujet féminin |
| Groupe (3F+2M) | Appliquer aux sujets féminins seulement |
| Groupe avec enfants | Appliquer aux femmes adultes seulement |

**Exemple coherentPrompt pour groupe**:
```
"Apply elegant makeup to the female subject. Preserve male subject exactly as-is."
```

**Flux de données**:
```
Gemini détecte → detected_gender/gender_confidence/detected_age_group
     ↓
normalizeScores() transfère les champs
     ↓
LAW 3 IIFE vérifie conditions avant d'appliquer règles maquillage
     ↓
LAW 4 gère les cas multi-sujets (couples, groupes)
     ↓
coherentPrompt contient les instructions conditionnelles
```

**Fichiers modifiés**:
- `_shared/types/gemini.ts` - Nouveaux champs interface
- `analyze-image/index.ts` - Instructions détection + normalizeScores + LAW 3 + LAW 4

---

### 🆕 NEW v2.5.0 - Expanded Derivatives (Multi-Category)

**Objectif**: 5 nouveaux dérivés avec support multi-catégorie intelligent.

**Nouveaux dérivés ajoutés**:

| Dérivé | Catégories Supportées | Description |
|--------|----------------------|-------------|
| **Photo CV / Resume** | Selfie/Portrait | Photo professionnelle pour recrutement, fond neutre, éclairage studio |
| **Mariage / Wedding** | Selfie/Portrait, Couple/Group, Fashion/Outfit, Food/Beverage | Photos de mariage romantiques, éclairage doré, atmosphère élégante |
| **Fitness / Sport** | Selfie/Portrait, Fashion/Outfit, Products | Photos athlétiques dynamiques, énergie sportive, gym/outdoor |
| **Famille / Family** | Couple/Group, Pets/Animals | Portraits de famille chaleureux, connexion authentique, lumière naturelle |
| **Traiteur / Catering** | Food/Beverage | Présentation culinaire événementielle, service élégant |

**Architecture multi-catégorie**:

```
Dérivé "Mariage" détecté
     ↓
generateWeddingPrompt(intensityMode, imageContext, category, framingType)
     ↓
     ├─ category = "Fashion/Outfit" → Bridal attire focus, luxurious presentation
     ├─ category = "Food/Beverage" → Wedding cake, champagne, elegant plating
     ├─ category = "Couple/Group" → Romantic venue, golden hour, joyful poses
     └─ category = "Selfie/Portrait" → Bridal portrait, radiant expression
```

**Poids contextuels** (`contextualWeights.ts`):

| Dérivé | Preservation | Aesthetic | Technical | Theme |
|--------|--------------|-----------|-----------|-------|
| Photo CV (Visage) | 0.75 | 0.15 | 0.08 | 0.02 |
| Mariage (Couple) | 0.58 | 0.30 | 0.10 | 0.02 |
| Fitness (Corps entier) | 0.48 | 0.35 | 0.14 | 0.03 |
| Famille (Corps entier) | 0.62 | 0.25 | 0.10 | 0.03 |
| Traiteur (Plat) | 0.28 | 0.52 | 0.16 | 0.04 |

**Fichiers modifiés**:
- `src/lib/categoryMappings.ts` - Mappings EN/FR pour tous dérivés
- `_shared/contextualDerivatives.ts` - 5 nouvelles fonctions generate*Prompt
- `_shared/contextualWeights.ts` - Poids spécifiques par catégorie/dérivé

---

### 🔧 REFACTOR v2.5.1 - Golden Master Prompt Extraction + Duplicate Cleanup

**Objectif**: Extraction du Golden Master Prompt (~1200 lignes) vers un module dédié et nettoyage des duplications frontend/backend.

**Nouveau fichier créé**:

| Fichier | Lignes | Description |
|---------|--------|-------------|
| `_shared/goldenMasterPrompt.ts` | ~1250 | Module centralisé contenant les 5 Lois Universelles |

**Fonction exportée**:
```typescript
export function buildGoldenMasterPrompt(params: {
  renderMode: 'faithful' | 'creative';
  mode: string;
  subCategory?: string;
  derivatives?: string;
  userLanguage?: string;
  weights?: { preservation: number; aesthetic: number; technical: number; theme: number };
  category?: string;
}): string
```

**Fichiers supprimés** (duplications frontend):

| Fichier Frontend (supprimé) | Équivalent Backend (conservé) |
|-----------------------------|-------------------------------|
| `src/lib/intensityMatrix.ts` | `_shared/universalMatrix.ts` |
| `src/lib/promptGenerator.ts` | `_shared/promptGenerator.ts` |

**Migration IntensityParameters**:
- Interface `IntensityParameters` déplacée vers `src/lib/alchemyTypes.ts`
- Consolidation des types alchimiques en un seul fichier

**Nettoyage corsHeaders**:
- Export `corsHeaders` supprimé de `aiClient.ts`
- Utiliser `getCorsHeaders()` de `_shared/corsHeaders.ts` à la place

**Guard strength_multiplier ajouté** (`enhance-image/index.ts`):
```typescript
if (!hasStrengthMultiplier) {
  // 🛡️ GUARD: Recalculate strength_multiplier from universalMatrix when missing
  const modeConfig = getModeIntensityConfig(renderMode, intensityMode, subCategory);
  strengthMultiplier = modeConfig.strength;
  console.log(`[Variant ${variantIndex}] 🛡️ GUARD ACTIVATED: Recalculated strength_multiplier`);
}
```

**Impact**:
- `analyze-image/index.ts`: -1200 lignes (prompt extrait)
- Frontend: -770 lignes (fichiers dupliqués supprimés)
- Maintenance simplifiée: Golden Master Prompt modifiable à un seul endroit

---

### 🐛 BUGFIX v2.5.2 - Mode Suffix Threshold Mismatch

**Bug détecté**: Un prompt commençant par des instructions "INTENSE" se terminait par `⚖️ BALANCED ENHANCEMENT MODE`.

**Cause racine**: Dans `aiClient.ts`, les seuils de `strengthMultiplier` ne correspondaient pas aux valeurs de `universalMatrix.ts`.

**Seuils incorrects (AVANT)**:
```typescript
if (strengthMultiplier >= 1.3) → INTENSE    // ❌ Seuil trop haut
else if (strengthMultiplier <= 0.8) → SUBTLE
else → BALANCED
```

**Valeurs réelles de universalMatrix.ts** (v7.2.0):
| Mode × Intensité | Strength | Résultat avec anciens seuils |
|------------------|----------|------------------------------|
| CREATIVE Intense | 0.85 | ❌ BALANCED (0.8 < 0.85 < 1.3) |
| CREATIVE Balanced | 0.65 | ✅ BALANCED |
| CREATIVE Subtle | 0.45 | ✅ SUBTLE (lowered from 0.55 v7.2.0) |
| FAITHFUL Intense | 0.58 | ❌ SUBTLE (0.58 <= 0.8) |
| FAITHFUL Balanced | 0.48 | ✅ SUBTLE |
| FAITHFUL Subtle | 0.38 | ✅ SUBTLE |

**Solution implémentée**: Utiliser le paramètre `mode` explicite au lieu des seuils `strengthMultiplier`.

**Nouveau code (aiClient.ts)**:
```typescript
const explicitMode = options?.mode || 'balanced';

// Support French variations: 'subtil' = subtle, 'fort' = intense
if (explicitMode === 'intense' || explicitMode === 'fort') {
  // Instructions INTENSE
} else if (explicitMode === 'subtle' || explicitMode === 'subtil') {
  // Instructions SUBTLE
} else {
  // Instructions BALANCED (default)
}
```

**Fichier modifié**: `_shared/aiClient.ts` lignes 507-605
- Remplacement des seuils par mode explicite
- Ajout du support des variations françaises ('subtil', 'fort')
- Mise à jour des negative prompts avec même logique
- Amélioration des logs diagnostiques

---

### 🔧 FIX v2.5.3 - Framing Rules Harmonization & Background Logic

**Problèmes corrigés**:

1. **RÈGLES FRAMING vs BACKGROUND CONFONDUES**:
   - **Cause**: Les règles de framing (face-only, upper-body, full-body) bloquaient incorrectement le background en mode Creative
   - **Clarification**: Le FRAMING contrôle le SUJET (face/body), le MODE contrôle le BACKGROUND

2. **HARDCODED "PRESERVE background" DANS LES DÉRIVÉS**:
   - **Cause**: 7 fonctions dérivées (Wedding, Fitness, Family, Vacation, Professional, Dating, CV Photo) avaient leur propre logique interne "PRESERVE background" qui contredisait `universalMatrix.ts`
   - **Fix**: Remplacement par `getBackgroundInstruction(intensityMode, derivative)` centralisé

3. **INJECTION 50/50 STATIQUE**:
   - **Cause**: La règle 50/50 (Faithful + full-image) était en texte statique dans les prompts
   - **Fix**: Injection dynamique basée sur `variantIndex` dans `enhance-image/index.ts`

**Nouvelle architecture des règles**:

```
┌─────────────────────────────────────────────────────────────────┐
│ FRAMING (detected_framing) → Contrôle le SUJET                  │
├─────────────────────────────────────────────────────────────────┤
│ face-only    │ ✅ Face transform │ ❌ Body preserve             │
│ upper-body   │ ✅ Face transform │ ✅ Body transform            │
│ full-body    │ ✅ Face transform │ ✅ Body transform            │
│ full-image   │ ✅ Face transform │ ✅ Body transform            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ MODE (renderMode) → Contrôle le BACKGROUND                      │
├─────────────────────────────────────────────────────────────────┤
│ FAITHFUL     │ ❌ PRESERVE background (sauf focus=Arrière-plan) │
│ CREATIVE     │ ✅ TOUJOURS autorisé (degré selon intensité)     │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│ INTENSITY (intensityMode) → Contrôle le DEGRÉ de transformation │
├─────────────────────────────────────────────────────────────────┤
│ subtle       │ Minor adjustments only                           │
│ balanced     │ Moderate transformation                          │
│ intense      │ Dramatic transformation authorized               │
└─────────────────────────────────────────────────────────────────┘
```

**Helper centralisé** (`contextualDerivatives.ts`):
```typescript
function getBackgroundInstruction(intensityMode: string, derivative: string): string {
  switch (intensityMode) {
    case 'intense':
      return `TRANSFORM background to match ${derivative} context (dramatic transformation authorized)`;
    case 'balanced':
      return `Enhance/adapt background for ${derivative} atmosphere (moderate transformation)`;
    case 'subtle':
    default:
      return `Subtle background enhancement for ${derivative} mood (minor adjustments only)`;
  }
}
```

**Injection dynamique 50/50** (`enhance-image/index.ts`):
```typescript
// v2.5.3 DYNAMIC 50/50 BACKGROUND RULE (Faithful + full-image only)
if (currentRenderMode === 'faithful' && isFullImageFocus && isImageEntiereFocus) {
  if (variantIndex < 2) {
    // Variants 0-1: PRESERVE background
    variantPrompt += `\n\n🔒 BACKGROUND DIRECTIVE (Variant ${variantIndex + 1}/4 - CONSERVATIVE):
This variant MUST PRESERVE the original background exactly.`;
  } else {
    // Variants 2-3: REPLACE background
    variantPrompt += `\n\n🎨 BACKGROUND DIRECTIVE (Variant ${variantIndex + 1}/4 - EXPLORATORY):
This variant has FULL PERMISSION to REPLACE the background.`;
  }
}
```

**Fonctions dérivées corrigées**:
| Fonction | Instances corrigées |
|----------|---------------------|
| `generateWeddingPrompt` | 3 (couple face-only, portrait face-only, portrait body) |
| `generateFitnessPrompt` | 2 (portrait face-only, portrait body) |
| `generateFamilyPrompt` | 2 (face-only, body framing) |
| `generateVacationPrompt` | 3 (face-only, body, default) |
| `generateProfessionalPrompt` | 3 (face-only, body, default) |
| `generateDatingPrompt` | 3 (face-only, body, default) |
| `generateCVPhotoPrompt` | 2 (face-only, body) |

**Commits**:
- `5ffc12f` - Harmonize framing rules + dynamic 50/50 background injection
- `5415c44` - Improve framing helper with explicit transformation matrix
- `80de434` - Correct framing rules - Creative mode allows background transform
- `3f37f78` - Remove hardcoded PRESERVE background in derivative functions

---

### 🌐 NEW v3.0 - Category Physics Intelligence Extension (Orphan Categories)

**Objectif**: Étendre l'intelligence physique aux catégories "orphelines" (Animals, Products, Food, Fashion) qui tournaient sur une logique générique/legacy.

**Problème résolu**: Les catégories Portrait/Selfie et Couple/Group avaient une calibration complète avec:
- Vocabulaire physique scientifique (SSS, Kajiya-Kay, etc.)
- Negative prompts spécifiques (anti-CGI, anatomical safety)
- Règles conditionnelles (genre, âge, focus)

Les autres catégories (Animals, Products, Food, Fashion) n'avaient AUCUNE de ces protections.

#### 🔬 ÉTAPE 1 - Enrichissement des LOIs (`goldenMasterPrompt.ts`)

**LOI 4b - Animals (Wildlife Studio Quality)**:
```
🚫 ANTI-CARTOON PROTECTION (CRITICAL):
FORBIDDEN OUTPUT STYLES: "cartoon", "3D render", "Pixar style", "Disney style"
REQUIRED OUTPUT STYLE: "National Geographic photography"

FUR/COAT PHYSICS:
- "Anisotropic reflection on fur strands"
- "Kajiya-Kay hair shading model"
- "Tapetum lucidum reflection" (eye glow)
- "Species-specific coat patterns (guard hair vs undercoat)"

MODE × INTENSITY MATRIX:
- Faithful: Preserve exact markings, enhance resolution only
- Creative Subtle: Remove distracting elements, subtle backdrop upgrade
- Creative Balanced: Professional studio quality, pose adjustments
- Creative Intense: Hero shot staging, dramatic backdrop
```

**LOI 4c - Products (Commercial Integrity)**:
```
🔒 OCR GUARD (TEXT PROTECTION - CRITICAL):
- Text/Logo areas MUST remain 100% LEGIBLE
- NEVER warp, blur, or distort text regions
- FORBIDDEN: "warped logo", "misspelled text", "illegible label"

MATERIAL PHYSICS VOCABULARY:
- GLASS: "IOR 1.45-1.52 refraction", "Caustic highlights"
- METAL: "Anisotropic reflection", "Fresnel coefficient 0.95"
- PLASTIC: "Subsurface scattering", "Specular microstructure"
- FABRIC: "Weave pattern detail", "Material-correct drape"

MODE × INTENSITY MATRIX:
- Faithful: Polish only, zero modification to product/branding
- Creative Subtle: Background cleanup, lighting enhancement
- Creative Balanced: Lifestyle staging, context additions
- Creative Intense: Full commercial transformation
```

**LOI 4d - Food (Gastrophysics)**:
```
🔒 GEOMETRY LOCK (INGREDIENT PROTECTION):
- MAIN INGREDIENTS are SACRED: never change type
- GARNISH is MUTABLE in Creative mode

FOOD PHYSICS VOCABULARY:
- "Maillard reaction accuracy (browns 140-165°C)"
- "Rayleigh scattering on steam"
- "Surface tension on liquids (meniscus)"
- "Subsurface scattering on translucent items"
- "Turgor for freshness (firm vs wilted)"
- "Caramelization physics (sucrose breakdown)"

MODE × INTENSITY MATRIX:
- Faithful: Color correction only, preserve arrangement
- Creative Subtle: Add steam, enhance specularity
- Creative Balanced: Re-plate if needed, garnish additions
- Creative Intense: Full food styling transformation
```

**LOI 4e - Fashion (Editorial Textile Physics)** [NOUVELLE]:
```
TEXTILE PHYSICS VOCABULARY:
- "Anisotropic shading on fabric weave"
- "Gravity-accurate drape physics"
- Material-correct specularity: SILK (high sheen), COTTON (matte), DENIM (grain)

BODY ADAPTATION RULE (Creative Intense Only):
When changing garment, body silhouette MUST adapt to new fabric physics

MODE × INTENSITY MATRIX:
- Faithful: Wrinkle removal, color enhancement only
- Creative Subtle: Minor adjustments, same style
- Creative Balanced: Style upgrade, same color palette
- Creative Intense: Complete wardrobe transformation
```

#### 🔬 ÉTAPE 2 - Vocabulaire Physique (`promptGenerator.ts`)

**Remplacement des termes marketing par vocabulaire physique**:

| Catégorie | AVANT (Marketing) | APRÈS (Physique) |
|-----------|-------------------|------------------|
| Fashion | "Beautiful fabric quality" | "Anisotropic shading on fabric weave" |
| Fashion | "Professional look" | "Gravity-accurate drape physics" |
| Food | "Appetizing appearance" | "Maillard reaction accuracy" |
| Food | "Fresh looking" | "Turgor preservation (firm cellular structure)" |
| Products | "Studio quality" | "Studio strobe 3-point lighting simulation" |
| Products | "Clear details" | "Material-correct specularity (Glass IOR 1.52)" |
| Animals | "Natural look" | "Kajiya-Kay hair shading model" |
| Animals | "Cute expression" | "Tapetum lucidum eye shine" |

**Code ajouté** (`promptGenerator.ts` lignes 744-795):
```typescript
// FASHION - Editorial Textile Physics (LAW 4e)
else if (cat.includes('fashion') || cat.includes('outfit')) {
  focus += '- Anisotropic shading on fabric weave (directional light response)\n';
  focus += '- Gravity-accurate drape physics (natural fold patterns)\n';
  focus += '- Material-correct specularity (silk sheen vs cotton matte)\n';
  focus += '- Wrinkle realism at stress points (elbows, knees, waist)';
}

// FOOD - Gastrophysics (LAW 4d)
else if (cat.includes('food') || cat.includes('beverage')) {
  focus += '- Subsurface scattering on translucent items (tomatoes, salmon)\n';
  focus += '- Maillard reaction accuracy (natural caramelization browns)\n';
  // 🚫 ANTI-HUMAN VOCABULARY: Food should NEVER have "pores"
}

// PRODUCTS - Commercial Integrity (LAW 4c)
else if (cat.includes('product')) {
  focus += '- Material-correct specularity (Glass IOR 1.52, Metal Fresnel 0.95)\n';
  focus += '- TEXT/LOGO PROTECTION: Maximum legibility, zero warping\n';
}

// PETS/ANIMALS - Wildlife Studio (LAW 4b)
else if (cat.includes('pet') || cat.includes('animal')) {
  focus += '- Anisotropic reflection on fur strands (Kajiya-Kay model)\n';
  focus += '- Tapetum lucidum eye shine (natural eye glow)\n';
  // 🚫 ANTI-CARTOON: Output must be "National Geographic quality"
}
```

#### 🔬 ÉTAPE 3 - Negative Prompts Catégoriels (`aiClient.ts`)

**Nouvelles protections ajoutées** (lignes 632-688):

| Catégorie | Negative Prompts Ajoutés |
|-----------|-------------------------|
| 🐾 Animals | `cartoon, 3D render, Pixar style, Disney style, animated, CGI animal, stuffed toy look, extra legs, twisted paws, deformed snout, mutated whiskers` |
| 📦 Products | `warped logo, misspelled text, illegible label, distorted typography, blurry text, stretched logo, wrong product shape, deformed packaging` |
| 🍽️ Food | `plastic food, artificial looking food, wax food, fake food, wrong ingredients, mutated food, pores on food, skin texture on food` |
| 👗 Fashion | `plastic fabric, CGI garment, impossible drape, floating fabric, physics-defying cloth, stretched pattern, warped print, gravity-defying fabric` |

**Structure du code**:
```typescript
// 🐾 PETS/ANIMALS - Anti-Cartoon Protection (LAW 4b)
if (category.includes('pet') || category.includes('animal')) {
  negativePromptParts.push(
    // Anti-Cartoon (CRITICAL)
    "cartoon", "3D render", "Pixar style", "Disney style", ...
    // Anatomical safety
    "extra legs", "twisted paws", "deformed snout", ...
  );
  console.log(`[aiClient] 🐾 Anti-Cartoon protection added`);
}

// 📦 PRODUCTS - OCR Guard (LAW 4c)
if (category.includes('product')) {
  negativePromptParts.push(
    "warped logo", "misspelled text", "illegible label", ...
  );
  console.log(`[aiClient] 📦 OCR Guard protection added`);
}

// 🍽️ FOOD - Gastrophysics Integrity (LAW 4d)
if (category.includes('food') || category.includes('beverage')) {
  negativePromptParts.push(
    "plastic food", "wrong ingredients", "pores on food", ...
  );
  console.log(`[aiClient] 🍽️ Gastrophysics protection added`);
}

// 👗 FASHION - Editorial Textile Integrity (LAW 4e)
if (category.includes('fashion') || category.includes('outfit')) {
  negativePromptParts.push(
    "plastic fabric", "CGI garment", "impossible drape", ...
  );
  console.log(`[aiClient] 👗 Editorial Textile protection added`);
}
```

**Commits**:
- `8257986` - feat(v3.0): Extend physics intelligence to orphan categories

---

### 🧬 NEW v3.0.1 - Native Hyper-Realistic Biology (Golden Master Consolidation)

**Objectif**: Qualité "Hyper-Réaliste Biologique" native sans upscaling externe. Amélioration des portraits avec physique scientifique.

**Stratégie**: Pas de fonctionnalité Zoom/Upscale externe. Le moteur Nano Banana doit produire une qualité professionnelle nativement.

#### 👁️ Soul Signal - Eye Physics (`organicVocabulary.ts`)

Nouveau champ `eyes` ajouté au vocabulaire portrait:

```typescript
eyes: `Wet eye surface (lacrimal film with subtle moisture reflection),
       sharp environment reflection in iris (catchlight quality),
       defined limbal rings (dark outer iris border),
       scleral vasculature hints (fine red lines on whites),
       natural pupil dilation appropriate to lighting,
       corneal specular highlight (wet sphere reflection)`
```

**Enrichissements texture portrait**:
- Ajout: `epidermal translucency with vascularity hints (subtle vein visibility on thin-skin zones)`

#### 📷 Lens Distortion Correction (`promptGenerator.ts`)

**Injection automatique** pour CLOSEUP + MEDIUM_SHOT sur catégories humaines:

| Framing | Injection |
|---------|-----------|
| EXTREME_CLOSEUP | ✅ Correction active |
| CLOSEUP | ✅ Correction active |
| MEDIUM_SHOT | ✅ Correction active |
| FULL_BODY | ❌ Non applicable |
| LONG_SHOT | ❌ Non applicable |

**Instructions injectées**:
```
📷 LENS CORRECTION & EYE PHYSICS:
🔧 OPTICAL CORRECTION (Smartphone Selfie → Professional Portrait):
• Correct wide-angle lens distortion (flatten facial planes)
• Simulate 85mm portrait focal length perspective
• Reduce nose enlargement from close-distance shooting
• Natural face proportions (no fish-eye effect)

👁️ SOUL SIGNAL (Eye Realism):
[Vocabulaire eyes depuis organicVocabulary.ts]
```

#### 🎭 Behavioral Descriptions (`universalMatrix.ts`)

**Mode × Intensité enrichi avec labels comportementaux**:

| Mode | Intensité | Label | Comportement Clé |
|------|-----------|-------|------------------|
| FAITHFUL | Subtle | "Invisible Restoration" | Light denoising, 65% pixels préservés |
| FAITHFUL | Balanced | "Studio Sublimation" | Lighting professionnel, 55% pixels |
| FAITHFUL | Intense | "High-Fidelity Restoration" | Micro-contraste, netteté optique, 50% pixels |
| CREATIVE | Subtle | "Soft Glam" | Glow, cheveux nets, même pose |
| CREATIVE | Balanced | "Professional Polish" | Upgrade matière vêtements (même couleur) |
| CREATIVE | Intense | "Metamorphosis" | Transformation complète, pose/vêtements |

**Clothing Upgrade Matière (Balanced Creative)**:
```
👔 CLOTHING ("Upgrade Matière"):
- SAME COLOR as original garment
- UPGRADE fabric quality: Basic T-shirt → Premium cut T-shirt
- Better fit, cleaner lines, professional appearance
```

**Derivative-Based Clothing (Intense Creative)**:
```
👔 CLOTHING (DERIVATIVE-BASED TRANSFORMATION):
- LinkedIn/Professional → Business Suit
- Fashion/Lookbook → Couture styling
- Dating Apps → Casual chic
- Events → Occasion-appropriate formal wear
```

**Group Proximity Rule (Intense Creative)**:
```
👥 GROUP PROXIMITY RULE:
- If subjects are far apart → "Closer proximity, cohesive grouping"
- Create visual connection between subjects
```

**Fichiers modifiés**:
- `_shared/organicVocabulary.ts` - Nouveau champ `eyes`, enrichissement texture
- `_shared/promptGenerator.ts` - Section 3A.1 Lens Correction + Eye Physics
- `_shared/universalMatrix.ts` - Labels comportementaux enrichis

---

### 🧹 NEW v3.0.2 - Prompt Sanitization & Noise Reduction

**Objectif**: Nettoyer le prompt final avant envoi à Nano Banana. Éliminer le "bruit" (emojis, markdown, méta-commentaires, français) tout en préservant le contenu sémantique.

**Problèmes résolus**:
1. Prompts contenaient du "bruit visuel" (emojis, markdown, labels `MANTRA:`)
2. Suffixe de mode (`⚖️ BALANCED`) ajouté même sur prompts déjà complets → contradictions
3. Texte français de `derivativeConstraints.ts` passait dans le prompt final

#### 🛡️ Smart Mode Suffix Logic (`aiClient.ts`)

**Avant**: Ajoutait TOUJOURS un suffixe de mode (INTENSE/BALANCED/SUBTLE).
**Après**: Skip si le prompt contient déjà des instructions.

```typescript
const hasExistingModeInstructions =
  promptLower.includes('intense') ||
  promptLower.includes('transformation') ||
  promptLower.includes('dramatic') ||
  prompt.length > 500; // Long prompts from Gemini already have instructions

if (hasExistingModeInstructions) {
  // DON'T add any suffix - prompt already has instructions
  console.log(`[aiClient] SKIP MODE SUFFIX: Prompt already has instructions`);
} else {
  // Only add suffix for short/simple prompts
  if (explicitMode === 'intense') {
    finalPrompt += '\n\nINTENSE TRANSFORMATION: Make dramatic, bold changes.';
  }
}
```

#### 🧹 Le "Douanier Final" (`aiClient.ts`)

**Point d'injection CRITIQUE**: Dans `callNanoBananaImageGeneration()`, APRÈS ajout des suffixes de mode, AVANT envoi à Replicate.

```typescript
// Inside callNanoBananaImageGeneration(), just before fetch()
const cleanPrompt = sanitizePromptForGeneration(finalPrompt, renderModeForSanitizer);
console.log(`[aiClient] CLEAN PROMPT PREVIEW (first 300 chars):\n${cleanPrompt.substring(0, 300)}...`);

const input = { prompt: cleanPrompt, ... };
```

#### 📐 Dynamic Aspect Ratio Detection (`aiClient.ts`)

**Problème**: `aspect_ratio: "1:1"` était hardcodé → visages écrasés/déformés sur portraits (9:16).

**Solution v3.0.2**: Détection automatique du ratio d'aspect de l'image source.

```typescript
// Standard ratios supported
const STANDARD_ASPECT_RATIOS = [
  { ratio: 1.0, label: "1:1" },      // Square
  { ratio: 9/16, label: "9:16" },    // Portrait (phone)
  { ratio: 16/9, label: "16:9" },    // Landscape
  // ... autres ratios
];

// Detection from image headers (PNG, JPEG, GIF)
function detectImageDimensions(base64DataUrl: string): { width, height } | null;

// Get closest standard ratio
export function detectAspectRatio(imageBase64: string): string;

// Usage in callNanoBananaImageGeneration()
const detectedAspectRatio = imageBase64 ? detectAspectRatio(imageBase64) : "1:1";
const input = { prompt, aspect_ratio: detectedAspectRatio, ... };
```

**Logs**: `[aiClient] 📐 Detected: 1080x1920 (ratio=0.563) → 9:16`

#### 🧹 Aggressive Sanitizer (`promptGenerator.ts`)

Fonction `sanitizePromptForGeneration(prompt, renderMode?)` - 7 étapes:

| Étape | Action | Détail |
|-------|--------|--------|
| 1 | Emojis | Suppression agressive (blocs 1F000-1FFFF, 2600-27BF, etc.) |
| 2 | Markdown | `**bold**`, `## headers`, `` `code` `` |
| 3 | Meta-labels | `PHASE 5:`, `LAW 3:`, `CRITICAL:`, `GOLDEN RULE:` |
| 4 | FR→EN | 70+ traductions (voir tableau) |
| 5 | French lines | Détection patterns français résiduels |
| 6 | Anti-contradiction | Selon renderMode |
| 7 | Cleanup | Whitespace, lignes vides |

#### 📊 Dictionnaire FR→EN (70+ entrées)

| Français | English |
|----------|---------|
| CADRER CRÉATIVEMENT | Frame creatively |
| LIBERTÉ CRÉATIVE TOTALE | total creative freedom |
| DRAMATIQUES AUTORISÉS | dramatic changes authorized |
| haut du corps | upper body |
| corps entier | full body |
| de la taille vers le haut | from waist up |
| plan pied complet | full body shot |
| qualité magazine | magazine quality |
| pose confiante | confident pose |
| proportions réalistes | realistic proportions |
| composition dynamique | dynamic composition |
| Transformer vêtements | Transform clothing |
| angles flatteurs | flattering angles |
| visibilité complète | complete visibility |
| arrière-plan | background |
| coiffure | hairstyle |
| maquillage | makeup |
| tenue | outfit |
| préserver | preserve |
| améliorer | enhance |
| ... | (70+ total) |

#### 📋 Logs de Debug

```
[aiClient] SKIP MODE SUFFIX: Prompt already has instructions (length=2847, mode=intense)
[aiClient] Mode: INTENSE, Strength: 0.85x
[aiClient] SANITIZER: 2847 → 2156 chars (24% reduction)
[aiClient] CLEAN PROMPT PREVIEW (first 300 chars):
INTENSE ENHANCEMENT Category: Selfie/Portrait Focus: Face...
```

**Fichiers modifiés**:
- `_shared/aiClient.ts` - Smart mode suffix + Douanier Final + import sanitizer
- `_shared/promptGenerator.ts` - Sanitizer agressif avec 70+ traductions FR→EN
- `enhance-image/index.ts` - Suppression sanitization redondante

---

### 🔧 NEW v3.0.3 - Anti-Contradiction & Clothing Matrix

**Objectif**: Éliminer les contradictions dans le prompt final (ex: "FAITHFUL MODE" suivi de "TRANSFORM JACKET") et corriger le suffixe BALANCED appliqué incorrectement.

#### 👔 Clothing Matrix (`promptGenerator.ts`)

Nouvelle section injectée automatiquement pour éviter les contradictions vêtements:

```typescript
// 👔 3C.1 CLOTHING MATRIX (v3.0.3 FIX - Anti-contradiction)
if (effectiveRenderMode === 'faithful') {
  // LOCK clothing completely
  clothingRule = `👔 CLOTHING RULE (FAITHFUL MODE - LOCKED):
- Strict preservation of original outfit
- Enhance fabric texture quality ONLY
- Do NOT change clothing style, color, or type`;
} else if (effectiveRenderMode === 'creative') {
  if (intensityMode === 'subtle') {
    // Minor improvements only
  } else if (intensityMode === 'balanced') {
    // Upgrade material quality (same color/style)
  } else if (intensityMode === 'intense') {
    // Full transformation authorized
  }
}
```

**Logs**: `[PromptGenerator] 👔 Clothing: LOCKED (Faithful mode)`

#### 🚫 Explicit Mode Suffix (`aiClient.ts`)

**Problème**: Le suffixe "BALANCED ENHANCEMENT" était ajouté via un `else` catch-all, même pour mode=intense.

**Solution v3.0.3**: Condition explicite - aucun fallback:

```typescript
// 🚨 v3.0.3 FIX: EXPLICIT mode matching - NO catch-all else clause
if (explicitMode === 'intense') {
  finalPrompt += '\n\nINTENSE TRANSFORMATION: ...';
  console.log(`[aiClient] ✅ Added INTENSE suffix`);
} else if (explicitMode === 'subtle') {
  finalPrompt += '\n\nSUBTLE REFINEMENT: ...';
  console.log(`[aiClient] ✅ Added SUBTLE suffix`);
} else if (explicitMode === 'balanced') {
  // ONLY if explicitly 'balanced'
  finalPrompt += '\n\nBALANCED ENHANCEMENT: ...';
  console.log(`[aiClient] ✅ Added BALANCED suffix`);
} else {
  // Unknown mode - NO suffix added
  console.warn(`[aiClient] ⚠️ UNKNOWN MODE - no suffix added`);
}
```

**Logs**:
```
[aiClient] 🚀 SENDING PROMPT TO REPLICATE (mode=intense, 1847 chars):
[aiClient] ────────────────────────────────────────
[aiClient] INTENSE ENHANCEMENT Category: Selfie/Portrait...
[aiClient] ────────────────────────────────────────
```

#### 📊 Dictionnaire FR→EN Enrichi (170+ entrées)

Ajout de 100+ nouvelles traductions pour couvrir tous les termes de `derivativeConstraints.ts`:

| Catégorie | Exemples |
|-----------|----------|
| Verbes | PRÉSERVER→PRESERVE, MAINTENIR→MAINTAIN, ÉTENDRE→EXTEND, GÉNÉRER→GENERATE |
| Cadrage | CADRAGE→FRAMING, recadrage→crop, serré→tight |
| Corps | menton→chin, épaules→shoulders, torse→torso, jambes→legs |
| Vêtements | vêtement→garment, chemise→shirt, veste→jacket, chaussures→footwear |
| Food | plat→dish, boisson→drink, appétissant→appetizing, gourmand→gourmet |
| Architecture | bâtiment→building, façade→facade, intérieur→interior |

#### 🌐 Traduction Source (`derivativeConstraints.ts`)

Toutes les entrées françaises principales traduites directement dans le fichier source:

| Clé FR | Avant | Après |
|--------|-------|-------|
| `Image entière` | Texte FR | Texte EN |
| `Visage` | Texte FR | Texte EN |
| `Haut du corps` | Texte FR | Texte EN |
| `Corps entier` | Texte FR | Texte EN |
| `Maquillage` | compositionRules FR | compositionRules EN |
| `Coiffure` | compositionRules FR | compositionRules EN |
| +15 autres | ... | ... |

**Fichiers modifiés**:
- `_shared/aiClient.ts` - Explicit mode suffix (no catch-all) + final prompt log
- `_shared/promptGenerator.ts` - Clothing Matrix + 170+ FR→EN dictionary
- `_shared/derivativeConstraints.ts` - 20+ entries translated to English

---

### 🧬 NEW v3.0.4 - Biometric Body Extension Rule

**Objectif**: Upgrade de la Body Imagination Rule avec précision biométrique/ostéologique pour une extension anatomiquement cohérente du corps.

#### 🔮 Body Imagination Rule → Biometric Extension (`goldenMasterPrompt.ts` v2.6.0)

**Ancien système (vague)**:
```
- Analyze visible facial features (face shape, bone structure, neck width)
- INFER probable body type: slim, average, athletic, curvy, plus-size
```

**Nouveau système (scientifique)**:
```typescript
🔮 **BODY IMAGINATION RULE (Biometric Extension):**

**PRINCIPLE:** When framing requires extension beyond original boundaries (e.g., Face → Full Body):

**INFERENCE LOGIC (OSTEOLOGY & BIOMETRICS):**
Gemini MUST analyze specific biological markers to deduce the hidden body structure:
1. **Skeletal Structure:** Analyze biacromial width (shoulders) relative to head size.
2. **Soft Tissue Markers:** Evaluate facial adiposity and sternocleidomastoid/trapezius definition (neck musculature).
3. **Somatotype Deduction:** Infer precise somatotype (Ecto/Meso/Endomorph) and estimated BMI based on these markers.

**GENERATION DIRECTIVE:**
"Generate an anatomically precise full-body extension. Maintain consistent osteological proportions
(specifically hip-to-shoulder ratio based on inferred gender/structure) and accurate muscle
insertion logic to match the visible head/neck physiology."
```

#### 🔬 Terminologie Biométrique

| Terme | Définition | Usage |
|-------|------------|-------|
| **Biacromial width** | Largeur inter-acromiale (épaules) | Déduire carrure relative à la tête |
| **Sternocleidomastoid** | Muscle du cou | Évaluer musculature visible |
| **Trapezius** | Muscle trapèze | Inférer masse musculaire du haut du corps |
| **Somatotype** | Ecto/Meso/Endomorphe | Classification morphologique scientifique |
| **Hip-to-shoulder ratio** | Ratio hanches/épaules | Proportions du corps inférieur |
| **Muscle insertion logic** | Points d'insertion musculaire | Cohérence anatomique des extensions |

#### 📊 Impact

- **Avant**: "Based on visible features, infer [body type] body proportions" (vague, imprécis)
- **Après**: Analyse scientifique des marqueurs biologiques visibles → Extension anatomiquement cohérente

**Fichiers modifiés**:
- `_shared/goldenMasterPrompt.ts` - LAW 1 Body Imagination Rule upgraded (v2.5.1 → v2.6.0)

---

### 🛡️ NEW v3.0.5 - Biometric Identity Shield (Creative Mode Protection)

**Objectif**: Garantir que le Mode Créatif (surtout Intense) préserve l'identité faciale biométrique tout en permettant les transformations de style/environnement.

**Problème résolu**:
- Le Mode Créatif Intense (strength 0.85) dégradait l'identité du sujet
- Les termes vagues ("Preserve face") étaient insuffisants
- L'IA avait tendance à "affiner" les traits (nez, mâchoire, yeux)

#### 🧬 Vocabulaire Scientifique Biométrique

**A. OSTEOLOGICAL ANCHOR (Ancre Osseuse)** - `promptGenerator.ts`:
```
- Lock craniofacial structure completely
- Preserve zygomatic arch width (cheekbones) - ZERO modification
- Maintain exact mandibular shape (jawline angle and curve)
- Keep original nasal bridge width and dorsum shape
- Preserve supraorbital ridge (brow bone) geometry
- Lock maxilla and dental arch proportions (smile shape)
```

**B. OCULAR BIOMETRICS (Biométrie Oculaire)**:
```
- Maintain interpupillary distance (IPD) - EXACT pixel ratio
- Preserve canthal tilt (eye angle relative to horizontal) - CRITICAL
- Keep exact eye shape aperture (palpebral fissure dimensions)
- Lock upper/lower eyelid fold patterns
```

**C. DERMATOLOGICAL IDENTITY (Cartographie Dermique)**:
```
- Preserve unique melanin distribution patterns (moles, freckles, birthmarks)
- Maintain vascularity pattern (visible veins if present)
- Keep skin texture map (pores, fine lines) - these ARE identity
```

#### 🎚️ Biometric Identity Cap (Strength Adjustment)

**Localisation**: `enhance-image/index.ts` (lignes 1073-1094)

| Mode | Ancienne Force | Nouvelle Force | Raison |
|------|----------------|----------------|--------|
| Creative Intense (Faces) | 0.85 | **0.75** | Protection structure osseuse |
| Creative Intense (Non-Human) | 0.85 | 0.85 | Pas de changement |

```typescript
// 🛡️ v3.0.5 BIOMETRIC IDENTITY CAP (Creative Intense + Human Faces)
const BIOMETRIC_IDENTITY_CAP = 0.75;

if (isHumanCategory && isCreativeIntense && strengthMultiplier > BIOMETRIC_IDENTITY_CAP) {
  strengthMultiplier = BIOMETRIC_IDENTITY_CAP;
  console.log(`🛡️ BIOMETRIC IDENTITY CAP: Protecting osteological structure`);
}
```

#### 🚫 Anti-Morphing Negative Prompts

**Localisation**: `aiClient.ts` (lignes 745-772)

Nouveaux négatifs injectés pour TOUTES les catégories humaines:

| Catégorie | Négatifs Ajoutés |
|-----------|------------------|
| Chirurgie esthétique | `nose job, rhinoplasty look, jaw reshaping, chin implant look, eye surgery look` |
| Déformation crânienne | `phenotype alteration, cranial distortion, facial feature refinement, skull shape change` |
| Beautification artificielle | `airbrushed skin, porcelain doll face, uncanny valley, wax figure, mannequin face` |
| Protection biométrique | `changed eye spacing, altered eye shape, modified eye angle, different eye color` |
| Protection ethnique | `westernized features, ethnic feature alteration, race change` |

#### 🎯 Résultat

Même en "Cyberpunk Intense", le système garantit désormais que:
- Le nez reste à la même largeur et forme
- L'écartement des yeux (IPD) reste identique
- L'angle des yeux (canthal tilt) est préservé
- La forme de la mâchoire ne change pas
- Les grains de beauté et taches de rousseur sont conservés

**Fichiers modifiés**:
- `_shared/promptGenerator.ts` - `buildIdentityShield()` upgraded with scientific vocabulary
- `_shared/aiClient.ts` - Anti-Morphing negative prompts for all human categories
- `enhance-image/index.ts` - Biometric Identity Cap (0.85 → 0.75 for human faces)

---

### ✨ NEW v3.0.6 - Magic Edit (FLUX.1 Dev Premium Feature)

**Objectif**: Permettre aux utilisateurs Premium/Admin de faire des éditions manuelles personnalisées sur les variantes générées.

**Moteur IA**: Black Forest Labs **FLUX.1 Dev** via Replicate (img2img haute qualité)

**Accès**: Restreint aux **Admins** et **Utilisateurs Premium** (système premium à implémenter)

#### 🔮 Fonctionnalités Magic Edit

| Fonctionnalité | Description |
|----------------|-------------|
| **Prompt libre** | L'utilisateur décrit la modification souhaitée en texte libre |
| **Slider Force** | Contrôle de la force du changement (0.4 = subtil → 0.85 = transformation) |
| **Non-destructif** | Le résultat est ajouté comme nouvelle variante, pas de remplacement |
| **UX Premium** | Bouton avec cadenas pour non-éligibles, toast d'upsell |

#### 📁 Architecture des Fichiers

| Fichier | Rôle |
|---------|------|
| `supabase/functions/magic-edit/index.ts` | Edge Function dédiée (vérification droits + appel FLUX) |
| `_shared/aiClient.ts` | Nouvelle fonction `callFluxImageEdit()` |
| `src/components/MagicEditButton.tsx` | Composant UI avec Popover d'édition |
| `src/components/VariantCarousel.tsx` | Intégration du bouton Magic Edit |
| `src/hooks/useCredits.tsx` | Export `isPremium` (préparé pour futur) |

#### 🔧 Flux de Données

```
User clique "Magic Edit" sur variante
     ↓
MagicEditButton (Popover) → prompt + strength
     ↓
supabase.functions.invoke('magic-edit')
     ↓
magic-edit/index.ts
├── Vérifie isAdmin || isPremium
├── Télécharge image source
└── Appelle callFluxImageEdit()
     ↓
callFluxImageEdit() → Replicate API (FLUX.1 Dev)
├── POST /predictions avec version FLUX
├── Polling jusqu'à completion
└── Retourne base64 de l'image éditée
     ↓
Upload vers Supabase Storage
     ↓
Retour au frontend (nouvelle variante)
     ↓
EnhancementFlow.handleMagicEditComplete()
└── Ajoute variante à enhancedImages[]
```

#### 🎛️ Paramètres FLUX.1 Dev

| Paramètre | Valeur | Description |
|-----------|--------|-------------|
| `prompt_strength` | 0.4-0.70 | Force du changement (défaut: 0.65) - **CAPPÉ à 0.70 max pour préservation identité** |
| `num_inference_steps` | 28 | Qualité de génération |
| `guidance` | 3.0 | Guidance scale (FLUX optimisé à ~3) |
| `output_format` | jpg | Format de sortie |
| `go_fast` | true | Mode rapide activé |

#### 🛡️ Biometric Identity Shield (Magic Edit v3.0.6.1)

**Fix appliqué le 2025-12-16** pour corriger les problèmes de perte d'identité et style cartoon.

**Prompt augmenté (positif)**:
```
{user_prompt}, photorealistic, 8k, preserve facial identity, preserve original lighting,
BIOMETRIC FIDELITY: maintain exact craniofacial structure, preserve zygomatic arch width,
preserve mandibular shape and jawline, keep nasal bridge unchanged,
maintain interpupillary distance (IPD), preserve canthal tilt, same person,
preserve melanin patterns (moles, freckles, birthmarks), keep skin texture
```

**Negative prompts injectés**:
```
cartoon, anime, illustration, 3d render, CGI, digital art,
changing face, new person, different person, altered identity,
nose job, rhinoplasty look, jaw reshaping, chin implant look, eye surgery look, blepharoplasty,
phenotype alteration, cranial distortion, facial feature refinement, skull shape change,
plastic skin, airbrushed skin, porcelain doll face, uncanny valley, wax figure, mannequin face,
changed eye spacing, altered eye shape, modified eye angle, different eye color, enlarged eyes,
westernized features, ethnic feature alteration, race change, lightened skin, darkened skin,
removed moles, removed freckles, removed birthmarks, destroyed skin texture
```

**UI Fix**: Bouton Magic Edit déplacé de l'overlay image vers position sous la description stratégie, avant bouton "Sélectionner".

---

### 🎯 NEW v3.0.7 - Magic Edit Migration vers FLUX DEPTH ControlNet

**Date**: 2025-12-16

**Problème résolu**:
- FLUX.1 Dev standard (img2img) causait des hallucinations
- Perte d'identité (nouvelle personne générée)
- Style cartoon/anime non désiré
- Visage complètement changé malgré les negative prompts

**Solution**: Migration vers **FLUX DEPTH ControlNet** (black-forest-labs/flux-depth-dev)

#### 🔬 Principe de Fonctionnement

```
┌─────────────────────────────────────────────────────────────┐
│ FLUX.1 Dev (ancien)           │ FLUX DEPTH (nouveau)        │
├───────────────────────────────┼─────────────────────────────┤
│ Image source → prompt_strength│ Image source → DEPTH MAP    │
│ Géométrie: VARIABLE           │ Géométrie: VERROUILLÉE     │
│ Identité: RISQUÉE             │ Identité: PROTÉGÉE         │
│ Force max: 0.70 (prudent)     │ Force: 0.85 (sûr)          │
└───────────────────────────────┴─────────────────────────────┘
```

**Avantage clé**: Le depth map extrait de l'image VERROUILLE la structure 3D.
- Position du visage: IDENTIQUE au pixel près
- Forme du corps: PRÉSERVÉE
- Seule la TEXTURE (vêtements, couleurs) change

#### 🎛️ Nouveaux Paramètres FLUX DEPTH

| Paramètre | Valeur | Description |
|-----------|--------|-------------|
| `control_image` | Image source | Fournit le depth map (contrainte structurelle) |
| `prompt` | User prompt | Avec préfixe "Portrait of the exact same person..." |
| `guidance` | 2.5 | Guidance scale optimisée pour FLUX Depth |
| `num_inference_steps` | 28 | Qualité de génération |
| `strength` | 0.85 | **SAFE** car géométrie verrouillée par depth map |

#### 🛡️ Identity-Preserving Prompt Prefix

Le prompt utilisateur est automatiquement augmenté:

```
[PRÉFIXE] Portrait of the exact same person, identical face and body,
[PROMPT USER] {utilisateur tape: "Enlever la veste"}
[SUFFIXE] , photorealistic, 8k, highly detailed, natural lighting, preserve all facial features
```

Résultat: `"Portrait of the exact same person, identical face and body, Enlever la veste, photorealistic, 8k, highly detailed, natural lighting, preserve all facial features"`

#### 📁 Fichiers Modifiés

| Fichier | Modification |
|---------|--------------|
| `_shared/aiClient.ts` | Nouvelle fonction `callFluxDepthEdit()` (+240 lignes) |
| `magic-edit/index.ts` | Import `callFluxDepthEdit` au lieu de `callFluxImageEdit` |
| `magic-edit/index.ts` | Suppression du cap prompt_strength (non nécessaire avec Depth) |

#### 🎯 Résultat Attendu

| Aspect | Avant (FLUX.1 Dev) | Après (FLUX DEPTH) |
|--------|--------------------|--------------------|
| Visage | ❌ Peut changer | ✅ Identique au pixel |
| Corps | ❌ Position variable | ✅ Position fixe |
| Style | ❌ Cartoon possible | ✅ Toujours photoréaliste |
| Vêtements | ✅ Change | ✅ Change |
| Background | ✅ Peut changer | ✅ Peut changer |

**Version modèle**: `fc4f1401056237174d207056c49cd2afd44ede232ba286a3d40eb6376b726600`

---

#### 🔒 Sécurité & Accès

```typescript
// Vérification des droits dans magic-edit/index.ts
const { data: isAdmin } = await supabase.rpc('has_role', {
  _user_id: user.id,
  _role: 'admin'
});

// TODO: Ajouter check premium quand système implémenté
const isPremium = isAdmin; // Pour l'instant, seuls admins

if (!isAdmin && !isPremium) {
  return Response.json({ error: 'Premium feature', code: 'PREMIUM_REQUIRED' }, { status: 403 });
}
```

#### 📍 UX Non-Éligible

Pour les utilisateurs non-premium/non-admin:
- Bouton affiché avec icône cadenas (🔒)
- Au clic → Toast informatif avec lien vers `/plans`
- Pas de modale d'upsell (prévu pour v4)

#### ⚠️ TODO: Checklist Implémentation Premium

**Quand le système d'abonnement premium sera implémenté, modifier ces fichiers :**

| Fichier | Ligne(s) | Action |
|---------|----------|--------|
| `src/hooks/useCredits.tsx` | ~71-82 | Décommenter le check `subscriptions` et remplacer `setIsPremium(!!rolesData)` par `setIsPremium(!!subscriptionData)` |
| `supabase/functions/magic-edit/index.ts` | ~85-95 | Décommenter le check `subscriptions` et remplacer `const isPremium = isAdmin` par la vraie logique |

**Code à décommenter dans `useCredits.tsx` :**
```typescript
// ACTUELLEMENT (v3.0.6):
setIsPremium(!!rolesData); // Admins have premium access

// APRÈS IMPLÉMENTATION PREMIUM:
const { data: subscriptionData } = await supabase
  .from('subscriptions')
  .select('status')
  .eq('user_id', user.id)
  .eq('status', 'active')
  .maybeSingle();
setIsPremium(!!subscriptionData || !!rolesData); // Premium OU Admin
```

**Code à décommenter dans `magic-edit/index.ts` :**
```typescript
// ACTUELLEMENT (v3.0.6):
const isPremium = isAdmin; // For now, only admins have access

// APRÈS IMPLÉMENTATION PREMIUM:
const { data: subscription } = await supabase
  .from('subscriptions')
  .select('status')
  .eq('user_id', user.id)
  .eq('status', 'active')
  .maybeSingle();
const isPremium = !!subscription;
```

**Fichiers créés**:
- `supabase/functions/magic-edit/index.ts` - Edge Function complète
- `src/components/MagicEditButton.tsx` - Composant UI

**Fichiers modifiés**:
- `src/hooks/useCredits.tsx` - Ajout export `isPremium`
- `_shared/aiClient.ts` - Nouvelle fonction `callFluxImageEdit()`
- `src/components/VariantCarousel.tsx` - Intégration MagicEditButton
- `src/components/EnhancementFlow.tsx` - Handler `handleMagicEditComplete()`

---

### 🔄 NEW v3.0.8 - Magic Edit Migration vers InstructPix2Pix

**Date**: 2025-12-16

**Problème résolu v3.0.7 → v3.0.8**:
- FLUX DEPTH verrouille la géométrie via depth map
- Impossible de SUPPRIMER des objets (ex: "Enlever les chaises")
- Le depth map préserve la structure = les éléments supprimés laissent des artefacts

**Solution**: Migration vers **InstructPix2Pix** (timothybrooks/instruct-pix2pix)

#### 🔬 Principe de Fonctionnement

```
┌─────────────────────────────────────────────────────────────┐
│ FLUX DEPTH (v3.0.7)            │ InstructPix2Pix (v3.0.8)   │
├────────────────────────────────┼────────────────────────────┤
│ Depth map → Géométrie LOCKED   │ Compréhension sémantique   │
│ "Enlever X" → ❌ Artefacts     │ "Enlever X" → ✅ Reconstruit│
│ "Ajouter X" → ✅ OK            │ "Ajouter X" → ✅ Naturel   │
│ Identité: STRICTE              │ Identité: PRÉSERVÉE        │
└────────────────────────────────┴────────────────────────────┘
```

**Avantage clé**: InstructPix2Pix comprend les INSTRUCTIONS en langage naturel:
- ✅ "Remove the chairs" → Supprime et RECONSTRUIT l'arrière-plan
- ✅ "Add sunglasses" → Ajoute naturellement
- ✅ "Make it sunset" → Change l'éclairage

#### 🎛️ Paramètres InstructPix2Pix

| Paramètre | Valeur | Description |
|-----------|--------|-------------|
| `image` | Base64 | Image source à éditer |
| `prompt` | User instruction | PASSÉ TEL QUEL (pas de transformation) |
| `image_guidance_scale` | 1.5 | **SWEET SPOT** (trop haut = pas de changement, trop bas = trop de changement) |
| `guidance_scale` | 7.5 | Adhérence à l'instruction textuelle |
| `num_inference_steps` | 30 | Qualité de génération |
| `scheduler` | K_EULER_ANCESTRAL | Scheduler optimal |

#### 🚨 IMPORTANT: Pass-Through des Instructions

Contrairement à FLUX.1 Dev (qui attend une description), InstructPix2Pix attend une **INSTRUCTION**:

```
❌ FLUX.1 Dev: "A photo of a person without chairs"
✅ Pix2Pix:   "Remove the chairs"  ← PASS-THROUGH EXACT
```

Le prompt utilisateur est envoyé **TEL QUEL** sans préfixe ni transformation.

#### 📁 Fichiers Modifiés v3.0.8

| Fichier | Modification |
|---------|--------------|
| `_shared/aiClient.ts` | Nouvelle fonction `callMagicEditPix2Pix()` (+100 lignes) |
| `magic-edit/index.ts` | Import `callMagicEditPix2Pix` au lieu de `callFluxDepthEdit` |
| `magic-edit/index.ts` | Paramètres: imageGuidanceScale=1.5, guidanceScale=7.5, steps=30 |
| `magic-edit/index.ts` | Strategy metadata: source="instruct-pix2pix", editMode="instruction-based" |

#### 🎯 Résultat Attendu v3.0.8

| Opération | FLUX DEPTH (v3.0.7) | InstructPix2Pix (v3.0.8) |
|-----------|---------------------|--------------------------|
| "Enlever X" | ❌ Artefacts (depth locked) | ✅ Supprime + reconstruit |
| "Ajouter X" | ✅ OK | ✅ Naturel |
| "Changer couleur" | ✅ OK | ✅ OK |
| Identité | ✅ Pixel-perfect | ✅ Bien préservée |

**Version modèle**: `30c1d0b916a6f8efce20493f5d61ee27491ab2a60437c13c588468b9810ec23f`

---

### ⛔ v3.0.9 - Magic Edit Rollback (Feature Disabled)

**Date**: 2025-12-16

**Problème identifié**:
- La fonctionnalité Magic Edit ne fonctionnait pas correctement en production
- Perturbation de l'UI: les petites loupes des variantes (ImageViewer) étaient déplacées à droite hors de leur zone normale
- Multiples tentatives de correction (FLUX.1 Dev → FLUX Depth → InstructPix2Pix) sans succès

**Décision**: Rollback COMPLET de la feature Magic Edit (Backend + Frontend)

#### 🗑️ Éléments Supprimés

| Élément | Description |
|---------|-------------|
| `supabase/functions/magic-edit/` | Edge function entière supprimée |
| `callFluxImageEdit()` | Fonction aiClient.ts supprimée |
| `callFluxDepthEdit()` | Fonction aiClient.ts supprimée |
| `callMagicEditPix2Pix()` | Fonction aiClient.ts supprimée |
| `src/components/MagicEditButton.tsx` | Composant frontend supprimé |
| `handleMagicEditComplete()` | Handler dans EnhancementFlow.tsx supprimé |
| Props `historyId`, `onMagicEditComplete` | Supprimés de VariantCarousel |

#### 🔧 Fix UI - Bouton Loupe (ImageViewer)

**Problème:** Le wrapper `<div className="absolute top-2 left-2">` autour de ImageViewer conflictait avec le positionnement interne du bouton (`absolute top-2 right-2`).

**Solution:**
- Suppression du wrapper div dans VariantCarousel
- ImageViewer se positionne maintenant lui-même en `absolute top-2 right-2`
- Badge amélioration déplacé de `right-12` vers `top-12 right-2` (sous le bouton zoom)

#### 📝 Notes

- Feature peut être réimplémentée ultérieurement avec une meilleure approche
- L'UI des variantes est redevenue propre avec la loupe correctement positionnée

---

### 🔧 v3.0.10 - Fix Derivative Background Generation (Critical Bug)

**Date**: 2025-12-16

**Problème identifié**:
- Les dérivés comme LinkedIn ne généraient plus les arrière-plans appropriés (ex: "office background")
- Les transformations de fond contextuelles ne fonctionnaient plus depuis plusieurs versions

**Cause racine**:
- Dans `contextualDerivatives.ts`, fonction `generateProfessionalPrompt()` ligne 612
- La variable `canTransformBackground` était **JAMAIS DÉFINIE** (undefined)
- `if (undefined)` = `false` → Le bloc de transformation du fond (lignes 613-624) était **CODE MORT**

**Bug Code**:
```typescript
// AVANT (BUG - variable undefined)
function generateProfessionalPrompt(...) {
  // canTransformBackground n'est défini NULLE PART!
  if (canTransformBackground) {  // Toujours false car undefined
    return `Transform to premium PROFESSIONAL setting...`;
  }
}
```

**Fix appliqué**:
```typescript
// APRÈS (v3.0.10 FIX)
function generateProfessionalPrompt(...) {
  // v3.0.6 FIX: This function is ONLY called from Creative mode
  // Background transformation is ALWAYS authorized
  const canTransformBackground = true;

  if (canTransformBackground) {  // Maintenant fonctionne!
    return `Transform to premium PROFESSIONAL setting...`;
  }
}
```

**Impact**:
- LinkedIn/Professional: Génère maintenant "modern coworking space", "executive library", "glass conference room", "corner office with city view"
- Autres dérivés: Non affectés (utilisent des patterns différents)

#### 📋 Leçons Apprises

1. **Code Review**: Toujours vérifier que les variables sont définies avant utilisation
2. **Testing**: Les tests d'intégration auraient dû capturer cette régression
3. **Logs**: Ajouter des logs pour tracer le flux des dérivés en production

---

### 🎯 NEW v5.1.0 - Surgical Art Director (Specific Flaw Detection + 3 Laws of Intensity)

**Date**: 2025-12-17

**Objectif**: Transformer Gemini en **Directeur Artistique Chirurgical** qui identifie des défauts SPÉCIFIQUES au pixel près et propose des corrections graduées selon l'intensité.

#### 1. SURGICAL IDENTITY (Section 1 - YOUR IDENTITY & MISSION)

**Fichier**: `_shared/goldenMasterPrompt.ts` v2.7.0

**Changement clé**: Remplacer l'identité générique par un "Surgical Art Director" qui ZOOM IN sur les défauts spécifiques.

**Ancienne approche (générique)**:
```
"Improve lighting" ❌
"Enhance skin" ❌
"Better composition" ❌
```

**Nouvelle approche (chirurgicale)**:
```
"Correct harsh nose shadow with soft fill light simulation" ✅
"Reduce oily T-zone shine, preserve pore texture on cheeks" ✅
"Remove distracting lamp on right edge, add depth blur" ✅
```

**Types de défauts spécifiques à identifier**:
| Zone | Exemples de défauts spécifiques |
|------|--------------------------------|
| Skin | Oily T-zone, Under-eye circles, Uneven texture on cheeks |
| Lighting | Harsh nose shadow, Overexposed forehead, Flat lighting on left side |
| Clothing | Wrinkled collar, Visible stain on sleeve, Loose fit at shoulders |
| Hair | Frizzy flyaways on crown, Flat roots, Split ends visible |
| Eyes | Dull eyes lacking catchlights, Red-eye present, Asymmetric eyeliner |
| Background | Cluttered elements on right, Color cast from wall, Distracting object |

#### 2. THE 3 LAWS OF INTENSITY (LAW 3 - Enhanced)

**Nouveau framework obligatoire**: Gemini DOIT obéir au choix d'intensité de l'utilisateur.

| Intensité | Philosophie | Mandats autorisés | Interdits |
|-----------|-------------|-------------------|-----------|
| **SUBTLE** (Invisible Cleaner) | "Make it perfect, but change nothing visible" | Denoise, Color Balance, Minor texture cleaning, Micro-exposure (±0.3 EV max) | Structural changes, new elements, visible transformations |
| **BALANCED** (Professional Polish) | "The best version of reality" | Lighting redesign (softbox), Fabric smoothing, Skin texture restoration, Background enhancement | Major structural changes |
| **INTENSE** (Transformation) | "Reality Upgrade - Magazine Cover Quality" | Bold changes (Creative: outfit/background/staging, Faithful: deep restoration/HDR) | Changing person's identity |

**Exemples de coherentPrompt par intensité**:
```
SUBTLE: "Correct [specific flaw] invisibly. Preserve [identity marker]."
BALANCED: "Optimize [specific flaw] professionally. Apply [technical method]. Preserve identity."
INTENSE: "Transform [specific flaw] dramatically. [Bold technique]. Maintain facial identity exactly."
```

#### 3. THE PHILOSOPHY OF MODE (LAW 3 - Guardrails)

**Nouveau framework de guardrails** pour clarifier les limites de chaque mode.

**🔒 FAITHFUL MODE = "High-End Restoration Studio"**
- CANNOT change: features, identity, pose, clothing style, add elements
- MUST fix: PHYSICS only (Texture, Lighting, Noise, Color, Sharpness)
- Aim: Same photo shot with $50,000 camera
- Forbidden in coherentPrompt: "Change outfit", "Replace background", "Add [object]"

**🎨 CREATIVE MODE = "Editorial Sublimation"**
- CAN upgrade: Context (Outfit, Background, Staging) IF it serves the Derivative
- Examples by derivative:
  - LinkedIn → Casual hoodie → Smart blazer, Office blur
  - Dating → Warmth, Natural outdoor, Approachable
  - Wedding → Elegant attire, Golden-hour lighting
- Limit: Do NOT change the person into someone else

#### 4. Impact sur les fichiers

| Fichier | Modifications |
|---------|---------------|
| `_shared/goldenMasterPrompt.ts` | +Section 1 Surgical Identity, +LAW 3 3 Laws of Intensity, +Philosophy of Mode |

**Aucun changement de structure JSON** - Seules les instructions ont été enrichies.

---

### 🔬 NEW v5.0 - Golden Master: Perfection Photographique & Biologique

**Date**: 2025-12-17

**Objectif**: Transformer le système en retoucheur photo professionnel avec vocabulaire scientifique par catégorie.

#### 1. PHYSICS ENGINE SÉPARATION (4 moteurs distincts)

**Fichier**: `promptGenerator.ts`

**Nouvelle interface**:
```typescript
interface PhysicsParams {
  renderMode: 'faithful' | 'creative';
  intensity: 'subtle' | 'balanced' | 'intense';
  framing?: string;
  gender?: 'MALE' | 'FEMALE' | 'unknown';
  hasVisibleNeck?: boolean;
  textureType?: 'FUR' | 'FEATHER' | 'SCALE';
  materialType?: 'GLASS' | 'METAL' | 'PLASTIC' | 'FABRIC' | 'WOOD' | 'CERAMIC';
  dishType?: 'HOT' | 'COLD' | 'AMBIENT';
  technicalDiagnosis?: {
    exposure?: string;
    whiteBalance?: string;
    noiseLevel?: string;
    sharpness?: string;
  };
}
```

**4 Fonctions Physics créées**:

| Fonction | Catégorie | Vocabulaire Scientifique |
|----------|-----------|--------------------------|
| `buildHumanPhysics()` | Portrait, Mode, Couple/Groupe | Subsurface scattering, vellus hair, skin turgor, limbal rings |
| `buildAnimalPhysics()` | Animal/Pet | Kajiya-Kay fur, tapetum lucidum, rhinarium texture, vibrissae |
| `buildFoodPhysics()` | Food/Boisson | Maillard reaction, Rayleigh scattering (steam), liquid meniscus |
| `buildProductPhysics()` | Product/E-commerce | IOR matching, fresnel reflections, OCR text protection |

**Router central**:
```typescript
function buildCategoryPhysics(category: string, params: PhysicsParams): string
```

#### 2. ZOOLOGICAL VOCABULARY (Animaux - v5.0 Mission)

**Fichier**: `organicVocabulary.ts`

**Nouvelle interface**:
```typescript
interface AnimalVocabularySet extends OrganicVocabularySet {
  eyes: string;      // Tapetum lucidum, corneal reflection
  nose: string;      // Rhinarium texture
  fur: string;       // Kajiya-Kay model, anisotropic reflection
  feathers?: string; // Iridescent sheen, layered keratin
  scales?: string;   // Geometric patterns, reptilian texture
  whiskers?: string; // Vibrissae physics
}
```

**Vocabulaire Zoologique ajouté**:
- 👁️ **Eyes**: Tapetum lucidum, pupil shape (round/vertical slit), moist corneal surface
- 👃 **Nose**: Rhinarium texture, nostril moisture highlights, whisker pad bases
- 🦊 **Fur**: Kajiya-Kay hair shading, guard hairs vs undercoat, anisotropic reflection
- 🦜 **Feathers**: Iridescent keratin layers, barb/barbule micro-structure, preening oil sheen
- 🦎 **Scales**: Geometric tessellation, keratin reflectivity, shed-ready appearance
- 🐱 **Whiskers**: Tactile vibrissae, follicle visibility, natural curve/taper

**Negative Prompts Animal** (intégrés dans buildAnimalPhysics):
```
human face, human hands, human skin, cartoon, 3d character, distorted paws, extra legs, deformed ears, wrong number of toes
```

#### 3. TECHNICAL DIAGNOSIS (Retoucheur Photo)

**Fichier**: `goldenMasterPrompt.ts` + `analyze-image/index.ts`

**Nouveau champ JSON**:
```json
"technical_diagnosis": {
  "exposure": "correct" | "underexposed" | "overexposed" | "mixed",
  "white_balance": "neutral" | "warm" | "cool" | "mixed_lighting",
  "noise_level": "clean" | "low" | "moderate" | "high",
  "sharpness": "sharp" | "soft" | "motion_blur" | "out_of_focus",
  "corrections_needed": ["exposure +0.5 EV", "white balance -500K"]
}
```

**Double intégration** (selon directive utilisateur):
1. **Structuré**: Champ JSON exposé dans `normalizeScores()`
2. **Narratif**: Corrections intégrées dans `coherentPrompt` (ex: "Fix underexposure, correct warm cast")

#### 4. ENRICHISSEMENT HUMAN PHYSICS (Labels Existants)

**Stratégie**: ENRICHIR (pas remplacer) les labels comportementaux existants.

**Exemple d'enrichissement**:
```typescript
// AVANT (label simple)
"soft skin"

// APRÈS (enrichi avec physique)
"soft skin with preserved subsurface scattering (SSS), visible pore texture on T-zone"
```

**Labels enrichis par zone**:
- **Skin**: SSS, pore variance (T-zone vs cheeks), vellus hair, epidermal translucency
- **Eyes**: Wet lacrimal film, limbal rings, scleral vasculature, pupil dilation
- **Hair**: Strand definition, anisotropic highlights, root-to-tip gradient

#### 5. FLUX DE DONNÉES v5.0

```
Gemini détecte → technical_diagnosis + detected_framing + category
     ↓
normalizeScores() → Transfert complet (technical_diagnosis inclus)
     ↓
buildCategoryPhysics(category, params) → Router vers le bon moteur
     ↓
buildHumanPhysics() / buildAnimalPhysics() / buildFoodPhysics() / buildProductPhysics()
     ↓
Physics block + Organic vocabulary → Injecté dans generateContextualPrompt()
     ↓
coherentPrompt avec corrections techniques intégrées
```

#### 6. PROTECTION IDENTITÉ (Inchangée)

Les protections suivantes restent **INTOUCHABLES**:
- 🛡️ **Melanin Guard**: Protection teint de peau
- 🔍 **Zoom Guard**: Pas d'upscale LONG_SHOT → CLOSEUP
- 👥 **Group Safety**: Anti-monstres pour groupes/couples
- 📐 **50/50 Rule**: Équilibre sujet/background
- 🆘 **Plan C**: coherentPrompt fallback

---

### 🔗 v5.0.1 - Gap Closing (100% Data Utilization)

**Date**: 2025-12-17

**Objectif**: Connecter les 15% de données orphelines identifiées par l'audit systémique.

#### Données Précédemment Orphelines (Maintenant Connectées)

| Champ | Source | Était Utilisé? | Maintenant |
|-------|--------|----------------|------------|
| `technical_diagnosis` | Gemini | ❌ Capturé mais ignoré | ✅ Injecté via `buildTechnicalCorrections()` |
| `lighting_conditions` | Gemini | ❌ Capturé mais ignoré | ✅ Injecté via `buildLightingAdaptation()` |
| `gender_confidence` | Gemini | ❌ Non validé | ✅ Validé avec seuil 0.80 |
| `detected_age_group` | Gemini | ❌ Non utilisé | ✅ Disponible pour validation |

#### Nouvelles Fonctions Ajoutées

**1. `buildTechnicalCorrections(diagnosis)`** - Le Retoucheur
```typescript
// Transforme le diagnostic Gemini en instructions correctives
if (diagnosis.exposure === 'underexposed') → "Lift shadows, balanced exposure recovery"
if (diagnosis.white_balance === 'warm') → "Neutral white balance correction (-500K)"
if (diagnosis.noise_level === 'high') → "Strong luminance denoising"
if (diagnosis.sharpness === 'soft') → "Deconvolution sharpening"
```

**2. `buildLightingAdaptation(lightingConditions)`** - L'Éclairagiste
```typescript
'backlit' → "Fill flash simulation, HDR recovery, preserve rim light"
'low_light' → "Prioritize noise reduction, lift shadows carefully"
'harsh_shadows' → "Softbox diffusion simulation, shadow fill"
```

**3. Validation Gender Confidence**
```typescript
const GENDER_CONFIDENCE_THRESHOLD = 0.80;
if (gender_confidence < 0.80) → Force "Neutral Physics" (pas de règles genrées)
```

#### Hiérarchie Derivative > Category

**Règle établie**: Les contraintes du DÉRIVÉ (LinkedIn, Dating) s'appliquent APRÈS la catégorie, donc elles ont PRIORITÉ en cas de conflit.

```
Category "Fashion" dit: "Dynamic poses"
Derivative "LinkedIn" dit: "Professional headshot"
→ LinkedIn GAGNE (appliqué en dernier)
```

#### Fichiers Modifiés

| Fichier | Modifications |
|---------|---------------|
| `promptGenerator.ts` | +`buildTechnicalCorrections()`, +`buildLightingAdaptation()`, +validation gender_confidence |
| `enhance-image/index.ts` | Passage des nouveaux champs au contexte |
| `types/gemini.ts` | +`technical_diagnosis`, +`staging_suggestions` dans interface |
| `goldenMasterPrompt.ts` | +`technical_diagnosis` dans exemples JSON FR/EN |

#### Impact

- **Avant v5.0.1**: 85% des données Gemini utilisées (15% orphelines)
- **Après v5.0.1**: 100% des données Gemini exploitées

---

### 🌐 v5.0.2 - API Sanitization (100% English Prompts)

**Date**: 2025-12-17

**Objectif**: Éliminer toutes les chaînes françaises des prompts envoyés à l'API Replicate pour garantir une compréhension optimale par le modèle.

#### Traductions Appliquées (`universalMatrix.ts`)

| Avant (Français) | Après (Anglais) |
|------------------|-----------------|
| `L'Embellissement` | `The Enhancement` |
| `L'Upgrade de Style` | `The Style Upgrade` |
| `Upgrade Matière` | `Material Upgrade` |
| `La Transformation` | `The Transformation` |
| `DÉVERROUILLAGE GÉOMÉTRIE` | `GEOMETRY UNLOCK` |
| `DÉVERROUILLAGE STAGING COMPLET` | `FULL STAGING UNLOCK` |
| `JAMAIS de corrections géométriques` | `NEVER geometry corrections` |
| `Gardien de la Structure` | `Structure Guardian` |
| `Directeur Artistique` | `Artistic Director` |
| `Nettoyage Invisible` | `Invisible Cleanup` |
| `Restauration Haute Fidélité` | `High-Fidelity Restoration` |
| `DÉVERROUILLAGE TOTAL` | `FULL UNLOCK` |
| `Mode Créatif` | `Creative Mode` |
| `Distance PROCHE/MOYENNE/LOIN` | `CLOSE/MEDIUM/FAR Distance` |

#### Fichiers Modifiés

| Fichier | Modifications |
|---------|---------------|
| `universalMatrix.ts` | Traduction complète des labels `philosophyInjection` + commentaires |
| `GLOW_UP_SYSTEM_ARCHITECTURE.md` | Documentation mise à jour |

#### Impact

- **Avant v5.0.2**: Labels français mélangés dans les prompts API ("L'Embellissement", etc.)
- **Après v5.0.2**: 100% anglais dans tous les prompts envoyés à Replicate

#### Note de Compatibilité

Le terme `'arrière'` reste dans la condition de détection `isBackgroundFocus` pour la rétro-compatibilité avec les focus français envoyés par le frontend.

### 🧹 v5.0.3 - Comprehensive Prompt Cleanup (Franglais + Technical Noise)

#### Objectif

Nettoyage complet des prompts pour éliminer:
1. **Franglais** restant dans `derivativeConstraints.ts`
2. **Bruit technique** (JND levels, PHASE references) inutile pour l'IA

#### Fichiers Modifiés

| Fichier | Changements |
|---------|-------------|
| `derivativeConstraints.ts` | ~30 chaînes `compositionRules` traduites FR→EN |
| `contextualDerivatives.ts` | Suppression des références JND des headers de prompts |
| `enhance-image/index.ts` | Suppression de "PHASE 5 REINFORCED" |

#### Traductions derivativeConstraints.ts

| Français | Anglais |
|----------|---------|
| "CADRER le groupe complet..." | "FRAME complete group..." |
| "METTRE EN VALEUR le couple..." | "HIGHLIGHT couple as focal point..." |
| "CAPTURER moment spontané..." | "CAPTURE natural candid moment..." |
| "OPTIMISER pour format bannière..." | "OPTIMIZE for banner format..." |
| (+ ~26 autres traductions) | |

#### Nettoyage Technique (contextualDerivatives.ts)

| Avant | Après |
|-------|-------|
| `🔬 PERCEPTUAL QUALITY ENHANCEMENT (${jndLevel}):` | `🔬 TECHNICAL ENHANCEMENT:` |
| `🎨 CREATIVE PERCEPTUAL ENHANCEMENT (${jndLevel}):` | `🎨 CREATIVE ENHANCEMENT:` |
| `🔬 GROUP PERCEPTUAL ENHANCEMENT (3-5 JND):` | `🔬 GROUP TECHNICAL ENHANCEMENT:` |
| (13 fonctions nettoyées au total) | |

#### Impact

- **Avant v5.0.3**: Prompts contenant du français ("CADRER", "MONTRER") et jargon technique ("3-5 JND", "PHASE 5")
- **Après v5.0.3**: 100% anglais, prompts clairs sans bruit technique

#### Vérification Logique

Confirmé que la logique Faithful vs Creative est correcte:
- "pose adjustments" exclusivement dans les sections `creative.balanced` et `creative.intense`
- Mode Faithful preserve toujours la pose originale ("Keep original pose")

---

### 📋 GUIDE: Implémenter un Nouveau Dérivé (v2.5.3+)

**⚠️ RÈGLE D'OR**: Les dérivés NE DOIVENT PAS avoir leur propre logique de background. Utiliser les helpers centralisés.

**Étapes obligatoires**:

#### 1. Créer la fonction `generate{Derivative}Prompt()` dans `contextualDerivatives.ts`

```typescript
function generateNewDerivativePrompt(
  intensityMode: string,
  context: ImageContext,
  category: string,
  framingType?: string
): string {
  const categoryLower = category.toLowerCase();

  // 🎯 FRAMING-AWARE (OBLIGATOIRE)
  const focusOnFaceOnly = framingType === 'face-only';
  const focusOnBody = framingType === 'full-body' || framingType === 'upper-body';

  // 📦 CATEGORY-SPECIFIC LOGIC (si multi-catégorie)
  if (categoryLower.includes('product')) {
    // Logique produit...
  }

  // 😊 FACE ONLY: Utiliser le helper pour le background
  if (focusOnFaceOnly) {
    if (intensityMode === 'intense') {
      return `🆕 NEW DERIVATIVE (face-only):
✅ Face: [Expression contextuelle pour ce dérivé]
✅ Background: ${getBackgroundInstruction('intense', 'NewDerivative')}
❌ Body: Preserve exactly`;
    } else if (intensityMode === 'balanced') {
      return `🆕 NewDerivative (face-only): [Expression]. Background: ${getBackgroundInstruction('balanced', 'NewDerivative')}. Preserve body.`;
    } else {
      return `🆕 NewDerivative (face-only): [Expression subtile]. Background: ${getBackgroundInstruction('subtle', 'NewDerivative')}. Preserve body.`;
    }
  }

  // 🧍 BODY FOCUS: Face + Body + Background tous autorisés
  if (focusOnBody) {
    if (intensityMode === 'intense') {
      return `🆕 NEW DERIVATIVE (body framing):
✅ Face: [Expression contextuelle]
✅ Body: [Transformation vestimentaire/posture]
✅ Background: ${getBackgroundInstruction('intense', 'NewDerivative')}`;
    }
    // ... balanced et subtle
  }

  // 🖼️ FULL IMAGE: Transformation complète
  if (intensityMode === 'intense') {
    return `🆕 NEW DERIVATIVE TRANSFORMATION: [Description complète]
• [Option 1 de contexte]
• [Option 2 de contexte]
Background: ${getBackgroundInstruction('intense', 'NewDerivative')}`;
  }
  // ... balanced et subtle
}
```

#### 2. Ajouter au switch dans `getContextualDerivativePrompt()`

```typescript
export function getContextualDerivativePrompt(...) {
  switch (derivative.toLowerCase()) {
    // ... existing cases
    case 'new derivative':
    case 'nouveau dérivé': // Version française
      return generateNewDerivativePrompt(intensityMode, context, category, framingType);
  }
}
```

#### 3. Ajouter les poids contextuels dans `contextualWeights.ts`

```typescript
'New Derivative': {
  'Selfie/Portrait': { preservation: 0.60, aesthetic: 0.28, technical: 0.10, theme: 0.02 },
  'Couple/Group': { preservation: 0.55, aesthetic: 0.32, technical: 0.10, theme: 0.03 },
  // ... autres catégories supportées
}
```

#### 4. Ajouter les mappings frontend dans `categoryMappings.ts`

```typescript
// src/lib/categoryMappings.ts - DERIVATIVE_MAPPINGS
// Ajouter dans CHAQUE catégorie supportée par le dérivé:

'Selfie/Portrait': {
  // ... existing
  'New Derivative': 'Nouveau Dérivé',    // EN → FR
  'Nouveau Dérivé': 'Nouveau Dérivé',    // FR → FR (passthrough)
},

'Couple/Group': {
  // ... existing
  'New Derivative': 'Nouveau Dérivé',
  'Nouveau Dérivé': 'Nouveau Dérivé',
},
// etc. pour chaque catégorie supportée
```

#### 5. Ajouter les labels UI dans `translations.ts` (TOUTES LES LANGUES)

```typescript
// src/lib/translations.ts - category.derivatives
// Ajouter dans CHAQUE langue (EN, FR, ES, DE, PT, IT):

// English (en) - ligne ~338
derivatives: {
  selfie: ['Social Media', ..., 'New Derivative'],  // Ajouter à la fin
  couple: ['Social Media', ..., 'New Derivative'],
  // etc.
}

// French (fr) - ligne ~761
derivatives: {
  selfie: ['Réseaux sociaux', ..., 'Nouveau Dérivé'],
  couple: ['Réseaux sociaux', ..., 'Nouveau Dérivé'],
  // etc.
}

// Spanish (es) - ligne ~1145
derivatives: {
  selfie: ['Redes sociales', ..., 'Nuevo Derivado'],
  // etc.
}

// German (de) - ligne ~1479
// Portuguese (pt) - ligne ~1812
// Italian (it) - ligne ~2145
```

**⚠️ IMPORTANT - 6 LANGUES À METTRE À JOUR**:
| Langue | Ligne approximative | Clé de section |
|--------|---------------------|----------------|
| English (en) | ~338 | `category.derivatives` |
| French (fr) | ~761 | `category.derivatives` |
| Spanish (es) | ~1145 | `category.derivatives` |
| German (de) | ~1479 | `category.derivatives` |
| Portuguese (pt) | ~1812 | `category.derivatives` |
| Italian (it) | ~2145 | `category.derivatives` |

**❌ PATTERNS INTERDITS**:

```typescript
// ❌ JAMAIS hardcoder "PRESERVE background"
return '... PRESERVE background - focus on subject.';

// ❌ JAMAIS ignorer le framing
if (intensityMode === 'intense') {
  return '... transform everything...'; // Ignore focusOnFaceOnly!
}

// ❌ JAMAIS créer sa propre logique de background
const shouldPreserveBackground = framingType === 'face-only'; // NON!
```

**✅ PATTERNS REQUIS**:

```typescript
// ✅ TOUJOURS utiliser getBackgroundInstruction()
return `... Background: ${getBackgroundInstruction(intensityMode, 'DerivativeName')}`;

// ✅ TOUJOURS respecter le framing pour le SUJET
if (focusOnFaceOnly) {
  // Ne transformer que le visage, préserver le corps
}

// ✅ TOUJOURS supporter les 3 intensités
if (intensityMode === 'intense') { ... }
else if (intensityMode === 'balanced') { ... }
else { /* subtle */ ... }
```

**Checklist de validation**:

**Backend** (`supabase/functions/_shared/`):
- [ ] `contextualDerivatives.ts` - Fonction `generate{Derivative}Prompt()` créée
- [ ] `contextualDerivatives.ts` - Switch case ajouté dans `getContextualDerivativePrompt()`
- [ ] `contextualWeights.ts` - Poids contextuels définis pour chaque catégorie supportée
- [ ] La fonction utilise `getBackgroundInstruction()` pour TOUS les cas avec background
- [ ] Le framing (`focusOnFaceOnly`, `focusOnBody`) est respecté pour le SUJET
- [ ] Les 3 niveaux d'intensité sont gérés (intense, balanced, subtle)
- [ ] Pas de "PRESERVE background" hardcodé

**Frontend** (`src/lib/`):
- [ ] `categoryMappings.ts` - `DERIVATIVE_MAPPINGS` mis à jour (toutes catégories supportées)
- [ ] `translations.ts` - Labels ajoutés pour **6 langues** (EN, FR, ES, DE, PT, IT)

---

## ⚖️ LES 5 LOIS UNIVERSELLES DU RÉALISME (v2.1.0)

**Localisation**: `supabase/functions/_shared/goldenMasterPrompt.ts` (module dédié ~1250 lignes)

Les 5 Lois Universelles constituent le **Golden Master Prompt** - l'ensemble d'instructions qui gouverne le comportement de Gemini. Ces lois sont injectées dans Gemini via le paramètre `customSystemPrompt` de `callGeminiVisionForAnalysis()`.

**📋 STRUCTURE DES RÈGLES (Général vs Spécifique)**:

| Type | Lois | Portée | Exemples |
|------|------|--------|----------|
| **RÈGLES GÉNÉRALES** | LOI 1 (Space), LOI 2 (Matter), LOI 3 (Intensity) | Toutes catégories, tous modes, toutes intensités | Zoom Guard, Physics Vocabulary, Mode × Intensity Matrix, Body Imagination Rule |
| **RÈGLES CATÉGORIELLES** | LOI 4a-d | Catégorie spécifique uniquement | Portrait rules (4a), Pet rules (4b), Product rules (4c), Food rules (4d) |

⚠️ **Règle d'or**: Les règles générales s'appliquent **TOUJOURS** en premier, puis les règles catégorielles s'ajoutent si la catégorie correspond.

### 🌍 LOI 1: THE LAW OF SPACE (Zoom Guard - Distance Physics)

**Principe**: Adapter la densité de texture à la distance de visualisation.

**Détection du Framing** (`detected_framing`):
- `EXTREME_CLOSEUP`: Yeux/Bouche uniquement, ultra-serré sur features faciales
- `CLOSEUP`: Tête et épaules, classic headshot
- `MEDIUM_SHOT`: Taille vers le haut, haut du corps visible
- `FULL_BODY`: Corps entier de la tête aux pieds
- `LONG_SHOT`: Sujet distant, contexte environnemental dominant

**Règles d'Injection dans coherentPrompt**:

| Framing | Vocabulaire REQUIS | Vocabulaire INTERDIT |
|---------|-------------------|---------------------|
| CLOSEUP/EXTREME_CLOSEUP | "High-frequency skin texture (pores, dermal micro-relief)", "Subsurface scattering (SSS)", "Vellus hair preservation", "Zone-specific pore variance" | "Smooth skin", "Perfect surface", "Flawless", "Airbrushed" |
| MEDIUM_SHOT | "Natural detail preservation", "Optical clarity", "Material-correct light response" | Extreme macro detail |
| FULL_BODY/LONG_SHOT | "High optical resolution", "Sharp edges", "Global contrast", "Structural clarity" | "Pores", "Fine skin texture", "Subsurface scattering detail" |

#### 🔮 BODY IMAGINATION RULE (Framing Extension - Universal)

**Principe**: Quand le framing souhaité par l'utilisateur **DÉPASSE** le framing détecté de l'image source, Gemini doit inférer la morphologie du sujet.

**Cas d'application**:
- Utilisateur veut "Full Body/Corps entier" mais `detected_framing` = "CLOSEUP" ou "MEDIUM_SHOT"
- Utilisateur veut "Outfit/Tenue" mais seul le visage est visible dans la source

**Règles d'Inférence pour Sujets Humains**:
1. Analyser les traits faciaux visibles (forme du visage, structure osseuse, largeur du cou)
2. Analyser le haut du corps si visible (largeur des épaules, proportion du buste)
3. Inférer le type de corps probable: slim, average, athletic, curvy, plus-size
4. Inclure cette inférence dans le `coherentPrompt` pour une extension anatomiquement cohérente

**Format d'Injection**:
```
"Based on visible features (face shape, shoulder width), infer [body type] body proportions for anatomically consistent full-body extension"
```

**Portée Universelle**:
| Critère | Application |
|---------|-------------|
| Catégories | TOUTES les catégories avec sujets humains |
| Modes | FAITHFUL et CREATIVE |
| Intensités | Subtle, Balanced, Intense |
| Objectif | Précision optimale lors de l'extension du framing |

⚠️ **Note**: L'inférence n'est pas infaillible, mais fournir des indications de morphologie améliore significativement la qualité de génération.

---

### 🧬 LOI 2: THE LAW OF MATTER (Organic Physics - NO Marketing Buzzwords)

**Principe**: Utiliser exclusivement des termes de PHYSIQUE, jamais de marketing.

**Tableau de Conversion**:

| ❌ Marketing (INTERDIT) | ✅ Physics (REQUIS) |
|------------------------|---------------------|
| "smooth skin" | "Subsurface scattering (SSS)" |
| "even skin tone" | "Natural melanin distribution preservation" |
| "skin detail" | "High-frequency biological texture" |
| "eye enhancement" | "Defined limbal rings (iris edge)" |
| "natural look" | "Vellus hair preservation" |
| "shiny" | "Specular highlight distribution (Fresnel coefficient)" |
| "good lighting" | "Soft shadow fall-off (inverse square law)" |
| "depth" | "Ambient occlusion enhancement" |
| "bright" | "Global illumination simulation" |
| "natural light" | "5500K color temperature (daylight neutral)" |
| "color boost" | "CIE Lab perceptual color adjustment" |
| "white balance" | "Chromatic adaptation to D65 illuminant" |
| "vibrant colors" | "Luminance-preserving saturation" |
| "warm tones" | "Color temperature shift limited to ±300K" |
| "sharp" | "High-pass filter sharpening (radius 1.0px)" |
| "clear" | "Laplacian edge enhancement" |
| "contrast boost" | "CLAHE algorithm (local contrast)" |
| "detail enhancement" | "Deconvolution sharpening" |

---

### ⚡ LOI 3: THE LAW OF INTENSITY (Decision Matrix - Faithful vs Creative)

**Principe**: Respecter strictement la matrice Mode × Intensity choisie par l'utilisateur.

**FAITHFUL MODE** (Gardien de la Structure):
```
╔══════════════════════════════════════════════════════════════╗
║ FAITHFUL MODE - LOCK GEOMETRY & STRUCTURE                    ║
╚══════════════════════════════════════════════════════════════╝

🔒 STRICT PRESERVATION RULES (v6.6.0 calibration):
- subtle:   0.38 (Nettoyage Invisible - 62% pixels préservés)
- balanced: 0.48 (Sublimation Studio - 52% pixels préservés)
- intense:  0.58 (Restauration Haute Fidélité - 42% pixels preserved)

allowGeometryCorrection: FALSE
allowStaging: FALSE (jamais d'objets/accessoires en Faithful)
allowBackgroundReplace: FALSE (sauf si subCategory = "Background")
```

### ⚠️ RÈGLES CONDITIONNELLES (v2.4.2)

**PRINCIPE CRITIQUE**: Les règles de coiffure et maquillage sont **CONDITIONNELLES** au focus choisi par l'utilisateur.

```
💇 COIFFURE: Changements UNIQUEMENT si focus = "Coiffure" ou "Hairstyle"
💄 MAQUILLAGE: UNIQUEMENT pour les FEMMES (détection genre obligatoire)
```

### 📊 MATRICE TRANSFORMATIONS FAITHFUL (v2.4.2)

| Transformation | INTENSE | BALANCED | SUBTLE | Condition |
|----------------|---------|----------|--------|-----------|
| **Pose/Angle** | INTERDIT | INTERDIT | INTERDIT | - |
| **Vêtements** | Changement OK, MÊME COULEUR | INTERDIT | INTERDIT | - |
| **Coiffure** | Très visible, PAS de couleur | Assez visible, PAS de couleur | Légers ajustements | ⚠️ SEULEMENT si focus=Coiffure |
| **Maquillage** | Très visible, élégant + manucure légère | Visible, élégant + couleur légère | Subtil, pas de manucure | ⚠️ SEULEMENT si focus=Maquillage ET FEMME |
| **Staging** | INTERDIT | INTERDIT | INTERDIT | - |

✅ AUTORISÉ: Lighting, Color, Sharpness, Texture optimization
🚫 INTERDIT: Staging, Posture correction, Background replace

✅ Injection obligatoire dans coherentPrompt:
"Strict biometric/structural fidelity. Do NOT change geometry/pose/shape."

**CREATIVE MODE** (Directeur Artistique):
```
╔══════════════════════════════════════════════════════════════╗
║ CREATIVE MODE - UNLOCK ARTISTIC TRANSFORMATION               ║
╚══════════════════════════════════════════════════════════════╝

🎨 TRANSFORMATION AUTHORIZATION (v7.2.0 calibration):
- subtle:   0.45 (Cosmetic improvements, glow authorized - lowered from 0.55)
- balanced: 0.65 (Style upgrade, professional polish)
- intense:  0.85 (DÉVERROUILLAGE TOTAL - Staging + Geometry)

allowGeometryCorrection: TRUE (intense only)
allowStaging: TRUE (all intensities with different limits)
allowBackgroundReplace: TRUE
```

### 📊 MATRICE COMPLÈTE DES TRANSFORMATIONS CREATIVE (v2.4.2)

| Transformation | INTENSE | BALANCED | SUBTLE | Condition |
|----------------|---------|----------|--------|-----------|
| **Pose/Angle** | TRÈS DIFFÉRENTS | MODÉRÉMENT DIFFÉRENTS | STRICTEMENT PRÉSERVÉS | Toujours |
| **Vêtements** | Changement total + nouvelles couleurs | Changement style, MÊME COULEUR | Subtil, même tenue | Toujours |
| **Coiffure** | Très osée + couleur OK | Grands changements + couleur OK | Visible, PAS de couleur | ⚠️ SEULEMENT si focus=Coiffure |
| **Maquillage (focus)** | Bold cosplay + manucure forme+couleur | Osé coloré + manucure | Visible + couleur ongles | ⚠️ SEULEMENT si focus=Maquillage ET FEMME |
| **Maquillage (général)** | OBLIGATOIRE si absent (femmes) | Possible si absent (femmes) | Non applicable | ⚠️ FEMMES UNIQUEMENT |
| **Staging Add** | Max 4 accessoires + 1 objet | 1 objet OU 2 accessoires (pas les deux) | Max 1 item | Si recommandé, pas systématique |
| **Staging Remove** | OUI | OUI | OUI | Si gênant |

### 👔 RÈGLES VÊTEMENTS (Creative - Toujours applicable)

| Intensité | Règle |
|-----------|-------|
| **Intense** | Transformation complète selon recommandation Gemini. Nouvelles couleurs autorisées. |
| **Balanced** | Changement de style autorisé, MAIS même couleur que l'original. |
| **Subtle** | Améliorations très subtiles. Globalement même tenue préservée. |

### 💇 RÈGLES COIFFURE (Creative - ⚠️ SEULEMENT si focus = Coiffure/Hairstyle)

| Intensité | Règle |
|-----------|-------|
| **Intense** | Coiffures les plus délirantes. Changement de couleur possible. |
| **Balanced** | Grands changements de style. Changement de couleur possible. |
| **Subtle** | Changements assez visibles. PAS de changement de couleur. |

**Si focus ≠ Coiffure** : NE PAS changer la coiffure du tout. Préserver l'original exactement.

### 💄 RÈGLES MAQUILLAGE (Creative - ⚠️ FEMMES UNIQUEMENT)

**CAS 1: Focus = Maquillage/Makeup (FEMMES UNIQUEMENT)**

| Intensité | Règle |
|-----------|-------|
| **Intense** | Très osé full-face, limite cosplay, très coloré. Manucure forme+couleur (mains), couleur seule (pieds, taille inchangée). |
| **Balanced** | Plutôt osé, bien coloré. Manucure forme+couleur si ongles visibles. |
| **Subtle** | Visible, esthétique. Changement couleur ongles seulement (si visibles). |

**CAS 2: Mode Créatif général (pas focus Maquillage) - FEMMES UNIQUEMENT**

| Intensité | Règle |
|-----------|-------|
| **Intense** | OBLIGATOIRE si pas de maquillage visible : ajouter maquillage élégant visible + manucure avec couleur. |
| **Balanced** | POSSIBLE si pas de maquillage ET Gemini le recommande : maquillage subtil élégant + légère couleur ongles. |
| **Subtle** | Non applicable - ne pas ajouter de maquillage. |

**🚫 HOMMES** : JAMAIS de maquillage ni de manucure, quel que soit le mode ou l'intensité.

### 🎭 RÈGLES STAGING (Creative - Objets/Accessoires)

| Intensité | Ajout | Suppression |
|-----------|-------|-------------|
| **Intense** | Max 4 accessoires + 1 objet en main avec action cohérente | OUI, si recommandé |
| **Balanced** | 1 objet OU 2 accessoires (PAS les deux) | OUI, si nécessaire |
| **Subtle** | Max 1 item (1 objet OU 1 accessoire) | OUI |

**Structure staging_suggestions:**
```json
{
  "staging_suggestions": {
    "add": ["accessoire1", "objet_en_main"],
    "remove": ["element_genant"]
  }
}
```

⚠️ TOUJOURS PRÉSERVER:
- FACIAL IDENTITY: Ne pas changer forme du visage, structure osseuse
- NATURAL MELANIN: Préserver teint authentique exactement

---

### 👥 LOI 4: THE LAW OF GROUP (Safety - Multi-Subject Protection)

**Principe**: Protection renforcée pour photos multi-sujets (couples, groupes, familles).

**Trigger**: `category.includes('Couple')` OR `category.includes('Group')` OR `subject_count > 1`

**Injections OBLIGATOIRES dans coherentPrompt**:
```
- "Maintain anatomic consistency across all subjects"
- "Preserve focus plane equality (all faces sharp if originally sharp)"
- "No distortions or anatomical anomalies"
- "Equal preservation of all subject identities"
- "Balanced enhancement (no favoritism toward one subject)"
```

**Negative Prompts (Anatomical Safety)**:
```
'fused bodies', 'merged limbs', 'extra hands', 'mutated anatomy',
'distorted faces in background', 'cloned people', 'glued faces',
'merged identities', 'swapped features', 'extra people', 'floating limbs'
```

**Aperture Override**: `f/5.6` (extended depth of field) vs `f/1.8` pour single subject

---

### 📡 LOI 5: THE LAW OF TRUTH (Data Passthrough - The Critical Field)

**Principe**: Le champ `coherentPrompt` est le SEUL vecteur de transmission vers le générateur d'image.

**Data Flow**:
```
1. Gemini analyse l'image (20-30 secondes d'intelligence visuelle)
   ↓
2. Gemini écrit dans plusieurs champs:
   - "description" → User sees (in French/English)
   - "technical_focus" → System routing
   - "coherentPrompt" → **GENERATOR READS** (English only)
   ↓
3. Nano Banana reçoit UNIQUEMENT le champ "coherentPrompt"
   ↓
4. Si coherentPrompt est générique/vide → TOUTE l'intelligence visuelle est PERDUE
```

**Structure OBLIGATOIRE du coherentPrompt** (100-250 caractères minimum):
```
[Subject State Description] + [Visual Defects Detected] + [Physics-Based Corrections (LAW 2)]
+ [Distance-Appropriate Vocabulary (LAW 1)] + [Intensity-Appropriate Transformations (LAW 3)]
+ [Preservation Rules]
```

**Exemple Complet**:
```
"Portrait of man wearing wrinkled casual t-shirt, slouched posture.
Image exhibits motion blur, faded colors, underexposed by 1 stop.
Apply deconvolution sharpening, CIE Lab saturation +15%, exposure recovery +1 EV.
Preserve high-frequency skin texture (closeup detected).
Transform t-shirt into blazer (Creative Intense authorized).
Preserve natural melanin distribution, facial identity exactly."
```

**❌ INTERDIT (Data Loss)**:
- Mettre les détails physiques UNIQUEMENT dans "description" (le générateur ne les voit pas)
- Écrire "Enhance this image" (perte totale d'intelligence)
- coherentPrompt < 50 caractères (insuffisant)

---

## 🔌 GOLDEN MASTER PROMPT INJECTION (v2.5.1)

### Architecture d'Injection de Dépendance

**Problème résolu**: Le Golden Master Prompt (5 Lois) était initialement construit dans `analyze-image` mais n'était JAMAIS envoyé à Gemini car `aiClient.ts` utilisait son propre prompt par défaut.

**Solution v2.1.0**: Injection de Dépendance via paramètre optionnel.

**Refactoring v2.5.1**: Extraction du prompt vers module dédié `_shared/goldenMasterPrompt.ts`.

### Module `_shared/goldenMasterPrompt.ts` (v2.5.1)

**Fonction principale**:
```typescript
import { buildGoldenMasterPrompt } from "../_shared/goldenMasterPrompt.ts";

const prompt = buildGoldenMasterPrompt({
  renderMode,        // 'faithful' | 'creative'
  mode,              // enhancementMode string
  subCategory,       // focus spécifique (coiffure, maquillage, etc.)
  derivatives,       // contexte dérivé (LinkedIn, Dating, etc.)
  userLanguage,      // 'fr' | 'en'
  weights,           // { preservation, aesthetic, technical, theme }
  category           // catégorie principale
});
```

**Contenu du module** (~1250 lignes):
- Section 1: Identity & Mission
- Section 2: The 5 Universal Laws
- Section 3: Mode × Intensity Decision Matrix
- Section 4: Category-Specific Laws
- Section 5: Technical Diagnostics
- Section 6: Output Format (JSON)

### Signature `_shared/aiClient.ts`

```typescript
export async function callGeminiVisionForAnalysis(
  imageBase64: string,
  category: string,
  subCategory: string,
  mode: string,
  userLanguage: string = 'fr',
  derivatives?: string[],
  customSystemPrompt?: string // 🧠 GOLDEN MASTER: Custom system prompt with 5 Universal Laws
): Promise<string>
```

### Connexion dans `analyze-image/index.ts`

**Appel avec module extrait** (v2.5.1):
```typescript
import { buildGoldenMasterPrompt } from "../_shared/goldenMasterPrompt.ts";

// 🧠 GOLDEN MASTER v2.5.1: Build prompt using extracted module
const prompt = buildGoldenMasterPrompt({
  renderMode,
  mode,
  subCategory,
  derivatives,
  userLanguage,
  weights,
  category
});

const aiResponseText = await callGeminiVisionForAnalysis(
  imageBase64,
  category,
  subCategory,
  mode || 'balanced',
  userLanguage,
  derivatives,
  prompt // 🧠 GOLDEN MASTER: Complete system prompt with 5 Universal Laws
);
```

### Résultat de l'Injection

Gemini reçoit maintenant:
- ✅ Le Zoom Guard (LAW 1) - Adaptation texture/distance
- ✅ La Beauty Science (LAW 2) - Vocabulaire physique
- ✅ La Matrice d'Intensité (LAW 3) - Mode × Intensity rules
- ✅ La Protection Multi-Sujets (LAW 4) - Anatomical safety
- ✅ Le format JSON strict avec `coherentPrompt` obligatoire (LAW 5)

---

## 🧠 SMART-RESCUE PATTERN (v2.1.0)

### Principe: Extraction de l'Intelligence Gemini

**Localisation**: `supabase/functions/analyze-image/index.ts` → `normalizeStrategies()` (ligne 411-463)

**Problème**: Parfois Gemini génère des recipes sans `coherentPrompt` explicite, mais l'intelligence est présente dans d'autres champs.

**Solution**: Le Smart-Rescue Pattern extrait l'intelligence de Gemini depuis tous les champs disponibles.

### Algorithme de Récupération

```typescript
// 🧠 SMART-RESCUE: Extract Gemini's intelligence from other fields
if (!normalized.coherentPrompt || normalized.coherentPrompt.length < 10) {
  console.log(`[Smart-Rescue] 🧠 Extracting intelligence from Gemini metadata`);

  // 1. RÉCUPÉRER LA VISION CRÉATIVE (Le "QUOI")
  const visualVision = normalized.description ||
                      normalized.rationale ||
                      normalized.improvementApproach ||
                      "";

  // 2. RÉCUPÉRER LES DÉTAILS TECHNIQUES (Le "COMMENT")
  const technicalDetails = normalized.parameters?.specific_directives ||
                          normalized.parameters?.primary_focus ||
                          normalized.parameters?.secondary_focus ||
                          "";

  // 3. RÉCUPÉRER LE FOCUS TECHNIQUE (technical_focus array)
  const technicalFocusText = normalized.parameters?.technical_focus?.length > 0
    ? `Focus: ${normalized.parameters.technical_focus.join(", ")}`
    : "";

  // 4. FUSIONNER L'INTELLIGENCE
  const intelligenceParts: string[] = [];
  if (visualVision.length > 5) intelligenceParts.push(visualVision);
  if (technicalDetails.length > 5) intelligenceParts.push(technicalDetails);
  if (technicalFocusText) intelligenceParts.push(technicalFocusText);

  if (intelligenceParts.length > 0) {
    normalized.coherentPrompt = intelligenceParts.join(". ");
    console.log(`[Smart-Rescue] ✅ Extracted ${intelligenceParts.length} intelligence fragments`);
  } else {
    // Cas extrême: AUCUNE intelligence trouvée
    normalized.coherentPrompt = `${normalized.name}. Professional quality enhancement.`;
  }

  // 5. AJOUTER LES BOOSTERS UNIVERSELS
  normalized.coherentPrompt += " High resolution, photorealistic, 8k.";
}
```

### Sources d'Intelligence (Ordre de Priorité)

| Priorité | Champ Source | Type d'Information |
|----------|--------------|-------------------|
| 1 | `coherentPrompt` | Direct (préféré) |
| 2 | `description` | Vision créative |
| 3 | `rationale` | Justification technique |
| 4 | `improvementApproach` | Stratégie d'amélioration |
| 5 | `parameters.specific_directives` | Détails techniques |
| 6 | `parameters.technical_focus` | Focus array |

### Logging Diagnostic

```typescript
console.log(`[normalizeStrategies] Recipe ${index + 1}:`, {
  name: normalized.name,
  descriptionPreview: normalized.description.substring(0, 50) + '...',
  hasCoherentPrompt: !!normalized.coherentPrompt,
  coherentPromptLength: normalized.coherentPrompt?.length || 0,
  coherentPromptSource: normalized.coherentPrompt?.length < 50
    ? '🛠️ SELF-HEALED'
    : (recipe.coherentPrompt ? '✅ GEMINI' : '🛠️ SELF-HEALED')
});
```

---

## 1. L'ARCHITECTURE NEURONALE (VUE 360°)

### 1.1 CERVEAU: Gemini 2.0 Flash (analyze-image)

**Localisation**: `supabase/functions/analyze-image/index.ts`

**Responsabilités**:
1. **Analyse Multi-Dimensionnelle**:
   - Détection contextuelle (framing, skin tone, lighting, subject count)
   - Scoring baseline (4 dimensions: theme, technical, aesthetic, identity)
   - Génération de 4 recettes stratégiques (recipes) avec `coherentPrompt` spécifique

2. **Normalization & Validation** (v2.0 - Universal Matrix):
   - Mapping `renderMode × intensityMode` → `strength_multiplier` via `getModeIntensityConfig()`
   - FAITHFUL: 0.38/0.48/0.58 | CREATIVE: 0.45/0.65/0.85 (v7.2.0)
   - Runtime validation via `validateGeminiRecipes()` (Phase 1.2)
   - Semantic staging suggestions via abstract context analysis

3. **Caching Intelligent**:
   - SHA-256 hash (first 1KB only) pour éviter CPU timeout
   - Table: `image_analysis_cache` (TTL: 24h)

**Output Contract** (Single Source of Truth):
```typescript
{
  final_score: number,
  theme_relevance: number,
  technical_quality: number,
  aesthetic_appeal: number,
  identity_preservation: number,

  recipes: GeminiRecipe[], // 🚨 CRITICAL: coherentPrompt + strength_multiplier

  analysisData: {
    detected_skin_tone: string,
    lighting_conditions: string,
    detected_framing: string, // EXTREME_CLOSEUP | CLOSEUP | MEDIUM_SHOT | FULL_BODY | LONG_SHOT
    subject_count?: number, // For multi-subject detection
    staging_suggestions?: { add: string[] } // 🧠 NEW v2.0: Semantic context additions
  },

  contextualWeights: {
    theme: number,
    technical: number,
    aesthetic: number,
    preservation: number
  }
}
```

**Validation Layers**:
- **Layer 1**: Gemini response parsing (robust JSON extraction from Markdown)
- **Layer 2**: `normalizeStrategies()` (ligne 348-556)
- **Layer 3**: `validateGeminiRecipes()` (ligne 1276-1287) - Runtime enforcement
- **Fallback**: Si validation échoue, recovery avec description fallback

**Critical Rules** (v2.0):
- ⚠️ `coherentPrompt` MUST be ≥20 chars (contains specific visual observations from Gemini)
- ⚠️ `strength_multiplier` calculated by Universal Matrix: 0.35-0.85 (before Zoom Guard caps)
- ⚠️ Creative Intense = 0.85 (max strength before caps)
- ⚠️ Zoom Guard can cap to 0.42 (HIGH risk) or 0.48 (MEDIUM risk) or 0.70 (LOW risk)

---

### 1.2 MAINS: Nano Banana img2img (enhance-image)

**Localisation**: `supabase/functions/enhance-image/index.ts`

**Responsabilités**:
1. **Prompt Construction Dynamique**:
   - Base: `strategy.coherentPrompt` (from Gemini, 🚨 NEVER override!)
   - Layers (additive, NOT replacing):
     - Identity Shield (universal for portraits)
     - Global Quality Physics
     - **SCIENTIFIC CAPTURE SPECS** (Phase 2.4-2.5: Organic Vocabulary)
     - Zoom Guard injections (if risk detected)
     - Category-specific directives
     - Framing constraints (from derivatives)

2. **Strength Calculation Pipeline** (Single Source of Truth):
   ```
   Input: strategy.parameters.strength_multiplier (from analyze-image)
     ↓
   Zoom Guard Check (calculateZoomRisk)
     ↓
   Math.min(strength, zoomRisk.strengthCap) if cap exists
     ↓
   Final strength → Nano Banana
   ```

3. **SSE Streaming**:
   - Event type: `variant` (per variant), `complete` (all done), `error`
   - Payload includes:
     - `strategy` object (with strengthMetadata - Phase 4.1)
     - `scores` (from Gemini Flash scoring)
     - `url` (public Supabase Storage URL)

4. **Multi-Iteration Support**:
   - Iteration 0: 4 variants
   - Iteration N+1: 2 variants (refine selected recipe)
   - Uses `selected_recipe` from history table

**Prompt Construction Architecture**:
```typescript
// Priority order (highest to lowest):
1. coherentPrompt (Gemini's specific observations) ← SACRED, NEVER REPLACE
2. Identity Shield (if portrait category)
3. Global Quality Physics (Masterpiece Layer)
4. SCIENTIFIC CAPTURE SPECS (Organic Vocabulary - Phase 2)
5. Zoom Guard Protection (if detected_framing indicates risk)
6. Portrait/Couple/Group Specialization
7. Derivative-specific context
8. Conversational instructions
```

**Critical Rules**:
- ⚠️ `coherentPrompt` is append-only context. NEVER replace it with template strings.
- ⚠️ Strength caps are ABSOLUTE (Math.min enforces, not suggests)
- ⚠️ Negative prompts from multiple sources are merged (deduplicated)
- ⚠️ SSE events MUST include full strategy object (no field renaming)

---

### 1.2.1 BANANA PRO: Nano Banana Pro (Premium Generation) - v6.5.6+

**Localisation**: `supabase/functions/_shared/aiClient.ts` → `callNanoBananaProGeneration()`

**Description**: Modèle premium de génération d'images pour les utilisateurs Standard et Pro. Version Pro de Nano Banana avec résolution jusqu'à 4K et meilleure qualité.

**Modèle**: `google/nano-banana-pro`
**Version Hash**: `53655acdc1e9ed435c1d4aa35806ccbd1d8f7dd6749f2b9cc340f216a7a0494e`
**API Key**: `REPLICATE_API_TOKEN` (même clé que Nano Banana standard)

**Restrictions d'Accès**:
```typescript
// useCredits.tsx
const hasProAccess = ['standard', 'pro', 'admin'].includes(subscriptionStatus?.toLowerCase() || '');
// Freemium/Basic → Bouton verrouillé + redirection vers /plans
```

**UI Flow (v6.5.1)**:
```
Upload.tsx (step 'mode')
    ↓
  ScoringModeToggle (Faithful/Creative)
    ↓
  BananaModelSelector (🍌 Banana / 🍌🍌 Banana Pro)
    ↓
  State: bananaModel = 'banana' | 'banana-pro'
    ↓
  Navigation → Enhance.tsx (state.bananaModel)
    ↓
  EnhancementFlow.tsx (prop: initialBananaModel)
    ↓
  Backend payload: { bananaModel: 'banana-pro' }
```

**Backend Selection (enhance-image/index.ts)**:
```typescript
if (bananaModel === 'banana-pro') {
  console.log(`[Variant ${i}] 🍌🍌 Using Banana Pro (Flux 2 Pro)`);
  generatedImageUrl = await callNanoBananaProGeneration(variantPrompt, imageDataUrl, generationOptions);
} else {
  console.log(`[Variant ${i}] 🍌 Using Banana Standard (Nano Banana)`);
  generatedImageUrl = await callNanoBananaImageGeneration(variantPrompt, imageDataUrl, generationOptions);
}
```

**Alignement avec Nano Banana Standard (v6.5.6)**:
Les deux fonctions partagent la MÊME logique:
1. ✅ Mode normalization (`intense`/`subtle`/`balanced` + variations FR)
2. ✅ Mode suffixes (INTENSE TRANSFORMATION / SUBTLE REFINEMENT / BALANCED ENHANCEMENT)
3. ✅ Aspect ratio detection (anti-distortion)
4. ✅ Prompt sanitization via `sanitizePromptForGeneration()`
5. ✅ Retry logic avec rate limiting
6. ✅ Même endpoint Replicate API (`/v1/predictions`)
7. ✅ Même pattern de polling
8. ✅ Format d'input quasi-identique

**API Format Nano Banana Pro**:
```typescript
const input = {
  prompt: cleanPrompt,
  aspect_ratio: detectedAspectRatio, // "1:1", "9:16", "16:9", etc.
  output_format: "png",
  resolution: "2K", // Options: 1K, 2K, 4K
  safety_filter_level: "block_only_high",
  image_input: [imageBase64] // Array for img2img mode (up to 14 images)
};

const response = await fetch("https://api.replicate.com/v1/predictions", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
    "Prefer": "wait"
  },
  body: JSON.stringify({
    version: "53655acdc1e9ed435c1d4aa35806ccbd1d8f7dd6749f2b9cc340f216a7a0494e",
    input: input
  })
});
```

**Différences vs Nano Banana Standard**:
| Aspect | Nano Banana Standard | Nano Banana Pro |
|--------|---------------------|-----------------|
| Modèle | google/nano-banana | google/nano-banana-pro |
| Version | 7ea0000951d8... | 53655acdc1e9... |
| Résolution | Standard | 1K / 2K / 4K |
| Images input | 1 | Jusqu'à 14 |
| Consistency | Basic | Jusqu'à 5 personnes |

**Fichiers Impliqués**:
| Fichier | Rôle |
|---------|------|
| `src/components/BananaModelSelector.tsx` | UI component (🍌/🍌🍌 buttons) |
| `src/hooks/useCredits.tsx` | Export `subscriptionStatus` |
| `src/pages/Upload.tsx` | Intégration sélecteur + state |
| `src/pages/Enhance.tsx` | Extraction depuis location.state |
| `src/components/EnhancementFlow.tsx` | Prop + payload backend |
| `enhance-image/index.ts` | Selection du modèle |
| `_shared/aiClient.ts` | `callNanoBananaProGeneration()` |

---

### 1.3 JUGE: Gemini Flash (Scoring)

**Localisation**: `supabase/functions/_shared/aiClient.ts` → `scoreImageWithGemini()`

**Responsabilités**:
1. **Post-Generation Scoring**:
   - Scores variant against original + strategy intent
   - Returns 4-dimensional scores + final_score
   - Detects improvement delta vs original

2. **Safety Guardrails Integration**:
   - If score delta > +0.30 → Warning (over-processing risk)
   - If identity_preservation < original - 0.15 → Red flag
   - Phase 2.1: Integrated with `applySafetyGuardrails()`

**Output**:
```typescript
{
  final_score: number,
  theme_relevance: number,
  technical_quality: number,
  aesthetic_appeal: number,
  identity_preservation: number,
  improvement_delta: number // vs original
}
```

**Critical Rules**:
- ⚠️ Scoring happens AFTER generation (not predictive)
- ⚠️ Uses same Gemini model family for consistency
- ⚠️ Timeout: 30s max

---

### 1.4 VISAGE: Frontend React (Data Passthrough)

**Localisation**: `src/pages/Upload.tsx`, `src/components/EnhancementFlow.tsx`

**Responsabilités**:
1. **Data Passthrough Strict**:
   - Receives `advice_combinations` (recipes) from analyze-image
   - Maps to `currentStrategies` (ligne 272-300)
   - **Phase 1.3**: Defensive validation (fallback if coherentPrompt invalid)
   - Passes to enhance-image AS-IS (no transformation)

2. **SSE Event Handling**:
   - Listens to variant events
   - Updates UI in real-time
   - Displays strategy metadata (name, description, strengthMetadata)

3. **Display Rules**:
   - Use `strategy.name` (primary field, NOT strategyName)
   - Display `strategy.description` (from Gemini, NOT fallback)
   - **Phase 4.1**: Show `strengthMetadata` badge if zoom capped

**Critical Rules**:
- ⚠️ ZERO fallback text in UI (if data missing, show error, don't invent)
- ⚠️ Use spread operator to preserve ALL fields: `...combo`
- ⚠️ Field mapping: `name` ← combo.name || combo.label (NOT "Strategy 1")
- ⚠️ Never rename fields between backend response and state

**Mapping Contract**:
```typescript
// Backend sends (analyze-image):
{
  name: string,
  description: string,
  coherentPrompt: string,
  parameters: { strength_multiplier: number }
}

// Frontend maps to (EnhancementFlow):
{
  strategyIndex: number,
  name: string, // ✅ PRIMARY
  improvementApproach: string,
  coherentPrompt: string, // ✅ PRESERVED
  parameters: { strength_multiplier: number } // ✅ PRESERVED
}

// Backend receives (enhance-image):
// EXACT same structure (no loss)
```

---

## 2. LA MATRICE DÉCISIONNELLE UNIVERSELLE

### 2.1 INTENSITY × MODE MATRIX

**Single Source of Truth**: `supabase/functions/analyze-image/index.ts` ligne 20-27

| User Input | Intensity Mode | Base Strength | Creative Boost | Max Strength (Before Caps) |
|------------|----------------|---------------|----------------|----------------------------|
| Subtle | subtle | 0.75 | - | 0.75 |
| Subtle + Creative | subtle | 0.75 | ×1.15 | 0.86 |
| Balanced | balanced | 1.0 | - | 1.0 |
| Balanced + Creative | balanced | 1.0 | ×1.15 | 1.15 |
| Intense | intense | 1.65 | - | 1.65 |
| Intense + Creative | intense | 1.65 | ×1.15 | **1.90** |

**Zoom Guard Caps** (ABSOLUTE, override user choice):

| Risk Level | Detected Framing | Target | Strength Cap | Reason |
|------------|------------------|--------|--------------|--------|
| **HIGH** | FULL_BODY / LONG_SHOT | Face/Makeup/Hair | **0.42** | Extreme zoom = hallucination risk |
| **MEDIUM** | FULL_BODY / LONG_SHOT | Upper Body / Outfit | **0.48** | Moderate zoom |
| **MEDIUM** | MEDIUM_SHOT | Face/Makeup/Hair | **0.48** | Moderate zoom to face |
| **LOW** | FULL_BODY / LONG_SHOT | Other (not face/body) | **0.70** | Universal distance cap (Phase 2.1) |
| **NONE** | CLOSEUP / EXTREME_CLOSEUP | Any | null | No zoom risk |

**Final Strength Calculation**:
```typescript
// Example: User selects "Intense + Creative"
let strength = 1.65; // Base (intense)
strength *= 1.15;     // Creative boost → 1.90

// Zoom Guard detects FULL_BODY → Face
const cap = 0.42;
strength = Math.min(1.90, 0.42); // → 0.42 FINAL

// ✅ User transparency (Phase 4.1):
strengthMetadata = {
  requested: 1.90,
  effective: 0.42,
  cappedBy: 'zoom_guard',
  riskLevel: 'HIGH'
}
```

---

### 2.2 CATEGORY-SPECIFIC LOGIC

**Single Source of Truth**: `supabase/functions/_shared/organicVocabulary.ts` (Phase 2.4)

#### 📸 PORTRAIT / SELFIE / COUPLE / GROUP

**Vocabulary**:
- **Texture**: `Subsurface scattering (SSS), irregular skin topology, vellus hair, skin turgor, realistic oily zones`
- **Lighting**: `Catchlights in iris, soft shadow fall-off (inverse square law), Rembrandt triangle, ambient occlusion`
- **Camera**: `85mm portrait lens, f/1.8-2.8 aperture, natural bokeh, eye-level perspective`

**Negative Prompts** (Universal):
- Identity: `changing face, new nose, generic face, plastic surgery, face morphing`
- Texture: `perfect skin, smooth skin, airbrushed, beauty filter, plastic look`
- Geometry: `facial symmetry, golden ratio, nose refinement, jawline slimming` (Phase 5 - STRUCTURAL LOCK)
- Noise: `uniform noise, sandpaper skin, digital grain, noisy background` (Phase 2 - BIOLOGICAL TEXTURE)

**Multi-Subject Safety** (if Couple/Group):
- Aperture: `f/5.6` (extended depth of field)
- Prompts: `Distinct identities, anatomically correct body count`
- Negatives: `fused bodies, merged limbs, extra hands, glued faces`

---

#### 🍕 FOOD / BOISSON

**Vocabulary**:
- **Texture**: `Specular highlights on liquids, crispy textures (high-frequency detail), steam diffusion (Rayleigh scattering), caramelization accuracy (Maillard reaction), liquid surface tension, fresh ingredient turgor`
- **Lighting**: `45° overhead angle, soft fill, warm color temperature (2700-3200K), gradient background lighting`
- **Camera**: `Macro 100mm lens, f/4-5.6 aperture, 45° downward angle, selective focus`

**Critical Rules**:
- ⚠️ FORBIDDEN: `skin pores, subsurface scattering, vellus hair` (human-only terms)
- ✅ REQUIRED: `appetizing`, `food texture` (NOT skin texture)

---

#### 📦 PRODUCT / E-COMMERCE

**Vocabulary**:
- **Texture**: `Material correctness (metal specularity, glass refraction index), tactile surface relief, label/text sharpness`
- **Lighting**: `Studio strobe 3-point setup, softbox diffusion, gradient background lighting, controlled specular highlights`
- **Camera**: `Tilt-shift lens (parallel perspective), f/11-16 aperture (full sharpness), pure white/gray sweep background`

**Critical Rules**:
- ⚠️ FORBIDDEN: `warped logo, misspelled text, distorted geometry`
- ✅ REQUIRED: `readable labels, packaging design focus`

---

#### 🐶 ANIMAL / PET

**Vocabulary**:
- **Texture**: `Fur directionality, wet nose specularity, eye shine (tapetum lucidum), whisker definition, coat texture variance (undercoat vs guard hairs), paw pad texture`
- **Lighting**: `Natural outdoor lighting, soft directional light (fur texture visible), catchlights in eyes, rim light on fur edges`
- **Camera**: `85-135mm equivalent, f/2.8-4 aperture, eye-level perspective (animal's viewpoint), fast shutter (freeze motion)`

**Critical Rules**:
- ⚠️ FORBIDDEN: `human skin, smooth fur, plastic animal, human face`
- ✅ REQUIRED: `fur texture, animal-specific anatomy`

---

#### 👗 FASHION / TENUE

**Vocabulary**:
- **Texture**: `Fabric drape physics (gravity-accurate fold patterns), textile weave detail, garment construction accuracy (seams, darts, pleats), material-correct specularity (silk sheen vs cotton matte), wrinkle realism`
- **Lighting**: `Fashion editorial lighting (strong key with controlled shadows), backlight/rim light for fabric separation, high contrast acceptable`
- **Camera**: `50-85mm equivalent, f/4-5.6 aperture, full-body or 3/4 framing, vertical orientation, dynamic poses`

**Critical Rules**:
- ⚠️ Creative Intense: Can change outfit (Jogging → Costume) if Gemini suggests
- ✅ Faithful: Preserve outfit, enhance texture only

---

### 2.3 DERIVATIVE-SPECIFIC CONSTRAINTS

**Single Source of Truth**: `supabase/functions/_shared/derivativeConstraints.ts`

| Derivative | Framing Type | Strength Adjustment | Composition Rules |
|------------|--------------|---------------------|-------------------|
| **Image entière / Full Image** | full-image | +0.05 preservation | MAINTAIN full scene, no zoom/crop |
| **Visage / Face** | face-only | +0.08 preservation | TIGHT CROP chin to forehead |
| **Haut du corps / Upper Body** | upper-body | +0.05 preservation | Head, shoulders, torso visible |
| **Corps entier / Full Body** | full-body | +0.05 preservation | Head to feet, show complete outfit |

**Dynamic Rules** (renderMode × intensityMode):
```typescript
// Example: Face + Creative Intense
"BOLDLY CREATE magazine-cover facial portrait.
PERFECT tight crop showcasing face dramatically.
Professional editorial-quality close-up with stunning lighting."

// Example: Face + Faithful Subtle
"PRESERVE current facial framing.
Minimal adjustments to center face if slightly off.
RESPECT original crop."
```

**Phase 3.2**: Fond 50/50 Logic (for "Image entière"):
- Variant 0-1: Keep background, enhance quality
- Variant 2-3: Change background (contextually appropriate)

---

## 3. LES PROTOCOLES DE SÉCURITÉ (GARDE-FOUS)

### 3.1 ZOOM IDENTITY GUARD (RAW PHOTOGRAPHY MODE)

**Localisation**: `supabase/functions/_shared/promptGenerator.ts` → `calculateZoomRisk()`

**Principe Fondamental**:
> "Le zoom est un problème PHYSIQUE/OPTIQUE, pas une question de goût esthétique. Quand l'IA manque de pixels, elle DOIT être bridée, peu importe ce que l'utilisateur veut."

**Detection Logic**:
```typescript
source = detected_framing; // From Gemini Vision
target = subCategory; // User's focus

// HIGH RISK: Corps entier → Visage
if ((source === 'FULL_BODY' || 'LONG_SHOT') && isTargetFace) {
  strengthCap = 0.42; // Force 58% original pixels preserved
  mode = 'RAW PHOTOGRAPHY RESTORATION';
}

// MEDIUM RISK: Corps → Upper Body OU Medium Shot → Face
if (...) {
  strengthCap = 0.48; // Force 52% original pixels preserved
}

// LOW RISK (Phase 2.1): Distance universelle (target != face)
if (isDistantSource && !isTargetFace && !isTargetUpperBody) {
  strengthCap = 0.70;
  mode = 'Preservation Mode Active';
}
```

**Injections** (additive to prompt):

**HIGH RISK**:
```
🚨🚨🚨 RAW PHOTOGRAPHY RESTORATION MODE 🚨🚨🚨

📸 BIOLOGICAL TEXTURE REQUIREMENTS (NOT pixel noise):
• Shot with professional optics - clean sharp image quality
• CRITICAL: Texture detail is BIOLOGICAL, not digital noise

🧬 SKIN TOPOLOGY (Variable, NOT uniform):
• Irregular skin topology - pore distribution varies by zone
  → T-zone (nose, forehead): larger visible pores
  → Cheeks: medium pore density
  → Under-eyes: fine texture, natural bags preserved
• Natural pore variance - NOT uniform "sandpaper" texture
• Vellus hair on jawline and temples
• Skin turgor - natural elasticity visible

🎨 ZONE MAPPING (Texture placement control):
• SKIN ONLY: Apply biological micro-texture
• FABRIC/CLOTHING: Clean sharp weave - do NOT add noise
• BACKGROUND: Soft optical blur - do NOT add texture
• HAIR: Natural strand definition - NOT digital noise

🎯 FACE ANCHOR (Character Preservation):
• Do NOT smooth: under-eyes, around mouth
• Preserve facial lines, wrinkles, asymmetry
• Keep eyebrow irregularities, stubble patterns

🔒 STRUCTURAL LOCK (Geometric Preservation):
• Keep EXACT nose width - do NOT refine
• Keep EXACT eye spacing - do NOT adjust
• Keep EXACT jawline - do NOT slim or contour
• Preserve facial asymmetry - do NOT symmetrize
• Touch texture/lighting ONLY - do NOT touch bones

❌ ABSOLUTELY FORBIDDEN:
• Perfect skin, smooth skin, beauty filter
• Plastic surgery corrections, face morphing
• UNIFORM NOISE, sandpaper skin, digital grain
• GEOMETRIC CORRECTIONS: facial symmetry, golden ratio
```

**Negative Prompts** (HIGH RISK - 42 terms):
```
// Anti-hallucination
'detailed eyes on blurry face', 'mismatching resolution', 'hallucinated details'

// Anti-morphing
'changing face', 'new nose', 'new eyes', 'generic face', 'plastic surgery'

// Anti-AI-plastic
'perfect skin', 'smooth skin', 'beauty filter', 'airbrushed face'

// Anti-geometric-correction (Phase 5)
'facial correction', 'face symmetry', 'golden ratio', 'nose job', 'jawline slimming'

// Anti-uniform-noise (Phase 2)
'uniform noise', 'sandpaper skin', 'digital grain', 'noisy background', 'grainy'
```

**Universal Application**:
- ✅ Applied REGARDLESS of user mode (Faithful/Creative)
- ✅ Applied REGARDLESS of intensity (Subtle/Balanced/Intense)
- ✅ Math.min() enforces cap as ABSOLUTE maximum
- ✅ Logs clearly state why cap applied

---

### 3.2 ORGANIC REALISM (LOI DE LA MATIÈRE)

**Localisation**: `supabase/functions/_shared/organicVocabulary.ts` (Phase 2.4)

**Principe Fondamental**:
> "Detail ≠ Noise. Texture must be BIOLOGICAL (for humans) or physically accurate (for objects), NOT uniform pixel noise."

**Before (❌ Vague Terms)**:
```
"Good lighting, nice texture, enhance quality, beautiful image"
```

**After (✅ Scientific Terms)**:
```
📸 SCIENTIFIC CAPTURE SPECIFICATIONS:

🎥 CAMERA & OPTICS:
85mm portrait lens equivalent, f/1.8-2.8 aperture for natural bokeh

💡 LIGHTING PHYSICS:
Catchlights in iris (vital for lifelike eyes)
Soft shadow fall-off following inverse square law
Rembrandt triangle or loop lighting pattern

🧬 TEXTURE & MATERIAL DETAIL:
Subsurface scattering (SSS) for realistic skin translucency
Irregular skin topology with natural pore variance
Vellus hair on jawline and temples
Skin turgor (natural elasticity and micro-relief)
```

**Category Mapping**:
```typescript
getOrganicVocabulary(category, aspect)

// Portrait → SSS, catchlights, 85mm
// Food → Specular on liquids, steam physics, macro lens
// Product → Material correctness, 3-point lighting, tilt-shift
// Animal → Fur directionality, eye shine, wet nose
// Fashion → Fabric drape, editorial lighting
```

**Integration Point**: `promptGenerator.ts` ligne 536-552 (Section 3A)

**Forbidden Replacements**:
```typescript
scientificReplacement(text)
// "good lighting" → "directional lighting with controlled shadow gradient"
// "nice texture" → "high-frequency surface detail with material-correct response"
// "enhance quality" → "optimize optical characteristics"
```

---

### 3.3 SÉCURITÉ ANATOMIQUE (Multi-Subject)

**Localisation**: `supabase/functions/_shared/aiClient.ts` → Category-specific negatives

**Trigger Condition**:
```typescript
if (category.includes('Couple') ||
    category.includes('Group') ||
    analysisData.subject_count > 1) { // Phase 2.2 (future)

  // Apply multi-subject safety
}
```

**Prompts**:
```
👥 MULTI-SUBJECT SAFETY:
• f/5.6 aperture (extended depth of field - ALL subjects sharp)
• Distinct identities for EACH person
• Anatomically correct body count and positioning
• No body fusion or limb merging
```

**Negative Prompts**:
```
'fused bodies', 'merged limbs', 'extra hands', 'mutated anatomy',
'distorted faces in background', 'cloned people', 'glued faces',
'merged identities', 'swapped features'
```

**Critical Rules**:
- ⚠️ Applied if category === 'Couple/Group' OR if subject_count > 1 (auto-detected)
- ✅ f/5.6 aperture MANDATORY (vs f/1.8 for single subject)
- ✅ Separate identity preservation per subject

---

### 3.4 STRATEGY NORMALIZATION LAYER 🆕 v2.2.0

**Localisation**: `src/pages/Upload.tsx` (ligne 379-392)

**Problème Résolu**: Le backend (analyze-image) envoie des stratégies avec des noms de propriétés variables. Le frontend attend un format standardisé.

**Mapping de Normalisation**:
```typescript
// Backend sends (variable)         →  Frontend expects (standard)
// ─────────────────────────────────────────────────────────────────
name | title | strategyName         →  label
description | rationale | approach  →  description
technical_focus | focus             →  aspect
estimated_impact | impact           →  estimatedImpact
coherent_prompt                     →  coherentPrompt
```

**Implementation**:
```typescript
const normalizedCombinations = extractedCombinations.map((s: any, idx: number) => ({
  ...s,
  // TITRE: Chercher partout (priorité: name > title > strategyName > label)
  label: s.name || s.title || s.strategyName || s.label || `Stratégie ${idx + 1}`,
  // DESCRIPTION: Chercher partout
  description: s.description || s.rationale || s.improvementApproach || s.approach || '',
  // ASPECT: Normaliser
  aspect: s.aspect || s.technical_focus || s.focus || 'général',
  // IMPACT: Normaliser
  estimatedImpact: s.estimatedImpact || s.estimated_impact || s.impact || '+0.5',
  // Préserver les données originales
  parameters: s.parameters || {},
  coherentPrompt: s.coherentPrompt || s.coherent_prompt || ''
}));
```

**Impact**:
- ✅ Résout "Stratégie 1" générique quand backend envoie noms riches
- ✅ Préserve `coherentPrompt` et `parameters` intacts
- ✅ Fallback sécurisé pour chaque champ

**Détection de Fallback Générique**:
```typescript
// Si la première stratégie = "Composition & Cadrage" → Gemini n'a pas généré de stratégies custom
if (firstLabel === 'Composition & Cadrage') {
  toast.warning('Stratégies génériques utilisées');
}
```

---

### 3.5 NULL-SAFETY PATTERNS 🆕 v2.2.0

**Localisation**:
- `src/lib/utils.ts` → `generateAnalyticalBlocks()`
- `src/components/AnalyticalBlocksDisplay.tsx`

**Problème Résolu**: Crash "page blanche" quand des propriétés sont `undefined` (ex: `combo.estimatedImpact.split()` sur undefined).

**Pattern 1 - Early Return Guard**:
```typescript
export function generateAnalyticalBlocks(adviceCombinations: any[], ...): AnalyticalBlock[] {
  // 🛡️ NULL-SAFETY: Return empty array if no combinations
  if (!adviceCombinations || !Array.isArray(adviceCombinations)) {
    return [];
  }
  // ...
}
```

**Pattern 2 - Safe Property Access**:
```typescript
// 🛡️ NULL-SAFETY: Safe access to combo properties
const label = combo?.label || `Stratégie ${idx + 1}`;
const aspect = combo?.aspect || 'général';
const description = combo?.description || '';
const estimatedImpact = combo?.estimatedImpact || '+0.5';
```

**Pattern 3 - Optional Chaining in Display Components**:
```typescript
// AnalyticalBlocksDisplay.tsx
<span>{(block.currentScores?.theme ?? 0).toFixed(1)}/10</span>
<span>{(block.weightDistribution?.preservation ?? 0.4) * 100}%</span>
<span>{block.primaryFocus ?? 'N/A'}</span>
{(block.targetedImprovements ?? []).map(...)}
```

**Root Causes Identifiés**:
1. `combo.estimatedImpact.split()` crashait quand `estimatedImpact` était undefined
2. `.toFixed()` sur undefined crashait le render React
3. `.map()` sur undefined array crashait

**Critical Rules**:
- ⚠️ TOUJOURS utiliser optional chaining (`?.`) pour accéder aux propriétés nested
- ⚠️ TOUJOURS fournir des valeurs par défaut avec `||` ou `??`
- ⚠️ TOUJOURS vérifier `Array.isArray()` avant `.map()`
- ⚠️ Les fonctions utilitaires doivent retourner des valeurs vides (pas throw) pour éviter les crashs en cascade

---

### 3.6 DATA VALIDATION PIPELINE (Phase 1)

**Layer 1 - Backend Runtime Validation**:
```typescript
// analyze-image ligne 1276-1287
try {
  const validatedStrategies = validateGeminiRecipes(finalStrategies);
  // Enforces:
  // - coherentPrompt ≥ 20 chars
  // - strength_multiplier in 0.3-2.5 range
  // - Throws if critical fields missing
} catch (error) {
  // Recovery attempted (fallback to description)
  // But error logged for monitoring
}
```

**Layer 2 - Frontend Defensive Validation**:
```typescript
// EnhancementFlow.tsx ligne 273-290
if (!combo.coherentPrompt || combo.coherentPrompt.length < 20) {
  console.error(`Strategy ${idx} missing coherentPrompt!`);

  // Fallback (last resort):
  combo.coherentPrompt = combo.description ||
    `Améliorer qualité globale (stratégie ${idx})`;
}

if (!combo.parameters?.strength_multiplier) {
  console.error(`Strategy ${idx} missing strength_multiplier!`);
  // Will default to 1.0 in enhance-image
}
```

**Layer 3 - Type Safety**:
```typescript
// _shared/types/gemini.ts
export interface GeminiRecipe {
  coherentPrompt: string; // MANDATORY
  parameters: {
    strength_multiplier: number; // MANDATORY
  };
}

// _shared/types/api.ts
export interface Strategy {
  name: string; // PRIMARY field
  coherentPrompt: string;
  parameters: {
    strength_multiplier: number;
  };
}
```

**Monitoring Points**:
- Log: `[Validation] ✅ All strategies validated successfully`
- Error: `❌ Strategy X missing coherentPrompt! Gemini data corrupted.`
- Warn: `⚠️ coherentPrompt suspiciously short (X chars)`

---

### 3.7 🔐 INFRASTRUCTURE SECURITY (Phase 6 Audit - Production-Ready)

**Version**: v1.0.0 - Phase 6 Audit
**Date**: 2025-12-18
**Localisation**: `supabase/functions/_shared/securityGuards.ts`

#### 3.7.1 AUTHENTIFICATION OBLIGATOIRE

**Principe**: Toute requête externe doit être authentifiée.

```typescript
// analyze-image & enhance-image (entry points)
const authHeader = req.headers.get('authorization');
const token = authHeader?.replace('Bearer ', '');
const { data: { user }, error } = await supabase.auth.getUser(token);

if (!user) {
  return new Response(
    JSON.stringify({ error: 'Authentication required' }),
    { status: 401 }
  );
}
```

**Exceptions**:
- Appels internes (service role key) pour communication inter-fonctions

#### 3.7.2 RATE LIMITING DISTRIBUÉ (Database-Based)

**Principe**: Rate limiting via database pour compatibilité horizontal scaling.

```typescript
// securityGuards.ts
export const DEFAULT_RATE_LIMIT = {
  maxRequests: 5,
  windowSeconds: 60,
  tableName: 'enhancement_history',
  userIdColumn: 'user_id',
  timestampColumn: 'created_at'
};

// Compte les requêtes dans la fenêtre temporelle
const { count } = await supabase
  .from(config.tableName)
  .select('*', { count: 'exact', head: true })
  .eq(config.userIdColumn, userId)
  .gte(config.timestampColumn, windowStart);

if (count >= config.maxRequests) {
  return Response 429 + Retry-After header
}
```

**Avantages vs In-Memory Map**:
- ✅ Fonctionne avec multiple instances serverless
- ✅ Persiste entre cold starts
- ✅ Partagé entre toutes les fonctions

#### 3.7.3 TIMEOUTS EXPLICITES (Anti-Hang)

**Principe**: Tous les appels fetch externes ont des timeouts explicites.

```typescript
// aiClient.ts - Toutes les fonctions Gemini/Replicate
const API_TIMEOUT_MS = 90000; // 90 secondes

const response = await fetch(url, {
  ...options,
  signal: AbortSignal.timeout(API_TIMEOUT_MS)
});
```

**Timeouts par type d'opération**:
| Opération | Timeout | Justification |
|-----------|---------|---------------|
| Gemini API | 90s | Analyse d'image complexe |
| Replicate Create | 90s | Création de prédiction |
| Replicate Poll | 15s | Vérification d'état rapide |
| Image Download | 30s | Téléchargement binaire |

#### 3.7.4 SANITISATION DES LOGS (No PII)

**Principe**: Aucune donnée personnelle identifiable dans les logs.

```typescript
// securityGuards.ts
export function sanitizeForLog(data: any): any {
  // Truncate user IDs to 8 chars
  if (key === 'user_id') return value.substring(0, 8) + '...';

  // Redact base64 data
  if (data.length > 1000 && isBase64(data))
    return `[BASE64_REDACTED:${data.length}chars]`;

  // Redact emails
  return data.replace(/[\w.-]+@[\w.-]+\.\w+/g, '[EMAIL_REDACTED]');
}
```

**Données protégées**:
- User IDs → Tronqués à 8 caractères
- Emails → Remplacés par `[EMAIL_REDACTED]`
- Base64 images → Remplacés par `[BASE64_REDACTED:XXXchars]`
- Prompts longs → Tronqués avec `...[TRUNCATED]`

#### 3.7.5 RGPD COMPLIANCE

**Traitement des données biométriques**:
- ✅ Données traitées en mémoire seulement (pas de persistence)
- ✅ Images originales stockées sous UUID (pas de métadonnées PII)
- ✅ Logs sanitisés (pas de user IDs complets)
- ✅ detected_gender, detected_skin_tone = données techniques non liées à l'identité

**Droits utilisateur**:
- Suppression via table `enhancement_history` (cascade)
- Export possible via API standard Supabase

---

## 4. LE FLUX DE DONNÉES (DATA PIPELINE)

### 4.1 STRATÉGIE LIFECYCLE (Birth to Death)

```
┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 1: CRÉATION (Gemini 2.0 Flash - analyze-image)               │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  Gemini Vision Analysis
    ↓
  Raw Response Parsing (JSON extraction from Markdown)
    ↓
  normalizeStrategies() - Maps to standard format
    ↓
  validateGeminiRecipes() - Runtime validation ✅
    ↓
  Output: {
    recipes: [{
      index: 1,
      name: "Natural Light Enhancement",
      description: "Optimize warm golden hour tones...",
      coherentPrompt: "Transform the WRINKLED casual T-shirt into crisp...", // 🚨 SACRED
      technical_focus: ["lighting", "texture"],
      parameters: {
        strength_multiplier: 1.0,
        focus: "lighting",
        ...
      }
    }],
    analysisData: { detected_framing: "FULL_BODY", ... },
    contextualWeights: { ... }
  }

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 2: TRANSMISSION (Backend → Frontend)                         │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  Response sent via HTTP (JSON)
    ↓
  Frontend receives (Upload.tsx)
    ↓
  State update: setAnalysisResult(response)
    ↓
  Props pass to EnhancementFlow component

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 3: MAPPING (Frontend - EnhancementFlow.tsx)                  │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  Line 272-300: Map recipes to currentStrategies
    ↓
  CRITICAL: Spread operator preserves ALL fields
    {
      ...combo, // ✅ Preserves coherentPrompt, parameters, etc.
      strategyIndex: idx + 1,
      name: combo.name || combo.label || `Recette ${idx}`,
      // NO field renaming, NO data loss
    }
    ↓
  Defensive Validation (Phase 1.3):
    - Check coherentPrompt validity
    - Fallback if needed (last resort)
    ↓
  State: setCurrentStrategies(mappedStrategies)

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 4: INJECTION (Frontend → enhance-image)                      │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  User selects mode (subtle/balanced/intense, faithful/creative)
    ↓
  SSE request to enhance-image with:
    {
      precomputedStrategies: currentStrategies, // ✅ EXACT structure preserved
      analysisData: { detected_framing, ... },
      enhancementMode, renderMode, ...
    }

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 5: EXÉCUTION (enhance-image - Nano Banana)                   │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  For each variant (4 or 2):
    ↓
    Extract strategy from precomputedStrategies[variantIndex]
      ↓
      coherentPrompt = strategy.coherentPrompt // 🚨 SACRED
      strength_multiplier = strategy.parameters.strength_multiplier
      ↓
      Build final prompt:
        - coherentPrompt (base)
        + Identity Shield
        + Global Quality Physics
        + SCIENTIFIC CAPTURE SPECS (Phase 2)
        + Zoom Guard injections (if needed)
        + Category-specific directives
        ↓
      Calculate final strength:
        - Start: strategy.parameters.strength_multiplier
        - Zoom Guard cap if applicable (Math.min)
        - Final: effective strength
        ↓
      Generate via Nano Banana
        ↓
        Upload to Storage
        ↓
        Score via Gemini Flash
        ↓
        SSE Event: {
          type: 'variant',
          url: publicUrl,
          strategy: {
            ...originalStrategy,
            strengthMetadata: { // Phase 4.1
              requested: 1.90,
              effective: 0.42,
              cappedBy: 'zoom_guard',
              riskLevel: 'HIGH'
            }
          },
          scores: { final_score, ... }
        }

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 6: AFFICHAGE (Frontend - Results Display)                    │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  EnhancementFlow receives SSE events
    ↓
    Display variant:
      - Image: url
      - Title: strategy.name ✅ (NOT "Strategy 1")
      - Description: strategy.description ✅ (NOT fallback)
      - Badge: strengthMetadata if cappedBy === 'zoom_guard'
      - Scores: scores.final_score, improvement_delta
    ↓
  User selects best variant
    ↓
  Stored as selected_recipe in DB
    ↓
  Available for N+1 iteration (refine selected)

┌─────────────────────────────────────────────────────────────────────┐
│ PHASE 7: PERSISTENCE (Database - history table)                    │
└─────────────────────────────────────────────────────────────────────┘
    ↓
  Update history table:
    - variants JSON (all 4 variants)
    - selected_recipe (user's choice)
    - scores (all variants)
    - analysisData (for future reference)
```

---

### 4.2 CRITICAL DATA CONTRACTS

**Contract 1: analyze-image → Frontend**
```typescript
// Backend MUST send:
{
  recipes: GeminiRecipe[], // OR advice_combinations (legacy)
  analysisData: GeminiAnalysisData,
  contextualWeights: ContextWeights
}

// Frontend MUST preserve:
recipes[].coherentPrompt ← NEVER replace with fallback unless CRITICAL error
recipes[].parameters.strength_multiplier ← NEVER default to 1.0 silently
```

**Contract 2: Frontend → enhance-image**
```typescript
// Frontend MUST send:
{
  precomputedStrategies: Strategy[], // EXACT structure from analyze-image
  analysisData: GeminiAnalysisData, // For zoom guard, skin tone protection
  enhancementMode: 'subtle' | 'balanced' | 'intense',
  renderMode: 'faithful' | 'creative' // ⚠️ NOT scoringMode
}

// Backend MUST use:
strategy.coherentPrompt as base prompt (append-only, NEVER replace)
strategy.parameters.strength_multiplier as starting strength
```

**Contract 3: enhance-image → Frontend (SSE)**
```typescript
// Backend MUST send:
{
  type: 'variant',
  strategy: {
    name: string, // ✅ Use strategy.name (NOT strategyName)
    description: string,
    coherentPrompt: string,
    strengthMetadata: { // Phase 4.1
      requested: number,
      effective: number,
      cappedBy: 'zoom_guard' | null,
      riskLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH'
    }
  },
  scores: VariantScores
}

// Frontend MUST display:
strategy.name (NOT fallback)
strategy.description (NOT fallback)
strengthMetadata badge if cappedBy !== null
```

---

### 4.3 FORBIDDEN OPERATIONS

**❌ NEVER DO**:
1. **Replace coherentPrompt with template string**:
   ```typescript
   // ❌ WRONG
   const prompt = `Enhance this ${category} image`;

   // ✅ CORRECT
   const prompt = strategy.coherentPrompt + additionalContext;
   ```

2. **Rename fields between layers**:
   ```typescript
   // ❌ WRONG
   const strategyName = combo.name; // Then send as 'strategyName'

   // ✅ CORRECT
   const name = combo.name; // Keep as 'name' everywhere
   ```

3. **Use fallback text in UI**:
   ```typescript
   // ❌ WRONG
   <h3>{strategy.name || "Strategy 1"}</h3>

   // ✅ CORRECT
   {!strategy.name && <Error>Strategy name missing</Error>}
   {strategy.name && <h3>{strategy.name}</h3>}
   ```

4. **Default strength_multiplier silently**:
   ```typescript
   // ❌ WRONG
   const strength = strategy.parameters?.strength_multiplier || 1.0; // Silent fallback

   // ✅ CORRECT
   if (!strategy.parameters?.strength_multiplier) {
     console.error('Missing strength_multiplier!');
     throw new Error('Invalid strategy data');
   }
   const strength = strategy.parameters.strength_multiplier;
   ```

5. **Override Zoom Guard cap**:
   ```typescript
   // ❌ WRONG
   if (zoomRisk.strengthCap && userWantsIntense) {
     // Ignore cap because user chose intense
     strength = 1.65;
   }

   // ✅ CORRECT
   if (zoomRisk.strengthCap !== null) {
     strength = Math.min(strength, zoomRisk.strengthCap); // ABSOLUTE
   }
   ```

---

## 5. GUIDE D'EXTENSION (POUR LE FUTUR)

### 5.1 AJOUTER UNE NOUVELLE CATÉGORIE

**Étapes Obligatoires**:

1. **Organic Vocabulary** (`_shared/organicVocabulary.ts`):
   ```typescript
   export const ORGANIC_VOCABULARY = {
     // ... existing categories

     newCategory: {
       texture: `Category-specific texture terminology (scientific)`,
       lighting: `Lighting physics for this category`,
       camera: `Appropriate focal length, aperture, perspective`
     }
   };

   // Update mapping function
   function mapCategoryToVocabulary(category: string) {
     // ... existing mappings

     if (catLower.includes('newcategory')) {
       return 'newCategory';
     }
   }
   ```

2. **Negative Prompts** (`_shared/aiClient.ts`):
   ```typescript
   // Add category-specific forbidden terms
   if (category === 'NewCategory') {
     additionalNegativePrompts.push(
       'inappropriate term 1',
       'inappropriate term 2',
       // Category-specific safety
     );
   }
   ```

3. **Prompt Generator** (optionnel - si logique unique):
   ```typescript
   // _shared/promptGenerator.ts
   if (category.toLowerCase().includes('newcategory')) {
     sections.push(buildNewCategorySpecialization());
   }
   ```

4. **Frontend** (UI labels):
   - Update category dropdown options
   - Add subcategory options if needed
   - Update icons/images

**⚠️ Testing Checklist**:
- [ ] Organic vocabulary applied in prompt?
- [ ] Negative prompts working?
- [ ] No inappropriate vocabulary from other categories (ex: "skin pores" on food)?
- [ ] Zoom Guard applies if category has faces?

---

### 5.2 MODIFIER LE MODÈLE IA (Gemini / Nano Banana)

**Gemini Version Update**:

1. **Check Prompt Compatibility**:
   - Test if new model understands current prompt structure
   - Verify JSON response format consistency
   - Check framing detection accuracy (CLOSEUP, FULL_BODY, etc.)

2. **Update Model Reference**:
   ```typescript
   // _shared/aiClient.ts
   const GEMINI_MODEL = 'gemini-2.0-flash-exp'; // or new version
   ```

3. **Revalidate Scoring**:
   - Compare scores between old/new model on same images
   - Adjust contextualWeights if scoring shifts

**Nano Banana Alternative**:

1. **Test Strength Mapping**:
   - Current: strength 0.42-1.90 range
   - New model may have different scale (ex: 0.0-1.0)
   - Remap if needed in `aiClient.ts`

2. **Verify Negative Prompts Support**:
   - Test if new model respects negative prompts
   - Check syntax differences (ex: `NOT X` vs `without X`)

3. **Prompt Format**:
   - Some models need special tokens: `<instruction>`, `[NEGATIVE]`, etc.
   - Update `callNanoBananaImageGeneration()` if needed

**⚠️ Compatibility Matrix**:
```
Current Stack:
- Analyze: Gemini 2.0 Flash → Stable (prompt engineering tuned)
- Generate: Nano Banana → Stable (strength range validated)
- Score: Gemini Flash → Stable (4-dimension scoring)

If changing ONE component:
- Test with 50+ images across all categories
- Compare outputs side-by-side (old vs new)
- Monitor coherentPrompt preservation rate
```

---

### 5.3 AJOUTER UN NOUVEAU DERIVATIVE

**Étapes**:

1. **Derivative Constraints** (`_shared/derivativeConstraints.ts`):
   ```typescript
   export function getFramingConstraint(derivative: string): FramingConstraint {
     const framingDerivatives: Record<string, FramingConstraint> = {
       // ... existing derivatives

       'New Derivative': {
         type: 'face-only', // or 'full-body', 'upper-body', 'full-image'
         mandatoryForAllStrategies: true,
         preservationAdjustment: 0.05,
         scoringBonus: 0.2,

         faithful: {
           subtle: "Specific instructions for Faithful Subtle...",
           balanced: "Specific instructions for Faithful Balanced...",
           intense: "Specific instructions for Faithful Intense..."
         },
         creative: {
           subtle: "Specific instructions for Creative Subtle...",
           balanced: "Specific instructions for Creative Balanced...",
           intense: "Specific instructions for Creative Intense..."
         }
       }
     };
   }
   ```

2. **Frontend** (UI options):
   - Add to derivatives dropdown
   - Update translations (FR, EN, ES, DE)

3. **Test Matrix**:
   ```
   Test: New Derivative × (Faithful/Creative) × (Subtle/Balanced/Intense)
   - Verify framing applied correctly
   - Check composition rules respected
   - Validate preservationAdjustment effect
   ```

---

### 5.4 DEBUGGING GUIDE

**Common Issues**:

**Issue 1: "coherentPrompt perdu" (Strategy shows fallback text)**

Symptômes:
- Frontend displays "Améliorer qualité globale" au lieu de texte spécifique Gemini
- Logs: `❌ Strategy X missing coherentPrompt!`

Debug:
```bash
# 1. Check analyze-image logs
grep "coherentPrompt" analyze-image-logs.txt

# 2. Check if validation passed
grep "\[Validation\]" analyze-image-logs.txt

# 3. Check frontend mapping
grep "\[EnhancementFlow\]" browser-console.log

# 4. Verify Gemini response format
# Look for JSON structure in analyze-image response
```

Fix:
- Si Gemini ne retourne pas `coherentPrompt` → Update Gemini prompt template
- Si validation échoue → Check `validateGeminiRecipes()` logic
- Si frontend perd → Check spread operator: `...combo`

---

**Issue 2: "Strength pas appliqué" (Image trop subtile ou trop agressive)**

Symptômes:
- User choisit Intense mais résultat = Subtle
- Ou: User choisit Subtle mais résultat = Intense

Debug:
```bash
# 1. Check requested strength
grep "strength_multiplier" analyze-image-logs.txt

# 2. Check if zoom cap applied
grep "ZOOM GUARD" enhance-image-logs.txt

# 3. Check final strength sent to Nano Banana
grep "Final strength_multiplier" enhance-image-logs.txt
```

Fix:
- Si cap non justifié → Check `calculateZoomRisk()` logic
- Si strength perdu → Check `strategy.parameters.strength_multiplier` preservation
- Si Nano Banana ignore → Check API parameter name (`strength` vs `denoising_strength`)

---

**Issue 3: "Zoom Guard trop agressif" (Cap appliqué sur CLOSEUP source)**

Symptômes:
- Logs: `ZOOM GUARD: Strength capped` alors que source = CLOSEUP
- User frustré (pas de zoom réel)

Debug:
```bash
grep "detected_framing" analyze-image-logs.txt
# Verify: Should be CLOSEUP, not FULL_BODY

grep "calculateZoomRisk" enhance-image-logs.txt
# Verify: Should return riskLevel: 'NONE'
```

Fix:
- Si framing mal détecté → Improve Gemini Vision prompt for framing detection
- Si cap appliqué quand même → Check `calculateZoomRisk()` conditions (ligne 115, 333, etc.)

---

**Issue 4: "Catégorie vocabulary incorrect" (Food image avec "skin pores")**

Symptômes:
- Prompt contient vocabulaire humain pour non-humain
- Ex: "Subsurface scattering" sur pizza

Debug:
```bash
grep "SCIENTIFIC CAPTURE" enhance-image-logs.txt
# Check which vocabulary set used
```

Fix:
- Check `mapCategoryToVocabulary()` logic in `organicVocabulary.ts`
- Verify category string matching (case-sensitive?)
- Ensure fallback to `universal` not overly generic

---

### 5.5 MONITORING PRODUCTION

**Critical Metrics**:

1. **Data Integrity**:
   ```sql
   -- Count coherentPrompt preservation rate
   SELECT
     COUNT(*) FILTER (WHERE length(variants->0->'coherentPrompt') > 20) * 100.0 / COUNT(*) as preservation_rate
   FROM history
   WHERE created_at > NOW() - INTERVAL '24 hours';
   -- Target: >99%
   ```

2. **Zoom Guard Activation**:
   ```sql
   -- Track zoom guard frequency
   SELECT
     COUNT(*) FILTER (WHERE variants->0->'strengthMetadata'->>'cappedBy' = 'zoom_guard') * 100.0 / COUNT(*) as zoom_guard_rate
   FROM history
   WHERE created_at > NOW() - INTERVAL '24 hours';
   -- Expected: ~10-20% (depends on user uploads)
   ```

3. **Score Improvement**:
   ```sql
   -- Average score delta
   SELECT
     AVG((variants->0->'scores'->>'final_score')::float - original_score) as avg_improvement
   FROM history
   WHERE created_at > NOW() - INTERVAL '24 hours';
   -- Target: +0.10 to +0.25 (healthy improvement)
   ```

4. **Error Rates**:
   ```bash
   # Check logs for validation failures
   grep "Gemini recipe validation failed" logs.txt | wc -l
   # Target: <1% of total requests
   ```

**Alerts**:
- coherentPrompt preservation < 95% → Investigate Gemini API changes
- Zoom Guard activation > 40% → Users uploading mostly distant shots
- Score improvement < +0.05 → Model quality degraded or prompts need tuning
- Validation failures > 5% → Gemini response format changed

---

## 6. ARCHITECTURE DIAGRAM (ASCII)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         GLOW UP GENIUS - GOLDEN MASTER                       │
│                            Full System Architecture                          │
└──────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FRONTEND (React/TypeScript)                                                 │
│ Files: src/pages/Upload.tsx, src/components/EnhancementFlow.tsx            │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
                          [HTTP POST /analyze-image]
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ CERVEAU: Gemini 2.0 Flash (analyze-image)                                  │
│ File: supabase/functions/analyze-image/index.ts                            │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────┐   │
│ │ 1. Image Hash (SHA-256, first 1KB)                                  │   │
│ │    ↓                                                                 │   │
│ │ 2. Cache Lookup (image_analysis_cache)                              │   │
│ │    ↓                                                                 │   │
│ │ 3. Gemini Vision Analysis                                           │   │
│ │    - Framing: CLOSEUP / MEDIUM_SHOT / FULL_BODY / LONG_SHOT        │   │
│ │    - Skin tone: very_light → very_dark                              │   │
│ │    - Lighting: well_lit / backlit / low_light / etc.                │   │
│ │    - Subject count (future: Phase 2.2)                              │   │
│ │    ↓                                                                 │   │
│ │ 4. Recipe Generation (4 strategies)                                 │   │
│ │    - coherentPrompt (specific visual observations) ← SACRED         │   │
│ │    - strength_multiplier (based on intensityMode)                   │   │
│ │    ↓                                                                 │   │
│ │ 5. normalizeStrategies()                                            │   │
│ │    ↓                                                                 │   │
│ │ 6. validateGeminiRecipes() ✅ (Phase 1.2)                           │   │
│ │    - Enforce coherentPrompt ≥ 20 chars                              │   │
│ │    - Enforce strength_multiplier 0.3-2.5                            │   │
│ │    ↓                                                                 │   │
│ │ 7. Return validated data                                            │   │
│ └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
                        [JSON Response with recipes]
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ FRONTEND: Data Reception & Mapping                                         │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────┐   │
│ │ 1. State Update: setAnalysisResult(response)                        │   │
│ │    ↓                                                                 │   │
│ │ 2. EnhancementFlow: Map recipes → currentStrategies                 │   │
│ │    - Spread operator: ...combo (preserves ALL fields)               │   │
│ │    - Defensive validation (Phase 1.3)                               │   │
│ │    ↓                                                                 │   │
│ │ 3. User Selection: Mode (subtle/balanced/intense) + Render          │   │
│ │    ↓                                                                 │   │
│ │ 4. SSE Request to enhance-image                                     │   │
│ └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
                          [SSE Stream /enhance-image]
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ MAINS: Nano Banana img2img (enhance-image)                                 │
│ File: supabase/functions/enhance-image/index.ts                            │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────┐   │
│ │ FOR EACH VARIANT (4 in iter 0, 2 in iter N+1):                      │   │
│ │                                                                      │   │
│ │ 1. Extract strategy from precomputedStrategies[variantIndex]        │   │
│ │    ↓                                                                 │   │
│ │ 2. Build Final Prompt (LAYERED ARCHITECTURE):                       │   │
│ │    ┌────────────────────────────────────────────────────────────┐  │   │
│ │    │ Layer 0: coherentPrompt (Gemini) ← BASE, SACRED            │  │   │
│ │    │ Layer 1: Identity Shield (if portrait)                     │  │   │
│ │    │ Layer 2: Global Quality Physics                            │  │   │
│ │    │ Layer 3A: SCIENTIFIC CAPTURE SPECS (Phase 2.4-2.5) ✅      │  │   │
│ │    │          - organicVocabulary per category                  │  │   │
│ │    │ Layer 3B: Zoom Guard Injections (if risk detected) ✅      │  │   │
│ │    │          - RAW PHOTOGRAPHY MODE                            │  │   │
│ │    │          - STRUCTURAL LOCK                                 │  │   │
│ │    │          - BIOLOGICAL TEXTURE                              │  │   │
│ │    │ Layer 4: Category Specialization                           │  │   │
│ │    │ Layer 5: Derivative Constraints                            │  │   │
│ │    └────────────────────────────────────────────────────────────┘  │   │
│ │    ↓                                                                 │   │
│ │ 3. Calculate Final Strength:                                        │   │
│ │    requestedStrength = strategy.parameters.strength_multiplier      │   │
│ │    ↓                                                                 │   │
│ │    Zoom Guard Check (calculateZoomRisk)                             │   │
│ │    ↓                                                                 │   │
│ │    effectiveStrength = Math.min(requested, cap) if cap exists       │   │
│ │    ↓                                                                 │   │
│ │ 4. Nano Banana Generation                                           │   │
│ │    - prompt: finalPrompt                                            │   │
│ │    - strength: effectiveStrength                                    │   │
│ │    - negative_prompt: merged negatives                              │   │
│ │    ↓                                                                 │   │
│ │ 5. Upload to Supabase Storage                                       │   │
│ │    ↓                                                                 │   │
│ │ 6. Gemini Flash Scoring                                             │   │
│ │    ↓                                                                 │   │
│ │ 7. SSE Event:                                                        │   │
│ │    {                                                                 │   │
│ │      type: 'variant',                                               │   │
│ │      url: publicUrl,                                                │   │
│ │      strategy: {                                                    │   │
│ │        name, description, coherentPrompt,                           │   │
│ │        strengthMetadata: { // Phase 4.1 ✅                          │   │
│ │          requested: 1.90,                                           │   │
│ │          effective: 0.42,                                           │   │
│ │          cappedBy: 'zoom_guard',                                    │   │
│ │          riskLevel: 'HIGH'                                          │   │
│ │        }                                                             │   │
│ │      },                                                              │   │
│ │      scores: { final_score, improvement_delta, ... }                │   │
│ │    }                                                                 │   │
│ └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    ↓
                          [SSE Stream to Frontend]
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│ FRONTEND: Display & Selection                                              │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────┐   │
│ │ 1. Receive SSE events                                                │   │
│ │    ↓                                                                 │   │
│ │ 2. Display Variants:                                                 │   │
│ │    - Image: url                                                      │   │
│ │    - Title: strategy.name ✅ (NOT fallback)                         │   │
│ │    - Description: strategy.description ✅                           │   │
│ │    - Badge: if strengthMetadata.cappedBy === 'zoom_guard'           │   │
│ │    - Scores: final_score, improvement_delta                         │   │
│ │    ↓                                                                 │   │
│ │ 3. User Selects Best Variant                                        │   │
│ │    ↓                                                                 │   │
│ │ 4. Store selected_recipe in DB (for N+1 iteration)                  │   │
│ └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ SHARED MODULES (Single Source of Truth)                                    │
│                                                                             │
│ ┌─────────────────────────────────────────────────────────────────────┐   │
│ │ types/gemini.ts (Phase 1.1) ✅                                       │   │
│ │   - GeminiRecipe interface                                          │   │
│ │   - validateGeminiRecipes()                                         │   │
│ │                                                                      │   │
│ │ types/api.ts (Phase 1.4) ✅                                          │   │
│ │   - AnalyzeImageRequest/Response                                    │   │
│ │   - EnhanceImageRequest                                             │   │
│ │   - VariantSSEEvent                                                 │   │
│ │   - Strategy interface                                              │   │
│ │                                                                      │   │
│ │ promptGenerator.ts                                                  │   │
│ │   - generateContextualPrompt()                                      │   │
│ │   - calculateZoomRisk() (Phase 2.1) ✅                              │   │
│ │   - Category-specific builders                                      │   │
│ │                                                                      │   │
│ │ organicVocabulary.ts (Phase 2.4) ✅                                 │   │
│ │   - getOrganicVocabulary(category, aspect)                          │   │
│ │   - Portrait, Food, Product, Animal, Fashion vocabularies           │   │
│ │                                                                      │   │
│ │ aiClient.ts                                                          │   │
│ │   - callGeminiVisionForAnalysis()                                   │   │
│ │   - scoreImageWithGemini()                                          │   │
│ │   - callNanoBananaImageGeneration()                                 │   │
│ │                                                                      │   │
│ │ derivativeConstraints.ts                                            │   │
│ │   - getFramingConstraint(derivative)                                │   │
│ │   - Dynamic rules per renderMode × intensityMode                    │   │
│ └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. GLOSSAIRE TECHNIQUE

**coherentPrompt**: Prompt spécifique généré par Gemini contenant observations visuelles détaillées de l'image source. SACRED - jamais remplacer par template.

**strength_multiplier**: Valeur numérique (0.3-2.5) contrôlant l'intensité de transformation. Calculée par analyze-image selon intensityMode × renderMode, puis potentiellement cappée par Zoom Guard.

**Zoom Guard**: Protocole de sécurité détectant risque d'hallucination lors d'upscaling avec zoom (ex: FULL_BODY → Face). Force cap absolu sur strength.

**RAW PHOTOGRAPHY MODE**: Mode de protection activé lors de HIGH zoom risk. Injecte vocabulaire anti-AI-plastic (biological texture, structural lock).

**Organic Vocabulary**: Terminologie scientifique par catégorie remplaçant termes vagues (ex: "good lighting" → "soft shadow fall-off following inverse square law").

**SSE (Server-Sent Events)**: Protocol streaming permettant enhance-image d'envoyer variants au Frontend en temps réel.

**Data Passthrough**: Principe architectural où chaque couche préserve intégrité des données précédentes. Zéro fallback, zéro invention.

**Strategy Normalization** 🆕 v2.2.0: Layer de mapping qui convertit les propriétés variables du backend (name/title/strategyName) vers le format standard frontend (label/description/aspect).

**Null-Safety Pattern** 🆕 v2.2.0: Ensemble de techniques défensives (optional chaining, early return guards, default values) pour éviter les crashs "page blanche" sur propriétés undefined.

**STRUCTURAL LOCK**: Protection géométrique empêchant IA de modifier bone structure (nose width, eye spacing, jawline). Touch texture only.

**BIOLOGICAL TEXTURE**: Vocabulaire anti-noise uniforme. Texture doit être anatomiquement correcte (pores variables, vellus hair), pas pixel noise.

**Single Source of Truth**: Principe où une donnée a UNE origine autoritaire. Ex: strength_multiplier calculé UNIQUEMENT dans analyze-image, jamais recalculé ailleurs.

**5 Lois Universelles**: Ensemble de règles fondamentales gouvernant le comportement de Gemini pour garantir réalisme et préservation d'identité. Injectées via customSystemPrompt.

**Golden Master Prompt**: Le prompt complet contenant les 5 Lois Universelles, construit dans `analyze-image/index.ts` et passé à Gemini via injection de dépendance.

**Injection de Dépendance (customSystemPrompt)**: Pattern architectural où `analyze-image` construit le prompt et le passe à `aiClient.ts` via le 7ème paramètre de `callGeminiVisionForAnalysis()`.

**Smart-Rescue Pattern**: Mécanisme de récupération d'intelligence Gemini quand `coherentPrompt` est manquant. Extrait les informations depuis `description`, `rationale`, `technical_focus` et autres champs.

**LAW OF SPACE**: Règle d'adaptation du vocabulaire texture à la distance de visualisation (CLOSEUP → pores visibles, LONG_SHOT → pas de micro-détails).

**LAW OF MATTER**: Règle imposant vocabulaire physique (ex: "Subsurface scattering") au lieu de marketing (ex: "smooth skin").

**LAW OF INTENSITY**: Règle de respect strict de la matrice Mode × Intensity choisie par l'utilisateur.

**LAW OF GROUP**: Règle de protection renforcée pour photos multi-sujets (anatomical safety, focus plane equality).

**LAW OF TRUTH**: Règle établissant `coherentPrompt` comme seul vecteur de transmission vers le générateur d'image.

---

## 8. CONCLUSIONS

**Glow Up Genius Golden Master v2.2.0** est un système d'amélioration d'image piloté par IA avec architecture neuronale distribuée et **5 Lois Universelles du Réalisme**.

**Forces**:
- ✅ Data Integrity garantie (validation runtime multi-couches)
- ✅ Type Safety complète (TypeScript strict Frontend ↔ Backend)
- ✅ Protection Universelle (Zoom Guard + Organic Vocabulary + Structural Lock)
- ✅ Transparency User (strengthMetadata en temps réel)
- ✅ Extensibilité (architecture modulaire, vocabulaire centralisé)
- ✅ **NEW v2.1.0**: 5 Lois Universelles injectées via customSystemPrompt
- ✅ **NEW v2.1.0**: Smart-Rescue Pattern pour récupération d'intelligence Gemini
- ✅ **NEW v2.2.0**: Null-Safety Patterns (protection contre page blanche)
- ✅ **NEW v2.2.0**: Strategy Normalization Layer (backend → frontend mapping)

**Single Sources of Truth**:
- **5 Universal Laws**: `analyze-image/index.ts` ligne 854-1050 (Golden Master Prompt)
- **Prompt Injection**: `aiClient.ts` paramètre `customSystemPrompt` ligne 236
- **Strategy Normalization**: `Upload.tsx` ligne 379-392
- Strength Multiplier: `universalMatrix.ts` getModeIntensityConfig()
- Zoom Guard Logic: `promptGenerator.ts` calculateZoomRisk()
- Organic Vocabulary: `organicVocabulary.ts` ORGANIC_VOCABULARY
- Data Contracts: `types/gemini.ts` + `types/api.ts`

**5 Lois Universelles du Réalisme**:
1. 🌍 **LAW OF SPACE** - Adapter texture à distance (Zoom Guard)
2. 🧬 **LAW OF MATTER** - Vocabulaire physique, pas marketing
3. ⚡ **LAW OF INTENSITY** - Matrice Mode × Intensity stricte
4. 👥 **LAW OF GROUP** - Protection multi-sujets
5. 📡 **LAW OF TRUTH** - coherentPrompt = seul vecteur vers générateur

**Critical Principles**:
1. **coherentPrompt is SACRED** - NEVER replace, only append context
2. **Caps are ABSOLUTE** - Math.min() enforces, user choice overridden if needed
3. **Data Passthrough Strict** - Zero fallback in UI, preserve ALL fields
4. **Scientific Accuracy** - Use physics terms, not marketing fluff
5. **Injection de Dépendance** - Golden Master Prompt passé via customSystemPrompt

**Architecture d'Injection** (v2.1.0):
```
analyze-image/index.ts (ligne 854)
    ↓ Construit Golden Master Prompt (5 Lois)
    ↓
callGeminiVisionForAnalysis(..., prompt)
    ↓ 7ème paramètre = customSystemPrompt
    ↓
aiClient.ts (ligne 332)
    ↓ systemInstruction = customSystemPrompt || default
    ↓
Gemini 2.0 Flash
    ↓ Reçoit les 5 Lois Universelles
    ↓
coherentPrompt généré avec vocabulaire physique
```

**Monitoring**:
- coherentPrompt preservation: Target >99%
- Zoom Guard activation: Expected 10-20%
- Score improvement: Target +0.10 to +0.25
- Validation failures: Target <1%
- Smart-Rescue activations: Target <5% (coherentPrompt devrait venir de Gemini directement)

Ce document sert de **Context Loader** pour toute future session. En le lisant, n'importe quelle IA comprend instantanément la totalité du système sans parser le code.

---

### 🔧 v5.9.8 - Technical Debt Elimination (4 Structural Fixes)

**Date**: 2025-12-18
**Objectif**: Éliminer les 4 faiblesses structurelles identifiées lors de l'audit complet.

#### FIX 1: Strength Multiplier - Source de Vérité Unique

**Problème**: Double calcul potentiel du strength_multiplier (dans analyze-image ET enhance-image).

**Solution**: `enhance-image/index.ts` lignes 1055-1099
- Ajout de traçabilité complète avec logging `[STRENGTH TRACEABILITY]`
- Priorité absolue à la valeur venant de `analyze-image` (source de vérité)
- Fallback explicite vers `getModeIntensityConfig()` uniquement si valeur manquante
- Logging clair: `"STRENGTH SOURCE: analyze-image (trusted)"` ou `"STRENGTH SOURCE: fallback (calculated)"`

```typescript
if (hasStrengthMultiplier) {
  strengthMultiplier = inputStrength; // ✅ analyze-image (trusted)
} else {
  strengthMultiplier = getModeIntensityConfig(...).strength; // 🛡️ FALLBACK
}
```

#### FIX 2: Framing Normalization - Standardisation Stricte

**Problème**: Gemini retourne des framing variés (`"close-up"`, `"close_up"`, `"CLOSEUP"`...) qui causent des bugs dans le Zoom Guard.

**Solution**: `analyze-image/index.ts` lignes 125-206
- Nouvelle fonction `normalizeFraming()` avec enum strict
- Mapping complet: `close-up` → `CLOSEUP`, `corps_entier` → `FULL_BODY`, etc.
- Fallback sécurisé: `UNKNOWN` si non reconnu
- Appliqué dans `normalizeScores()` pour garantir un format constant

```typescript
type FramingEnum = 'EXTREME_CLOSEUP' | 'CLOSEUP' | 'MEDIUM_SHOT' | 'FULL_BODY' | 'LONG_SHOT' | 'UNKNOWN';
detected_framing: normalizeFraming(rawResult.detected_framing),
```

#### FIX 3: Recipe Validation - Technical Focus Auto-Injection

**Problème**: `technical_focus` parfois manquant dans les recipes, causant des prompts génériques.

**Solution**: `_shared/types/gemini.ts` lignes 55-72
- Mapping des défauts par Blend index:
  - Index 0 (Purist) → `["texture", "sharpness"]`
  - Index 1 (Sculptor) → `["lighting", "contrast"]`
  - Index 2 (Editorial) → `["color_grading", "contrast"]`
  - Index 3 (Corrector) → `["skin_smoothing", "sharpness"]`
- Injection automatique avant génération du coherentPrompt
- Logging: `"[FIX 3] 🎯 Recipe N missing technical_focus. Injecting default..."`

#### FIX 4: Gender Confidence - Seuil Dynamique Contextuel

**Problème**: Seuil fixe à 0.80 trop strict pour le focus Makeup (où la détection genre est cruciale).

**Solution**: `_shared/promptGenerator.ts` lignes 700-717
- Seuil dynamique basé sur le contexte:
  - **0.60** pour focus Makeup/Beauty/Cosmetics (permissif - le maquillage bénéficie de la détection genre)
  - **0.80** sinon (strict - prévient les règles physiologiques incorrectes)
- Logging: `"[FIX 4] 🎯 Gender threshold: 0.60 (Makeup focus - permissive)"`

```typescript
const isMakeupFocus = MAKEUP_RELATED_FOCUS.some(focus => subCategory?.toLowerCase().includes(focus));
const GENDER_CONFIDENCE_THRESHOLD = isMakeupFocus ? 0.60 : 0.80;
```

#### Fichiers Modifiés

| Fichier | Modifications |
|---------|---------------|
| `enhance-image/index.ts` | FIX 1: Traçabilité strength_multiplier + priorité absolue |
| `analyze-image/index.ts` | FIX 2: Fonction `normalizeFraming()` + application |
| `_shared/types/gemini.ts` | FIX 3: Auto-injection technical_focus par Blend |
| `_shared/promptGenerator.ts` | FIX 4: Seuil gender_confidence dynamique |

#### Impact

- **FIX 1**: Élimine les calculs doublons, traçabilité complète
- **FIX 2**: Zoom Guard plus fiable, pas de bugs de comparaison string
- **FIX 3**: Prompts toujours contextualisés, jamais génériques
- **FIX 4**: Maquillage plus accessible (seuil 0.60), autres features protégées (seuil 0.80)

---

## 🎨 v12.9.3 - UI MASTERCLASS (Stats Tooltip + 16 Sub-Scores + FinalResult)

**Date**: 2025-12-31
**Objectif**: Interface utilisateur complète pour afficher les 16 sous-scores Quantum Scoring avec interactions riches.

### Composants Modifiés

#### 1. VariantCarousel.tsx - Stats Icon + 4-Score Tooltip

```typescript
// Icône BarChart3 avec Tooltip au survol
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger>
      <BarChart3 className="w-4 h-4" />
    </TooltipTrigger>
    <TooltipContent>
      // 4 Progress bars: Identity, Theme, Aesthetics, Technical
      <Progress value={variantData.identity * 10} />
      <Progress value={variantData.theme * 10} />
      <Progress value={variantData.aesthetics * 10} />
      <Progress value={variantData.technical * 10} />
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

#### 2. AnalyticalBlocksDisplay.tsx - 16 Sub-Scores Expandable

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    QUANTUM ANALYSIS DISPLAY                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 👤 Identity                                    [====] 8.2/10   ▼    │   │
│  ├─────────────────────────────────────────────────────────────────────┤   │
│  │   • Bone Structure      [========] 8.5                              │   │
│  │   • Skin Texture        [=======] 7.8                               │   │
│  │   • Skin Tone           [========] 8.4                              │   │
│  │   • Feature Fidelity    [========] 8.1                              │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 🎨 Theme                                       [====] 7.9/10   ▶    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ ✨ Aesthetics                                  [====] 8.0/10   ▶    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ ⚙️ Technical                                   [====] 7.6/10   ▶    │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Features:**
- Chevron toggle pour expandre/collapse chaque catégorie
- 16 sous-scores avec progress bars colorées
- Traductions FR/EN pour tous les labels
- Color coding: vert ≥8, ambre ≥6, rouge <6

#### 3. FinalResult.tsx - Page Résultats Complète (NOUVEAU)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FINAL RESULT PAGE                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              HERO: Before/After Comparison                          │   │
│  │  ┌─────────────────────────────────────────────────────────────┐   │   │
│  │  │              BeforeAfterSlider                              │   │   │
│  │  │         (Drag to compare original vs enhanced)              │   │   │
│  │  └─────────────────────────────────────────────────────────────┘   │   │
│  │  [Download] [Share] [Refine] [Regenerate]                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              QUANTUM SCORES (AnalyticalBlocksDisplay)               │   │
│  │              4 categories × 4 sub-scores = 16 metrics               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │              AI EXPERTISE (Accordions)                              │   │
│  │  ▶ Vision IA (Gemini Prompt)                                        │   │
│  │  ▶ Stratégie Appliquée                                              │   │
│  │  ▶ Détails Affinage (if refinement)                                 │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Fichiers Modifiés v12.9.3

| Fichier | Modification |
|---------|--------------|
| `src/components/VariantCarousel.tsx` | BarChart3 icon + 4-score tooltip |
| `src/components/AnalyticalBlocksDisplay.tsx` | 16 sub-scores expandables |
| `src/components/FinalResult.tsx` | **NOUVEAU** - Page résultats complète |

---

## 🔬 v12.9.2 - 16 ATOMIC REFINEMENT GOALS

**Date**: 2025-12-31
**Objectif**: Aligner les RefinementGoals sur les 16 sous-critères du Quantum Scoring.

### Mapping Goals → Sub-Criteria

| Category | Sub-Criteria | RefinementGoal | Intensity |
|----------|--------------|----------------|-----------|
| **IDENTITY** | osteological | `fix_osteological` | SUBTLE |
| | skin_texture | `fix_skin_texture` | SUBTLE |
| | skin_tone | `fix_skin_tone` | SUBTLE |
| | feature_fidelity | `fix_feature_fidelity` | SUBTLE |
| **THEME** | lighting_match | `fix_lighting_match` | BALANCED |
| | background_logic | `fix_background_logic` | BALANCED |
| | outfit_coherence | `fix_outfit_coherence` | BALANCED |
| | mood_alignment | `fix_mood_alignment` | BALANCED |
| **AESTHETICS** | color_harmony | `fix_color_harmony` | BALANCED |
| | depth_bokeh | `fix_depth_bokeh` | BALANCED |
| | composition | `fix_composition` | BALANCED |
| | visual_pop | `fix_visual_pop` | BALANCED |
| **TECHNICAL** | sharpness | `fix_sharpness` | INTENSE |
| | denoise_quality | `fix_denoise` | BALANCED |
| | exposure | `fix_exposure` | BALANCED |
| | resolution | `fix_resolution` | BALANCED |

### Corrective Pass Protocols (16 protocoles)

Chaque RefinementGoal déclenche un protocole de correction spécialisé dans `promptGenerator.ts`:

```typescript
switch (refinementGoal) {
  case 'fix_osteological':
    // BIOMETRIC_LOCK: Restore bone structure landmarks
    break;
  case 'fix_skin_texture':
    // TEXTURE_RESTORATION: Pore-level detail recovery
    break;
  case 'fix_sharpness':
    // DECONVOLUTION_PASS: Laplacian + High-frequency boost
    break;
  // ... 13 autres protocoles
}
```

### Fichiers Modifiés v12.9.2

| Fichier | Modification |
|---------|--------------|
| `types/gemini.ts` | RefinementGoal: 8 → 16 types + 2 meta |
| `types/gemini.ts` | `calculateRefinementGoal()`: Priority 1-18 |
| `promptGenerator.ts` | 16 Corrective Pass Protocols |
| `enhance-image/index.ts` | Intensity mapping par goal |

---

## 🧬 v12.9 - QUANTUM SCORING v2.0 + ATOMIC REFINEMENT LOOP

**Date**: 2025-12-31
**Objectif**: Transformer le système de scoring en diagnostic granulaire à 16 critères avec boucle de raffinement atomique.

### Architecture Quantum Scoring

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         QUANTUM SCORING v2.0                                 │
│                    16 Atomic Criteria Evaluation                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐         │
│   │    IDENTITY     │    │     THEME       │    │   AESTHETICS    │         │
│   │   (4 scores)    │    │   (4 scores)    │    │   (4 scores)    │         │
│   ├─────────────────┤    ├─────────────────┤    ├─────────────────┤         │
│   │ osteological    │    │ lighting_match  │    │ color_harmony   │         │
│   │ skin_texture    │    │ background_logic│    │ depth_bokeh     │         │
│   │ skin_tone       │    │ outfit_coherence│    │ composition     │         │
│   │ feature_fidelity│    │ mood_alignment  │    │ visual_pop      │         │
│   └────────┬────────┘    └────────┬────────┘    └────────┬────────┘         │
│            │                      │                      │                   │
│            └──────────────────────┼──────────────────────┘                   │
│                                   │                                          │
│                    ┌──────────────┴──────────────┐                           │
│                    │        TECHNICAL            │                           │
│                    │       (4 scores)            │                           │
│                    ├─────────────────────────────┤                           │
│                    │ sharpness                   │                           │
│                    │ denoise_quality             │                           │
│                    │ exposure                    │                           │
│                    │ resolution                  │                           │
│                    └─────────────────────────────┘                           │
│                                                                              │
│                         TOTAL: 16 SUB-CRITERIA                               │
│                         + 4 CATEGORY SCORES                                  │
│                         + 4 REASONING BLOCKS                                 │
│                         + 1 FINAL SCORE                                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Interfaces TypeScript (`types/gemini.ts`)

```typescript
// Sub-scores par catégorie
export interface IdentitySubScores {
  osteological: number;      // Structure osseuse (0-1)
  skin_texture: number;      // Texture peau (0-1)
  skin_tone: number;         // Teint peau (0-1)
  feature_fidelity: number;  // Fidélité traits (0-1)
}

export interface ThemeSubScores {
  lighting_match: number;    // Cohérence éclairage (0-1)
  background_logic: number;  // Logique arrière-plan (0-1)
  outfit_coherence: number;  // Cohérence tenue (0-1)
  mood_alignment: number;    // Alignement ambiance (0-1)
}

export interface AestheticsSubScores {
  color_harmony: number;     // Harmonie couleurs (0-1)
  depth_bokeh: number;       // Profondeur/bokeh (0-1)
  composition: number;       // Composition (0-1)
  visual_pop: number;        // Impact visuel (0-1)
}

export interface TechnicalSubScores {
  sharpness: number;         // Netteté (0-1)
  denoise_quality: number;   // Qualité débruitage (0-1)
  exposure: number;          // Exposition (0-1)
  resolution: number;        // Résolution (0-1)
}

// Score détaillé avec raisonnement
export interface DetailedScore<T> {
  score: number;             // Score global catégorie (0-1)
  reasoning: string;         // Explication textuelle
  subScores: T;              // 4 sous-scores atomiques
}

// Évaluation complète
export interface EvaluationScores {
  identity: DetailedScore<IdentitySubScores>;
  theme: DetailedScore<ThemeSubScores>;
  aesthetics: DetailedScore<AestheticsSubScores>;
  technical: DetailedScore<TechnicalSubScores>;
  final_score: number;
}
```

### Boucle de Raffinement Atomique

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     ATOMIC REFINEMENT LOOP                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────┐                              ┌─────────────┐               │
│  │   BEFORE    │                              │    AFTER    │               │
│  │   SCORES    │──────── COMPARISON ─────────▶│   SCORES    │               │
│  │  (Original) │                              │  (Variant)  │               │
│  └─────────────┘                              └──────┬──────┘               │
│                                                      │                       │
│                                                      ▼                       │
│                                          ┌──────────────────┐               │
│                                          │ calculateRefine- │               │
│                                          │     mentGoal()   │               │
│                                          └────────┬─────────┘               │
│                                                   │                          │
│                    ┌──────────────────────────────┼──────────────────────┐  │
│                    ▼                              ▼                      ▼  │
│          ┌─────────────────┐           ┌─────────────────┐    ┌────────────┐│
│          │recover_identity │           │ fix_skin_texture│    │ fix_blur   ││
│          │   Priority: 1   │           │   Priority: 2   │    │ Priority: 3││
│          └─────────────────┘           └─────────────────┘    └────────────┘│
│                    │                              │                      │   │
│          ┌─────────────────┐           ┌─────────────────┐    ┌────────────┐│
│          │  fix_lighting   │           │   fix_colors    │    │ reinforce_ ││
│          │   Priority: 4   │           │   Priority: 5   │    │  context   ││
│          └─────────────────┘           └─────────────────┘    │ Priority: 6││
│                                                               └────────────┘│
│                                                                              │
│                              ┌─────────────────┐                            │
│                              │ general_polish  │                            │
│                              │   Priority: 7   │                            │
│                              └─────────────────┘                            │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### RefinementGoal Types (v12.9.2 - 16 ATOMIC GOALS)

```typescript
export type RefinementGoal =
  // ═══════════════════════════════════════════════════════════════════════════
  // IDENTITY (4 goals) - Priority 1-4 - Intensity: SUBTLE
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_osteological'      // Structure osseuse déformée (Priority 1)
  | 'fix_skin_texture'      // Texture peau plastique/lisse (Priority 2)
  | 'fix_skin_tone'         // Teint altéré (Priority 3)
  | 'fix_feature_fidelity'  // Traits faciaux modifiés (Priority 4)

  // ═══════════════════════════════════════════════════════════════════════════
  // THEME (4 goals) - Priority 5-8 - Intensity: BALANCED
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_lighting_match'    // Éclairage incohérent (Priority 5)
  | 'fix_background_logic'  // Arrière-plan illogique (Priority 6)
  | 'fix_outfit_coherence'  // Tenue incohérente (Priority 7)
  | 'fix_mood_alignment'    // Ambiance décalée (Priority 8)

  // ═══════════════════════════════════════════════════════════════════════════
  // AESTHETICS (4 goals) - Priority 9-12 - Intensity: BALANCED
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_color_harmony'     // Couleurs discordantes (Priority 9)
  | 'fix_depth_bokeh'       // Bokeh artificiel (Priority 10)
  | 'fix_composition'       // Composition déséquilibrée (Priority 11)
  | 'fix_visual_pop'        // Manque d'impact visuel (Priority 12)

  // ═══════════════════════════════════════════════════════════════════════════
  // TECHNICAL (4 goals) - Priority 13-16 - Intensity: INTENSE (fix_sharpness)
  // ═══════════════════════════════════════════════════════════════════════════
  | 'fix_sharpness'         // Flou introduit (Priority 13) - INTENSE
  | 'fix_denoise'           // Bruit/grain excessif (Priority 14)
  | 'fix_exposure'          // Exposition incorrecte (Priority 15)
  | 'fix_resolution'        // Résolution dégradée (Priority 16)

  // ═══════════════════════════════════════════════════════════════════════════
  // META GOALS - Priority 17-18
  // ═══════════════════════════════════════════════════════════════════════════
  | 'general_polish'        // Polissage général (Priority 17)
  | 'no_refinement_needed'; // Aucun raffinement nécessaire (Priority 18)

export function calculateRefinementGoal(
  before: EvaluationScores,
  after: EvaluationScores
): { goal: RefinementGoal; diagnosis: string; priority: number }
```

### Logique de Calcul (`types/gemini.ts`)

```typescript
// Seuils de détection
const IDENTITY_REGRESSION_THRESHOLD = 0.08;   // Perte identité
const TEXTURE_REGRESSION_THRESHOLD = 0.06;    // Perte texture
const BLUR_DETECTION_THRESHOLD = 0.10;        // Flou introduit
const LIGHTING_CHANGE_THRESHOLD = 0.08;       // Éclairage modifié
const COLOR_REGRESSION_THRESHOLD = 0.07;      // Couleurs dégradées
const CONTEXT_REGRESSION_THRESHOLD = 0.05;    // Contexte perdu

// Algorithme de décision
if (identityDelta < -IDENTITY_REGRESSION_THRESHOLD) {
  return { goal: 'recover_identity', priority: 1, diagnosis: '...' };
}
if (skinTextureDelta < -TEXTURE_REGRESSION_THRESHOLD) {
  return { goal: 'fix_skin_texture', priority: 2, diagnosis: '...' };
}
// ... etc.
```

### Corrective Pass Protocols (`promptGenerator.ts`)

7 protocoles de correction injectés en ÉTAGE -1 (priorité maximale) :

| Protocol | Déclencheur | Action |
|----------|-------------|--------|
| `IDENTITY_RECOVERY` | `recover_identity` | BIOMETRIC_LOCK MAXIMUM, restore bone geometry |
| `V4_TEXTURE_RESTORER` | `fix_skin_texture` | V4 CORRECTOR style, micro-detail restoration |
| `BLUR_QUANTUM` | `fix_blur` | Strength +0.20, sharpness override |
| `SMART_RELIGHTING` | `fix_lighting` | ZONE_EXPOSURE recalibration |
| `COLOR_REGRADE` | `fix_colors` | Color harmony restoration |
| `CONTEXT_BOOST` | `reinforce_context` | Theme coherence reinforcement |
| `GENERAL_POLISH` | `general_polish` | Minor multi-axis refinements |

### Exemple: Corrective Pass IDENTITY_RECOVERY

```
[🔬 CORRECTIVE PASS: IDENTITY RECOVERY]
CRITICAL DIRECTIVE: This is a CORRECTIVE refinement pass to restore facial identity.
DIAGNOSIS: ${refinementDiagnosis}

BIOMETRIC_LOCK = MAXIMUM RIGIDITY
- OSTEOLOGICAL STRUCTURE: Restore EXACT bone geometry from source
- FACIAL LANDMARKS: Eyes, nose, mouth positions MUST match source pixel-perfect
- NO morphological changes allowed (jaw, cheekbones, forehead shape)
- Revert ANY geometry drift from previous pass

EXECUTION PRIORITY: Identity restoration > All other improvements
```

### Model-Aware Strength Override (`enhance-image/index.ts`)

```typescript
// Intensité selon le type de raffinement
if (refinementGoal === 'recover_identity' || refinementGoal === 'fix_skin_texture') {
  refinementIntensity = 'subtle';      // Chirurgical
} else if (refinementGoal === 'fix_blur' || refinementGoal === 'fix_lighting') {
  refinementIntensity = 'balanced';    // Modéré
}

// Strength Model-Aware (via getModelStrength)
// Flux: ~0.30 (précision haute, changements subtils)
// Nano: ~0.45 (plus de liberté, corrections visibles)
modelAwareStrength = getModelStrength(
  bananaModel as 'banana' | 'banana-pro',
  'faithful',
  refinementIntensity
);
```

### Frontend Integration (`EnhancementFlow.tsx`)

```typescript
// États ajoutés
const [refinedVariants, setRefinedVariants] = useState<Set<number>>(new Set());
const [isRefining, setIsRefining] = useState(false);
const [lastRefinementResult, setLastRefinementResult] = useState<{
  goal: RefinementGoal;
  diagnosis: string;
  success: boolean;
} | null>(null);
const [initialQuantumScores, setInitialQuantumScores] = useState<EvaluationScores | null>(null);

// Fonction handleRefine
const handleRefine = async (variantIndex: number) => {
  // 1. Check: max 1 refinement par variante
  if (refinedVariants.has(variantIndex)) return;

  // 2. Score BEFORE (original)
  const beforeScores = await scoreImageWithQuantumScoring(originalBase64, ...);

  // 3. Score AFTER (variant)
  const afterScores = await scoreImageWithQuantumScoring(variantBase64, ...);

  // 4. Calculate refinement goal
  const { goal, diagnosis, priority } = calculateRefinementGoal(beforeScores, afterScores);

  // 5. API call with refinement params
  const response = await fetch('/enhance-image', {
    body: JSON.stringify({
      isRefinement: true,
      refinementGoal: goal,
      refinementDiagnosis: diagnosis,
      granularDiagnostic: { before: beforeScores, after: afterScores }
    })
  });

  // 6. SSE stream processing
  // 7. Add refined variant
};
```

### Flux de Données Complet

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        QUANTUM REFINEMENT FLOW                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  USER CLICKS "REFINE"                                                       │
│         │                                                                    │
│         ▼                                                                    │
│  ┌──────────────────┐                                                       │
│  │ scoreImageWith   │◀─── Gemini 2.0 Flash Vision                           │
│  │ QuantumScoring() │     JSON schema (16 criteria)                         │
│  └────────┬─────────┘                                                       │
│           │                                                                  │
│           ▼                                                                  │
│  ┌──────────────────┐    ┌──────────────────┐                               │
│  │  BEFORE Scores   │    │   AFTER Scores   │                               │
│  │   (Original)     │    │   (Variant)      │                               │
│  └────────┬─────────┘    └────────┬─────────┘                               │
│           │                       │                                          │
│           └───────────┬───────────┘                                          │
│                       ▼                                                      │
│           ┌──────────────────────┐                                          │
│           │ calculateRefinement  │                                          │
│           │       Goal()         │                                          │
│           └──────────┬───────────┘                                          │
│                      │                                                       │
│                      ▼                                                       │
│           ┌──────────────────────┐                                          │
│           │  RefinementGoal +    │                                          │
│           │    Diagnosis         │                                          │
│           └──────────┬───────────┘                                          │
│                      │                                                       │
│                      ▼                                                       │
│  ┌───────────────────────────────────────────────────────────────┐          │
│  │                    enhance-image API                          │          │
│  │  ┌─────────────────────────────────────────────────────────┐  │          │
│  │  │ isRefinement: true                                      │  │          │
│  │  │ refinementGoal: "recover_identity"                      │  │          │
│  │  │ refinementDiagnosis: "Osteological drift detected..."   │  │          │
│  │  └─────────────────────────────────────────────────────────┘  │          │
│  │                           │                                    │          │
│  │                           ▼                                    │          │
│  │            ┌──────────────────────────┐                       │          │
│  │            │ getModelStrength()       │                       │          │
│  │            │ Flux: 0.30 / Nano: 0.45  │                       │          │
│  │            └──────────────────────────┘                       │          │
│  │                           │                                    │          │
│  │                           ▼                                    │          │
│  │            ┌──────────────────────────┐                       │          │
│  │            │ buildFaithfulPrompt()    │                       │          │
│  │            │ + CORRECTIVE PASS BLOCK  │                       │          │
│  │            │   (ÉTAGE -1)             │                       │          │
│  │            └──────────────────────────┘                       │          │
│  └───────────────────────────────────────────────────────────────┘          │
│                      │                                                       │
│                      ▼                                                       │
│           ┌──────────────────────┐                                          │
│           │   Flux/Nano Model    │                                          │
│           │  Surgical Refinement │                                          │
│           └──────────┬───────────┘                                          │
│                      │                                                       │
│                      ▼                                                       │
│           ┌──────────────────────┐                                          │
│           │   Refined Variant    │                                          │
│           │   (Added to list)    │                                          │
│           └──────────────────────┘                                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Fichiers Modifiés v12.9

| Fichier | Modifications | Lignes ajoutées |
|---------|---------------|-----------------|
| `types/gemini.ts` | Interfaces Quantum Scoring + validation functions | ~325 |
| `aiClient.ts` | `scoreImageWithQuantumScoring()` + `scoreImageSmart()` | ~243 |
| `EnhancementFlow.tsx` | États + types + `handleRefine()` | ~448 |
| `enhance-image/index.ts` | Extraction params refinement + strength override | ~47 |
| `promptGenerator.ts` | Interface extension + 7 Corrective Pass Protocols | ~178 |

### Validation & Build

```bash
✅ npx tsc --noEmit                    # TypeScript OK
✅ npx vite build                      # Vite Build OK (11.57s)
✅ npx deno check types/gemini.ts      # Deno OK
✅ npx deno check aiClient.ts          # Deno OK
✅ npx deno check promptGenerator.ts   # Deno OK
```

---

## 🔄 v10.6 - MIRROR SYNC (ANALYSE PRÉDICTIVE 16 POINTS)

**Date**: 2025-12-31
**Objectif**: Aligner le cerveau de l'analyse (Début) sur le cerveau du scoring (Fin) pour une boucle fermée.

### Principe MIROIR

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        MIRROR SYNCHRONIZATION v10.6                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────┐                              ┌─────────────────┐       │
│  │   ANALYSE       │                              │   SCORING       │       │
│  │ (callGemini     │      SAME 16-POINT GRID      │ (Quantum        │       │
│  │  VisionFor      │◄────────────────────────────►│  Scoring        │       │
│  │  Analysis)      │                              │  v2.0)          │       │
│  └────────┬────────┘                              └────────┬────────┘       │
│           │                                                │                 │
│           │  IDENTITY (4)     THEME (4)                   │                 │
│           │  AESTHETICS (4)   TECHNICAL (4)               │                 │
│           │                                                │                 │
│           └────────────────────────────────────────────────┘                 │
│                                                                              │
│                      BOUCLE FERMÉE = COHÉRENCE                               │
└─────────────────────────────────────────────────────────────────────────────┘
```

### brainWakeUp 16-Point Grid (`aiClient.ts`)

```typescript
const brainWakeUp = `
═══════════════════════════════════════════════════════════════════════════════
🧠 STEP 1: 16-POINT DIAGNOSTIC SCAN (MIRROR GRID)
═══════════════════════════════════════════════════════════════════════════════
ROLE: Lead Retoucher & Optical Engineer.
TASK: Analyze source image using EXACT 16-point grid.

━━━ IDENTITY (Biometric Integrity) ━━━
• Osteological: Bone structure clarity
• Skin Texture: Natural grain vs waxy/noisy
• Skin Tone: Melanin accuracy
• Feature Fidelity: Eye/nose/mouth proportions

━━━ THEME (Contextual Logic) ━━━
• Lighting Match: Subject vs background lighting
• Background Logic: Setting coherence
• Outfit Coherence: Clothing context match
• Mood Alignment: Emotion appropriateness

━━━ AESTHETICS (Visual Appeal) ━━━
• Color Harmony: Color balance
• Depth/Bokeh: DOF realism
• Composition: Professional framing
• Visual Pop: Micro-contrast, punch

━━━ TECHNICAL (Signal Quality) ━━━
• Sharpness: Focus quality
• Denoise Quality: Artifacting level
• Exposure: Dynamic range
• Resolution: Fine detail preservation

🎯 IDENTIFY 2-3 LOWEST SCORES = FIX TARGETS
`;
```

### Format coherentPrompt ANTI-POLLUTION

```
DIAGNOSIS: [Fix1], [Fix2], [Fix3]. VISUAL: [Description with physics terms].
```

| Section | Règle | Exemple |
|---------|-------|---------|
| DIAGNOSIS | MAX 3 items, MAX 5 mots chacun | "Fix Skin Texture, Correct Exposure" |
| VISUAL | Termes physiques obligatoires | "45° fill from left, 5500K, f/2.8 bokeh" |

### Sécurité Anti-Pollution

```
⚠️ FAILLE POTENTIELLE: Si Gemini écrit un diagnostic trop long/technique dans
coherentPrompt, Nano Banana risque de le prendre pour des éléments à dessiner.

✅ CORRECTION: Structure DIAGNOSIS: + VISUAL: sépare les méta-instructions
de la description visuelle. DIAGNOSIS est ignoré par le générateur d'image.
```

### Fichier Modifié

| Fichier | Modification | Lignes |
|---------|--------------|--------|
| `aiClient.ts` | `brainWakeUp` → 16-Point MIRROR GRID + Format DIAGNOSIS:VISUAL: | ~785-853 |

### Validation

```bash
✅ npx tsc --noEmit                    # TypeScript OK
✅ npx deno check aiClient.ts          # Deno OK
✅ npx vite build                      # Vite Build OK (8.80s)
```

---

**Version**: 12.9.3 (UI MASTERCLASS + 16 ATOMIC REFINEMENT GOALS)
**Auteur**: Claude Code (Opus 4.5)
**Date**: 2025-12-31
**Changelog**:
- v12.9.3: UI MASTERCLASS (VariantCarousel Stats + AnalyticalBlocksDisplay 16 Sub-Scores + FinalResult.tsx)
- v12.9.2: 16 ATOMIC REFINEMENT GOALS (Quantum Scoring Complete - aligned with 16 sub-criteria)
- v12.9.1: MIRROR SYNC v10.6 (Analyse Prédictive 16 Points alignée sur Quantum Scoring)
- v12.9.0: QUANTUM SCORING v2.0 (16 critères atomiques) + Atomic Refinement Loop + Corrective Pass Protocols
- v12.8.0: EDGE STRETCH (Replace Mirror with Pixel Stretch)
- v12.7.1: Fix Master Canvas activation + Debug logs
- v12.5.0: SMART MASTER CANVAS (Blurred Fill + ALL CATEGORIES)
- v12.4.0: Template Neutralization + Ghost Cleanup
- v12.3.0: Anatomical Margin Geometry + Pre-Masking
- v5.9.8: 4 FIX structurels (Strength Traceability, Framing Normalization, Recipe Validation, Gender Threshold)
- v5.9.7: Gemini-First Order (coherentPrompt AVANT philosophy)
- v5.9.6: Dynamic strategy names from Gemini
- v5.9.4: Safety Guardrails v2.0 (Gemini Vision replacing Sharp)
- v2.2.0: Null-Safety Patterns, Strategy Normalization Layer
- v2.1.0: Ajout des 5 Lois Universelles, Injection de Dépendance, Smart-Rescue Pattern
- v2.0.0: Universal Matrix Consolidation
- v1.0.0: Initial Production Release
**Statut**: ✅ Production-Ready (v12.9.3)

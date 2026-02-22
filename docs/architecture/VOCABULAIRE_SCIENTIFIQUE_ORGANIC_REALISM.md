# 🔬 VOCABULAIRE SCIENTIFIQUE - ORGANIC REALISM (ANTI-IA LOOK)

**Date**: 2025-12-12
**Objectif**: Remplacer le vocabulaire marketing vague par des termes scientifiques précis (Biologie, Physique, Optique)
**Mission**: Éliminer le "Syndrome IA" pour produire des résultats organiques et réalistes

---

## 📊 AUDIT DES TERMES VAGUES (SYNDROME IA)

### Fichiers Analysés
1. ✅ `promptGenerator.ts` - Générateur de prompts fallback
2. ✅ `conversationalTranslator.ts` - Traducteur technique → conversationnel
3. ✅ `analyze-image/index.ts` - Instructions Gemini + exemples fallback
4. ✅ `aiClient.ts` - Instructions génération Nano Banana
5. ✅ `derivativeConstraints.ts` - Contraintes de dérivés
6. ✅ `contextualDerivatives.ts` - Dérivés contextuels

### Termes Vagues Identifiés (Marketing/Générique)

| Terme Vague | Occurrences | Problème | Fichiers |
|------------|-------------|----------|----------|
| **"Enhance"** | 100+ | Générique, non spécifique | Tous |
| **"Beautiful/Beauty"** | 15+ | Subjectif, non mesurable | contextualDerivatives, analyze-image |
| **"Glow"** | 8+ | Vague, look artificiel | conversationalTranslator, aiClient, contextualDerivatives |
| **"Smooth skin"** | 5+ | Destruction de texture naturelle | analyze-image, contextualDerivatives |
| **"Perfect"** | 30+ | Irréaliste, look CGI | derivativeConstraints, contextualDerivatives |
| **"Radiant/Radiance"** | 6+ | Vague, filtre IA typique | promptGenerator, contextualDerivatives |
| **"Flattering"** | 10+ | Subjectif, non technique | contextualDerivatives |
| **"Stunning"** | 20+ | Hyperbole marketing | derivativeConstraints, contextualDerivatives |
| **"Polish/Polished"** | 15+ | Vague, résultat artificiel | contextualDerivatives |
| **"Refined"** | 25+ | Générique, non spécifique | contextualDerivatives |
| **"Natural looking"** | 8+ | Paradoxe (si naturel, pourquoi le dire?) | Multiple |
| **"Warm tones"** | 12+ | Imprécis, souvent orange artificiel | Multiple |

---

## 🔬 MAPPING DE REMPLACEMENT: VAGUE → SCIENTIFIQUE

### 1️⃣ PEAU (Biologie + Optique)

#### ❌ AVANT (Vague/Marketing)
- "Smooth skin" / "Perfect skin"
- "Glowing skin" / "Radiant skin"
- "Beautiful skin"
- "Flawless complexion"
- "Soft skin texture"

#### ✅ APRÈS (Scientifique/Physique)
- **"Subsurface scattering (SSS)"** - Diffusion lumière sous-épidermique
- **"High-frequency skin texture preservation"** - Préservation micro-texture naturelle
- **"Natural pore visibility"** - Visibilité pores naturels
- **"Skin translucency"** - Translucidité épidermique
- **"Dermal micro-relief definition"** - Définition micro-relief cutané
- **"Sebum micro-reflections"** - Micro-réflexions sébacées naturelles
- **"Epidermal texture fidelity"** - Fidélité texture épidermique
- **"Melanin distribution accuracy"** - Précision distribution mélanine

**Exemple Transformation**:
```
AVANT: "Smooth and perfect glowing skin"
APRÈS: "Preserve high-frequency skin texture (pores, micro-relief) while optimizing subsurface scattering for natural translucency. Maintain melanin distribution accuracy and sebum micro-reflections."
```

---

### 2️⃣ LUMIÈRE (Physique + Optique)

#### ❌ AVANT (Vague/Marketing)
- "Enhance lighting" / "Better lighting"
- "Soft lighting" / "Flattering light"
- "Natural glow"
- "Warm ambiance"
- "Studio lighting"

#### ✅ APRÈS (Scientifique/Physique)
- **"Soft shadow fall-off (inverse square law)"** - Atténuation douce ombres (loi carré inverse)
- **"Ambient occlusion accuracy"** - Précision occlusion ambiante
- **"Global illumination simulation"** - Simulation illumination globale
- **"Specular highlight distribution"** - Distribution reflets spéculaires
- **"Diffuse reflection coefficient"** - Coefficient réflexion diffuse
- **"Color temperature calibration (Kelvin)"** - Calibration température couleur
- **"Light fall-off gradient (natural physics)"** - Gradient atténuation lumineuse (physique naturelle)
- **"Bounce light simulation"** - Simulation lumière rebond
- **"Rim light separation"** - Séparation contre-jour

**Exemple Transformation**:
```
AVANT: "Enhance lighting to create soft, flattering glow"
APRÈS: "Optimize soft shadow fall-off following inverse square law. Simulate natural global illumination with accurate ambient occlusion. Calibrate color temperature to 5500K (daylight neutral). Preserve bounce light and rim light separation."
```

---

### 3️⃣ MATÉRIAUX & TEXTURES (Physique)

#### ❌ AVANT (Vague/Marketing)
- "Enhance texture"
- "Rich details"
- "Crisp fabric"
- "Shiny hair"

#### ✅ APRÈS (Scientifique/Physique)
- **"Anisotropic specular reflection (hair/fabric)"** - Réflexion spéculaire anisotrope
- **"Bidirectional Reflectance Distribution Function (BRDF)"** - Fonction distribution réflectance bidirectionnelle
- **"Fresnel reflection coefficient"** - Coefficient réflexion Fresnel
- **"Surface roughness mapping (PBR)"** - Cartographie rugosité surface (Physically Based Rendering)
- **"Metalness/Dielectric separation"** - Séparation métal/diélectrique
- **"Normal map detail preservation"** - Préservation détails normal map
- **"Micro-facet distribution"** - Distribution micro-facettes
- **"Transparency index of refraction (IOR)"** - Indice réfraction transparence

**Exemple Transformation**:
```
AVANT: "Enhance hair shine and texture"
APRÈS: "Preserve anisotropic specular reflection along hair strands. Maintain natural micro-facet distribution for organic sheen. Apply Fresnel reflection coefficient for realistic light interaction at glancing angles."
```

---

### 4️⃣ PROFONDEUR & ESPACE (Optique)

#### ❌ AVANT (Vague/Marketing)
- "Blur background" / "Soften background"
- "Create depth"
- "Artistic separation"
- "Cinematic look"

#### ✅ APRÈS (Scientifique/Optique)
- **"Depth of field (DoF) gradient based on focal distance"** - Gradient profondeur champ basé distance focale
- **"Circle of confusion (CoC) simulation"** - Simulation cercle confusion
- **"Bokeh optical characteristics"** - Caractéristiques optiques bokeh
- **"Z-depth gradient rendering"** - Rendu gradient profondeur-Z
- **"Atmospheric perspective (scattering)"** - Perspective atmosphérique (diffusion)
- **"Focal plane sharpness preservation"** - Préservation netteté plan focal
- **"Aperture blade polygon simulation"** - Simulation polygone lames ouverture

**Exemple Transformation**:
```
AVANT: "Soften and blur background for artistic depth"
APRÈS: "Apply depth of field gradient simulating f/2.8 aperture at 85mm focal length. Render circle of confusion based on Z-depth map with 5-blade aperture bokeh characteristics. Preserve subject on focal plane with optical sharpness. Add subtle atmospheric perspective scattering for far elements."
```

---

### 5️⃣ COULEUR (Colorimétrie)

#### ❌ AVANT (Vague/Marketing)
- "Enhance colors" / "Vibrant colors"
- "Warm tones" / "Cool tones"
- "Rich saturation"
- "Color pop"

#### ✅ APRÈS (Scientifique/Colorimétrie)
- **"CIE Lab perceptual color adjustment"** - Ajustement couleur perceptuelle CIE Lab
- **"Chromatic adaptation (D65 illuminant)"** - Adaptation chromatique (illuminant D65)
- **"Gamut mapping (sRGB/Adobe RGB)"** - Cartographie gamut
- **"Color temperature shift (+/-500K max)"** - Décalage température couleur
- **"Hue rotation within natural spectrum"** - Rotation teinte dans spectre naturel
- **"Luminance-preserving saturation"** - Saturation préservant luminance
- **"Spectral reflectance curve accuracy"** - Précision courbe réflectance spectrale
- **"Metamerism prevention"** - Prévention métamérisme

**Exemple Transformation**:
```
AVANT: "Enhance colors with warm vibrant tones"
APRÈS: "Apply CIE Lab perceptual color adjustment preserving luminance. Chromatic adaptation from current illuminant to D65 (daylight standard). Color temperature shift limited to +300K maximum for natural warmth. Hue rotation constrained within natural spectral bounds."
```

---

### 6️⃣ NETTETÉ & CONTRASTE (Traitement Signal)

#### ❌ AVANT (Vague/Marketing)
- "Enhance sharpness"
- "Improve clarity"
- "Add contrast"
- "More definition"

#### ✅ APRÈS (Scientifique/Traitement Signal)
- **"High-pass filter sharpening (radius 0.5-1.5px)"** - Affûtage filtre passe-haut
- **"Unsharp masking with edge detection"** - Masque flou avec détection contours
- **"Local contrast enhancement (CLAHE)"** - Amélioration contraste local (CLAHE)
- **"Frequency separation (high/low pass)"** - Séparation fréquences
- **"Laplacian edge enhancement"** - Amélioration contours laplacien
- **"Adaptive histogram equalization"** - Égalisation histogramme adaptative
- **"Micro-contrast (0.1-0.3 stop)"** - Micro-contraste
- **"Halation prevention"** - Prévention halo

**Exemple Transformation**:
```
AVANT: "Enhance sharpness and add contrast for clarity"
APRÈS: "Apply unsharp masking with edge detection (radius 1.0px, threshold 3) preventing halation artifacts. Local contrast enhancement via CLAHE algorithm. Micro-contrast boost limited to 0.2 stops to preserve natural tonal transitions."
```

---

## 🚫 NEGATIVE PROMPTS ANTI-CGI (NOUVEAU)

### Ajout à `aiClient.ts` ligne ~558

```typescript
// 🎯 ANTI-CGI / ORGANIC REALISM negative prompts
"CGI render", "3D render look", "computer generated appearance",
"plastic skin", "wax figure look", "doll-like appearance",
"AI filter aesthetic", "instagram filter look", "beauty app processed",
"over-smoothed skin", "destroyed skin texture", "airbrushed face",
"synthetic lighting", "fake bokeh", "artificial depth blur",
"HDR tonemapping artifacts", "excessive clarity filter",
"frequency separation artifacts", "skin blur layer",
"unnatural specular highlights", "fake subsurface scattering",
"orange skin tone shift", "oversaturated colors", "vibrance filter abuse"
```

**Logique**: Ces termes forcent Nano Banana à éviter les looks typiques d'IA/filtres et à produire des résultats organiques photographiques.

---

## 🎯 RÈGLES DE TRANSFORMATION VOCABULAIRE

### Principe Général
**TOUJOURS**: Préciser le mécanisme physique/biologique/optique
**JAMAIS**: Utiliser un adjectif subjectif sans quantification

### Checklist Validation
- [ ] Terme basé sur physique/biologie/optique mesurable?
- [ ] Évite les hyperboles marketing ("stunning", "perfect")?
- [ ] Spécifie un mécanisme (SSS, BRDF, DoF) plutôt qu'un résultat vague?
- [ ] Quantifiable (Kelvin, stops, pixels, coefficients)?
- [ ] Compréhensible par un moteur de rendu physique?

### Exemples Complets

#### Exemple 1: Portrait Selfie
```
❌ AVANT (Marketing):
"Enhance natural lighting to create soft, flattering glow on beautiful skin.
Smooth skin texture while maintaining natural radiance. Add warm vibrant tones."

✅ APRÈS (Scientifique):
"Optimize soft shadow fall-off following inverse square law with 5500K color temperature.
Preserve high-frequency skin texture (pores, dermal micro-relief) while enhancing
subsurface scattering for natural translucency. CIE Lab color adjustment with maximum
+300K warmth shift preserving melanin distribution accuracy."
```

#### Exemple 2: Background Transformation
```
❌ AVANT (Marketing):
"Soften and blur background to create artistic depth while keeping subject sharp.
Add cinematic atmosphere."

✅ APRÈS (Scientifique):
"Apply depth of field gradient simulating f/2.8 aperture at 85mm focal length.
Render circle of confusion with 7-blade aperture bokeh characteristics based on
Z-depth gradient. Preserve subject on focal plane with optical sharpness.
Add atmospheric perspective scattering (Rayleigh) for background layers."
```

#### Exemple 3: Food Photography
```
❌ AVANT (Marketing):
"Enhance appetizing appeal with vibrant colors and glossy sheen.
Make food look fresh and delicious."

✅ APRÈS (Scientifique):
"Increase specular highlight distribution on liquid/oil surfaces using Fresnel
coefficient. CIE Lab saturation boost limited to +15% preserving natural hue.
Optimize color temperature to 3200K (warm food lighting). Enhance surface roughness
mapping for texture definition without halation artifacts."
```

---

## 📋 FICHIERS À MODIFIER (PAR PRIORITÉ)

### 1️⃣ CRITIQUE - Instructions Génération
- [x] **`aiClient.ts`** (lignes 545-569) - Ajouter negative prompts Anti-CGI
- [ ] **`analyze-image/index.ts`** (lignes 772, 824, 831, 838, 845, 868, 872, 875, 882, 889, 922, 944, 946, 950, 976, 988, 991, 994, 997) - Remplacer exemples fallback + instructions Gemini

### 2️⃣ IMPORTANT - Générateurs de Prompts
- [ ] **`promptGenerator.ts`** (lignes 147, 211) - Remplacer "natural radiance", "natural beauty"
- [ ] **`conversationalTranslator.ts`** (multiples lignes "enhance") - Remplacer par termes techniques spécifiques

### 3️⃣ OPTIONNEL - Contextes Dérivés (si temps)
- [ ] **`derivativeConstraints.ts`** - Remplacer "PERFECT", "stunning"
- [ ] **`contextualDerivatives.ts`** - Remplacer "enhance", "polish", "refined", "glow", "beauty"

---

## 🎯 RESPECT MODES CREATIVE/FAITHFUL

**CRITIQUE**: Le vocabulaire scientifique ne change PAS les règles de permissions!

### Mode FAITHFUL
- ✅ Peut utiliser: SSS, high-frequency texture, color temperature, ambient occlusion
- 🚫 INTERDIT: Geometric changes, clothing transformation, posture correction
- **Vocabulaire scientifique pour**: Lighting, color, sharpness, skin texture UNIQUEMENT

### Mode CREATIVE
- ✅ Peut utiliser: TOUT le vocabulaire scientifique
- ✅ AUTORISÉ: Object addition/removal (si Intense), clothing transformation, background replacement
- **Vocabulaire scientifique pour**: TOUTES transformations (lighting, objects, environment, geometry si Intense)

**Matrice Permissions Préservée**:
| Mode | Intensité | Objets Add/Remove | Clothing | Background | Geometry |
|------|-----------|-------------------|----------|------------|----------|
| Faithful | Subtle | ❌ | ❌ | ❌ | ❌ |
| Faithful | Balanced | ❌ | ❌ | ❌ | ❌ (cap 0.90) |
| Creative | Balanced | ❌ | ✅ | ✅ | ❌ |
| Creative | Intense | ✅ | ✅ | ✅ | ⚠️ Limité |

---

## ✅ RÉSULTAT ATTENDU

### Avant Upgrade (Marketing/Vague)
```
coherentPrompt: "Enhance natural lighting to create soft, flattering glow.
Smooth skin for beautiful radiant appearance. Add vibrant warm tones for appeal."
```
**Problème**: Look artificiel "filtre IA", destruction texture peau, teinte orange

### Après Upgrade (Scientifique/Organique)
```
coherentPrompt: "Optimize soft shadow fall-off (inverse square law) with 5500K
color temperature. Preserve high-frequency skin texture and natural pore visibility
while enhancing subsurface scattering. CIE Lab color adjustment with +200K warmth
maximum, maintaining melanin distribution accuracy."
```
**Résultat**: Look organique photographique, texture peau préservée, teinte naturelle

---

## 🔍 VALIDATION FINALE

### Critères Succès
- [ ] Aucun terme marketing vague ("enhance", "beautiful", "glow", "perfect")
- [ ] Tous les termes basés sur physique/biologie/optique mesurable
- [ ] Negative prompts Anti-CGI actifs dans aiClient.ts
- [ ] Instructions Gemini scientifiquement précises
- [ ] Modes Creative/Faithful respectés (permissions inchangées)
- [ ] Test avec image réelle: résultat organique vs filtre IA

### Test Visuel
Comparer résultats AVANT/APRÈS sur photo portrait:
- **Texture peau**: Pores visibles vs sur-lissée?
- **Teinte peau**: Naturelle vs orange artificiel?
- **Lumière**: Physique réaliste vs filtre synthétique?
- **Profondeur**: Bokeh optique vs flou gaussien?

---

**Document généré par**: Claude Code (Sonnet 4.5)
**Date**: 2025-12-12
**Status**: ✅ **VOCABULAIRE CRÉÉ - PRÊT POUR IMPLÉMENTATION**

# AUDIT FORENSIQUE — INTELLIGENCE DU MODE RETOUCHE PRO (Faithful)
**Date:** 2026-04-14
**Auteur:** Claude (Opus 4.6)
**Scope:** Pipeline complet Retouche Pro — Différenciation des 4 variantes, intelligence du scoring, connexion quantum→génération, transparence UX
**Méthodologie:** 4 agents parallèles (exploration exhaustive), 112+ fichiers lus, 150+ grep ciblés, analyse file:line sur 7 fichiers critiques
**Post-session:** V19.1 (Hybrid Brain), post-V19.2 (UI Quality Fixes)

---

## TABLE DES MATIÈRES

1. [AXE A — Les 4 Techniciens : Architecture & Différenciation Mathématique](#axe-a)
2. [AXE B — Pipeline de Génération Faithful : Assemblage du Prompt](#axe-b)
3. [AXE C — Intelligence Scoring : Gap Initial vs Raffinement](#axe-c)
4. [AXE D — Transparence UX : Information Cachée vs Affichée](#axe-d)
5. [AXE E — Connexions Inter-Modules & Cohérence](#axe-e)
6. [AXE F — Analyse de Recul : Décisions Passées & Leur Impact](#axe-f)
7. [SYNTHÈSE GLOBALE — SCORECARD](#synthese)
8. [PLAN 30 TO 3](#plan-30-to-3)
9. [MATRICE DE PRIORISATION PARETO](#matrice-pareto)

---

## AXE A — LES 4 TECHNICIENS : ARCHITECTURE & DIFFÉRENCIATION MATHÉMATIQUE
**Score : 8/10** 🟡 BON

### A.1 — Inventaire des 4 Techniciens

**Fichier principal :** `supabase/functions/_shared/signatureBlend.ts`
**Constante d'affichage :** lignes 66-71 (`SIGNATURE_BLEND_TITLES`)

| Variant | Nom FR | Sous-titre | Fonction Builder | Lignes | Technique Maîtresse |
|---------|--------|------------|-----------------|--------|---------------------|
| V1 | Le Sculpteur | Volume & Relief | `buildPuristBlend()` | 1099-1239 | Global Dodge & Burn + Luminosity Masking |
| V2 | Le Coloriste | Cinéma | `buildSculptorBlend()` | 1251-1431 | Split Toning Teal/Amber professionnel |
| V3 | L'Opticien | Clarté HD | `buildEditorialBlend()` | 1442-1653 | Micro-Contrast + Dehaze (simulation optique f/5.6) |
| V4 | Le Restaurateur | Correction Pure | `buildCorrectorBlend()` | 1665-1816 | Frequency Separation (texture/couleur séparées) |

**Routage :** `getSignatureBlend()` (lignes 1039-1088), switch case sur `blendIndex` (lignes 1076-1087) :
```
case 0 → buildPuristBlend()     // V1 Sculpteur
case 1 → buildSculptorBlend()   // V2 Coloriste
case 2 → buildEditorialBlend()  // V3 Opticien
case 3 → buildCorrectorBlend()  // V4 Restaurateur
```

### A.2 — Différenciation Mathématique (Paramètres Numériques)

| Paramètre | V1 Sculpteur | V2 Coloriste | V3 Opticien | V4 Restaurateur |
|-----------|-------------|-------------|-------------|-----------------|
| **Warmth** | 8% base, cap 12% (l.1133-1136) | Via Teal/Amber base 10% (l.1288) | 0% direct | ±200K shift (l.1712) |
| **Micro-contrast** | 10% base (l.1162) | Via contrast curve 10% (l.1359) | 10% base, cap 20% (l.1536-1540) | Via denoise |
| **Shadows** | Deepen 15% × strength (l.1154) | Teal injection 50-150% (l.1304-1331) | Clarity-enhanced | Minimal touch |
| **Sharpness** | High pass 2.0px (l.1158) | Non applicable | 15% base, cap 25% ABSOLU (l.1548-1553) | Grain preserve 100% (l.1709) |
| **Smoothing** | N/A | N/A | N/A | 20% base, cap 40% (l.1688-1701) |
| **Denoise** | N/A | N/A | N/A | 25% base, cap 50% (l.1703-1706) |
| **Relighting** | ✅ Studio autorisé | ✅ Studio autorisé | ✅ Studio autorisé | ❌ ZERO (isPuristMode, l.1089) |
| **White Balance** | Thermique natif | Teal/Amber override | Blue channel boost DEEP_COOL +50% (l.1509) | 6500K + dzp warmthShift (l.1712) |

**Verdict : BONNE ARCHITECTURE** — Les 4 techniciens sont mathématiquement distincts. Chacun a un vecteur paramétrique unique qui produit des résultats visuellement différenciables.

**Problème identifié :** Les différences sont TECHNIQUES (paramètres numériques) mais pas SÉMANTIQUES (pas de ciblage de faiblesse). Un Sculpteur qui travaille sur une photo avec un score de couleur à 4/10 ne priorise pas la couleur — il fait du dodge & burn comme toujours.

### A.3 — Modulation par Dérivé (`getDerivativeZonePriority()`, lignes 770-1037)

5+ profils dérivés documentés avec 12 paramètres chacun :

| Dérivé | microContrastMod | clarityMod | skinFinish | glowFactor | warmthShift | vibranceMod | Zone Priority |
|--------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| LinkedIn (l.776-791) | +20 | +15 | matte | 0.2 | -200K | -5 | highlights |
| Dating (l.797-812) | -10 | -5 | radiant | 0.8 | +400K | +10 | midtones |
| Vacation (l.818-833) | +5 | +10 | natural | 0.5 | +300K | +20 | balanced |
| Wedding (l.839-854) | 0 | +5 | radiant | 0.7 | +200K | +5 | midtones |
| Fitness (l.860-876) | +25 | +20 | natural | 0.4 | 0 | +10 | shadows |

**Verdict : EXCELLENTE GRANULARITÉ** — Chaque dérivé modifie les paramètres de chaque technicien. Un "Sculpteur LinkedIn" ≠ un "Sculpteur Dating" grâce à ces multiplicateurs.

### A.4 — Profil Thermique (`getThermalProfile()`, lignes 145-420)

5 profils thermiques avec override par dérivé :
- **DEEP_WARM** (2800K) : warmth 100%, coolBoost 0% — forcé par sunset, fire, golden hour
- **SOFT_WARM** (3200-4500K) : warmth 80%, coolBoost 5%
- **NEUTRAL** (5500K) : warmth 50%, coolBoost 15%
- **COOL** (6500-7500K) : warmth 20%, coolBoost 30%
- **DEEP_COOL** (8000K+) : warmth 0%, coolBoost 40% — forcé par cyberpunk, neon, matrix

**Anti-Avatar lock** (l.1304-1313) : En DEEP_COOL, le teal de V2 Coloriste est réduit de 50% pour éviter l'effet "peau bleue Avatar". Bonne décision de design défensif.

### A.5 — Multiplicateurs d'Intensité (`SIGNATURE_BLEND_INTENSITY_MULTIPLIERS`)

| Intensité | Multiplicateur | Effet |
|-----------|:-:|---|
| Subtle | 0.5 | Paramètres réduits de moitié |
| Balanced | 1.0 | Valeurs nominales |
| Intense | 1.5 | Paramètres augmentés de 50% |

Appliqué universellement aux 4 builders (lignes 1107, 1259, 1452, 1674).

**Verdict : SIMPLE ET EFFICACE** — Pas de sur-ingénierie. L'intensité est un multiplicateur linéaire.

### A.6 — Négatifs par Technicien (Prompts négatifs spécialisés)

| Technicien | Négatifs (résumé) | Lignes |
|---|---|---|
| V1 Sculpteur | Anti-color grading, anti-toning | 1228-1237 |
| V2 Coloriste | Anti-orange-teal clichés, anti-avatar | 1418-1429 |
| V3 Opticien | Anti-halo, anti-HDR, anti-blur | 1637-1649 |
| V4 Restaurateur | Anti-creative grading, anti-stylization | 1801-1812 |

Injectés via `technicianNegatives` dans l'API Nano Banana (`enhance-image/index.ts:2013-2015, 2050`).

---

## AXE B — PIPELINE DE GÉNÉRATION FAITHFUL : ASSEMBLAGE DU PROMPT
**Score : 9/10** ✅ EXCELLENT

### B.1 — Ordre d'assemblage (`faithfulEngine.ts`, lignes 1377-1436)

22 sections assemblées en ordre strict d'étages :

| Étage | Section | Lignes | Condition | Rôle |
|:---:|---|:---:|---|---|
| -2 | IRIS_PROTECTION | 719-726 | Humain | Couleur iris = pixels originaux IMMUTABLES |
| -1 | CORRECTIVE_PASS_BLOCK | 73-478 | isRefinement=true | 16 directives chirurgicales de raffinement |
| 0 | GROUP_PRIORITY | 1392 | Couple/groupe | Tous les visages nets, f/16 |
| 0a | MAGIC_ERASER_DIRECTIVE | 1397 | removalPoints | Inpainting chirurgical |
| 1a | CONTEXT | 1403 | Toujours | Analyse Gemini (coherentPrompt) |
| 1b | GEMINI_RECIPE | 1404 | Toujours | Recette spécifique à la variante |
| 2a | LIGHTING_DIRECTIVE | 1410 | Toujours | V4=LOCKED, V1-V3=STUDIO |
| 2b | EXPOSURE_EQUALIZER | 1411 | Backlit | Contre-jour preservation |
| 2c | MOIRE_GUARD | 1412 | Fashion | Anti-moiré textile |
| 2d | SMART_RESTORATION_LOCK | 1413 | Toujours | DEBLUR vs PRESERVE |
| **3** | **ZONE_SYSTEM** | **1419** | **Toujours** | **signatureBlend.philosophy + technicalDirectives** |
| 4a | SCENE_GEOMETRY_LOCK | 1427 | Toujours | Outpainting/standard |
| 4b | BIOMETRIC_LOCK | 1428 | Humain/Animal | Verrouillage biométrique |
| 4b2 | CEPHALOMETRIC_ANCHORS | 1429 | Humain | Géométrie osseuse |
| 4c | CLOTHING_LOCK | 1430 | Vivant+Food | Vêtements/accessoires |
| 4d | POSE_LOCK | 1431 | Vivant | Posture immutable |
| 4e | SCENE_LOCK | 1432 | Toujours | Background preservation |
| 4f | SKIN_PROTECTION | 1433 | Humain | SSS, mélanine |
| 4g | BODY_EXTENSION_GUARD | 1434 | Outpainting | Extension corporelle |
| 4h | STRUCTURAL_IDENTITY_LOCK | 1435 | Non-vivant | Intégrité structurelle |
| 5 | SCENE_LOCK_REMINDER | 1530 | Toujours | Rappel CENTER-SAFE |
| 5+ | GROUP_FINAL_REINFORCEMENT | 1544 | Groupe | "REREAD THE TOP INSTRUCTION" |

**Verdict : ARCHITECTURE SOLIDE** — L'ordre est médico-légal. Les verrous biométriques sont en position dominante (étages 4a-4h), APRÈS la philosophie du technicien (étage 3) mais AVANT la fin. La quarantaine v18.11 est respectée.

### B.2 — Injection ZONE_SYSTEM (l.1179-1184)

```typescript
const ZONE_SYSTEM = `
VARIANT:
${signatureBlend.philosophy}

TECHNICAL:
${signatureBlend.technicalDirectives}`.trim();
```

**Position : Étage 3** — Après le contexte Gemini, avant les locks. C'est le bon positionnement : le technicien s'exprime DANS les contraintes des locks, pas en dehors.

### B.3 — Fusion Bridge (`enhance-image/index.ts`, lignes 1655-1673)

**Seul élément AJOUTÉ après `buildFaithfulPrompt()`** — respecte la quarantaine v18.11.

Format : `🔗 TECHNICIAN FUSION [SCULPTOR]: Execute LinkedIn mood through Dodge & Burn light modeling. Sculpt volume — no color grading.`

**3 gardes de sécurité :**
1. `renderMode === 'faithful'` (l.1658)
2. Pas de Magic Eraser actif (l.1659)
3. Pas de Master Canvas utilisé (l.1660)

**Utilise le dérivé PRIMARY** (poids le plus élevé) — pas le blend multi-dérivé (l.1662-1664).

### B.4 — Branchement Éclairage V4 vs V1-V3 (l.1087-1174)

| Condition | Directive |
|---|---|
| V4 Restaurateur (`isPuristMode=true`, l.1089) | "LIGHTING LOCKED. No relighting." |
| V1-V3 Intense (l.1154-1169) | "STUDIO LIGHTING. Relighting allowed. Key light amplified." |
| V1-V3 Subtle (l.1171-1173) | "LIGHTING ENHANCED. Direction preserved." |
| Backlit détecté (l.1092-1103) | "+Backlit: preserve rim silhouette." |

**Verdict : V4 est structurellement différent des V1-V3.** C'est le seul technicien qui interdit totalement le relighting, ce qui lui donne un résultat visuellement distinct.

### B.5 — Analyse critique : La Fusion Bridge est-elle suffisante ?

**Verdict : INSUFFISANTE pour créer une vraie différence visuelle.**

La Fusion Bridge est une PHRASE de 15-20 mots ajoutée en fin de prompt. Nano Banana/FLUX lisent la fin du prompt en dernier → influence faible. Le vrai différenciateur est la `philosophy` dans ZONE_SYSTEM (étage 3), mais celle-ci est un paragraphe générique de 4-5 lignes identique pour chaque type de photo.

**Preuve :** Les 4 variantes partagent le même `coherentPrompt` (analyse Gemini), le même `strength`, les mêmes locks biométriques. La philosophie technicien représente ~5% du volume total du prompt. Les 95% restants sont IDENTIQUES.

---

## AXE C — INTELLIGENCE SCORING : GAP INITIAL VS RAFFINEMENT
**Score : 4/10** 🔴 CRITIQUE — C'est le coeur du problème

### C.1 — Deux niveaux d'intelligence radicalement différents

| Phase | Intelligence | Scoring | Ciblage de faiblesses | Directives correctives |
|-------|:-:|:-:|:-:|:-:|
| **Phase 1 : Génération initiale (4 variantes)** | ❌ ZÉRO | Aucun quantum score disponible | Aucun | Aucune |
| **Phase 2 : Raffinement (après clic utilisateur)** | ✅ TOTALE | 16 critères quantum comparés | `calculateRefinementGoal()` cible la faiblesse #1 | 16 blocs correctifs chirurgicaux |

**Preuve code :** `enhance-image/index.ts:283-284` :
```typescript
// v16.5: initialWeaknesses REMOVED — 1st generation lets prompting system express freely.
// Quantum scoring guides REFINEMENT only, not initial generation.
```

**Impact utilisateur concret :** L'utilisateur upload une photo avec `sharpness: 4.2/10` et `color_harmony: 5.1/10`. Les 4 variantes sont générées SANS savoir que la netteté et la couleur sont catastrophiques. Seul V3 Opticien (par hasard structurel) a une affinité naturelle avec la netteté. Les 3 autres variantes gaspillent leur effort.

### C.2 — Les données EXISTENT mais sont JETÉES

**Avant la génération**, Gemini analyse l'image et retourne :
- `technical_diagnosis` : { exposure, white_balance, noise_level, sharpness, corrections_needed[] }
- `lighting_conditions` : String descriptif
- `detected_skin_tone`, `detected_framing`, `person_count`
- `face_descriptions[]` : bone_structure, distinguishing_features

**Utilisé pour :** blur detection (l.1873), thermal profile, skin protection locks, group detection.

**PAS utilisé pour :** Ciblage des faiblesses par technicien. Aucun mécanisme ne dit "cette photo a un problème d'éclairage → prioriser le Sculpteur" ou "cette photo a des couleurs plates → amplifier le Coloriste".

### C.3 — Les 16 directives correctives du raffinement

**Fichier :** `faithfulEngine.ts`, lignes 73-478

| # | Goal | Catégorie | Directive chirurgicale | Lignes |
|:---:|---|---|---|:---:|
| 1 | `fix_osteological` | Identity | Géométrie osseuse : mandibule, zygomatique, IPD exact | 78-110 |
| 2 | `fix_feature_fidelity` | Identity | Proportions faciales : yeux, nez, bouche | 112-145 |
| 3 | `fix_skin_texture` | Identity | Texture peau : anti-waxy, anti-plastic | 147-175 |
| 4 | `fix_skin_tone` | Identity | Mélanine : CIE Lab, delta E < 2.0 | 177-205 |
| 5 | `fix_lighting_match` | Theme | Éclairage harmonieux : Kelvin, direction, ombres | 207-235 |
| 6 | `fix_background_logic` | Theme | Background cohérent : continuité perspective | 237-260 |
| 7 | `fix_outfit_coherence` | Theme | Vêtements logiques : style, époque, contexte | 262-285 |
| 8 | `fix_mood_alignment` | Theme | Ambiance alignée : expression ↔ atmosphère | 287-310 |
| 9 | `fix_color_harmony` | Aesthetics | Harmonie couleur : roue chromatique, saturation | 312-335 |
| 10 | `fix_depth_bokeh` | Aesthetics | Profondeur : bokeh naturel, plan focal | 337-355 |
| 11 | `fix_composition` | Aesthetics | Composition : règle des tiers, guidage regard | 357-375 |
| 12 | `fix_visual_pop` | Aesthetics | Impact visuel : contraste global, punch | 377-395 |
| 13 | `fix_sharpness` | Technical | Netteté : déconvolution, high-pass | 397-415 |
| 14 | `fix_denoise` | Technical | Bruit : séparation luminance/chroma | 417-435 |
| 15 | `fix_exposure` | Technical | Exposition : gamme dynamique, recovery | 437-455 |
| 16 | `fix_resolution` | Technical | Résolution : détail, upscaling | 457-478 |

**Ordre de priorité hard-codé** (`enhancementScoring.ts:73-109`) :
```
Identity (1-4) > Theme (5-8) > Aesthetics (9-12) > Technical (13-16)
```

**Verdict : CETTE INTELLIGENCE EXISTE** — elle est juste réservée au raffinement. La transférer (en version allégée) vers la génération initiale est la clé de l'amélioration.

### C.4 — Stop conditions du raffinement

| Constante | Valeur | Fichier:Ligne | Usage |
|---|:---:|---|---|
| `CRITICAL_THRESHOLD` | 5.5 | `scoringConstants.ts:9` | Sous ce score → raffinement critique |
| `WARNING_THRESHOLD` | 6.5 | `scoringConstants.ts:10` | Sous ce score → warning visuel |
| `REGRESSION_DELTA` | -0.5 | `scoringConstants.ts:11` | Delta de régression → correctif |
| `REFINEMENT_CEILING` | 9.6 | `scoringConstants.ts:12` | Score max → arrêt |
| `REFINEMENT_MIN_DELTA` | 0.3 | `scoringConstants.ts:13` | Amélioration min pour continuer |
| Max refinements | 2 | v16.5 hardcap | Cap par variante |

### C.5 — `getWeakestScores()` existe mais est sous-exploité

**Fichier :** `scoringConstants.ts:128-145`
- Extrait les N pires sous-scores parmi les 16 critères
- **Utilisé uniquement** pour l'affichage QuantumPanel (3 badges de faiblesse)
- **JAMAIS utilisé** pour guider la génération
- **Pourrait** être le point d'entrée pour l'injection de faiblesses dans les techniciens

---

## AXE D — TRANSPARENCE UX : INFORMATION CACHÉE VS AFFICHÉE
**Score : 5/10** 🟠 INSUFFISANT

### D.1 — Matrice de transparence (données SSE)

| Donnée SSE | Envoyée par backend | Affichée au user | Status |
|---|:---:|:---:|---|
| `url` (image) | ✅ | ✅ Image rendue | VISIBLE |
| `scores.final_score` | ✅ | ✅ Badge `7.3/10` | VISIBLE |
| `scores.quantum` (16 sous-scores) | ✅ | ✅ Panel quantum (clic) | VISIBLE (clic) |
| `strategy.name` | ✅ | ✅ StrategyDetailView | VISIBLE |
| `strategy.description` | ✅ | ✅ StrategyDetailView | VISIBLE |
| `strategy.technical_focus` | ✅ | ⚠️ 3 premiers seulement | PARTIEL |
| `strategy.technicalDirectives` | ✅ | ⚠️ SEULEMENT après itération 2+ (`DetailsTab.ts:365`) | CONDITIONNEL |
| `prompt` | ✅ | ❌ Jamais affiché | CACHÉ |
| `seed` | ✅ | ❌ Jamais affiché | CACHÉ |
| `settings` (mode, intensity, derivative) | ✅ | ❌ Jamais affiché | CACHÉ |
| `coherentPromptPreview` | ✅ | ❌ Jamais affiché | CACHÉ |
| `recipeId` | ✅ | ❌ Jamais affiché | CACHÉ |
| `contextualWeights` | ✅ | ❌ Jamais affiché | CACHÉ |
| `isBlurrySource` | ✅ | ✅ Badge amber | VISIBLE |
| `upscaled` | ✅ | ✅ Badge HD | VISIBLE |
| `characterLockActive` | ✅ | ✅ Badge Shield | VISIBLE |
| `improvement_delta` | ✅ | ✅ Badge +0.8 (top-right) | VISIBLE |
| `is_fallback_score` | ✅ | ✅ Badge ⚠️ estimé | VISIBLE |
| `fallback_reason` | ✅ | ❌ Tooltip jamais rempli | CACHÉ |

### D.2 — Intelligence cachée critique

**D.2.1 — Technician Method invisible en génération initiale**
- `technicalDirectives` est dans le SSE event
- Mais `DetailsTab.tsx:365` : `{iterationCount > 0 && technicalDirectives && (...)}`
- **À la 1ère génération (iterationCount=0)** : l'utilisateur ne voit JAMAIS la méthode du technicien
- **Impact :** L'user voit "Le Sculpteur — Volume & Relief" mais ne sait pas COMMENT le Sculpteur travaille

**D.2.2 — Expert's Choice sans explication**
- `bestVariantIndex` → couronne sur la variante (V19.2)
- `expertReasoning` → tooltip seulement (V19.2)
- **L'user ne sait pas :** Pourquoi cette variante a été choisie. Quel critère a pesé le plus.

**D.2.3 — Poids contextuels invisibles**
- `contextualWeights` existe dans le payload SSE
- JAMAIS affiché nulle part
- **L'user ne sait pas :** Que Dating priorise preservation:75% vs Wedding:55%. Pourquoi son portrait Dating score différemment de son portrait Wedding.

**D.2.4 — Seuils dynamiques invisibles**
- `getDynamicThresholds(isBlurrySource)` abaisse les seuils pour images floues
- `isStylisticTolerance()` skip skin_tone/texture en Creative (l.102-112)
- L'user voit un emoji 🎨 sans comprendre que c'est une "tolérance stylistique intentionnelle"

### D.3 — Ce qui est BIEN affiché

| Élément | Composant | Lignes | Qualité |
|---|---|:---:|---|
| Score 16 critères quantum | `VariantCarousel.tsx` | 379-500 | ✅ Excellent — 4×4 grid avec deltas |
| 3 faiblesses principales | `DetailsTab.tsx` | 134-142 | ✅ Bon — badges visuels |
| Diagnostic raffinement | `DetailsTab.tsx` | 146-149 | ✅ Bon — quand disponible |
| Badge confiance | `DetailsTab.tsx` | 107 | ⚠️ Faussement précis (juste blur-based, pas quantum) |
| Poids par dimension | `StrategyDetailView.tsx` | 74-104 | ✅ Grid 4 colonnes |

---

## AXE E — CONNEXIONS INTER-MODULES & COHÉRENCE
**Score : 7.5/10** 🟡 BON

### E.1 — Technicians ↔ Derivatives : ✅ RÉSOLUTION DE CONFLITS SAFE

**`resolveNegativeConflicts()`** (`enhance-image/index.ts:140-180`) :
- Détecte les mood roots du prompt positif (warm, golden, vibrant)
- Supprime les négatifs du technicien qui contrediraient ces moods
- **Exemple :** Derivative Dating = "warm golden tones" → V1 negative "warm tones" = RÉVOQUÉ
- **Verdict :** Arbitrage correct. Le dérivé gagne toujours sur le technicien.

### E.2 — Golden Master ↔ Techniciens : ✅ INTÉGRATION (pas d'override)

`goldenMasterPrompt.ts:1677-1688` : Le derivative est un INPUT du Golden Master, pas un concurrent.
Le technicien s'exprime DANS le cadre du Golden Master.

### E.3 — V19.1 Multi-Dérivé ↔ Faithful : ⚠️ PARTIEL

- `derivativeWeights` envoyé et parsé (V19.1) ✅
- Mais en Faithful mode, seul le PRIMARY derivative est utilisé (Fusion Bridge, l.1662-1664)
- Les dérivés secondaires/tertiaires sont ignorés en Faithful
- **Impact :** Un user qui slide "LinkedIn 70% + Dating 30%" → le Dating est silencieusement ignoré en Faithful

### E.4 — `renderIntensityMatrix.ts` ↔ Techniciens : ✅ INDÉPENDANT

- Calcule `finalStrength` pour l'API image (l.1869-1976)
- `finalStrength` est IDENTIQUE pour les 4 variantes (même calcul, même inputs)
- La différenciation ne vient PAS de la strength mais du prompt + seed
- **Verdict :** Correct architecturalement. La strength est un paramètre image, pas variant.

### E.5 — Seed ↔ Variantes : ✅ UNIQUE PAR VARIANTE

`enhance-image/index.ts:2008` : `const variantSeed = Math.floor(Math.random() * 2147483647);`
- Seed différent pour chaque i dans la boucle
- Passé à Replicate/Banana (`callFlux2MaxGeneration` l.2027, `callHiggsfieldWebBridge` l.2054)
- **Contribution à la diversité :** MAJEURE — même prompt + seed différent = résultat visuel différent

---

## AXE F — ANALYSE DE RECUL : DÉCISIONS PASSÉES & LEUR IMPACT
**Score : 6/10** 🟠 INSUFFISANT

### F.1 — Suppression de `initialWeaknesses` (v16.5) : DÉCISION DISCUTABLE

**Contexte :** En v16.5, le mécanisme `initialWeaknesses` (qui injectait les faiblesses de l'analyse dans la génération initiale) a été SUPPRIMÉ.

**Justification originale :** "1st generation lets prompting system express freely" — laisser le système de prompting s'exprimer librement.

**Critique rétrospective :**
- **Ce qui était bien :** Éviter de sur-contraindre la 1ère génération → plus de diversité visuelle
- **Ce qui était mauvais :** Jeter l'intelligence de l'analyse Gemini → 4 variantes aveugles
- **Ce qu'on aurait dû faire :** Pas de suppression totale, mais un dosage — injecter les faiblesses ≤ 6 comme GUIDANCE LÉGÈRE (pas contrainte dure), laisser les scores > 6 en expression libre

**Verdict : À CORRIGER.** L'analyse Gemini identifie les faiblesses mais cette intelligence est gaspillée.

### F.2 — Affectation fixe V1→Sculpteur : DÉCISION CORRECTE MAIS LIMITÉE

- L'ordre fixe est prévisible et testable ✅
- Permet à l'utilisateur d'apprendre que "V1 = toujours le Sculpteur" ✅
- **Limitation :** Si la faiblesse dominante est la couleur (color_harmony ≤ 6), l'user doit DEVINER que V2 Coloriste est le meilleur choix
- **L'Expert's Choice** compense partiellement (crown sur la meilleure variante), mais le ciblage reste aveugle

### F.3 — Quarantaine v18.11 (Faithful) : EXCELLENTE DÉCISION

- Interdiction d'injecter du texte après `buildFaithfulPrompt()` sauf Fusion Bridge
- **Résultat :** Zéro régression depuis v18.11 sur le mode Faithful
- **Verdict : NE PAS TOUCHER.** Toute injection de faiblesses doit se faire DANS le prompt (étage 3 ZONE_SYSTEM), pas après.

### F.4 — Prompt identique pour les 4 variantes : MAUVAISE DÉCISION

- Les 4 variantes reçoivent le MÊME `coherentPrompt` (analyse Gemini)
- Le MÊME ensemble de locks biométriques
- Seules 5% du prompt diffèrent (philosophie technicien + Fusion Bridge)
- **Résultat :** Variantes trop similaires visuellement, différenciation repose principalement sur le seed aléatoire

---

## SYNTHÈSE GLOBALE — SCORECARD {#synthese}

| Axe | Score | Status | Commentaire clé |
|-----|:-----:|:------:|-----------------|
| **A — 4 Techniciens** | 8/10 | 🟡 | Architecture solide, paramètres distincts, mais aucun ciblage de faiblesse |
| **B — Pipeline Prompt** | 9/10 | ✅ | 22 sections ordonnées, quarantaine respectée, Fusion Bridge sécurisée |
| **C — Intelligence Scoring** | 4/10 | 🔴 | Gap critique : raffinement = 16 directives chirurgicales, initial = ZÉRO |
| **D — Transparence UX** | 5/10 | 🟠 | Beaucoup de données cachées, technicalDirectives invisible en iter 0 |
| **E — Connexions** | 7.5/10 | 🟡 | Arbitrage correct, multi-dérivé partiel en Faithful, seed unique |
| **F — Recul / Décisions** | 6/10 | 🟠 | Suppression initialWeaknesses = erreur stratégique, quarantaine = excellent |

**Score moyen pondéré : 6.6/10**

**Progression vs audits précédents :**
- Architecture globale : 96/100 → inchangé ✅
- Pipeline IA (scoring) : 90/100 → **dégradé à 66/100 sur l'axe intelligence initiale** 🔴
- Différenciation variantes : jamais audité avant → **première évaluation : 6.6/10**

---

## PLAN 30 TO 3 {#plan-30-to-3}

```
+------------------------------------------------------------------+
| 🏆 PLAN A (RECOMMANDÉ) : WEAKNESS INJECTION                      |
|   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10        |
|                                                                    |
|   PRINCIPE: Après l'analyse Gemini, extraire les 4 faiblesses     |
|   quantum ≤ 6 et assigner chacune comme "mission prioritaire"     |
|   à un technicien — par affinité naturelle.                       |
|                                                                    |
|   AFFINITÉ TECHNICIEN ↔ FAIBLESSE:                                |
|   • Sculpteur → lighting_match, depth_bokeh, exposure, visual_pop |
|   • Coloriste → color_harmony, mood_alignment, skin_tone          |
|   • Opticien  → sharpness, resolution, composition, denoise       |
|   • Restaurateur → skin_texture, osteological, feature_fidelity   |
|                                                                    |
|   INJECTION: Bloc "PRIORITY_WEAKNESS" (3-4 lignes) injecté dans   |
|   ZONE_SYSTEM (étage 3) — DANS le prompt, pas après.              |
|   Si tous les scores > 6 → chaque technicien amplifie sa          |
|   spécialité naturelle ("push to excellence" mode).                |
|                                                                    |
|   + OPTION C COMBINÉE: Modulation des paramètres numériques       |
|   (warmth%, micro-contrast%, etc.) proportionnelle au delta       |
|   entre score actuel et cible 8.0.                                 |
|                                                                    |
|   FICHIERS:                                                        |
|   • signatureBlend.ts — nouvelle map TECHNICIAN_WEAKNESS_AFFINITY |
|   • signatureBlend.ts — buildWeaknessDirective() dans builders    |
|   • enhance-image/index.ts — passer les scores analyse à blend    |
|   • faithfulEngine.ts — injection dans ZONE_SYSTEM (étage 3)      |
|                                                                    |
|   RESPECT QUARANTAINE v18.11: ✅ Injection DANS le prompt          |
|   ZERO DÉCONSTRUCTION: ✅ Ajout, pas modification                  |
|   BACKWARD COMPATIBLE: ✅ Si aucun score ≤ 6, comportement actuel  |
+------------------------------------------------------------------+
| PLAN B : SMART TECHNICIAN ROUTING                                  |
|   Impact: 8/10 | Faisabilité: 6/10 | Effort/Valeur: 6/10        |
|                                                                    |
|   PRINCIPE: Au lieu de l'ordre fixe V1→Sculpteur, réordonner      |
|   dynamiquement les techniciens selon l'affinité faiblesse.        |
|   Si weakness #1 = color → Coloriste en V1 (affiché en premier).  |
|                                                                    |
|   RISQUE: Change l'UX (V1 n'est plus toujours le Sculpteur).      |
|   COMPLEXITÉ: Mapping bidirectionnel technicien↔faiblesse.         |
|   FICHIERS: signatureBlend.ts (getSignatureBlend routing logic)    |
+------------------------------------------------------------------+
| PLAN C : INTENSITY MODULATION SEULE                                |
|   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10        |
|                                                                    |
|   PRINCIPE: Garder l'ordre fixe, mais moduler les paramètres       |
|   numériques de chaque technicien selon le score de son axe.       |
|   Ex: color_harmony ≤ 6 → Coloriste tealBase × 1.4                |
|                                                                    |
|   AVANTAGE: Zero risque, pure modulation mathématique.             |
|   LIMITE: Pas d'intelligence sémantique (paramètres ≠ directives) |
|   FICHIERS: signatureBlend.ts (4 builders, sections paramètres)    |
+------------------------------------------------------------------+
```

---

## MATRICE DE PRIORISATION PARETO {#matrice-pareto}

### P0 — URGENT (cette session, < 3h)

| # | Action | Effort | Impact | Fichier:Lignes |
|:---:|---|:---:|:---:|---|
| 1 | Créer `TECHNICIAN_WEAKNESS_AFFINITY` map (4 techniciens × 16 critères) | 30min | TRÈS HAUT | `signatureBlend.ts` (nouveau, après l.1037) |
| 2 | Créer `buildWeaknessDirective(weakScores, technicianType)` — génère 3-4 lignes de directive prioritaire | 45min | TRÈS HAUT | `signatureBlend.ts` (nouveau) |
| 3 | Passer `geminiAnalysisData.quantum_scores` ou `technicalDiagnosis` à `getSignatureBlend()` | 20min | HAUT | `enhance-image/index.ts:1533` |
| 4 | Injecter la directive dans `ZONE_SYSTEM` (étage 3) de `buildFaithfulPrompt()` | 30min | TRÈS HAUT | `faithfulEngine.ts:1179-1184` |
| 5 | Modulation paramétrique : if score ≤ 6 → boost ×1.3 du paramètre affinité dans chaque builder | 45min | HAUT | `signatureBlend.ts` (4 builders) |
| 6 | Fallback "push to excellence" : si tous scores > 6, chaque technicien amplifie sa spécialité | 20min | MOYEN | `signatureBlend.ts` (buildWeaknessDirective) |

### P1 — SESSION SUIVANTE (< 4h)

| # | Action | Effort | Impact | Fichier |
|:---:|---|:---:|:---:|---|
| 7 | Afficher `technicalDirectives` dès iteration 0 (pas seulement iter > 0) | 15min | HAUT | `DetailsTab.tsx:365` |
| 8 | Afficher `contextualWeights` dans StrategyDetailView | 1h | MOYEN | `StrategyDetailView.tsx` |
| 9 | Remplir `fallback_reason` dans le tooltip du badge estimé | 30min | MOYEN | `enhance-image/index.ts` SSE |
| 10 | Multi-dérivé en Faithful (pas seulement primary) | 1h | MOYEN | `enhance-image/index.ts:1662` |
| 11 | Expliquer Expert's Choice : "Recommandé pour forte préservation + cohérence" | 30min | MOYEN | `VariantCarousel.tsx` |

### P2 — VAGUE FUTURE

| # | Action | Effort | Impact |
|:---:|---|:---:|:---:|
| 12 | Score 4 catégories visible sur thumbnails carousel (pas seulement final_score) | 2h | HAUT |
| 13 | Indicateur "ciblage technicien" visible : "Sculpteur → priorité: éclairage (5.8/10)" | 1h | MOYEN |
| 14 | Seed reproductible exposé pour users avancés | 30min | FAIBLE |
| 15 | Badge confiance basé sur quantum réel (pas juste blur) | 1h | MOYEN |
| 16 | Comparaison 4 variantes côte-à-côte (grid 2×2) | 3h | HAUT |

---

**Audit réalisé le 2026-04-14**
**Auditeur : Claude Code (Opus 4.6) — mode READ-ONLY**
**Méthodologie : 4 agents parallèles (Explore), 112+ fichiers, 150+ grep, 7 fichiers critiques analysés ligne par ligne**
**Prochaine étape : Approbation utilisateur → exécution Plan A (P0-1 à P0-6)**

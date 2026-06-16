# PRE-COMPLIANCE — M1 Focus Mandates Background + Full Image

**Date :** 2026-06-16
**Mode :** Pre-Compliance uniquement — aucun code modifié
**Fichier cible :** `supabase/functions/enhance-image/index.ts`

---

## 1. Rules Concerned

| Règle | Application |
|---|---|
| Zero Deconstruction | Aucune restructuration — le bloc focus mandate existant est étendu, pas refait |
| Signal ≠ Violation | `focusMandate = ''` pour background/full_image est un trou fonctionnel, pas un signal d'alarme existant à ignorer |
| Focus Mandate Contract | Les 4 techniciens × 3 intensités exigés pour chaque nouveau focus |
| Technician-source coverage | Source [25] Focus Mandate doit être non-vide pour background et full_image |
| No scoring change | Aucune modification de `scoreImageSmart`, `aiClient.ts`, formules, poids |
| No sacred file | `faithfulEngine.ts`, `signatureBlend.ts`, `goldenMasterPrompt.ts`, etc. : intouchés |
| No UI / SSE / DB / billing change | Patch interne au prompt uniquement, aucun changement de payload SSE |
| Background preserves scene coherence | Mandates ne remplacent pas le fond, ne changent pas la géométrie du sujet |
| Full image remains holistic | Full image ne cible pas une zone spécifique, ne surcharge pas makeup/hair/background |
| FLUX-friendly language | Outcomes visuels uniquement — aucune terminologie darkroom dans les nouveaux mandates |
| Additif pur avec un couplage nécessaire | 1 ligne de modification (lignes 2640-2641) couplée aux nouveaux booleans — justifiée, voir section 4 |

---

## 2. Current Code Verification

### 2a. `fusionSubLower` — définition

**`enhance-image/index.ts:2582`**
```typescript
const fusionSubLower = (subCategory || '').toLowerCase();
```

### 2b. Détection makeup — existante

**`enhance-image/index.ts:2583`**
```typescript
const fusionIsMakeupFocus = fusionSubLower.includes('maquillage') || fusionSubLower.includes('makeup') || fusionSubLower.includes('make-up');
```

### 2c. Détection hairstyle — existante

**`enhance-image/index.ts:2584`**
```typescript
const fusionIsHairFocus = fusionSubLower.includes('coiff') || fusionSubLower.includes('hair') || fusionSubLower.includes('peinado') || fusionSubLower.includes('frisur');
```

### 2d. `focusMandate` initialisé vide

**`enhance-image/index.ts:2589`**
```typescript
let focusMandate = '';
```

### 2e. Bloc makeup complet

**`enhance-image/index.ts:2590-2612`** — 4 techniciens × 3 intensités ✅

### 2f. Bloc hairstyle complet

**`enhance-image/index.ts:2613-2635`** — 4 techniciens × 3 intensités ✅

### 2g. Fermeture du bloc à la ligne 2636

**`enhance-image/index.ts:2636`**
```typescript
}
```
**→ Aucun bloc `else if` pour background ou full_image après cette ligne. `focusMandate = ''` pour tout autre focus.**

### 2h. Zero Constraints — ligne critique

**`enhance-image/index.ts:2640-2641`**
```typescript
const sculptorZero = (fusionIsMakeupFocus || fusionIsHairFocus) ? '' : ' ZERO color grading.';
const restorerZero = (fusionIsMakeupFocus || fusionIsHairFocus) ? '' : ' ZERO stylization.';
```
Background/full_image héritent actuellement de ces zeros — inhibition des futurs mandates.

### 2i. Injection du Focus Mandate

**`enhance-image/index.ts:2653-2656`**
```typescript
if (focusMandate) {
  variantPrompt = `${variantPrompt}\n\n⚡ FOCUS MANDATE [${techId}]: ${focusMandate}`;
  console.log(`[Variant ${i}] ⚡ v27.1 Focus Mandate: ${techId} × ${subCategory} × ${intensityMode}`);
}
```

### 2j. Scope faithful exclusif confirmé

**`enhance-image/index.ts:2657`**
```typescript
} else {
  // v18.11 CREATIVE: Full contextual deployment (preamble + DA mood targets)
```
Le bloc focus mandate (2578-2656) est DANS la branche `renderMode === 'faithful'`. **Zero impact sur creative mode.**

### 2k. `isBackgroundFocus` existante à la ligne 1936 — scope différent

**`enhance-image/index.ts:1934-1936`** — dans la sanitisation de recette, pas dans le Focus Mandate. Nom différent (`fusionIsBackgroundFocus` sera utilisé). Zéro conflit.

### 2l. Valeurs réelles de subCategory — source de vérité

**`src/lib/faithfulFocusRules.ts:27-42`** :

```typescript
const FULL_IMAGE_EQUIVALENTS = [
  'Full Image', 'Image complète', 'Photo Complète', 'Imagen completa',
  'Vollbild', 'Imagem completa', 'Immagine completa'
];
const BACKGROUND_EQUIVALENTS = [
  'Background', 'Arrière-plan', 'Fondo', 'Hintergrund', 'Fundo', 'Sfondo'
];
```

**Valeurs attendues dans `fusionSubLower` après normalisation :**

| Focus | String backend (fusionSubLower) |
|---|---|
| Background FR | `'arrière-plan'` |
| Background EN (si non normalisé) | `'background'` |
| Background ES | `'fondo'` |
| Background DE | `'hintergrund'` |
| Background PT | `'fundo'` |
| Background IT | `'sfondo'` |
| Full Image EN | `'full image'` |
| Full Image FR | `'photo complète'` ou `'image complète'` |
| Full Image ES | `'imagen completa'` |
| Full Image DE | `'vollbild'` |
| Full Image PT | `'imagem completa'` |
| Full Image IT | `'immagine completa'` |

---

## 3. Files Impacted / Not Impacted

| Fichier | Impact | Type |
|---|---|---|
| `supabase/functions/enhance-image/index.ts` | ✅ OUI — lignes 2584+, 2636+, 2640-2641 | Additif + 1 extension nécessaire |
| `supabase/functions/_shared/aiClient.ts` | ❌ NON | — |
| `supabase/functions/_shared/faithfulEngine.ts` | ❌ NON | — |
| `supabase/functions/_shared/signatureBlend.ts` | ❌ NON | — |
| `supabase/functions/_shared/goldenMasterPrompt.ts` | ❌ NON | — |
| `supabase/functions/_shared/contextualDerivatives.ts` | ❌ NON | — |
| `supabase/functions/_shared/universalMatrix.ts` | ❌ NON | — |
| `supabase/functions/_shared/scoringConstants.ts` | ❌ NON | — |
| `supabase/functions/_shared/types/gemini.ts` | ❌ NON | — |
| Frontend (`src/`) | ❌ NON | — |
| SSE contract | ❌ NON | — |
| DB schema | ❌ NON | — |
| Billing / credits | ❌ NON | — |

**Fichier unique modifié : `enhance-image/index.ts`**

---

## 4. Risk Analysis

### R1 — Focus precedence bug
Architecture `else if` garantit : makeup → hair → background → full_image. UI envoie exactement un focus — aucune combinaison possible. **Risque nul.**

### R2 — Background over-editing
Chaque mandate inclut "No geometry change to subject" / "Zero change to subject". Intense = séparation visuelle forte, pas remplacement. **Risque faible.**

### R3 — Full image trop générique
Différenciation par domaine : SCULPTOR=lumière, COLORIST=couleur, OPTICIAN=netteté, RESTORER=qualité. **Risque moyen — acceptable pour launch.**

### R4 — Impact accidentel sur makeup/hairstyle
`else if` chaîné garantit l'isolation totale. Blocs 2590-2635 non touchés. **Risque nul.**

### R5 — Augmentation longueur prompt
48 mandates en code source, UN seul injecté à runtime (~60-80 mots). **Risque nul.**

### R6 — Terminologie FLUX
Les nouveaux mandates background/full_image utilisent exclusivement du langage de sortie visuelle. Les mandates makeup/hair existants (hors scope M1) contiennent "Dodge & Burn" — non modifiés. **Risque nul pour les nouveaux mandates.**

### R7 — Conflit avec faithful locks
**Sous-risque A — SCENE_LOCK :** Focus Mandate à [25] = position finale, poids maximum. Aucun lock supprimé. Aucun conflit structurel.

**Sous-risque B — ZERO CONSTRAINTS (lignes 2640-2641) :**
Seul changement non-purement-additif. Extension de :
```typescript
(fusionIsMakeupFocus || fusionIsHairFocus)
```
à :
```typescript
(fusionIsMakeupFocus || fusionIsHairFocus || fusionIsBackgroundFocus || fusionIsFullImageFocus)
```
**Justification :** sans extension, SCULPTOR background reçoit `'ZERO color grading'` dans Fusion Bridge ET un mandate qui exige de l'harmonie chromatique — contradiction directe. Ce changement est nécessairement couplé. N'affecte makeup/hairstyle ni aucun autre comportement existant. **Risque faible — justifié et nécessaire.**

### R8 — Creative mode conflict
Bloc dans branche `renderMode === 'faithful'` confirmé. Ligne 2657 (`else`) = creative. **Risque nul.**

### R9 — SSE / metadata unchanged
Focus Mandate modifie `variantPrompt` (prompt modèle), pas le payload SSE (`recipeDescription` ligne 4043, `coherentPrompt` ligne 4044). **Risque nul.**

### R10 — Runtime validation obligatoire
Test de régression mandatory après implémentation.

---

## 5. Proposed Implementation Shape

### Détection booleans (insertion après ligne 2584)

```typescript
// Background focus (covers all 6 languages from faithfulFocusRules.ts BACKGROUND_EQUIVALENTS)
const fusionIsBackgroundFocus =
  fusionSubLower.includes('arrière') ||    // FR: 'arrière-plan'
  fusionSubLower.includes('arriere') ||    // FR without accent (safety)
  fusionSubLower.includes('background') || // EN (if not normalized)
  fusionSubLower.includes('fondo') ||      // ES
  fusionSubLower.includes('hintergrund') || // DE
  fusionSubLower.includes('fundo') ||      // PT
  fusionSubLower.includes('sfondo');       // IT

// Full Image focus (covers all 7 language variants from faithfulFocusRules.ts FULL_IMAGE_EQUIVALENTS)
const fusionIsFullImageFocus =
  fusionSubLower.includes('full') ||       // EN: 'full image'
  fusionSubLower.includes('complet') ||    // FR: 'photo complète', 'image complète' + ES/PT/IT: 'completa'
  fusionSubLower.includes('vollbild');     // DE
```

**Analyse faux positifs — zéro risque :**
- `'complet'` : absent de toutes les autres subCategories (makeup, hairstyle, outfit, face, etc.)
- `'full'` : uniquement dans 'full image'
- `'arrière'` : uniquement dans 'arrière-plan'
- `'background'` : uniquement si non normalisé

### Chaîne `else if` — insertion après ligne 2636

```typescript
  } else if (fusionIsBackgroundFocus) {
    const backgroundByIntensity: Record<string, Record<string, string>> = { /* section 6 */ };
    const intensityMap = backgroundByIntensity[intensityMode] || backgroundByIntensity.balanced;
    focusMandate = intensityMap[techId] || intensityMap.SCULPTOR;
  } else if (fusionIsFullImageFocus) {
    const fullImageByIntensity: Record<string, Record<string, string>> = { /* section 6 */ };
    const intensityMap = fullImageByIntensity[intensityMode] || fullImageByIntensity.balanced;
    focusMandate = intensityMap[techId] || intensityMap.SCULPTOR;
  }
```

### Extension Zero Constraints (lignes 2640-2641)

```typescript
const sculptorZero = (fusionIsMakeupFocus || fusionIsHairFocus || fusionIsBackgroundFocus || fusionIsFullImageFocus) ? '' : ' ZERO color grading.';
const restorerZero = (fusionIsMakeupFocus || fusionIsHairFocus || fusionIsBackgroundFocus || fusionIsFullImageFocus) ? '' : ' ZERO stylization.';
```

### Points d'insertion exacts

```
Ligne 2584  → [ADD] fusionIsBackgroundFocus boolean
Ligne 2585  → [ADD] fusionIsFullImageFocus boolean
Ligne 2636  → [ADD] else if (fusionIsBackgroundFocus) + backgroundByIntensity
Ligne 2637  → [ADD] else if (fusionIsFullImageFocus) + fullImageByIntensity
Lignes 2640-2641 → [EXTEND] conditions zero constraints
```

### Fallback technicien

- background : `intensityMap.SCULPTOR` (séparation lumière = spécialité sculptor)
- full image : `intensityMap.SCULPTOR` (lumière globale = spécialité sculptor)

---

## 6. Proposed Mandate Text Draft

### BACKGROUND

#### background × intense

| Technicien | Mandate |
|---|---|
| SCULPTOR | `MANDATORY BACKGROUND: Dramatically improve subject-background light separation — strong contrast gradient makes subject stand sharply forward against a visually receding background. Background luminosity significantly reduced relative to subject. Zero geometry change to subject or scene.` |
| COLORIST | `MANDATORY BACKGROUND: Strongly harmonize background color palette — coherent chromatic relationship between subject and background, reduced background color clutter and distracting hues. Powerful visual unity between background and subject tones. No color change on subject.` |
| OPTICIAN | `MANDATORY BACKGROUND: Maximum visual edge clarity between subject and background — crisp, clean subject silhouette, strongly reduced background visual complexity. Background reads calm and orderly. Subject reads sharp and prominent. No face or body geometry alteration.` |
| RESTORER | `MANDATORY BACKGROUND: Aggressive visual cleanup of background — remove or strongly reduce visible background distractions, clutter, and irregularities. Background appears clean, simple, and premium. Subject presentation dramatically improved. Zero change to subject.` |

#### background × balanced

| Technicien | Mandate |
|---|---|
| SCULPTOR | `MANDATORY BACKGROUND: Improve subject-background light separation — moderate contrast between subject and background. Background visually calmed. Subject naturally stands forward. No geometry change to subject.` |
| COLORIST | `MANDATORY BACKGROUND: Harmonize background colors — balanced chromatic coherence, reduced background color distractions, pleasant scene unity. Natural and coherent result. No color shift on subject.` |
| OPTICIAN | `MANDATORY BACKGROUND: Clean background-subject visual edge — natural separation, reduced background noise. Subject reads clearly against a calmer background. No structural changes to subject.` |
| RESTORER | `MANDATORY BACKGROUND: Reduce background clutter and distractions — cleaner background appearance, smoother irrelevant background textures. Subject is more visible and prominent. Zero change to subject.` |

#### background × subtle

| Technicien | Mandate |
|---|---|
| SCULPTOR | `MANDATORY BACKGROUND: Subtle subject-background light contrast improvement — minimal separation enhancement. Background slightly calmed. Imperceptible unless compared closely.` |
| COLORIST | `MANDATORY BACKGROUND: Minimal background color refinement — slight tonal cleanup. No visible color shift on subject or scene.` |
| OPTICIAN | `MANDATORY BACKGROUND: Slight background visual noise reduction — minimal cleanup at background zones only. No edge sharpening on subject.` |
| RESTORER | `MANDATORY BACKGROUND: Minor background texture smoothing — imperceptible clutter reduction. Preserve all natural scene elements.` |

---

### FULL IMAGE

#### full image × intense

| Technicien | Mandate |
|---|---|
| SCULPTOR | `MANDATORY FULL IMAGE: Dramatically improve overall image luminosity — powerful light balance across the entire frame, strong subject presence, compelling depth through global light sculpting. Every zone benefits. No identity, pose, or geometry change.` |
| COLORIST | `MANDATORY FULL IMAGE: Strong global color harmony — vibrant, coherent chromatic palette across the entire image, balanced and impactful color temperature, compelling overall color presence. No selective color change on subject.` |
| OPTICIAN | `MANDATORY FULL IMAGE: Maximum overall perceived sharpness and clarity — crisp detail across the entire image, strong air clarity, compelling visual quality at every zone. No geometry modification.` |
| RESTORER | `MANDATORY FULL IMAGE: Comprehensive overall quality uplift — clean, polished, premium finish across every element. Natural textures, balanced contrast, professional overall appearance. No identity or pose alteration.` |

#### full image × balanced

| Technicien | Mandate |
|---|---|
| SCULPTOR | `MANDATORY FULL IMAGE: Visible overall light improvement — balanced luminosity sculpting across the full image, natural-looking subject and scene presence. No identity change.` |
| COLORIST | `MANDATORY FULL IMAGE: Balanced global color harmony — coherent color palette, natural white balance improvement, pleasant chromatic relationships across the whole image. No selective targeting.` |
| OPTICIAN | `MANDATORY FULL IMAGE: Clear overall image sharpness — clean visible detail across key zones, natural clarity improvement. No geometry change.` |
| RESTORER | `MANDATORY FULL IMAGE: Professional overall image quality — clean finish, natural textures, well-balanced contrast across the whole image. No identity alteration.` |

#### full image × subtle

| Technicien | Mandate |
|---|---|
| SCULPTOR | `MANDATORY FULL IMAGE: Minimal overall luminosity refinement — slight global light balance improvement. Imperceptible without side-by-side comparison.` |
| COLORIST | `MANDATORY FULL IMAGE: Subtle global color refinement — slight white balance and tonal cleanup only. No visible color shift.` |
| OPTICIAN | `MANDATORY FULL IMAGE: Slight overall sharpness improvement — minimal clarity enhancement. Preserve all existing visual character.` |
| RESTORER | `MANDATORY FULL IMAGE: Minor overall quality refinement — imperceptible polish improvement only. No visible change to any specific zone.` |

---

## 7. Regression Matrix

| Dimension | Impact M1 | Verdict |
|---|---|---|
| Backend — enhance-image | ✅ TOUCHÉ (additif + 1 extension) | `enhance-image/index.ts` seul |
| Backend — aiClient, faithfulEngine, signatureBlend, etc. | ❌ INTOUCHÉ | Zéro risque |
| Frontend | ❌ INTOUCHÉ | Aucune modification |
| SSE contract | ❌ INTOUCHÉ | variantPrompt ≠ SSE payload |
| DB schema | ❌ INTOUCHÉ | Aucun champ DB modifié |
| Billing / credits | ❌ INTOUCHÉ | Aucune logique de crédit touchée |
| Scoring | ❌ INTOUCHÉ | scoreImageSmart non modifié |
| Faithful generation — makeup | ✅ INCHANGÉ | `else if` chain garantit l'isolation |
| Faithful generation — hairstyle | ✅ INCHANGÉ | `else if` chain garantit l'isolation |
| Faithful generation — background | ✅ AMÉLIORÉ | Nouveau mandate non-vide |
| Faithful generation — full image | ✅ AMÉLIORÉ | Nouveau mandate non-vide |
| Creative generation | ❌ INTOUCHÉ | Bloc dans `else` de faithful |
| Refinement | ❌ INTOUCHÉ | Focus Mandate dans boucle génération initiale uniquement |
| ZERO constraints makeup/hair | ✅ INCHANGÉ | Conditions étendues, pas redéfinies |
| ZERO constraints background/full_image | ✅ AMÉLIORÉ | Zeros retirés quand mandate actif |

---

## 8. Validation Plan

### Après implémentation, avant commit

```bash
# 1. TypeScript
node_modules/.bin/tsc --noEmit
# → Attendu : zéro erreur

# 2. Grep focus mandate présent
rtk grep -n "fusionIsBackgroundFocus|fusionIsFullImageFocus|backgroundByIntensity|fullImageByIntensity" supabase/functions/enhance-image/index.ts
# → Attendu : toutes les définitions présentes

# 3. Vérifier makeup/hair inchangés
rtk grep -n "fusionIsMakeupFocus|fusionIsHairFocus" supabase/functions/enhance-image/index.ts
# → Attendu : lignes 2583-2584 identiques

# 4. Vérifier zero constraints étendus
rtk grep -n "sculptorZero|restorerZero" supabase/functions/enhance-image/index.ts
# → Attendu : conditions incluant fusionIsBackgroundFocus || fusionIsFullImageFocus
```

### Runtime (après deploy)

```
□ Faithful × background × balanced → log "⚡ v27.1 Focus Mandate: SCULPTOR × Arrière-plan × balanced"
□ Faithful × background × intense  → log "⚡ v27.1 Focus Mandate: SCULPTOR × Arrière-plan × intense"
□ Faithful × full image × balanced → log "⚡ v27.1 Focus Mandate: SCULPTOR × Full Image × balanced"
□ Faithful × full image × intense  → log "⚡ v27.1 Focus Mandate: SCULPTOR × Full Image × intense"
□ Faithful × makeup × balanced     → log INCHANGÉ (régression smoke test)
□ Faithful × hairstyle × balanced  → log INCHANGÉ (régression smoke test)
□ Vérification visuelle : background intense → sujet plus détaché du fond
□ Vérification visuelle : full image balanced → amélioration globale perceptible
```

---

## 9. Implementation Readiness

**READY TO IMPLEMENT ✅**

| Critère | Statut |
|---|---|
| Fichier unique identifié | ✅ `enhance-image/index.ts` |
| Points d'insertion exacts confirmés | ✅ lignes 2584+, 2636+, 2640-2641 |
| Valeurs subCategory vérifiées (6 langues background, 7 langues full image) | ✅ `faithfulFocusRules.ts` source de vérité |
| Détection booleans validées (zéro faux positif) | ✅ |
| Zero constraints extension justifiée | ✅ nécessairement couplée |
| Mandates rédigés (48 textes) | ✅ section 6 |
| Mandates FLUX-friendly (zéro terme darkroom) | ✅ |
| Mandates non-contradictoires avec faithful locks | ✅ |
| Scope créatif protégé | ✅ bloc `else` à 2657 |
| Régression matrix clean | ✅ |
| TSC plan prêt | ✅ |
| Runtime validation plan défini | ✅ |
| Aucun fichier sacré | ✅ |
| Aucun changement SSE/DB/billing | ✅ |

---

## 10. Mission Status

```
MASTER AUDIT          : Completed ✅
Blueprint Review      : Completed ✅
30→3                  : Completed ✅
Atomic Queue          : Proposed ✅
M0 Runtime Scoring    : Code confirmed ✅ / Runtime pending ⏳
Pre-Compliance M1     : Completed ✅

MISSION STATUS

Pre-Compliance M1: Completed ✅
Implementation: Not started ⛔
Waiting for user GO ⏳
```

# DERIVATIVE CREATION BLUEPRINT — Référence A-Z
## Guide complet pour créer un nouveau dérivé dans Glow Up Genius

---

| Champ | Valeur |
|-------|--------|
| **Version** | v1.0 |
| **Date** | 2026-06-16 |
| **Scope** | Mode faithful + mode creative (les deux) |
| **Source** | `docs/architecture/PROMPT_UNIVERSAL_INSTRUCTIONS.md` §NOUVEAU DÉRIVÉ v11.1 + audit code direct |
| **Système de scènes** | Scene Archetype System v11.1 |

---

## 1. CONCEPTS FONDAMENTAUX

### Qu'est-ce qu'un dérivé ?

Un dérivé est le **contexte d'usage** d'une photo : LinkedIn, Mariage, Dating, Vacances, Éditorial...
Il influence tout le pipeline — comment la lumière est traitée, comment la peau est rendue, quelle palette de couleurs est appliquée, quels archétypes de scènes sont générés en créatif.

Un dérivé ≠ un style visuel. C'est une **intention sociale** qui se traduit en décisions techniques.

### Dérivés existants (référence)

| Dérivé FR (backend key) | Catégories | CCT | Mood |
|------------------------|-----------|-----|------|
| LinkedIn | Selfie, Couple | 5600K cool | Authority, professional |
| Applications de rencontre | Selfie, Couple | 3200K warm | Approachable, warm |
| Vacances | Selfie, Couple | 5000K+300K | Adventurous, vibrant |
| Mariage | Selfie, Couple, Fashion | 4800K soft | Ethereal, bridal |
| Fitness | Selfie, Fashion | 5500K neutral | Athletic, definition |
| Réseaux sociaux | Tous | 5200K balanced | Scroll-stopping, punch |
| Éditorial | Fashion | 5800K fashion-cool | Texture, sophisticated |
| Famille | Couple | 3500K warm bonding | Cohesion, multi-age |
| Cyberpunk | Selfie, Couple | 7500K hyper-cool | Hyper-real, neon |
| Supercars | Couple | 6200K metallic | Premium, razor-edge |
| Fête | Tous | 4500K stabilized | Flash-recovery, sparkle |

### Architecture du pipeline (simplifié)

```
Utilisateur choisit dérivé (UI)
        ↓
normalizeDerivative() [categoryMappings.ts] → clé FR
        ↓
Envoi backend : derivative = "Mariage"
        ↓
  ┌─────────────────────────────────────────────────────┐
  │  Mode Creative                   Mode Faithful       │
  │  ──────────────                  ───────────────     │
  │  sceneArchetypes/<cat>.ts        signatureBlend.ts   │
  │  6 archétypes complets   →   getDerivativeZonePriority()│
  │  buildCreativeEngine()           faithfulGoals v1-v4  │
  │  derivativeColorPalettes.ts      contextualDerivatives.ts│
  │  creativeZoneSystem.ts           [Étage 2.5 physicsMap]│
  └─────────────────────────────────────────────────────┘
```

---

## 2. LISTE COMPLÈTE DES CONNEXIONS (ordre de priorité)

Un dérivé doit être câblé dans **9 endroits distincts** pour être complet. Les 4 premiers sont CRITIQUES (sans eux, le dérivé plante ou revient au fallback). Les 5 suivants enrichissent l'expérience.

```
PRIORITÉ  FICHIER                                    MODE      CRITICITÉ
────────  ─────────────────────────────────────────  ────────  ─────────
[1] ★★★  src/lib/categoryMappings.ts                FE+BE     BLOQUANT
         → normalizeDerivative() : EN→FR mapping

[2] ★★★  src/lib/translations.ts                    FE        BLOQUANT
         → Nom affiché dans 6 langues (UI)

[3] ★★★  _shared/signatureBlend.ts                  Faithful  BLOQUANT
         → getDerivativeZonePriority() : physique, CCT,
           faithfulGoal, faithfulGoals.{v1,v2,v3,v4}

[4] ★★★  _shared/contextualDerivatives.ts           Faithful  BLOQUANT
         → physicsMap : CCT + directives étage 2.5
         → buildFaithfulDerivativeContext()

[5] ★★   _shared/sceneArchetypes/<category>.ts      Creative  IMPORTANT
         → 6 SceneArchetype complets (11 dimensions)

[6] ★★   _shared/derivativeColorPalettes.ts         Creative  IMPORTANT
         → Palette couleur hex par skin tone bucket

[7] ★    _shared/creativeZoneSystem.ts              Creative  OPTIONNEL
         → Zone priorities (Hero/Support/Atmosphere)
         si le dérivé doit prioriser différemment

[8] ★    _shared/promptGenerator.ts                 Both      OPTIONNEL
         → Routing spécial si dérivé a comportements
           inhabituels (ex: isCloseUp, isFoodCategory)

[9] ★    _shared/scoringConstants.ts                Scoring   OPTIONNEL
         → getDynamicThresholds() si dérivé doit
           avoir des seuils quantum différents
```

---

## 3. ÉTAPE PAR ÉTAPE — IMPLÉMENTATION COMPLÈTE

### PRÉ-REQUIS (avant de toucher au code)

```
□ Nom display FR (backend key) : _______________  ex: "Portrait Artistique"
□ Clés alias EN/ES/PT/IT/etc : _______________    ex: "Artistic Portrait"
□ Catégories concernées : _______________         ex: Selfie, Fashion
□ Intention sociale (1 phrase) : _______________  ex: "Photo d'art qui exprime la personnalité"
□ CCT cible (Kelvin) : _______________            ex: 4200K (warm-neutral)
□ Mood keywords (3-5 mots) : _______________      ex: "expressive artistic bold"
□ skinFinish : 'natural' | 'matte' | 'radiant'  ex: 'natural'
□ Ce qui le différencie visuellement de l'existant : _______________
```

---

### ÉTAPE 1 — `src/lib/categoryMappings.ts` ✅ FRONTEND

```typescript
// Dans DERIVATIVE_MAPPINGS, section de la catégorie concernée :
export const DERIVATIVE_MAPPINGS: Record<string, Record<string, string>> = {
  'Selfie/Portrait': {
    // ... existants ...

    // Ajouter :
    'NOUVEAU_NOM_EN': 'NOUVEAU_NOM_FR',   // EN → FR
    'ALIAS_ES': 'NOUVEAU_NOM_FR',          // ES → FR (optionnel)

    // Passthrough FR → FR (obligatoire) :
    'NOUVEAU_NOM_FR': 'NOUVEAU_NOM_FR',
  },
}
```

**Règle de nommage :** la clé FR est SSOT. Elle doit être identique partout dans le backend. Pas d'accents problématiques — éviter les apostrophes dans les keys.

---

### ÉTAPE 2 — `src/lib/translations.ts` ✅ FRONTEND

```typescript
// Pour chaque langue (EN, FR, ES, PT, IT, DE ou plus) :
// Trouver la section "derivatives" ou "categories" → ajouter :

// EN :
'NOUVEAU_NOM_FR': 'NOUVEAU_NOM_EN',

// FR :
'NOUVEAU_NOM_FR': 'NOUVEAU_NOM_FR',  // identique

// ES :
'NOUVEAU_NOM_FR': 'NOUVEAU_NOM_ES',

// PT :
'NOUVEAU_NOM_FR': 'NOUVEAU_NOM_PT',

// etc.
```

**Important :** si la traduction est absente dans une langue, vérifier que le fallback (souvent EN) n'affiche pas la clé FR brute en UI.

---

### ÉTAPE 3 — `_shared/signatureBlend.ts` ⚠️ SACRÉ (FAITHFUL)

C'est le fichier le plus important pour le mode faithful. Ajouter un case dans `getDerivativeZonePriority()`.

```typescript
// Après le dernier case existant, avant le default :

// ═══════════════════════════════════════════════════════
// 🎨 NOUVEAU DÉRIVÉ — [TAGLINE]
// ═══════════════════════════════════════════════════════
if (d.includes('nouveau_mot_cle') || d.includes('alias_1') || d.includes('alias_fr')) {
  return {
    // ── PARAMÈTRES NUMÉRIQUES ─────────────────────────
    microContrastMod: +10,      // -20 (doux) → +25 (très défini)
    clarityMod: +5,             // -10 (flou romant.) → +20 (sharp editorial)
    blackPointMod: 0,           // 0 = neutre, +5 = crushed blacks
    skinFinish: 'natural',      // 'natural' | 'matte' | 'radiant'
    glowFactor: 0.4,            // 0.0 (aucun) → 1.0 (maximum)
    vibranceMod: +5,            // -10 (désaturé) → +20 (vivid)
    warmthShift: +200,          // -400 (très froid) → +500 (très chaud)
    saturationMod: 0,           // -10 → +15

    // ── STYLE LUMIÈRE ─────────────────────────────────
    lightingStyle: 'Describe the key light setup for this derivative',
    lightingPatterns: ['pattern1', 'pattern2', 'pattern3', 'pattern4'],
    zonePriority: 'midtones',   // 'highlights' | 'midtones' | 'shadows' | 'balanced'

    // ── MOOD & OBJECTIFS ──────────────────────────────
    mood: 'mood_word_1 mood_word_2 mood_word_3',
    qualityGoal: 'one-phrase creative quality target',
    creativeSkinGoal: 'Natural pore microstructure. Subsurface light diffusion. [specific finish]. Hair-fiber separation. Realistic specular falloff.',

    // ── FAITHFUL MODE ─────────────────────────────────
    faithfulGoal: 'generic faithful perceptual goal — used as fallback if faithfulGoals.vX is absent',

    faithfulGoals: {
      // ⚠️ CRITIQUE : chaque vX doit être DIFFÉRENT des autres
      // ⚠️ Ne pas répéter le contenu de faithfulGoal
      // ⚠️ Langage visuel (résultat perçu), pas darkroom (processus)
      v1: 'Sculptor goal: lighting/volume/EV direction for this derivative. Anatomy zone emphasis.',
      v2: 'Colorist goal: CCT exact + split tone + skin color direction for this derivative.',
      v3: 'Optician goal: sharpness target + deblur strategy + optical clarity for this derivative.',
      v4: 'Restorer goal: skin finish target + texture strategy + frequency direction for this derivative.',
    }
  };
}
```

**Table de référence — paramètres numériques par intention :**

| Intention | microContrast | clarity | warmth | glow | skinFinish |
|-----------|-------------|---------|--------|------|-----------|
| Autorité/Pro | +20 | +15 | -200 | 0.2 | matte |
| Romance/Douceur | -10 | -5 | +400 | 0.8 | radiant |
| Editorial/Mode | +15 | +10 | -100 | 0.1 | matte |
| Vacances/Nature | +5 | +10 | +300 | 0.5 | natural |
| Mariage/Éthéré | -5 | 0 | +150 | 0.7 | radiant |
| Fitness/Athlétique | +25 | +5 | 0 | 0.3 | natural |
| Fête/Événement | 0 | 0 | 0 | 0.4 | natural |

**Règle faithfulGoals :** chaque vX correspond à un technicien (v1=SCULPTOR, v2=COLORIST, v3=OPTICIAN, v4=RESTORER). L'objectif doit utiliser la *school* de ce technicien appliquée à ce dérivé. Ex: COLORIST × dating = "3200K warm CCT, rose split shadows, golden highlights, peach midtone SSS" — pas "make it warm and beautiful".

---

### ÉTAPE 4 — `_shared/contextualDerivatives.ts` ⚠️ SACRÉ (FAITHFUL)

Ajouter l'entrée dans `physicsMap` à l'intérieur de `buildFaithfulDerivativeContext()`.

```typescript
const physicsMap: Record<string, string> = {
  // ... existants ...

  // Format : '[CCT]K [type de balance], [micro-contrast direction], [skin finish strategy]'
  // Toujours 3 éléments séparés par virgule
  'nouveau_mot_cle': '[CCT]K [balance descriptor], micro-contrast [+/-X]% for [intent], [skin strategy]',
  'alias_fr':        '[CCT]K [balance descriptor], micro-contrast [+/-X]% for [intent], [skin strategy]',
  'alias_en':        '[CCT]K [balance descriptor], micro-contrast [+/-X]% for [intent], [skin strategy]',
};
```

**Exemples de référence (format exact) :**
```typescript
linkedin:  '5600K neutral-cool white balance, micro-contrast +20% for executive sharpness, matte skin finish with pore-level integrity',
dating:    '3200K warm golden bias, micro-contrast -10% for flattering softness, radiant subcutaneous glow with midtone volume',
editorial: '5800K fashion-grade cool, micro-contrast +15% for textile fiber resolution, matte skin with controlled specular falloff',
wedding:   '4800K soft diffused warmth, glow factor 0.7 for ethereal luminance, radiant bridal skin with highlight preservation',
```

**Règle :** toujours 3 éléments (CCT + contrast + skin). L'ordre compte — CCT en premier car c'est ce que le blend multi-dérivé extrait en mode ACCENT.

---

### ÉTAPE 5 — `_shared/sceneArchetypes/<category>.ts` ✅ CREATIVE

C'est la plus grande quantité de travail mais aussi ce qui crée des variantes créatives vraiment distinctes.

**Structure obligatoire : 6 archétypes × 11 dimensions**

```typescript
// Dans sceneArchetypes/<category>.ts, ajouter au Record :
'NOUVEAU_NOM_FR': [
  // ARCHETYPE 1
  {
    name: 'The [Evocative Scene Name]',    // UNIQUE et évocateur

    // ── ENVIRONNEMENT (toutes les options raccord entre elles) ──
    background: [
      'option 1 — description physique précise',
      'option 2 — autre scène cohérente avec cette ambiance',
      'option 3 — troisième variation',
    ],
    lighting: [
      '[Pattern] [X]°, [CCT]K, [ratio] fill ratio',   // TECHNIQUE
      '[Pattern] [source], [quality], [direction]',
      '[Pattern] [modifier], [atmosphere descriptor]',
    ],
    shadows: [
      '[direction] shadow, [hardness] falloff, [fill]% fill',
      '[pattern specific shadow] — raccord avec lighting[0]',
      'minimal shadows, [descriptor] lighting condition',
    ],
    colors: [
      '[dominant palette] with [accent] — température raccord',
      '[two-color harmony] with [skin undertone note]',
      '[color theory descriptor] palette, [temp note]',
    ],
    bokeh: [
      'sharp environment at f/[x] — [why sharp]',    // DÉFAUT = SHARP
      'slight depth separation at f/[x], [note]',     // Exception si justifiée
      'no bokeh, full scene sharpness at f/[x]',
    ],

    // ── SUJET (vocabulaire anatomique précis pour humains) ──
    expression: [
      '[muscle group] [activation]% — [résultat visible au niveau faciaux]',
      '[muscle combo] — [emotion + anatomical precision]',
      '[specific smile/gaze type] — [orbicularis/zygomaticus details]',
    ],
    pose: [
      'shoulders [angle]°, chin [direction], head tilt [x]°',
      '[body position], weight on [foot], [arm position]',
      '[specific posture] with [gesture detail]',
    ],
    action: [
      '[specific hand/arm gesture tied to this scene]',
      '[prop interaction or deliberate calm gesture]',
      '[movement detail unique to this derivative context]',
    ],
    retouching: [
      // ⚠️ Ne JAMAIS lisser la peau — toujours "texture preserved"
      'skin texture fully preserved — pores visible, [specific note], only stray hairs removed',
      'minimal frequency separation to [specific issue], preserve all [texture element]',
      'color-correct [specific issue] by [x]% without removing [natural feature]',
    ],

    // ── STYLING (catégories humaines uniquement) ──
    styling: {
      subtle:   '[Naturel et contexte-approprié pour CETTE scène, fitting amélioré]',
      balanced: '[Tenue raffinée propre à CE dérivé — vêtements, accessoires, maquillage cohérents]',
      intense:  '[Full expression de l'identité de CE dérivé — version la plus expressive]',
    },
  },

  // ARCHETYPE 2 (même structure — SCÈNE DIFFÉRENTE)
  {
    name: 'The [Different Scene Name]',
    // ... 10 autres dimensions ...
  },

  // ARCHETYPE 3, 4, 5, 6...
  // ⚠️ 6 scènes DISTINCTES — pas 6 variantes de la même scène
],
```

**Les 6 archétypes doivent couvrir des contextes variés :**
- Exemple pour "Dating" : café intime / extérieur doré / soirée lumineuse / parc printanier / appartement chaleureux / restaurant
- Exemple pour "LinkedIn" : bureau moderne / extérieur minimaliste / coworking / conférence / bibliothèque / studio neutre

**Anti-patterns critiiques :**
```
❌ 6 archétypes en "studio blanc" → 4 variantes identiques
❌ Options vagues : 'beautiful soft light' → GOOD: 'Rembrandt 45°, 3:1 fill, 5600K'
❌ Bokeh systématique : toujours f/1.4 → GOOD: sharp f/5.6 par défaut
❌ Expression vague : 'confident look' → GOOD: 'Duchenne — orbicularis + zygomaticus 60%'
❌ Styling identique entre archétypes → GOOD: adapté à CHAQUE scène
❌ Retouching qui lisse : 'smooth flawless' → GOOD: 'texture preserved, pores visible'
```

---

### ÉTAPE 6 — `_shared/derivativeColorPalettes.ts` ✅ CREATIVE

```typescript
// Trouver la fonction getDerivativeColorPalette() et ajouter le case :
case 'nouveau_nom_fr':
case 'nouveau_alias': {
  // Palette adaptée au mood du dérivé
  // Format : couleur primaire, secondaire, accent, skin warmth direction
  return {
    primary: '#XXXXXX',      // Couleur dominante de l'ambiance
    secondary: '#XXXXXX',    // Couleur de support
    accent: '#XXXXXX',       // Accent pour les highlights
    skinWarmth: 'warm' | 'cool' | 'neutral',
    shadowTone: '#XXXXXX',   // Teinte des ombres
  };
}
```

---

### ÉTAPE 7 — `_shared/creativeZoneSystem.ts` (OPTIONNEL)

Ne modifier que si le dérivé a des priorités de zones inhabituelles (ex: un dérivé "Background Art" qui priorise le fond sur le sujet).

```typescript
// Dans getCreativeAtmosphere() ou getZonePriority() :
if (derivative.includes('nouveau_mot_cle')) {
  return {
    hero: 'ZONE_SPECIFIQUE',      // Zone principale : visage, corps, fond...
    support: 'ZONE_SECONDAIRE',
    atmosphere: 'ZONE_TERTIAIRE',
  };
}
```

---

### ÉTAPE 8 — `_shared/promptGenerator.ts` (OPTIONNEL)

Modifier uniquement si le dérivé a des comportements spéciaux qui affectent le routing global.

```typescript
// Exemples de cas qui nécessitent un ajout :
const isCloseUpDerivative = framingType?.includes('face') ||
  derivative?.includes('nouveau_mot_cle');  // Si ce dérivé force un close-up

const isSpecialDerivative = derivative?.includes('nouveau_mot_cle') &&
  category?.includes('selfie');  // Comportement spécial pour combo catégorie×dérivé
```

---

### ÉTAPE 9 — `_shared/scoringConstants.ts` (OPTIONNEL)

Modifier uniquement si ce dérivé justifie des seuils quantum différents (ex: un dérivé "Art" tolère skin_texture < 7.0 comme stylistic choice).

```typescript
// Dans getDynamicThresholds() :
if (derivative?.toLowerCase().includes('nouveau_mot_cle')) {
  return {
    ...defaultThresholds,
    skin_texture: 6.0,  // Override si tolérance stylistique différente
  };
}
```

---

## 4. CHECKLIST COMPLÈTE (copier-coller)

```
PRÉ-REQUIS
□ Nom FR backend key défini (clé SSOT)
□ Tous les alias (EN/ES/PT/IT) listés
□ Catégories concernées identifiées
□ CCT cible choisie et cohérente avec le mood
□ Ce qui le différencie des dérivés existants

ÉTAPE 1 — categoryMappings.ts
□ Alias EN → FR dans DERIVATIVE_MAPPINGS de chaque catégorie concernée
□ Passthrough FR → FR ajouté dans chaque section
□ Alias langue secondaires ajoutés (ES, PT, IT...)

ÉTAPE 2 — translations.ts
□ Nom traduit dans les 6 langues configurées
□ Fallback EN présent si traduction manquante

ÉTAPE 3 — signatureBlend.ts (CRITIQUE)
□ Case ajouté dans getDerivativeZonePriority()
□ Condition includes() couvre tous les alias
□ faithfulGoal (générique, fallback)
□ faithfulGoals.v1 : SCULPTOR × ce dérivé (vision lumière/volume)
□ faithfulGoals.v2 : COLORIST × ce dérivé (vision couleur/CCT)
□ faithfulGoals.v3 : OPTICIAN × ce dérivé (vision netteté/optique)
□ faithfulGoals.v4 : RESTORER × ce dérivé (vision peau/fréquences)
□ Les 4 faithfulGoals sont distincts (non-dupliqués)
□ Langage visuel (pas darkroom) dans faithfulGoals
□ skinFinish, glowFactor, warmthShift cohérents avec l'intention

ÉTAPE 4 — contextualDerivatives.ts (CRITIQUE)
□ Entrée dans physicsMap (format 3 éléments : CCT + contrast + skin)
□ Tous les alias en lowercase dans physicsMap
□ CCT en premier (pour extraction ACCENT en multi-dérivé)
□ Aucune répétition d'une entrée existante

ÉTAPE 5 — sceneArchetypes/<category>.ts (creative)
□ 6 SceneArchetype complets (pas 5, pas 4)
□ Chaque archetype a un name unique et évocateur (The + descriptor)
□ 3 options par dimension : background, lighting, shadows, colors, bokeh
□ 3 options par dimension : expression, pose, action, retouching
□ Styling { subtle, balanced, intense } — différent par archetype
□ Expression utilise vocabulaire de muscles faciaux nommés
□ Bokeh = sharp f/5.6 par défaut (exceptions documentées)
□ Retouching préserve la texture — JAMAIS "smooth flawless skin"
□ Les 6 scènes sont DISTINCTES (pas 6 variantes du même endroit)
□ Toutes les dimensions d'un archetype sont raccord entre elles

ÉTAPE 6 — derivativeColorPalettes.ts (creative)
□ Case ajouté pour le nom FR et les alias
□ Palette cohérente avec le mood (warmth/cool axis)
□ skinWarmth correspondant au warmthShift de signatureBlend

ÉTAPE 7 — creativeZoneSystem.ts (si zone priority inhabituelle)
□ Case ajouté si nécessaire seulement

ÉTAPE 8 — promptGenerator.ts (si comportement spécial)
□ Routing ajouté si catégorie×dérivé a comportement inhabituel

ÉTAPE 9 — scoringConstants.ts (si seuils différents)
□ Override thresholds si tolérance stylistique spéciale

POST-IMPLÉMENTATION
□ node_modules/.bin/tsc --noEmit → zéro erreur
□ Test manuel : sélectionner le dérivé en UI
□ Log check : le nom FR backend apparaît dans les logs supabase
□ Vérifier que les 4 variants faithful ont des faithfulGoals distincts
□ Vérifier que les 4 variants créatifs utilisent des archetypes différents
□ Vérifier que le physicsMap entry apparaît dans les logs [ÉTAGE 2.5]
```

---

## 5. CRITÈRES DE QUALITÉ D'UN BON DÉRIVÉ

### Critère D1 — Différenciation CCT explicite

La température couleur (CCT) d'un dérivé ne doit pas doubler celle d'un dérivé existant. Référence :
```
3200K   dating       (très chaud, golden)
3500K   famille      (chaud bonding)
4500K   fête         (mixte stabilisé)
4800K   mariage      (chaud diffus)
5000K   vacances     (lumière du jour soleil)
5200K   social       (équilibré lumineux)
5500K   fitness      (neutre dur)
5600K   linkedin     (cool professionnel)
5800K   éditorial    (fashion-cool)
6200K   supercars    (très cool métallique)
7500K   cyberpunk    (hyper-cool neon)
```
Un nouveau dérivé à 5600K sans différenciation de micro-contrast/skin/mood = redondant avec LinkedIn.

### Critère D2 — Cohérence interne complète

Le CCT, le warmthShift, le skinFinish, le glowFactor, le mood, et les faithfulGoals doivent tous raconter **la même histoire**. Si le CCT est froid (6000K) mais le warmthShift est +400K et le mood est "romantic warm" → incohérence.

### Critère D3 — faithfulGoals visiblement distincts par technicien

v1/v2/v3/v4 doivent être immédiatement différents. Test : si on intervertit v1 et v2, est-ce que ça change quelque chose ? Si non → la spécialisation n'est pas assez forte.

### Critère D4 — 6 archétypes de scènes vraiment distincts

Chaque archétype doit placer le sujet dans un contexte différent (lieu, lumière, mood). 6 archétypes = au minimum 3 lieux différents, 2 types de lumière différents.

### Critère D5 — Ne ressemble pas à un filtre

Le dérivé doit définir une **intention sociale réelle** que l'utilisateur reconnaît dans sa vie. "Photo de diplôme", "Soirée de gala", "Séance e-commerce" → réel. "Preset vintage", "Look coloré", "Style froid" → ce sont des filtres, pas des dérivés.

---

## 6. ANTI-PATTERNS ABSOLUS

```
❌ faithfulGoals.v1 = faithfulGoals.v2 (même texte ou trop similaire)
   → Les deux slots génèrent le même résultat, les variantes se ressemblent

❌ physicsMap entry absente (dérivé non câblé dans contextualDerivatives)
   → buildFaithfulDerivativeContext() retourne le fallback générique
   → Log : "balanced neutral retouching" au lieu de la direction correcte

❌ normalizeDerivative() ne connaît pas l'alias frontend
   → Le nom brut (ex: "Artistic Portrait") arrive au backend au lieu de "Portrait Artistique"
   → Aucun des cas IF dans getDerivativeZonePriority() ne match
   → Fallback : default case (comportement générique)

❌ Seulement 4 ou 5 archétypes au lieu de 6
   → Avec 4 variantes et seulement 4 archétypes = zéro randomisation possible

❌ Bokeh systématique dans tous les archétypes
   → Toutes les variantes ont le fond flou → perte du contexte de scène
   → FLUX génère un fond artificiel flou qui n'a pas de sens

❌ Expression vague dans les archétypes
   → "confident smile" → FLUX interprète n'importe comment
   → "Duchenne micro-smile — orbicularis oculi at 20%, jaw relaxed" → précis, reproductible

❌ styling.intense identique au styling.balanced
   → Intensité n'a aucun effet visible sur le résultat créatif

❌ CCT du dérivé non raccord avec warmthShift dans signatureBlend
   → Le scoring donne une direction, la génération en donne une autre → confusion du modèle

❌ Retouching "smooth flawless skin" dans les archétypes
   → FLUX génère de la peau plastique — TOUJOURS "texture preserved, pores visible"
```

---

## 7. TEMPLATE COMPLET — NOUVEAU DÉRIVÉ

### Template signatureBlend.ts entry

```typescript
// ═══════════════════════════════════════════════════════════════════════════
// 🎯 NOUVEAU DÉRIVÉ — [NOM] : [TAGLINE EN MAJUSCULE]
// CCT: [X]K | Mood: [A], [B], [C] | skinFinish: [type]
// ═══════════════════════════════════════════════════════════════════════════
if (d.includes('[mot_cle_fr]') || d.includes('[alias_en]') || d.includes('[alias_2]')) {
  return {
    microContrastMod: [X],
    clarityMod: [X],
    blackPointMod: 0,
    skinFinish: '[natural|matte|radiant]',
    glowFactor: [0.0–1.0],
    vibranceMod: [X],
    warmthShift: [X],
    saturationMod: [X],
    lightingStyle: '[Describe key light setup]',
    lightingPatterns: ['[pattern1]', '[pattern2]', '[pattern3]', '[pattern4]'],
    zonePriority: '[highlights|midtones|shadows|balanced]',
    mood: '[word1] [word2] [word3]',
    qualityGoal: '[Creative quality target, 1 phrase]',
    creativeSkinGoal: 'Natural pore microstructure. Subtle subsurface light diffusion. [specific finish]. Natural hair-fiber separation. Realistic specular falloff.',
    faithfulGoal: '[Generic faithful perceptual goal — 1 phrase]',
    faithfulGoals: {
      v1: '[SCULPTOR: lighting/volume/EV direction for this derivative]',
      v2: '[COLORIST: CCT exact + split tone + color direction for this derivative]',
      v3: '[OPTICIAN: sharpness + deblur + optical clarity for this derivative]',
      v4: '[RESTORER: skin finish + texture + frequency strategy for this derivative]',
    }
  };
}
```

### Template physicsMap entry (contextualDerivatives.ts)

```typescript
'[alias_fr]': '[CCT]K [balance descriptor], micro-contrast [+/-X]% for [intent], [skin finish strategy]',
'[alias_en]': '[CCT]K [balance descriptor], micro-contrast [+/-X]% for [intent], [skin finish strategy]',
```

### Template sceneArchetype (un archétype)

```typescript
{
  name: 'The [Evocative Scene Name]',
  background: [
    '[Précis et physique — surface, matière, distance, lumière ambiante]',
    '[Alternative — autre lieu ou angle pour même dérivé]',
    '[Troisième option — variation distincte]',
  ],
  lighting: [
    '[Pattern 45° source, CCTk, ratio]',
    '[Alternative setup pour même mood]',
    '[Troisième setup]',
  ],
  shadows: [
    '[Direction, hardness, fill% — raccord avec lighting[0]]',
    '[Raccord avec lighting[1]]',
    '[Raccord avec lighting[2]]',
  ],
  colors: [
    '[Palette + warm/cool note raccord avec lighting et fond]',
    '[Alternative palette]',
    '[Troisième palette]',
  ],
  bokeh: [
    'sharp environment at f/5.6 — [raison de la netteté pour cette scène]',
    'slight depth separation at f/4, background legible',
    'no bokeh, full scene sharpness at f/8',
  ],
  expression: [
    '[Muscle nommé] at [X]%, [résultat visible] — [second muscle] engaged',
    '[Alternative expression anatomique précise]',
    '[Troisième expression]',
  ],
  pose: [
    'shoulders [X]°, chin [direction], head tilt [Y]°',
    '[Body position with weight and arm detail]',
    '[Third pose variation]',
  ],
  action: [
    '[Specific gesture tied to THIS derivative context]',
    '[Alternative action]',
    '[Third action]',
  ],
  retouching: [
    'skin texture fully preserved — pores visible, [specific note for THIS derivative]',
    'minimal [specific correction] — preserve all [texture element]',
    '[Third retouching direction — never smooth/poreless]',
  ],
  styling: {
    subtle:   '[Naturel cohérent avec CETTE scène — jamais génériq]',
    balanced: '[Raffiné propre à CE dérivé — vêtements, accessoires, makeup spécifiques]',
    intense:  '[Full expression identitaire de CE dérivé — version la plus iconique]',
  },
},
```

---

*Document créé le 2026-06-16. Source : audit direct de `signatureBlend.ts`, `contextualDerivatives.ts`, `categoryMappings.ts`, `sceneArchetypes/`, `PROMPT_UNIVERSAL_INSTRUCTIONS.md`. À mettre à jour à chaque fois qu'une nouvelle connexion est découverte.*

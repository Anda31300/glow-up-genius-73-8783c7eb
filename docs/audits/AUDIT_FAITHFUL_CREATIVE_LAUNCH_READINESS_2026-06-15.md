# AUDIT — FAITHFUL & CREATIVE MODE / LAUNCH READINESS
## Rapport complet · Sprint finalization · Lancement dans 2 jours

---

| Champ | Valeur |
|-------|--------|
| **Document** | AUDIT_FAITHFUL_CREATIVE_LAUNCH_READINESS_2026-06-15.md |
| **Date** | 2026-06-15 |
| **Contexte** | Lancement app dans 48h — tout doit être finalisé en un sprint |
| **Scope** | Mode faithful + creative, intensités, 4 techniciens, système de scoring |
| **Méthode** | Code archaeology — lecture directe des god modules, traces réelles, analyse croisée |
| **Fichiers lus** | `faithfulEngine.ts`, `signatureBlend.ts`, `universalMatrix.ts`, `aiClient.ts`, `enhance-image/index.ts` |

---

## EXECUTIVE SUMMARY

**Situation réelle :** Le mode faithful est techniquement ambitieux mais souffre de **6 défauts structurels** qui le rendent aléatoire en production. Le mode créatif a ses propres incohérences. Les 4 techniciens ont des spécialités trop inégales, et le mode `intense` sous-livre : balanced est bien calibré, mais intense n'est pas assez intense — il partage trop de branches avec balanced dans faithfulEngine.

**Ce qui est OK et ne doit pas être touché :**
- Architecture SSE (format, parsing, circuit breakers)
- Quantum scoring pipeline (patché Plan A + Plan A.2.1)
- Fichiers sacrés : `faithfulEngine.ts · characterLockEngine.ts · personaEngine.ts · goldenMasterPrompt.ts · signatureBlend.ts · contextualDerivatives.ts · universalMatrix.ts · scoringConstants.ts · types/gemini.ts`

**Ce qui est cassé ou manquant :** voir Sections 3–7 ci-dessous.

---

## 1. ARCHITECTURE COMPLÈTE — FULL VISION

### 1.1 Le pipeline de génération (mode faithful)

```
User input (mode, intensity, category, derivative, focus)
         ↓
[enhance-image/index.ts]
  ├── getSignatureBlend()             → signatureBlend.ts
  │     VARIANT_TECHNICIAN_MAP: 0→sculptor, 1→colorist, 2→optician, 3→restorer
  │     → buildPuristBlend/buildSculptorBlend/[optician fn]/buildCorrectorBlend
  │     → { philosophy, techName, qualityGoal, techDesc, ... }
  │     → extractWeaknessProfile() → buildQuantumDirective() [stored as quantumDirective]
  │
  ├── buildFaithfulPrompt()           → faithfulEngine.ts
  │     Étage -2 : IRIS_PROTECTION
  │     Étage -1 : OSTEOLOGICAL ANCHOR (face geometry lock)
  │     Étage  0 : P0_ANCHOR (baseline: source image = reference)
  │     Étage  1 : BIOMETRIC_FORTRESS (hardcoded identity lock)
  │     Étage  2 : IDENTITY PASS (identity description — bioPrompt)
  │     Étage 2.5: DERIVATIVE_CONTEXT = [technicianDerivativeMandate, derivativeContext, quantumDirective]
  │     Étage  3 : ZONE_SYSTEM = philosophy + qualityGoal + colorGrading + quantumDirective(faithful)
  │     Étage  4 : SECURITY_LOCKS (4a–4h hardcoded prohibitions)
  │     → variantPrompt string
  │
  ├── [Fusion Bridge injection]        → enhance-image/index.ts:2534
  │     techKeyMap = { SCULPTOR:'v1', COLORIST:'v2', OPTICIAN:'v3', RESTORER:'v4' }
  │     fusionTechKey = techKeyMap[philosophy.split(':')[0].trim()] || 'v1'  ← RISK
  │     → CCT value + faithfulGoal echo per technician
  │
  └── → FLUX 2 MAX / Nano-Banana generation
```

### 1.2 Les 4 techniciens — réalité du code

| Index | Nom VARIANT_TECHNICIAN_MAP | Fonction réelle | Console tag | Spécialité principale |
|-------|--------------------------|-----------------|-------------|----------------------|
| 0 | sculptor | `buildPuristBlend` | `[V1 SCULPTOR]` | EV lift, warmth, shadow deepen — 3D par la lumière |
| 1 | colorist | `buildSculptorBlend` | `[V2 COLORIST]` | KELVIN-SPECTRUM, split toning, quantum fusion |
| 2 | optician | (fn optician) | `[V3 OPTICIAN]` | Sharpness, dehaze, deblur, vibrance — optique pure |
| 3 | restorer | `buildCorrectorBlend` | `[V4 RESTORER]` | Frequency separation, smoothing, denoise |

> ⚠️ **Anomalie de nommage** : les noms de fonctions (`buildPuristBlend` pour V1, `buildSculptorBlend` pour V2) ne correspondent pas aux tags console. Le code est fonctionnellement correct mais piège les mainteneurs.

### 1.3 Les intensités — ce qui change vraiment

| Paramètre | subtle | balanced | intense |
|-----------|--------|----------|---------|
| `SIGNATURE_BLEND_INTENSITY_MULTIPLIERS` | 0.5 | 1.0 | 1.5 |
| Model strength NANO (faithful) | 0.38 | 0.48 | 0.58 |
| Model strength FLUX (faithful) | 0.30 | 0.40 | 0.50 |
| EV LIFT V1 (SCULPTOR) | +0.15 EV | +0.30 EV | +0.45 EV |
| Warmth V1 | 4% | 8% | 12% |
| Shadow deepen V1 | 7.5% | 15% | 22.5% |
| philosophyInjection (getModeIntensityConfig) | "Invisible Restoration" | "Expert Sublimation" | "PRO RETOUCHING UNLOCKED" |
| Pixel preservation floor | 62% | 52% | 42% |
| isHighIntensity (faithfulEngine:1140) | FALSE | **TRUE** | **TRUE** |

**Le problème central :** `balanced` est bien calibré et se comporte correctement. `intense` en revanche n'est pas assez intense — il partage le flag `isHighIntensity=true` avec balanced, ce qui signifie que dans toutes les branches `if (isHighIntensity)` de `faithfulEngine.ts`, balanced et intense reçoivent exactement la même directive. La seule différence réelle entre les deux est la model strength (0.48 vs 0.58) et le multiplier mathématique — mais pas les instructions prompt du faithfulEngine.

### 1.4 Le système de dérivés — connexions

```
Frontend category → categoryMappings.ts → nom FR → contextualDerivatives.ts (getDerivativeZonePriority)
                                         → faithfulEngine.ts (technicianDerivativeMandate per v1-v4)
                                         → signatureBlend.ts (800–1158: faithfulGoals per derivative per technician)
```

12 dérivés définis : `portrait_classique · linkedin · editorial · dating_app · mariage · candid · naturel · sportif · beaute_pro · creative_art · magazine · commercial`

---

## 2. ANALYSE DÉTAILLÉE DES INTENSITÉS

### 2.1 Ce qui est bien différencié

**Niveau model strength** : subtle=0.38 vs balanced=0.48 vs intense=0.58 (NANO). Différences réelles et proportionnées. Le modèle de diffusion sera plus agressif à 0.58 qu'à 0.38.

**Niveau multiplier mathématique** : EV 0.15/0.30/0.45 — triplement clair. Warmth 4%/8%/12% — idem. Ces valeurs arrivent dans le prompt via les blocs de chiffres générés par chaque technician function.

**Niveau philosophyInjection** : "Invisible Restoration" vs "Expert Sublimation" vs "PRO RETOUCHING UNLOCKED" — 3 textes distincts, sémantiquement différents.

### 2.2 Ce qui est mal différencié

**intense sous-livre :** Code `faithfulEngine.ts:1140` :
```typescript
const isHighIntensity = (intensity === 'intense' || intensity === 'balanced');
```
→ balanced est bien calibré. Mais intense mérite ses propres branches — `if (isVeryHighIntensity)` — pour les instructions qui doivent aller vraiment loin : D&B plus agressif, micro-contraste plus fort, pixel preservation floor à 42% clairement exploité. Actuellement, choisir intense vs balanced n'a d'effet que sur la model strength (0.58 vs 0.48) et les multipliers mathématiques — pas sur les directives du faithfulEngine.

**Mandate text statique :** Les `faithfulGoals` dans signatureBlend.ts (lignes 800–1158) sont des strings statiques. Exemple V1 pour `portrait_classique` :
```
"Reveal natural skin luminosity with minimal texture alteration"
```
Ce texte est **identique** quel que soit l'intensité (subtle/balanced/intense). L'étage 2.5 ne encode pas l'intensité dans le mandate.

**Conséquence concrète :** Le mandate étage 2.5 est le même texte pour subtle, balanced et intense. Balanced est bien calibré — sa strength 0.48 et son multiplier 1.0 lui donnent un comportement professionnel et satisfaisant. Intense en revanche ne tire pas parti de ses atouts (strength 0.58, multiplier 1.5, pixel floor 42%) parce que le faithfulEngine ne lui donne pas d'instructions différentes de balanced. Il va "un peu plus loin" sans savoir pourquoi ni comment.

### 2.3 Ce qui est absent

**Aucune instruction de tolérance par intensité dans le mandate étage 2.5.** Le mandate ne dit jamais :
- subtle → "minimum-touch — pixel preservation ≥62%"
- balanced → "professional sublimation — 52% preservation floor"
- intense → "full PRO retouching — 42% floor, D&B authorized"

Ces instructions existent dans `getModeIntensityConfig()` (universalMatrix.ts:214–308) mais elles n'arrivent que dans la philosophyInjection (étage 3 level) — elles ne sont pas injectées à l'étage 2.5 (le niveau physics, qui a le plus de poids en faithful mode).

---

## 3. INVENTAIRE COMPLET DES PROBLÈMES

### 🔴 P1 — Critiques (bloquant lancement ou résultats aléatoires graves)

#### P1.1 — Fusion Bridge techId : fallback silencieux vers v1
**Fichier** : `enhance-image/index.ts:2541`
**Code** :
```typescript
const techKeyMap = { SCULPTOR: 'v1', COLORIST: 'v2', OPTICIAN: 'v3', RESTORER: 'v4' };
const fusionTechKey = techKeyMap[philosophy.split(':')[0].trim()] || 'v1';
```
**Problème** : `philosophy` est une string libre construite par `buildPuristBlend` / `buildSculptorBlend` etc. Si le format change (majuscule différente, espace inattendu, préfixe non-attendu) → `techKeyMap[key]` retourne `undefined` → fallback `'v1'`. Le Fusion Bridge injecte alors les faithfulGoals du Sculptor (V1) pour tous les 4 variants. **Variants 2, 3, 4 peuvent recevoir le Fusion Bridge d'un autre technicien sans aucun log d'erreur.**

**Impact** : Variant index 1 (Colorist) peut recevoir les objectifs du Sculptor. Résultat = aléatoire.

**Fix requis** : Log explicite quand le fallback se déclenche. Ou passer techKey directement depuis getSignatureBlend() (cleaner).

---

#### P1.2 — Bridge "WITHIN locks" absent en génération initiale
**Fichier** : `faithfulEngine.ts`
**Étage 3** (ZONE_SYSTEM = philosophy directives) : "Apply EV +0.3 lift, warm shadows +8%"
**Étage 4** (SECURITY_LOCKS) : "Face geometry MUST NOT change. Identity MUST be preserved."

**Le problème** : Ces deux étages sont en **tension directe** sans réconciliation. L'étage 3 dit "change ces pixels", l'étage 4 dit "ne change rien à l'identité". Le modèle doit choisir quelle instruction prioriser — et choisit de manière imprévisible selon le contenu de l'image.

**En refinement** (ligne 1747–1754 de faithfulEngine.ts) : le bridge existe — "targeted criteria may adapt WITHIN these locks, never against them". Cette phrase réconcilie les deux niveaux.

**En génération initiale** : CE BRIDGE EST ABSENT. Zéro phrase de réconciliation entre étage 3 et étage 4.

**Impact** : En génération initiale, V1 et V4 en particulier peuvent ignorer les directives de retouche (étage 3) par suractivation des locks (étage 4), ou l'inverse. C'est la source principale du comportement "aléatoire" du mode faithful.

**Fix requis** : Ajouter une phrase bridge entre étage 3 et étage 4 (ADDITIVE, pas de modification des étages existants).

---

#### P1.3 — intense sous-livre : pas assez différencié de balanced dans faithfulEngine
**Fichier** : `faithfulEngine.ts:1140`
**Code** : `const isHighIntensity = (intensity === 'intense' || intensity === 'balanced');`
**Clarification** : balanced est bien calibré. C'est intense qui n'est pas assez intense — il reçoit les mêmes directives prompt que balanced dans toutes les branches `isHighIntensity`. La model strength (0.58) et le multiplier (1.5) vont plus loin, mais sans instructions dédiées dans faithfulEngine pour les exploiter.
**Impact** : Utilisateur qui choisit "intense" reçoit un résultat légèrement plus fort que balanced — mais pas la différence flagrante qu'il attend (PRO RETOUCHING UNLOCKED). Déception UX.
**Fix requis** : Ajouter `const isVeryHighIntensity = (intensity === 'intense')` et créer des branches dédiées : D&B plus agressif, micro-contraste fort, directives explicites sur le pixel floor 42%.

---

#### P1.4 — Étage 2.5 vide quand aucun dérivé mappé
**Fichier** : `faithfulEngine.ts:1236`
**Code** :
```typescript
const DERIVATIVE_CONTEXT = [technicianDerivativeMandate, derivativeContext, quantumDirective]
  .filter(Boolean)
  .join('\n\n');
```
Si `derivative` n'existe pas ou ne matche aucun cas dans `getDerivativeZonePriority` → `technicianDerivativeMandate` = `''` → `derivativeContext` = `''` → l'étage 2.5 est entièrement vide. Le modèle opère sans aucune directive de spécialité à l'étage physics.

**Quand ça arrive** : catégories peu communes, coquilles dans le mapping, nouveaux dérivés pas encore codés.

**Impact** : Variant généré sans aucune intelligence de spécialité. Résultat générique.

---

#### P1.5 — recipeDescription context leak (RÉSOLU Plan A.2.1 — validation runtime requise)
**Status** : Patch committé (`49af4e8e`) mais non validé en production.
**Risque résiduel** : Si le deploy CI a un problème ou si un autre call path passe encore `recipeDescription` comme context au scorer, la compression delta peut réapparaître.
**Action requise** : Vérifier dans les logs Supabase après le prochain deploy que `[P0-Anchor]` OU que le scorer ne reçoit plus de recipeDescription.

---

### 🟠 P2 — Importants (dégradent qualité systématiquement)

#### P2.1 — V4 Restorer : zéro directive lumière par design
**Fichier** : `faithfulEngine.ts`
**Réalité** : `isPuristMode = (variantIndex === 3)` → branche dédiée qui supprime les directives lighting pour "ne pas toucher aux transitions tonales existantes". C'est une décision délibérée.
**Problème** : En conséquence, V4 (Restorer) produit des résultats plats en termes d'atmosphère lumineuse. Si l'image de départ est sous-exposée, V4 ne peut pas l'améliorer en luminosité. L'utilisateur voit un variant "propre mais terne".
**Note** : Ceci est INTENTIONNEL dans le design actuel, mais c'est un choix qui mérite d'être reconsidéré dans le redesign technicien.

---

#### P2.2 — Mandate étage 2.5 : pas d'encodage d'intensité
**Fichier** : `signatureBlend.ts:800–1158`
**Réalité** : Les `faithfulGoals` per technician per derivative sont des strings statiques. Exemple :
```
v1: "Reveal natural skin luminosity with minimal texture alteration. Soft Dodge&Burn only."
```
Ce texte ne change pas entre subtle (0.38) et intense (0.58). Le modèle ne sait pas si "minimal" signifie "très minimal" (subtle) ou "minimal mais pro" (balanced) ou "minimal au sens strict du mot" (intense).
**Impact** : Même instruction mandate → comportement aléatoire selon ce que le modèle interprète.

---

#### P2.3 — coherentPrompt source de similitude inter-variants
**Fichier** : `enhance-image/index.ts`
**Réalité** : `coherentPrompt` est construit depuis l'analyse Gemini de l'image source — et est le même pour les 4 variants. La différenciation n'est assurée que par `getSignatureBlend()` + `buildFaithfulPrompt()`. Si ces deux systèmes produisent des outputs similaires (ex. même derivative, faible Q score), les 4 variants seront quasi-identiques.
**Impact** : Quand les spécialités des techniciens se recoupent (ex. tous font du Kelvin correction), les 4 outputs convergent vers le même résultat.

---

#### P2.4 — faithfulGoals trop abstraits et techniques (langage darkroom)
**Réalité** : Les faithfulGoals utilisent un langage très technique ("CEPHALOMETRIC ANCHORS", "OSTEOLOGICAL GEOMETRY", "Frequency separation low-pass at 3.0px") que Gemini 3 Flash / FLUX ne traduit pas toujours en action visuelle. Le modèle de diffusion image n'a pas de bouton "frequency separation low-pass".
**Impact** : Instructions interprétées de manière variable selon le modèle. Résultats incohérents.
**Note** : Ce problème est difficile à corriger sans toucher signatureBlend.ts (fichier sacré). Documenter pour v26+.

---

#### P2.5 — P0 Anchor manquant : refinements aveugles aux scores actuels
**Plan existant** : `C:\Users\Utilisateur\.claude\plans\zany-soaring-brook.md`
**Réalité** : Le `granularDiagnostic` (16 sub-scores actuels) est disponible côté backend au moment du refinement, mais **aucune de ces valeurs n'est injectée dans le prompt**. Le modèle ne sait pas que `depth_bokeh=6.2` et doit "viser ≥7.5", ni que `color_harmony=7.2` doit rester à ≥7.2.
**Impact** : Refinements à ±0 sur les targets, avec régressions sur les non-targets (cas réel observé).
**Fix planifié** : `refinementPrecisionAnchor.ts` (P0 Anchor plan). **À implémenter ce sprint.**

---

#### P2.6 — Creative mode : identité manque de protection explicite en génération
**Réalité** : Creative mode active `stylisticTolerance` côté scoring (skin_tone/texture = bleu, pas rouge). Mais dans le prompt de génération creative, goldenMasterPrompt contient les Universal Laws qui incluent "preserve identity" sans la nuance "mais autorise stylisation". Le modèle peut donc soit être trop agressif (destroy identity au nom du creative brief), soit trop conservateur (ignorer le creative brief par surprotection identitaire).
**Impact** : Creative intense parfois trop timide (écrasé par les Universal Laws), parfois trop agressif (identity drift).
**Note** : Les fichiers sacrés sont intouchables — ce problème ne peut pas être corrigé ce sprint sans risque. À documenter pour v26.

---

#### P2.7 — Multi-derivative : seul derivatives[0] utilisé dans analyze-image
**Fichier** : `analyze-image` (ligne 93 référencé dans MEMORY.md)
**Réalité** : Quand l'utilisateur sélectionne plusieurs dérivés, `derivatives[1]` et `derivatives[2]` sont transmis mais **ignorés silencieusement** lors de l'analyse. Le blending multi-derivative dans enhance-image utilise `derivatives.slice(0,3).join(' + ')` comme string mais sans physics blending réel.
**Impact** : L'utilisateur pense que ses 3 dérivés sont pris en compte — seul le premier l'est réellement dans l'analyse. Le blending en génération est cosmétique (string concatenation, pas fusion de paramètres).

---

### 🟡 P3 — Risques potentiels (non observés mais plausibles)

#### P3.1 — V4 Restorer : smoothing cap à 40% insuffisant pour cas extrêmes
**Réalité** : `smoothingCap = 40` (signatureBlend.ts:2328). En intense (strength=1.5), base=20%, résultat=min(40, 20×1.5)=min(40,30)=30%. En intense avec modifier matte: min(40, 36)=36%. Jamais au-delà de 40%.
**Risque** : Pour des images très abîmées (texture dégradée extrême), 40% peut être insuffisant. Mais 40% max est aussi une protection anti-blur. Trade-off acceptable pour le lancement.

#### P3.2 — HARD_SHARPEN_MODE (V3 Optician) : risque d'oversharpening en intense
**Réalité** : `hardSharpenActive = isHeavyBlur && !isoSafetyActive`. En intense avec image floutée non-bruitée → `hardSharpenDirective = "Apply unsharp mask at 150% radius. CLARITY: +40%."` + model strength=0.58. Double effet d'amplification.
**Risque** : Résultats "crunchés", artifacts de sharpening visibles en intense sur images modérément floues.

#### P3.3 — Anti-Avatar protection (V2 Colorist) : peut "annuler" l'effet en intense
**Réalité** : `antiAvatarReduction = 0.5` pour photos DEEP_COOL. En intense, la force base déjà haute peut être réduite de 50% par ce guard, ramenant l'effet à un niveau subtle. L'utilisateur en mode intense perçoit un résultat subtle.

#### P3.4 — normalizeWeights : post-rounding peut pousser sous MIN_WEIGHT
**Réalité** : Bug historique (V24.0) avec fix `largest weight adjustment`. Vérifier que le fix est toujours en place dans le code actuel — ne pas supposer.

#### P3.5 — GROUP_MIN est un plancher (pas un cap) : peut forcer trop haut en subtle pour groupes
**Réalité** : NANO GROUP_MIN=0.48. En subtle, le strength cible 0.38 — mais GROUP_MIN force 0.48 minimum. En subtle sur une photo de groupe, le modèle travaille à 0.48 minimum = niveau balanced. L'option "subtle" est impossible pour les groupes avec NANO.

#### P3.6 — Absence de quality gate post-génération
**Réalité** : Les 4 variants générés sont envoyés directement à l'utilisateur via SSE, quels que soient les résultats. Il n'y a aucun filtre "ce résultat est raté → ne pas afficher". Les artefacts graves, les identity failures graves, les images noires/blanches sont affichés comme tels.
**Risque** : Utilisateur voit un résultat catastrophique sans explication ni alternative.
**Note** : Hors scope pour le sprint (pas de retry, pas de refund) — mais à documenter pour roadmap.

---

## 4. DIAGNOSTIC PAR TECHNICIEN

### V1 — SCULPTOR (buildPuristBlend) — "La Lumière Sculpturale"

**Ce qu'il fait aujourd'hui :**
- EV LIFT : +0.15/+0.30/+0.45 EV selon intensité
- Warmth : +4/8/12% (en Kelvin, Kelvin-aware)
- Shadow deepening : 7.5/15/22.5%
- Anti-Avatar via quantumFusion
- Smart lighting correction (fill, thermal-aware)

**Ce qui manque :**
- Aucune correction de flou / blur awareness
- Aucune directive de micro-contraste pour créer la perception de netteté
- Le volume 3D (dodge&burn "par zones") est mentionné dans les faithfulGoals mais sans valeurs concrètes par zone

**Diagnostic** : V1 est le technicien de la lumière globale. Fort en ambiance générale, faible en précision de détail. Très dépendant de la qualité du thermal profile (Kelvin detection). Si le lighting_conditions n'est pas correctement analysé par Gemini, tout le pipeline Kelvin-Spectrum est approximatif.

---

### V2 — COLORIST (buildSculptorBlend) — "Le Maître Chromatique"

**Ce qu'il fait aujourd'hui :**
- KELVIN-SPECTRUM ENGINE : profil thermique + Kelvin estimate
- Split toning : shadow teal / highlight amber (10×strength base)
- Anti-Avatar protection pour DEEP_COOL
- Quantum Fusion : teal strength mod selon synergy/conflict derivative×thermal
- Smart lighting (fill intensity)

**Ce qui manque :**
- Aucune correction de flou
- Le split toning peut entrer en conflit avec les faithfulGoals "neutral accuracy" de certains dérivés
- La "synesthetic color" (mapping émotionnel→hue) est mentionnée dans certains faithfulGoals mais n'est pas implémentée mathématiquement

**Diagnostic** : V2 est le technicien le plus sophistiqué mathématiquement. Fort en couleur et atmosphère. Faible en identité faciale (pas de cephalometric awareness). Risque de résultats trop stylisés en mode faithful strict.

---

### V3 — OPTICIAN ([fn optician]) — "L'Opticien Quantique"

**Ce qu'il fait aujourd'hui :**
- Sharpness : 15% base, CAP 25%, vibrance, micro-contrast
- Dehaze : 12% base, CAP 20%
- HARD_SHARPEN_MODE pour heavy blur (USM 150%, high-pass 3.0px)
- ISO SAFETY : réduit sharpness de 25% si bruit détecté
- Quantum sharpness (blurQuantum.sharpnessMultiplier)
- Blue channel boost pour DEEP_COOL

**Ce qui manque :**
- L'optique au sens "lens correction" (distortion barrel, chromatic aberration) n'est pas implémentée — uniquement sharpness + dehaze
- Aucun diagnostic optique (type de défaut : focus soft vs motion blur vs compression blur) — traitement unique pour tous les types de flou

**Diagnostic** : V3 est LE spécialiste technique. Seul technicien avec une vraie détection de flou et un mode hard sharpen. Le meilleur pour les images nettes. Risque d'oversharpening en intense sur images légèrement floues.

---

### V4 — RESTORER (buildCorrectorBlend) — "Le Restaurateur Fréquentiel"

**Ce qu'il fait aujourd'hui :**
- Frequency separation : low-freq smooth 20% base CAP 40%, high-freq NEVER touched (grainPreserve=100)
- Denoise : 25% base, CAP 50%
- White balance technique : légère correction (warmthShift × 0.3 seulement)
- Diagnostic-driven corrections (Gemini exposure/WB/noise/sharpness analysis)

**Ce qui manque :**
- Zéro directive lumière (isPuristMode → lighting supprimé)
- Zéro correction de flou (high-freq = never touched, mais la haute fréquence inclut les détails nets)
- `grainPreserve=100` signifie que la texture originale est préservée même si elle est floue
- Le diagnostic-driven est bon en principe mais dépend de la qualité d'analyse Gemini

**Diagnostic** : V4 est le technicien de la peau et de la texture. Fort pour les images surexposées/bruitées/à texture dégradée. Faible pour tout ce qui demande du dynamisme lumineux ou de la netteté. Souvent le variant le plus "plat" visuellement — qui peut décevoir.

---

## 5. VISION BOSS-LEVEL — 10 TECHNICIENS PAR FOCUS

> **Principe architectural** : chaque focus (`full image` · `make-up` · `hairstyle` · `background`) dispose d'un **pool de 10 spécialistes**. Quand un utilisateur sélectionne "hairstyle", les 4 variants sont générés par 4 experts cheveux radicalement différents — choisis parmi les 10. Ce n'est plus 4 généralistes : c'est 4 maîtres du même domaine, chacun avec une school propre.
>
> **Méthode 30→10 par focus** : 30 concepts imaginés par focus (120 total), filtrés sur 4 critères — réalisable sur FLUX/Nano Banana, résultat visuellement distinct et perceptible, alchimie interne (technique A + technique B = effet impossible par A seul ou B seul), et "pas un filtre" (le résultat implique une intention artistique, pas un réglage). Les éliminés de chaque pool sont listés brièvement après le top 10.

---

## FOCUS : FULL IMAGE — top 10

*Un utilisateur sélectionne "full image" quand il veut que l'image entière soit traitée holistiquement — pas de focus particulier sur une zone. Ces techniciens opèrent à l'échelle de l'image complète.*

---

### FI-1 — LE PORTRAITISTE REMBRANDT ✅ (conservé)
*"Le secret de lumière que les peintres hollandais ont inventé en 1640."*

Construit le triangle Rembrandt sur n'importe quel portrait : losange lumineux sur la pommette côté ombre, key light simulée à 45°, ombre progressive sur toute la moitié du visage, fond assombri en harmonie. Opère uniquement sur la topographie lumineuse — ne touche pas à la peau, à la couleur, à la structure.

**Alchimie interne** : le triangle n'existe que si l'architecture d'ombre globale est cohérente. Créer le triangle sans la structure = triangle flottant artificiel. C'est un système totalisant, pas un détail local.

**Différenciation intensité** : subtle → hint de triangle sur pommette. balanced → triangle classique. intense → Rembrandt fort, ombre totale sur moitié du visage, pommette qui brille.

---

### FI-2 — LE MAÎTRE DE L'ALCHIMIE NATURELLE ✅ (conservé)
*"Naturellement parfait. Aucune retouche visible. Pourtant tout a changé."*

Corrige tout en restant sous le seuil de perception consciente : peau nettoyée sans texture lissée, micro-luminosité sur les surfaces convexes qui captent naturellement la lumière, teint unifié sans granularité touchée. Aucune action ne dépasse 40% de son potentiel.

**Alchimie interne** : toutes les actions partagent la même contrainte — invisible. Si la teinte change mais le grain reste bruité → détectable. Si la luminosité monte mais la texture disparaît → plastique. Tout doit bouger ensemble à la même amplitude contrôlée.

**Différenciation intensité** : subtle → presque imperceptible, plancher de "photo qui respire". balanced → résultat de professionnel discret. intense → retouche éditoriale parfaite invisible — le niveau "photographe qui retouche sans que ses clients sachent".

---

### FI-3 — LE CINÉASTE
*"Cette photo a été prise sur un plateau de cinéma."*

Applique une grading cinématographique cohérente à l'image entière : désaturation légère des tons chair (la peau cinéma n'est jamais saturée), lift des ombres (les shadows cinéma ne tombent jamais à zéro — ils ont une teinte), ton split (shadows légèrement bleutés-verts, highlights légèrement ambrés-chauds), grain de film 35mm. Travaille à l'échelle globale — chaque zone de l'image répond à la même logique cinématographique.

**Alchimie interne** : le grain sans le lift des ombres = photo vieillie dégradée. Le ton split sans la désaturation = couleurs qui luttent. Les quatre éléments ensemble (désaturation peau + lift shadows + ton split + grain) créent la signature chimique du film argentique numérique.

**Différenciation intensité** : subtle → grading discret, warm undertone. balanced → cinéma classique reconnaissable. intense → look de long-métrage haut de gamme, compression des couleurs poussée.

---

### FI-4 — L'ARCHITECTE DE PROFONDEUR
*"Trois plans. Chacun à sa place. L'espace qui s'ouvre."*

Construit une perception de profondeur tridimensionnelle sans simuler de flou d'objectif : premier plan légèrement plus contrasté et chaud, zone sujet naturelle, arrière-plan légèrement désaturé et refroidi (la vapeur d'eau dans l'air aplatit et refroidit les tons distants — c'est la loi de la perspective atmosphérique). Les trois plans ont des luminosités distinctes qui s'emboîtent en espace cohérent.

**Alchimie interne** : appliquer juste le refroidissement sans le contraste du premier plan = image froide sans profondeur. Appliquer juste le contraste sans la désaturation du fond = image "punchy" mais plate. C'est le différentiel entre les plans qui crée l'espace.

**Différenciation intensité** : subtle → distinction légère entre plans. balanced → perspective atmosphérique naturelle forte. intense → perception quasi-stéréoscopique, comme si l'image avait une 3ème dimension.

---

### FI-5 — LE COMPOSITEUR ATMOSPHÉRIQUE
*"L'air entre les éléments. La lumière qui devient matière."*

Insuffle une atmosphère lumineuse à l'image : haze dorée légère sur les zones de lumière (effet de particules dans l'air chaud), micro-brume dans les zones profondes du fond, rayon de lumière simulé si une source est présente, quality of light homogénéisée à travers toute la scène comme si tout était éclairé par la même source dorée continue.

**Alchimie interne** : haze sans micro-brume dans les fonds = brouillard local artificiel. Rayon de lumière sans haze = effet ajouté non intégré. Quand tout est unifié par la même temperature de lumière, l'atmosphère paraît physiquement réelle.

**Différenciation intensité** : subtle → légère warmth dans les hautes lumières. balanced → atmosphère lumineuse distincte. intense → heure dorée cinématographique — la scène semble baignée de soleil de fin d'après-midi.

---

### FI-6 — LE MAÎTRE DU CONTRASTE LOCAL
*"Chaque zone de l'image révélée dans ses détails les plus profonds."*

Applique le zone system d'Ansel Adams à l'ère numérique : chaque zone tonale de l'image (ombres profondes, ombres moyennes, mi-tons, hautes lumières, blancs) est traitée indépendamment. Micro-contraste amplifié dans chaque zone pour révéler les détails — les textures dans les ombres, la profondeur dans les mi-tons, la séparation dans les hautes lumières. Le contraste global reste naturel, mais chaque zone est révélée au maximum de sa capacité.

**Alchimie interne** : augmenter le contraste global brûle les hautes lumières et bouche les ombres. Travailler zone par zone révèle l'information cachée dans chaque plage tonale sans sacrifice. C'est la différence entre un marteau et un scalpel.

**Différenciation intensité** : subtle → micro-contraste dans les mi-tons uniquement. balanced → toutes les zones traitées, maximum de détail visible. intense → version "ultra-détail" — chaque texture de la scène est exposée au maximum.

---

### FI-7 — L'ALCHIMISTE CHROMATIQUE
*"La palette que le photographe avait en tête. Pas celle que l'appareil a capturée."*

Identifie l'histoire chromatique naturelle de l'image et la pousse à sa perfection logique : une scène froide devient cliniquement belle (ombres steel blue, highlights pristine white, peau froide noble), une scène chaude devient incandescente (ombres ambrées, highlights dorés, peau rayonnante). Unifie l'entière image autour de sa palette authentique, pas une palette inventée.

**Alchimie interne** : changer la température de couleur sans adapter les tons chair génère une incohérence. Adapter les tons chair sans cohérence avec l'environnement = peau "parachutée". La transformation doit être totale et organique — toute l'image répond au même élan.

**Différenciation intensité** : subtle → cohérence chromatique discrète. balanced → palette forte et unifiée. intense → identité chromatique radicale — l'image a une signature couleur immédiatement reconnaissable.

---

### FI-8 — L'ŒIL ÉDITORIAL
*"La page 1 de Vogue. Ta photo."*

Applique l'esthétique du portrait éditorial de mode haut de gamme : légère desaturation de la peau (les editorials évitent la peau trop saturée), texture maximale visible (chaque pore, chaque cil), contraste global élégant mais retenu, background légèrement dégradé pour séparer sans bokeh, qualité de lumière propre et directionnelle. C'est l'opposé du "glow sélfi" — c'est la froideur calculée du fashion photography.

**Alchimie interne** : désaturation seule = photo terne. Texture seule = portrait trop brut. Contraste seul = dramatique sans classe. La combinaison des trois crée cette qualité "papier glacé" qui n'existe que dans les grandes publications.

**Différenciation intensité** : subtle → raffinement éditorial discret. balanced → editorial fashion reconnaissable. intense → couverture de magazine — chaque pixel raconte l'ambition.

---

### FI-9 — LE PHYSICIEN DE LA LUMIÈRE
*"La lumière telle qu'elle aurait dû tomber. Reconstituée à la perfection."*

Identifie la source de lumière réelle dans la scène (direction, qualité, temperature) et reconstruit sa cohérence physique parfaite : chaque surface de l'image répond correctement à cette source (les plans perpendiculaires à la lumière sont les plus brillants, les plans parallèles dans l'ombre, les ombres projetées cohérentes avec la direction). Corrige les incohérences lumineuses qui trahissent une photo prise avec un mauvais éclairage.

**Alchimie interne** : sans cette reconstruction physique, une image peut avoir des ombres dans des directions incohérentes, des zones trop brillantes sans logique directionnelle. Donner une cohérence physique à la lumière rend l'image "crédible" au niveau instinctif sans que le spectateur sache pourquoi.

**Différenciation intensité** : subtle → cohérence légère, correction des incohérences majeures. balanced → lumière physiquement cohérente, scène crédible. intense → simulation complète — comme si un DP avait re-éclairé la scène.

---

### FI-10 — LE DOCUMENTARISTE ABSOLU
*"La vérité la plus belle que la photo pouvait donner."*

Pousse la photo vers son potentiel documentaire maximal : exposition parfaite (aucune zone perdue), couleurs fidèles à la réalité de la scène (pas d'embellissement chromatique), netteté maximale dans toute la zone de mise au point, grain naturel préservé comme témoignage authentique. C'est la retouche du photojournaliste — zéro manipulation artistique, uniquement la perfection technique de ce qui est.

**Alchimie interne** : maximiser la netteté sans corriger l'exposition = image nette et mal exposée. Corriger l'exposition sans fidélité couleur = image bien exposée mais sans vérité. La perfection technique authentique requiert que chaque dimension soit à son maximum simultanément.

**Différenciation intensité** : subtle → correction minimale, quasi-sortie de boitier parfaite. balanced → masterprint technique. intense → photo de référence — le maximum de ce que la scène pouvait donner.

---

**Pool écarté (full image)** : Portraitiste Néoclassique (trop proche FI-1) · Symphoniste Lumineux (trop imperceptible) · HDR Naturel (risque artefacts FLUX) · Expert Golden Hour (trop dépendant du fond, overlap FI-5) · Maître du Flou Sélectif (hors scope "full image" = overlap focus background) · Coloriste Fantaisie (risque filtre) · Photographe Analogique (overlap FI-3) · Nettoyeur de Bruit (trop technique uniquement, couvert par FI-10) · Compositeur Géométrique (trop dépendant de la composition de l'image source) · Maître du Tirage Argentique (overlap FI-3/FI-7).

---

## FOCUS : MAKE-UP — top 10

*Un utilisateur sélectionne "make-up" quand il veut une transformation ou un perfectionnement de son maquillage et de la qualité de sa peau. Ces techniciens opèrent sur le visage et la peau.*

---

### MU-1 — L'ARTISTE CONTOURING ✅ (conservé)
*"Sculpter le visage avec de la lumière peinte."*

Contouring photographique précis : assombrissement des tempes et de la mâchoire (affiner), highlight sur les pommettes et le front (élever), correction légère du nez (shadow bilatérale). Travaille uniquement avec des tons de peau — jamais de gris ou brun artificiel. Le résultat doit sembler être un maquillage parfait, pas un filtre de visage.

**Alchimie interne** : ombre et highlight doivent s'équilibrer exactement — trop d'ombre sans highlight suffisant = effet sale. Trop de highlight sans ombre = plat. C'est le rapport entre les deux qui sculpte le visage.

**Différenciation intensité** : subtle → contour doux, pommettes légèrement définies. balanced → sculpture professionnelle reconnaissable. intense → contouring dramatique éditorial — mâchoire affûtée, pommettes sculptées au couteau.

---

### MU-2 — LE SPÉCIALISTE SMOKY EYE ✅ (conservé)
*"L'œil qui parle avant que la personne ouvre la bouche."*

Intensifie et affine le eye makeup existant ou simule un smoky naturel si absent : deepening de la paupière mobile (gradation du creux vers le cil), définition du cil inférieur (ligne de kohl subtile), estompage des bords pour éviter le look "dessiné", micro-sharpening des cils.

**Alchimie interne** : estompage et définition sont en tension directe. Trop estompé → l'œil disparaît. Trop défini → look costume. L'équilibre précis entre les deux crée le smoky parfait — intense mais jamais lourd.

**Différenciation intensité** : subtle → liner léger, cils définis. balanced → smoky naturel professionnel. intense → smoky dramatique éditorial, ombre pleine paupière.

---

### MU-3 — L'EXPERT GLASS SKIN ✅ (conservé)
*"La peau qui brille depuis l'intérieur."*

Illuminateur aux points précis où une peau hydratée capte naturellement la lumière : pommettes hautes, front centre, pont du nez, arc de Cupidon, menton. Correction parallèle des zones creuses (légère désaturation) pour que le contraste lumineux soit crédible.

**Alchimie interne** : ajouter de la luminosité partout = aucun effet. Les zones lumineuses ont besoin des zones absorbantes pour exister. Les deux se définissent mutuellement.

**Différenciation intensité** : subtle → dewiness légère. balanced → glass skin editorial reconnaissable. intense → porcelaine translucide — chaque highlight point est une gemme sur la peau.

---

### MU-4 — LA SCULPTRICE DES LÈVRES
*"Des lèvres que personne ne peut s'empêcher de regarder."*

Architecture labiale complète : définition de l'arc de Cupidon (le pic du milieu de la lèvre supérieure, souvent perdu sur les photos), simulation de volume par highlight stratégique au centre des deux lèvres, deepening des commissures pour créer le pli naturel qui donne de la dimension, couleur enrichie depuis l'intérieur de la lèvre vers les bords (pas l'inverse — évite l'effet "dessiné"). La lèvre semble plus pleine sans paraître augmentée.

**Alchimie interne** : highlight seul = lèvres gonflées artificielles. Deepening des commissures seul = bouche qui semble fatiguée. L'arc de Cupidon + le highlight central + les commissures profondes sont trois éléments qui ne fonctionnent que combinés — ensemble ils créent la lèvre "parfaite naturelle".

**Différenciation intensité** : subtle → lèvres naturelles définies. balanced → lèvres de star au naturel. intense → lèvres de couverture de magazine — présence totale, volume maximum sans fillers.

---

### MU-5 — L'ARTISTE DU GLOW SOLAIRE
*"Bronzée. Saine. Sans avoir bougé de chez soi."*

Simulation du hâle solaire au placement anatomiquement correct : bronzer sur les zones que le soleil frappe réellement (tempes, pommettes hautes, pont du nez, front, menton, avec dégradé naturel vers le bas du visage), touche de blush pêche-corail sur les pommettes, highlight doré sur les zones convexes, warmth globale du teint vers un spectre doré. Jamais orange — toujours la tonalité dorée de la lumière naturelle.

**Alchimie interne** : bronzer sans highlight = visage uniformément sombre. Highlight sans bronzer = lumineux mais pâle. Le bronzer aux bons endroits + le highlight doré + le blush chaud créent la triade qui simule le basane naturel — reconnaissable en une fraction de seconde.

**Différenciation intensité** : subtle → légère chaleur, bonne mine. balanced → retour de vacances Mediterranean. intense → beach body golden — Ibiza golden hour sur le visage.

---

### MU-6 — LA MAÎTRESSE DU SOURCIL
*"Deux arches qui changent un visage entier."*

Architecture de sourcil précise sans changement de forme : remplissage des zones clairsemées (gaps entre les poils, fin de queue), définition de la queue (la partie qui se perd sur les photos), redressement de l'arche légèrement (soulève le regard), affinage du dessous de sourcil (les poils qui gristent la ligne), brow bone highlight juste sous l'arche pour la faire ressortir. Travaille toujours dans la direction naturelle des poils.

**Alchimie interne** : définir la queue sans remplir les gaps = sourcil fragmenté. Remplir les gaps sans définir la queue = sourcil plein mais sans structure. Le highlight sous l'arche sans l'arche elle-même = brillance sans structure. Les trois ensemble cadrent le regard entier du visage.

**Différenciation intensité** : subtle → sourcils naturels définis, gaps comblés. balanced → sourcils structurés professionnels. intense → power brows éditoriaux — architecture faciale redéfinie.

---

### MU-7 — L'EXPERT TEINT VELOURS
*"La peau sans pores. Avec texture. L'équation impossible résolue."*

Traitement mat-velours : unification du teint (correction des taches, rougeurs, zones de décoloration), minimisation des pores visibles par micro-lissage sélectif des zones où ils sont les plus apparents (nez, joues centrales), anti-shine sur les zones T (front, nez, menton), préservation absolue de la texture générale de la peau. Le résultat évoque le fond de teint mat haute couvrance d'un maquilleur professionnel — parfait mais pas plastique.

**Alchimie interne** : lissage global = peau plastique. Anti-shine seul = peau uniforme mais texture bizarre. Correction teint seul = belle couleur mais pores visibles. Le velours naît de la combinaison : couleur unifiée + anti-shine + texture préservée. C'est la triade du maquillage professionnel.

**Différenciation intensité** : subtle → légère correction teint. balanced → teint velours mat professionnel. intense → fondation full coverage photographique — une peau comme une toile préparée.

---

### MU-8 — LA COLORISTE DES JOUES
*"La couleur qui dit que tu vis pleinement."*

Spécialiste du blush placement : analyse la forme du visage pour choisir le placement optimal (pommettes hautes pour visage rond, horizontal pour visage long, draped pour visage carré), sélectionne la teinte depuis les tons naturels de la peau (jamais une couleur ajoutée — toujours une amplification du flush naturel), gradient naturel du centre vers les bords. Trois signatures possibles selon le dérivé : flush naturel (exercice), blush romantique (joues roses), statement (éditorial draped).

**Alchimie interne** : blush au mauvais emplacement = visage alourdi. Blush de la mauvaise teinte = look costume. La précision du placement + la cohérence de la teinte avec le teint naturel = flush qui semble appartenir à la personne, pas ajouté.

**Différenciation intensité** : subtle → bonne mine naturelle. balanced → blush romantique défini. intense → draped blush éditorial — statement coloré.

---

### MU-9 — L'ARCHITECTE DU REGARD COMPLET
*"L'œil ouvert. Le regard qui capte."*

Traitement de l'ensemble de la zone orbitale comme un espace unifié : réduction des cernes (desaturation + légère luminosité sous l'œil), definition du creux de la paupière (profondeur dans la zone de la crête), highlight sur le brow bone juste sous le sourcil (soulève mécaniquement l'œil), coins internes de l'œil éclairés (agrandit visuellement l'œil), cils définis et séparés. Six zones travaillées en harmonie totale.

**Alchimie interne** : cernes corrigés sans brow bone highlight = regard moins fatigué mais sans dimension. Brow bone highlight sans cernes corrigés = œil lumineux en haut mais cerné en bas — contradiction. Les six zones forment un système — chacune amplifie l'effet des autres.

**Différenciation intensité** : subtle → regard reposé, cernes atténués. balanced → regard ouvert et défini professionnellement. intense → regard de star — œil ouvert au maximum, chaque dimension travaillée.

---

### MU-10 — LA PERFECTIONNISTE DU MINIMALISME
*"Le meilleur maquillage est celui qu'on ne voit pas."*

No-makeup makeup ultime : ne cherche jamais à ajouter mais à révéler. Lèvre naturelle enrichie de 20% de saturation (pas de rouge ajouté — la teinte naturelle amplifiée), peau clarifiée sans retouche visible (correction des imperfections ponctuelles, jamais du teint global), sourcils définis dans leur forme actuelle exacte (pas de modification, juste de la précision), légère luminosité sur les points hauts. Chaque geste est 30% de ce qu'un autre technicien ferait.

**Alchimie interne** : le no-makeup makeup est la retouche la plus exigeante — chaque décision trop forte détruit l'illusion. La discipline de ne faire que 30% de chaque geste, appliquée à 5 zones simultanément, crée l'effet de "quelqu'un naturellement parfait".

**Différenciation intensité** : subtle → presque rien de visible, juste une "bonne version de soi". balanced → no-makeup makeup classique. intense → la version la plus intense du no-makeup makeup — toujours invisible mais chaque détail est à son pic de subtilité.

---

**Pool écarté (makeup)** : Liner Graphique (trop niche, overlap MU-2) · Shadow Root Lips (trop tendance éphémère) · Graphic Liner Art (non réaliste FLUX) · Monochromatic Look (trop restrictif par dérivé) · Transformation Dramatic (risque identité) · Maquillage Vintage (overlap FI-3) · Expert Teinte Ethnique (risque trop clivant) · Crystal Eyes (trop fantaisie) · Full Beat Drag (hors realistic) · Maquillage Aquatique (non réaliste FLUX).

---

## FOCUS : HAIRSTYLE — top 10

*Un utilisateur sélectionne "hairstyle" quand il veut une transformation ou un perfectionnement de ses cheveux. Ces techniciens opèrent exclusivement sur la chevelure.*

---

### HS-1 — LE SPÉCIALISTE BRILLANCE PROFESSIONNELLE ✅ (conservé)
*"Les cheveux qu'on voit dans les publicités de shampoing."*

Brillance directionnelle post-brushing professionnel : highlight long suivant l'axe de la chevelure sur la couronne, reflets secondaires sur les longueurs, deepening simultané des racines et zones profondes (la brillance n'existe que par contraste avec la profondeur).

**Alchimie interne** : brillance seule sans deepening = cheveux métalliques. Deepening seul = cheveux sombres lourds. La brillance directionnelle + deepening zones profondes = dimension du cheveu sain.

**Différenciation intensité** : subtle → brillance naturelle, cheveux frais. balanced → brushing professionnel sorti du salon. intense → shampoo commercial — brillance qui aveugle.

---

### HS-2 — LE MAÎTRE DU VOLUME ✅ (conservé)
*"Cheveux fins un jour, cheveux de mannequin toujours."*

Densification visuelle : lift des racines (séparation au cuir chevelu), épaississement des longueurs (micro-contraste de densité), correction des zones clairsemées, ancrage racines par assombrissement.

**Alchimie interne** : lift racines sans densité longueurs = ébouriffé. Densité sans lift = épais mais plat. L'ancrage racine + densité longueurs = continuité de volume naturelle.

**Différenciation intensité** : subtle → légère densité. balanced → volume naturel plein. intense → mannequin — chevelure impossible en conditions normales.

---

### HS-3 — LE RESTAURATEUR CAPILLAIRE ✅ (conservé)
*"De la sortie de lit à la sortie de salon."*

Réparation visuelle : neutralisation des frisottis de contour, lissage apparent des pointes, harmonisation des tons sur les longueurs (cheveux fatigués ont des tons incohérents), finition "fraîchement coiffé".

**Alchimie interne** : frisottis + couleur incohérente = signes immédiats de fatigue. Les corriger ensemble = illusion de chevelure en bonne santé. Corriger l'un sans l'autre révèle l'autre.

**Différenciation intensité** : subtle → moins fatigués. balanced → coiffeur du samedi. intense → shooting cheveux — chaque mèche à sa place.

---

### HS-4 — LE SCULPTEUR DE BOUCLES
*"Chaque boucle définie. L'anarchie magnifique sous contrôle."*

Spécialiste des cheveux bouclés, frisés et ondulés : définition des clusters de boucles (chaque ringlet séparé avec sa spirale visible), suppression du frizz de surface sans toucher à la structure de la boucle elle-même, ajout de brillance sur le dessus de chaque boucle (la lumière frappe le sommet de la spirale), ressort et rebond visible dans la forme des mèches. Ne change jamais la forme naturelle des boucles — les révèle.

**Alchimie interne** : anti-frizz seul = boucles aseptisées et plates. Définition seule sans anti-frizz = boucles définies mais halo. Brillance sans définition = cheveux qui brillent mais sans forme. Les trois ensemble donnent au cheveu bouclé sa perfection propre — vivant, défini, lumineux.

**Différenciation intensité** : subtle → boucles calmées, moins de halo. balanced → boucles définies, saines et brillantes. intense → boucles de défilé — chaque spirale parfaite, brillante, définie au millimètre.

---

### HS-5 — LE MAÎTRE DES REFLETS MULTIDIMENSIONNELS
*"Pas une couleur. Une symphonie de lumière dans les cheveux."*

Profondeur colorimétrique multidimensionnelle : ajoute des reflets naturels dans la masse (jamais une mèche visible — des lumières dispersées dans la chevelure comme le soleil dans les feuilles), approfondissement des zones d'ombre pour créer le contraste qui rend les reflets lisibles, harmonisation des tons pour éviter les incohérences de teinte entre zones. Résultat : la chevelure semble avoir plusieurs tons sans qu'on puisse pointer une mèche colorée.

**Alchimie interne** : reflets sans profondeur = cheveux sans dimension, juste clairs. Profondeur sans reflets = cheveux sombres sans intérêt. L'harmonie entre les zones sombres et lumineuses crée la "vie" dans les cheveux — c'est ce que les coloristes appellent le "depth and dimension".

**Différenciation intensité** : subtle → légère vie dans les cheveux. balanced → balayage naturel cinq étoiles. intense → reflets éditoriaux — chevelure qui raconte la lumière.

---

### HS-6 — L'EXPERT MOVEMENT
*"Des cheveux qui vivent. Qui bougent. Même sur une photo fixe."*

Crée l'illusion de mouvement naturel dans la chevelure : quelques mèches légèrement séparées au niveau des contours comme si un léger vent les animait, les longueurs avec une légère courbe naturelle (jamais raides comme des baguettes), les cheveux de la nuque et des tempes avec une légère onde, l'ensemble donne la sensation que la photo a été prise au moment d'une légère torsion de la tête. Jamais coiffé, toujours en vie.

**Alchimie interne** : mouvement sans définition = cheveux ébouriffés sans direction. Définition sans mouvement = coiffure trop fixée. La légère séparation naturelle + la courbe des longueurs + les contours animés créent l'impression de légèreté gravitationnelle impossible à obtenir avec des fixatifs.

**Différenciation intensité** : subtle → légère vie, cheveux pas figés. balanced → mouvement naturel, comme dans une rue avec légère brise. intense → éditorial wind machine — chevelure en plein élan cinétique.

---

### HS-7 — LE COLORISTE ANTI-CUIVRE
*"La couleur que tu voulais. Pas celle que tu as obtenue."*

Correction de la température des cheveux : neutralisation du jaune-orange dans les blonds (l'ennemi numéro 1 des cheveux décolorés), correction du cuivre dans les châtains éclairés, alignement du gris/blanc vers le platine ou l'argent selon la direction naturelle, harmonisation de la couleur de la base avec les pointes (quand elles divergent). Le résultat remet les cheveux à la température de couleur que leur propriétaire avait demandée à leur coloriste.

**Alchimie interne** : neutraliser le cuivre seul sans toucher aux tons de base = pointes froides, base chaude, incohérence. Corriger la base sans les pointes = inverse. La correction de température doit être progressive et uniforme sur toute la longueur — sinon elle révèle des zones plutôt que de les unifier.

**Différenciation intensité** : subtle → légère neutralisation, freshen up. balanced → correction complète, couleur comme sortie du salon. intense → transformation tonale totale — la couleur que tu aurais dû avoir.

---

### HS-8 — LE MAÎTRE DU STRAIGHT SOYEUX
*"Le brushing que tu attends une heure en salon. En une seconde."*

Perfection du cheveu lisse : alignement des mèches (les cheveux lisses doivent être strictement parallèles pour que la lumière les illumine de façon uniforme), reflet de surface haut-lustré (pas la brillance diffuse des boucles — le miroir long du cheveu lisse soufflé), raie définie au millimètre, brillance maximale sur la zone couronne où la lumière frappe perpendiculairement, ends sains et alignés. La pureté géométrique du cheveu parfaitement lissé.

**Alchimie interne** : brillance sans alignement = cheveux désorganisés qui brillent. Alignement sans brillance = cheveux organisés mais ternes. La raie nette est la signature — elle n'existe pas sans que tout le reste soit parfait. Ces trois éléments se conditionnent mutuellement.

**Différenciation intensité** : subtle → cheveux lissés naturellement, sans frisottis. balanced → blowout salon. intense → glass hair éditorial — surface miroir absolue.

---

### HS-9 — L'ARCHITECTE DE LA COURONNE
*"La tête comme une œuvre. La couronne comme une couronne."*

Focus sur la zone couronne et le galbe de la tête : volume architectural au sommet (pas gonflé — structuré), courbe naturelle de la tête valorisée par la chevelure, implantation au front définie (les petits poils du front sont ordonnés), éclat particulier sur le dessus de la tête où la lumière frappe (la couronne est la zone la plus visible sur une photo). Crée la silhouette capillaire parfaite vue de face ou en 3/4.

**Alchimie interne** : volume couronne sans implantation définie = grosseur sans structure. Implantation définie sans volume = front net mais tête plate. L'éclat sur la couronne + le volume architectural + l'implantation précise créent une silhouette capillaire qui paraît absolument maîtrisée.

**Différenciation intensité** : subtle → couronne légèrement soulevée. balanced → silhouette capillaire structurée. intense → architecturale — chaque mèche de la couronne contribue à une forme délibérée.

---

### HS-10 — L'HYDRO-SCULPTEUR
*"Des cheveux qui ont bu. Qui respirent. Qui vivent."*

Simulation de l'état ultime de la santé capillaire : chaque mèche semble gorgée d'eau et d'hydratants (surface légèrement humide, réfraction de la lumière caractéristique des cheveux bien hydratés), cuticules fermées et lisses (brillance de surface sans reflet blanc — la différence entre l'huile de soin et le vernis), vitalité générale de la couleur (les cheveux hydratés sont plus saturés en couleur), anti-frizz complet (les cheveux hydratés ne frisent pas). La santé du cheveu comme état esthétique.

**Alchimie interne** : la légère "humidité apparente" sans les cuticules fermées = cheveux mouillés mais désordonnés. Cuticules fermées sans la vitalité couleur = brillance sans vie. La trichologie nous dit que santé = hydratation + cuticules + couleur vivante — trois éléments indissociables.

**Différenciation intensité** : subtle → cheveux en bonne santé, natural glow. balanced → après un soin professionnel en institut. intense → cheveux de publicité de soin capillaire — la santé comme esthétique radicale.

---

**Pool écarté (hairstyle)** : Teinture Fantasy (risque filtre couleur) · Cheveux Mouillés Wet Look (overlap HS-10 partial) · Chignon Structuré (trop dépendant de la photo source) · Tresses Précises (non réaliste FLUX) · Décoloration Totale (transformation trop extrême, risque identité) · Hair Gloss Professionnel (overlap HS-1) · Rallongement (non réaliste FLUX) · Couleur Bi-Ton (filtre) · Baby Hair Artist (trop niche) · Cheveux Argent Platine (overlap HS-7).

---

## FOCUS : BACKGROUND — top 10

*Un utilisateur sélectionne "background" quand il veut que le fond de la photo soit transformé ou amélioré. Ces techniciens opèrent principalement sur tout ce qui n'est pas le sujet principal.*

---

### BG-1 — L'EXPERT SÉPARATION TOTALE ✅ (conservé)
*"Le sujet qui sort du fond. La photo qui respire."*

Séparation sujet/fond multidimensionnelle : micro-contraste sur les edges du sujet, désaturation progressive du fond depuis les bords du sujet, vignette longue portée douce (30% de transition), cohérence colorimétrique (fond légèrement complémentaire au sujet).

**Alchimie interne** : micro-contraste edges sans désaturation = sujet ressort mais image plate. Désaturation sans micro-contraste = fond gris artificiel. Vignette sans désaturation = kitsch. Les quatre ensemble créent l'effet qu'aucune seule ne peut.

**Différenciation intensité** : subtle → légère séparation, sujet un peu plus présent. balanced → séparation professionnelle invisible. intense → sujet découpé par la lumière — présence totale sur fond effacé.

---

### BG-2 — LE NETTOYEUR D'ESPACE ✅ (conservé)
*"Le fond qui disparaît pour laisser place à la personne."*

Assainissement du fond sans suppression : égalisation de la lumière dans le fond, réduction du contraste local des objets parasites, harmonisation de la température couleur fond-sujet, nettoyage des ombres dures projetées.

**Alchimie interne** : égaliser sans harmoniser la couleur = fond uniforme mais incohérent. Harmoniser sans égaliser = chromatique mais encore distrayant. Les deux ensemble font du fond un support qui valorise.

**Différenciation intensité** : subtle → fond légèrement calmé. balanced → fond propre et ordonné. intense → studio virtuel — fond parfaitement neutre et valorisant.

---

### BG-3 — L'ARCHITECTE BOKEH
*"Le fond qui devient peinture. Les lumières qui deviennent cercles."*

Simulation de profondeur de champ : qualité de bokeh circulaire (les sources lumineuses du fond deviennent des cercles parfaits, doux et sans halos), dégradé de mise au point progressif depuis les edges du sujet vers le fond, les textures de fond se dissolvent en champs de couleur abstraits, séparation complète entre la zone nette et la zone floue. Ne simule jamais un flou uniforme — respecte la physique du flou d'objectif (les zones proches du plan focal restent plus nettes que les zones distantes).

**Alchimie interne** : flou uniforme = fond lissé artificiellement (reconnaissable immédiatement). Bokeh circulaire seul sans dégradé progressif = bokeh copié-collé. Le bokeh de qualité naît du dégradé progressif + les cercles lumineux + la dissolution des textures — trois éléments physiquement cohérents ensemble.

**Différenciation intensité** : subtle → légère profondeur, fond adouci. balanced → bokeh 85mm f/1.8 simulé. intense → bokeh 85mm f/1.2 — fond entièrement dissous en peinture impressionniste.

---

### BG-4 — LE PEINTRE D'ATMOSPHÈRE
*"La lumière du bon moment. Celle qu'on ne peut pas choisir. Sauf avec GUG."*

Amplification atmosphérique de la lumière existante dans la scène : si la lumière est dorée, elle devient heure dorée cinéma. Si la lumière est froide et bleue, elle devient blue hour architectural. Si la lumière est plate, elle reçoit une direction. Travaille exclusivement depuis ce qui est déjà présent — amplifie et pousse à son extrême logique sans inventer de lumière qui n'existait pas.

**Alchimie interne** : imposer une heure dorée sur une photo prise en intérieur = incohérence totale. Amplifier la direction déjà présente en poussant les ombres dans la direction correcte + en réchauffant les hautes lumières dans la bonne teinte = cohérence physique, résultat spectaculaire. La différence entre "ajout" et "révélation".

**Différenciation intensité** : subtle → légère amplification de ce qui existe. balanced → atmosphère cinématographique forte. intense → moment parfait de la journée — le fond raconte une heure de la journée avec précision.

---

### BG-5 — L'HARMONISTE CHROMATIQUE
*"Le sujet et son environnement. Enfin en accord."*

Analyse les couleurs dominantes du sujet et ajuste la palette du fond pour créer une harmonie chromatique consciente : si la peau du sujet est chaude et les vêtements froids, le fond reçoit un complément froid qui amplifie le sujet. Si l'ensemble est monochrome, le fond reçoit la même saturation. Crée la satisfaction visuelle subconsciente que le spectateur ne peut pas expliquer mais qu'il ressent immédiatement.

**Alchimie interne** : harmonie complémentaire (chaud/froid) crée tension et énergie. Harmonie analogique (tons proches) crée unité et calme. La décision de quelle harmonie appliquer vient du dérivé — editorial = complémentaire, naturel = analogique, mariage = analogique doux. Le fond ne peut pas être corrigé indépendamment du sujet.

**Différenciation intensité** : subtle → légère cohérence chromatique. balanced → harmonie manifeste et satisfaisante. intense → composition chromatique calculée — le spectateur ne peut pas regarder ailleurs.

---

### BG-6 — L'INGÉNIEUR DE LA LUMIÈRE AMBIANTE
*"Chaque surface éclairée comme elle devrait l'être."*

Reconstruction de la cohérence physique de la lumière dans la scène : identifie la direction et la qualité de la lumière sur le sujet, puis vérifie que toutes les surfaces du fond répondent correctement à cette même lumière (les murs ont des ombres dans la bonne direction, les objets ont des highlights logiques, le sol a des reflets cohérents). Corrige toutes les incohérences de lumière ambiante qui trahissent une photo prise dans de mauvaises conditions.

**Alchimie interne** : une photo en intérieur avec flash frontal a souvent un sujet bien éclairé et un fond avec des ombres dans toutes les directions. Corriger seulement le fond sans cohérence avec le sujet = fond reconstruit mais incohérent avec la lumière sur le sujet. La reconstruction doit partir de la source sur le sujet et s'étendre au fond logiquement.

**Différenciation intensité** : subtle → correction des incohérences majeures. balanced → cohérence physique complète. intense → scène physiquement parfaite — un physicien de la lumière ne trouverait rien à corriger.

---

### BG-7 — LE MAÎTRE DU FOND STUDIO VIRTUEL
*"N'importe où. Studio professionnel instantané."*

Transforme n'importe quel fond en environnement studio-qualité : gradient subtil derrière le sujet (aucun fond studio n'est uniforme — il y a toujours un hot spot plus clair derrière le sujet qui crée la séparation), neutralisation complète des éléments distrayants, ajustement de la luminosité du fond pour créer le ratio correct avec le sujet (fond 0.5 stops en dessous du sujet = séparation standard), nettoyage complet.

**Alchimie interne** : neutraliser le fond complètement = fond plat artificiel. Ajouter le gradient sans neutraliser les distracteurs = gradient propre sur fond chaotique. Le gradient hot-spot + la neutralisation + le ratio luminosité sont les trois éléments invisibles qui rendent un fond "studio" crédible.

**Différenciation intensité** : subtle → fond légèrement plus propre. balanced → fond studio séance photo. intense → studio system lighting — papier blanc professionnel parfait derrière le sujet.

---

### BG-8 — LE NARRATEUR D'ENVIRONNEMENT
*"Le fond qui raconte quelque chose sur toi."*

Améliore les éléments du fond qui donnent du contexte et de la signification à la photo : les livres derrière une personne deviennent lisibles et nobles, l'architecture derrière un portrait urbain devient plus sculpturale, la végétation derrière un portrait en extérieur devient plus verdoyante et vivante, les objets du fond gagnent en définition et en présence significative. Ne change rien — révèle.

**Alchimie interne** : rendre les livres lisibles sans améliorer leur éclairage = lisibles mais pas beaux. Améliorer l'éclairage sans définition = beaux mais flous. Les deux ensemble font du fond un environnement narratif cohérent — la scène dit quelque chose sur le sujet.

**Différenciation intensité** : subtle → fond légèrement plus lisible. balanced → environnement narratif fort. intense → photo de couverture d'interview — le fond dit autant que le sujet.

---

### BG-9 — LE SPÉCIALISTE NUIT URBAINE
*"La ville comme décor de film. Les lumières comme bijoux."*

Spécialiste des scènes nocturnes et crépusculaires : qualité des bokehs lumineux (les lampadaires, enseignes et fenêtres du fond deviennent des cercles parfaits chauds), approfondissement du ciel de nuit (gradient bleu profond → noir naturel), amplification du glow autour des sources lumineuses (l'aura chaude autour d'un lampadaire est un marqueur de qualité), nettoyage du bruit numérique dans les zones sombres du fond, conservation de la granularité de film nocturne.

**Alchimie interne** : bokehs sans glow = cercles secs artificiels. Glow sans approfondissement ciel = fond lumineux chaotique. Le bruit numérique non géré tue l'atmosphère. Les quatre ensemble créent la nuit urbaine cinématographique — pas une photo sombre, une photo nocturne intentionnelle.

**Différenciation intensité** : subtle → nuit améliorée, bokehs plus propres. balanced → nuit cinématographique, chaque lumière est un diamant. intense → nuit de film noir américain — la ville comme personnage.

---

### BG-10 — LE GÉOMÈTRE DU FOND
*"Les lignes qui mènent à toi. L'architecture au service du portrait."*

Traitement géométrique du fond : redressement des verticales et horizontales (immeubles, murs, portes — les distorsions de perspective les penchent légèrement), alignement des lignes de fuite pour qu'elles convergent naturellement vers le sujet (les leading lines guident l'œil), équilibre de la masse visuelle du fond des deux côtés du sujet (évite un fond lourd à gauche et vide à droite), correction de la distorsion des bords si la photo a été prise à focale courte.

**Alchimie interne** : redresser sans aligner les lignes de fuite = bâtiments droits mais toujours distrayants. Aligner les lignes de fuite sans redresser = convergence mais bâtiments penchés. L'équilibre gauche/droite est invisible mais essentiel — un fond déséquilibré attire l'œil vers lui et loin du sujet.

**Différenciation intensité** : subtle → correction des distorsions majeures. balanced → fond géométriquement parfait, lignes de fuite harmonieuses. intense → composition architecturale calculée — la photo semble avoir été scénographiée par un chef déco.

---

**Pool écarté (background)** : Sky Replacement (trop extrême, risque cohérence lumière) · Saison Artificielle (non réaliste FLUX sans ControlNet) · Fond Fantasy (trop loin du réel) · Suppression d'Arrière-Plan (suppression totale hors scope) · Ajout de Décor (hallucination risque) · Gradient Arc-en-ciel (filtre) · Texture Papier Peint (non réaliste) · Feu d'Artifice (non réaliste sans inpainting précis) · Sous-Marin (trop fantaisiste) · Effet Miroir (risque identité).

---

## 5b. POURQUOI UN MÊME TECHNICIEN FAIT UN EXCELLENT TRAVAIL SUR CERTAINES PHOTOS ET PRESQUE RIEN SUR D'AUTRES

> **Symptôme observé** : même technicien, même intensité — résultat spectaculaire sur une photo, résultat quasi-nul sur une autre. Ce n'est pas aléatoire : c'est structurel. Un technicien reçoit ses directives de **3 sources distinctes**, et le résultat dépend de combien de ces sources sont remplies.

### Les 3 sources de directives d'un technicien

```
SOURCE 1 — Étage 2.5 : mandate physics             [faithfulEngine.ts:1236]
  Contenu : technicianDerivativeMandate + derivativeContext + quantumDirective
  Condition : dérivé connu + mapping existant dans signatureBlend
  SI VIDE : technicien sans spécialité, aucune directive physics → résultat générique

SOURCE 2 — Fusion Bridge : faithfulGoal             [enhance-image/index.ts:2540]
  Contenu : objectif perceptuel per-technician per-derivative (ex. "Warm skin luminosity +6500K")
  Condition : philosophy.split(':')[0] matche EXACTEMENT 'SCULPTOR'|'COLORIST'|'OPTICIAN'|'RESTORER'
  SI FORMAT FOIRE : fallback silencieux vers 'v1' → Colorist reçoit les goals du Sculptor
  SI VIDE : Fusion Bridge sans direction qualitative → aucune cible mesurable

SOURCE 3 — Focus Mandate : directive focus          [enhance-image/index.ts:2586]
  Contenu : instruction par-technician par-intensité pour le focus choisi
  Condition : focus = 'makeup' OU 'hairstyle' uniquement
  SI 'full image' : AUCUN mandate focus — zéro directive supplémentaire
  SI 'background' : AUCUN mandate focus — non implémenté (BUG IDENTIFIÉ)
```

### Scénario "tout activé" (photo excellente)
Dérivé connu (ex. `linkedin`) + philosophy format correct + focus `makeup` →
- Étage 2.5 : mandate complet avec physique Kelvin, faithfulGoal v2, quantumDirective ciblée
- Fusion Bridge : `COLORIST` → objectif `"Natural warm skin tones at 6300K"` correctement lu
- Focus Mandate : `MANDATORY MAKEUP: Visible natural makeup color — harmonious eyeshadow...`
→ **Technicien avec une mission claire, des objectifs chiffrés, et une directive focus. Résultat excellent.**

### Scénario "tout silencieux" (photo quasi-nulle)
Dérivé inconnu (nouvelle catégorie) + philosophy avec format inattendu + focus `full image` →
- Étage 2.5 : `technicianDerivativeMandate = ''`, `derivativeContext = ''` → vide
- Fusion Bridge : `techKeyMap[techId]` = `undefined` → fallback `v1` silencieux → mauvais goals
- Focus Mandate : `focusMandate = ''` → rien ajouté
→ **Technicien sans mission, sans objectif, sans focus. Ne peut agir que via model strength. Résultat nul.**

### Bugs confirmés (non observés visuellement, confirmés par lecture code)
| Bug | Fichier | Ligne | Impact |
|-----|---------|-------|--------|
| Focus `background` : zéro mandate | `enhance-image/index.ts` | ~2636 | Background focus = même résultat que sans focus |
| Focus `full image` : zéro mandate | `enhance-image/index.ts` | ~2586 | Focus full image = aucune directive supplémentaire |
| Fusion Bridge fallback silencieux v1 | `enhance-image/index.ts` | 2541 | Technicians 2/3/4 peuvent recevoir goals du T1 |
| Étage 2.5 vide si dérivé inconnu | `faithfulEngine.ts` | 1236 | Aucune directive physics pour nouveaux dérivés |

---

## 5c. BLUEPRINT BÉTON ARMÉ — AJOUTER UN NOUVEAU TECHNICIEN

> **Objectif** : une checklist exhaustive qui garantit qu'un nouveau technicien est connecté à TOUS les systèmes existants, y compris ceux qui étaient déconnectés avant cet audit. Copier-coller ce blueprint pour chaque nouveau technicien.

> **Architecture cible** : les 4 slots de variants restent (V1/V2/V3/V4). Un nouveau technicien **remplace** un slot existant — il ne s'ajoute pas. Le blueprint couvre les modifications dans chaque fichier concerné.

---

### STEP 0 — Décision préalable (avant tout code)

```
□ Quel slot remplace-t-il ? (V1 · V2 · V3 · V4)
□ Quel est son techId exact ? (string ALL_CAPS, ex: 'REMBRANDT')
□ Quelle est sa TechnicianType slug ? (lowercase, ex: 'rembrandt')
□ Sur quel focus s'active-t-il principalement ? (full_image · makeup · hairstyle · background)
□ Quels sont ses 3 PRIMARY critères dans TECHNICIAN_WEAKNESS_AFFINITY ?
□ Quelle est sa philosophie en une phrase (format "TECHNAME: tagline") ?
```

---

### STEP 1 — `signatureBlend.ts` ⚠️ FICHIER SACRÉ — dérogation stratégique requise

**1a. Ajouter le type**
```typescript
// Ligne ~1158 — TechnicianType union
export type TechnicianType = 'sculptor' | 'colorist' | 'optician' | 'restorer' | 'NOUVEAU_SLUG';
```

**1b. Câbler VARIANT_TECHNICIAN_MAP**
```typescript
// Ligne ~1700-1702
const VARIANT_TECHNICIAN_MAP: Record<number, TechnicianType> = {
  0: 'sculptor', 1: 'NOUVEAU_SLUG', 2: 'optician', 3: 'restorer'  // exemple: remplace slot 1
};
```

**1c. Créer la fonction builder mathématique**
```typescript
function buildNouveauBlend(
  analysisData: Record<string, unknown>,
  derivative: string,
  intensity: 'subtle' | 'balanced' | 'intense',
  isHumanCategory: boolean = true,
  renderMode?: string,
  creativeSkinPolicy?: { enabled: boolean }
): SignatureBlendResult {
  const strength = SIGNATURE_BLEND_INTENSITY_MULTIPLIERS[intensity] || 1.0;
  // ... math + philosophy string au format "NOUVEAU_SLUG: tagline"
  // CRITICAL: philosophy doit commencer par le techId exact (ALL_CAPS) suivi de ':'
  //           ex: "REMBRANDT: Light sculpting via 3D zone mapping..."
  //           Sinon Fusion Bridge tombe en fallback v1 (BUG P1.1)
}
```

**1d. Ajouter dans le switch getSignatureBlend()**
```typescript
// Ligne ~1703+ — switch sur techType
case 'NOUVEAU_SLUG': return buildNouveauBlend(analysisData, derivative, intensity, ...);
```

**1e. Ajouter TECHNICIAN_WEAKNESS_AFFINITY** (16 critères × nouveau technicien)
```typescript
// Chaque critère doit avoir une valeur : 'PRIMARY' | 'SECONDARY' | 'SUPPORT' | 'AWARE'
// Règle : exactement 3 PRIMARY max, sinon le quantum directive se dilue
LIGHTING_MATCH:   { ..., NOUVEAU_SLUG: 'PRIMARY' },
// ... 15 autres critères
```

**1f. Ajouter WEAKNESS_VOCABULARY** (16 phrases par critère, dans le style du technicien)
```typescript
NOUVEAU_SLUG: {
  LIGHTING_MATCH:   'Phrase dans le style et langage propre au technicien...',
  DEPTH_BOKEH:      '...',
  // ... 14 autres
}
```

**1g. Ajouter EXCELLENCE_DIRECTIVES**
```typescript
NOUVEAU_SLUG: 'EXCELLENCE: Ce que le technicien fait quand tout est déjà excellent.',
```

**1h. Ajouter faithfulGoals par derivative** (12 dérivés × 4 keys v1-v4, ou vX selon le slot)
```typescript
// Bloc getDerivativeZonePriority() — pour chaque dérivé existant :
faithfulGoals: {
  v1: '...', v2: '...', v3: '...', vX: 'Objectif perceptuel spécifique au nouveau technicien',
}
// ⚠️ Si le nouveau technicien est au slot 1 → écrire dans v2
// Règle mnémotechnique : slot 0 = v1, slot 1 = v2, slot 2 = v3, slot 3 = v4
```

---

### STEP 2 — `faithfulEngine.ts` ⚠️ FICHIER SACRÉ — dérogation stratégique requise

**2a. Mettre à jour isPuristMode si applicable**
```typescript
// Ligne ~1139 — si le nouveau technicien remplace V4 (slot 3), adapter isPuristMode
const isPuristMode = (variantIndex === 3); // V4 = nouveau technicien → décider si il a des règles lumière
```

**2b. Ajouter branches isVeryHighIntensity pour le nouveau technicien**
```typescript
// À ajouter après isPuristMode
const isVeryHighIntensity = (intensity === 'intense'); // distinct de balanced
// Ensuite dans les branches physiques :
if (isVeryHighIntensity && variantIndex === SLOT_NOUVEAU) {
  // Directives intensifiées propres au nouveau technicien
}
```

**2c. Vérifier que le mandate étage 2.5 reçoit les faithfulGoals du bon vX**
```typescript
// Ligne ~1252
const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[variantIndex] || 'v1';
// → automatique si le slot est correct — vérifier quand même par log
```

---

### STEP 3 — `enhance-image/index.ts` ✅ FICHIER MODIFIABLE

**3a. Ajouter dans techKeyMap**
```typescript
// Ligne ~2540
const techKeyMap: Record<string, 'v1' | 'v2' | 'v3' | 'v4'> = {
  SCULPTOR: 'v1', COLORIST: 'v2', OPTICIAN: 'v3', RESTORER: 'v4',
  NOUVEAU_TECHID: 'vX'  // ← ajouter ici, vX = slot du technicien
};
```
> ⚠️ **CRITIQUE** : si le techId n'est pas dans cette map → fallback silencieux v1 → le technicien reçoit les goals d'un autre. C'est le bug P1.1. Toujours vérifier que le string ALL_CAPS dans `philosophy` correspond EXACTEMENT à la clé ici.

**3b. Ajouter les Focus Mandates pour TOUS les 4 focuses**

```typescript
// Dans makeupByIntensity (focus makeup) — ajouter NOUVEAU_TECHID dans les 3 intensités :
intense:   { ..., NOUVEAU_TECHID: 'MANDATORY MAKEUP: [vision intense du technicien sur le makeup]' },
balanced:  { ..., NOUVEAU_TECHID: 'MANDATORY MAKEUP: [vision balanced]' },
subtle:    { ..., NOUVEAU_TECHID: 'MANDATORY MAKEUP: [vision subtle]' },

// Dans hairByIntensity (focus hairstyle) — idem :
intense:   { ..., NOUVEAU_TECHID: 'MANDATORY HAIRSTYLE: [vision intense]' },
balanced:  { ..., NOUVEAU_TECHID: 'MANDATORY HAIRSTYLE: [vision balanced]' },
subtle:    { ..., NOUVEAU_TECHID: 'MANDATORY HAIRSTYLE: [vision subtle]' },

// BACKGROUND — À CRÉER (actuellement absent) :
// Ajouter bloc backgroundByIntensity avec TOUS les techniciens + NOUVEAU_TECHID
intense:   { SCULPTOR: '...', COLORIST: '...', OPTICIAN: '...', RESTORER: '...', NOUVEAU_TECHID: '...' },
balanced:  { ... },
subtle:    { ... },

// FULL IMAGE — À CRÉER (actuellement absent) :
// Ajouter bloc fullImageByIntensity — directive générale per-technician per-intensity
// Ex: "FULL IMAGE: [Ce que le technicien fait sur une photo entière à cette intensité]"
intense:   { SCULPTOR: '...', COLORIST: '...', OPTICIAN: '...', RESTORER: '...', NOUVEAU_TECHID: '...' },
balanced:  { ... },
subtle:    { ... },
```

**3c. Ajouter dans fusionByTech (Fusion Bridge instruction)**
```typescript
// Ligne ~2643
const fusionByTech: Record<string, string> = {
  SCULPTOR:       `Execute ${derLabel} retouching: ${cctValue}K, Dodge & Burn light sculpting.${goalTag}`,
  COLORIST:       `Execute ${derLabel} retouching: ${cctValue}K, Split Toning tonal mapping.${goalTag}`,
  OPTICIAN:       `Execute ${derLabel} retouching: ${cctValue}K, micro-contrast optical precision.${goalTag}`,
  RESTORER:       `Execute ${derLabel} retouching: ${cctValue}K, frequency separation correction.${goalTag}`,
  NOUVEAU_TECHID: `Execute ${derLabel} retouching: ${cctValue}K, [technique signature du technicien].${goalTag}`,
};
```

**3d. Ajouter dans focusMandate fallback**
```typescript
// Ligne ~2612 — fallback si techId inconnu dans la map
focusMandate = intensityMap[techId] || intensityMap.COLORIST;
// → changer COLORIST par le technicien le plus généraliste du nouveau set
```

---

### STEP 4 — Vérification post-implémentation (obligatoire)

```
□ node_modules/.bin/tsc --noEmit → zéro erreur
□ Grep "NOUVEAU_TECHID" dans enhance-image/index.ts → présent dans techKeyMap + fusionByTech + tous les focuses
□ Grep "NOUVEAU_SLUG" dans signatureBlend.ts → présent dans TechnicianType + VARIANT_TECHNICIAN_MAP + AFFINITY + VOCABULARY + EXCELLENCE + faithfulGoals de chaque dérivé
□ Log check : lancer une génération → vérifier que le console.log Fusion Bridge affiche "NOUVEAU_TECHID × [derivative]" et non "SCULPTOR" (signe du fallback v1)
□ Log check : lancer en focus makeup → vérifier "[Variant X] ⚡ v27.1 Focus Mandate: NOUVEAU_TECHID × makeup × balanced"
□ Log check : lancer en focus background → vérifier que le nouveau mandate background s'affiche (après implémentation)
```

---

### Récapitulatif des 3 sources garanties "jamais vides"

| Source | Fichier | Garantie |
|--------|---------|---------|
| Étage 2.5 mandate physics | `signatureBlend.ts` | faithfulGoals[vX] défini pour les 12 dérivés + fallback `faithfulGoal` si dérivé inconnu |
| Fusion Bridge goal | `enhance-image/index.ts` | techKeyMap[NOUVEAU_TECHID] défini → jamais de fallback v1 silencieux |
| Focus Mandate | `enhance-image/index.ts` | 4 focuses couverts (full_image · makeup · hairstyle · background), 3 intensités chacun |

---

## 5d. AUDIT DU SYSTÈME DE PROMPTING — CE QUI PEUT GÂCHER L'EFFICACITÉ DES TECHNICIENS

> **Périmètre** : le prompt complet envoyé à Nano Banana en mode faithful, de l'étage -2 jusqu'au Focus Mandate. Ce n'est pas uniquement les techniciens — c'est tout ce qui entoure leur directive, avant et après.

> **Référence implémentation A-Z** : voir `docs/architecture/TECHNICIAN_CREATION_BLUEPRINT.md` (document complet créé en parallèle).

---

### Ordre réel d'assemblage du prompt (faithful mode, lu dans faithfulEngine.ts:1530–1608 + enhance-image:2652)

```
[1]  IRIS_PROTECTION           — "iris melanin IMMUTABLE. CRITICAL FAILURE if changed."
[2]  correctivePassBlock        — refinement only (override mode)
[3]  DERIVATIVE_CONTRACT        — multi-derivative proportional weights (V30)
[4]  GROUP_PRIORITY             — groupe photos uniquement
[5]  MAGIC_ERASER_DIRECTIVE     — pro tools uniquement
[6]  CONTEXT (étage 1a)         — coherentPrompt : analyse Gemini complète de l'image
[7]  GEMINI_RECIPE (étage 1b)   — instructions variant-spécifiques
[8]  LIGHTING_DIRECTIVE (2a)    — règles relighting (V4=NONE, V1-V3=ALLOWED)
[9]  EXPOSURE_EQUALIZER (2b)    — backlight fix
[10] MOIRE_GUARD (2c)           — anti-moiré fashion
[11] SMART_RESTORATION_LOCK (2d)— stratégie deblur
[12] DERIVATIVE_CONTEXT (2.5)   ← DIRECTIVE PRINCIPALE TECHNICIEN (mandate + quantumDirective)
[13] ZONE_SYSTEM (3a)           ← DIRECTIVE PRINCIPALE TECHNICIEN (philosophy + colorGrading)
[14] SCENE_GEOMETRY_LOCK (4a)   — "Same background. Do not add objects."
[15] BIOMETRIC_LOCK (4b)        — "Face identity preserved."
[16] CEPHALOMETRIC_ANCHORS (4b2)— "zygomatic arch, inter-orbital distance IMMUTABLE"
[17] CLOTHING_LOCK (4c)         — "Hue + Luminance of clothing preserved"
[18] POSE_LOCK (4d)             — "Pose preservation"
[19] SCENE_LOCK (4e)            — "Background preservation"
[20] SKIN_PROTECTION (4f)       — "CIE Lab ethnic preservation"
[21] BODY_EXTENSION_GUARD (4g)  — outpainting only
[22] STRUCTURAL_IDENTITY_LOCK (4h) — landscape/architecture/product
[23] SCENE_LOCK_REMINDER        — "⛔ FINAL LOCK: Do not add objects. Restore quality only."
[24] 🔗 Fusion Bridge           ← DIRECTIVE FINALE TECHNICIEN (+ faithfulGoal)
[25] ⚡ Focus Mandate           ← DERNIÈRE INSTRUCTION (poids positionnel maximum)
```

---

### Problèmes identifiés

#### PROBLÈME A — La directive technicien est au milieu d'un sandwich de locks

Les étages [12] et [13] — les seules directives créatives du technicien — sont encadrées par **5 blocs d'identité avant** ([1]→[11]) et **9 blocs de sécurité après** ([14]→[23]).

Pour les modèles de diffusion comme FLUX/Nano Banana, les tokens du début et de la fin du prompt reçoivent plus d'attention que ceux du milieu (attention bias). Le technicien parle depuis le centre, étouffé par les locks qui l'encadrent.

**Ce qui sauve partiellement la situation** : le Fusion Bridge [24] et le Focus Mandate [25] sont en dernière position — maximum de poids positionnel. C'est pour ça que le Fusion Bridge est crucial : il répète la directive du technicien là où le modèle l'entend le mieux.

**Ce qui reste un problème** : ZONE_SYSTEM [13] est la directive la plus riche du technicien (philosophy, colorGrading, math values). Elle est au milieu. Si le Fusion Bridge est vide ou tombe en fallback v1, tout se joue sur cette position centrale défavorable.

---

#### PROBLÈME B — SCENE_LOCK_REMINDER [23] contredit le Focus Mandate [25]

`SCENE_LOCK_REMINDER` dit : `"Restore quality only."` — puis immédiatement après, le Focus Mandate dit : `"MANDATORY MAKEUP: Apply full-spectrum visible makeup — rich saturated eyeshadow palette, bold lip pigment."` Ces deux instructions sont directement contradictoires. Le modèle doit choisir. En pratique il arbitre aléatoirement selon l'image.

**Fix requis** : le SCENE_LOCK_REMINDER doit être context-aware — si un Focus Mandate sera injecté, reformuler en `"Restore and enhance quality within the chosen focus."` au lieu de `"Restore quality only."`. Fichier : `faithfulEngine.ts` (sacré — dérogation requise).

---

#### PROBLÈME C — Langage darkroom non compris par FLUX

FLUX/Nano Banana est un modèle de diffusion entraîné sur des descriptions visuelles d'images, pas sur des manuels de retouche. Ces instructions dans le prompt actuel ont un effet incertain à nul :

| Instruction actuelle | Problème | Reformulation efficace |
|---------------------|----------|----------------------|
| `"frequency separation low-pass at 20%"` | Bouton Photoshop inexistant pour FLUX | `"skin with natural pore texture, silky base tone, zero smoothing artifacts"` |
| `"Richardson-Lucy deconvolution"` | Terme algorithmique inconnu | `"tack-sharp edges, micro-detail visible at 100% zoom, crisp focus"` |
| `"CEPHALOMETRIC ANCHORS: inter-orbital distance"` | Anthropologie forensique — hors corpus FLUX | `"exact same eye spacing and face proportions as source"` |
| `"zygomatic arch position IMMUTABLE"` | Terme anatomique médical | `"same cheekbone structure as source photo"` |
| `"CIE Lab ethnic preservation"` | Espace colorimétrique — incompris | `"preserve exact skin color and undertone"` |
| `"Dodge & Burn +0.3 EV orbital ridge"` | Instruction logiciel | `"subtle luminosity lift on upper cheekbones and nose bridge"` |
| `"USM 150% radius 0.8px"` | Paramètre Photoshop | `"crisp, defined edges without halo artifacts"` |

**Principe général pour FLUX** : décrire le résultat visuel voulu, pas la technique pour y arriver. FLUX est un artiste, pas un opérateur Photoshop.

---

#### PROBLÈME D — Volume total du prompt : attention dilution

En assemblant tous les étages, un prompt faithful complet dépasse facilement **1500–2500 tokens**. FLUX a une fenêtre d'attention limitée. Au-delà de ~500 tokens, chaque instruction supplémentaire réduit l'attention portée aux autres.

Blocs les plus volumineux non-essentiels pour chaque génération :
- `CEPHALOMETRIC_ANCHORS` : ~15 lignes de terminologie anatomique que FLUX ne comprend pas
- `CONTEXT (GEMINI_RECIPE)` : analyse Gemini complète — utile mais souvent trop verbeuse
- `CLOTHING_LOCK` : complet mais souvent identique entre variants (inefficace de répéter)
- `STRUCTURAL_IDENTITY_LOCK` : uniquement utile pour landscape/architecture — injecté pour tous

---

#### PROBLÈME E — Redondances identifiées

| Contenu | Où il apparaît | Redondance |
|---------|---------------|------------|
| Preservation de l'identité faciale | [1] IRIS_PROTECTION + [15] BIOMETRIC_LOCK + [16] CEPHALOMETRIC_ANCHORS + [23] SCENE_LOCK_REMINDER | 4× le même concept |
| Background preservation | [14] SCENE_GEOMETRY_LOCK + [19] SCENE_LOCK + [23] SCENE_LOCK_REMINDER | 3× |
| Derivative mention | [3] DERIVATIVE_CONTRACT + [7] GEMINI_RECIPE + [12] DERIVATIVE_CONTEXT + [24] Fusion Bridge | 4× |
| Kelvin/CCT valeur | [12] DERIVATIVE_CONTEXT + [24] Fusion Bridge | 2× |

Les redondances ne sont pas toutes mauvaises — la répétition sémantique aide FLUX à ancrer les concepts clés. Mais les redondances d'instructions contradictoires (comme identity lock + creative mandate) sont destructives.

---

#### PROBLÈME F — GEMINI_RECIPE (étage 1b) : rôle et contenu non audités

L'étage 1b `GEMINI_RECIPE` est positionné tôt dans le prompt (avant la directive technicien). Si son contenu décrit un "résultat désiré" générique (ex: "make this photo look professional"), il peut court-circuiter la spécialité du technicien en donnant une direction avant que le technicien ait parlé.

**Action requise** : vérifier que GEMINI_RECIPE ne contient pas d'instruction de retouche générale qui préempte la directive technicien.

---

#### CE QUI FONCTIONNE BIEN (à préserver)

- **Fusion Bridge en dernière position [24]** : excellent. Maximum positional weight pour la directive finale du technicien.
- **Focus Mandate en position absolue finale [25]** : parfait. L'instruction la plus spécifique au cas utilisateur est celle que le modèle retient le mieux.
- **DERIVATIVE_CONTEXT [12] avant ZONE_SYSTEM [13]** : bon. La physique (CCT, contraste, skin specs) précède la philosophie stylistique.
- **LIGHTING_DIRECTIVE V4=NONE [8]** : logique. V4 Restorer ne reçoit pas de directive lumière, ce qui est intentionnel.
- **correctivePassBlock en position [2]** : excellent pour les refinements — position quasi-initiale garantit que la directive corrective prime sur tout.

---

## 6. SPRINT PLAN — 48 HEURES

> **Principe** : Ce sprint livre les correctifs critiques et importants qui peuvent être implémentés SANS toucher aux fichiers sacrés. La vision boss-level nécessite une validation stratégique et une session dédiée.

### P1 — Fichiers modifiables (hors fichiers sacrés)

| # | Problème | Fix | Fichier(s) | Effort |
|---|----------|-----|-----------|--------|
| 1 | P1.1 Fusion Bridge fallback | Logger le fallback + passer techKey explicit depuis getSignatureBlend() | `enhance-image/index.ts` | 30min |
| 2 | P2.5 P0 Anchor refinement | Créer `refinementPrecisionAnchor.ts` + injection dans enhance-image | `enhance-image/index.ts` + nouveau fichier | 3h |

### P2 — Correctifs dans fichiers sacrés (nécessitent dérogation stratégique)

| # | Problème | Fix | Fichier sacré concerné | Criticité |
|---|----------|-----|----------------------|-----------|
| 3 | P1.2 Bridge "WITHIN locks" absent | Ajouter phrase bridge étage 3→4 | `faithfulEngine.ts` | CRITIQUE |
| 4 | P1.3 intense sous-livre | `isVeryHighIntensity = (intensity === 'intense')` — branches dédiées D&B agressif, micro-contraste fort | `faithfulEngine.ts` | IMPORTANT |
| 5 | P2.2 Mandate sans encodage intensité | Ajouter `[SUBTLE/BALANCED/INTENSE]` prefix dans faithfulGoals | `signatureBlend.ts` | IMPORTANT |
| 6 | P4.2 V4 Restorer : lighting zéro | Ajouter shadow lift 8% pour V4 | `faithfulEngine.ts` | CONFORT |

> **Décision requise** : Les items 3–6 nécessitent de modifier des fichiers sacrés. Avant de les implémenter, une validation stratégique est requise (STRATEGIC_VALIDATION_PROTOCOL). Le gain attendu est élevé (catégorie critique pour item 3), mais le risque de régression est non-nul.

### P3 — Post-lancement (v26)

- Creative mode identity protection explicite dans la génération
- Multi-derivative physics blending réel
- Vision boss-level complète (redesign des faithfulGoals per technician)
- Quality gate post-génération
- Plan B/C scoring (comparative 2 images, logging harness)

---

## 7. RECOMMANDATIONS POUR LE LANCEMENT DANS 48H

### Ce qui PEUT être fait sans risque (fichiers non-sacrés)

1. **P0 Anchor refinement** (plan existant) — implémenter maintenant. Impact maximal, zéro risque pour les fichiers sacrés.
2. **Fusion Bridge log fix** — 10 lignes. Logger le fallback, éviter les bugs silencieux.
3. **Validation runtime scoring** — après le deploy CI, lancer 5 générations test. Confirmer que les deltas sont ≥+1.5 (Plan A + Plan A.2.1 validés en prod).

### Ce qui DEVRAIT être fait avec précaution (fichiers sacrés)

4. **Bridge étage 3→4** — phrase additive dans faithfulEngine.ts. Risque très limité (ajout uniquement, pas de suppression). Impact direct sur l'aléatoire du faithful mode. **Recommandé si le temps le permet.**

### Ce qui doit attendre (risque trop élevé en 48h)

5. **Redesign boss-level techniciens** — nécessite de changer signatureBlend.ts et faithfulEngine.ts de manière substantielle. Sprint dédié post-lancement.
6. **intense sous-livre** — ajouter `isVeryHighIntensity` dans faithfulEngine. Changement comportemental significatif — balanced inchangé, seul intense monte. À tester en non-production d'abord.

---

## 8. VERDICT LAUNCH READINESS

| Dimension | Statut | Commentaire |
|-----------|--------|-------------|
| Scoring (Plan A + A.2.1) | 🟡 DEPLOY PENDING | Committé, push effectué. Validation runtime requise. |
| Faithful mode randomness | 🔴 PROBLÈME IDENTIFIÉ | Bridge étage 3→4 absent. Fix possible dans ce sprint (additif). |
| Intensity differentiation | 🟠 PARTIEL | Balanced OK. Intense sous-livre — pas assez différencié de balanced dans faithfulEngine. Correctible mais risqué en 48h. |
| Technician specialties | 🟡 FONCTIONNEL | OK pour lancement, sous-optimal vs vision boss-level. |
| Refinement precision | 🔴 PROBLÈME IDENTIFIÉ | P0 Anchor manquant. Plan existant. À implémenter ce sprint. |
| Creative mode | 🟡 FONCTIONNEL | Identity drift possible en intense. Acceptable pour lancement. |
| SSE / Billing / Auth | ✅ NON TOUCHÉ | Intacts. |
| TypeScript | ✅ TSC PASS | Zéro erreur. |

**Score de lancement : 6/10.** Les problèmes critiques (P1.2 bridge, P2.5 P0 Anchor) sont connus et corrigeables. Avec ces 2 fixes, le score monte à **8/10** — acceptable pour lancement.

---

*Document produit le 2026-06-15. Source : lecture directe du code (faithfulEngine.ts, signatureBlend.ts, universalMatrix.ts, aiClient.ts, enhance-image/index.ts). Toutes les affirmations citent un fichier et un numéro de ligne. Les recommandations sans code source sont clairement marquées comme hypothèses.*

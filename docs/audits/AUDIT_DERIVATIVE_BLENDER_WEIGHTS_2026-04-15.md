# AUDIT FORENSIQUE — Derivative Blender Weight Distribution
**Date:** 2026-04-15
**Auteur:** Claude Opus 4.6
**Scope:** Pourquoi les pourcentages de derivatives choisis par l'utilisateur ne sont pas respectés dans l'image générée
**Méthodologie:** 3 agents parallèles (Frontend Flow, Backend Flow, TS Errors) + lecture ciblée du code source
**Mode:** READ-ONLY (audit uniquement, aucune modification)

---

## Table des matières

1. [Axe 1 — Frontend Flow (UI → API)](#axe-1)
2. [Axe 2 — Backend Ingestion (API → Blender)](#axe-2)
3. [Axe 3 — Blending Algorithm (Winner-Takes-All)](#axe-3)
4. [Axe 4 — Prompt Injection (Text-Only Colors)](#axe-4)
5. [Axe 5 — TypeScript Errors (Build Failures)](#axe-5)
6. [Synthèse Globale — Scorecard](#synthese)
7. [Plan 30 TO 3](#plans)
8. [Matrice Pareto](#pareto)

---

## <a id="axe-1"></a>Axe 1 — Frontend Flow (UI → API) — 9/10 ✅

### Inventaire factuel

| Étape | Fichier | Variable | Format | Transformation | Verdict |
|-------|---------|----------|--------|----------------|---------|
| Slider UI | `DerivativeBlendSlider.tsx:114-141` | `weights` | `Record<string, number>` | Redistribution proportionnelle | ✅ OK |
| CategorySelector | `CategorySelector.tsx:137-142` | `derivativeWeights` | `Record<string, number>` | Passé si ≥2 derivatives | ✅ OK |
| Upload.tsx | `Upload.tsx:110-118` | `derivativeWeights` | `Record<string, number> \| undefined` | Aucune | ✅ OK |
| useImageAnalysis | `useImageAnalysis.ts:234` | `derivativeWeights` | `Record<string, number>` | Aucune | ✅ OK |
| EnhancementFlow | `EnhancementFlow.tsx:237` | `derivativeWeights` | `Record<string, number>` | Aucune | ✅ OK |
| useEnhancementGeneration | `useEnhancementGeneration.ts:263` | `derivativeWeights` | `Record<string, number>` | `\|\| undefined` fallback | ✅ OK |
| HTTP Body | `useEnhancementGeneration.ts:329` | JSON body | `JSON.stringify()` | Sérialisation standard | ✅ OK |

### Analyse critique

**Bonne décision ?** OUI — le frontend est parfaitement câblé. Zéro perte de données, zéro transformation non-intentionnelle, type cohérent sur toute la chaîne.

**Impact utilisateur :** Aucun problème ici — les pourcentages arrivent intacts au backend.

**Déconnexion identifiée :** Aucune.

---

## <a id="axe-2"></a>Axe 2 — Backend Ingestion (API → Blender) — 8/10 🟡

### Inventaire factuel

| Étape | Fichier:ligne | Action | Verdict |
|-------|---------------|--------|---------|
| Parsing body | `enhance-image/index.ts:241-248` | `rawDerivativeWeights` validé (object + non-array) | ✅ OK |
| Normalisation | `enhance-image/index.ts:684-687` | `normalizeWeights()` — min 10%, somme=100 | ✅ OK |
| Appel blender | `enhance-image/index.ts:1689-1703` | `blendDerivatives()` si ≥2 derivatives | ✅ OK |
| Injection prompt | `enhance-image/index.ts:1700-1701` | Append `🧠 BLENDED ADAPTATION` au variantPrompt | ⚠️ PARTIEL |
| Passage creativeEngine | `enhance-image/index.ts:1612` | `blendedProfile` passé pour palette couleurs | ✅ OK |

### Analyse critique

**Bonne décision ?** PARTIELLEMENT — Le profil blendé est correctement passé au creative engine pour les couleurs. Mais le prompt contextuel blendé est **appendé APRÈS** le prompt du creative engine (ligne 1700), ce qui signifie que la section `🧠 BLENDED ADAPTATION` est en **fin de prompt** — zone de faible attention pour les modèles d'image.

**Insuffisance :** Le `blendedProfile.contextualPrompt` contient un texte de type "100% atmosphere du winner" + cross-injections 1-ligne. Les pourcentages utilisateur ne sont pas traduits en intensité proportionnelle dans le texte.

---

## <a id="axe-3"></a>Axe 3 — Blending Algorithm (Winner-Takes-All) — 4/10 🔴 CRITIQUE

### C'est ici que les pourcentages se perdent.

### Inventaire factuel

| Mécanisme | Fichier:ligne | Comportement | Impact |
|-----------|---------------|--------------|--------|
| Dimension Assignment | `derivativeBlender.ts:337-400` | Greedy: score = `weight × (isSignature ? 2.0 : 1.0)` | **BINAIRE** — winner takes all |
| Atmosphere | `derivativeBlender.ts:491` | 100% du winner, 0% des autres | ❌ Pourcentages ignorés |
| Colors | `derivativeBlender.ts:492` | 100% du winner (dimension), blended pour palette | ⚠️ Palette proportionnelle, directive binaire |
| Outfit | `derivativeBlender.ts:493` | 100% du winner | ❌ Pourcentages ignorés |
| Lighting | `derivativeBlender.ts:494` | 100% du winner | ❌ Pourcentages ignorés |
| Framing | `derivativeBlender.ts:495` | 100% du winner | ❌ Pourcentages ignorés |
| Contextual prompt | `derivativeBlender.ts:498-506` | `generateContextualDerivativePrompt()` pour atmosphere winner SEUL | ❌ 100% d'un seul derivative |
| Cross-injection | `derivativeBlender.ts:509-521` | 1 ligne par dimension non-atmosphere, SANS nuance de % | ❌ "use X's outfit" ≠ "70% X, 30% Y" |

### Démonstration du problème

**Scénario utilisateur:** Dating 70% + Vacation 30%

**Ce que l'utilisateur attend:**
- Ambiance: 70% dating romantique + 30% vacation détendue
- Tenue: 70% dating élégante + 30% vacation casual
- Éclairage: 70% dating doux + 30% vacation naturel

**Ce que le blender produit réellement:**

```
[Dimension Assignment]
atmosphere → Dating (score: 70 × 2.0 = 140, signature)
colors → Dating (score: 70 × 1.0 = 70)
outfit → Vacation (score: 30 × 2.0 = 60, mais Dating non-sig = 70 → Dating wins)
lighting → Dating (score: 70)
framing → Vacation (score: 30 × 2.0 = 60, mais Dating = 70 → Dating wins)

Résultat: atmosphere=Dating, colors=Dating, outfit=Dating, lighting=Dating, framing=Dating
→ C'est 100% Dating, pas 70/30
```

Avec 3 derivatives (maxPerDerivative = 2), la distribution est légèrement meilleure mais toujours **binaire par dimension**, jamais proportionnelle.

### Verdict

**Le système de dimension assignment est un WINNER-TAKES-ALL** — les pourcentages servent uniquement à déterminer QUEL derivative gagne chaque dimension, pas COMBIEN de chaque derivative apparaît.

**L'utilisateur voit des sliders de pourcentage mais obtient une distribution 100/0** par dimension visuelle.

---

## <a id="axe-4"></a>Axe 4 — Prompt Injection (Text-Only Colors) — 5/10 🟠

### Inventaire factuel

| Élément | Fichier:ligne | Mécanisme | Efficacité |
|---------|---------------|-----------|------------|
| Color Palette HSL | `derivativeBlender.ts:535-541` | Blending proportionnel en espace HSL | ✅ Math correcte |
| Palette → Creative Engine | `creativeEngine.ts:68-74` | Blended palette injectée si `!isPassthrough` | ✅ Connecté |
| Palette → Text directive | `derivativeColorPalettes.ts:663-708` | Hex values dans `COLOR PALETTE DIRECTIVE` | ⚠️ Texte |
| Hex → Image Gen | `enhance-image/index.ts:2065` | Prompt text envoyé à FLUX/Nano | ❌ Modèle ne suit pas hex |
| Zone RGB | `derivativeBlender.ts:543-554` | Hardcoded à zéros, jamais utilisé | ❌ DEAD CODE |

### Analyse critique

**Bonne décision ?** NON — le blending HSL des couleurs est mathématiquement correct mais la transmission se fait uniquement par **texte** (hex values dans le prompt). Les modèles FLUX/Nano Banana interprètent `PRIMARY_COLOR: #8B4513` comme des tokens textuels, pas comme des instructions RGB précises. L'impact réel sur l'image est **marginal et imprévisible**.

**Impact utilisateur :** L'utilisateur change les sliders de 70/30 à 30/70 et voit peu ou pas de différence dans les images générées. Les couleurs hex dans le prompt sont une "illusion de contrôle".

---

## <a id="axe-5"></a>Axe 5 — TypeScript Errors (Build Failures) — 3/10 🔴 CRITIQUE

### Inventaire factuel

| Erreur | Fichier:ligne | Type | Impact |
|--------|---------------|------|--------|
| `MIN_WEIGHT` undefined | `derivativeBlender.ts:713` | TS2304 | `suggestDerivativeWeights()` compile fail |
| `MIN_WEIGHT` undefined | `derivativeBlender.ts:715` | TS2304 | Même fonction |
| `.match()` on `never` | `contextualDerivatives.ts:2831` | TS2339 | Dead code `extractImageContext()` |
| Type mismatch | `contextualDerivatives.ts:2838` | TS2322 | Dead code `extractImageContext()` |

### Analyse critique — `MIN_WEIGHT`

**Root cause :** `MIN_WEIGHT` est défini à `derivativeBlender.ts:709` DANS la fonction `suggestDerivativeWeights()` mais Deno type-checker le considère hors scope pour le callback `forEach`. C'est un bug de scoping qui empêche le build CI (`deno test`).

**Impact :** La fonction `suggestDerivativeWeights()` est appelée depuis `analyze-image/index.ts:1400,1905` pour pré-remplir les sliders frontend. En production (Supabase Edge), le runtime Deno ignore les erreurs de type (`--no-check`), donc ça fonctionne mais c'est fragile.

### Analyse critique — `extractImageContext()` (contextualDerivatives.ts)

**Bonne décision ?** NON — cette fonction est du **dead code** (jamais appelée, aucun import). Elle cause 2 erreurs TS qui polluent le CI. À supprimer.

---

## <a id="synthese"></a>Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| Frontend Flow (UI → API) | 9/10 | ✅ | Parfait — zéro perte de données |
| Backend Ingestion | 8/10 | 🟡 | Connecté mais prompt en position faible |
| **Blending Algorithm** | **4/10** | **🔴** | **WINNER-TAKES-ALL — pourcentages ne servent qu'au tri, pas au dosage** |
| Prompt Color Injection | 5/10 | 🟠 | HSL correct mais hex en texte = impact marginal sur modèle |
| TypeScript Errors | 3/10 | 🔴 | 4 erreurs bloquantes (2 MIN_WEIGHT + 2 dead code) |

### **Score moyen pondéré : 5.8/10**

### Comparaison avec audits précédents

- V19.0 (design initial) : Architecture théoriquement solide
- V19.1 (Hybrid Brain) : Pipeline analyze connecté
- **V22.0 (actuel)** : L'algorithme de blending est **structurellement inadapté** — il ne produit pas de mélange proportionnel, il fait du tri binaire par dimension

---

## <a id="plans"></a>Plan 30 TO 3

### PLAN A (RECOMMANDÉ) : Proportional Prompt Blending

**Concept :** Remplacer le winner-takes-all par un blending textuel proportionnel. Chaque dimension du prompt reflète les pourcentages réels.

| Critère | Score |
|---------|-------|
| Impact | 9/10 |
| Faisabilité | 7/10 |
| Effort/Valeur | 8/10 |

**Pourquoi :** Au lieu de "atmosphere = 100% Dating", on génère :
```
ATMOSPHERE BLEND: 70% romantic warmth (Dating) + 30% relaxed tropical ease (Vacation)
OUTFIT BLEND: 70% elegant evening attire (Dating) + 30% casual resort wear (Vacation)
LIGHTING BLEND: 70% soft candlelit glow (Dating) + 30% golden hour natural light (Vacation)
```

**Fichiers impactés :**
- `derivativeBlender.ts` — Nouvelle fonction `generateProportionalPrompt()` qui interpole les descriptions textuelles par dimension
- `enhance-image/index.ts:1700-1701` — Injection du prompt proportionnel

**Risques :**
- Prompt plus long → impact sur token budget du modèle image
- Les modèles FLUX interprètent les proportions textuelles de façon imprécise

**Fix TS inclus :** MIN_WEIGHT + dead code cleanup

---

### PLAN B : Weight-Aware Cross-Injection

**Concept :** Garder le winner-takes-all pour la structure mais injecter les pourcentages DANS les cross-injections.

| Critère | Score |
|---------|-------|
| Impact | 6/10 |
| Faisabilité | 9/10 |
| Effort/Valeur | 7/10 |

**Mécanisme :** Au lieu de `"Outfit: use Vacation attire aesthetic"`, on injecte :
```
Outfit: blend 70% Dating elegant attire with 30% Vacation casual resort wear
```

**Fichiers impactés :**
- `derivativeBlender.ts:509-521` — Cross-injections enrichies avec % et descriptions
- Aucun changement structural

**Risques :**
- Le système reste binaire pour l'atmosphere (dimension la plus impactante)
- Amélioration partielle seulement

---

### PLAN C : Dual-Pass Weighted Generation

**Concept :** Générer 2 images séparées (100% Dating, 100% Vacation) puis les blender avec img2img à la proportion demandée.

| Critère | Score |
|---------|-------|
| Impact | 10/10 |
| Faisabilité | 4/10 |
| Effort/Valeur | 3/10 |

**Pourquoi NON recommandé :**
- Double les appels API (coût crédits × 2)
- Latence × 2
- img2img blending n'est pas supporté nativement par FLUX
- Complexité architecturale élevée

---

## <a id="pareto"></a>Matrice de Priorisation Pareto

| Priorité | Item | Effort | Impact | Fichier |
|----------|------|--------|--------|---------|
| **P0** | Fix MIN_WEIGHT scoping | 2 min | Build fix | `derivativeBlender.ts:709` |
| **P0** | Supprimer `extractImageContext()` dead code | 2 min | Build fix | `contextualDerivatives.ts:2760-2853` |
| **P0** | Prompt proportionnel (Plan A) | 45 min | CRITIQUE — résout le problème user | `derivativeBlender.ts` |
| P1 | Positionner BLENDED ADAPTATION plus haut dans le prompt | 10 min | MOYEN | `enhance-image/index.ts:1700` |
| P2 | Zone RGB blending (dead code actuel) | 2h | BAS — modèle ne supporte pas | `derivativeBlender.ts:543-554` |

---

**TypeScript baseline actuel:** 4 erreurs (2 derivativeBlender + 2 contextualDerivatives)
**Prochaine étape:** Validation utilisateur du Plan A avant implémentation

---
*Auditeur: Claude Opus 4.6 | Mode: READ-ONLY | Date: 2026-04-15*

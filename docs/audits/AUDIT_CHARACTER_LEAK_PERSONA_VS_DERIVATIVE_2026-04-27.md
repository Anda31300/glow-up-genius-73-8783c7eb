# AUDIT — CHARACTER MODE LEAK + PERSONA VS DERIVATIVE STICKINESS

**Date** : 2026-04-27 (post V32.10 Plan A v3 Minimal)
**Auditeur** : Claude Opus 4.7 (1M context) — protocole MASTER_MISSION_PROTOCOL v16.5
**Mode** : READ-ONLY (Phase 1.5 — formal forensic audit, no code change yet)
**Scope** :
1. Bug 1 — Character semble s'utiliser même en mode "Image - a photo to enhance"
2. Bug 2 — Champs persona (artStyle / clothing / aesthetic / architecture / decor / makeup / required / forbidden) ne dominent pas systématiquement les directives derivative (taux observé : ~1/4 succès sur "anime" + "motorcycle" face à derivative non-cohérent)

**Méthodologie** :
- Graphify-first protocol (3 BFS depth-3 queries + 2 get_neighbors + GRAPH_REPORT.md consulté)
- Lecture ciblée via grep+range (Token-Shield) sur 14 fichiers du flux
- Cross-check FE↔BE de la chaîne `sourceMode`
- Lecture de **5 audits antérieurs** : `AUDIT_PERSONA_PIPELINE_PLUS_PLASTIC_SKIN`, `VERIFICATION_PHASE_3_PLAN_A_V3`, `VERIFICATION_C8_PERSONA_SOVEREIGNTY`, `AUDIT_CHARACTER_LOCK_REALITY`, `VERIFICATION_C1_LOT_0`
- 0 modification de code dans cet audit (pure forensique)

---

## TABLE DES MATIÈRES

1. [Contexte historique & rétrospective V32.10](#1-contexte-historique--rétrospective-v3210)
2. [Axe A — Bug 1 : Character leak en mode Image](#axe-a)
3. [Axe B — Bug 2 : Persona vs Derivative — conflit non arbitré](#axe-b)
4. [Cross-check inter-modules](#cross-check)
5. [Synthèse globale — Scorecard](#scorecard)
6. [Plan 30 TO 3](#plan-30-to-3)
7. [Matrice Pareto P0/P1/P2](#pareto)
8. [Pied de page](#footer)

---

<a id="1-contexte-historique--rétrospective-v3210"></a>
## 1. Contexte historique & rétrospective V32.10

V32.10 Plan A v3 Minimal (commits `8f2d389`, `e0c4d8b`, `f5ad816`, `294f8f0`, `ea77f49` — 2026-04-27) avait deux objectifs déclarés dans `AUDIT_PERSONA_PIPELINE_PLUS_PLASTIC_SKIN_2026-04-27.md` :

| Objectif V32.10 | Statut déclaré (rapport phase 3) | Statut RÉEL (cet audit) |
|---|---|---|
| Découverte #1 — fix character leak Image mode (Backend) | ✅ 10/10 (gating production-ready) | ✅ Backend gating OK ET Frontend transmission OK — confirmé file:line |
| Rename Synergy → Character Training (UX) | ✅ 10/10 | ✅ Confirmé : 0 occurrence "synergy" en src/ (sauf comments + dual-acceptance backend 30j) |
| Persona pipeline E2E (markers_jsonb) | ✅ 9/10 | ✅ Confirmé E2E |
| **Conflits C1/C8/C9 (clothes vs derivative, aesthetic vs colorist)** | ⚠️ **EXPLICITEMENT DIFFÉRÉ en P1 backlog V32.11+** | 🔴 **Toujours non résolu en prod — c'est le Bug 2 actuel** |

**Cause racine du sentiment "ça ne marche pas" malgré les audits** : Bug 1 a été clos architecturalement, mais Bug 2 a été *consciemment* repoussé en backlog par le sprint V32.10 (cf. `VERIFICATION_PHASE_3_PLAN_A_V3_2026-04-27.md` lignes 137-144). L'utilisateur n'a pas été informé explicitement de ce report → impression de régression silencieuse.

**Nuance fondamentale (corrige le diagnostic du user)** :
- **Bug 1 réel = UI cosmétique** : la reference photo restait visible en mode Image (commits `294f8f0` et `ea77f49` ont fix l'affichage "end-to-end" : analyze flash + before-after page + variant generation UI). **Aucune fuite de DATA dans le prompt** côté backend.
- **Bug 2 réel = Architectural — manque d'arbitration layer** : le persona block est PREPENDED, mais les derivatives postent leurs propres directives wedding/suit/dress APRÈS dans le prompt assembly. Les 2 textes co-existent et le modèle FLUX/Nano arbitre par hasard (~1/4 selon user).

---

<a id="axe-a"></a>
## Axe A — Bug 1 : Character leak en mode Image — **Score : 8.5/10** 🟡

### A.1 Inventaire factuel — chaîne de gating sourceMode

| Couche | Fichier:ligne | Vérité au 2026-04-27 | Verdict |
|---|---|---|---|
| FE state initial | `src/pages/Upload.tsx:72` | `useState<...>('image')` — défaut safe | ✅ |
| FE reset au switch | `src/pages/Upload.tsx:131-138` | `handleSourceModeChange` → `setSelectedCharacterId(null)` + `setImageData('')` | ✅ |
| FE reset global | `src/pages/Upload.tsx:292` | `handleReset` → `setSourceMode('image')` | ✅ |
| FE → analyze-image | `src/pages/Upload.tsx:269` + `useImageAnalysis.ts:242` | `sourceMode: sourceMode ?? 'image'` | ✅ |
| FE → enhance-image (initial) | `useEnhancementGeneration.ts:312-317` | `buildSourceModePayload` — characterId only if `sourceMode === 'character'` | ✅ |
| FE 2 callsites EnhancementFlow | `src/components/EnhancementFlow.tsx:311+377` | sourceMode + characterId propagés | ✅ |
| FE FaithfulLocked en mode Character | `src/pages/Upload.tsx:75` | `isFaithfulLocked = sourceMode === 'character'` | ✅ |
| BE normalize | `supabase/functions/_shared/sourceModeGating.ts:37-42` | unknown / undefined → `'image'` (safe default) | ✅ |
| BE feature gate | `supabase/functions/_shared/sourceModeGating.ts:52-54` | `shouldInjectCharacterFeatures` only true si `'character'` | ✅ |
| BE characterRow load gate | `supabase/functions/enhance-image/index.ts:540` | `if (authenticatedUserId && characterFeaturesEnabled)` | ✅ |
| BE 4 prompt-injection blocks | `enhance-image/index.ts:1574-1619` | tous gated par `humanContext.characterLockActive` qui dépend de `characterLockProfile` non-null | ✅ |
| BE IDOR guard | `apiSchemas.ts:135` + `sourceModeGating.ts:86-97` | `validateSourceModeRequest` rejects character w/o characterId | ✅ |
| BE telemetry | `enhance-image/index.ts:625-638` | `[GATING_AUDIT]` log captures every request | ✅ (observabilité bonne) |

### A.2 Critique rétrospective — la résolution V32.10 était-elle bonne ?

**Verdict : BONNE** — l'architecture FE↔BE est triple-couche (FE filter, BE normalize, BE gate). 0 vecteur de fuite identifié dans le prompt finale du modèle.

### A.3 Pourquoi le user perçoit encore le bug — diagnostic UI cosmétique

**Découverte forensique #A.3.1** : 2 commits post-Phase-3 indiquent un leak résiduel **UI uniquement** :

| Commit | Date | Surface fixée |
|---|---|---|
| `294f8f0` | 2026-04-27 | "hide reference photo from variant generation UI" |
| `ea77f49` | 2026-04-27 | "hide reference photo end-to-end (analyze flash + before-after page)" |

**Cross-check** : la reference photo (`character_lock_profile.referencePhotoUrl`) était affichée même quand sourceMode≠'character'. Le prompt backend ne la consommait PAS (gated), mais la rendition UI la lisait depuis un autre canal (probablement un useCharacterContext ou un `selectedCharacterId` stale).

**Hypothèse forte** : le user perçoit "le character s'ouvre" parce qu'il voit un visuel character (badge, photo, miniature) dans certaines vues ou loaders, pas parce que le character est injecté dans le prompt de génération.

**Test à faire (post-audit) pour confirmer** :
1. Activer le badge `[GATING_AUDIT]` dans Supabase logs
2. En mode Image, lancer 1 génération → vérifier que `characterFeaturesEnabled: false` et `characterLockActiveResolved: false`
3. Inspecter manuellement le prompt complet (via SSE ou debug) → confirmer absence des blocs `[CHARACTER LOCK]`, `[PERSONA IDENTITY]`, `[PERSONA STYLE MATRIX]`

### A.4 Voies de fuite RESTANTES à scope-finir (P1 — non bloquantes mais à durcir)

| Voie | Risque résiduel | File:line | Impact |
|---|---|---|---|
| `useCharacterContext.ts:28` | hook lit `characterId` indépendamment de sourceMode (utilisé pour displays UI character badge) | `EnhancementFlow.tsx:99` | UI stale, 0 prompt leak |
| Persistance `selectedCharacterId` cross-mode | switch character→image laisse `selectedCharacterId` à null (cleared par `handleSourceModeChange`) — ✅ déjà géré | — | Resolved |
| Refinement path (handleRefine) | `EnhancementFlow.tsx:316-326` ne liste PAS `sourceMode`/`characterId` dans les params destructurés | `EnhancementFlow.tsx:323` | À vérifier — si refinement appelle enhance-image, doit propager le sourceMode |
| `generate-from-character` SSE leak | edge function ne consomme que characterId valide ; sécurité OK | — | Safe |
| `useEnhancementGeneration.ts:315` | fallback `?? 'image'` — si `ctx.sourceMode` undefined accidentellement, défaut safe | — | Safe |

**Verdict A.4 #3 (Refinement path)** : à investiguer en Phase 2 (post-approval) — possible voie de fuite si refinement charge sa propre route enhance-image avec sourceMode absent (default backend → 'image' donc pas de leak prompt, mais inconsistance du contrat).

### A.5 Score Bug 1 : **8.5/10** 🟡 (architecture OK, resterait : durcissement refinement path + UX clarification du user via badge "character non utilisé en ce mode")

---

<a id="axe-b"></a>
## Axe B — Bug 2 : Persona vs Derivative — conflit non arbitré — **Score : 4/10** 🔴

### B.1 Inventaire — la hiérarchie *déclarée* vs la hiérarchie *exécutée*

`personaEngine.ts:14-20` documente une hiérarchie d'autorité :

```
1. DNA LOCK (osteological) — IMMUTABLE
2. MYOLOGY FREEDOM
3. Persona Identity (markers_jsonb.phenotypic + body)
4. Persona Style Matrix (aesthetic / art / clothes / architecture / decor / makeup)
5. Anchors (positive ADD ; negative REMOVE)
6. Derivatives (existing system)
```

**Cette hiérarchie n'est qu'un commentaire** — il n'existe AUCUNE arbitration layer en code qui fasse Persona > Derivative. Voyons l'ordre réel d'assemblage du prompt (Creative mode, line by line) :

| Ordre dans le prompt | Bloc | File:line | Position attentionnelle |
|---|---|---|---|
| **1 (top)** | V30 DERIVATIVE CONTRACT prepended | `enhance-image/index.ts:1769` | **HEAD = autorité haute** |
| 2 | PROPORTIONAL BLEND prepended | `enhance-image/index.ts:1779` | HEAD-2 |
| 3 | Persona Style Matrix prepended à `recipeCoherentPrompt` | `enhance-image/index.ts:1612` | Position INTERMÉDIAIRE |
| 4 | Persona Identity prepended à `recipeCoherentPrompt` | `enhance-image/index.ts:1592` | Position INTERMÉDIAIRE |
| 5 | Character Lock constraints prepended | `enhance-image/index.ts:1576` | Position INTERMÉDIAIRE |
| 6 | Face Locks prepended | `enhance-image/index.ts:1638` | Position INTERMÉDIAIRE |
| 7 | `engine.fullDirective` (creativeEngine, contient la backbone du derivative wedding/anime/etc.) | `enhance-image/index.ts:1762` | CŒUR du prompt |
| 8 | DA Mood Targets / contextPreamble (Creative-only) | `enhance-image/index.ts:1803+` | TAIL = autorité haute |
| **9 (tail)** | V30 WEIGHT REMINDER END appended | `enhance-image/index.ts:1787` | **TAIL = autorité haute** |
| 10 | Fusion Bridge | `enhance-image/index.ts` (post 1900) | TAIL final |

**Diagnostic structurel** : Persona Style Matrix se trouve en position INTERMÉDIAIRE 3 (entre `recipeCoherentPrompt` et le moteur creative). Le derivative apparaît à la fois en HEAD (DERIVATIVE CONTRACT, BLEND) et en TAIL (REMINDER END, Mood Targets, Fusion Bridge). **Le persona est physiquement encadré par les directives derivative.**

### B.2 Échantillon concret — wedding derivative impose littéralement le costume

`contextualDerivatives.ts:1535` (intensity=intense, focus=body) :

```text
👰 WEDDING PORTRAIT (body framing):
✅ Face: Bridal/formal beauty, wedding day elegance
✅ Body: Transform to elegant wedding attire (gown/suit/formal), romantic soft lighting
✅ Background: ...
```

`contextualDerivatives.ts:1462` (intensity=intense, fashion category) :

```text
👰 WEDDING FASHION TRANSFORMATION: Transform to elegant bridal/formal wedding attire showcase:
• Luxurious wedding attire presentation (gown details, suit elegance)
• Romantic soft lighting with golden hour warmth
• Elegant venue backdrop (garden, ballroom, chapel hints)
• High-fashion editorial wedding photography style
Bridal magazine quality, luxury wedding aesthetic.
```

`contextualDerivatives.ts:1505-1511` (couple/group, intense) :

```text
💒 WEDDING CELEBRATION TRANSFORMATION: Transform to romantic wedding scene. Choose ONE based on couple style:
• 🌿 Garden wedding ...
• 🏛️ Elegant venue ...
• 🌅 Sunset ceremony ...
• 🌊 Beach wedding ...
Transform attire to wedding elegance (gown/suit), joyful celebration poses, timeless romantic quality.
```

### B.3 Confrontation avec le persona block

`personaEngine.ts:163-192` — buildPersonaBlock (Creative-only) injecte (préfixé) :

```text
[PERSONA — character "X"] : Identity (DNA LOCK osteological + MYOLOGY FREEDOM) is SOVEREIGN.
The styles below modulate clothing, decor, lighting, mood — but NEVER reshape bones, IPD,
bigonial width, canthal tilt, nasal index, or facial thirds ratio.

PERSONA STYLE MATRIX (Magic Transform — modulates surface, never the bones):
AESTHETIC: ...
ART STYLE: anime
CLOTHING: tracksuit, black shirt, black pants
ARCHITECTURE: ...
DECOR: ...
MAKEUP: ...
POSITIVE ANCHORS (REQUIRED elements): motorcycle
NEGATIVE ANCHORS (FORBIDDEN — must NOT appear): ...
```

**Conflit non arbitré** :
- Persona block dit : `CLOTHING: tracksuit` (anchor 4 hiérarchie déclarée)
- Derivative wedding dit : `Body: Transform to elegant wedding attire (gown/suit/formal)` (anchor 6 hiérarchie déclarée)
- Le persona block dit "Identity is SOVEREIGN" — **mais cette phrase concerne UNIQUEMENT les bones (DNA LOCK)**, pas le clothing. Le commentaire `personaEngine.ts:188-189` explicite : *"NEVER reshape bones, IPD..." — ne mentionne pas que clothing doit dominer le derivative.*

**Résultat exécutionnel** : le modèle FLUX 2 / Nano Banana voit deux directives de clothing co-existantes. Sans hiérarchie verbale forte, il arbitre stochastiquement → 1/4 succès rapporté par le user.

### B.4 Découverte forensique #B.4.1 — negative_anchors non-propagé au derivativeBlender

`personaEngine.ts:24-27` (commentaire propre auto-déclaré dans V32.10) :

> ⚠️ V32.10 audit correction (C3) : negative_anchors are PERSISTED via the persona editor and stripped from the recipe-coherent prompt at render time (sanitizePromptField), but they are **NOT YET propagated to BlendDerivativesInput**. Wiring negative_anchors into the derivativeBlender is a **V33 candidate** — until then, derivatives may produce content the user explicitly forbade.

**Conséquence** : si l'user met `wedding gown` dans negative_anchors, le derivative wedding peut quand même générer la robe car le derivativeBlender ne consomme pas negative_anchors.

### B.5 Découverte forensique #B.4.2 — POSITIVE_ANCHORS REQUIRED non-renforcé

`personaEngine.ts:178` formule POSITIVE_ANCHORS comme :

```text
POSITIVE ANCHORS (REQUIRED elements): motorcycle
```

Le mot "REQUIRED" est faible pour un modèle de génération. Aucun mécanisme de :
- Répétition / anchoring multi-position dans le prompt
- ALL CAPS emphasis
- Marker syntaxique (e.g. `[[motorcycle]]` ou `((motorcycle:1.5))`)
- Negative prompt "no wedding gown" injecté dans Replicate negative_prompt parameter

C'est ce qui explique le 1/4 — sur 4 variants, 1 seul respecte le user style anchor par chance pure.

### B.6 Cross-check avec audits antérieurs

| Audit | Verdict sur Bug 2 | Date |
|---|---|---|
| `AUDIT_PERSONA_PIPELINE_PLUS_PLASTIC_SKIN_2026-04-27.md:35-37` | "Conflits C1, C8, C9 ne se déclenchent QU'en mode Character" — ✅ conforme à user (qui les voit en mode Character) | 2026-04-27 |
| `AUDIT_PERSONA_PIPELINE_PLUS_PLASTIC_SKIN_2026-04-27.md:78` | "Arbitration Layer : utile uniquement en mode Character. Scope réduit" | 2026-04-27 |
| `VERIFICATION_PHASE_3_PLAN_A_V3_2026-04-27.md:137-144` | **Conflits C1/C7/C8/C9 EXPLICITEMENT MARQUÉS P1 backlog (V32.11+)** — non livrés | 2026-04-27 |
| `VERIFICATION_C8_PERSONA_SOVEREIGNTY_2026-04-27.md:80` | Test E4 confirme "DNA LOCK SOVEREIGN" — mais ce test ne couvre PAS le clothing override | 2026-04-27 |

**Conclusion B.6** : le scope Bug 2 a été correctement identifié dans tous les audits, mais aucune résolution n'a été commit. Le user perçoit cela comme une régression alors que c'est un **report explicite mais non-communiqué**.

### B.7 Score Bug 2 : **4/10** 🔴 (architecture déclarative présente — hiérarchie commentée, mais aucune exécution textuelle ni arbitration code-side)

---

<a id="cross-check"></a>
## Cross-check inter-modules

| Connexion | Statut | Evidence |
|---|---|---|
| FE Upload→useImageAnalysis (sourceMode) | ✅ OK | `useImageAnalysis.ts:242` body include sourceMode |
| FE EnhancementFlow→useEnhancementGeneration (sourceMode) | ✅ OK | `EnhancementFlow.tsx:311+377` |
| BE analyze-image gating extraction | ✅ OK | `analyze-image/index.ts:1565` `personaExtractionAllowed` |
| BE enhance-image gating injection (4 blocks) | ✅ OK | `enhance-image/index.ts:540, 1574-1619` |
| Persona block ↔ derivativeBlender | 🔴 NON-CONNECTÉ | `personaEngine.ts:24-27` declares "V33 candidate" |
| Positive anchors ↔ Replicate prompt syntax | 🔴 NAÏF | Aucun renforcement / multi-position / negative_prompt parallèle |
| Negative anchors ↔ Replicate negative_prompt | 🔴 NON-CONNECTÉ | Pas d'injection vers le param négatif du modèle |
| Refinement path ↔ sourceMode propagation | 🟡 À AUDITER | `EnhancementFlow.tsx:316-326` handleRefine ne liste pas sourceMode |

---

<a id="scorecard"></a>
## Synthèse globale — Scorecard

| Axe | Score | Statut | Commentaire clé |
|---|---|---|---|
| **Bug 1 — Character leak (prompt)** | 8.5/10 | 🟡 | Architecture FE↔BE solide, manque durcissement refinement + UX feedback |
| **Bug 1 — Character leak (UI)** | 7/10 | 🟡 | 2 commits récents fix la reference photo ; à valider en repro |
| **Bug 2 — Persona Style Matrix priorité** | 4/10 | 🔴 | Hiérarchie déclarative présente, exécution stochastique |
| **Bug 2 — Negative anchors propagation** | 2/10 | 🔴 | Non-câblé au derivativeBlender (V33 candidate auto-déclaré) |
| **Bug 2 — Positive anchors emphasis** | 3/10 | 🔴 | Pas de répétition / no_emphasis_syntax / negative_prompt complement |
| **Bug 2 — Arbitration layer Persona vs Derivative** | 1/10 | ⛔ | Inexistant — c'est le cœur du Bug 2 |
| **Documentation V32.10 backlog reporting** | 5/10 | 🟠 | Phase 3 a différé 4 conflits sans communication explicite à l'user |

**Score global pondéré** : **4.4/10** 🔴 (poids 30 % Bug 1, 70 % Bug 2 selon priorité user)

---

<a id="plan-30-to-3"></a>
## Plan 30 TO 3 — Résolution Bug 1 + Bug 2

30 plans simulés mentalement → top 3 :

```
+-------------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) — "Persona-Override Arbitration Layer"              |
|   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10                |
|                                                                         |
| Pourquoi: attaque la racine du Bug 2 (l'arbitration absente) avec       |
| une approche additive Zero-Deconstruction. Ajout de 3 mécanismes :      |
|   1. Wrap derivative output via `applyPersonaOverride(derivativePrompt, |
|      personaContext)` qui STRIP les directives clothing/scene/aesthetic |
|      conflictuelles avec persona.{clothes/architecture/decor/aesthetic} |
|   2. Persona Style Matrix DOUBLEMENT INJECTÉ : prepended (déjà fait) +  |
|      appended à la fin du prompt en CAPS LOCK avec "OVERRIDE: ignore    |
|      any wedding gown / suit / costume — clothing is {tracksuit}"       |
|   3. Negative anchors → propagés au paramètre `negative_prompt` Replicate|
|      (FLUX/Nano supportent négative prompts natif)                      |
|                                                                         |
| Fichiers: personaEngine.ts (+50 lignes), enhance-image/index.ts (+20),  |
|           contextualDerivatives.ts (1 fonction wrapper +30 lignes),     |
|           derivativeBlender.ts (négatives +25), aiClient.ts (negative_  |
|           prompt injection +10)                                         |
|                                                                         |
| Risques: la modification de l'ordonnancement du prompt creative pourrait|
|          impacter les scores quantum (skin/identity) — à benchmarker    |
|          avant déploiement. Fallback feature flag PERSONA_OVERRIDE_v33  |
|                                                                         |
| Bonus: résout aussi Bug 2.B (negative_anchors) qui était V33 candidate. |
|        Élève le score Bug 2 4/10 → 9/10                                 |
+-------------------------------------------------------------------------+
| PLAN B — "Negative Prompt Injection seul"                               |
|   Impact: 6/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10                |
|                                                                         |
| Pourquoi: focus minimum-viable sur les NEGATIVE_ANCHORS qui sont        |
| auto-déclarés "V33 candidate" → fix la moitié du Bug 2 sans toucher     |
| à l'arbitration positive.                                               |
|                                                                         |
| Fichiers: personaEngine.ts (+10), aiClient.ts (negative_prompt +15)     |
|                                                                         |
| Risques: ne résout pas le conflit "wedding gown" vs "tracksuit" —       |
|          n'attaque que les "FORBIDDEN elements". Score Bug 2 4/10 → 6/10|
|                                                                         |
| Limite: Bug 2.A (clothing override) reste non résolu — le user verra    |
|         encore le 1/4 success rate sur "anime + motorcycle"             |
+-------------------------------------------------------------------------+
| PLAN C — "Bug 1 UX Fix + Bug 2 ignoré"                                  |
|   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 4/10               |
|                                                                         |
| Pourquoi: si user était mal compris, peut-être que tout le besoin se    |
| résume à un badge "Character non utilisé en ce mode" + un fix mineur    |
| sur reference photo display incomplet.                                  |
|                                                                         |
| Fichiers: EnhancementFlow.tsx (+badge), Upload.tsx (+helper text)       |
|                                                                         |
| Risques: ne résout PAS le problème principal. À éviter sauf si l'user   |
|          confirme qu'il ne veut pas l'arbitration layer (improbable).   |
+-------------------------------------------------------------------------+
```

**Recommandation forte Claude : PLAN A**. Justification :
- Attaque les 3 sous-axes Bug 2 simultanément (override + emphasis + negative)
- Reste Zero-Deconstruction (wrappers + appends conditionnels)
- Le user a explicitement demandé "que ces critères [persona] prennent le dessus" — Plan A est la seule réponse à cette demande verbatim
- Effort modéré (~6h) pour impact massif (4/10 → 9/10)

---

<a id="pareto"></a>
## Matrice de priorisation Pareto

### P0 (urgent, < 2h)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P0-1 | Câbler `negative_anchors` au paramètre `negative_prompt` de Replicate (FLUX/Nano) | 1h | Score Bug 2.B 2/10 → 8/10 | `aiClient.ts` + `personaEngine.ts` |
| P0-2 | Ajouter Persona Override TAIL block (rappel CAPS en fin de prompt creative) | 1h | Score Bug 2.A 4/10 → 7/10 | `enhance-image/index.ts` ligne 1787 |
| P0-3 | Test repro Bug 1 UI : confirmer en mode Image que `[GATING_AUDIT]` log montre `characterFeaturesEnabled: false` | 30min | Validation A.3 | Browser console + Supabase logs |

### P1 (sprint suivant, < 4h)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P1-1 | `applyPersonaOverride()` wrapper qui STRIP les directives derivative conflictuelles avec persona | 3h | Score Bug 2.A 7/10 → 9/10 | `contextualDerivatives.ts` (nouveau wrapper) |
| P1-2 | Refinement path : ajouter sourceMode + characterId à `handleRefine` params | 30min | Bug 1 8.5/10 → 9.5/10 | `EnhancementFlow.tsx:316-326` |
| P1-3 | UX badge "Character non utilisé dans ce mode" en mode Image quand un default character existe | 1h | Bug 1 perçu 7/10 → 9/10 | `EnhancementFlow.tsx` |
| P1-4 | Tests Deno : `personaEngine_test.ts` + new `arbitration_test.ts` couvrant 6 conflits (clothing, scene, aesthetic, art, decor, makeup) | 2h | Régression prevention | `_shared/personaEngine_test.ts` |

### P2 (vague future)

| # | Item | Effort | Impact |
|---|---|---|---|
| P2-1 | Multi-derivative blending awareness in arbitration (3 derivatives @ 33 % each) | 4h | Edge case complexe |
| P2-2 | Persona Style Matrix weighted (user can dial up/down vs derivative) | 6h | UX raffinement |
| P2-3 | Telemetry persona conflict detection (track which derivatives lose vs persona) | 2h | Data-driven Phase 4 tuning |

---

<a id="footer"></a>
## Pied de page

| Champ | Valeur |
|---|---|
| **Date** | 2026-04-27 |
| **Auditeur** | Claude Opus 4.7 (1M context) |
| **Mode** | READ-ONLY (Phase 1.5 — formal audit, no code modified) |
| **Score global pondéré** | 4.4/10 🔴 (Bug 2 dominant le score) |
| **Bug 1 (character leak prompt)** | 8.5/10 — résolu architecturalement V32.10, durcir refinement + UX |
| **Bug 1 (UI cosmétique)** | 7/10 — 2 commits récents, à valider en repro |
| **Bug 2 (persona vs derivative)** | 4/10 — **non résolu, différé V32.11+ par Phase 3** |
| **Plan recommandé** | PLAN A — Persona-Override Arbitration Layer (P0+P1, ~6h) |
| **Loi Zero Deconstruction** | ✅ Plan A respecté (wrappers + appends conditionnels) |
| **Phase 2.5 ouverte** | OUI — questions bloquantes ci-dessous avant tout code |

### Questions bloquantes pour Phase 2.5 (avant exécution)

1. **Confirmation Bug 1** : peux-tu confirmer si "le character s'ouvre" = visuel UI uniquement (badge, miniature, reference photo) OU influence visible sur le rendu final (skin tone, gender preserved alors que l'image source est différente) ? → reco Claude : si UI seulement, P0-3 suffit ; si rendu, on a un leak prompt non-détecté à investiguer.

2. **Validation PLAN A vs B vs C** : tu veux la résolution complète (Plan A, ~6h) ou la version minimale (Plan B, ~1.5h) ? → reco Claude : **Plan A** — répond verbatim à ta demande "que ces critères prennent le dessus".

3. **Scope Plan A — Creative seulement, ou aussi Faithful ?** : le persona block est gated CREATIVE-only (QUARANTAINE v18.11). En Faithful, il n'y a pas de Persona Style Matrix → conflit n'existe pas. → reco Claude : Creative seulement (cohérent avec l'archi).

4. **Negative prompt Replicate** : FLUX 2 MAX et Nano Banana acceptent `negative_prompt` mais avec des comportements légèrement différents. → reco Claude : implémenter pour les 2, avec test E4 par modèle.

5. **Telemetry conflict detection (P2-3)** : opt-in maintenant ou plus tard ? → reco Claude : plus tard (P2) — focus livrable d'abord.

### Projection d'effort selon les réponses

- **Si Plan A complet** (P0 + P1) : ~6h, 5 fichiers touchés, score visé Bug 2 4/10 → 9/10. Bug 1 UI badge inclus.
- **Si Plan B seul** (P0 only) : ~2h, 2 fichiers, score Bug 2 4/10 → 6/10 (incomplet).
- **Si Plan A + UI fix Plan C** : ~7h, score global 4.4/10 → 9.2/10.

**Aucun code ne sera modifié avant ta confirmation explicite des points 1+2+3.** (Phase 2.5 obligatoire.)

---

*Fin du rapport AUDIT_CHARACTER_LEAK_PERSONA_VS_DERIVATIVE_2026-04-27.md*

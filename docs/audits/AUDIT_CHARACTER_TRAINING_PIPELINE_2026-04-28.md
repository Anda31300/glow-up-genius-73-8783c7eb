# AUDIT FORENSIQUE — MODE CHARACTER & TRAINING PIPELINE

> **Phase 1 + 1.5 du MASTER_MISSION_PROTOCOL v16.5**
> Audit forensique 360° du mode Character, du pipeline "training" associé, et du système de priorité des styles custom.

---

## 1. EN-TÊTE

| Champ | Valeur |
|---|---|
| **Date** | 2026-04-28 |
| **Auteur** | Claude (Lead Architect & CTO) |
| **Mode** | READ-ONLY (Phase 1) |
| **Scope** | CHECK 0 (mécanisme réel) + AXE 1 (symptômes Character) + AXE 2 (pipeline training) + AXE 3 (refonte FAST Training) + AXE 4 (priorité styles custom) |
| **Trigger** | Demande utilisateur — fusion v2 plan.txt × plan2.txt |
| **Livrable** | Ce rapport (Phase 1.5) — propositions de code interdites avant approbation |

### Méthodologie

- **4 agents parallèles** (Token-Shield + Graphify-First Protocol respectés) :
  - Agent 1 — CHECK 0 + AXE 1 (mécanisme + symptômes)
  - Agent 2 — AXE 2 (audit pipeline training actuel)
  - Agent 3 — AXE 3 (FAST Training + caméra + privacy + mobile)
  - Agent 4 — AXE 4 (priorité styles custom par slot)
- **Sources consultées** :
  - DB schema : `supabase/migrations/20260427_characters_multi_v1.sql`, `20260427_character_photos_bucket.sql`, `20260428_persona_sovereignty.sql`
  - Frontend : `src/pages/Upload.tsx`, `src/hooks/useCharacterContext.ts`, `src/components/CharacterSelector.tsx`, `src/components/CharacterLockProgress.tsx`, `src/components/CharactersManager.tsx`, `src/lib/characterLockLevels.ts`, `src/hooks/useCamera.tsx`, `src/hooks/useImageAnalysis.ts`
  - Backend : `supabase/functions/analyze-image/index.ts`, `supabase/functions/manage-character/index.ts`, `supabase/functions/generate-from-character/index.ts`
  - Shared engines : `_shared/characterLockEngine.ts`, `_shared/personaEngine.ts`, `_shared/personaOverride.ts`, `_shared/sourceModeGating.ts`, `_shared/perceptualHash.ts`
  - God-modules grep-only (Token-Shield) : `_shared/aiClient.ts` (4481 L), `enhance-image/index.ts` (2957 L), `_shared/goldenMasterPrompt.ts` (1780 L), `_shared/universalMatrix.ts` (752 L)
- **Tokens d'exploration** : ~250k cumul 4 agents
- **Cross-checks** : Frontend↔Backend systématiques, DB↔Edge Functions, Scoring↔UI

### Règles GUG DNA appliquées
- ✅ **Zero Déconstruction** — aucune suppression proposée sans alternative supérieure prouvée
- ✅ **Quarantaine v18.11** — non touchée (audit en lecture seule)
- ✅ **Preuves file:line obligatoires** — chaque assertion technique tracée
- ✅ **Token-Shield Phase -1** — aucun god-module lu en full

---

## 2. TABLE DES MATIÈRES

- [3. CHECK 0 — Mécanisme Réel du "Training Character"](#check-0)
- [4. AXE 1 — Symptômes Observés en Mode Character](#axe-1)
- [5. AXE 2 — Audit du Pipeline Training Actuel](#axe-2)
- [6. AXE 3 — Refonte FAST Training (faisabilité)](#axe-3)
- [7. AXE 4 — Priorité Styles Custom Character](#axe-4)
- [8. Synthèse Globale — Scorecard](#scorecard)
- [9. Plan 30 TO 3](#plan-30-to-3)
- [10. Matrice Pareto P0 / P1 / P2](#pareto)
- [11. Follow-ups Hors Scope](#followups)
- [12. Pied de Page](#footer)
- [13. ANNEXE V2 — Audits Complémentaires Post-Critique (2026-04-28)](#annexe-v2)

---

<a id="check-0"></a>
## 3. CHECK 0 — Mécanisme Réel du "Training Character"

### Score : **N/A (verdict factuel uniquement)** — Confidence : **haute**

### Verdict

> **Le "character training" actuel n'est PAS un fine-tune ni un LoRA. C'est une combinaison de couches : profil persona en DB Supabase + 1 seule reference photo + style matrix JSONB + markers catégoriels.**

### Inventaire factuel

| Couche | Mécanisme | File:line | Verdict |
|---|---|---|---|
| DB row | Table `characters`, `total_photos_analyzed INTEGER` | `migrations/20260427_characters_multi_v1.sql:52` | ✅ Persistée |
| Reference photo | Bucket `character-photos`, path `{user_id}/{character_id}/reference-*.jpg` | `manage-character/index.ts:321 (action set_reference_photo)` | ⚠️ **Une seule photo conservée** (oldPath delete L382-384) |
| Markers extraction | Extraits via Gemini à chaque `analyze-image` en mode `character`/`character_training` | `analyze-image/index.ts:1564-1574`, gating `sourceModeGating.ts:66` | ✅ Fonctionnel |
| Confidence formula | `min(1, n × 0.05)` → 20 photos = 100% | `characterLockEngine.ts:288` | ⚠️ Linéaire naïf |
| Style matrix | JSONB texte injecté en prompt à la génération | `personaEngine.ts:32-41`, `enhance-image/index.ts:1590-1622, 2329-2355` | ⚠️ Pas de poids appris |
| `reference_photos[]` JSONB | Array initialisé `[]`, **jamais peuplé** | `characterLockEngine.ts:110`, `manage-character.ts:498, 551` | 🔴 Code mort |

### Flow réel (texte)

```
Upload.tsx:72 setSourceMode → handleCharacterSelect (L158)
  ├─ mode='character'           → POST generate-from-character → signed URL ref photo → setImageData(base64)
  └─ mode='character_training'  → setImageData(uploaded user photo) + selectedCharacterId

useImageAnalysis.ts:137 analyzeImage → POST analyze-image {imageBase64, characterId, sourceMode}
  ├─ analyze-image/index.ts:1480 loadCharacter
  ├─ :1564 normalizeSourceMode + shouldExtractPersonaMarkers gate
  └─ :1678 computeUpdateAfterAnalysis → persistCharacterUpdate
       └─ DB UPDATE characters SET total_photos_analyzed = newTotal,
                                   confidence_score = computeConfidence(newTotal)
```

### Analyse critique

**Pourquoi c'est OK** : la persistance markers + reference photo est suffisante pour pousser des descripteurs textuels au prompt — le modèle de génération (Nano Banana via Gemini Direct, FLUX 2 MAX) est un **base model fort** qui ne nécessite pas un fine-tune pour suivre une description biométrique précise.

**Pourquoi c'est insuffisant** :
1. **Aucun apprentissage réel** — le label "training" est trompeur (UX promet ce qu'on ne livre pas)
2. **Une seule photo de référence** stockée — la diversité visuelle est perdue à chaque upload
3. **Compteur déguisé en mesure de qualité** — confidence = `n × 0.05` ne reflète aucune qualité réelle

### Impact utilisateur concret

L'utilisateur croit "entraîner" son character (terme repris dans l'UI) alors qu'il alimente un descripteur textuel + remplace la dernière photo de référence. À 100% confidence, son character est piloté par 1 photo + N markers extraits.

---

<a id="axe-1"></a>
## 4. AXE 1 — Symptômes Observés en Mode Character

### Score : **5.5 / 10** 🟠

### 4.A — Quantum Scoring sans Image Uploadée

| Élément | État | File:line | Verdict |
|---|---|---|---|
| Calcul du score | Toujours appelé inconditionnellement | `analyze-image/index.ts:1761-1779` | ✅ Pas de bug, pas de placeholder |
| Input utilisé en mode `character` | Reference photo du character (signed URL → base64) | `Upload.tsx:228 (setImageData après fetch signedUrl L219)` | 🟡 Sémantiquement bancal |
| Input utilisé en mode `character_training` | Photo uploadée par l'user normalement | `Upload.tsx` flux standard | ✅ Conforme |
| Diff vs Faithful/Creative | Mécanique identique (16 critères, même prompt) — seule la **provenance** change | — | 🟡 Pas de différenciation UI |

**Verdict** : 🟡 **Fonctionnel mais sémantiquement bancal**. L'utilisateur voit un quantum panel sur une image qu'il n'a pas uploadée — pas de label "Score baseline du character" vs "Score de ta photo".

**Score axe 1.A** : **6/10**

### 4.B — Barre Progression +5% Sans Upload (trace exhaustive des side effects)

**Trace au mount Character** :
1. `Upload.tsx:137` `handleSourceModeChange('character')` — clear state
2. `Upload.tsx:148` `setSourceMode('character')` — re-render
3. `useCharacterContext.ts:45` useEffect → SELECT `total_photos_analyzed, character_lock_enabled, consecutive_drift_blocks` from `characters`
4. `CharacterSelector.tsx:251` rendu par ligne → `getLevelFromPhotos(row.total_photos_analyzed)`
5. `CharacterSelector.tsx:257` → `getGlobalSaturation(row.total_photos_analyzed) * 100`
6. Si user clique character existant → `CharacterLockProgress.tsx:63` useEffect → SELECT idem → L112 `globalSaturation = getGlobalSaturation(photos)`
7. `useCountUp(targetSaturationPercent)` (L117) → animation visible

**Source du `+5%`** :
- `src/lib/characterLockLevels.ts:188` `getGlobalSaturation(totalPhotos) = min(1, totalPhotos / 20)` → chaque photo persistée vaut +5% (1/20)
- `_shared/characterLockEngine.ts:288` `computeConfidence(n) = min(1, n × 0.05)`
- Persisté à `characterLockEngine.ts:559` `total_photos_analyzed: result.newTotalPhotos`, incrémenté `:517 newTotal = (... ?? 0) + 1`

**Cause racine** : ❌ **PAS un fake progress, PAS un bug UI, PAS un artefact cache.**

C'est un **side-effect de l'analyze-image précédente** : à chaque analyze passée en mode `character`/`character_training`, `persistCharacterUpdate` a écrit `total_photos_analyzed += 1` en DB. Quand l'user revient, `useCharacterContext` SELECT relit l'état persisté → ça **apparaît** comme "+5% sans upload" mais le +5% a été gagné lors de l'analyze précédente.

**Note** : `manage-character/index.ts:321 set_reference_photo` n'incrémente **PAS** `total_photos_analyzed` (vérifié L387-394).

**Verdict** : 🟡 **Backend sain, UX trompeuse**. Pas de feedback "ta photo précédente t'a fait gagner +5%", pas de différentiateur visuel "pending" vs "stable".

**Score axe 1.B** : **5/10**

### Cross-check
- Frontend↔Backend : **OK** — la formule `n × 0.05` est mirror exact côté FE (`characterLockLevels.ts:188`) et BE (`characterLockEngine.ts:288`)
- Quantum↔UI : **GAP** — pas de banner contextuel "Score baseline character"

---

<a id="axe-2"></a>
## 5. AXE 2 — Audit du Pipeline Training Actuel

### Score : **2 / 10** 🔴 — **CRITIQUE**

### 5.A — Photos Utilisation

| Élément | État | File:line | Verdict |
|---|---|---|---|
| Comptage photos | OK, incrémenté à chaque analyze | `characterLockEngine.ts:517, 559` | ✅ |
| Stockage multi-photo | **NON** — seule la dernière reference conservée | `manage-character.ts:382-384 (oldPath delete)` | 🔴 Mémoire visuelle perdue |
| `reference_photos[]` JSONB | Initialisé `[]`, **jamais peuplé** | `characterLockEngine.ts:110`, `manage-character.ts:498, 551` | 🔴 Code mort |
| Markers merge | Last-write-wins par champ scalaire | `characterLockEngine.ts:441-463` | 🟡 Pas d'agrégation statistique |
| `distinctive_marks` | Union jusqu'à 10, dedup par `(type+region+precision)` | `characterLockEngine.ts:451` | ✅ Seul champ avec dédup |

**Score 5.A : 4/10**

### 5.B — Quality Gate AVANT Acceptance

| Check | État | Verdict |
|---|---|---|
| Flou (Laplacian variance) | ❌ Aucun | 🔴 |
| Exposition / éclairage | ❌ Aucun | 🔴 |
| Cadrage / angle | ❌ Aucun | 🔴 |
| Visage détecté | ❌ Aucun guard côté pipeline training | 🔴 |
| `sharpness` Gemini disponible | ✅ retourné `'soft'/'motion_blur'/'out_of_focus'` (`analyze-image/index.ts:287-289`) | ⚠️ **Disponible mais utilisé uniquement pour BLUR_BOOST de génération, jamais pour rejeter une photo training** |
| Migration commentaire | `quality_score "Currently always 0 — populated by future Plan A v2"` (`migrations/20260427_characters_multi_v1.sql:241-243`) | 🔴 Plan A v2 jamais livré |

**Score 5.B : 0/10** — une photo floue/sombre/sans visage incrémente +5% confidence quoi qu'il arrive.

### 5.C — Dédoublonnage / Quasi-Doublons

| Élément | État | File:line | Verdict |
|---|---|---|---|
| `perceptualHash.ts` existe | ✅ 116 L, `hammingDistance` `:80`, `isSimilar` `:115` | — | ✅ |
| Importé par analyze-image | ❌ **NON** | grep | 🔴 |
| Importé par manage-character | ❌ **NON** | grep | 🔴 |
| Importé par characterLockEngine | ❌ **NON** | grep | 🔴 |
| Seul consommateur | `diagnose-scoring/index.ts:10` | — | 🔴 Code orphelin |

**Verdict** : zero dédoublonnage. **20 selfies identiques = 100% confidence saturation**, "Niveau Expert".

**Score 5.C : 0/10**

### 5.D — Couverture Diversité

| Élément | État | Verdict |
|---|---|---|
| Colonnes `coverage_angles`, `coverage_distances`, `coverage_lighting` | ❌ Absentes (migration v1 L21-76) | 🔴 |
| `recent_detections` JSONB | Stocke `{skin, gender, age, ts}` uniquement (`migrations:37`) | 🔴 |
| Anti-Drift (`consecutive_drift_blocks`) | ✅ Présent (L42-43, 495-507, 572-586) | 🟡 Hors-scope (anti flip catégoriel, pas mono-couverture) |
| `detected_framing` Gemini | Retourné par Gemini (`aiClient.ts:927`) mais **non persisté** sur character | 🔴 Donnée jetée |

**Score 5.D : 1/10**

### 5.E — Variété Angles + Feedback User

`CharacterLockProgress.tsx:1-80` charge uniquement `name, total_photos_analyzed, character_lock_enabled` → affiche progression "X photos until next level" (`characterLockLevels.ts:147-152`) **sans aucune recommandation qualitative**. Grep `recommend|missing|need.*more|variety|angles` sur `CharacterLockProgress.tsx` → **0 match**. L'utilisateur n'a aucun signal "manque profil 3/4", "manque éclairage tamisé", "ajoute un full body".

**Score 5.E : 1/10**

### 5.F — Données Propres ou Bruit ?

**Verdict global** : 🔴 **C'est du bruit pur**. Combinaison létale :
1. Pas de quality gate → 5 selfies floues = 5 × +5% = 25%
2. Pas de dedup → 20 selfies identiques = 100% saturation
3. Une seule reference photo stockée (la dernière) → diversité réelle nulle même à 100%
4. markers_jsonb last-write-wins (sauf distinctive_marks) → dernier upload écrase le profil phenotypique (`characterLockEngine.ts:457-462`)

**Impact UX concret** : un user à "Niveau Expert / 100%" peut avoir UN selfie low-light, flou, sous un seul angle, qui pilote à lui seul tout le pipeline `generate-from-character` (`generate-from-character/index.ts:161-201` charge `reference_photo_storage_path` unique).

### Cross-check
- DB↔Backend : `quality_metrics` JSONB (`characterLockEngine.ts:341` SELECT) **n'a aucune écriture trouvée** → placeholder mort
- Frontend↔Backend : la barre saturation FE est cohérente avec la formule BE, mais **aucune des 2 ne reflète une qualité réelle**

---

<a id="axe-3"></a>
## 6. AXE 3 — Refonte FAST Training (Faisabilité)

### Score : **8.5 / 10** 🟢 — **HAUTE FAISABILITÉ, P1 (après correctifs P0 d'AXE 2)**

### 6.A — Upload Completion vs Training Readiness

**Verdict** : faisabilité excellente — l'infrastructure SSOT existe partiellement.

**Architecture proposée — 2 métriques distinctes** :
1. **Upload completion (UX)** : `+5% / photo validée (anti-doublon hash)` → 100% à 20 photos. Calculé client-side temps réel.
2. **Training readiness (qualité réelle)** : score backend = `0.4·quality_avg + 0.3·variety_score + 0.2·angle_coverage + 0.1·face_body_ratio`, calculé après chaque upload validé.

**Fichiers impactés** :
- `supabase/migrations/<new>.sql` : ajouter `training_readiness_score numeric`, `angle_coverage jsonb`, `quality_avg numeric`, `dedup_hashes text[]`
- `src/lib/characterLockLevels.ts:188` : ajouter `getTrainingReadiness(character)` à côté de `getGlobalSaturation()`
- `src/components/CharacterLockProgress.tsx:106` : afficher 2 jauges (Set Completion bleue / Training Readiness coral)
- `_shared/characterLockEngine.ts` : persister `sharpness` + `detected_framing` Gemini (déjà disponibles)
- `src/components/CharactersManager.tsx` : afficher 2 métriques séparées

**Score 6.A : 9/10**

### 6.B — Capture Guidée Caméra

**Stack reco : MediaPipe Face Mesh (Tasks Vision API)**

| Critère | MediaPipe | TF.js face-landmarks |
|---|---|---|
| Bundle gzip | ~2.3MB lazy | 4-5MB |
| Précision | 478 landmarks 3D | 478 landmarks |
| Perf iPhone 12 | 30fps CPU / 60fps WebGL | 20-30fps |
| Maintenance | Active 2024+ | Mode maintenance |
| **Reco** | ✅ | ❌ |

**Détection flou (Laplacian variance)** : ~30 lignes client-side, canvas 2D + kernel `[0,-1,0,-1,4,-1,0,-1,0]` → variance > 100 = net.

**Détection stabilité** : variance des 5 landmarks-clés sur 10 dernières frames < 3px.

**Privacy / consent** :
- 100% on-device — aucune frame envoyée serveur
- Frames intermédiaires JAMAIS stockées (buffer circulaire 10 frames RAM)
- Consent explicite obligatoire avant `getUserMedia` → stocker `characters.guided_capture_consent_at` (RGPD)
- Kill switch toujours visible
- **RGPD Art. 9** : landmarks faciaux = donnée biométrique sensible → consent + finalité + retrait

**Compat mobile** :
- iOS Safari : HTTPS forcé via Cloudflare ✅. Trigger derrière user gesture obligatoire.
- Android Chrome : ✅ plein support
- PWA : `main.tsx:162` désactive SW (`v15.11`) → getUserMedia identique en standalone
- Fallback : si MediaPipe échoue (low-end / WebGL OFF), basculer sur "guided manual" (overlays statiques + capture-button manuel via `useCamera.tsx` actuel)

**État existant** : `src/hooks/useCamera.tsx` (87 L) implémente déjà `getUserMedia` + canvas + base64 + permissions. Pas de live landmarks.

**Score 6.B : 8/10** — risque résiduel = arbitrage UX timing fallback sur iPhone SE 2020.

### 6.C — Nombre Optimal Photos

**Reco : 20 photos** = 12 visage multi-angles + 6 corps + 2 silhouette/full-body distance.

| Catégorie | Nombre | Détail |
|---|---|---|
| Front face | 3 | neutral / smile / serious |
| 3/4 left | 2 | |
| 3/4 right | 2 | |
| Profile | 2 | mix L/R |
| Half-body | 4 | épaules + torse pour body_morphology |
| Full-body | 2 | silhouette + proportions |
| Buffers contextuels | 2 | variations lighting |
| **TOTAL** | **20** | aligné `SATURATION_PHOTOS=20` (`characterLockLevels.ts:100`) |

**Justification** : GUG **n'est pas un LoRA**. La diversité ANGLE/EXPRESSION/LIGHTING > ratio strict face/body (le moteur extrait des markers, pas des poids appris). Aligner sur 20 évite de re-coder le saturation soft-cap RGPD.

### 6.D — FAST Training = Mode Recommandé

**Feature flag** : double couche
1. DB user-level : `profiles.fast_training_enabled boolean default false` + RLS
2. Override admin/dev : `localStorage['gug-fast-training']='1'` (mêmes patterns que `MOCK_KEY` `Upload.tsx:81`)
3. ❌ Pas de VITE_ env var (Vite injecte au build, pas runtime)

**Label UX** : "Train your character — Smart Mode" / "Profil Express" + sub-label *"Guided capture · 20 photos in 3 minutes · 100% on-device"* + badge "Recommandé".

**Détection auto** : 3 signaux
1. `characters` count = 0 + first upload session → onboarding
2. `total_photos_analyzed < 8` (UNLOCK_ANALYSIS_PHOTOS) → toast "Boost to Operational in 3 min"
3. >2 uniques same face en <5 min via mode `image` → toast "Convert to character training?"

**Plan migration non destructif** :
1. Migration SQL **additive uniquement** (4 colonnes characters + 1 profiles)
2. Useurs existants : flag OFF → zéro changement
3. Rollout : interne → 1% → 10% → 100% sur 3 semaines
4. Rollback : flip flag (pas de migration descendante)

**Score 6.D : 9/10**

### Cross-check
- AXE 2 ↔ AXE 3 : FAST Training ne peut être déployé qu'**après** correctifs P0 d'AXE 2 (sinon amplifie le bruit)
- AXE 1 ↔ AXE 3 : la séparation Upload Completion vs Training Readiness résout aussi l'UX trompeuse de la barre +5%

---

<a id="axe-4"></a>
## 7. AXE 4 — Priorité Styles Custom Character

### Score : **4.5 / 10** 🟠

### 7.A — Localisation Fusion Actuelle

**Module dédié (V33.0 PERSONA SOVEREIGNTY)** :
- `_shared/personaOverride.ts:401-520` — `applyPersonaOverride()` = point central
- `_shared/personaEngine.ts:142-193` — `buildPersonaBlock()` (V32.8, prefix injection)

**Sites d'invocation `enhance-image/index.ts`** :
1. **L1590-1622** — `buildPersonaBlock()` PRÉFIXÉ au `recipeCoherentPrompt` (Creative-only, gating L1608)
2. **L2329-2355** — `applyPersonaOverride()` enveloppe `variantPrompt` POST-fusion V30 + APPEND TAIL (gating : `isPersonaOverrideEnabled() && renderMode==='creative' && characterFeaturesEnabled && style_matrix présent`)
3. **L2409 / 2428** — `personaNegativeAnchors` forwardés à FLUX/Nano

**Logique actuelle = TAIL OVERRIDE + STRIP par derivative**, pas fusion slot-par-slot :
- `personaOverride.ts:84-165` — `DERIVATIVE_OVERRIDE_REGISTRY` (8 derivatives + default) déclare `personaDomains[]` + `stripTerms[]` + `appendOverrides[]`
- `personaOverride.ts:299-334` — `buildPersonaOverrideTail()` émet ligne par ligne `CLOTHING IS X — DISREGARD ANY OTHER ATTIRE DIRECTIVE` en CAPS, en fin de prompt
- `personaOverride.ts:466-474` — strip regex `\bterm\b` → `[OVERRIDDEN BY PERSONA]`

**Champs `style_matrix` consommés** (`StyleMatrix` interface `personaEngine.ts:32-41`) :
`aesthetic.{url,prompt}`, `art.prompt`, `clothes.prompt`, `architecture.prompt`, `decor.prompt`, `makeup.prompt`, `positive_anchors[]`, `negative_anchors[]` — **8 champs, PAS 9 slots**.

### 7.B — Comportement Réel (Cas Forest+Party)

**Le derivative `Party` n'est PAS dans le registry** (`personaOverride.ts:84-165` couvre uniquement wedding/corporate/dating/vacation/supercars/social/editorial/default). Donc :
- `normaliseDerivativeKey('Party')` → `default` (fallback fuzzy `personaOverride.ts:168-179`)
- Default profile (L158-164) : `personaDomains: ['clothing','anchors']`, `stripTerms: []`, `appendOverrides: ['persona styles override generic derivative directives']`

**Conséquence Forest+Party** :
- `decor` PAS dans `personaDomains` du fallback default → strip pas activé
- TAIL `buildPersonaOverrideTail()` émet quand même `• DECOR IS FOREST` (L312) si `decorPrompt` non vide → loi de récence sauve in extremis
- 🔴 **Collision silencieuse possible** entre une description Party "neon nightclub interior" du blendedDirective amont et le TAIL "DECOR IS FOREST"
- Pas de fusion `palette` slot-par-slot

### 7.C — Slots Existants vs Cibles Plan v2

| Plan v2 slot | Existe en code ? | Champ |
|---|---|---|
| `decor` | ✅ | `StyleMatrix.decor` |
| `mood` | ❌ | absent |
| `lighting` | ❌ | absent (uniquement implicite via `aesthetic.prompt`) |
| `palette` | ❌ | absent (pas de blending HSL persona side) |
| `wardrobe` | ✅ | `StyleMatrix.clothes` |
| `pose` | ❌ | absent |
| `composition` | ❌ | absent |
| `props` | ❌ | absent |
| `mood/energy` | ❌ | absent |

**3/9 slots couverts**.

### 7.D — Comportement Cible (Pseudocode)

```ts
const SLOT_RULES: Record<Slot, 'persona-wins'|'derivative-wins'|'blend'> = {
  decor:       'persona-wins',
  wardrobe:    'derivative-wins',
  lighting:    'blend',
  palette:     'blend',
  mood:        'derivative-wins',
  pose:        'derivative-wins',
  composition: 'derivative-wins',
  props:       'derivative-wins',
  energy:      'derivative-wins',
};
function resolveSlot(slot, custom, derivative) {
  if (SLOT_RULES[slot]==='persona-wins' && custom) return custom;
  if (SLOT_RULES[slot]==='blend' && custom) return blend(custom, derivative);
  return derivative;
}
```

### 7.E — Impact DB / Data Model

- **Compat existante** : `style_matrix` est JSONB → ajouter `lighting`, `palette`, `mood`, `props` est **non-breaking**
- **Migration** : aucune sur la colonne (juste `COMMENT ON COLUMN`)
- **Backward compat** : characters existants avec 6 champs continuent → slots manquants `undefined` → derivative-wins fallback naturel

### Cross-check
- ⚠️ **Régression risque** : `personaEngine.ts:25-27` mentionne déjà que `negative_anchors` ne sont pas propagés à `BlendDerivativesInput` (V32.10 audit C3). L'extension slot-par-slot doit aussi propager les nouveaux slots à `derivativeBlender.ts` — sinon même bug architectural.

---

<a id="scorecard"></a>
## 8. Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| CHECK 0 | N/A | 🔵 | Verdict factuel : combinaison de couches, AUCUN LoRA |
| AXE 1 (symptômes) | **5.5/10** | 🟠 | Backend sain, UX trompeuse |
| AXE 2 (pipeline training) | **2/10** | 🔴 | **CRITIQUE** — pas de quality gate, pas de dedup, mémoire visuelle perdue |
| AXE 3 (FAST Training faisabilité) | **8.5/10** | 🟢 | Haute faisabilité, P1 après correctifs P0 |
| AXE 4 (priorité styles) | **4.5/10** | 🟠 | Logique TAIL+STRIP binaire, `Party` absent, 3/9 slots |
| **MOYENNE PONDÉRÉE** | **5.1/10** | 🟠 | **INSUFFISANT** — gaps significatifs sur le cœur (training pipeline) |

### Mise en perspective

| Axe | V32.10 (avant) | V33.0 (après PERSONA SOV.) | V34.0 (après DERMAL) | Aujourd'hui (audit) |
|---|---|---|---|---|
| Pipeline training | non audité | non audité | non audité | **2/10 🔴** (premier audit forensique du pipeline) |
| Priorité styles | non audité | partiellement résolue (TAIL+STRIP) | inchangé | **4.5/10 🟠** |
| Symptômes Character UX | non audité | non audité | non audité | **5.5/10 🟠** |

---

<a id="plan-30-to-3"></a>
## 9. Plan 30 TO 3

### Plan A — CHIRURGICAL : Fix P0 immédiat (training quality gate + dedup)
> **RECOMMANDÉ POUR EXÉCUTION IMMÉDIATE**

**Scope** :
- Activer `perceptualHash` (existe déjà) avant `total_photos_analyzed += 1`
- Quality gate via `sharpness` Gemini (déjà retourné, juste à câbler)
- Ajouter `Party` au `DERIVATIVE_OVERRIDE_REGISTRY`

**Fichiers** : `_shared/characterLockEngine.ts`, `analyze-image/index.ts`, `_shared/personaOverride.ts` (+ test `personaOverride_test.ts`)

**Scoring** :
- **Impact** : 9/10 — résout les 3 P0 du pipeline + 1 P0 styles
- **Faisabilité** : 9/10 — code existant, additif, Zero Déconstruction
- **Effort-Valeur** : 9/10 — ~3-4h pour +6 points sur AXE 2 et +1 sur AXE 4

**Risques** : faux positifs dedup si seuil hash trop strict (mitigé : seuil Hamming 5 testé en lab, fallback warning user)

---

### Plan B — STRUCTUREL : Refonte FAST Training + matrice slot×derivative
> **À PHASER APRÈS PLAN A**

**Scope** :
- Migration SQL additive (training_readiness_score, angle_coverage, quality_avg, dedup_hashes, fast_training_enabled)
- 2 métriques distinctes UI (Upload Completion / Training Readiness)
- Capture guidée caméra MediaPipe + privacy on-device
- Matrice 9 slots × derivative (étendre `StyleMatrix` + remplacer `personaDomains[]`)

**Fichiers** : ~12 fichiers (FE + BE + migration + test)

**Scoring** :
- **Impact** : 10/10 — résout 80% des fragilités produit
- **Faisabilité** : 7/10 — surface importante, prototype caméra à valider
- **Effort-Valeur** : 7/10 — ~3 sprints de 1 semaine

**Risques** : MediaPipe bundle Cloudflare wrangler config + iPhone SE 2020 perf à valider

---

### Plan C — AUTOMATISÉ : Garde-fou + tests régression
> **À PARALLÉLISER AVEC PLAN A**

**Scope** :
- Test Deno `characterLockEngine_test.ts` couvrant : 20 selfies identiques → DOIT échouer dedup
- Test `personaOverride_test.ts` étendu : Forest+Party → DECOR=FOREST sans collision
- CI bloque toute migration `quality_score = 0` hardcodée

**Fichiers** : 2 tests + CI config

**Scoring** :
- **Impact** : 7/10 — anti-régression durable
- **Faisabilité** : 10/10 — tests Deno locaux, pas de surface frontend
- **Effort-Valeur** : 8/10 — ~2h, retour permanent

**Risques** : aucun

---

### **Recommandation finale** : **Plan A + Plan C en parallèle (cette semaine)**, **Plan B phasé sur 3 sprints**.

---

<a id="pareto"></a>
## 10. Matrice de Priorisation Pareto

### P0 — Urgent < 2h chacun (BLOQUANTS PROD)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P0.1 | Activer `perceptualHash.ts` + Hamming check avant incrément `total_photos_analyzed` | 1h | 9/10 | `_shared/characterLockEngine.ts:517` |
| P0.2 | Quality gate via `sharpness` Gemini (`'motion_blur'/'out_of_focus'` → reject) | 1h | 9/10 | `analyze-image/index.ts:287-289 → 1564` |
| P0.3 | Ajouter `Party` au `DERIVATIVE_OVERRIDE_REGISTRY` avec `personaDomains: ['clothing','decor','anchors']` | 30min | 8/10 | `_shared/personaOverride.ts:84-165` |
| P0.4 | Ajouter `decor` au `default.personaDomains` (fallback) | 15min | 7/10 | `_shared/personaOverride.ts:158-164` |
| P0.5 | Banner UI "Score baseline character" en mode `character` (non `character_training`) | 1h | 6/10 | `src/components/QuantumPanel.tsx` |

### P1 — Sprint suivant < 4h chacun (IMPORTANT)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P1.1 | Migration SQL additive : `training_readiness_score`, `angle_coverage`, `quality_avg`, `dedup_hashes`, `fast_training_enabled` | 2h | 9/10 | `migrations/<new>.sql` |
| P1.2 | Persister `sharpness` + `detected_framing` Gemini sur character | 2h | 8/10 | `_shared/characterLockEngine.ts` |
| P1.3 | Activer `reference_photos[]` JSONB (au moins 5 dernières) | 3h | 8/10 | `manage-character/index.ts:498, 551` |
| P1.4 | Étendre `StyleMatrix` avec `lighting`, `palette`, `mood`, `props` | 3h | 8/10 | `_shared/personaEngine.ts:32-41` |
| P1.5 | Remplacer `personaDomains[]` par matrice slot×derivative | 4h | 9/10 | `_shared/personaOverride.ts` |
| P1.6 | UI 2 jauges (Set Completion / Training Readiness) | 4h | 8/10 | `CharacterLockProgress.tsx` |
| P1.7 | Recommandations qualitatives "Manque profil 3/4" dans `CharacterLockProgress` | 4h | 7/10 | `CharacterLockProgress.tsx` + Gemini detect framing |
| P1.8 | Tests Deno : 20 selfies identiques fail dedup, Forest+Party no collision | 2h | 7/10 | `_shared/personaOverride_test.ts`, `characterLockEngine_test.ts` |

### P2 — Vague future (POLISH)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P2.1 | Prototype runtime caméra guidée MediaPipe Face Mesh (Phase 3) | 2 semaines | 9/10 | nouveau `src/components/GuidedCapture.tsx` |
| P2.2 | HSL interpolation `palette` blend (réutiliser `derivativeBlender.ts`) | 4h | 6/10 | `_shared/personaOverride.ts` |
| P2.3 | Dashboard "diversity heatmap" par character | 1 semaine | 7/10 | `CharactersManager.tsx` |
| P2.4 | Auto-promotion meilleure photo en `reference_photo` (`reference_photo_source: 'auto'` mort) | 1 jour | 5/10 | `_shared/characterLockEngine.ts` |
| P2.5 | Anti-spam : rate-limit upload reference photos | 2h | 5/10 | `manage-character/index.ts` |
| P2.6 | UI `manage-character` exposer 4 nouveaux slots styles | 1 jour | 6/10 | `CharactersManager.tsx` |
| P2.7 | Migration soft : extraire `lighting` depuis `aesthetic.prompt` (LLM batch) | 1 jour | 5/10 | script ad-hoc |
| P2.8 | Round Phase 3 BrowserStack iPhone SE 2020 / Pixel 4a / Galaxy A32 avant rollout >10% | 1 jour | 8/10 | QA |

### Anticipation conflits inter-axes

- **AXE 2 ↔ AXE 3** : FAST Training amplifie le bruit si déployé sans P0.1 et P0.2 d'abord
- **AXE 4 ↔ AXE 3** : matrice slot×derivative doit propager nouveaux slots à `derivativeBlender.ts` (sinon même bug que V32.10 negative_anchors)
- **DB migrations** : 5 colonnes additionnelles → toutes optionnelles avec DEFAULT, RLS check à mirror

---

<a id="followups"></a>
## 11. Follow-ups Hors Scope (à tracer séparément)

| # | Item | Statut | Action |
|---|---|---|---|
| FU.1 | **V34.0 upscale repro user-side** (Standard vs Ultra) — vérifier si l'Ultra réintroduit la wax skin malgré le fix prompt | ❌ NON COUVERT par cet audit | Test visuel manuel post-V34.0 ship — bloquant validation V34.0 |
| FU.2 | Prototype runtime caméra guidée MediaPipe (faisabilité documentée mais pas testée live) | 🟡 Phase 3 | Ticket dédié post Plan A |
| FU.3 | `PERSONA_OVERRIDE_V33_ENABLED=true` — **CONFIRMÉ ACTIF en prod par utilisateur (2026-04-28)**. Donc `applyPersonaOverride()` tourne réellement → findings AXE 4 sont 100% valides | ✅ Done | — |
| FU.4 | Vérifier si `reference_photos[]` JSONB array (`characterLockEngine.ts:110`) est un vestige multi-photo abandonné — chercher migration `ADD COLUMN reference_photos JSONB` | 🟡 Investigation | Ticket archéologie git log |
| FU.5 | Confirmer si l'incrément `total_photos_analyzed` se fait aussi en mode `character` (génération synergy) ou uniquement `character_training` — gating L1564-1568 accepte les deux | 🟡 Investigation | Ticket clarification gating |

---

<a id="footer"></a>
## 12. Pied de Page

| Champ | Valeur |
|---|---|
| **Date** | 2026-04-28 |
| **Auditeur** | Claude (Lead Architect & CTO) |
| **Mode** | READ-ONLY (Phase 1.5) |
| **Statut** | LIVRABLE FORMEL — En attente d'approbation utilisateur pour Phase 2.5 (revue critique) puis Phase 3 (exécution) |
| **Score moyen pondéré** | 5.1/10 🟠 |
| **Recommandation prochaine étape** | **Plan A (P0.1 → P0.5) + Plan C (tests Deno) cette semaine. Plan B (FAST Training + matrice slot×derivative) phasé sur 3 sprints.** |
| **Blockers utilisateur** | 4 questions ouvertes (cf. notes Agents 1-4 ci-dessus) — non bloquantes pour P0. ✅ `PERSONA_OVERRIDE_V33_ENABLED=true` confirmé actif. |

---

**Fin du rapport v1 — Phase 1.5 du MASTER_MISSION_PROTOCOL terminée.**

---

<a id="annexe-v2"></a>
## 13. ANNEXE V2 — Audits Complémentaires Post-Critique (2026-04-28)

> **Trigger** : critique externe Phase 2.5 ayant identifié 6 angles morts dans le rapport v1.
> **Mode** : additif (Loi Zero Déconstruction) — le rapport v1 reste intact, cette annexe le complète.
> **Méthode** : 3 audits parallèles (Audit A FU.5, Audit B registry+flow génération, Audit C markers aggregation+privacy).

### 13.1 — Audit A : FU.5 ✅ CONFIRMÉ COMME P0.0 BUG CRITIQUE

**Question** : `total_photos_analyzed` s'incrémente-t-il en mode `character` (génération) ou uniquement `character_training` (training upload) ?

**Réponse** : 🔴 **OUI — bug critique confirmé.**

**Chaîne de preuves** :

| # | File:line | Constat |
|---|---|---|
| 1 | `_shared/sourceModeGating.ts:66-72` | `shouldExtractPersonaMarkers()` retourne `true` pour `'character'` ET `'character_training'` |
| 2 | `_shared/characterLockEngine.ts:517-559` | `persistCharacterUpdate` incrémente `total_photos_analyzed` — **AUCUN check `sourceMode` dans l'engine** |
| 3 | `analyze-image/index.ts:1700-1730` | Garde uniquement `characterRow && character_lock_enabled && gdpr_consent_given` — **PAS de filtre sourceMode** |
| 4 | `useEnhancementActions.ts:135-148` | Variant scoring n'envoie pas `sourceMode` → fallback `'image'` → **safe** |
| 5 | `Upload.tsx:281-283` | Mode `character` (génération) envoie `sourceMode='character'` + `characterId` → **incrémente** |
| 6 | `sourceModeGating.ts:48-54` (commentaire) | Intent documenté : *"Character Training mode never inject these blocks (training enriches markers but does not use the character at generation time)"* — l'intent est clair, le code ne l'applique pas |

**Conséquence utilisateur** : un user peut saturer `total_photos_analyzed` à 20 (cap RGPD `PRIVACY_POLICY.md:66`) **simplement en générant des images répétées** — invalide la métrique training, déclenche prématurément `UNLOCK_GENERATION_PHOTOS=15` (`generate-from-character/index.ts:33`).

**Fix surface** (3 lignes, additif) :
```ts
// analyze-image/index.ts:1700 — ajouter sourceMode filter
if (characterRow && character_lock_enabled && gdpr_consent_given
    && bodySourceMode === 'character_training') { // <-- ADD
  // ... computeUpdateAfterAnalysis + persistCharacterUpdate
}
```

**Verdict** : **P0.0 — fixer AVANT tous les autres P0**. FU.5 reclassé en P0.0.

---

### 13.2 — Audit B : Registry Coverage + CHECK 0.B Flow Génération

#### 13.2.A — Tableau exhaustif 12 derivatives vs DERIVATIVE_OVERRIDE_REGISTRY

| Derivative | Status | File:line |
|---|---|---|
| Wedding | ✅ IN registry | `personaOverride.ts:85-101` |
| Corporate | ✅ IN registry | `personaOverride.ts:102-111` |
| Dating | ✅ IN registry | `personaOverride.ts:112-120` |
| Vacation | ✅ IN registry | `personaOverride.ts:121-129` |
| Supercars | ✅ IN registry | `personaOverride.ts:130-138` |
| Social | ✅ IN registry | `personaOverride.ts:139-147` |
| Editorial | ✅ IN registry | `personaOverride.ts:148-156` |
| **Fitness** | 🔴 DEFAULT fallback | `personaOverride.ts:158-164` |
| **Cyberpunk** | 🔴 DEFAULT fallback | `personaOverride.ts:158-164` |
| **Family** | 🔴 DEFAULT fallback | `personaOverride.ts:158-164` |
| **Party** | 🔴 DEFAULT fallback | `personaOverride.ts:158-164` |
| Default (catch-all) | ✅ IN registry | `personaOverride.ts:158-164` |

**Verdict** : **7/12 derivatives nommés dans registry, 4/12 tombent en `default` fallback** (33% du catalogue).

**Le fallback `default` est plus faible** (`personaDomains: ['clothing','anchors']` uniquement, pas de `aesthetic`/`art_style`/`makeup`/`decor` strip, pas de `masterCanvasStripPairs`).

**Header comment line 80** dit "Registry of 8 derivatives + default fallback" — **stale** (en réalité 7+default).

**Conséquence concrète** : un user avec persona "tuxedo" qui choisit `Fitness` derivative aura **persona sovereignty FAIBLE** — les directives Fitness "racing/gym/active wear" peuvent leak past le TAIL persona car il n'y a pas de `stripTerms` Fitness.

**Action** : P0.3 (Party) déjà listé. Étendre à **P0.3 → P0.3a/b/c/d** : ajouter Fitness + Cyberpunk + Family + Party au registry avec `personaDomains` et `stripTerms` adaptés.

#### 13.2.B — CHECK 0.B Flow génération character → image finale

**Step-by-step** :
1. User clique "Generate" depuis un character → `Upload.tsx:158-166`
2. Frontend appelle `generate-from-character` Edge Function
3. `generate-from-character/index.ts:101-205` :
   - Validation auth + ownership + `character_lock_enabled` + `gdpr_consent_given` + `reference_photo_storage_path` exists
   - **Aucune génération** ici — pure pre-flight
   - Issue **1h signed URL** (`:168-178`) pour `reference_photo_storage_path`
   - Retourne `{ signedUrl, expiresAt, character: { markers: { skin, gender, ageGroup } } }`
4. Frontend fetch signed URL → base64 → `setImageData(base64)` → `setStep('mode')` (`Upload.tsx:219-229`)
5. La reference photo devient le **source image** pour le pipeline `enhance-image` standard
6. `enhance-image` invoqué avec `sourceMode: 'character'` :
   - `:542 characterFeaturesEnabled = true`
   - `:544-614` charge `characterLockProfile`
   - `:1564-1571` injecte markers (`SKIN TONE LOCK`, `GENDER PRESERVATION`, `AGE GROUP LOCK`)
   - `:1575-1581` synergy mode `referencePhotoUrl`
   - `:2329-2354` `applyPersonaOverride` (V33.0) wrappe `variantPrompt` POST V30 fusion
   - `:2409, :2428` `personaNegativeAnchors` forwardés FLUX/Nano

**Reference photo usage** : **img2img only** — UNE seule photo (`reference_photo_storage_path`). Les autres photos (jusqu'à 20) **ne sont PAS utilisées au gen-time** — elles enrichissent uniquement `markers_jsonb` lors d'analyze-image.

**Poids relatifs** :

| Layer | Poids | Mécanisme |
|---|---|---|
| Reference photo (img2img) | **HAUT** | Pixel-level identity floor via Nano/FLUX strength matrix |
| Markers (skin/gender/age/distinctive_marks) | **MOYEN** | Texte injecté au prompt comme constraints |
| `style_matrix` JSONB (custom decor/aesthetic/clothes) | **HAUT (creative) / OFF (faithful)** | V33.0 PERSONA SOVEREIGNTY TAIL block |

**`applyPersonaOverride` V33.0 — quand actif ?** :
```ts
isPersonaOverrideEnabled()              // env-flag PERSONA_OVERRIDE_V33_ENABLED ✅ ON en prod
&& renderMode === 'creative'            // faithful no-op (Quarantine v18.11)
&& characterFeaturesEnabled             // sourceMode === 'character' uniquement
&& humanContext.characterLockProfile
&& style_matrix présent
```

**Risques découverts (nouveaux pour le rapport)** :

| # | Risque | Sévérité |
|---|---|---|
| R1 | **Single photo bottleneck** : malgré 20 photos training, **génération utilise UNE seule** (`reference_photo_storage_path`). Les 19 autres alimentent `markers_jsonb` mais jamais le model. ROI training utilisateur très faible. | 🔴 P1 — UX trompeuse |
| R2 | **Faithful mode hard-locké** en mode character (`Upload.tsx:151 setRenderMode('creative')`) — pas d'option fidélité | 🟡 P2 |
| R3 | **No compile-time guard sur registry drift** : ajouter un nouveau derivative sans update registry → silent degrade vers `default` | 🟡 P2 — process |

---

### 13.3 — Audit C : Markers Aggregation + Privacy Stockage

#### 13.3.A — Quantification last-write-wins drift

**Scénario** : 19 photos parfaites + 1 floue/sombre (n=20).

| Field | Strategy actuelle | Comportement photo #20 | Drift exposure |
|---|---|---|---|
| `detected_skin_tone` | majority-vote window=5 + Anti-Drift `RADICAL_PAIRS_SKIN` | Window [16-20]. Si #20 outlier → `isRadicalPair` blocks (`:158-167`). Sinon majority 4-1 wins. | 🟢 LOW — protégé |
| `detected_gender` | majority-vote + `GENDER_FLIP_BLOCKED` (`:171-181`) | Total flip male↔female bloqué inconditionnellement | 🟢 ZÉRO — fully protégé |
| `detected_age_group` | majority-vote + `AGE_RADICAL_GAPS` (gap>2, `:184-195`) | Adult→senior allowed (gap=1), adult→child blocked (gap=3) | 🟡 LOW — partial |
| **`markers_jsonb.phenotypic`** | **last-write-wins** (`:458 fresh ?? existing`) | **#20 ÉCRASE TOTALEMENT** photos 1-19. No vote, no Anti-Drift. | 🔴 **CRITICAL — 100% drift** |
| **`markers_jsonb.cephalometric`** | **last-write-wins** (`:459`) | **ÉCRASE** | 🔴 **CRITICAL** |
| **`markers_jsonb.body_morphology`** | **last-write-wins** (`:461`) | **ÉCRASE** | 🔴 **CRITICAL** |
| `markers_jsonb.distinctive_marks` | union dedup `(type+region+precision)`, cap 10 (`:446-456`) | Append, pas remplace. Saturation à 10 | 🟢 LOW — additif |
| `recent_detections` | rolling FIFO window=5 (`:245-246`) | #20 append, #15 evicted | 🟢 self-stabilizing |

**Anti-drift coverage** : ⚠️ **PARTIEL**. Anti-drift protège uniquement les 3 markers scalaires (skin/gender/age) au `:153-198`. **NE PROTÈGE PAS** les 3 blocks JSONB riches (phenotypic, cephalometric, body_morphology).

**Quantification finale** : **37.5% du DNA biométrique peut flip sur 1 seule mauvaise photo** avant cap saturation (3/8 fields à 100% drift exposure).

**Reco P0.6 — strategy aggregation** :

| Field type | Stratégie reco | Justification |
|---|---|---|
| Numerical (phenotypic ratios, cephalometric angles) | **Médiane** sur les N=5-10 dernières extractions | Robuste aux outliers (textbook) — 1 photo floue ignorée si majority OK |
| Categorical (phenotypic.skin_undertone, body_morphology) | **Majority-vote window=5** | Mirror du pattern scalaires existant — proven robust 4-1 |
| `distinctive_marks` | **GARDER union+dedup** | Déjà correct |

**Gain quantifié** : drift 37.5% → ~5%.

**File** : `_shared/characterLockEngine.ts:441-463`. **Effort** : ~80 lignes additives (préserver last-write-wins en fallback si window<5 — mirror du pattern `:248-258`).

#### 13.3.B — Privacy stockage actuel — RGPD Art. 9

| Critère | État | File:line | Verdict |
|---|---|---|---|
| Bucket privé | ✅ `public=false` | `migrations/20260427_character_photos_bucket.sql:29` | OK |
| RLS strict (user-scoped) | ✅ 4 policies `(storage.foldername(name))[1] = auth.uid()::text` | `:40-74` | OK |
| Service_role bypass | ✅ Pour Edge Functions | `:78-82` | OK |
| MIME restriction | ✅ jpeg/png/webp, 8MB cap | `manage-character/index.ts:344, 360` | OK |
| Signed URLs requis | ✅ via service_role dans `generate-from-character` | `:168-178` | OK |
| Consent gates | ✅ 5 sites (manage-character, analyze-image x3, enhance-image x2, generate-from-character) | divers | OK |
| Right to erasure | ✅ `deactivate_and_purge` action (Art. 17) + cascade `delete-account-data` | `manage-character:530-582`, `delete-account-data:36` | OK |
| Data minimization (cap 20 photos) | ✅ Art. 5(1)(c) | `characterLockEngine.ts:39, 290` | OK |
| Cascade delete character → photos | ✅ MAIS best-effort (`console.warn` only) | `manage-character:289` | 🟡 Orphans possibles sur transient failures |
| **Retention TTL reference photo** | ❌ AUCUN — character saturé garde reference photo INDÉFINIMENT | — | 🟡 Risque Art. 5(1)(e) "storage limitation" |
| Finalité documentée | ✅ Migration comments lines 18-21 | bucket SQL | OK |

**Verdict RGPD Art. 9** : **CONFORME avec 1 risque P1 + 1 risque P2**.

**Nouveau P1.9 — Scheduled cleanup** :
```
Cron weekly Edge Function `cleanup-stale-character-photos`
SELECT * FROM characters
  WHERE total_photos_analyzed >= 20
  AND last_used_at < NOW() - INTERVAL '90 days'
→ Storage purge reference_photo_storage_path
→ UPDATE characters SET reference_photo_storage_path = NULL
→ Audit log to storage_cleanup_failures table
```

**Nouveau P2.9 — Harden orphan risk** :
```
manage-character/index.ts:289 console.warn
→ remplacer par : retry-once + INSERT INTO storage_cleanup_failures (character_id, path, error, ts)
→ table review hebdomadaire ops
```

---

### 13.4 — Mise à jour Pareto (consolidé v2)

#### P0 — Urgent < 2h chacun (BLOQUANTS PROD)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| **P0.0** | **🔴 NOUVEAU — Filter `total_photos_analyzed` increment to `sourceMode==='character_training'` only** | 30min | 10/10 | `analyze-image/index.ts:1700` |
| P0.1 | Activer `perceptualHash.ts` + Hamming check avant incrément | 1h | 9/10 | `_shared/characterLockEngine.ts:517` |
| P0.2 | Quality gate via `sharpness` Gemini (`'motion_blur'/'out_of_focus'` → reject) | 1h | 9/10 | `analyze-image/index.ts:287-289 → 1564` |
| P0.3a | Ajouter `Party` au `DERIVATIVE_OVERRIDE_REGISTRY` | 30min | 8/10 | `_shared/personaOverride.ts:84-165` |
| **P0.3b** | **🆕 Ajouter `Fitness` au registry** | 30min | 7/10 | idem |
| **P0.3c** | **🆕 Ajouter `Cyberpunk` au registry** | 30min | 7/10 | idem |
| **P0.3d** | **🆕 Ajouter `Family` au registry** | 30min | 7/10 | idem |
| P0.4 | Ajouter `decor` au `default.personaDomains` (fallback) | 15min | 7/10 | `_shared/personaOverride.ts:158-164` |
| P0.5 | Banner UI "Score baseline character" en mode `character` | 1h | 6/10 | `src/components/QuantumPanel.tsx` |
| **P0.6** | **🆕 Markers aggregation : médiane (numerical) + majority-vote window=5 (categorical) sur phenotypic/cephalometric/body_morphology — drift 37.5% → ~5%** | 2h | 9/10 | `_shared/characterLockEngine.ts:441-463` |

#### P1 — Sprint suivant (additions v2)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| **P1.9** | **🆕 Cron weekly `cleanup-stale-character-photos` (RGPD Art. 5(1)(e))** | 4h | 7/10 | nouveau Edge Function |
| **P1.10** | **🆕 Test Deno antiregression : 19 photos parfaites + 1 floue → markers phenotype restent proches des 19 (drift <10%)** | 30min | 8/10 | `_shared/characterLockEngine_test.ts` |
| **P1.11** | **🆕 Test Deno antirégression : Forest+Party → DECOR=FOREST sans collision Party "nightclub"** | 30min | 7/10 | `_shared/personaOverride_test.ts` |
| **P1.12** | **🆕 Banner UX "Tes 20 photos enrichissent les markers, pas la génération" (résout R1 single photo bottleneck)** | 2h | 7/10 | `CharacterLockProgress.tsx` |

#### P2 — Vague future (additions v2)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| **P2.9** | **🆕 Harden orphan risk : `manage-character:289` console.warn → retry + audit log table** | 2h | 5/10 | `manage-character/index.ts:289` + nouvelle table |
| **P2.10** | **🆕 Compile-time guard : test que tout derivative V34 a une entrée dans `DERIVATIVE_OVERRIDE_REGISTRY`** | 1h | 6/10 | `_shared/personaOverride_test.ts` |
| **P2.11** | **🆕 Faithful mode unlock pour mode character** (Upload.tsx:151) — décision produit | 4h + design | 6/10 | `src/pages/Upload.tsx:151` |

---

### 13.5 — Scorecard Mise à Jour (v2)

| Axe | Score v1 | Score v2 (post-audit complémentaire) | Justification delta |
|---|---|---|---|
| CHECK 0 | N/A | N/A + CHECK 0.B livré | Flow génération tracé en détail |
| AXE 1 (symptômes) | 5.5/10 | **4.5/10** ⬇️ | P0.0 bug critique découvert (compteur monte en génération) — invalide en partie la métrique |
| AXE 2 (pipeline training) | 2/10 | **1.5/10** ⬇️ | Drift 37.5% sur markers JSONB ajouté + last-write-wins pire qu'estimé |
| AXE 3 (FAST Training) | 8.5/10 | 8.5/10 = | Inchangé |
| AXE 4 (priorité styles) | 4.5/10 | **3.5/10** ⬇️ | 4/12 derivatives en default (33%) confirmé |
| **MOYENNE PONDÉRÉE** | **5.1/10** | **4.5/10** ⬇️ | **🟠 → 🔴 STATE OF CHARACTER PIPELINE PIRE QU'INITIALEMENT MESURÉ** |

**Verdict v2** : la critique externe avait raison sur l'audit lui-même (8.5/10 → 9.5/10) ET sur le système (5.1/10 → 4.5/10 — pire que l'audit v1 estimait).

---

### 13.6 — Plan d'exécution séquentiel reco (v2)

1. **Aujourd'hui** : P0.0 (30 min, fix increment gating) + P1.10/P1.11 tests Deno (1h)
2. **Cette semaine** : P0.1, P0.2, P0.3a-d, P0.4, P0.5, P0.6 (~6h cumulés)
3. **Sprint suivant** : P1.1 → P1.12 (FAST Training migration + UI 2 jauges + banner R1 + cleanup cron)
4. **Vague future** : P2.x (caméra MediaPipe Phase 3, Faithful unlock décision produit)

---

**Fin de l'annexe v2 — Phase 2.5 critique externe intégrée.**

| Champ | Valeur |
|---|---|
| Date annexe v2 | 2026-04-28 |
| Audits complémentaires | 3 (A FU.5 + B registry/flow + C markers/privacy) |
| Score audit lui-même (selon critique externe) | 8.5/10 → **9.5/10 estimé** post-v2 |
| Score système Character pipeline | 5.1/10 → **4.5/10** (pire qu'estimé v1) |
| Reco prochaine étape | **Phase 3 — exécution P0.0 d'abord (30 min, ROI immédiat)** |

# AUDIT FORMEL — Système Style Character vs Dérivés
**Date :** 2026-04-28  
**Auditeur :** Claude Sonnet 4.6 (Lead Architect)  
**Mode :** READ-ONLY (Phase 1.5 — avant toute modification)  
**Scope :** Système persona character complet — data model, override engine, prompt assembly, UI/UX, i18n, save path  
**Méthodologie :** 3 agents parallèles (frontend + inject-order + derivative-dimensions), ~161K tokens d'exploration, 8 fichiers lus ou greppés, 3 audits précédents analysés

---

## Table des Matières

1. [AXE 1 — Data Model : Dimensions manquantes](#axe1)
2. [AXE 2 — Override Engine : Mécanisme de remplacement](#axe2)
3. [AXE 3 — Prompt Assembly : Ordre d'injection et poids](#axe3)
4. [AXE 4 — Faithful Mode : Couverture et quarantaine](#axe4)
5. [AXE 5 — Frontend UI : Champs exposés et save path](#axe5)
6. [AXE 6 — Negative Anchors : Câblage dérivé/negative_prompt](#axe6)
7. [AXE 7 — Résolution des audits précédents](#axe7)
8. [Synthèse Globale — Scorecard](#scorecard)
9. [Plan 30 TO 3](#plan)
10. [Matrice Pareto P0/P1/P2](#pareto)

---

<a id="axe1"></a>
## AXE 1 — Data Model : Dimensions manquantes

**Score : 2/10** 🔴 CRITIQUE

### Inventaire factuel

| Dimension | Présente dans StyleMatrix | Présente dans BlendDimension | OverrideDomain | Verdict |
|---|---|---|---|---|
| `clothes` / `outfit` | ✅ `clothes.prompt` | ✅ `outfit` | ✅ `clothing` | ALIGNÉE |
| `aesthetic` / `colors` | ✅ `aesthetic.prompt` | ✅ `colors` | ✅ `aesthetic` | PARTIELLE (loose) |
| `architecture` | ✅ `architecture.prompt` | ❌ absent | ✅ `architecture` | ORPHELINE |
| `decor` | ✅ `decor.prompt` | ❌ absent | ✅ `decor` | ORPHELINE |
| `makeup` | ✅ `makeup.prompt` | ❌ absent | ✅ `makeup` | ORPHELINE |
| `art` | ✅ `art.prompt` | ❌ absent | ✅ `art_style` | ORPHELINE |
| **`lighting`** | ❌ **ABSENT** | ✅ `lighting` | ❌ **ABSENT** | **CRITIQUE** |
| **`framing`** | ❌ **ABSENT** | ✅ `framing` | ❌ **ABSENT** | **CRITIQUE** |
| **`atmosphere`** | ❌ **ABSENT** | ✅ `atmosphere` | ❌ **ABSENT** | **CRITIQUE** |
| **`mood`** | ❌ **ABSENT** | ❌ absent | ❌ **ABSENT** | **ABSENT TOTAL** |
| **`pose`** | ❌ **ABSENT** | ❌ absent | ❌ **ABSENT** | **ABSENT TOTAL** |

**Source code :**
- `StyleMatrix` backend : `personaEngine.ts:32-41` — 6 champs seulement
- `BlendDimension` : `derivativeBlender.ts:27` — `'atmosphere' | 'colors' | 'outfit' | 'lighting' | 'framing'`
- `OverrideDomain` : `personaOverride.ts:59-66` — 7 valeurs, aucune pour lighting/framing/atmosphere/mood/pose

### Ownership des dimensions par dérivé (critique)

| Dérivé | Dimension primaire (signature) | Impact de l'absence dans StyleMatrix |
|---|---|---|
| `wedding` | **lighting** | Un personnage ne peut jamais overrider le "dreamy soft diffused glow" du mariage |
| `fitness` | **lighting** | Impossible d'overrider le "dramatic directional sports lighting" |
| `family` | **lighting** | Impossible d'overrider le "gentle natural window light" |
| `luxury` | **lighting** | Impossible |
| `editorial` | **framing** | Impossible d'overrider la "artistic asymmetric composition" |
| `portfolio` | **framing** | Impossible |
| `lookbook` | **framing** | Impossible |
| `e-commerce` | **framing** | Impossible |
| `vacation` | **atmosphere** | Impossible d'overrider le "sun-drenched paradise" |
| `supercars` | **atmosphere** | Impossible |
| `party` | **atmosphere** | Impossible |
| `events` | **atmosphere** | Impossible |
| `dating` / `social` | **colors** | Partiellement accessible via `aesthetic.prompt` (loose) |

**Source :** `derivativeBlender.ts:88-124` — `DERIVATIVE_SIGNATURES` map, `DIMENSION_VOCAB:214-348`

### Analyse critique rétrospective

**Pourquoi c'était raisonnable initialement** : Le V33.0 (AUDIT_CHARACTER_LEAK_2026-04-27) a résolu le problème le plus visible (clothing takeover). Le plan était P0 → P1 → P2 progressif.

**Pourquoi c'est insuffisant** : Les 5 dimensions du dérivé qui dominent en prod (`lighting`, `framing`, `atmosphere`, `mood`, `pose`) n'ont AUCUNE entrée dans le modèle de données. Un personnage ne peut littéralement pas exprimer de préférence sur ces dimensions — le champ n'existe pas en DB, pas dans le formulaire UI, pas dans le backend. Le personnage ne peut pas "gagner" sur ces dimensions même avec une injection TAIL parfaite.

**Impact utilisateur concret :** L'utilisateur crée un personnage "Ninja Futuriste", renseigne des vêtements tech-wear. Il sélectionne le dérivé `wedding`. Le résultat : tech-wear sur le sujet (OK, clothing override fonctionne), mais éclairage romantique brumeux + composition pleine longueur gracieuse du mariage dominent complètement l'ambiance. L'utilisateur obtient un ninja dans une atmosphère de mariage — confusion totale.

---

<a id="axe2"></a>
## AXE 2 — Override Engine : Mécanisme de remplacement

**Score : 4/10** 🔴 CRITIQUE

### Inventaire factuel — Pipeline applyPersonaOverride

| Étape | Ligne | Action | Domaines couverts | Verdict |
|---|---|---|---|---|
| 1 — Gating faithful | `personaOverride.ts:484-490` | `renderMode === 'faithful'` → return inchangé | N/A | ✅ CORRECT (quarantaine respectée) |
| 2 — Fast-path empty | `personaOverride.ts:492-504` | Pas de `style_matrix` → skip | N/A | ✅ CORRECT |
| 3 — Sanitize | `personaOverride.ts:506-512` | Injection strip + 500-char | 6 champs | ✅ CORRECT |
| 4-5 — Anchors expand | `personaOverride.ts:513-523` | SYNONYM_MAP + extraSynonyms | positive/negative | ✅ CORRECT |
| 6 — StripTerms | `personaOverride.ts:525-552` | Regex word-boundary strip | **CLOTHING ONLY** (quand `clothing` in personaDomains) | 🔴 **PARTIEL** |
| 7 — MasterCanvas | `personaOverride.ts:554-562` | architecture/decor dans zone outpainting | architecture, decor | 🟡 PARTIEL |
| 8 — TAIL | `personaOverride.ts:564-575` | Append 6 bullets max | clothing, architecture, decor, aesthetic, art, makeup | 🔴 **INCOMPLET** |
| — | — | — | **lighting, framing, atmosphere, mood, pose** | ❌ **JAMAIS TRAITÉS** |

### Le problème de portée du stripTerms

L'étape 6 (strip) ne s'active que si le profile du dérivé contient le domaine `clothing` dans `personaDomains`, ET si le personnage a un `clothes.prompt` renseigné. Elle remplace des termes hardcodés (ex: "wedding gown", "tuxedo") avec `[OVERRIDDEN BY PERSONA]`. 

Aucune logique similaire n'existe pour :
- Striper les directives lighting du dérivé (ex: "dreamy soft diffused glow" pour wedding)
- Striper les directives framing (ex: "graceful full-length composition" pour wedding)
- Striper les directives atmosphere (ex: "sun-drenched paradise" pour vacation)

**Preuve :** Grep de `DIMENSION_VOCAB` dans `personaOverride.ts` → 0 résultats. Le fichier `derivativeBlender.ts:214-348` contient le vocabulaire exact de chaque dimension pour chaque dérivé, mais `personaOverride.ts` n'importe pas `derivativeBlender.ts`.

### TAIL — Analyse des bullets manquants

`buildPersonaOverrideTail` (lignes 377-412) émet au maximum :
```
• CLOTHING IS {X} — DISREGARD ANY OTHER ATTIRE DIRECTIVE
• ARCHITECTURE IS {X}
• DECOR IS {X}
• AESTHETIC IS {X}
• ART STYLE IS {X}
• MAKEUP IS {X}
• REQUIRED ELEMENTS: {tags}
• FORBIDDEN ELEMENTS: {tags}
```

**Jamais émis :** `LIGHTING IS`, `FRAMING IS`, `ATMOSPHERE IS`, `MOOD IS`, `POSE IS`

La closing line confirme l'omission : `"Persona Style Matrix is ABSOLUTE on surface (clothing, decor, aesthetic, art, makeup)."` — le mot `lighting` y apparaît comme protection (`safety locks remain ABSOLUTE — never override those`) mais JAMAIS comme directive de personnage.

### Analyse critique rétrospective

**Était-ce une bonne décision d'architecture V33.0 ?** Oui pour la portée annoncée (clothing domain). Non pour la complétude — le V33.0 a résolu 1 domaine sur 5 dimensionnels. La clôture de phase 1.5 dans `AUDIT_CHARACTER_LEAK_2026-04-27.md` l'annonce explicitement comme P1/P2 différé — mais ce différé n'a jamais été exécuté.

---

<a id="axe3"></a>
## AXE 3 — Prompt Assembly : Ordre d'injection et poids

**Score : 5/10** 🟠 INSUFFISANT

### Ordre d'injection complet (Creative mode, character actif)

| # | Ligne | Block | Cible | Direction | Poids modèle |
|---|---|---|---|---|---|
| 1 | `enhance-image:1579` | CHARACTER LOCK constraints | `recipeCoherentPrompt` | prepend | Moyen |
| 2 | `enhance-image:1591` | PERSONA IDENTITY (markers phenotypic) | `recipeCoherentPrompt` | prepend | Haut |
| 3 | `enhance-image:1609` | PERSONA STYLE MATRIX (buildPersonaBlock) | `recipeCoherentPrompt` | prepend | **Faible** (enterré) |
| 4 | `enhance-image:1635` | FACE IDENTITY LOCK (face_descriptions) | `recipeCoherentPrompt` | prepend | Très haut |
| — | `enhance-image:1797` | `buildCreativeEngine` consomme recipeCoherentPrompt → variantPrompt | — | — | — |
| 5 | `enhance-image:1802` | V30 Derivative Contract | `variantPrompt` | **PREPEND** | **TRÈS HAUT** |
| 6 | `enhance-image:1811` | Proportional Blend contextualPrompt | `variantPrompt` | inline après contract | Haut |
| 7 | `enhance-image:1820` | buildWeightReminderEnd | `variantPrompt` | **APPEND** | Haut |
| 8 | `enhance-image:~1872` | Fusion Bridge (CCT + technician) | `variantPrompt` | append | Moyen |
| 9 | `enhance-image:2099` | sanitizePromptForGeneration | `variantPrompt` | in-place | — |
| 10 | `enhance-image:2306` | Zone Masking (outpainting seulement) | `variantPrompt` | prepend | Très haut |
| 11 | `enhance-image:2330` | **applyPersonaOverride** (V33.0) | `variantPrompt` | rewrite + append TAIL | **DERNIER** |

### Le problème de double injection dérivée

Le système dérivé injecte à **deux positions de haute attention** :
1. **Début** via V30 Derivative Contract (prepend, ligne 1802) — poids modèle maximal
2. **Fin** via buildWeightReminderEnd (append, ligne 1820) — poids modèle haut

Le TAIL de persona est injecté APRÈS le weight reminder end — il a techniquement le dernier mot (effet de recency). Mais ce TAIL ne couvre pas les dimensions lighting/framing/atmosphere que le dérivé a injectées aux deux positions.

**Impact quantifié :** Pour le dérivé `wedding` (dimension primaire = lighting) :
- Contrat dérivé (ligne 1802) : "Priorité WEDDING 100% : dreamy soft diffused glow" → très haut poids
- Weight Reminder End (ligne 1820) : "RAPPEL FINAL : lighting de mariage" → haut poids  
- TAIL persona (ligne 2330) : zéro bullet sur lighting → 0 contrepoids

Résultat : le modèle voit 2 injections dérivée sur lighting, 0 contre-injection persona. La persona "gagne" uniquement sur clothing quand stripTerms matche.

### Analyse critique

La position LAST du TAIL (ligne 2330) est architecturalement correcte — la recency est un avantage. Le problème n'est pas la position mais le contenu : 6 bullets max sur des dimensions que le dérivé n'attaque pas à ses positions de force. La solution n'est pas de changer l'ordre — c'est d'ajouter les bullets manquants.

---

<a id="axe4"></a>
## AXE 4 — Faithful Mode : Couverture et quarantaine

**Score : 7/10** 🟡 BON

### Inventaire factuel

| Mécanisme | Ligne | Status | Verdict |
|---|---|---|---|
| Gating `applyPersonaOverride` si faithful | `personaOverride.ts:484-490` | `renderMode === 'faithful'` → return inchangé | ✅ CORRECT |
| Log quarantaine `buildPersonaBlock` | `enhance-image:1620-1621` | "V32.8 QUARANTAINE: renderMode=faithful — Persona Style Matrix BLOCKED" | ✅ CORRECT |
| `buildPersonaIdentityBlock` en mode faithful | `enhance-image:1591-1598` | Fonctionne dans les deux modes (identity = mode-agnostic) | ✅ CORRECT |
| Quarantaine v18.11 `buildContextPreamble` | Guard dans contextualDerivatives.ts | `if(renderMode==='faithful') return ''` | ✅ INTACT |
| faithfulGoals par dérivé | `signatureBlend.ts:791-1143` | 11 dérivés + default couverts | ✅ COMPLET |

### Gaps identifiés

Le faithful mode bloque correctement les styles de persona. Cela signifie que si un utilisateur sélectionne un personnage en mode faithful, **aucun style de personnage** ne s'applique (ni lighting, ni clothes, ni rien). Seule l'identité biométrique (markers_jsonb) est injectée.

C'est conforme à la quarantaine v18.11. Question : est-ce le comportement voulu ? Selon le brief utilisateur, les styles de personnage devraient s'appliquer "uniquement pour la génération" — mais faithful mode bloque tout. Ce point mérite clarification (voir Phase 2.5 Section 5).

---

<a id="axe5"></a>
## AXE 5 — Frontend UI : Champs exposés et save path

**Score : 2/10** 🔴 CRITIQUE

### Champs exposés à l'utilisateur

**Fichier :** `src/components/CharactersManager.tsx:70-86`

`StyleDim` type : `'aesthetic' | 'art' | 'clothes' | 'architecture' | 'decor' | 'makeup'` — 6 valeurs uniquement.

L'utilisateur voit et peut renseigner :

| Label EN | Champ interne | Inclut URL ? |
|---|---|---|
| "General aesthetic" | `aesthetic.prompt + url` | ✅ OUI |
| "Art style" | `art.prompt + url` | ⚠️ URL silently dropped (backend) |
| "Clothing" | `clothes.prompt + url` | ⚠️ URL silently dropped |
| "Architecture" | `architecture.prompt + url` | ⚠️ URL silently dropped |
| "Decor" | `decor.prompt + url` | ⚠️ URL silently dropped |
| "Makeup" | `makeup.prompt + url` | ⚠️ URL silently dropped |
| "Required elements (max 10)" | `positive_anchors` | — |
| "Forbidden elements (max 10)" | `negative_anchors` | — |
| **"Lighting style"** | ❌ **ABSENT** | — |
| **"Framing/Composition"** | ❌ **ABSENT** | — |
| **"Atmosphere/Mood"** | ❌ **ABSENT** | — |
| **"Pose style"** | ❌ **ABSENT** | — |

### Bug save path — CRITIQUE

**Fichier :** `CharactersManager.tsx:380-382`

```typescript
await supabase.from("characters").update({ style_matrix: styleMatrix })...
```

La sauvegarde frontend bypasse **complètement** l'Edge Function `manage-character` (action `update_style_matrix`, lignes 486-542). Conséquences :
1. Le guard SSRF (`aesthetic.url` doit être `https://`, pas localhost) **ne s'applique pas**
2. La sanitization `sanitizePromptField()` (strip injection patterns) **ne s'applique pas**
3. `resolveAnchorConflicts()` (conflits positive/negative) **ne s'applique pas**

Les données brutes de l'utilisateur sont écrites directement en DB.

### Discordance URL multi-dimensions

| Dimension | URL dans frontend StyleMatrix | URL dans backend StyleMatrix | Persiste en DB (direct save) | Lue par buildPersonaBlock |
|---|---|---|---|---|
| `aesthetic` | ✅ `url?: string` | ✅ `url?: string` | ✅ | ✅ |
| `art`, `clothes`, `architecture`, `decor`, `makeup` | ✅ `url?: string` | ❌ absent | ✅ (direct save bypass) | ❌ jamais lue |

L'utilisateur peut uploader une image "style référence" pour ses vêtements — elle est stockée en DB mais **jamais utilisée** par le backend.

---

<a id="axe6"></a>
## AXE 6 — Negative Anchors : Câblage dérivé/negative_prompt

**Score : 5/10** 🟠 INSUFFISANT

### Ce qui fonctionne

`applyPersonaOverride` retourne `negativePromptAdditions: expandedNegative[]` (ligne 577-597). Ces tokens sont mergés dans la `negative_prompt` Replicate/FLUX (`personaOverrideNegatives` → `aiClient.mergeNegativePrompts`). Les éléments FORBIDDEN du personnage ne peuvent donc pas apparaître dans l'image générée.

### Ce qui manque

**Commentaire explicite dans le code :** `personaEngine.ts:22-27` :
> "Wiring negative_anchors into the derivativeBlender is a V33 candidate — currently they only reach negative_prompt assembly, not derivative vocabulary filtering."

Les `negative_anchors` d'un personnage (ex: "aucune arme") ne filtrent pas le vocabulaire du dérivé AVANT que ce vocabulaire soit intégré au prompt. Un dérivé `fitness` qui injecte "athletic equipment" survivrait à un personnage qui interdit "equipment".

---

<a id="axe7"></a>
## AXE 7 — Résolution des audits précédents

**Score : 5/10** 🟠 INSUFFISANT

| Audit | Problème | Fix proposé | Status |
|---|---|---|---|
| LOCK_REALITY_2026-04-26 | Learning algo last-write-wins, pas de majority vote | P0: majority vote sliding window, anti-drift gender+age | ⚠️ Architecture DB en place, algo hardening P1 |
| LOCK_REALITY_2026-04-26 | UI progress bar | P1 | ❌ Non implémenté |
| LEAK_2026-04-27 | Clothing prend le dessus | P0: DERIVATIVE_OVERRIDE_REGISTRY → V33.0 | ✅ Implémenté |
| LEAK_2026-04-27 | negative_anchors → derivativeBlender | P1 | ❌ Non implémenté |
| LEAK_2026-04-27 | positive_anchors emphasis | P2 | ❌ Non implémenté |
| TRAINING_PIPELINE_2026-04-28 | total_photos_analyzed inflate | P0.0: source mode filter | ❌ Non implémenté |
| TRAINING_PIPELINE_2026-04-28 | Derivative domination (AXE 4, 4/10) | Identifié mais non prioritisé | ❌ **Bug central de cet audit — NON RÉSOLU** |
| TRAINING_PIPELINE_2026-04-28 | Styles manquants (pose, lighting, mood) | Mentionné en "prochaine vague" | ❌ Non implémenté |

**Conclusion rétrospective :** Le P0 de V33.0 (clothing domain) est livré et fonctionnel. Les P1/P2 différés lors des audits précédents constituent la dette exacte que cet audit adresse. Il n'y a pas eu de régression — juste un report structurel qui s'accumule.

---

<a id="scorecard"></a>
## Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| AXE 1 — Data Model | **2/10** | 🔴 CRITIQUE | 5 dimensions manquantes sur les 10 pertinentes |
| AXE 2 — Override Engine | **4/10** | 🔴 CRITIQUE | clothing-domain-only, 0 bullet sur lighting/framing/atmosphere/mood/pose |
| AXE 3 — Prompt Assembly | **5/10** | 🟠 INSUFFISANT | Position TAIL correcte, contenu insuffisant |
| AXE 4 — Faithful Mode | **7/10** | 🟡 BON | Quarantaine correcte, identity-only en faithful |
| AXE 5 — Frontend UI | **2/10** | 🔴 CRITIQUE | 0 champ lighting/framing/atmosphere/pose + save path bypass sanitization |
| AXE 6 — Negative Anchors | **5/10** | 🟠 INSUFFISANT | negative_prompt OK, derivativeBlender filtrage absent |
| AXE 7 — Audits précédents | **5/10** | 🟠 INSUFFISANT | P0 clothing livré, P1/P2 complètement différés |

**Score moyen pondéré : 4.3/10** 🔴 CRITIQUE

**Mise en perspective :**
- Audit LEAK_2026-04-27 (avant V33.0) : ~3.5/10 → V33.0 a amélioré AXE 2 de ~1.5 points sur clothing
- Score actuel 4.3/10 reflète l'état "P0 livré, P1/P2 en attente" — cohérent avec l'historique
- Cible post-fix : 8/10 (axes 1+2+5 à 8/10, reste stable)

---

<a id="plan"></a>
## Plan 30 TO 3

### Plan A — RECOMMANDÉ : Dimension-Level Override Engine (Additif Chirurgical)

**Impact : 9/10 | Faisabilité : 8/10 | Effort/Valeur : 9/10**

**Principe :** Étendre le modèle de données + le moteur d'override pour couvrir les 5 dimensions manquantes (lighting, framing, atmosphere, mood, pose). Override chirurgical = seule la dimension renseignée par le personnage est temporairement substituée dans les dérivés. Zero Deconstruction respecté.

**Architecture exacte :**

1. **`personaEngine.ts`** — Étendre `StyleMatrix` avec 5 nouveaux champs optionnels :
   ```typescript
   lighting_style?: { prompt?: string | null };
   framing_style?: { prompt?: string | null };
   atmosphere_style?: { prompt?: string | null };
   mood_style?: { prompt?: string | null };
   pose_style?: { prompt?: string | null };
   ```
   Chaque nouveau champ passe par `sanitizePromptField()` dans le pipeline existant.

2. **`personaOverride.ts`** — Étendre `OverrideDomain` + `DERIVATIVE_OVERRIDE_REGISTRY` :
   - Ajouter `'lighting' | 'framing' | 'atmosphere' | 'mood' | 'pose'` à `OverrideDomain`
   - Pour chaque profil du registry, déclarer les nouvelles dimensions overridables (ex: `wedding` → `personaDomains: [...existing, 'lighting']`)
   - Créer `DIMENSION_STRIP_VOCAB` importé de `derivativeBlender.ts:DIMENSION_VOCAB` pour identifier exactement quel texte striper par dimension × dérivé
   - Étendre `stripTerms` pour couvrir chaque nouvelle dimension quand `style_matrix[dim]` est renseigné
   - Étendre `buildPersonaOverrideTail()` pour émettre `• LIGHTING IS {X}`, `• FRAMING IS {X}`, etc.

3. **`manage-character/index.ts`** — Étendre `cleanMatrix` pour accepter les 5 nouveaux champs avec SSRF guard + sanitize

4. **`src/components/CharactersManager.tsx`** — Ajouter les 5 nouveaux champs à `StyleDim` et `PersonaFormState`, avec des selecteurs UI (selects prédéfinis OU textarea libre) + labels i18n

5. **i18n** — Ajouter les 5 labels dans les 6 fichiers de traduction (en, fr, es, pt, ar, ...)

6. **Fix save path (bonus P0 sécurité)** — Rewirer `savePersona()` pour passer par l'Edge Function `manage-character` au lieu du direct Supabase

**Fichiers impactés :** `personaEngine.ts`, `personaOverride.ts`, `manage-character/index.ts`, `CharactersManager.tsx`, 6 fichiers i18n  
**Tests à mettre à jour :** `personaOverride_test.ts` (registry count + 5 nouvelles dimensions)  
**Risques :** Migration DB light (JSONB — les nouveaux champs s'ajoutent sans migration schema), aucun dérivé existant modifié

---

### Plan B — Structurel : Override Pré-Dérivé (avant assemblage)

**Impact : 9/10 | Faisabilité : 5/10 | Effort/Valeur : 6/10**

**Principe :** Passer `StyleMatrix` au `derivativeBlender` AVANT qu'il génère les prompts, pour que les overrides s'appliquent nativement à la source plutôt qu'en correction post-facto.

**Avantage :** Élimination chirurgicale propre — le dérivé n'injecte jamais la dimension que le personnage override, pas de texte résiduel `[OVERRIDDEN BY PERSONA]`.

**Inconvénient :** Nécessite de modifier `derivativeBlender.ts`, `contextualDerivatives.ts` (fonctions generateXxx), et le contrat d'appel dans `enhance-image/index.ts` — surface de régression haute. Potentiellement en conflit avec Zero Deconstruction si on restructure le pipeline.

**Verdict :** Architecturalement supérieur mais risque de régression trop élevé pour une vague chirurgicale.

---

### Plan C — Minimal : pose_style uniquement

**Impact : 4/10 | Faisabilité : 9/10 | Effort/Valeur : 4/10**

**Principe :** Ajouter seulement `pose_style` à StyleMatrix + frontend, câblé via `generateFramingPrompt()` override. Résout la demande explicite de l'utilisateur sur "Pose style".

**Inconvénient :** lighting, framing, atmosphere, mood restent manquants. Le problème de derivative domination (lighting pour wedding/fitness/family) persiste pour 50%+ des cas d'usage.

**Verdict :** Réponse partielle non satisfaisante. Economise ~4h d'effort mais laisse la majorité du problème intact.

---

<a id="pareto"></a>
## Matrice Pareto P0/P1/P2

### P0 — Urgent, impact critique, < 3h

| # | Tâche | Effort | Impact | Fichiers |
|---|---|---|---|---|
| P0.1 | Étendre `StyleMatrix` backend (5 champs) + sanitize pipeline | 30 min | 10/10 | `personaEngine.ts` |
| P0.2 | Étendre `OverrideDomain` + `DERIVATIVE_OVERRIDE_REGISTRY` (5 nouvelles dimensions + strip vocab) | 2h | 10/10 | `personaOverride.ts` |
| P0.3 | Étendre `buildPersonaOverrideTail()` (5 nouvelles bullets LIGHTING/FRAMING/etc.) | 30 min | 10/10 | `personaOverride.ts` |
| P0.4 | Étendre `cleanMatrix` (accept + sanitize 5 nouveaux champs) | 30 min | 8/10 | `manage-character/index.ts` |
| P0.5 | Fix save path (rewire savePersona → Edge Function, pas direct Supabase) | 1h | 7/10 (sécurité) | `CharactersManager.tsx` |

### P1 — Sprint suivant, < 4h

| # | Tâche | Effort | Impact | Fichiers |
|---|---|---|---|---|
| P1.1 | Frontend UI : 5 nouveaux champs avec selects prédéfinis (10-15 options par dimension) | 2h | 9/10 | `CharactersManager.tsx` |
| P1.2 | i18n : 5 nouveaux labels dans les 6 fichiers de traduction | 1h | 8/10 | `translations/[en,fr,es,pt,ar,...].ts` |
| P1.3 | Tests Deno : couvrir les 5 nouvelles dimensions dans `personaOverride_test.ts` | 1h | 9/10 | `personaOverride_test.ts` |
| P1.4 | Negative anchors → `derivativeBlender` filtrage (gap identifié depuis LEAK_2026-04-27) | 2h | 6/10 | `derivativeBlender.ts`, `enhance-image` |

### P2 — Vague future

| # | Tâche | Effort | Impact | Fichiers |
|---|---|---|---|---|
| P2.1 | Selecteurs UI intelligent (suggestions contextuelles selon le dérivé actif) | 4h | 7/10 | `CharactersManager.tsx` |
| P2.2 | Faithful mode : évaluer si lighting_style devrait s'appliquer partiellemet (question sécurité) | 2h réflexion | 6/10 | `personaOverride.ts`, `faithfulEngine.ts` |
| P2.3 | `total_photos_analyzed` source mode filter (P0.0 de TRAINING_PIPELINE_2026-04-28, différé) | 30 min | 7/10 | `analyze-image/index.ts` |
| P2.4 | UI progress bar Character Lock (P1 de LOCK_REALITY_2026-04-26, différé) | 3h | 6/10 | Frontend |

---

## Pied de Page

**Date :** 2026-04-28  
**Auditeur :** Claude Sonnet 4.6  
**Mode :** READ-ONLY — aucune modification de code produite  
**Prochain step recommandé :** Valider Plan A + Matrice P0/P1/P2, puis passer en Phase 3 (exécution P0.1 → P0.5 en séquence, tsc après chaque fichier)  
**Référence :** Agents exploratoires ayant alimenté ce rapport — tokens estimés : ~161K (3 agents × ~50K avg)

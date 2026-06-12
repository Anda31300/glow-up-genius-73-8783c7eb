# 🔬 AUDIT COMPATIBILITÉ PROMPTING — Nano Banana vs Nano Banana 2

## 1. EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-06-12 |
| **Auteur** | Claude (Lead Architect — MASTER_MISSION_PROTOCOL v16.5) |
| **Scope** | Payload réel reçu par Nano Banana · inventaire des variables de prompting · duplication/conflits (filtre intentionnalité) · compatibilité gemini-3-pro-image-preview (NB2) · prompt refinement · opportunité d'une couche modelPromptProfiles |
| **Mode** | READ-ONLY — aucun fichier de code modifié |
| **Méthodologie** | 3 agents parallèles (inventaire variables · duplication/conflits · recherche documentaire Google/communauté) + vérifications directes auditeur sur aiClient.ts:2580-2745 (payload HTTP réel, lu en session). En cas de contradiction agent/lecture directe, la lecture directe fait foi. |
| **Règle appliquée** | MASTER_MISSION §9 : « chaque contrainte dupliquée a résolu une vraie défaillance » — les findings de duplication sont re-gradés intentionnel/accidentel avant toute recommandation |

### Règles intentionnelles RECONNUES (non flaggées comme défauts)

| Pattern | Statut | Référence |
|---|---|---|
| DUAL INJECTION (TOP + END) — GROUP_PRIORITY, CORRECTIVE REINFORCEMENT, WEIGHT REMINDER | **INTENTIONNEL** — pattern V29 REINFORCEMENT END, contre le biais de récence | faithfulEngine.ts:1697-1767, commentaires explicites "DUAL INJECTION STRATEGY" |
| Quarantaine v18.11 (`buildContextPreamble` → `''` en faithful) | **INTENTIONNEL — SACRÉ** | contextualDerivatives.ts (guard vérifié actif) |
| Étage 2.5 placement (physics > style pour faithful) | **INTENTIONNEL** | MEMORY V18.1/V25.0 |
| Tolérance stylistique creative (skin_tone/skin_texture 6.0-7.5) | **INTENTIONNEL** | scoringConstants `isStylisticTolerance()` |
| Locks séparés SCENE/POSE/CLOTHING/BIOMETRIC | **INTENTIONNEL** — sujets différents, un seul fire par catégorie | Confirmé par l'audit lui-même |
| AVOID suffix inline (V34.0) | **INTENTIONNEL** — l'API Gemini n'a pas de negative_prompt natif | aiClient.ts:2592-2598 |
| `IGNORE the generic weakness list from [QUANTUM MISSION]` en refinement | **PROBABLEMENT INTENTIONNEL** (arbitrage V25/V26 : cibles refinement priment sur mission quantum) — **zone d'ombre Q3, à confirmer utilisateur** | faithfulEngine.ts:1727 |

---

## 2. TABLE DES MATIÈRES

- [Axe 1 — Payload réel Nano Banana (§2 mission)](#axe-1)
- [Axe 2 — Inventaire des variables de prompting (§3 mission)](#axe-2)
- [Axe 3 — Duplication & conflits, filtre intentionnalité (§4 mission)](#axe-3)
- [Axe 4 — Compatibilité Nano Banana 2 (§5 mission)](#axe-4)
- [Axe 5 — Prompt refinement (§7 mission)](#axe-5)
- [Axe 6 — Opportunité modelPromptProfiles (§6 mission)](#axe-6)
- [Scorecard](#scorecard) · [Plan 30 TO 3](#plan) · [Pareto](#pareto) · [Casse potentielle](#casse) · [Zones d'ombre](#ombres)

---

<a name="axe-1"></a>
## 3. AXE 1 — Payload réel Nano Banana — **8/10 🟡**

Vérité établie par lecture directe (aiClient.ts:2605-2745). Le payload HTTP envoyé à `generateContent` :

```json
{ "contents": [{ "parts": [ {"text": geminiFinalPrompt}, {"inline_data": image}, (+2 images secondaires éventuelles) ] }],
  "generationConfig": { "responseModalities": ["TEXT","IMAGE"], "imageConfig": { "aspectRatio": "..." } } }
```

Les 16 réponses exigées (§2 mission) :

| # | Élément | Réalité | Preuve |
|---|---------|---------|--------|
| 1 | variantPrompt final | texte assemblé par les builders | enhance-image:2052-2467 |
| 2 | Prompt après AVOID | `variantPrompt + "\n\n[AVOID — must NOT appear...]: list"` (fusion Set dédupliquée) | aiClient.ts:2625-2642 |
| 3 | Image | `inline_data` (mime détecté), + secondaires v35.6/v35.9 | aiClient.ts:2648-2686 |
| 4 | Aspect ratio | `imageConfig.aspectRatio` — SEUL paramètre image envoyé | aiClient.ts:2689-2699 |
| 5 | Seed | **ACCEPTÉ dans options, JAMAIS envoyé** (l'API Gemini image ne le supporte pas — confirmé docs : seed/negativePrompt = Imagen, pas Gemini) | payload 2691-2699 |
| 6 | Strength | **JAMAIS envoyée à l'API ni en texte numérique** — sélectionne le vocabulaire/templates en amont (subtle/balanced/intense) | enhance-image:2717-2851 ; payload sans strength |
| 7 | Intensity | Bakée dans le prompt (choix de vocabulaire) | universalMatrix → engines |
| 8 | renderMode | Baké (choix d'engine faithful/creative) | enhance-image:2052/2132 |
| 9 | detailLevel | **ACCEPTÉ dans options, INERTE dans l'appel Gemini** (ni prompt ni payload) — opportunité NB2 : mapper vers `imageConfig.imageSize` 1K/2K/4K (supporté par 3 Pro uniquement) | aiClient payload ; docs image-generation |
| 10 | category | Bakée (templates, framing, landscape shield) | derivativeConstraints.ts:33-80 |
| 11 | derivative | Bakée (étage 2.5, contract, weight reminder — les % de poids apparaissent en texte) | enhance-image:2404-2425 |
| 12 | faithful/creative | Baké (engine + règles) | — |
| 13-14 | refinementGoal + secondaires | Bakés (switch 16 voies + blocs secondaires faithfulEngine:84-521) | — |
| 15-16 | technicianNegativePrompts / personaNegativeAnchors | Fusionnés dans l'AVOID suffix UNIQUEMENT (jamais en champ API) — FAL : réplique Gate 3b ✓ | aiClient:2632-2640 ; falAdapter:50-76 |

**Critique rétrospective** : architecture saine — un seul vecteur de vérité (le texte). Décision BONNE. Points perdus : `seed`/`detailLevel` acceptés silencieusement sans effet (contrat d'options trompeur pour un futur mainteneur), et 3 paramètres morts dans le body (`advice`, `explanation`, `userHint` — validés mais jamais consommés par les builders).

<a name="axe-2"></a>
## 4. AXE 2 — Inventaire des variables — **7/10 🟡**

Synthèse (3 agents + recoupements session ; table complète des 35+ variables) :

| Variable | Prompt ? | Scoring ? | Payload provider ? | Evidence | Risque si absente |
|---|---|---|---|---|---|
| category / subCategory | OUI (templates + framing) | OUI (contexte juge) | non (baké) | derivativeConstraints:33-80 | CRITIQUE — framing rules |
| derivatives / derivativeWeights | OUI (contract + % texte + étage 2.5) | OUI | non | enhance-image:2404-2425 | CRITIQUE — distribution vocabulaire |
| enhancementMode/intensity | OUI (vocabulaire) | OUI (seuils) | non | universalMatrix | CRITIQUE |
| renderMode | OUI (engine) | OUI (tolérance stylistique) | non | — | CRITIQUE |
| detailLevel | NON (inerte) | non | **non (devrait → imageSize NB2)** | aiClient payload | faible aujourd'hui |
| targetAspectRatio | non | non | OUI (imageConfig) | aiClient:2689 | moyen |
| sourceMode / characterId | OUI (character lock, persona) | OUI | non | enhance-image:887-971, 2103-2190 | CRITIQUE — souveraineté biométrique |
| person_count | OUI (group floor) | OUI | non | enhance-image:2091-2095 | élevé |
| detected_gender / age_group | OUI (CHARACTER LOCK blocks) | non | non | enhance-image:2103-2107, 2175-2191 | CRITIQUE |
| detected_skin_tone | OUI (verrou teint) | non | non | enhance-image:2073/2152 | CRITIQUE |
| detected_framing | OUI (outpainting) | non | non | enhance-image:2082 | élevé |
| lighting_conditions | OUI (creative engine) | non | non | enhance-image:2151 | moyen |
| environment_type | OUI (master canvas + contexte) | non | non | enhance-image:1450/1570/2442 | élevé |
| technical_diagnosis.sharpness | OUI (blur boost) | OUI (seuils dynamiques) | non | enhance-image:2117-2119 | élevé |
| staging_suggestions | NON | routage seulement | non | — | faible |
| quantum_scores | OUI (mandats V20/V25 étage 2.5/3) | OUI (baseline) | non | signatureBlend | élevé (synergy aveugle sinon) |
| contextualWeights | non | OUI (juge) | non | scoreImageSmart | moyen |
| precomputedStrategies (coherentPrompt) | OUI (cœur de la recette par variant) | non | non | buildFaithfulPrompt | CRITIQUE |
| advice / explanation / userHint | **NON — paramètres morts** | non | non | aucun consommateur | nul (display only) |
| removalPoints | OUI (ANTI-PERSON GUARD) | non | non | enhance-image:2390, 2633-2635 | élevé |
| refinementGoal / secondaires | OUI (faithfulEngine 84-521) | OUI (deltas ciblés) | non | — | CRITIQUE |
| previousVariantScore | non (routage refinement) | OUI | non | enhance-image:358 | moyen |
| granularDiagnostic (sub_scores parent) | indirect (validation P0.4 + deltas) | OUI | non | enhance-image:2984-3043 + P0.4 | CRITIQUE |
| technicianNegativePrompts / personaNegativeAnchors | via AVOID | non | non (fusion texte) | aiClient:2632-2640 | CRITIQUE — anti-plastique |
| historyId / variantIndex / parentVariantIndex | non | non | non (sécurité/compteur) | P0.4 | CRITIQUE (billing) |
| seed | non | non | **non (inerte)** | aiClient payload | nul |

<a name="axe-3"></a>
## 5. AXE 3 — Duplication & conflits (filtre intentionnalité) — **6/10 🟠**

Re-gradation des 5 findings de l'agent à travers §9 :

| # | Finding agent | Verdict intentionnalité | Gravité résiduelle |
|---|---|---|---|
| F1 | 3-5 blocs identité simultanés (IRIS_PROTECTION + BIOMETRIC_LOCK + CEPHALOMETRIC_ANCHORS, IPD mentionné 2×) — faithfulEngine:664-830 | **Défense en couches PROBABLEMENT intentionnelle** (chaque lock a résolu une défaillance — ex. IRIS ajouté après dérives d'yeux). MAIS la tension "IMMUTABLE" vs "±2% tolerance" est une vraie incohérence de rigidité | 🟡 moyenne — UNIQUEMENT pertinent pour NB2 (Gemini 3 docs : la redondance peut DÉGRADER) ; ne pas toucher pour Nano Banana |
| F2 | Refinement vs STABILITY : `IGNORE the generic weakness list` (1727) + cible `fix_osteological` vs `IMMUTABLE facial structure` (664) | **Arbitrage probablement intentionnel** (refinement prime sur quantum mission) — l'estimation "15% des refinements échouent en silence" de l'agent est **non mesurée**, à traiter comme hypothèse | 🟠 zone d'ombre Q3/Q4 — décision utilisateur requise |
| F3 | "plastic/airbrushed" présent 4× (positif correctif + négatifs + AVOID) | Mi-intentionnel (défense double face) mi-accumulation. `resolveNegativeConflicts()` arbitre les conflits techniciens↔prompt mais pas la redondance positive/négative | 🟡 — candidat cleanup ciblé, jamais sans test |
| F4 | Dual injection (3 stratégies TOP+END, 6+ sections FINAL) | **INTENTIONNEL — V29 pattern documenté.** NON-DÉFAUT pour Nano Banana. Risque réel uniquement sur NB2 (Gemini 3 : « may perform worse with verbose scaffolding built for older models ») | 🟢 NB / 🟡 NB2 |
| F5 | ~25-30 blocs, 13+ étages, prompt ~9000 chars | Dette de maintenabilité réelle MAIS fichier INTOUCHABLE (MASTER_MISSION §4) — refactor structurel = hors scope, REJETÉ pour ce sprint | 🟢 (backlog P2) |

**Ce qui est confirmé sain** : quarantaine v18.11 active ✓ · locks par catégorie conditionnels (un seul fire) ✓ · dédup AVOID via Set ✓ · LANDSCAPE SHIELD ✓ · étage 2.5 physics sans contradiction ✓.

<a name="axe-4"></a>
## 6. AXE 4 — Compatibilité Nano Banana 2 — **7/10 🟡**

Réponses aux 17 questions (§5 mission), sources : docs Google officielles + communauté (vérifiées par agent recherche) :

| # | Question | Réponse | Source |
|---|---|---|---|
| 1-3 | Même format prompt / image / aspect ratio ? | **OUI par construction** — même `callGeminiImageGeneration`, même payload ; seul l'ID modèle change. `imageConfig` : aspectRatio identique ; 3 Pro ajoute `imageSize` (1K/2K/4K) | aiClient:2613-2615 ; docs image-generation |
| 4 | Seed ? | **NON, ni l'un ni l'autre** (seed = Imagen, pas Gemini image) | docs |
| 5 | Prompts plus courts ? | Pas de sweet spot documenté. Gemini 3 : « direct, clear instructions » ; la **répétition** (pas la longueur) peut dégrader | dev guide Gemini 3 |
| 6 | Sections structurées ? | OUI — 3 Pro (thinking) gère MIEUX le multi-contraintes (5 edits simultanés démontrés) | Willison, docs |
| 7 | Négatifs en [AVOID] ? | Google recommande officiellement le **négatif sémantique** (phrasé positif) ; la liste "[AVOID]: x, y" n'est pas le pattern recommandé (mais en fin de prompt = moins nocif) | blog developers.googleblog |
| 8 | Préservation identité ? | 3 Pro : meilleure consistance faciale (jusqu'à 5 refs humaines vs 3), mais « usable-to-good, jamais 100% » — pattern officiel : « change only X while keeping the person unchanged » (déjà l'esprit des locks GUG) | docs + communauté |
| 9-10 | Refinement / longs prompts quantum ? | 3 Pro MEILLEUR en édition ciblée vs régénération (blending plus propre) — favorable au refine GUG | Playground comparison |
| 11 | Ordre différent ? | Gemini 3 : instructions APRÈS le contexte/données — GUG met les reminders en fin (DUAL INJECTION) : partiellement aligné déjà | dev guide |
| 12 | Wording simplifié ? | Réduire la **répétition** (pas l'intelligence) — uniquement candidat NB2 | dev guide |
| 13 | Identité plus forte ? | Non — formulation actuelle conforme au pattern officiel | — |
| 14 | Négatifs plus forts/faibles ? | Inchangés en contenu ; le FORMAT (sémantique positif) est le levier à tester | — |
| 15-17 | Traitement séparé creative/faithful/refine ? | **NON a priori** — mêmes mécanismes API ; seul un A/B peut le démontrer | — |

**Confirmé docs** : pas de negative_prompt/seed natif · négatif sémantique recommandé · « preserve exactly… while changing only… » · Gemini 3 sensible au scaffolding redondant · imageSize 4K = 3 Pro only.
**Non vérifié (anecdotique)** : sweet spots de longueur · nocivité réelle du [AVOID] · « 3 Pro meilleur en retouche subtile ».

<a name="axe-5"></a>
## 7. AXE 5 — Prompt refinement — **8/10 🟡**

| # (§7 mission) | Vérifié | Preuve |
|---|---|---|
| 1. Top-3 faiblesses ciblées | ✅ | enhancementScoring.ts:156-166 |
| 2. Recompute serveur | ✅ (P0.4 implémenté cette session) | enhance-image, bloc P0.4 |
| 3. Scores parents réels (non estimés) | ✅ (P0.4 : isQuantum check + REFINE_PARENT_SCORE_ESTIMATED) | P0.4 |
| 4-5. Cible primaire + secondaires dans le prompt | ✅ | faithfulEngine:84-521 |
| 6. 13 critères verrouillés | ✅ STABILITY LOCK v31.0 | faithfulEngine:1744-1750 |
| 7. Identité renforcée | ✅ Identity Pass forcé | enhance-image:3094-3106 |
| 8. « Ne change pas ce qui marche » explicite | ✅ « must remain IDENTICAL to the input (zero regeneration) » | faithfulEngine:1750 |
| 9-11. NB/NB2 comprennent-ils ? | **EMPIRIQUE UNIQUEMENT** — test §8 requis ; 3 Pro a priori favorable (édition ciblée supérieure) | — |
| 12. Conflit avec AVOID | ⚠️ cas F3 (fix_skin_texture vs négatifs anti-smoothing) — zone d'ombre Q5 | — |
| 13. Risque régénération totale | faible (STABILITY LOCK + « zero regeneration ») mais non mesuré | — |

<a name="axe-6"></a>
## 8. AXE 6 — Faut-il modelPromptProfiles/ ? — **Recommandation : PAS MAINTENANT**

Arguments factuels :
1. Les deux modèles partagent déjà le même chemin d'appel — il n'existe AUCUNE divergence de format à normaliser aujourd'hui.
2. 3 Pro gère le multi-contraintes MIEUX que 2.5 — le prompt partagé a de bonnes chances d'être directement supérieur sur NB2.
3. Les deux seuls deltas candidats (trim des répétitions, négatifs sémantiques) touchent des patterns **intentionnels et sacrés** (V29, V34) — tout changement aveugle violerait la politique de régression zéro tolérance (§8 MASTER_MISSION).
4. **Conclusion Pareto : A/B empirique d'abord (coût ~4-6 générations), couche profil seulement si les données la justifient.** Si elle est créée plus tard : post-builders/pré-adapter, dédup et reformatage uniquement, jamais de suppression de directives.

---

<a name="scorecard"></a>
## 9. SCORECARD

| Axe | Score | Status | Clé |
|-----|-------|--------|-----|
| 1. Payload réel NB | 8/10 | 🟡 | Sain ; seed/detailLevel inertes, 3 params morts |
| 2. Inventaire variables | 7/10 | 🟡 | Tout le critique est câblé ; advice/explanation/userHint morts |
| 3. Duplication/conflits | 6/10 | 🟠 | Majoritairement intentionnel ; 2 vraies tensions (rigidité locks, plastic 4×) |
| 4. Compatibilité NB2 | 7/10 | 🟡 | Même API ; risque répétition + format AVOID ; opportunité imageSize |
| 5. Refinement prompt | 8/10 | 🟡 | Structurellement complet ; preuve empirique manquante |
| 6. Profil modèle | n/a | ✅ | Pas maintenant — A/B d'abord |
| **Moyenne** | **7.2/10** | 🟡 | Système prompt riche et cohérent ; l'inconnu est EMPIRIQUE, pas structurel |

<a name="plan"></a>
## 10. PLAN 30 TO 3

**Plan A — EMPIRIQUE D'ABORD (✅ RECOMMANDÉ)** — Impact 9 / Risque 1 / Maintenabilité 10
Aucun changement de prompt. Test contrôlé §8 mission : 1 image → génération NB + NB2 (payload identique) → scoring → 1 refine chacun (mêmes 3 cibles) → re-scoring → rapport comparatif complet (deltas ciblés, stabilité non-ciblée, delta identité, notes qualitatives, coût). Optionnel bras 3 : NB2 + variante trimmed/négatifs-sémantiques (nécessite approbation séparée car prompt modifié). Décision profil APRÈS données.
Fichiers : run_showcase.py (extension test) ou script de test dédié. Aucun fichier sacré.

**Plan B — PROFIL NB2 IMMÉDIAT** — Impact 7 / Risque 6 / Maintenabilité 7
Créer `_shared/modelAdapters/promptProfiles.ts` (trim répétitions + négatifs sémantiques pour nano-banana-pro). Risque : modifie des patterns intentionnels sans preuve ; violation potentielle régression zéro tolérance. NON recommandé avant A/B.

**Plan C — MICRO-AMÉLIORATIONS SANS RISQUE** — Impact 5 / Risque 1 / Maintenabilité 9
(1) detailLevel → `imageConfig.imageSize` pour NB2 uniquement (1K/2K/4K, additif, réversible, valorise le tier premium) ; (2) documenter les params morts (advice/explanation/userHint) en commentaires ; (3) commentaire de provenance sur chaque pattern intentionnel pour les futurs audits. Complément naturel du Plan A.

**Recommandation : Plan A + C.** B seulement si l'A/B montre une dégradation NB2.

<a name="pareto"></a>
## 11. MATRICE PARETO

**P0** : A/B empirique NB vs NB2 (1 image, ~30-40 crédits internes, nécessite token+GO) · réponses utilisateur aux zones d'ombre Q1-Q7
**P1** : detailLevel→imageSize NB2 (30 min, additif) · bras de test négatifs-sémantiques (si approuvé)
**P2** : profil NB2 si données · cleanup "plastic 4×" ciblé · refactor étages en array (fichier sacré — vague dédiée) · suppression params morts

<a name="casse"></a>
## 12. CE QUI POURRAIT CASSER + SOLUTIONS

| Risque | Solution |
|---|---|
| Trim des répétitions → perte de protection identité sur NB (le dual injection y est calibré) | Tout trim = NB2-only, derrière profil, jamais partagé ; A/B avant |
| Négatifs sémantiques → reformulation des technicianNegativePrompts (sacrés) | Ne JAMAIS réécrire les termes ; seule l'enveloppe ("[AVOID]:" → phrase positive) est testable, en bras d'A/B isolé |
| imageSize 4K → coût/latence NB2 accrus | mapper standard→1K, high→2K, ultra→4K ; mesurer au test |
| A/B pollué par la variance de scoring LLM | mêmes seeds impossibles (pas de seed API) → comparer sur deltas et notes qualitatives, pas sur ±0.1 |
| Toucher faithfulEngine (INTOUCHABLE) pour F1/F2 | AUCUNE modification proposée dans ce sprint ; Q3/Q4 = décisions utilisateur préalables, et toute retouche future = double confirmation Faithful + additive uniquement |

<a name="ombres"></a>
## 13. ZONES D'OMBRE — QUESTIONS UTILISATEUR (toutes)

Q1-Q8 listées dans le message de session (réponses requises avant toute implémentation au-delà du Plan A).

## 14. ANNEXE — INVENTAIRE EXHAUSTIF DES SYSTÈMES DE RÈGLES CONDITIONNELLES

Demande utilisateur : « il y a des règles selon les focus aussi, et j'en oublie peut-être — tout regarder, rien laisser au hasard ». 26 systèmes inventoriés (agent dédié, evidence file:line). **Tous sont à traiter comme INTENTIONNELS par défaut** (MASTER_MISSION §9) — aucun ne doit être « nettoyé » par un futur profil de prompt sans décision explicite.

| Système | Déclencheur | Effet | Fichier | Scope mode |
|---|---|---|---|---|
| FOCUS_RULES | catégorie + focus choisi | FAITHFUL_ALLOWED_FOCUS restreint les focus valides en faithful (selfie→makeup/hairstyle, couple→group-composition, autres→full-image) | src/lib/faithfulFocusRules.ts:12-97 | Faithful only — **frontend uniquement (pas d'enforcement backend → Q8)** |
| FOCUS_MANDATE | catégorie + mode | contraintes focus injectées dans le prompt | derivativeConstraints.ts:9-44 | Both |
| FRAMING_CONSTRAINT | subCategory + framingType + intensité | template strict (faithful) / flexible (creative) | derivativeConstraints.ts:33-44 | Both |
| ZONE_SYSTEM | dérivé + profil thermique | priorités de zones par signature technicien | signatureBlend.ts:788-900 | Both |
| LANDSCAPE_SHIELD | catégorie non-humaine | purge tous les termes biométriques | sanitizer.ts:26-68 | Both |
| BIOMETRIC_LOCK par catégorie | humain vs animal vs objet | un seul lock conditionnel fire | faithfulEngine.ts:811-837 | Both |
| MODE×INTENSITY MATRIX | renderMode × intensité | strength 0.38–0.72 + permissions (géométrie, staging…) | universalMatrix.ts:169-250 | Both |
| DERIVATIVE_STRENGTH_MOD | nom du dérivé | ×0.80 (conservateur) à ×1.10 (bold) | universalMatrix.ts:136-167 | Both |
| BLUR_BOOST | technical_diagnosis.sharpness | +0.15 si soft, cap NANO 0.75/FLUX 0.65 ; reject training si motion_blur | signatureBlend + perceptualHashGate:57 | Both |
| GROUP_CONSISTENCY | person_count ≥ 2 | MULTI_SUBJECT lock + GROUP_MIN floor (0.48/0.42) | faithfulEngine:811 + caps | Both |
| OUTPAINTING | detected_framing ≠ cible | OUTPAINTING_MIN floor (0.80/0.70) | overrideReader:98 | Both |
| MASTER_CANVAS | removalPoints OU framing | inpainting + caps (0.42/0.35) | aiClient:1928-2487 | Both |
| REMOVAL_GUARD | removalPoints | coordonnées + DELETE_TARGET+SEAMLESS_FILL + ANTI-PERSON | faithfulEngine:1442-1463, creativeEngine:545-574 | Both |
| ANTI_MOIRE | fashion + motifs fins | FABRIC_PATTERNS=PRESERVE, sharpening −40% | universalMatrix:77-80 | Faithful only |
| STEAM_ENGINE | food + creative | HOT_FOOD=ADD_STEAM (opacité 15-25%) | universalMatrix:88-91 | Creative only |
| PERSONA_OVERRIDE | flag + creative + character | StyleMatrix souverain + TAIL CAPS + strip dérivés conflictuels | personaOverride.ts:42-57 | Creative only |
| SOURCE_MODE_GATING | image/character/character_training | gate l'injection CHARACTER LOCK / extraction markers | sourceModeGating.ts:37-72 | Both |
| CHARACTER_LOCK_ENGINE | characterId + confidence ≥0.3 | majority-vote (fenêtre 5) + anti-drift (gender flip, radical skin pairs bloqués) | characterLockEngine.ts:25-74 | Both |
| PERCEPTUAL_HASH_GATE | verdict sharpness | reject training + dédup Hamming <5 | perceptualHashGate.ts:34-60 | Both (training) |
| DYNAMIC_THRESHOLDS | isBlurrySource | seuils scoring 4.5/5.5 vs 5.5/6.5 | scoringConstants.ts:53-58 | Both (scoring) |
| LIGHT_WRAP v13 | background-replace | occlusion d'arête par luminance, interdit halos | universalMatrix:31-69 | Faithful (bg replace) |
| SANITIZER | assemblage final | purge émojis + contradictions ("edit" interdit faithful, "immutable" interdit creative) | sanitizer.ts:15-80 | Both |
| SIGNATURE_BLEND_ROUTER | blendIndex 0-3 | 4 écoles (Sculptor/Colorist/Optician/Restorer) | signatureBlend.ts:1605-1680 | Both |
| CREATIVE_SKIN_POLICY V34 | flag + humain + creative | creativeSkinGoal par dérivé (physique de peau) | creativeEngine:85-90 | Creative only |
| REFINEMENT_GOAL_MAP | refinementGoal (16) | directive corrective spécialisée | faithfulEngine:84-521 | Faithful (core) |
| ANCHOR_EXPANSION | ancres persona | expansion synonymes → arbitrage négatifs | personaOverride.ts:309-368 | Creative only |
| OVERRIDE_READER | Nexus Oracle (remote) | override des caps hardcodés à distance | overrideReader.ts:98-106 | Both (global) |

**10 interactions à risque de collision identifiées** (focus×framing, base×modifier de strength chaînés, blur×group×caps, persona×dérivés, eraser×outpainting×canvas, double-purge sanitizer, etc.) — candidates d'audit P2 dédié, AUCUNE à « corriger » sans investigation individuelle.

## 15. PIED DE PAGE

Date 2026-06-12 · Auditeur Claude (4 agents parallèles + vérifications directes) · Mode READ-ONLY · Prochaine étape recommandée : réponses Q1-Q8 + GO Plan A/C → PRE-COMPLIANCE.

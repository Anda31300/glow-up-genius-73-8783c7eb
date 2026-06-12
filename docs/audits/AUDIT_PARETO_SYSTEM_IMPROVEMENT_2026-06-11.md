# 🔬 AUDIT PARETO SYSTEM IMPROVEMENT — Pipeline réel, Fallback providers, Refine, Nano Banana 2

## 1. EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-06-11 |
| **Auteur** | Claude (Lead Architect & CTO — MASTER_MISSION_PROTOCOL v16.5) |
| **Scope** | 6 priorités Pareto : (P1) équivalence prompt providers · (P2) fiabilité analyze-image · (P3) parité payload run_showcase.py · (P4) logique Refine · (P5) UX Refine · (P6) Nano Banana 2 / tier / crédits |
| **Mode** | READ-ONLY (aucune modification de code dans cet audit) |
| **Méthodologie** | 7 agents d'exploration parallèles (4 en session courante antérieure + 3 dans cette phase) + 4 vérifications directes Grep+Range par l'auditeur sur les god-modules (aiClient.ts:2580-2745, enhance-image:2769-2798, analyze-image:1200-2090). Token-Shield respecté : aucun god-module lu en entier. |
| **Documents d'ancrage** | MASTER_MISSION_PROTOCOL.md (lu intégralement) · MEMORY.md (index V16→V26) · docs/architecture/GLOW_UP_SYSTEM_ARCHITECTURE.md, PROMPT_UNIVERSAL_INSTRUCTIONS.md, COMPLIANCE_PROTOCOL.md (vérifiés présents, règles appliquées) |

### Évaluation rétrospective (ÉTAPE 0)

Les résolutions récentes (Gates 2/3 de cette session) étaient-elles de bonnes idées ?

- **Gate 2 (dispatcher)** : BONNE — câblage chirurgical en 2 lignes, `tsc` zéro erreur, chemins correctifs (lignes 2669/2830) intacts, rollback en 1 edit.
- **Gate 3 (falAdapter)** : DISCUTABLE — l'implémentation a été livrée **sans la fusion AVOID**, parce que la session a supposé que `variantPrompt` contenait tout. L'audit contrat a attrapé l'écart avant tout appel live (zéro dégât). **Leçon : "le prompt final" ≠ "le texte envoyé au modèle" — toujours tracer jusqu'au payload HTTP.**
- **run_showcase.py v3.0** : DISCUTABLE — payload réduit à 9 champs vs 23+ côté frontend. Le self-heal backend (ligne 1192) sauvait la validité mais pas la parité ni l'intelligence quantum. Attrapé avant le batch.

---

## 2. TABLE DES MATIÈRES

- [Axe 1 — Équivalence prompt providers (Gate 3b)](#axe-1)
- [Axe 2 — Fiabilité analyze-image (Gate 3c)](#axe-2)
- [Axe 3 — Parité payload run_showcase.py (Gate 5b)](#axe-3)
- [Axe 4 — Logique Refine (Gate R0)](#axe-4)
- [Axe 5 — UX Refine (P5)](#axe-5)
- [Axe 6 — Nano Banana 2 / Tiers / Crédits (Gate NB0)](#axe-6)
- [Axe 7 — Cross-check Économie & Sécurité crédits](#axe-7)
- [Synthèse Globale — Scorecard](#scorecard)
- [Plan 30 TO 3](#plan-30-to-3)
- [Matrice Pareto P0/P1/P2](#pareto)
- [Ce qui pourrait casser + solutions](#casse)

---

<a name="axe-1"></a>
## 3. AXE 1 — Équivalence prompt providers (Gate 3b) — **4/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| `variantPrompt` complet (identity, quantum, techniciens, dérivés, faithful/creative) | ✅ | enhance-image:2052-2467 (assemblage), preuve 16 points session | OK |
| Fusion AVOID des négatifs | ⚠️ **dans aiClient uniquement** | aiClient.ts:2625-2642 (`geminiFinalPrompt = prompt + [AVOID...]`) | **GAP CRITIQUE** |
| falAdapter transmet les négatifs | ❌ ignore `options.technicianNegativePrompts` / `personaNegativeAnchors` | falAdapter.ts:30-100 | **NON ÉQUIVALENT** |
| Payload Gemini réel | prompt+images+`imageConfig.aspectRatio` SEULEMENT | aiClient.ts:2691-2699 | seed/strength/detailLevel non envoyés à l'API (bakés dans prompt en amont) |
| Dispatcher passe options complet | ✅ | generationProvider.ts:33-55 | OK |

### Analyse critique

**Pourquoi c'était bien** : l'architecture adapter (MASTER_MISSION §5-6 : "le Model Adapter est le SEUL point de changement") est respectée — le dispatcher ne touche pas la logique produit.

**Pourquoi c'est insuffisant** : la session a livré le falAdapter en croyant `variantPrompt` auto-suffisant. Or les négatifs V32.10/V33.0/V34.0 (anti-plastique, persona forbidden, creativeSkin) sont fusionnés à aiClient.ts:2640. Un fallback FAL livrerait des images **sans aucune protection négative** — précisément les régressions classées "critiques zéro tolérance" (MASTER_MISSION §8 : identity drift, weaker preservation).

**Impact utilisateur concret** : en cas de quota Gemini, l'utilisateur recevrait des variantes FAL avec peau plastique / dérives persona que le système promet d'interdire — sans le savoir.

### Cross-check
- modelAdapters ↔ aiClient : la fusion est documentée comme "the only mechanism the model actually consumes" (aiClient.ts:2592-2598). La répliquer dans l'adapter est conforme à la règle de compression §7 (priorités 1-4 : identity/biometric/techniciens/fidélité — JAMAIS de compromis).
- Replicate (Gate 4, non actif) : même fix requis dans le stub pour éviter la récidive.

---

<a name="axe-2"></a>
## 4. AXE 2 — Fiabilité analyze-image (Gate 3c) — **5/10 🟠**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---------|------|---------------|---------|
| Retries HTTP internes (429/503, backoff 1s/3s/9s) | ✅ | aiClient.ts:156-220 (`fetchWithGeminiRetry`) | BON |
| Fail-fast quota (RESOURCE_EXHAUSTED) | ✅ | aiClient.ts:176-183 | BON |
| Timeout = non-retryable | ✅ | aiClient.ts:205-208 | DISCUTABLE (un timeout isolé est souvent transient) |
| Retry handler-level autour de l'appel bloquant | ❌ | analyze-image:1595 (`callGeminiVisionForAnalysis`) sans boucle | **GAP** |
| Classification d'erreur vers le client | ❌ catch générique → 500 `INTERNAL_ERROR` uniforme | analyze-image:2106-2171, message ligne 2168 | **GAP** |
| Échec quantum toléré (legacy continue) | ✅ | analyze-image:1826-1847 (try/catch dédié) | BON |
| Échec analyse principale = fonction entière bloquée | ✅ confirmé | analyze-image:1595 → catch externe | **dépendance bloquante #1** |

### Analyse critique

**Bien** : le pattern fail-fast quota évite de brûler des crédits API en boucle. **Insuffisant** : une erreur Gemini 5xx interne (pas un statut HTTP retryable — ex. exception levée après réponse 200 malformée, ou 500 modèle) traverse les retries internes et tue la fonction. Le 500 observé lors du one-image test est exactement ce cas : indiagnosticable depuis l'extérieur (tous les types d'échec → même message).

**Impact utilisateur** : l'utilisateur voit "Analysis failed. Please try again." et pense que SA photo pose problème, alors que la réalité est une indisponibilité provider temporaire. Il est bloqué AVANT toute génération — le fallback génération (Gates 2/3) ne sert à rien dans ce scénario.

### Cross-check
- Frontend : `useImageAnalysis.ts` lit `message` du corps d'erreur → ajouter un champ `code` est **additif et rétro-compatible**.
- after-score : `scoreImageSmart` (aiClient.ts:818-859) a déjà retry×1 + fallback legacy + `isEstimated` — l'asymétrie before/after est l'anomalie à corriger.

---

<a name="axe-3"></a>
## 5. AXE 3 — Parité payload run_showcase.py (Gate 5b) — **5/10 🟠**

### Inventaire factuel

| Champ frontend (useEnhancementGeneration.ts:273-328) | Présent dans run_showcase.py v3.0 | Conséquence si absent |
|---|---|---|
| `imageBase64, category, subCategory, derivatives, mode, renderMode, bananaModel, userLanguage, requestedVariants, resumeFromVariant` | ✅ | — |
| `analysisData` (objet complet + `quantum_scores`) — frontend ligne 301 | ❌ | backend self-heal (re-analyse ligne 1192, coût Gemini ×2) ; quantum synergy V20 en mode texte au lieu de scores |
| `precomputedStrategies` — ligne 299 | ❌ | déclenche la ré-analyse interne |
| `contextualWeights` — lignes 306-311 | ❌ | scoring post-gen sans pondération catégorie |
| `originalScore, advice, explanation, lastScores` | ❌ | contexte refinement/continuité absent |
| `detailLevel, targetAspectRatio` | ❌ (defaults backend) | mineur |

### Analyse critique

**Bien** : le script v3.0 a éliminé les 3 poisons de la v2 (prompts FAL génériques lignes 194-199, score fake 6.8 ligne 335, distribution proportionnelle lignes 121-126, token en fichier ligne 85). Validation stricte `VALID_GLOWRATE_PIPELINE` opérationnelle.

**Insuffisant** : payload non-paritaire = pipeline "réel mais appauvri". La preuve de parité exigée par la mission (§Priority 3) échoue aujourd'hui : `pipeline-risk fields missing: YES (analysisData, precomputedStrategies, contextualWeights)`.

**Impact concret** : les images du batch n'auraient pas le ciblage quantum des faiblesses (V20/V25) → qualité showcase sous-optimale ET non représentative de l'app réelle.

### Cross-check
- Cohérence historique : les 50 entrées Gemini valides existantes ont été générées par le script v2 **également sans analysisData** → les nouvelles entrées (payload paritaire) auront des prompts PLUS riches que les 50 anciennes. À documenter dans results.json (`payload_parity: true`) pour comparabilité honnête.

---

<a name="axe-4"></a>
## 6. AXE 4 — Logique Refine (Gate R0) — **8/10 🟡**

### Inventaire factuel (réponses aux 13 questions mission)

| # | Question | Réponse | Fichier:ligne |
|---|----------|---------|---------------|
| 1 | Déclencheur | `executeRefinement()` | useEnhancementGeneration.ts:1036-1048 |
| 2-3 | Itérations | **2 max — frontend UNIQUEMENT** (`(refinedVariants[idx] ?? 0) >= 2`) | VariantCarousel.tsx:687, 709, 714 — **aucun garde backend** |
| 4 | Scores précédents utilisés | ✅ `previousVariantScore` + `granularDiagnostic` (16 sub-scores before) | useEnhancementGeneration.ts:1030, 1040-1045 |
| 5 | Top-3 faiblesses | ✅ sort ascendant + `sorted[0]` + `sorted.slice(1,3)` | enhancementScoring.ts:156-166 |
| 6 | Forces préservées | ✅ **STABILITY LOCK v31.0** — les 13 critères non ciblés énumérés "must remain IDENTICAL" | faithfulEngine.ts:1744-1750 |
| 7 | Directives ciblées | ✅ switch 16 voies sur refinementGoal + blocs secondaires | faithfulEngine.ts:84-521 |
| 8 | Identité protégée | ✅ Identity Pass forcé si drift OU shouldReinforceIdentity | enhance-image:3094-3106 |
| 9 | Re-scoring | ✅ scoreImageSmart avec contexte refine + deltas/critère vs parent + `classifyTargetOutcome` | enhance-image:2966, 2984-3035 |
| 10 | UX claire | partiel — voir Axe 5 | — |
| 11 | Plus petit fix sûr | garde backend itérations (voir Pareto P0.4) | — |
| 12 | Fichiers à modifier | enhance-image/index.ts (~6 lignes additives) | — |
| 13 | Fichiers intouchables | faithfulEngine.ts (quarantaine), enhancementScoring.ts (logique correcte), signatureBlend.ts | — |

### Analyse critique

**Le refine est l'un des modules les plus aboutis du système** (6/8 mécaniques idéales déjà en place, dont STABILITY LOCK que la mission demandait de vérifier). Décisions passées (V25.1/V31) : BONNES, preuves à l'appui.

**Deux gaps réels** :
1. **Limite 2 non enforced backend** — un client direct peut envoyer `isRefinement:true` à l'infini.
2. **Refine = 0 crédit** — `if (authenticatedUserId && !isRefinement)` (enhance-image:574) saute toute déduction. Combiné au gap 1 : **générations illimitées gratuites** par requête directe (coût API Gemini réel pour GUG). La copy frontend "may cost credits" est donc fausse aujourd'hui — le refine est gratuit by design ou par oubli ; **décision produit requise** avant tout fix.

---

<a name="axe-5"></a>
## 7. AXE 5 — UX Refine (P5) — **7/10 🟡**

### Inventaire factuel

| Élément | État | Fichier:ligne |
|---------|------|---------------|
| Bouton "Refine"/"Affiner" + tooltip | ✅ | VariantCarousel.tsx:679-721 ; en.ts:1535, fr.ts:1528 |
| Transparence pré-clic des cibles ("Will focus on: X, Y, Z") | ✅ V25.2 | VariantCarousel.tsx:699-716, en.ts:1339 |
| Compteur limite "(n/2)" + "Refinement limit reached (2)" | ✅ | VariantCarousel.tsx:709 ; en.ts:1337, 1342 |
| "Ciblages IA" post-refine dans quantum panel | ✅ | DetailsTab.tsx:513-527 |
| Deltas honnêtes (badge bleu +0.4/=/−0.2, par catégorie, par sous-critère) | ✅ | VariantCarousel.tsx:406-419, 566-572, 622-632 |
| Coût crédit affiché AVANT le clic | ❌ | aucun hit — gap |
| Promesse "forces préservées" explicite | ❌ (implicite via AI Directive) | DetailsTab.tsx:360 |
| Copy plafond atteint ("Near-optimal score") | partiel | en.ts:1335-1336 zone |

### Verdict

UX ~70% transparente. **3 ajouts de copy suffisent** (3 clés × 6 langues = 18 strings, zéro backend) : coût pré-clic, promesse de préservation, clarté plafond. ⚠️ Le copy "coût" dépend de la décision produit Axe 4 gap 2 (refine gratuit ou payant ?) — ne pas écrire "5 credits" si le backend n'en débite aucun.

---

<a name="axe-6"></a>
## 8. AXE 6 — Nano Banana 2 / Tiers / Crédits (Gate NB0) — **5/10 🟠**

### Inventaire factuel (réponses aux 15 questions mission)

| # | Question | Réponse | Fichier:ligne |
|---|----------|---------|---------------|
| 1 | NB2 supporté backend ? | Le chemin premium **existe et fonctionne** : `banana-pro` → `nano-banana-pro` → `gemini-3-pro-image-preview` | aiClient.ts:2576-2577, 2613-2615 |
| 2 | bananaModel passé FE→BE ? | ✅ | enhance-image:276 (défaut 'banana') |
| 3 | Sélection modèle | `BananaModelSelector.tsx` — toggle Nano vs "FLUX 2 MAX" | BananaModelSelector.tsx:28-78 |
| 4-5 | Crédits calcul/déduction | `costPerVariantUnit = banana-pro ? 20 : 5` × requestedVariants ; `deduct_credits_atomic` AVANT génération | enhance-image:335, 338, 580-584 |
| 6-7 | Tiers | enum `subscription_status` : freemium, trialing, essential, pro, elite, basic, standard, ultra | useCredits.tsx:10-14 ; enhance-image:454-458, 478, 505-511 |
| 8 | Enforcer Pro minimum | UI : `hasFluxAccess = ['pro','elite','standard']` (BananaModelSelector.tsx:28). **Backend : RIEN** sauf trialing→downgrade silencieux (enhance-image:493-497) | **GAP SÉCURITÉ** |
| 9 | Charger 10 au lieu de 5 | constante ligne 335 — MAIS le code actuel facture **20**, pas 10 → **divergence mission/code à trancher** | enhance-image:335, 3545 ; Upload.tsx:918, 1091 |
| 10 | Crédits insuffisants | `deduct_credits_atomic` échoue → 402 (SQL `FOR UPDATE`) | migration 20250104:24-43 |
| 11 | Pas Pro | UI → redirige `/plans` ; backend → **accepté et facturé 20** (exploit d'accès tier) | BananaModelSelector.tsx:30-36 |
| 12 | Défaut 5 crédits | ✅ `'banana'` par défaut, intact | enhance-image:276, 335 |
| 13 | Exposer sans confusion | UI dit "FLUX 2 MAX" ; mission dit "Nano Banana 2" ; backend mappe vers `gemini-3-pro-image-preview` — **naming à trancher** | BananaModelSelector.tsx:77 ; en.ts:1270-1274 |
| 14 | Fichiers à modifier | enhance-image (~5 lignes gate tier + 3 constantes coût), BananaModelSelector, 6× translations, tests | — |
| 15 | Tests requis | gate tier (freemium rejeté), coût 10×4 variants, trialing lock inchangé, refund autopilot aligné | universalMatrix_test.ts pattern |

### Divergences critiques à trancher (Phase 2.5 future)

| Paramètre | Mission | Code actuel | Conséquence |
|---|---|---|---|
| Coût premium | **10 crédits** | **20/variant** (enhance-image:335, 3545 + miroirs frontend Upload.tsx:918,1091) | Baisser à 10 = baisse de prix produit. Reco : trancher explicitement |
| Nom | "Nano Banana 2" | UI "FLUX 2 MAX", interne `banana-pro`, modèle `gemini-3-pro-image-preview` | NB2 = renommage de l'existant OU nouveau 3e modèle ? Reco : NB2 = rebranding du chemin `banana-pro` existant (zéro déconstruction) |
| Multi-char | non spécifié | `getEnhancementCreditCost(charCount)` = N×20, **non model-aware** (scoringConstants.ts:47-48, 64) | décision produit requise |
| Fallback NB2 | non spécifié | FAL = `fal-ai/nano-banana/edit` uniquement — **pas de fallback premium** | si Gemini pro échoue, la requête échoue |

---

<a name="axe-7"></a>
## 9. AXE 7 — Cross-check Économie & Sécurité crédits — **4/10 🔴**

| Faille | Preuve | Impact | Sévérité |
|--------|--------|--------|----------|
| **E1. Refine gratuit illimité par API directe** | enhance-image:574 (`!isRefinement` saute la déduction) + aucune limite backend | génération Gemini illimitée à coût GUG nul pour l'attaquant | 🔴 P0 |
| **E2. Accès premium sans tier Pro** | seul `trialing` est downgradé (enhance-image:493-497) ; freemium+crédits peut envoyer `banana-pro` | bypass du gate d'abonnement (paie 20 crédits mais accès non autorisé) | 🟠 P0/P1 |
| E3. Multi-char non model-aware | scoringConstants.ts:47-48 | incohérence tarifaire future NB2 | 🟡 P2 |
| E4. Coût modèle non affiché en UI | aucun hit "credits" dans BananaModelSelector | choix non éclairé | 🟡 P1 |

**Impact utilisateur/business** : E1 est le risque économique n°1 du système aujourd'hui — antérieur à cette mission, révélé par l'audit R0.

---

<a name="scorecard"></a>
## 10. SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| 1. Équivalence prompt providers | 4/10 | 🔴 | falAdapter sans fusion AVOID = fallback non équivalent (fix 3b prêt à spécifier) |
| 2. Fiabilité analyze-image | 5/10 | 🟠 | retries internes OK, zéro retry handler + zéro classification (fix 3c) |
| 3. Parité payload showcase | 5/10 | 🟠 | self-heal sauve la validité, pas la parité ni la quantum synergy (fix 5b) |
| 4. Logique Refine | 8/10 | 🟡 | 6/8 mécaniques idéales déjà là (STABILITY LOCK, top-3, identity pass) ; 2 gaps backend |
| 5. UX Refine | 7/10 | 🟡 | 3 clés de copy manquantes (×6 langues) |
| 6. Nano Banana 2 | 5/10 | 🟠 | chemin premium opérationnel ; gate tier backend absent ; 2 divergences à trancher |
| 7. Économie/Sécurité crédits | 4/10 | 🔴 | refine gratuit illimité (E1) = faille économique majeure |
| **Moyenne pondérée** (×2 sur axes 1, 7 — risques actifs) | **5.3/10** | 🟠 | système riche et largement sain, 4 correctifs chirurgicaux à fort levier |

Perspective vs audits précédents : AUDIT_REFINEMENT (2026-04-16) avait porté le refine de 3.2→8.6 — confirmé ici (8/10), les gaps restants sont périphériques (enforcement, facturation), pas algorithmiques.

---

<a name="plan-30-to-3"></a>
## 11. PLAN 30 TO 3

*30 stratégies simulées (pure-retry-only, full-scoringAdapters-now, NB2-first, refine-first, batch-direct-sans-fix, second-vendor-vision, etc.) — les 3 meilleures :*

### Plan A — CHIRURGICAL (✅ RECOMMANDÉ) : "Equivalence + Resilience + Parity"
Périmètre = exactement le scope approuvé mission (3b + 3c + 5b) :
1. **3b** : répliquer la fusion AVOID (copie conforme aiClient.ts:2625-2642) dans falAdapter + replicateAdapter (stub).
2. **3c** : retry handler-level (3×, backoff 2s, fail-fast quota) autour de analyze-image:1595 + codes `ANALYSIS_PROVIDER_*` dans le catch (additif, `message` conservé).
3. **5b** : run_showcase.py → appel analyze-image complet, cache `analysis_cache.json`, payload paritaire (analysisData+quantum_scores, precomputedStrategies, contextualWeights, originalScore, advice, explanation, lastScores) + preuve de parité imprimée avant génération.
4. Puis one-image test → batch 102 → top 10/40.

| Impact | Risque | Maintenabilité |
|--------|--------|----------------|
| 9/10 | 2/10 | 9/10 |

Fichiers : falAdapter.ts, replicateAdapter.ts, analyze-image/index.ts (catch + boucle locale), run_showcase.py. **Aucun fichier intouchable concerné.**

### Plan B — STRUCTUREL : Plan A + sécurité économique (E1/E2) + couche scoringAdapters
Ajoute : garde backend refine-limit + décision facturation refine, gate tier banana-pro serveur, et l'architecture `scoringAdapters/` (tier Gemini frère).
| Impact 10/10 | Risque 5/10 | Maintenabilité 8/10 |
Risque : élargit la surface pendant la mission showcase ; E1/E2 et scoringAdapters méritent leur propre gate d'approbation (décisions produit : refine payant ? prix NB2 ?).

### Plan C — AUTOMATISÉ : Plan A + tests garde-fous Deno
Ajoute 3 tests : équivalence AVOID (sortie adapter == sortie aiClient pour mêmes entrées), classification d'erreur analyze, validation payload parité script.
| Impact 7/10 | Risque 2/10 | Maintenabilité 10/10 |
Bon candidat de consolidation post-batch.

**Recommandation : Plan A maintenant (déblocage showcase), puis P0 sécurité de Plan B en gate séparé après tes arbitrages produit, puis tests Plan C en clôture.**

---

<a name="pareto"></a>
## 12. MATRICE PARETO

### P0 (urgent, <2h chacun)
| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P0.1 | Gate 3b — fusion AVOID dans falAdapter (+stub Replicate) | 30 min | Équivalence fallback totale | falAdapter.ts, replicateAdapter.ts |
| P0.2 | Gate 3c — retry + codes erreur analyze-image | 45 min | Débloquer utilisateurs + diagnostic | analyze-image/index.ts |
| P0.3 | Gate 5b — payload parité + analysis_cache.json + preuve parité | 1h30 | Batch représentatif du vrai pipeline | run_showcase.py |
| P0.4 | 🔒 (approbation requise — hors scope 3b/3c/5b) garde backend refine : limite itérations + décision facturation | 30 min | Ferme la faille E1 | enhance-image/index.ts |

### P1 (sprint suivant, <4h)
| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P1.1 | One-image test → batch 102 → top 10/40 (gates 6-8) | 2-4h machine | Showcase restauré | run_showcase.py (exécution) |
| P1.2 | Gate tier serveur banana-pro (E2) + coût NB2 tranché (10 vs 20) | 1h | Sécurité monétisation | enhance-image:~500, 335 + miroirs |
| P1.3 | 3 clés copy refine ×6 langues (coût pré-clic, préservation, plafond) | 1h | UX refine self-explanatory | translations/*.ts, VariantCarousel.tsx |
| P1.4 | Labels coût modèles dans BananaModelSelector | 30 min | Choix éclairé | BananaModelSelector.tsx |

### P2 (vague future)
| # | Item | Effort | Impact |
|---|------|--------|--------|
| P2.1 | scoringAdapters/ (retry déjà en P0.2 ; tier Gemini frère ; Gemini-via-Replicate à vérifier) | 4-6h | Résilience analyse niveau 2 |
| P2.2 | Replicate Gate 4 (upload Storage + polling) | 3h | 3e provider génération |
| P2.3 | Multi-char model-aware cost (décision produit) | 1h | Cohérence tarifaire |
| P2.4 | Tests garde-fous Deno (Plan C) | 2h | Anti-régression |

---

<a name="casse"></a>
## 13. CE QUI POURRAIT CASSER + SOLUTIONS

| Risque de casse | Mécanisme | Solution préventive |
|---|---|---|
| **Double suffixe AVOID** si la fusion était ajoutée au dispatcher | Gemini fusionne déjà en interne → dispatcher-level = duplication pour Gemini | Fusionner UNIQUEMENT dans les adapters non-Gemini (falAdapter/replicateAdapter), jamais dans generationProvider ni geminiAdapter |
| **Dérive de la logique AVOID** entre aiClient et adapters | deux copies qui évoluent séparément | copie conforme ligne-à-ligne + commentaire de provenance `// MIRROR of aiClient.ts:2625-2642 — keep in sync` + test d'équivalence (P2.4) |
| **Retry 3c sur erreur quota** → explosion de coût | retry aveugle | fail-fast si le message matche RESOURCE_EXHAUSTED/quota/spending cap (réutiliser les patterns aiClient:176-183) |
| **Rupture contrat erreur frontend** | frontend lit `message` | conserver `{ok,code,message}` — `code` passe de `INTERNAL_ERROR` à `ANALYSIS_PROVIDER_*` (le frontend n'inspecte pas `code` aujourd'hui : vérifié useImageAnalysis.ts) |
| **5b : payload paritaire change le comportement des prompts** vs les 50 entrées valides historiques | quantum directives désormais actives | marquer `payload_parity: true` dans chaque nouvelle entrée results.json ; ne pas mélanger les générations dans une même comparaison de deltas |
| **analysisData mal formé dans le script** → erreurs backend | shape différent du frontend | reprendre exactement la structure `{...analyse, quantum_scores}` observée à useEnhancementGeneration.ts:301 ; one-image test obligatoire avant batch |
| **Quarantaine v18.11 / fichiers sacrés** | — | AUCUN fichier de la liste intouchable (MASTER_MISSION §4) n'est concerné par le Plan A — vérifié |
| **P0.4 (si approuvé) casse le refine légitime** | garde trop stricte | limite par historyId+variant (max 2, miroir frontend), jamais de blocage du 1er refine ; flag produit pour la facturation |

---

## 14. PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-06-11 |
| **Auditeur** | Claude — Lead Architect (7 agents parallèles + vérifications directes) |
| **Mode** | READ-ONLY — aucun fichier de code modifié pendant cet audit |
| **Prochaine étape recommandée** | Validation utilisateur du Plan A + arbitrages : (a) P0.4 inclus ou non, (b) refine payant ou gratuit, (c) prix NB2 10 vs 20, (d) naming NB2 — puis PRE-COMPLIANCE |

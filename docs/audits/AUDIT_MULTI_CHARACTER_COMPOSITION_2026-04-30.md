# AUDIT FORMEL — Composition Multi-Personnages (v35.5–v35.7)
**Date :** 2026-04-30  
**Auditeur :** Claude Sonnet 4.6 (Lead Architect)  
**Scope :** Pipeline de génération groupe 2-3 personnages — de la sélection UI jusqu'au pixel Gemini  
**Méthodologie :** 3 agents parallèles (code-explorer × 2 + web research), TOKEN SHIELD, Grep+Range  
**Mode :** READ-ONLY → DIAGNOSTIC → PLAN 30 TO 3  

---

## Table des matières

1. [AXE 1 — Capacités réelles de l'API Gemini pour la composition multi-personnes](#axe-1)
2. [AXE 2 — Pipeline enhance-image multi-char : flux complet et points de défaillance](#axe-2)
3. [AXE 3 — Données character disponibles vs exploitées](#axe-3)
4. [AXE 4 — Alternatives API documentées](#axe-4)
5. [AXE 5 — Architecture alternatives dans le codebase existant](#axe-5)
6. [SYNTHÈSE GLOBALE — Scorecard](#synthèse)
7. [PLAN 30 TO 3](#plan-30-to-3)
8. [MATRICE PARETO P0/P1/P2](#pareto)

---

## AXE 1 — Capacités réelles de l'API Gemini pour la composition multi-personnes {#axe-1}

**Score : 3/10 🔴 CRITIQUE**

### Inventaire factuel

| Capacité | État documenté | Source |
|----------|---------------|--------|
| Multi-image input `parts[]` | Oui — limite pratique **3 images** pour Gemini 2.5 Flash | ai.google.dev/gemini-api |
| Character consistency (1 personne) | Oui — documenté, résultats bons | developers.googleblog.com |
| Multi-person composition simultanée | **Problématique** — identity drift documenté, Google reconnaît le bug | discuss.ai.google.dev/120276 |
| IP-Adapter / InstantID équivalent | **Non** — fusion sémantique uniquement (pas de conditioning dédié) | ai.google.dev |
| Ajouter une personne absente via ref photo | **Non documenté** — zone expérimentale non validée | Absence dans docs officielles |
| Outpainting API (pour placer perso 2) | Vertex AI uniquement + Android/Flutter | cloud.google.com |

### Analyse critique

**Ce qui était assumé :** On a envoyé 2 images à Gemini en supposant qu'il traiterait `inline_data[1]` comme source à éditer et `inline_data[2]` comme référence d'identité pure pour le sujet 2.

**Ce qui se passe réellement :** Gemini traite les images en mode **fusion sémantique** — il n'y a pas de séparation "source à éditer" vs "référence de style". Le modèle mélange les deux sources. Un thread officiel Google Developers (avril 2025) documente : *"competing identity anchors make signals interfere rather than preserve independently"*.

**Verdict :** MAUVAISE DÉCISION architecturale d'utiliser Gemini img2img pour ajouter une personne absente. Ce n'est pas ce pourquoi le modèle a été conçu.

### Impact utilisateur concret
L'utilisateur voit : parfois 2 personnes (aléatoire), perso 1 moins bien reproduit qu'en single mode. La réalité : Gemini mélange les 2 images au lieu de traiter l'une comme source et l'autre comme référence.

---

## AXE 2 — Pipeline enhance-image multi-char : flux complet et points de défaillance {#axe-2}

**Score : 5/10 🟠 INSUFFISANT**

### Flux complet (6 étapes vérifiées)

| Étape | Ligne | Code | Statut |
|-------|-------|------|--------|
| Parsing characterIds[] | 532-539 | `allCharacterIds.slice(0, 3)`, `secondaryCharacterIds = slice(1)` | ✅ Correct |
| Chargement secondaires | 630-658 | `Promise.allSettled()`, filtre `lock_enabled && gdpr_consent` | ✅ Correct |
| Pre-fetch photo secondaire | 689-706 | Fetch HTTP + Content-Type + data URI prefix | ✅ Fixé en v35.7 |
| `isMultiCharacterCompositionMode` | 686-687 | `secondaryProfiles.length > 0 && renderMode === 'creative'` | ✅ Correct |
| Strength floor 0.72 | 2461-2464 | Après tous les caps | ✅ Correct |
| Prompt GROUP COMPOSITION | 1729-1755 | Labeling explicit Image 1/Image 2 | 🟡 Amélioré mais limité par Gemini |
| Identity Pass skip | 2826-2827 | `!isMultiCharacterCompositionMode` | ✅ Correct |
| Auto-Rescue skip | 3179-3200 | if/else guard | ✅ Correct |
| callGeminiImageGeneration | 2579-2584 | `secondaryImageBase64` passé si multi-char | ⚠️ Gemini fusion pb |

### Points de défaillance identifiés

**Défaillance P0 — Gemini ne supporte pas ce cas d'usage :**  
`aiClient.ts:2641-2670` — On passe 2 `inline_data` à Gemini mais le modèle fusionne les 2 sources au lieu de traiter la 2ème comme une référence d'identité dédiée. Résultat : identity drift sur le perso 1, présence inconsistante du perso 2.

**Défaillance P1 — Données secondaire trop pauvres :**  
`enhance-image/index.ts:541` — Commentaire explicit : *"simplified: skin/gender/age/refUrl only, no markers"*. L'interface secondaire n'inclut pas `markers_jsonb` (25+ dimensions biométriques), `style_matrix`, ou `reference_photos[]` (tableau multi-photos). Le perso 2 est décrit avec 3 champs catégoriels uniquement.

**Défaillance P2 — 1 seule photo référence pour le perso 2 :**  
`enhance-image/index.ts:691` — `secondaryCharacterProfiles[0].reference_photo_url` — On ne prend que le 1er secondaire et sa 1 seule `reference_photo_url`. La colonne `reference_photos` (max 5 photos) du character n'est pas exploitée.

**Défaillance P3 — Strength 0.72 vs nature img2img :**  
Strength 0.72 donne de la liberté générative mais un modèle d'édition reste ancré sur le pixel de la source. Pour "ajouter" une personne absente, même 0.90 serait insuffisant avec Gemini img2img — ce n'est pas un problème de strength, c'est un problème de paradigme.

---

## AXE 3 — Données character disponibles vs exploitées {#axe-3}

**Score : 4/10 🔴 CRITIQUE**

### Tableau exhaustif

| Donnée | Existe en DB | Chargée primaire | Chargée secondaire | Utilisée en génération |
|--------|-------------|-----------------|-------------------|----------------------|
| `detected_skin_tone` | ✅ | ✅ | ✅ | ✅ prompt |
| `detected_gender` | ✅ | ✅ | ✅ | ✅ prompt |
| `detected_age_group` | ✅ | ✅ | ✅ | ✅ prompt |
| `reference_photo_url` (1 photo) | ✅ | ✅ | ✅ | ✅ inline_data |
| `markers_jsonb` (25+ dims) | ✅ | ✅ (complet) | ❌ non extrait | ⚠️ Primaire seulement |
| `style_matrix` | ✅ | ✅ | ❌ non extrait | ⚠️ Primaire creative only |
| `reference_photos[]` (max 5) | ✅ | ✅ | ❌ non extrait | ❌ jamais utilisé |
| `confidence_score` | ✅ | ✅ | ❌ non vérifié | ❌ secondaire non gated |
| `training_readiness_score` | ✅ | ✅ | ❌ | ❌ |
| `angle_coverage` | ✅ | ✅ | ❌ | ❌ |
| `face_descriptions` | ❌ TRANSIENT* | N/A | N/A | ✅ Identity Pass (primaire) |

*`face_descriptions` : produit par Gemini à l'analyse de la photo source — non persisté en DB. `goldenMasterPrompt.ts:410`

### Découverte critique : `reference_photos[]` existe et n'est jamais utilisé

La colonne `reference_photos` (`20260428_persona_sovereignty.sql`) stocke jusqu'à **5 photos par character** avec `quality_score`, `diversity_tag`, et `storage_path`. Cette donnée n'est exploitée **à aucun endroit** dans le pipeline de génération. Ni pour le primaire, ni pour les secondaires.

**Contrainte DB documentée :** `characters_reference_photos_max_5` : `jsonb_array_length(reference_photos) <= 5`

---

## AXE 4 — Alternatives API documentées {#axe-4}

**Score : 8/10 ✅ EXCELLENT (opportunité)**

### Benchmark APIs pour composition multi-personnes

| API | Multi-ref images | Identity preservation | Prix/image | Cas documenté multi-person |
|-----|-----------------|----------------------|-----------|--------------------------|
| Gemini 2.5 Flash Image | 3 (pratique) | Problématique multi-person | ~$0.039 | ❌ Drift documenté |
| **FAL.ai FLUX.1 Kontext [max] multi** | **10** | **Conçu pour ça** | $0.08 | ✅ Documenté |
| FAL.ai FLUX.2 [pro]/edit | 9 | Bon | $0.03-0.08 | ✅ Multi-ref documenté |
| Together AI FLUX.2 multi | 8-10 | Bon | Variable | ✅ Documenté |
| Stability AI | Limité | Inconnu | Variable | Non documenté |

**FAL.ai FLUX.1 Kontext [max] multi** est l'option la plus pertinente :
- Jusqu'à 10 images de référence
- Conçu pour : *"character consistency across multiple reference images"*
- Prompt naturel : "the person from image 2 standing beside the person from image 1"
- API REST standard, pas de SDK propriétaire
- Source : fal.ai/models/fal-ai/flux-pro/kontext/max/multi

**Coût estimé :** $0.08/image × 4 variants × N requests — plus cher que Gemini (~$0.039) mais avec résultats documentés pour ce use-case précis.

---

## AXE 5 — Architecture alternatives dans le codebase {#axe-5}

**Score : 6/10 🟡 BON**

### Patterns existants exploitables

**Identity Pass (2-passes)** — `enhance-image/index.ts:2812-3070`  
Pattern de génération séquentielle existant : Passe 1 génère, Passe 2 corrige l'identité avec strength faible (~0.22). Ce pattern pourrait être adapté pour la composition :
- Passe 1 : générer la scène avec le perso 1 seul (qualité optimale)
- Passe 2 : prendre ce résultat + photo ref perso 2 → demander à Gemini de composer le perso 2 dans la scène

**Avantage :** Passe 1 optimisée pour le perso 1 (aucun signal concurrent). Passe 2 = composition pure.  
**Limite :** Double coût API, latence × 2, Gemini reste sous-optimal pour "ajouter" une personne.

**Master Canvas** — `enhance-image/index.ts:1113-1184`  
Pré-processing ratio + génération pixels manquants. Non adapté pour composition multi-person (conçu pour extension de fond/contexte, pas d'humains).

---

## SYNTHÈSE GLOBALE — Scorecard {#synthèse}

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| Capacités Gemini pour multi-char | 3/10 | 🔴 | Fusion sémantique ≠ identity conditioning — wrong tool |
| Pipeline enhance-image v35.7 | 5/10 | 🟠 | Correct architecturalement mais limité par le modèle |
| Données character exploitées | 4/10 | 🔴 | reference_photos[] jamais utilisé, markers_jsonb non chargé pour secondaires |
| Alternatives API disponibles | 8/10 | ✅ | FAL.ai FLUX.1 Kontext multi = solution documentée |
| Architecture interne réutilisable | 6/10 | 🟡 | Pattern 2-passes Identity Pass adaptable |

**Score moyen pondéré : 5.2/10 🟠 INSUFFISANT**

**Diagnostic racine :** Le pipeline v35.5-v35.7 est bien architecturé (routing, guards, strength, prompt labeling) mais s'appuie sur un modèle (Gemini 2.5 Flash img2img) fondamentalement inadapté à l'ajout d'une personne absente. Aucune quantité d'ingénierie de prompt ne compensera cette limitation architecturale.

---

## PLAN 30 TO 3 {#plan-30-to-3}

*30 plans simulés mentalement. Les 3 meilleurs présentés.*

```
+──────────────────────────────────────────────────────────────────+
│ PLAN A (RECOMMANDÉ) : FAL.ai FLUX.1 Kontext multi               │
│   Impact: 9/10 | Faisabilité: 7/10 | Effort/Valeur: 8/10        │
│                                                                   │
│ Pourquoi : FLUX.1 Kontext [max] multi est CONÇU pour ce cas      │
│ exact — composition multi-personnes avec N références visuelles. │
│ Jusqu'à 10 images input, character consistency documentée.        │
│                                                                   │
│ Comment : Pour les requêtes multi-char en creative mode,         │
│ router vers callFalKontextMulti() au lieu de callGeminiImage.     │
│ Passer : photo source (perso 1) + reference_photo secondaire.     │
│ Prompt : "Add the person from image 2 naturally beside the        │
│ person already in image 1."                                       │
│                                                                   │
│ Fichiers : aiClient.ts (new callFalKontextMulti), enhance-image   │
│ (routing isMultiCharacterCompositionMode → FAL.ai)                │
│                                                                   │
│ Risques : nouveau provider (auth + FALAPIKEY secret), coût       │
│ $0.08/img > Gemini ~$0.039, latence FAL.ai à valider.           │
+──────────────────────────────────────────────────────────────────+
│ PLAN B : Two-pass Gemini + markers_jsonb pour secondaires        │
│   Impact: 6/10 | Faisabilité: 9/10 | Effort/Valeur: 6/10        │
│                                                                   │
│ Pourquoi : Sans nouveau provider, on peut améliorer via un       │
│ pattern 2-passes (Identity Pass adapté) + chargement complet     │
│ des données du character secondaire (markers_jsonb, multi-photos).│
│                                                                   │
│ Comment :                                                         │
│ 1. Charger markers_jsonb + reference_photos[] pour secondaires    │
│ 2. Passe 1 : générer scène avec perso 1 seul (qualité max)       │
│ 3. Passe 2 : résultat passe 1 + ref perso 2 → composition        │
│    Prompt passe 2 : focus UNIQUEMENT sur l'ajout du perso 2      │
│                                                                   │
│ Fichiers : enhance-image/index.ts (chargement secondaire +       │
│ logique 2-passes), characterLockEngine.ts (interface étendue)     │
│                                                                   │
│ Risques : double coût API + latence, Gemini reste limité pour    │
│ l'ajout d'absents même en 2 passes. Amélioration modérée.        │
+──────────────────────────────────────────────────────────────────+
│ PLAN C : Amélioration textuelle (markers_jsonb secondaire only)  │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 5/10       │
│                                                                   │
│ Pourquoi : Zero nouveau provider, zero coût supplémentaire.      │
│ Charger les 25+ dimensions biométriques du character secondaire   │
│ pour enrichir le prompt texte. Meilleure description = Gemini     │
│ génère un perso 2 légèrement plus fidèle.                        │
│                                                                   │
│ Fichiers : enhance-image/index.ts (secondaryCharacterProfiles     │
│ interface + SELECT étendu + prompt enrichi)                       │
│                                                                   │
│ Risques : amélioration marginale — le problème est le modèle,   │
│ pas la description textuelle. À faire dans tous les cas          │
│ indépendamment du plan principal choisi.                          │
+──────────────────────────────────────────────────────────────────+
```

---

## MATRICE PARETO P0/P1/P2 {#pareto}

### P0 — Urgent (<2h) : Gains immédiats sans nouveau provider

| # | Item | Effort | Impact | Fichier:ligne |
|---|------|--------|--------|---------------|
| P0.1 | Charger `markers_jsonb` pour characters secondaires | 1h | +1 point qualité prompt | enhance-image:541, characterLockEngine.ts interface |
| P0.2 | Injecter biométrie complète secondaire dans le prompt (face_shape, IPD, etc.) | 30min | +0.5 point | enhance-image:1729-1755 |
| P0.3 | UX : badge Beta + tooltip explicatif (résultats expérimentaux) | 30min | Gestion attente user | CharacterSelector.tsx |

### P1 — Sprint suivant (<1 jour) : Pattern 2-passes Gemini

| # | Item | Effort | Impact | Fichier:ligne |
|---|------|--------|--------|---------------|
| P1.1 | Logique 2-passes : passe 1 = perso 1 seul, passe 2 = composition perso 2 | 4h | +2 points cohérence | enhance-image:2580-2600 (routing) |
| P1.2 | Charger `reference_photos[]` secondaire et passer 2ème meilleure photo | 2h | +1 point fidélité perso 2 | characterLockEngine.ts + enhance-image fetch |
| P1.3 | Désactiver CHARACTER LOCK en passe 2 (évite conflits de préservation) | 1h | +1 point composition | enhance-image:1660-1680 guard |

### P2 — Vague future (<1 semaine) : EUREKA — FAL.ai FLUX.1 Kontext multi

| # | Item | Effort | Impact | Notes |
|---|------|--------|--------|-------|
| P2.1 | Intégrer FAL.ai FLUX.1 Kontext [max] multi | 1 jour | +4 points fidélité multi-char | aiClient.ts (callFalKontextMulti) + secret FAL_API_KEY |
| P2.2 | Router isMultiCharacterCompositionMode → FAL.ai | 2h | Résultats world-class | enhance-image:2579-2584 |
| P2.3 | Passer reference_photos[] (top 3 par qualité) pour chaque character | 2h | Anchrage identité × 3 | DB fetch + aiClient multi-parts |
| P2.4 | Fallback FAL.ai → Gemini si FAL.ai fail | 1h | Résilience | enhance-image routing |

---

## VERDICT FINAL

Le pipeline v35.5-v35.7 est **correctement câblé** mais s'appuie sur le **mauvais outil** pour ce cas d'usage. Gemini 2.5 Flash img2img avec 2 images = fusion sémantique, pas composition identity-preserving.

**Recommandation :** Exécuter P0 immédiatement (30min, gains marginaux mais immédiats), puis arbitrer entre Plan A (FAL.ai, résultats documentés world-class) et Plan B (2-passes Gemini, amélioration modérée sans nouveau provider).

---

*Rapport produit le 2026-04-30 | Auditeur : Claude Sonnet 4.6 | Mode : READ-ONLY DIAGNOSTIC*  
*Prochaine étape : Arbitrage Plan A vs Plan B par l'utilisateur → GO exécution*

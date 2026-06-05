# AUDIT FORMEL — Mode "Generation Test" dans le bot Telegram

**Date :** 2026-06-05
**Auteur :** Claude Opus 4.8 (Lead Architect & CTO)
**Scope :** `supabase/functions/telegram-handler/index.ts` (1046 lignes) · flux de génération app (`src/hooks/useEnhancementGeneration.ts`, `src/components/DualModeSelector.tsx`, `src/lib/categoryMappings.ts`, `src/lib/faithfulFocusRules.ts`) · contrat enhance-image · architecture du Model Selection Gate
**Méthodologie :** 2 agents d'exploration parallèles (Token-Shield : grep-before-read sur god modules) + 2 vérifications grep ciblées (file:line) · cross-check telegram-handler ↔ flux app ↔ contrat enhance-image
**Mode :** READ-ONLY — aucune modification de code effectuée

---

## Table des matières

1. [AXE 1 — Architecture du bot Telegram existant](#axe-1)
2. [AXE 2 — Fidélité au flux UX de l'app](#axe-2)
3. [AXE 3 — Abstraction modèle (Model Selection Gate)](#axe-3)
4. [AXE 4 — Gestion d'état conversationnel](#axe-4)
5. [Synthèse Globale — Scorecard](#synthese)
6. [Plan 30 TO 3](#plan)
7. [Matrice Pareto P0/P1/P2](#pareto)
8. [Ce qui pourrait casser + mitigations](#casser)

---

<a id="axe-1"></a>
## AXE 1 — Architecture du bot Telegram existant

### Score : 8/10 ✅ (base saine) — mais inadaptée au stateful en l'état

**Inventaire factuel :**

| Élément | État | Fichier:ligne | Verdict |
|---------|------|--------------|---------|
| Runtime | Webhook `Deno.serve` (pas long-polling) | `index.ts:894` | ✅ Compatible serverless, zéro serveur |
| Helper API Telegram | `telegramApi(method, body)` — timeout 10s | `index.ts:77-86` | ✅ Réutilisable tel quel |
| Inline keyboards | Builder existant (Fix A/B/C, theme) | `index.ts:129-140, 602-609` | ✅ Pattern à réutiliser |
| Dispatch principal | `callback_query` OU `action:'notify'` OU `/theme` | `index.ts:894-1036` | 🟡 À étendre pour `/start` + photos |
| Secret webhook | Validation `X-Telegram-Bot-Api-Secret-Token` | `index.ts:999-1008` | ✅ Sécurité présente |
| Client Supabase | `createClient` (SERVICE_ROLE) | présent | ✅ Réutilisable pour state |
| **Handler `/start`** | **ABSENT** | `index.ts:923` ne gère que `/theme` | 🔴 À créer |
| **Réception photo** | **ABSENTE** (0 `getFile`/`file_id`/`.photo`) | grep vide | 🔴 À créer |
| State conversationnel | **ABSENT** (seul `_throttleMap` in-memory) | `index.ts:29` | 🔴 À créer (DB) |

**Analyse critique : la base est-elle bonne ?**
- **Pourquoi c'est bien :** webhook stateless = aucun serveur additionnel à maintenir (exigence explicite du brief « Aucun serveur supplémentaire »). Le helper `telegramApi()` et le builder d'inline keyboards sont directement réutilisables. La sécurité webhook est déjà en place.
- **Pourquoi c'est insuffisant :** le bot est purement request-response sans mémoire. Un parcours en 6 étapes (image → mode → intensité → catégorie → focus → dérivés → appel) **exige une persistance d'état** entre chaque callback. De plus, `callback_data` Telegram est **plafonné à 64 octets** — impossible d'encoder tout le parcours dans le payload du bouton.
- **Impact utilisateur concret :** sans machine à états, l'utilisateur cliquerait sur "Intense" et le bot aurait oublié qu'il avait choisi "Creative" juste avant.

**Cross-check :** le bot écrit déjà dans `user_feedback`, `theme_config`, `system_overrides` (`index.ts:330, 618, 750`) → le pattern « lookup/insert/update via Supabase SERVICE_ROLE » est éprouvé et réutilisable pour une table d'état.

---

<a id="axe-2"></a>
## AXE 2 — Fidélité au flux UX de l'app

### Score : 9/10 ✅ (flux parfaitement cartographié)

**Le flux app réel (à mirrorer), avec valeurs d'enum exactes :**

| Étape | Champ | Valeurs exactes | Fichier:ligne |
|-------|-------|----------------|--------------|
| Mode | `renderMode` | `'faithful'` (Pro Retouch) · `'creative'` (Magic Transform) | `useEnhancementGeneration.ts:61`, `weightGenerator.ts:20` |
| Intensité | `enhancementMode` | `'subtle'` (20%) · `'balanced'` (50%) · `'intense'` (85%) | `DualModeSelector.tsx:19-23` |
| Catégorie | `category` | Selfie/Portrait · Couple/Group · Fashion/Outfit · Food/Beverage · Products · Pets/Animals · Nature/Landscape · Architecture | `categoryMappings.ts:10-199` |
| Focus | `subCategory` | Sous-catégories normalisées (Full Image, Face, Make-up, Hairstyle, Background…) | `categoryMappings.ts` (SUBCATEGORY_MAPPINGS) |
| Dérivés | `derivatives[]` | Social Media, Dating Apps, Portfolio, LinkedIn… (par catégorie) | `categoryMappings.ts:200-456` |

**Contrainte critique — Focus valide selon mode :** en `faithful`, seuls certains focus sont autorisés (`FAITHFUL_ALLOWED_FOCUS`, `faithfulFocusRules.ts:12-25`). Ex : selfie faithful → Full Image, Make-up, Hairstyle, Background uniquement. Validation : `isFocusValidForFaithful()` (`faithfulFocusRules.ts:52`).

**Analyse critique :**
- **Pourquoi c'est bien :** les enums sont fermés et sans ambiguïté. Le bot peut reproduire exactement les 6 combinaisons mode×intensité et les catégories réelles.
- **Pourquoi c'est insuffisant (piège) :** si le bot propose un focus invalide pour faithful (ex : "Outfit" en Pro Retouch selfie), le test ne reflète pas l'app. **Le bot DOIT répliquer `isFocusValidForFaithful()`** pour griser les focus invalides — sinon les générations de test ne sont pas représentatives.
- **Impact utilisateur :** un test "représentatif" qui propose des combinaisons impossibles dans l'app fausse la validation du modèle.

**Cross-check FE↔contrat :** le corps de requête enhance-image (`useEnhancementGeneration.ts:273-328`) contient ~30 champs. **Pour un test de modèle, la majorité est inutile** (scoreHistory, adaptiveGoals, quantum_scores…). Le bot de test n'a besoin que de : image, renderMode, enhancementMode, category, subCategory, derivatives. Le reste relève de la pipeline interne, pas du test modèle.

---

<a id="axe-3"></a>
## AXE 3 — Abstraction modèle (Model Selection Gate)

### Score : 10/10 ✅ (alignement stratégique parfait)

**Le brief demande `call_generation_api` générique + `GEN_API_URL` / `GEN_API_KEY`.** C'est exactement le harnais dont le Model Selection Gate a besoin (cf. `AUDIT_PRE_LAUNCH_2026-06-03.md` section "Model Selection Gate").

**Inventaire — ce que l'abstraction doit faire :**

| Besoin | Implémentation cible | Justification |
|--------|---------------------|--------------|
| Endpoint configurable | `Deno.env.get('GEN_API_URL')` | Pointer vers Replicate FLUX Kontext, HF Step1X, etc. sans toucher au code |
| Auth configurable | `Deno.env.get('GEN_API_KEY')` | Clé par provider, jamais en dur (cf. P0.16-1 sécurité — clés hors bundle) |
| Payload normalisé | Fonction `buildGenerationPayload(choices)` | mode/intensité/catégorie/focus/dérivés → JSON générique |
| Ajout de modèle | `MODEL_REGISTRY[modelKey] = { url, keyEnv, adapter }` | 1 entrée = 1 modèle, zéro changement de logique bot |
| Réponse normalisée | `{ imageUrl \| imageBase64, meta }` | Découple le bot du format propriétaire de chaque API |

**Analyse critique :**
- **Pourquoi c'est stratégiquement juste :** ce bot DEVIENT l'outil de validation du Sprint Modèle (Gemini vs FLUX Kontext vs Step1X). Au lieu de coder un benchmark séparé, on teste les modèles en conditions réelles via Telegram, avec les vraies combinaisons mode/intensité/catégorie.
- **Alignement protocole :** respecte la "DIRECTIVE ABSOLUE DE PROTECTION DE L'ARCHITECTURE" — le bot est un harnais de test ADDITIF, il ne touche ni aux prompts métier, ni à enhance-image, ni à l'identity system.

**Cross-check :** le pattern `MODEL_PROFILE` documenté dans `AUDIT_PRE_LAUNCH` (Base Prompt + Model Adapter) se mappe directement sur `MODEL_REGISTRY` ici. Cohérence architecturale totale.

---

<a id="axe-4"></a>
## AXE 4 — Gestion d'état conversationnel

### Score : 3/10 🔴 (inexistant — principal gap technique)

**Constat :** aucune persistance d'état (`index.ts:29` = seul un `Map` in-memory pour throttle, perdu au redémarrage). Le webhook est invoqué indépendamment à chaque clic.

**Solution requise — table d'état keyed par chat_id :**

```sql
CREATE TABLE telegram_test_session (
  chat_id     TEXT PRIMARY KEY,
  step        TEXT NOT NULL,        -- 'await_image'|'await_mode'|'await_intensity'|'await_category'|'await_focus'|'await_derivatives'|'await_model'|'generating'
  data        JSONB DEFAULT '{}',   -- { imageFileId, renderMode, enhancementMode, category, subCategory, derivatives[], modelKey }
  updated_at  TIMESTAMPTZ DEFAULT now(),
  expires_at  TIMESTAMPTZ DEFAULT now() + interval '2 hours'
);
```

**Logique :** chaque callback → `SELECT` état par chat_id → avancer `step` → `UPSERT` → envoyer le prompt suivant.

**Analyse critique :**
- **Pourquoi 3/10 :** c'est le seul vrai blocage technique. Sans cette table, la feature est impossible.
- **Pourquoi c'est gérable :** le pattern Supabase est déjà utilisé partout dans ce fichier. Effort faible (1 migration + 2 helpers get/set state).
- **Impact :** sans `expires_at` + cleanup, les sessions orphelines s'accumulent → ajouter purge (pg_cron ou DELETE au démarrage de session).

**Cross-check sécurité :** la table ne contient aucune donnée utilisateur sensible (juste un file_id Telegram + des enums). RLS non critique car accès SERVICE_ROLE uniquement (edge function). Cohérent avec P0.16-2.

---

<a id="synthese"></a>
## Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| 1. Architecture bot existant | 8/10 | ✅ | Base webhook saine, réutilisable — manque /start + photos |
| 2. Fidélité flux UX | 9/10 | ✅ | Enums exacts cartographiés — répliquer `isFocusValidForFaithful()` |
| 3. Abstraction modèle | 10/10 | ✅ | Alignement parfait avec Model Selection Gate |
| 4. État conversationnel | 3/10 | 🔴 | Inexistant — table DB requise (seul vrai blocage) |
| **Moyenne pondérée** | **7.5/10** | 🟡 | Feature viable, 1 brique manquante (state machine) |

**Mise en perspective :** ce bot n'est pas un gadget — c'est le **harnais de validation du Sprint Modèle** (Gemini vs FLUX Kontext vs Step1X) exigé comme gate bloquant pré-lancement. Sa valeur stratégique dépasse le simple "test via Telegram".

---

<a id="plan"></a>
## Plan 30 TO 3

### 🏆 Option A (RECOMMANDÉE) — Extension stateful du telegram-handler existant
- **Impact : 9/10 | Faisabilité : 8/10 | Effort-Valeur : 9/10**
- Étendre `telegram-handler/index.ts` : ajouter handler `/start` (bouton "Generation Test"), réception photo (`getFile` → base64), machine à états via table `telegram_test_session`, module `call_generation_api` + `MODEL_REGISTRY` configurable.
- **Fichiers :** `telegram-handler/index.ts` (extension), 1 migration SQL (table state), `telegram-handler/generationTest.ts` (nouveau module isolé — flow + API call), README inline.
- **Respecte :** Zero Déconstruction (additif), zéro serveur, abstraction modèle générique.
- **Risque :** state machine = surface de bug (timeouts, sessions orphelines) → mitigé par `expires_at` + tests Deno.

### Option B (Structurelle) — Module `generationTest.ts` séparé + dispatch délégué
- **Impact : 9/10 | Faisabilité : 7/10 | Effort-Valeur : 7/10**
- Identique à A mais avec extraction maximale : tout le flow test dans un fichier dédié, `index.ts` ne fait que router `/start` et les callbacks `gentest:*` vers le module. Plus propre, légèrement plus d'effort de câblage.
- **Quand préférer B :** si le flow test grossit (multi-modèles, scoring ArcFace intégré). Recommandé d'adopter la structure de B (module isolé) DANS l'option A.

### Option C (Python séparé) — ❌ REJETÉE
- **Impact : 7/10 | Faisabilité : 6/10 | Effort-Valeur : 3/10**
- `telegram_bot.py` standalone avec python-telegram-bot ConversationHandler (comme suggéré dans le brief).
- **Pourquoi rejetée :** viole Zero Déconstruction. Crée un **second bot parallèle** → conflit de webhook (un seul webhook par token Telegram), duplication de la logique `telegramApi`, nécessite un serveur Python hébergé en permanence (viole "aucun serveur supplémentaire"). Le bot Deno existant ne peut pas coexister avec un bot Python sur le même token.

**Verdict : Option A, en adoptant la structure modulaire de B (module `generationTest.ts` isolé).**

---

<a id="pareto"></a>
## Matrice Pareto P0/P1/P2

**P0 (bloquants de la feature, à faire en premier)**
- **P0.1** — Migration SQL `telegram_test_session` (table d'état) · Effort : 20min · Impact : débloque tout
- **P0.2** — Handler `/start` + bouton "Generation Test" + helpers getState/setState · Effort : 1h · Impact : entrée du parcours
- **P0.3** — Réception photo (`getFile` → download → base64 stocké en state) · Effort : 45min · Impact : étape 1 du flow
- **P0.4** — Module `call_generation_api` + `MODEL_REGISTRY` (env GEN_API_URL/GEN_API_KEY) · Effort : 1h · Impact : cœur du harnais

**P1 (qualité du test, sprint immédiat)**
- **P1.1** — Machine à états complète (mode → intensité → catégorie → focus → dérivés) avec inline keyboards · Effort : 2h
- **P1.2** — Réplication `isFocusValidForFaithful()` (griser focus invalides) · Effort : 30min · Impact : fidélité test
- **P1.3** — Logging structuré (params envoyés + réponse) + gestion erreurs API (timeout/4xx/5xx → message clair) · Effort : 45min
- **P1.4** — Écran résumé des choix avant envoi (étape 5 du brief) · Effort : 30min

**P2 (vague future)**
- **P2.1** — Banque de photos de test intégrée (alternative à l'upload) · Effort : 1h
- **P2.2** — Scoring ArcFace inline sur le résultat (intégration directe du Model Selection Gate) · Effort : 3h
- **P2.3** — Purge auto sessions expirées (pg_cron) · Effort : 20min
- **P2.4** — Tests Deno du module `generationTest.ts` · Effort : 1h

---

<a id="casser"></a>
## Ce qui pourrait casser + mitigations

| # | Risque concret | Fichier:ligne | Mitigation |
|---|---------------|--------------|-----------|
| R1 | 🔴 **Régression du bot existant** — étendre le dispatch (`index.ts:894-1036`) peut casser le flow feedback/theme actuel | `index.ts:1013-1031` | Ajouter les nouvelles branches AVANT le `else` final, sans toucher aux branches `notify`/`callback_query` existantes. Tester `/theme` + un faux `notify` après modif. |
| R2 | 🔴 **Conflit de webhook** — un seul webhook par token Telegram. Si un bot Python est lancé en parallèle, le webhook Deno cesse de recevoir | infra Telegram | NE PAS créer de bot Python (Option C rejetée). Tout dans le edge function existant. |
| R3 | 🟠 **callback_data > 64 octets** — encoder mode+intensité+catégorie dans le bouton dépasse la limite Telegram → boutons silencieusement cassés | nouveau code | Callback data minimal (`gentest:mode:creative`), tout le reste en DB state. |
| R4 | 🟠 **Sessions orphelines** — utilisateur abandonne en milieu de flow → lignes mortes en DB | nouvelle table | `expires_at` (2h) + `UPSERT` sur chat_id (1 session active max par chat) + purge P2.3. |
| R5 | 🟠 **Clé API en clair** — `GEN_API_KEY` loggée par erreur dans les logs de debug | module call_generation_api | Logger les params SAUF la clé (redaction). Cohérent P0.16-1. |
| R6 | 🟡 **Photo trop lourde** — Telegram envoie des photos jusqu'à 20MB → base64 dépasse les limites mémoire edge | handler photo | Utiliser la plus petite résolution du tableau `photo[]` Telegram (déjà compressée), ou cap à 4096px (cohérent enhance-image:389-408). |
| R7 | 🟡 **Focus invalide en test** — proposer "Outfit" en faithful selfie → test non représentatif | flow catégorie | Répliquer `isFocusValidForFaithful()` (P1.2). |
| R8 | 🟡 **Timeout webhook** — génération modèle > 10s alors que `telegramApi` timeout = 10s | `index.ts:84` | La génération NE passe PAS par `telegramApi` (c'est un appel sortant vers GEN_API_URL avec son propre timeout, ex 120s). Répondre 200 au webhook immédiatement, générer en async, puis `sendPhoto` quand prêt. |

---

---

## ADDENDUM (2026-06-05) — Scoring + Comparaison de sessions

Deux ajouts utilisateur, intégrés au plan. **Conséquence majeure : l'analyse/scoring N'EST PLUS optionnelle** (renverse la reco Q3 initiale "skip analyse"). Le bot devient un **banc de mesure**, pas juste un générateur.

### A. Scoring + delta sous chaque image (comme dans l'app)

**Contrat scoring (vérifié) :** `EvaluationScores` (`types/gemini.ts:96-107`) expose exactement :
| Affichage | Champ | Source |
|-----------|-------|--------|
| Score global | `final_score` | `gemini.ts:106` |
| Sous-score Identité | `identity.score` | `gemini.ts:98` |
| Sous-score Thème | `theme.score` | `gemini.ts:100` |
| Sous-score Esthétique | `aesthetics.score` | `gemini.ts:102` |
| Sous-score Technique | `technical.score` | `gemini.ts:104` |

**Logique :** scorer l'image INPUT (avant), scorer chaque OUTPUT (après), afficher sous chaque image :
```
🎯 Score global : 8.4 (+1.6)
   ├─ 🧬 Identité   : 9.1 (+0.3)
   ├─ 🎭 Thème      : 8.0 (+2.1)
   ├─ 🎨 Esthétique : 8.2 (+1.8)
   └─ 🔧 Technique  : 8.3 (+2.2)
```
Delta = `output − input` (vert si +, rouge si −). Bonus optionnel : diagnose via `compareEvaluationScores()` (`gemini.ts:319`).

**Réutilisation :** le scoring vient de `analyze-image` (quantum_scores, `analyze-image:2070`). Le bot appelle analyze-image sur input + chaque output → zéro réimplémentation du scoring (Zero Déconstruction).

### B. Bouton "Comparer 2 sessions" sur /start

Second bouton après "Generation Test". Compare la performance de 2 modèles sur des sessions stockées.

**Impact data model :** la table `telegram_test_session` doit persister les **résultats scorés** (pas juste l'état transitoire). Ajout colonnes :
```sql
ALTER TABLE telegram_test_session ADD COLUMN model_key TEXT;
ALTER TABLE telegram_test_session ADD COLUMN input_scores JSONB;   -- EvaluationScores avant
ALTER TABLE telegram_test_session ADD COLUMN output_scores JSONB;  -- EvaluationScores après (best variant)
ALTER TABLE telegram_test_session ADD COLUMN result_at TIMESTAMPTZ;
```
Affichage comparaison : tableau côte-à-côte des 2 sessions (modèle, score global + 4 deltas), verdict "Modèle X gagne sur Identité/Thème/...".

### Items ajoutés au plan

| Item | Priorité | Effort | Note |
|------|----------|--------|------|
| Scoring input + output via analyze-image | **P0.5** | 1h | Cœur du banc de mesure (ex-reco "skip" annulée) |
| Affichage delta 5 scores sous chaque image | **P1.5** | 45min | Format ci-dessus |
| Persistance sessions scorées (4 colonnes) | **P0.6** | 20min | Prérequis comparaison |
| Bouton + vue "Comparer 2 sessions" | **P1.6** | 1.5h | Comparaison A/B modèles |
| Diagnose `compareEvaluationScores()` bonus | P2.5 | 30min | Optionnel |

**Effort total révisé :** ~6.5-7.5h (vs 4-5h initial), ~3 fichiers + 1 migration enrichie. Score visé : 8.5/10.

**Cross-check Model Selection Gate :** ces ajouts transforment le bot en **outil officiel du Sprint de Validation Modèle** — scoring identité/réalisme par modèle, comparaison A/B directe. Alignement total avec le gate bloquant pré-lancement.

---

*Rapport généré : 2026-06-05 | Mode : READ-ONLY — aucune modification de code effectuée*
*Prochaine étape : validation explicite des tranchants Phase 2.5 → exécution P0.1 → P0.6*

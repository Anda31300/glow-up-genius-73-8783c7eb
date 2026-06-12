# AUDIT FORMEL — Hero Showcase Carousel + Admin-Managed Examples
**Version :** 1.0 — Phase 1 READ-ONLY
**Date :** 2026-06-09
**Auteur :** Claude (Lead Architect)
**Scope :** Hero section carousel, admin panel extension, Supabase data model, scoring integration
**Méthodologie :** 3 agents parallèles d'exploration (hero/admin/scoring), lecture directe fichiers clés, grep ciblés. Sources consultées : HeroSection.tsx, HeroComparison.tsx, constants.ts, ExamplesSection.tsx, Admin.tsx, assertAdmin.ts, analyze-image/index.ts, types/gemini.ts, migrations Supabase.

---

## TABLE DES MATIÈRES

1. [Axe 1 — Architecture Hero Actuelle](#axe-1)
2. [Axe 2 — Intégration Scoring (analyze-image)](#axe-2)
3. [Axe 3 — Infrastructure Admin](#axe-3)
4. [Axe 4 — Modèle de Données](#axe-4)
5. [Axe 5 — Composants Frontend Requis](#axe-5)
6. [Axe 6 — Analyse des Risques de Cascade](#axe-6)
7. [Synthèse Globale — Scorecard](#synthese)
8. [Plan 30 TO 3](#plan)
9. [Matrice Pareto P0/P1/P2](#pareto)
10. [Pied de Page](#footer)

---

## <a name="axe-1"></a>Axe 1 — Architecture Hero Actuelle
**Score : 4/10 🔴 CRITIQUE**

### 1a. Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| HeroSection.tsx | Wrapper léger 118 lignes, render HeroComparison | `src/components/HeroSection.tsx:1-118` | ✅ Stable, peu à toucher |
| HeroComparison.tsx | Composant central 333 lignes | `src/components/HeroComparison.tsx:1-333` | 🔴 À remplacer |
| Mode buttons Mobile | 4 boutons (Selfie, Couple, Pro Retouch, Magic Transform) | `HeroComparison.tsx:233-280` | 🔴 À supprimer du showcase |
| Mode buttons Desktop | Mêmes 4 boutons, layout différent | `HeroComparison.tsx:282-329` | 🔴 À supprimer du showcase |
| Auto-rotation | `setInterval` à **15 000 ms** | `HeroComparison.tsx:72-79` | 🟠 Doit passer à 7 000 ms |
| Score badges | Hardcodés depuis `LANDING_EXAMPLES.scoreBefore/After` | `HeroComparison.tsx:210-221` | 🟠 À connecter aux vraies données |
| LANDING_EXAMPLES | Scores hardcodés, 0 critères, pas de delta | `src/lib/constants.ts:1-46` | 🔴 Insuffisant |
| ExamplesSection.tsx | Import séparé, hardcodé, 2 exemples, array improvements | `src/components/ExamplesSection.tsx:1-142` | 🟡 NON touché par cette mission |
| Coral backing card | 1 seule carte (desktop) rotation 8deg | `HeroComparison.tsx:147-159` | 🟠 Target = 2 cartes backing |
| Controls bar (pill noir) | Overlap image bottom, `-mt-[50px]` | `HeroComparison.tsx:233-329` | 🔴 À supprimer → remplacer par criteria row |

### 1b. Analyse critique

**Ce qui était bien :** HeroComparison encapsule proprement la logique slider + auto-rotation. La structure `containerRef` + pointer events est correcte et stable.

**Ce qui est insuffisant :**
- Données hardcodées dans `constants.ts` : aucune connexion au scoring réel Gemini. Les scores (`5.5`, `9.2`) sont inventés, sans fondement dans les 16 critères quantiques.
- Aucune ligne de critères (4 deltas) — l'utilisateur ne voit pas POURQUOI la photo est meilleure.
- Black pill control bar masque le bas de l'image et force l'utilisateur à comprendre les modes, au lieu de lui montrer les résultats.
- Auto-rotation à 15s (mission : 7s).
- Données non gérables par admin.

**Impact utilisateur concret :** L'utilisateur landing voit une belle animation mais ne comprend pas la proposition de valeur scoring. La barre noire crée une confusion "mode sélecteur" au lieu d'un "résultat scoring".

### 1c. Déconnexions identifiées

| Déconnexion | Fichier:Ligne | Impact |
|-------------|---------------|--------|
| `LANDING_EXAMPLES` importé aussi dans ExamplesSection | `ExamplesSection.tsx:5` | Modifier constants.ts brise ExamplesSection si on change la shape |
| Scores hardcodés ≠ scores réels Gemini | `constants.ts:16-43` | Utilisateur voit une fausse promesse de précision |
| `HeroComparison` non remplaçable sans toucher `HeroSection` | `HeroSection.tsx:96` | Cascade obligatoire sur HeroSection |

### 1d. Cross-check modules adjacents

- `Index.tsx` → importe `HeroSection` → importe `HeroComparison` : pipeline propre, pas de dépendances cachées supplémentaires
- `ExamplesSection` est indépendant de `HeroComparison` (même data source, mais composant distinct)

---

## <a name="axe-2"></a>Axe 2 — Intégration Scoring (analyze-image)
**Score : 3/10 🔴 CRITIQUE**

### 2a. Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `analyze-image` edge function | Standalone, HTTP endpoint Deno | `supabase/functions/analyze-image/index.ts:1` | ✅ Existe |
| Auth requise | `supabase.auth.getUser(token)` obligatoire | `analyze-image/index.ts:1302` | 🔴 BLOQUANT pour showcase admin |
| Rate limiting | `checkRateLimit()` à chaque call | `analyze-image/index.ts:10` | 🔴 Bloquant pour batch scoring |
| Déduction crédits | `deduct_credit()` appelé dans le flow | Vérifié dans flow scoring | 🔴 NE PAS appeler pour showcase |
| `quantum_scores` retourné | 16 sous-scores atomiques (4×4) | `types/gemini.ts:1-80` | ✅ Format parfait pour criteria row |
| `EvaluationScores` interface | `identity.subScores`, `theme.subScores`, `aesthetics.subScores`, `technical.subScores` | `types/gemini.ts` | ✅ Utilisable directement |
| `callGeminiVisionForAnalysis()` | Fonction Gemini partagée (aiClient.ts) | `_shared/aiClient.ts` | ⚠️ Appel indirect uniquement |
| Scoring non persisté | Chaque call recompute, rien en DB | Confirmé par audit DB | 🔴 Showcase doit stocker les scores |

### 2b. Analyse critique — CONSTAT BLOQUANT

**analyze-image NE PEUT PAS être appelé directement pour le scoring showcase** pour 3 raisons :

1. **Auth requise** (ligne 1302) : nécessite un JWT utilisateur valide → aucun utilisateur ne doit déclencher du scoring showcase
2. **Déduction crédits** : chaque call consomme des crédits utilisateur → inadmissible pour du contenu admin statique
3. **Rate limiting** : batch de 3-5 exemples à scorer en admin = peut déclencher les limites

**Solution valide (sans modifier analyze-image) :** Créer une nouvelle edge function `admin-score-showcase` qui :
- Utilise `assertAdmin.ts` (existant, `_shared/assertAdmin.ts`) pour auth admin
- Appelle directement `callGeminiVisionForAnalysis()` via `aiClient.ts` (shared)
- Ne décode PAS de crédits
- Persiste les résultats dans `hero_showcase_examples`
- Respecte Zero Déconstruction : analyze-image.ts INCHANGÉ

**Verdict :** scoring peut être intégré SANS modifier les fonctions existantes. Une nouvelle edge function isolée suffit.

### 2c. Quantum scores disponibles

Les 16 critères retournés par Gemini via `EvaluationScores` :
```
identity.subScores:   osteological, skin_texture, skin_tone, feature_fidelity
theme.subScores:      lighting_match, background_logic, outfit_coherence, mood_alignment
aesthetics.subScores: color_harmony, depth_bokeh, composition, visual_pop
technical.subScores:  sharpness, denoise_quality, exposure, resolution
```
Format : `number` 0-10, incréments 0.5. Delta before/after = critères à afficher.

---

## <a name="axe-3"></a>Axe 3 — Infrastructure Admin
**Score : 7/10 🟡 BON**

### 3a. Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Admin auth frontend | `has_role` RPC, redirige si non-admin | `Admin.tsx:40-68` | ✅ Pattern éprouvé |
| `assertAdmin.ts` | Backend JWT → user_roles check, throws 403 | `_shared/assertAdmin.ts` | ✅ Réutilisable |
| Admin routes | `/admin`, `/admin/diagnostics`, `/admin/scoring`, `/admin/oracle` | `App.tsx` | ✅ Ajouter `/admin/showcase` |
| Admin tab system | Admin.tsx utilise tabs pour sections | `Admin.tsx:1-311` | ✅ Ajouter un tab "Hero Showcase" |
| Pattern upload storage | `manage-character` edge function, base64 → bucket | `supabase/functions/manage-character/` | ✅ Pattern à suivre |
| Direct table insert | GiftCardsManagement, PromoCodesManagement | `src/components/admin/*.tsx` | ✅ Pattern pour CRUD showcase |
| RPC pattern | `admin_set_credits` pour opérations complexes | `CreditsManagement.tsx:83-99` | ✅ Modèle pour `trigger-showcase-scoring` |
| Bucket `photos` | Utilisateur uploads photos originales | Confirmé audit storage | 🟠 Créer bucket `showcase` dédié |

### 3b. Analyse critique

**Ce qui est bien :** L'infrastructure admin est solide. `assertAdmin.ts` est un guard réutilisable propre. Le pattern "tab dans Admin.tsx" est déjà établi pour toutes les sections.

**Ce qui est insuffisant :** Aucune gestion de contenu statique de landing page. Tout est centré sur users/crédits/codes promo. Le storage n'a pas de bucket public dédié aux assets marketing.

**Pattern existant à suivre pour uploads :** `manage-character` edge function prend un dataURL base64, valide MIME type + taille (8MB max), upload dans bucket avec path structuré.

---

## <a name="axe-4"></a>Axe 4 — Modèle de Données
**Score : N/A — À créer**

### 4a. Inventaire existant

| Table | Existe | Lien avec showcase |
|-------|--------|-------------------|
| `hero_showcase_examples` | ❌ NON | À créer |
| `profiles` | ✅ | Non impliqué |
| `gift_cards` | ✅ | Non impliqué |
| bucket `showcase` | ❌ NON | À créer (ou utiliser `photos` avec prefix) |

### 4b. Schéma proposé

```sql
CREATE TABLE hero_showcase_examples (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  before_image_url TEXT NOT NULL,
  after_image_url  TEXT NOT NULL,
  is_active       BOOLEAN DEFAULT false,
  sort_order      INTEGER DEFAULT 0,
  -- Scoring results (computed by admin-score-showcase edge fn)
  before_score    NUMERIC(4,2),
  after_score     NUMERIC(4,2),
  total_gain      NUMERIC(4,2),
  criteria_deltas JSONB DEFAULT '{}',    -- { "skin_texture": { before: 5.5, after: 7.5, delta: 2.0 }, ... }
  display_criteria JSONB DEFAULT '[]',   -- [{ key, label, delta, icon }] top 4
  scoring_status  TEXT DEFAULT 'pending' CHECK (scoring_status IN ('pending','processing','complete','failed')),
  scoring_error   TEXT,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE hero_showcase_examples ENABLE ROW LEVEL SECURITY;

-- Public: lecture seule des exemples actifs (landing page)
CREATE POLICY "showcase_public_read" ON hero_showcase_examples
  FOR SELECT USING (is_active = true);

-- Admin: toutes opérations
CREATE POLICY "showcase_admin_all" ON hero_showcase_examples
  FOR ALL USING (
    EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );
```

**Bucket storage :** `showcase` (public read pour les images actives)
```
path: showcase/{id}/before.{ext}
      showcase/{id}/after.{ext}
```

### 4c. Analyse critique

Le schéma proposé par la mission est juste. Le champ `criteria_deltas` en JSONB est flexible pour stocker les 16 scores avant/après. `display_criteria` stocke les 4 sélectionnés (évite recomputation côté client). `scoring_status` gère l'état async du scoring.

**Risque :** Le delta `total_gain` doit être capé à +3.0 pts dans la logique d'affichage (pas une contrainte DB — laisser la vraie valeur en DB, capper à l'affichage).

---

## <a name="axe-5"></a>Axe 5 — Composants Frontend Requis
**Score : N/A — À créer**

### 5a. Composants à créer

| Composant | Rôle | Fichier cible |
|-----------|------|---------------|
| `HeroShowcaseCarousel` | Remplace `HeroComparison`, fetch depuis DB, autoplay 7s | `src/components/HeroShowcaseCarousel.tsx` |
| `ShowcaseBeforeAfterCard` | Carte principale avec split slider + badges + backing cards | `src/components/showcase/ShowcaseBeforeAfterCard.tsx` |
| `ShowcaseCriteriaRow` | 4 critères avec icônes + delta points | `src/components/showcase/ShowcaseCriteriaRow.tsx` |
| `ShowcaseScoreBadge` | Badge score (Before/After format) | `src/components/showcase/ShowcaseScoreBadge.tsx` |
| `AdminHeroShowcaseManager` | Tab admin upload/reorder/trigger scoring | `src/components/admin/AdminHeroShowcaseManager.tsx` |

### 5b. Composants existants à modifier

| Composant | Modification | Fichier:Ligne |
|-----------|-------------|---------------|
| `HeroSection.tsx` | Remplacer import `HeroComparison` par `HeroShowcaseCarousel` | `HeroSection.tsx:1,96` |
| `Admin.tsx` | Ajouter tab "Hero Showcase" + importer `AdminHeroShowcaseManager` | `Admin.tsx:1-311` |
| `App.tsx` | Aucun changement route nécessaire (admin showcase = tab dans /admin) | — |

### 5c. Composants NON touchés

| Composant | Raison |
|-----------|--------|
| `HeroComparison.tsx` | Preservé (Zero Déconstruction) — juste plus importé dans HeroSection |
| `ExamplesSection.tsx` | Indépendant, données séparées — INCHANGÉ |
| `constants.ts` | LANDING_EXAMPLES conservé pour ExamplesSection — INCHANGÉ |

**Point clé :** `HeroComparison.tsx` n'est PAS supprimé — il est juste déréférencé de HeroSection. Il peut être réutilisé ailleurs ou supprimé ultérieurement par décision séparée.

---

## <a name="axe-6"></a>Axe 6 — Analyse des Risques de Cascade
**Score : 6/10 🟠 — Risques gérables**

### 6a. Pièces pouvant se casser + solutions

| Risque | Fichier impacté | Probabilité | Solution |
|--------|----------------|-------------|----------|
| **ExamplesSection.tsx casse** si constants.ts modifié | `ExamplesSection.tsx:5` + `constants.ts` | ÉLEVÉE si on change constants.ts | **Ne pas toucher constants.ts.** `HeroShowcaseCarousel` fetch depuis Supabase DB, pas depuis constants.ts |
| **HeroSection layout cassé** sur mobile | `HeroSection.tsx:50-118` | MOYENNE | Garder le wrapper div identique, seul le composant enfant change |
| **Admin.tsx régression** si le tab system change | `Admin.tsx:1-311` | FAIBLE | Ajouter un tab sans modifier les autres — pattern établi |
| **analyze-image appelé directement** pour showcase | `analyze-image/index.ts:1302` | ÉLEVÉE si mal implémenté | Interdire l'appel direct — créer `admin-score-showcase` edge fn isolée |
| **Scores showcase non réalistes** (delta > 3 pts) | `hero_showcase_examples.total_gain` | MOYENNE | Cap à l'affichage uniquement (valeur réelle en DB), sélection d'exemples contrôlée par admin |
| **CLS/Layout shift** pendant carousel transition | `HeroShowcaseCarousel.tsx` | MOYENNE | Fixer les dimensions du container avant le fetch, skeleton loading |
| **Race condition scoring async** | `admin-score-showcase/index.ts` | FAIBLE | `scoring_status` enum + polling frontend dans admin |
| **Images showcase publiques sans cache** | bucket `showcase` | FAIBLE | CDN Supabase public bucket + cache-control headers |

### 6b. Fichiers INTOUCHABLES confirmés

Aucun fichier de la liste INTOUCHABLE du MASTER_MISSION_PROTOCOL n'est impliqué dans cette mission :
- `faithfulEngine.ts` — ❌ Non concerné
- `goldenMasterPrompt.ts` — ❌ Non concerné
- `signatureBlend.ts` — ❌ Non concerné
- `universalMatrix.ts` — ❌ Non concerné
- `scoringConstants.ts` / `types/gemini.ts` — ✅ Lus en lecture seule pour comprendre l'interface, JAMAIS modifiés

---

## <a name="synthese"></a>Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| Architecture Hero actuelle | 4/10 | 🔴 | Données hardcodées, black pill, pas de critères, 15s rotation |
| Intégration scoring | 3/10 | 🔴 | analyze-image non appelable directement → edge fn dédiée obligatoire |
| Infrastructure admin | 7/10 | 🟡 | Pattern solide existant, ajouter 1 tab + 1 composant |
| Modèle de données | N/A | — | À créer from scratch, schéma défini |
| Composants frontend | N/A | — | 5 nouveaux composants, 2 modifications légères |
| Risques de cascade | 6/10 | 🟠 | Gérables si constants.ts inchangé et edge fn isolée |

**Score moyen (axes scorables) : 5/10 🟠 — État INSUFFISANT → fonctionnel mais loin du target**

**Mise en perspective :** La mission est un ajout de feature pure (0 régression sur l'existant si exécuté proprement). Le scoring actuel est une fausse promesse (hardcodé). La target est une vraie proposition de valeur mesurable.

---

## <a name="plan"></a>Plan 30 TO 3

### PLAN A (RECOMMANDÉ) — Full Stack Admin-Driven

| Critère | Score |
|---------|-------|
| Impact | 9/10 |
| Faisabilité | 7/10 |
| Effort/Valeur | 8/10 |

**Description :** Implémentation complète — table DB + admin panel + scoring via edge fn dédiée + carousel frontend. L'admin ajoute ses photos, déclenche le scoring, active les exemples. Le frontend fetch en temps réel depuis Supabase.

**Fichiers touchés :**
- `supabase/migrations/` — nouvelle migration hero_showcase_examples
- `supabase/functions/admin-score-showcase/index.ts` — NOUVEAU
- `src/components/admin/AdminHeroShowcaseManager.tsx` — NOUVEAU
- `src/components/Admin.tsx` — ajout tab
- `src/components/HeroShowcaseCarousel.tsx` — NOUVEAU
- `src/components/showcase/` — 3 sous-composants NOUVEAUX
- `src/components/HeroSection.tsx` — swap HeroComparison → HeroShowcaseCarousel

**Risques :** Complexité de l'edge fn admin-score-showcase (appel Gemini sans auth utilisateur = service_role nécessaire). Upload images admin = pattern `manage-character` à adapter.

**Pourquoi recommandé :** Seule option qui connecte le showcase à des données réelles. Scoring persisté = pas de recompute à chaque visite. Admin peut contrôler le carousel sans déploiement.

---

### PLAN B — Chirurgical Sans Backend

| Critère | Score |
|---------|-------|
| Impact | 5/10 |
| Faisabilité | 9/10 |
| Effort/Valeur | 6/10 |

**Description :** Remplacer HeroComparison par un nouveau composant qui lit depuis `constants.ts` étendu (ajouter criteria_deltas hardcodés par exemple). Pas de DB, pas de scoring, pas d'admin panel. Visuellement conforme à la target mais données statiques.

**Fichiers touchés :**
- `src/lib/constants.ts` — **RISQUE :** ExamplesSection importe ce fichier → shape change peut casser
- `src/components/HeroShowcaseCarousel.tsx` — NOUVEAU
- `src/components/HeroSection.tsx` — swap

**Risques :** Données toujours hardcodées = fausse promesse si présentées comme "vraies". L'ajout de nouveaux exemples nécessite un déploiement frontend. ExamplesSection peut casser.

**Non recommandé :** Ne résout pas le problème fondamental (fausse précision de scoring).

---

### PLAN C — Phased : Data d'abord, UI ensuite

| Critère | Score |
|---------|-------|
| Impact | 8/10 |
| Faisabilité | 8/10 |
| Effort/Valeur | 7/10 |

**Description :** Phase 1 = table + admin panel + scoring edge fn (sans toucher le hero UI). Phase 2 = carousel frontend. Permet de valider les données et le scoring admin avant de modifier la landing page.

**Avantage :** Réduit le risque de régression landing page pendant la construction du pipeline data. Admin peut préparer le contenu avant que l'UI soit live.

**Inconvénient :** Deux phases = deux validations = plus lent. Pour une feature où UI et data sont fortement couplés, le split artificiel ajoute de la friction.

---

```
MISSION STATUS

Planification terminée :     ✅
Autorisation utilisateur :   ⏳ En attente
Implémentation autorisée :   ❌ Non

Prochaine action possible : Validation utilisateur du Plan A + GO Phase 2
```

---

## <a name="pareto"></a>Matrice de Priorisation Pareto

### P0 — Urgent, < 2h (bloquants si non faits avant implémentation)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P0.1 | Migration SQL `hero_showcase_examples` + RLS | 30 min | Fondation de tout | `supabase/migrations/` |
| P0.2 | Edge fn `admin-score-showcase` (service_role + Gemini call) | 60 min | Scoring réel sans toucher analyze-image | `supabase/functions/admin-score-showcase/` |
| P0.3 | Bucket Supabase `showcase` + policies | 15 min | Images admin sans exposer data users | Supabase dashboard / migration |

### P1 — Sprint suivant, < 4h

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P1.1 | `AdminHeroShowcaseManager` (upload, reorder, activate, trigger scoring) | 90 min | Admin peut gérer les exemples | `src/components/admin/` |
| P1.2 | Tab "Hero Showcase" dans Admin.tsx | 15 min | Accès admin au gestionnaire | `Admin.tsx` |
| P1.3 | `HeroShowcaseCarousel` + `ShowcaseBeforeAfterCard` (fetch DB, 7s autoplay, page-turn) | 90 min | Nouveau hero showcase frontend | `src/components/` |
| P1.4 | `ShowcaseCriteriaRow` + `ShowcaseScoreBadge` | 45 min | Critères avec delta points | `src/components/showcase/` |
| P1.5 | Swap `HeroComparison` → `HeroShowcaseCarousel` dans HeroSection | 15 min | Connexion landing page | `HeroSection.tsx` |

### P2 — Vague future

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P2.1 | Validation automatique : total_gain ≤ 3.0 pts (alerte admin si > 3) | 30 min | Cohérence UX | `AdminHeroShowcaseManager` |
| P2.2 | Preview admin (render de la carte avant activation) | 45 min | Qualité admin | `AdminHeroShowcaseManager` |
| P2.3 | `prefers-reduced-motion` sur animations carousel | 15 min | Accessibilité | `HeroShowcaseCarousel` |
| P2.4 | Suppression définitive de `HeroComparison.tsx` (post-stabilisation) | 5 min | Clean-up | `HeroComparison.tsx` |

---

## <a name="footer"></a>Pied de Page

**Date :** 2026-06-09
**Auditeur :** Claude (Lead Architect & CTO)
**Mode :** READ-ONLY — Aucune modification de code effectuée
**Prochaine étape :** Validation du Plan A par l'utilisateur → GO Phase 2 (data/admin foundation)

**Fichiers lus (non modifiés) :**
- `src/components/HeroSection.tsx` (118 lignes)
- `src/components/HeroComparison.tsx` (333 lignes)
- `src/components/ExamplesSection.tsx` (142 lignes)
- `src/lib/constants.ts` (46 lignes)
- `src/pages/Admin.tsx` (311 lignes)
- `supabase/functions/analyze-image/index.ts` (lignes 1-60 + grep ciblés)
- `supabase/functions/_shared/types/gemini.ts` (lignes 1-80)
- `supabase/functions/_shared/assertAdmin.ts` (grep)
- Migrations Supabase (grep showcase/hero/examples → aucun résultat)

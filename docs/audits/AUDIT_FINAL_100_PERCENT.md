# AUDIT FINAL 100/100 — DÉRIVÉS, CRÉDITS/SÉCURITÉ DB, SEO/MARKETING
**Date:** 2026-04-14
**Auteur:** Claude (Opus 4.6)
**Scope:** Les 3 derniers axes non-audités en profondeur — pour atteindre la couverture 100% avant Vague 4
**Méthodologie:** Mêmes standards que RapportUIUX.md — agents parallèles, recherche dans l'architecture, évaluation critique, 30 TO 3

---

## TABLE DES MATIÈRES

1. [AXE A — Précision Sémantique des Dérivés](#axe-a)
2. [AXE B — Étanchéité Crédits & Sécurité DB (RLS/Index)](#axe-b)
3. [AXE C — Conformité SEO/Marketing pour le Lancement](#axe-c)
4. [AXE D — CROSS-CHECKS Inter-Modules (connexions croisées)](#axe-d)
5. [SYNTHÈSE GLOBALE — Scorecard 100/100](#synthese)
6. [PLAN 30 TO 3 — Actions fusionnées](#plan-30-to-3)
6. [MATRICE DE PRIORISATION PARETO](#matrice-pareto)

---

## AXE A — PRÉCISION SÉMANTIQUE DES DÉRIVÉS
**Fichier principal :** `supabase/functions/_shared/contextualDerivatives.ts`
**Score : 7/10**

### A.1 — Inventaire des dérivés et couverture

| Tier | Dérivés | Location Pool | Faithful Mood | Background Focus | Qualité |
|------|---------|:---:|:---:|:---:|---------|
| **Tier 1 — EXCELLENT** | Professional/LinkedIn, Dating, Vacation, Wedding, Family | ✅ | ✅ | ✅ | Complet |
| **Tier 2 — BON** | Social/Instagram/TikTok, Editorial/Lookbook, Fitness | ✅ | ✅ | ✅ (partiel) | Solide |
| **Tier 3 — ADÉQUAT** | Portfolio, Events, E-commerce | ❌ | ❌ (fallback) | ❌ | Générique |
| **Tier 4 — FAIBLE** | CV Photo, Restaurant, Catering, Blog, Adoption, toutes les variantes Pets/Nature | ❌ | ❌ (fallback) | ❌ | Pas de guidance |

**Constat critique :** 8 dérivés sont excellents, mais **24 dérivés tombent dans un fallback générique** — Gemini invente les backgrounds au lieu de choisir dans un pool curé. Cela augmente la variance et réduit la cohérence.

### A.2 — Analyse des conflits inter-dérivés

**Résultat : ✅ AUCUN CONFLIT DÉTECTÉ**

`framingLogic.ts` et `contextualDerivatives.ts` coexistent sans contradiction :
- **framingLogic** = Cadrage + Optique (posture, expression, palette couleur) — **Portrait-spécifique**
- **contextualDerivatives** = Atmosphère + Background (lieu, mood, tenue) — **Dérivé-spécifique**

Les 5 dérivés présents dans les deux fichiers (Professional, Dating, Social, Vacation, Portfolio) ont des scopes différents et complémentaires.

### A.3 — Asymétrie de sophistication (problème principal)

**Vacation** est sur-optimisé avec 7 branches contextuelles (Mountain, Urban, Beach, Forest, Indoor, Studio, Neutral) — lignes 696-775. C'est l'implémentation de référence.

**Les autres dérivés n'ont que 3 niveaux d'intensité**, sans branching contextuel :
- Editorial : 3 niveaux, pas de contexte → ligne 1101-1115
- Portfolio : template générique → ligne 1122-1136
- Events : guidance minimale → ligne 1143-1160

**Impact :** Vacation génère des résultats **significativement plus cohérents** que Editorial ou Portfolio.

### A.4 — Dead code détecté

**`buildContextPreamble()` lignes 3436-3440** : Code mort. Un early return pour `renderMode === 'faithful'` à la ligne 3431 rend les lignes suivantes (qui checkent à nouveau `if (renderMode === 'faithful')`) **inatteignables**.

Ce block était censé injecter un `DERIVATIVE ATMOSPHERE LAYER [FAITHFUL]` mais ne s'exécute jamais.

### A.5 — Dérivés manquants (cas d'usage haute fréquence)

| Cas d'usage | Status actuel | Recommandation |
|-------------|---------------|----------------|
| Headshot (générique) | Fallback | Pool de lieux dédié |
| Couple (distinct de Family) | Utilise Family | Mood séparé (romantique ≠ familial) |
| Food/Beverage Product | Fallback/E-commerce | Lieux spécifiques : restaurants, cuisines, plating |
| Outfit Showcase | Utilise Editorial | Séparation possible "Outfit Focus" |
| Birthday/Celebration | Fallback/Events | Mood "festif" dédié |

---

## AXE B — ÉTANCHÉITÉ CRÉDITS & SÉCURITÉ DB (RLS/INDEX)
**Score global : 8/10** (DB structure solide, 3 vulnérabilités crédits)

### B.1 — Couverture RLS

**19/19 tables ont RLS activé ✅** — Excellente couverture.

| Table | RLS | Policies | WITH CHECK | Verdict |
|-------|:---:|:--------:|:----------:|---------|
| profiles | ✅ | SELECT/UPDATE (self+admin) | ✅ | SECURE |
| history | ✅ | SELECT/INSERT (self) | ✅ | SECURE |
| credit_transactions | ✅ | SELECT (self), admin ALL | ✅ | SECURE |
| user_roles | ✅ | SELECT (self/admin) | ✅ | SECURE |
| diagnostic_jobs | ✅ | CRUD (self), service_role ALL | ✅ | SECURE |
| diagnostic_iterations | ✅ | SELECT (self via FK), INSERT guard | ✅ | SECURE |
| diagnostic_logs | ✅ | SELECT (self via FK), INSERT guard | ✅ | SECURE |
| user_enhancement_preferences | ✅ | SELECT/UPDATE (self) | ✅ | SECURE |
| analysis_queue | ✅ | SELECT/INSERT (self), service UPDATE | ✅ | SECURE |
| system_overrides | ✅ | Admin ALL + WITH CHECK | ✅ | SECURE |
| user_identity_profile | ✅ | SELECT/UPDATE (self) + WITH CHECK | ✅ | SECURE |
| user_feedback | ✅ | INSERT/SELECT (self) | ✅ | SECURE |
| theme_config | ✅ | SELECT (anyone), admin ALL | ✅ | SECURE |
| regression_corpus | ✅ | Admin SELECT only | ✅ | SECURE |
| promo_codes | ✅ | SELECT (active), admin ALL | ⚠️ | OK |
| gift_cards | ✅ | SELECT/UPDATE | ⚠️ | VOIR B.3 |
| moderation_queue | ✅ | SELECT (self), admin ALL | ✅ | SECURE |

**Timeline de hardening :**
- `20260227`: WITH CHECK ajouté sur promo_codes, gift_cards, moderation_queue
- `20260313`: WITH CHECK ajouté sur diagnostic_jobs, user_identity_profile

### B.2 — Système de crédits atomique

**✅ Architecture SOLIDE au niveau DB :**

| Fonction | Protection | Audit Trail | Limites |
|----------|-----------|-------------|---------|
| `deduct_credits_atomic()` | `SELECT FOR UPDATE` (row lock) | ✅ credit_transactions | Admin bypass illimité |
| `refund_credits_atomic()` | `SELECT FOR UPDATE` + admin-only | ✅ avec raison + admin_id | — |
| `refund_credits_sse_failure()` | Row lock + max 20 crédits | ✅ metadata SSE | — |
| `refund_credits_autopilot()` | Row lock + max 15 crédits | ✅ metadata autopilot | — |
| `deduct_credit()` (simplifié) | Atomic UPDATE en 1 statement | ❌ pas d'audit | DRY violation |

### B.3 — 🔴 VULNÉRABILITÉS CRÉDITS (3 CRITIQUES)

#### CRITIQUE 1 : Race condition sur la rédemption de Gift Cards
**Fichier :** `src/components/RedeemCodeCard.tsx:24-98`

La rédemption gift card est **multi-step sans transaction** :
```
Step 1: SELECT gift_card (vérifie used_by IS NULL)
Step 2: UPDATE gift_card SET used_by = user
Step 3: UPDATE profiles SET credits += amount
```

**Attaque :** 2 requêtes simultanées → les 2 passent le check `used_by IS NULL` → duplication des crédits.

**Fix requis :** Remplacer par une fonction SQL atomique avec `SELECT FOR UPDATE`.

#### CRITIQUE 2 : Endpoint refund-credits n'utilise PAS la fonction atomique
**Fichier :** `supabase/functions/refund-credits/index.ts:74-93`

```typescript
// ACTUEL (CASSÉ) :
const { data: profile } = await supabase.from('profiles').select('credits')...
const newCredits = profile.credits + amount;  // ← PAS DE LOCK
await supabase.from('profiles').update({ credits: newCredits })...

// DEVRAIT ÊTRE :
await supabase.rpc('refund_credits_atomic', { p_user_id: user.id, p_amount: amount });
```

**Impact :** Un refund admin simultané à une déduction utilisateur peut **perdre des updates**.

#### CRITIQUE 3 : Gift Card RLS USING trop permissive
**Fichier :** Migration `20250930:136-139`

```sql
USING (auth.uid() IS NOT NULL)  -- ← N'importe quel user authentifié peut UPDATE
```

Devrait être : `USING (used_by IS NULL OR used_by = auth.uid())`

### B.4 — Vulnérabilités HIGH

| Issue | Fichier | Impact |
|-------|---------|--------|
| Refund endpoint default à 10 crédits si `amount` absent | refund-credits/index.ts:23 | Admin peut accidentellement s'auto-refund |
| Refund endpoint ne refund que SOI-MÊME (pas un client) | refund-credits/index.ts:50-70 | Pas de support client possible |
| Pas de rate limiting sur brute-force promo codes | RedeemCodeCard.tsx:101-153 | Attaquant peut deviner les codes |

### B.5 — Index manquants

**⚠️ MEDIUM : Table `history` sans index sur les colonnes fréquemment requêtées**

| Index manquant | Impact | Recommandation |
|----------------|--------|----------------|
| `idx_history_user_id` | Full table scan sur CHAQUE fetch historique | `CREATE INDEX idx_history_user_id ON history(user_id)` |
| `idx_history_created_at` | Sort O(n log n) sur chaque pagination | `CREATE INDEX idx_history_created_at ON history(created_at DESC)` |

**19 index existants** sont bien configurés. Les 2 manquants sont les plus impactants car `history` est la table la plus requêtée côté utilisateur.

### B.6 — Foreign Keys incomplètes

4 FK sans `ON DELETE` explicite (default: RESTRICT) :
- `promo_codes.created_by` → profiles
- `gift_cards.used_by` → profiles
- `gift_cards.created_by` → profiles
- `moderation_queue.reviewed_by` → profiles

**Impact :** Suppression d'un profil admin bloquée. Fix : `ON DELETE SET NULL`.

### B.7 — Stripe / Paiement

**STATUS : NON IMPLÉMENTÉ.** Toutes les traductions disent "Payment feature coming soon". Seuls les gift cards et promo codes existent comme mécanisme de crédits. Pas de webhook Stripe à vérifier.

**Vecteur d'abus free tier :** Création illimitée de comptes → 50 crédits gratuits chacun. Aucune friction (pas de vérification téléphone, email, IP, fingerprint).

---

## AXE C — CONFORMITÉ SEO/MARKETING POUR LE LANCEMENT
**Score : 5/10** (fondamentaux OK, lacunes critiques pour le lancement)

### C.1 — Ce qui est BIEN (✅ PASS)

| Critère | Status | Détail |
|---------|--------|--------|
| Meta tags de base | ✅ | charset, viewport, description, author |
| Open Graph | ✅ (partiel) | og:title, og:description, og:type, og:image présents |
| Twitter Card | ✅ | summary_large_image + @glowrate |
| PWA manifest.json | ✅ | Complet (nom, icônes, screenshots, catégories) |
| robots.txt | ✅ | Autorise tous les crawlers |
| Alt text images | ✅ | 29/29 images avec alt (localisé) |
| Lazy loading | ✅ | ExamplesSection lazy, Hero eager — correct |
| 404 page | ✅ | NotFound.tsx implémenté |
| Skip link (a11y) | ✅ | App.tsx ligne 39 |
| Navigation interne | ✅ | React Router useNavigate() partout |
| Apple Web App | ✅ | PWA meta tags complets |
| Viewport mobile | ✅ | Paramétrage optimal |

### C.2 — Ce qui MANQUE (❌ FAIL)

| Critère | Sévérité | Détail |
|---------|----------|--------|
| **Favicon link** | HIGH | `favicon.ico` existe dans public/ mais **aucun `<link rel="icon">`** dans index.html |
| **Canonical URL** | MEDIUM | Pas de `<link rel="canonical">` — risque de duplication SPA |
| **hreflang** | MEDIUM | i18n implémenté (6 langues) mais **aucune balise hreflang** — Google ne sait pas que le FR existe |
| **JSON-LD / Structured Data** | MEDIUM | **0 résultat** pour @context, @type, schema.org — pas de rich snippets possibles |
| **Google Analytics** | MEDIUM | **0 résultat** pour gtag, analytics, GA_MEASUREMENT — aucune mesure de conversion |
| **Sitemap.xml** | MEDIUM | **Inexistant** — crawl plus lent, pas de hints de priorité |
| **Titres par page** | MEDIUM | Toutes les pages partagent le même `<title>` statique — pas de react-helmet |
| **og:image self-hosted** | MEDIUM | Pointe vers `lovable.dev/opengraph-image-p98pqg.png` — domaine tiers non-brandé |
| **og:image dimensions** | LOW | Manque `og:image:width` (1200) et `og:image:height` (630) |
| **Routes /admin dans robots** | LOW | Non bloquées — peuvent apparaître dans Google |
| **Prerendering / SSG** | LOW | SPA pure — titre/description identiques pour toutes les routes en crawl |

### C.3 — État du `<html lang>`

Le code dans `LanguageContext.tsx:63` fait `document.documentElement.lang = lang` dynamiquement — **c'est bien**. Mais l'index.html est `<html lang="en">` en statique, donc les crawlers voient toujours "en".

### C.4 — Service Worker neutralisé

`public/sw.js` est un "killer SW" : il passe toutes les requêtes au réseau et purge les caches. Pas d'offline capability. C'est **intentionnel** (cache busting) mais limite l'expérience PWA.

---

## AXE D — CROSS-CHECKS INTER-MODULES (connexions croisées)
**Score : 8.5/10** — Connexions solides, 2 déconnexions préjudiciables identifiées

### D.1 — Frontend → Backend : Naming des dérivés ✅ VÉRIFIÉ

**Résultat : AUCUN MISMATCH.**

Le flux est robuste grâce à une couche de normalisation :
1. **Frontend** : User sélectionne un label traduit (EN: "Wedding", FR: "Mariage")
2. **categoryMappings.ts** : `normalizeDerivative()` (lignes 482-496) normalise vers la clé FR backend
3. **Backend** : `contextualDerivatives.ts:360` fait `.toLowerCase()` + `.includes()` bilingue (EN||FR)
4. **Sécurité** : Si un dérivé n'est pas dans le mapping, il passe tel quel (fallback safe)

Vérifié pour les 12 dérivés majeurs et leurs alias. Aucune perte de données dans le transit.

### D.2 — Pipeline de crédits : enhance-image ✅ ATOMIQUE

**CORRECTION vs audit initial : le pipeline principal est SAFE.**

| Opération | Fonction | RPC utilisé | Atomique ? |
|-----------|----------|-------------|:----------:|
| Enhance (déduction) | enhance-image:458-462 | `deduct_credits_atomic` | ✅ `FOR UPDATE` |
| Analyze (déduction) | analyze-image:1817-1818 | `deduct_credit` | ✅ WHERE atomique |
| Refund SSE | enhance-image:2620-2624 | `refund_credits_sse_failure` | ✅ `FOR UPDATE` |
| Refund AutoPilot | enhance-image:2678-2682 | `refund_credits_autopilot` | ✅ `FOR UPDATE` |
| **Refund admin** | **refund-credits:74-93** | **SELECT + UPDATE manuel** | **❌ VULNÉRABLE** |

**Seules 2 vulns restent CRITIQUES** (vs 3 initialement) :
- 🔴 Gift Card race condition (RedeemCodeCard.tsx — frontend multi-step)
- 🔴 refund-credits admin endpoint (SELECT+UPDATE non-atomique)
- La gift card RLS reste un HIGH (pas CRITIQUE — nécessite connaissance d'UUID)

### D.3 — Technicians (signatureBlend) ↔ Dérivés (contextualDerivatives) ✅ SAFE

**Résultat : COEXISTENCE SÛRE avec arbitrage explicite.**

| Couche | Domaine | Exemples |
|--------|---------|----------|
| **Technicians (V1-V4)** | Technique (éclairage, couleur, clarté, texture) | V1 Sculptor: Dodge & Burn, V2 Colorist: Split toning |
| **Derivatives** | Mood / Contexte (atmosphère, lieu, tenue) | Dating: "Warm approachable glow", LinkedIn: "Authoritative presence" |

**Mécanisme de résolution de conflits :** `resolveNegativeConflicts()` (enhance-image:140-180)
- Détecte les mood roots actifs dans le prompt positif (warm, golden, vibrant...)
- Supprime les négatifs du technicien qui contrediraient ces moods
- Préserve les exclusions techniques (split toning, color grading...)
- **Exemple :** Derivative Dating dit "warm golden tones" → V1 negative "warm tones" est **révoqué** → derivative gagne

**Gates render mode :**
- FAITHFUL : Fusion Bridge uniquement (pas de preamble contextuelle)
- CREATIVE : Stack complète (preamble + mood targets + fusion)

### D.4 — Golden Master ↔ Dérivés ✅ INCORPORE (pas d'override)

`goldenMasterPrompt.ts` ne contredit PAS les dérivés — il les intègre :
- Ligne 1677-1688 : *"L'utilisateur veut optimiser cette image pour '${derivatives[0]}'. Tes recettes DOIVENT être adaptées à ce contexte spécifique."*
- Le derivative est un INPUT du Golden Master, pas un concurrent.

### D.5 — UniversalMatrix ↔ Dérivés ⚠️ PARTIELLEMENT CONNECTÉ

**CORRECTION vs MEMORY.md** : "12/12 derivatives have no specific weights" est **PARTIELLEMENT FAUX**.

**Ce qui FONCTIONNE :**
- **Strength modifiers** (universalMatrix.ts:136-176) : 6+ dérivés ont des multiplicateurs distincts
  - LinkedIn: ×0.80 (conservateur) vs Nightlife: ×1.10 (bold)
- **Weight distribution** (contextualWeights.ts) : 20+ entrées spécifiques
  - Dating face: preservation=75%, aesthetic=17%
  - LinkedIn face: preservation=70%, aesthetic=18%
  - Wedding face: preservation=60%, aesthetic=28%

**Ce qui est CASSÉ :**

#### 🔴 DÉCONNEXION 1 : Multi-dérivé ignoré
**Fichier :** `analyze-image/index.ts:93`
```typescript
derivative: derivatives && derivatives.length > 0 ? derivatives[0] : ''
```
Si l'user sélectionne [Wedding, Family], seul "Wedding" est utilisé pour le calcul des poids. "Family" est **silencieusement ignoré**.

#### 🔴 DÉCONNEXION 2 : 0% transparence utilisateur
Le backend calcule des poids très différents selon le dérivé :
| Dérivé | preservation | aesthetic | technical | theme |
|--------|:-----------:|:---------:|:---------:|:-----:|
| Dating (face) | 75% | 17% | 6% | 2% |
| LinkedIn (face) | 70% | 18% | 10% | 2% |
| Wedding (full) | 55% | 30% | 12% | 3% |
| Cyberpunk (full) | 35% | 30% | 12% | 23% |

Mais le frontend **ne montre JAMAIS** quels poids ont été appliqués ni pourquoi. L'utilisateur ne comprend pas pourquoi un portrait Dating score différemment d'un portrait LinkedIn.

#### ⚠️ DÉCONNEXION 3 : Fallback générique pour dérivés non-mappés
Dérivés sans entrée spécifique dans contextualWeights.ts → `{preservation: 0.30, aesthetic: 0.35, technical: 0.20, theme: 0.15}` — un Vacation photo est scoré comme un generic si pas de clé exacte trouvée.

---

## SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire |
|-----|-------|--------|-------------|
| **A — Dérivés sémantiques** | 7/10 | 🟡 BON | 8 excellents, 24 en fallback générique, dead code |
| **B — Crédits & DB** | 8.5/10 | 🟡 BON | RLS 19/19 ✅, pipeline atomique ✅, **2 vulns CRITIQUES (gift card + admin refund)** |
| **C — SEO/Marketing** | 5/10 | 🔴 INSUFFISANT | Fondamentaux OK, mais favicon/canonical/hreflang/analytics absents |
| **D — Cross-checks** | 8.5/10 | 🟡 BON | Naming ✅, Technicians ✅, Golden Master ✅, **multi-dérivé ignoré + 0% transparence** |

**Score moyen pondéré : 7.25/10** sur ces 4 axes.

Combiné avec les audits précédents :
- **Architecture & Pipeline IA : 96/100** ✅
- **UX/UI Flow : 92/100** (post v16.3) ✅
- **Dérivés + connexions : 75/100** 🟡 (bon sémantiquement, gaps en multi-select et transparence)
- **Sécurité DB/Crédits : 85/100** 🟡 (DB blindée, 2 vulns frontend/admin)
- **SEO/Marketing : 50/100** 🔴

---

## PLAN 30 TO 3

```
+-------------------------------------------------------------+
| 🏆 PLAN A (RECOMMANDÉ) : BLINDAGE SÉCURITÉ + SEO MINIMUM   |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10   |
|   Pourquoi: Les 3 vulns crédits sont exploitables EN PROD.  |
|   Le SEO minimum (favicon/canonical/analytics) prend 30min. |
|   Fichiers: RedeemCodeCard.tsx, refund-credits/index.ts,    |
|   migration gift_card RLS, index.html                        |
|   Risques: Migration DB nécessite déploiement Supabase      |
+-------------------------------------------------------------+
| PLAN B : ENRICHISSEMENT DÉRIVÉS + SEO COMPLET               |
|   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10   |
|   Pourquoi: 24 dérivés en fallback = variance visible.      |
|   SEO complet (hreflang, JSON-LD, sitemap) = 2-3h.          |
|   Plus de valeur long-terme mais pas urgent pre-launch.      |
+-------------------------------------------------------------+
| PLAN C : TOUT D'UN COUP (Blindage + Dérivés + SEO)          |
|   Impact: 10/10 | Faisabilité: 5/10 | Effort/Valeur: 5/10  |
|   Pourquoi: Couverture 100% mais scope massif (~8h).         |
|   Risque de régression si trop de fichiers touchés en 1x.   |
+-------------------------------------------------------------+
```

---

## MATRICE DE PRIORISATION PARETO

### P0 — URGENT (fix this week, < 2h total)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| 1 | 🔴 Gift Card → fonction SQL atomique avec `SELECT FOR UPDATE` | 1h | CRITIQUE | RedeemCodeCard.tsx + nouvelle migration |
| 2 | 🔴 refund-credits → utiliser `refund_credits_atomic()` RPC | 30min | CRITIQUE | refund-credits/index.ts:74-93 |
| 3 | 🟠 Gift Card RLS → `USING (used_by IS NULL OR used_by = auth.uid())` | 15min | HIGH | Nouvelle migration |
| 4 | Favicon `<link>` dans index.html | 2min | HIGH | index.html |
| 5 | Canonical URL dans index.html | 2min | MEDIUM | index.html |
| 6 | Bloquer `/admin` dans robots.txt | 1min | LOW | public/robots.txt |

### P1 — SPRINT SUIVANT (< 4h total)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| 7 | Index `history(user_id)` + `history(created_at DESC)` | 15min | MEDIUM | Nouvelle migration |
| 8 | Rate limiting promo codes (Supabase RLS ou edge function) | 1h | HIGH | RedeemCodeCard.tsx ou edge function |
| 9 | Google Analytics 4 + conversion events | 1h | HIGH | index.html + composant tracking |
| 10 | og:image self-hosted (1200x630) | 30min | MEDIUM | public/ + index.html |
| 11 | React-helmet-async pour titres par page | 1h | MEDIUM | src/pages/*.tsx |
| 12 | Supprimer dead code `buildContextPreamble()` lignes 3436-3440 | 5min | LOW | contextualDerivatives.ts |
| 13 | FK `ON DELETE SET NULL` pour promo_codes/gift_cards | 15min | MEDIUM | Nouvelle migration |
| 14 | 🟠 Multi-dérivé : blender les poids au lieu de `derivatives[0]` seul | 1h | HIGH | analyze-image:93 + renderIntensityMatrix.ts |
| 15 | Afficher les poids dérivés appliqués dans l'UI (transparence scoring) | 2h | MEDIUM | DetailsTab.tsx + QuantumPanel.tsx |

### P2 — VAGUE 4 (quand pertinent)

| # | Action | Effort | Impact |
|---|--------|--------|--------|
| 16 | Ajouter location pools pour les 24 dérivés manquants | 3h | MEDIUM |
| 17 | hreflang tags (6 langues) | 1h | MEDIUM |
| 18 | JSON-LD Organization + Product schema | 1h | MEDIUM |
| 19 | Sitemap.xml auto-généré au build | 30min | LOW |
| 20 | Harmoniser sophistication dérivés (branching contextuel) | 4h | LOW |
| 21 | Audit trail promo/gift card usage logs | 1h | LOW |
| 22 | Anti-farming free tier (email verification, fingerprint) | 3h | LOW |
| 23 | Ajouter poids spécifiques pour dérivés manquants dans contextualWeights.ts | 2h | MEDIUM |

---

**Audit réalisé le 2026-04-14**
**Auditeur : Claude Code (Opus 4.6) — mode READ-ONLY**
**Prochaine étape : Approbation utilisateur → exécution Plan A (P0)**

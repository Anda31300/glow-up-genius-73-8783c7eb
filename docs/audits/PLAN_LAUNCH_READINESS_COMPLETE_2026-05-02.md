# PLAN D'EXÉCUTION LAUNCH — Glow Up Genius
**Version** : 1.0 — Post-Alignement plan.txt × plan2.txt × Session 2026-05-02  
**Scope** : Launch public mobile (App Store + Play Store) dans 3 semaines  
**Statut** : ✅ Décisions validées — Prêt pour exécution  
**Auteur** : Claude Sonnet 4.6 (Lead Architect) + session utilisateur  

---

## Table des Matières

1. [Contexte & Décisions validées](#1-contexte--décisions-validées)  
2. [Architecture Tarifaire Complète](#2-architecture-tarifaire-complète)  
3. [Architecture Technique — Payment + Queue + Freemium](#3-architecture-technique)  
4. [Matrice Pareto P0 / P1 / P2](#4-matrice-pareto)  
5. [Timeline 3 Semaines — Jour par Jour](#5-timeline-3-semaines)  
6. [Économie Unitaire Validée](#6-économie-unitaire-validée)  
7. [Risques & Mitigations](#7-risques--mitigations)  
8. [Checklist Go-Live](#8-checklist-go-live)  

---

## 1. Contexte & Décisions Validées

### Ce qui était dans l'audit (score 5.4/10)
L'audit AUDIT_LAUNCH_READINESS_2026-05-01.md a identifié 6 problèmes bloquants :
- `og:image` = logo Lovable (chaque partage WhatsApp/Twitter affiche Lovable, pas GlowRate)
- Double domaine : `glowupgenius.com` (JS) vs `glowrate.app` (HTML) → pénalité SEO
- Promo codes : `current_uses` jamais incrémenté → codes utilisables à l'infini
- 2 tables sans migration (`diagnostic_jobs`, `diagnostics`) → fresh deploy casse les diagnostics
- `OnboardingChecklist` : `completeStep()` jamais appelé → feature morte
- JSON-LD rating fictif (4.8★, 120 avis hardcodés) → risque pénalité Google

### Décisions prises en session (2026-05-02)

| Question | Décision |
|---|---|
| Canal de lancement | **App Store + Play Store FIRST** (pas web uniquement) |
| Payment provider | **RevenueCat + IAP** (LemonSqueezy hors-jeu pour mobile per App Store §3.1.1) |
| Queue génération | **Supabase pgmq** (natif, pas de worker custom) |
| Blur freemium | **Server-side** (blur appliqué dans l'edge function, pas CSS) |
| Free trial IAP | **7 jours — crédits accordés immédiatement** (crédits voided si annulation avant J7) |
| Beta | **Pas de beta** — freemium gate = protection naturelle |
| App Store Connect | **Pas encore de compte** → créer J1 (1-3 jours de vérification Apple) |
| Plans monthly | **Même prix que yearly, 60% des crédits** → yearly affiche +X crédits |
| OnboardingChecklist | **Câbler completeStep()** aux vrais events (~3h) |

---

## 2. Architecture Tarifaire Complète

### 2.1 — Freemium (Tier 0)

| Attribut | Valeur |
|---|---|
| Prix | Gratuit |
| Crédits accordés | **20 crédits** (une seule fois, après vérification email) |
| Ce que ça donne | **1 génération complète** (≈4 images — les 4 variantes du process) |
| État des résultats | **Floutées server-side + watermark GlowRate** |
| Quantum scoring | **Visible** (c'est le hook — l'utilisateur voit ses scores mais pas les images) |
| Déclencheur de conversion | Pop-up paywall au moment d'afficher les résultats |
| Comportement pop-up | Affiche Plan Essential (9,99€ yearly) par défaut ; boutons monthly/yearly switchables ; tous les plans visibles |

**Logique de coût freemium :** 20 crédits × ~0,05€/crédit IA = 1€ max d'exposition par utilisateur gratuit. Contrôlé.

### 2.2 — Plans Annuels (Yearly)

| Tier | Nom | Prix | Facturé | Crédits/mois | ≈ Images/mois | Modèle | Identity Lock | Multi-char | Trial | Avantage vs Monthly |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Essential** | 9,99€/mois | 119,88€/an | 400 (360+40) | **≈80 img Nano** | Nano Banana | ❌ | 1 perso | **7j gratuits** | +160 crédits (+67%) |
| 2 | **Pro** | 15,99€/mois | 191,88€/an | 680 (600+80) | **≈34 img FLUX** | FLUX + futurs | ✅ | 2 persos | ❌ | +280 crédits (+70%) |
| 3 | **Elite** | 27,99€/mois | 335,88€/an | 1160 (1000+160) | **≈230 Nano / ≈58 FLUX** | Nano + FLUX + tous futurs | ✅ | 4 persos + Priority Queue | ❌ | +460 crédits (+66%) |

**Stratégie trial :**
- **Essential yearly uniquement** — 7j gratuits, crédits du plan (400c) accordés à J0. Annulation avant J7 = accès coupé, crédits restants voided.
- **Pro/Elite yearly : pas de trial** — les monthly plans au même prix jouent ce rôle (essayer sans s'engager).
- **Logique** : Essential 400c = 20€ exposition API max par compte trial. Pro trial aurait été 680c = 34€, Elite 1160c = 58€ → trop risqué sans fonds.
- **Affichage UI** : "7 jours gratuits" badge uniquement sur Essential. Pro/Elite affichent "Sans engagement annuel → choisir mensuel".

### 2.3 — Plans Mensuels (Monthly — "Essaie avant de t'engager")

| Tier | Nom | Prix | Crédits/mois | ≈ Images/mois | Modèle | Identity Lock |
|---|---|---|---|---|---|---|
| 1 | **Essential Monthly** | 9,99€/mois | **240** (200+40) | **≈45 img Nano** | Nano Banana | ❌ |
| 2 | **Pro Monthly** | 15,99€/mois | **400** (320+80) | **≈20 img FLUX** | FLUX + futurs | ✅ |
| 3 | **Elite Monthly** | 27,99€/mois | **700** (540+160) | **≈140 Nano / ≈35 FLUX** | Nano + FLUX + tous futurs | ✅ |

**Pas de free trial sur monthly** — le monthly IS le trial naturel pour Pro/Elite (même prix, moins de crédits, sans engagement annuel).  
**Affichage UI yearly** : badge `🎁 +X crédits/mois vs mensuel` (Essential +160 / Pro +280 / Elite +460).  
**Disclaimer sous toutes les équivalences images** : *"Estimations en mode standard (5 crédits/image). Les générations FLUX, multi-personnages ou retouches peuvent consommer plus."*

### 2.4 — Credit Packs (IAP One-Time — sans abonnement)

| Pack | Crédits | Prix |
|---|---|---|
| Boost S | 200 crédits | 3,99€ |
| Boost M | 600 crédits | 9,99€ |
| Boost XL | 1500 crédits | 22,99€ |

**Usage** : permet aux utilisateurs freemium d'acheter une génération sans s'abonner → conversion en douceur, revenu immédiat.

### 2.5 — Coût par génération (référence implémentation)

```typescript
// SSOT — à mirror dans supabase/functions/_shared/scoringConstants.ts
const CREDIT_COST = {
  nano_per_image: 5,           // Nano Banana : 5 crédits/image
  flux_per_image: 20,          // FLUX : 20 crédits/image (4× premium)
  refinement: 5,               // 1 refinement = 1 image équivalent Nano
  multi_char_extra: 5,         // par personnage supplémentaire
} as const;

// Formule coût affiché en temps réel (sélecteur variantes) :
// cost = selectedVariants × (bananaModel === 'flux' ? 20 : 5) × characterCount
// Exemple : 2 variantes FLUX, 1 perso = 2 × 20 × 1 = 40 crédits

// Équivalences corrigées (Nano = 5c/img, FLUX = 20c/img) :
// Essential yearly 400c  → ≈80 Nano          | monthly 240c → ≈45 Nano
// Pro yearly 680c        → ≈34 FLUX           | monthly 400c → ≈20 FLUX
// Elite yearly 1160c     → ≈230 Nano / ≈58 FLUX | monthly 700c → ≈140 Nano / ≈35 FLUX
// Freemium 20c           → ≈4 images Nano (1 process = 4 variantes floutées)
```

---

## 3. Architecture Technique

### 3.1 — Payment Stack : RevenueCat + IAP

**Pourquoi RevenueCat est obligatoire :**  
App Store Guidelines §3.1.1 interdit tout paiement externe pour du contenu digital consommé dans l'app. LemonSqueezy et Stripe ne peuvent PAS être le provider principal pour iOS/Android. RevenueCat est le middleware standard (Duolingo, Reddit, etc.) qui abstrait IAP iOS + IAP Android + web en une seule API.

**Flow complet :**
```
[App Mobile]
  → RevenueCat SDK (fetchOfferings)
  → UI Paywall (plans affichés depuis RevenueCat Offerings)
  → Utilisateur sélectionne un plan
  → Native IAP Sheet (Apple/Google)
  → Achat confirmé
  → RevenueCat webhook → Supabase Edge Function `rc-webhook`
  → Update profiles SET subscription_tier, credits, credits_reset_at
  → RevenueCat Entitlements mis à jour dans l'app
```

**Lifecycle webhooks à gérer (minimum) :**
```typescript
const RC_EVENTS_TO_HANDLE = [
  'INITIAL_PURCHASE',          // first subscription start → créditer le plan + log
  'NON_RENEWING_PURCHASE',     // credit pack one-time → ajouter crédits pack immédiatement ⚠️ CRITIQUE
  'RENEWAL',                   // renouvellement → reset crédits mensuels
  'PRODUCT_CHANGE',            // upgrade/downgrade → ajuster crédits diff
  'CANCELLATION',              // annulation → subscription_status = 'cancelling'
  'EXPIRATION',                // fin effective → subscription_status = 'freemium'
  'BILLING_ISSUE',             // paiement échoué → email + grace period 3j
  'SUBSCRIBER_ALIAS',          // merge anonymous → logged in
  'TRANSFER',                  // transfert entitlement → mapper vers bon user_id
  'UNCANCELLATION',            // réactivation avant fin période → restaurer abonnement
  'REFUND_REVERSED',           // remboursement annulé → restaurer entitlement
] as const;
// ⚠️ Sans NON_RENEWING_PURCHASE, les credit packs (Boost S/M/XL) ne sont JAMAIS crédités.
```

**Idempotency table (obligatoire) :**
```sql
CREATE TABLE payment_webhook_events (
  provider TEXT NOT NULL,         -- 'revenuecat'
  event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  processed_at TIMESTAMPTZ DEFAULT NOW(),
  raw_payload JSONB,
  PRIMARY KEY (provider, event_id)
);
```

**Gestion BILLING_ISSUE (paiement échoué) :**
```typescript
if (event.type === 'BILLING_ISSUE') {
  // Grace period : 3 jours avant de downgrader
  await supabase.from('profiles').update({
    subscription_status: 'grace_period',
    grace_period_ends_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
  }).eq('id', userId);
  // Envoyer email de retry
  await sendEmail(user.email, 'payment_failed', { retryDeepLink });
}
```

**Apple commission — impact sur la marge :**
- **Action J1 obligatoire** : candidater au Apple Small Business Program (proceeds < 1M$/an → 15% dès le début, pas seulement après 12 mois)
- Si accepté : net Essential 8,49€, Pro 13,59€, Elite 23,79€ dès le premier abonné
- Si refusé ou en attente : modéliser à 30% par prudence → net Essential 6,99€, Pro 11,19€, Elite 19,59€
- Google Play : abonnements auto-renewing = **15% flat** → net Essential 8,49€, Pro 13,59€, Elite 23,79€

### 3.2 — Freemium Gate : Blur Server-Side

**Implémentation :** Le flou est appliqué dans l'edge function `enhance-image`, pas côté client.

```typescript
// Dans enhance-image/index.ts, après génération des 4 variantes
if (user.subscription_tier === 'freemium') {
  for (const variant of variants) {
    variant.image_url = await applyServerBlur(variant.image_url, {
      blur_radius: 40,
      watermark: 'GlowRate',
      watermark_opacity: 0.6,
    });
    variant.is_blurred = true;
  }
}
```

**Pourquoi server-side et pas CSS :**
- CSS blur : l'URL originale est dans le DOM → inspecter → télécharger sans flou
- Server-side : seule la version floutée existe côté client → sécurisé

**Pop-up paywall (déclencheur) :**
Déclenché quand `is_blurred === true` sur les résultats. Affiche :
- Aperçu des 4 variantes floutées (visibles)
- Quantum scores (visibles — c'est le hook émotionnel)
- CTA principal : "Voir mes résultats — Essayer 7 jours gratuits"
- Plan affiché par défaut : **Essential 9,99€/mois yearly**
- Toggle Monthly / Yearly (yearly sélectionné par défaut)
- Tous les plans visibles en scroll horizontal

### 3.3 — Queue Async : Supabase pgmq

**Pourquoi pgmq et pas queue manuelle :**
- Natif Supabase → pas de worker externe à maintenir
- Durable (Postgres) → pas de perte de job si l'edge function plante
- Consumer edge function → déclenchée par Supabase Cron toutes les Xs

**Table jobs :**
```sql
CREATE TABLE generation_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','processing','done','failed')),
  priority INT DEFAULT 0,         -- Elite users = 10, Pro = 5, Essential = 1
  provider TEXT,                  -- 'nano_banana' | 'flux'
  credits_reserved INT NOT NULL,
  input_image_path TEXT,
  prompt_snapshot TEXT,
  result_image_paths JSONB,
  error_code TEXT,
  cost_estimate_cents INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Index pour queue par priorité
CREATE INDEX generation_jobs_queue_idx 
ON generation_jobs(status, priority DESC, created_at ASC) 
WHERE status = 'queued';
```

**Règle atomique crédits :**
```
1. Vérifier crédits disponibles
2. RÉSERVER crédits (SELECT FOR UPDATE → deduct_credits_atomic)
3. Créer job → retourner job_id immédiatement
4. Si job FAILED → rembourser crédits (refund_credits_atomic existant)
5. Si job DONE → finaliser transaction
JAMAIS de génération sans réservation préalable.
```

### 3.4 — Kill Switch : system_flags

**Table :**
```sql
CREATE TABLE system_flags (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Valeurs initiales
INSERT INTO system_flags (key, value) VALUES
  ('generation_enabled', 'true'),
  ('fal_enabled', 'true'),
  ('gemini_enabled', 'true'),
  ('free_user_generation_enabled', 'true'),
  ('max_daily_spend_eur', '30'),
  ('max_free_users_per_day', '200'),        -- cap viral : 200 signups free/jour max
  ('max_daily_free_api_spend_eur', '25'),   -- 1 TikTok viral = protection financière
  ('multi_char_enabled', 'true'),
  ('maintenance_mode', 'false');
```

**Usage dans enhance-image :**
```typescript
const flags = await getSystemFlags(); // cached 60s
if (!flags.generation_enabled) {
  return sse.send({ type: 'error', code: 'MAINTENANCE', message: t('maintenance_mode') });
}
if (!flags.fal_enabled && provider === 'flux') {
  provider = 'nano_banana'; // fallback auto
}
```

### 3.5 — Rate Limiting par Plan

```typescript
const RATE_LIMITS = {
  freemium:  { req_per_min: 1,  max_daily_generations: 1  },
  essential: { req_per_min: 3,  max_daily_generations: 15 },
  pro:       { req_per_min: 5,  max_daily_generations: 30 },
  elite:     { req_per_min: 10, max_daily_generations: 60 },
} as const;
```

### 3.6 — Credit Sync Abonnements

```sql
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'freemium',
  ADD COLUMN IF NOT EXISTS credits_included_per_month INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS credits_reset_at TIMESTAMPTZ;
```

**Reset mensuel crédits (Supabase Cron — 1er du mois à 00:00 UTC) :**
```sql
UPDATE profiles 
SET credits = credits_included_per_month,
    credits_reset_at = NOW()
WHERE subscription_tier != 'freemium'
  AND (credits_reset_at IS NULL OR credits_reset_at < NOW() - INTERVAL '1 month');
```

### 3.7 — audit_generations Table (RGPD Art. 15-22)

```sql
CREATE TABLE audit_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  job_id UUID REFERENCES generation_jobs(id),
  model_used TEXT,
  credits_consumed INT,
  cost_usd NUMERIC(10,6),
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  -- RGPD : pas de stockage du prompt ou des images référence ici
  -- seules les métadonnées de traitement sont loggées
  metadata JSONB  -- {category, mode, derivative, variant_count}
);

-- Purge automatique après 2 ans (RGPD)
CREATE POLICY audit_generations_select ON audit_generations
  FOR SELECT USING (auth.uid() = user_id);
```

### 3.8 — Prompt Validation Serveur

```typescript
// Dans enhance-image/index.ts — avant tout appel AI
function validateGenerationRequest(body: GenerationRequest): void {
  if (!body.imageBase64 && !body.imageUrl) {
    throw new ValidationError('IMAGE_REQUIRED');
  }
  if (body.userHint && body.userHint.trim().length < 2) {
    throw new ValidationError('HINT_TOO_SHORT');
  }
  if (body.userHint && body.userHint.length > 500) {
    throw new ValidationError('HINT_TOO_LONG');
  }
}
```

### 3.9 — Sélecteur de Variantes (1-4) + Bug AutoPilot

#### Bug confirmé — AutoPilot banner persistante

**Root cause** (`useEnhancementGeneration.ts:142`) : `executeGeneration()` ne reset pas `autoPilotSavings` à null avant chaque génération. Si la génération précédente a déclenché l'auto-pilot, la banner reste affichée à la prochaine génération même sans déclenchement.

**Note** : le backend est CORRECT. La condition `i < startIndex + effectiveIterations - 1` (`enhance-image/index.ts:3538`) exclut déjà la dernière variante. Variante 4 (i=3) → `3 < 3` → FALSE → jamais déclenché sur la dernière.

**Fix (1 ligne) :**
```typescript
// useEnhancementGeneration.ts — début de executeGeneration(), ligne ~142
ctx.setAutoPilotSavings?.(null); // reset banner avant chaque nouvelle génération
```

**Règles AutoPilot banner (comportement attendu) :**
- 1 variante demandée → jamais affiché (backend : `effectiveIterations > 1` → FALSE)
- Dernière variante d'un batch → jamais affiché (backend : `i < effectiveIterations - 1`)
- Entre générations → jamais affiché (fix ci-dessus)

#### Feature — Sélecteur de variantes (1-4)

**Comportement actuel** : `iterations = Math.min(recipes.length || 4, 4)` — Gemini décide, toujours 4.
**Comportement cible** : l'utilisateur choisit 1, 2, 3 ou 4 variantes avant de générer.

**Coût dynamique (1 image = 5 crédits) :**
```typescript
// src/lib/scoringConstants.ts — mise à jour
export const COST_PER_VARIANT = 5;
export const getEnhancementCreditCost = (
  characterCount: number,
  variantCount: number = 4  // backward compat
): number => Math.max(1, characterCount) * variantCount * COST_PER_VARIANT;
```

**Modifications backend** (`enhance-image/index.ts:1123`) :
```typescript
// Lire requestedVariants depuis le body SSE
const requestedVariants = body.requestedVariants ?? null;
const iterations = singleShotMode ? 1
  : Math.min(requestedVariants ?? recipes.length ?? 4, 4);
```

**Modifications frontend (SSE request body)** :
```typescript
// Dans executeGeneration — ajouter requestedVariants au body
requestedVariants: ctx.requestedVariants ?? 4,
// Aussi corriger progress bar hardcodée ligne 549 :
// ctx.setGenerationProgress({ current: data.index, total: 4 }); ← BUG
ctx.setGenerationProgress({ current: data.index, total: ctx.requestedVariants ?? 4 });
```

**UI sélecteur — pattern 4 boutons (cohérent avec DualModeSelector) :**
```
[1]  [2]  [3]  [4 ✓ défaut]
```
Sous les boutons, phrase dynamique mise à jour à chaque clic :
```
// Nano Banana sélectionné :
"1 variante  →  5 crédits"   (1 × 5c)
"2 variantes → 10 crédits"   (2 × 5c)
"3 variantes → 15 crédits"   (3 × 5c)
"4 variantes → 20 crédits"   (4 × 5c)

// FLUX sélectionné :
"1 variante  → 20 crédits"   (1 × 20c)
"2 variantes → 40 crédits"   (2 × 20c)
"3 variantes → 60 crédits"   (3 × 20c)
"4 variantes → 80 crédits"   (4 × 20c)
```
1, 2, 3 ou 4 variantes disponibles sur TOUS les modèles.

**Formule :**
```typescript
const costPerImage = bananaModel === 'banana-pro' ? 20 : 5;
const totalCost = selectedVariants * costPerImage * (characterCount || 1);
// Phrase : `${selectedVariants} variante${selectedVariants > 1 ? 's' : ''} → ${totalCost} crédits`
```

Placement : page Upload, avant le bouton "Générer". Choix persisté en `localStorage('gug_preferred_variants')`.  
**Aucune mauvaise surprise** : l'utilisateur voit exactement ce qu'il va dépenser avant de cliquer.

**Message "Continuer ?" — règle finale :**
- Affiché uniquement si ≥ 2 variantes demandées ET score ≥ 8.5 avant la dernière variante
- Jamais sur la dernière variante du batch (backend correct)
- Jamais si 1 variante demandée (backend correct)
- Jamais persisté entre générations (fix P0-9)

**Fichiers touchés :**

| Fichier | Modification |
|---|---|
| `src/lib/scoringConstants.ts:64` | `COST_PER_IMAGE_NANO = 5`, `COST_PER_IMAGE_FLUX = 20` + `getEnhancementCreditCost(charCount, variantCount, model)` |
| `src/hooks/useEnhancementGeneration.ts:142` | Reset `autoPilotSavings` + passer `requestedVariants` + progress bar dynamique + coût model-aware |
| `src/components/Upload.tsx` ou `EnhancementFlow.tsx` | UI sélecteur 4 boutons + phrase coût temps réel (`selectedVariants × costPerImage crédits`) |
| `supabase/functions/enhance-image/index.ts:1123` | Lire `requestedVariants` du body + `COST_PER_VARIANT` model-aware (5 si Nano, 20 si FLUX) |
| `supabase/functions/enhance-image/index.ts:3479` | `COST_PER_VARIANT = bananaModel === 'banana-pro' ? 20 : 5` (autopilot refund model-aware) |
| `src/lib/translations/*.ts` (×6) | Labels sélecteur + "X crédits" + légendes Nano/FLUX |

---

## 4. Matrice Pareto

### P0 — Avant tout partage public (< 1 jour, ~5h total)

| # | Action | Effort | Impact | Fichier(s) |
|---|---|---|---|---|
| P0-1 | Remplacer `og:image` Lovable par image GlowRate | 15 min | Branding immédiat | `index.html` |
| P0-2 | Unifier domaine : choisir `glowrate.app` comme canonique, purger `glowupgenius.com` dans le JS | 30 min | SEO + confiance | `index.html` + grep domaine |
| P0-3 | Supprimer JSON-LD rating fictif (4.8★ / 120 avis) ou commenter | 5 min | Évite pénalité Google | `index.html` ou `DynamicHelmet.tsx` |
| P0-4 | Fix promo codes : migration SQL `current_uses` + backfill + RPC atomique | 45 min | Sécurité (abus actif) | Migration SQL + RedeemCodeCard.tsx |
| P0-5 | Migrations `diagnostic_jobs` + `diagnostics` | 30 min | Fresh deploy safe | `supabase/migrations/` |
| P0-6 | `system_flags` table + lecture dans enhance-image | 45 min | Kill switch opérationnel | Migration SQL + enhance-image/index.ts |
| P0-7 | Créer compte Apple Developer ($99/an) **JOUR 1 OBLIGATOIRE** | 15 min | Débloquer App Store review (1-3j processing) | developer.apple.com |
| P0-8 | Créer compte Google Play Console ($25 one-time) | 15 min | Débloquer Play Store | play.google.com/console |
| P0-9 | **BUG** AutoPilot banner persistante entre générations — reset `autoPilotSavings` à null au début de `executeGeneration` | 5 min | Bug actif visible user | `useEnhancementGeneration.ts:142` |
| P0-10 | Candidater au **Apple Small Business Program** dès création du compte — commission 15% possible dès J1 au lieu de 30% | 15 min | +3€ net/abonné/mois Essential | developer.apple.com |
| P0-11 | **Google Play nouveau compte personnel = 12 testeurs opt-in / 14 jours continus** avant accès production — recruter les testeurs J1 et lancer closed test dès premier build | 30 min | Évite blocage Android au J21 | Play Console → closed testing |
| P0-12 | **Anti-abus trial** : RevenueCat `checkTrialOrIntroDiscountEligibility()` avant affichage bouton trial + blocage emails jetables (GitHub gist + Upstash Redis cache 24h) | 1h30 | Couvre 90% des abus trial | `Plans.tsx` + `supabase/functions/` |
| P0-13 | **Family Sharing = NON** sur tous les IAP products dans App Store Connect — à cocher au moment de créer les SKUs (irrévocable si activé = 6 users/abonnement) | 5 min | Évite 6× coûts API par abonnement | App Store Connect IAP config |

### P1 — Cette semaine (J1-J10, ~40h total)

| # | Action | Effort | Impact | Dépendances |
|---|---|---|---|---|
| P1-1 | RevenueCat SDK setup + App Store Connect IAP products (6 SKUs yearly + 3 monthly + 3 packs) | 8h | Payment fonctionnel | P0-7, P0-8 |
| P1-2 | Edge function `rc-webhook` : lifecycle complet (7 events) + idempotency table | 6h | Crédits synchro | P1-1 |
| P1-3 | Blur server-side dans enhance-image + champ `is_blurred` dans SSE | 4h | Freemium gate | P0-6 |
| P1-4 | Pop-up paywall (freemium results → conversion) | 4h | Conversion | P1-3 |
| P1-5 | Plans.tsx redesign (3 tiers yearly + 3 monthly + 3 packs + toggle) | 5h | UX paiement | P1-1 |
| P1-6 | Supabase pgmq queue + table `generation_jobs` + priority par tier | 5h | Timeouts résolus | P1-2 |
| P1-7 | Rate limiting tiered (freemium/essential/pro/elite) dans enhance-image | 2h | Protection coûts | P1-6 |
| P1-8 | `audit_generations` table + logging dans enhance-image | 1h | RGPD | — |
| P1-9 | Credit sync mensuel (Supabase Cron) + colonne `credits_included_per_month` | 2h | Abonnements corrects | P1-2 |
| P1-10 | Prompt validation serveur dans enhance-image | 30 min | Sécurité | — |
| P1-11 | Billing issue handler + email retry + grace period 3j | 2h | UX paiement échoué | P1-2 |
| P1-12 | Dashboard admin crédits (voir conso/user, reset, bloc) | 2h | Contrôle financier | P1-2 |
| P1-13 | Câbler `completeStep()` sur les vrais events de l'app | 2h | OnboardingChecklist vivante | — |
| P1-14 | **Sélecteur de variantes (1-4)** — UI 4 boutons + coût dynamique + localStorage + backend `requestedVariants` + progress bar dynamique | 5h | UX génération + économie crédits | P0-9 |
| P1-15 | **`paused_quality_hit` status** — vrai "continuer ?" job-based : status DB + endpoint `continueGeneration(job_id)` + event SSE `generation_paused` (seuil : 8.5, ≥2 variantes, pas sur dernière) | 4h | Architecture correcte du flow "continuer ?" | P1-14 |
| P1-16 | **Modération contenu** — CGU, bouton report, politique mineurs/deepfakes/célébrités, email support, suppression compte (**monté de P2 → obligatoire avant App Store review**) | 4h | Apple rejette UGC sans modération | — |
| P1-17 | **Restore Purchases** — bouton dans Settings/Profile + `Purchases.restorePurchases()` + feedback "Achat restauré ✅" / "Aucun achat trouvé" — **Apple §3.1.1 : rejet automatique si absent** | 1h | Rejet App Store si absent | `ProfilePage.tsx` ou `Settings.tsx` |
| P1-18 | **Webhook resilience** — retry policy RevenueCat (5 retries backoff) + endpoint `/api/recover-purchase` (appelable si user signale crédit manquant) + cron quotidien réconciliation RevenueCat vs profiles | 2h | Évite 1-star reviews "j'ai payé mais rien reçu" | `rc-webhook` + nouveau endpoint |
| P1-19 | **AI Safety pre-checks** — détection âge estimé sur upload (refus si < 18 ans détecté) + disclaimer consentement obligatoire avant génération + bouton report 2-tap depuis résultats | 4h | Risque rejet App Store 2026 (images humaines IA) | `enhance-image` + UI upload |

### P2 — Semaine 2-3 / Post-launch

| # | Action | Effort | Notes |
|---|---|---|---|
| P2-1 | Privacy Policy : mention explicite Gemini / FAL / pays traitement | 2h | Obligatoire RGPD avant scale |
| P2-2 | Phrase consentement dans l'UI upload ("image traitée par prestataires IA") | 30 min | RGPD |
| P2-3 | LemonSqueezy web checkout (pour canal web futur) | 4h | Post App Store approval |
| P2-4 | Daily spend cap backend + alerting email quand >80% du cap | 2h | Protection si spike |
| P2-5 | Dashboard coût quotidien (revenus vs dépenses API temps réel) | 4h | Visibility |

---

## 5. Timeline 3 Semaines

```
SEMAINE 1 — Foundation (J1-J7)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
J1 (auj.) :
  ☐ URGENT : Créer Apple Developer Account ($99) → processing 1-3j ← NE PAS ATTENDRE
  ☐ Créer Google Play Console ($25)
  ☐ P0-1 à P0-6 (og:image, domaine, JSON-LD, promo fix, migrations, kill switch)
  ☐ P0-9 : Bug fix autoPilotSavings reset (5 min — faire en premier)

J2-J3 :
  ☐ P1-3 : Blur server-side + is_blurred SSE field
  ☐ P1-4 : Pop-up paywall
  ☐ P1-8 : audit_generations table
  ☐ P1-10 : Prompt validation serveur

J4-J5 :
  ☐ P1-1 : RevenueCat SDK + App Store Connect IAP products creation
              (6 yearly SKUs + 3 monthly SKUs + 3 pack SKUs = 12 produits IAP)
  ☐ P1-2 : Edge function rc-webhook (lifecycle + idempotency)

J6-J7 :
  ☐ P1-5 : Plans.tsx redesign complet
  ☐ P1-9 : Credit sync mensuel (cron + colonne)
  ☐ P1-11 : Billing issue handler + email

SEMAINE 2 — Core Features (J8-J14)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
J8-J9 :
  ☐ P1-6 : pgmq queue + generation_jobs table + priority
  ☐ P1-7 : Rate limiting tiered

J10-J11 :
  ☐ P1-12 : Dashboard admin crédits
  ☐ P1-13 : OnboardingChecklist completeStep() câblage
  ☐ P1-14 : Sélecteur variantes 1-4 (UI + BE + crédits dynamiques + i18n)
  ☐ P2-5 : Daily spend cap

J12-J14 :
  ☐ Tests E2E simulateur iOS / Android
  ☐ Tests payment (RevenueCat sandbox — essential trial + pack crédits + upgrade)
  ☐ Tests freemium gate (blur + popup + conversion)
  ☐ i18n : vérifier toutes nouvelles strings dans les 6 langues
  ☐ tsc --noEmit : zéro erreur
  ☐ TestFlight iOS : 10-20 testeurs (beta technique obligatoire)
  ☐ Google closed test : 12+ testeurs opt-in (si compte personnel → doit avoir commencé à J2 !)
  ☐ Préparer Notes for Review Apple : compte test + crédits test + how to trigger paywall + mention IA + modération

SEMAINE 3 — Soumission & Launch (J15-J21)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
J15 : ⚠️ SOUMETTRE sur App Store Connect + Play Console le plus tôt possible
       App Store review : 1-7 jours (variable)
       Play Store review : 1-3 jours

J15-J21 :
  ☐ P2-1 : Privacy Policy Gemini/FAL
  ☐ P2-2 : Consentement UI upload
  ☐ P2-4 : CGU + bouton report + politique modération
  ☐ Monitoring coûts API (tableau de bord dépenses)
  ☐ Préparer App Store screenshots + description

J21 : 🚀 LAUNCH (conditionnel à App Store approval)
```

**Buffer plan si App Store review dépasse J21 :**  
Lancer la web version (glowrate.app) avec LemonSqueezy le J15 pendant que la review tourne. Les premiers utilisateurs arrivent, les métriques de conversion commencent, et l'App Store approval devient un événement de boost plutôt qu'un bloquant.

---

## 6. Économie Unitaire Validée

### Break-even réel (corrigé plan.txt)

```
Coût serveurs estimés : 45€/jour × 30 = 1 350€/mois

Cas Essential (9,99€/mois yearly) :
  - Net après Apple 30% : 6,99€
  - Coûts IA (20 générations × 0,15€) : ~3€
  - Marge par abonné : ~3,99€
  - Abonnés pour couvrir 1 350€ : 1 350 / 3,99 ≈ 339 abonnés ✅

Cas Pro (15,99€/mois yearly) :
  - Net après Apple 30% : 11,19€
  - Coûts IA (34 générations × 0,20€) : ~6,80€
  - Marge par abonné : ~4,39€
  - Abonnés pour couvrir 1 350€ : 1 350 / 4,39 ≈ 308 abonnés ✅

Cas Elite (27,99€/mois yearly) :
  - Net après Apple 30% : 19,59€
  - Coûts IA (60 générations × 0,20€) : ~12€
  - Marge par abonné : ~7,59€
  - Abonnés pour couvrir 1 350€ : 1 350 / 7,59 ≈ 178 abonnés ✅
```

**Règle d'or (plan.txt) :** break-even réel ≈ 300 abonnés (pas 136). La différence provient des frais Apple, des coûts IA variables, et des refunds. Planner pour 400 abonnés pour être confortablement rentable.

### Exposition freemium maîtrisée
```
20 crédits × 0,05€/crédit = 1,00€ max par user freemium
À 10 000 inscriptions gratuites : 10 000€ de risque API max (plafonnée par kill switch)
Avec system_flags.free_user_generation_enabled = false : risque → 0€ en cas d'urgence
```

---

## 7. Risques & Mitigations

| Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|
| Apple review > 7j | 20% | Retard launch | Lancer web le J15 pendant review |
| App Store rejection (IAP mal configuré) | 30% | +3-7j | Tester RevenueCat sandbox en profondeur avant soumission ; lire App Store Review Guidelines §3.1 |
| Compte Apple non approuvé en J1 | 40% | +1-3j | Soumettre J1 matin — dès ce message |
| Spike coûts API (viral) | 15% | Financier | system_flags kill switch + daily cap P2-5 |
| Promo codes encore exploités pendant fix | ACTIF | Perte revenus | P0-4 en priorité absolue |
| Double domaine → indexation split Google | ACTIF | SEO | P0-2 : canonical + 301 redirect |
| Free trial abuse (créer N comptes pour 7j gratuits) | 30% | Coûts | RevenueCat detecte device fingerprint ; déjà implémenté `deviceFingerprint.ts` dans le projet |

---

## 8. Checklist Go-Live

```
Infrastructure :
  ☐ og:image remplacé par image GlowRate (P0-1)
  ☐ Domaine canonique unifié + 301 redirect (P0-2)
  ☐ JSON-LD rating fictif supprimé (P0-3)
  ☐ Promo codes fix + backfill SQL (P0-4)
  ☐ Migrations diagnostic_jobs/diagnostics (P0-5)
  ☐ system_flags table active + lue dans enhance-image (P0-6)

Payment :
  ☐ Apple Developer Account actif
  ☐ Google Play Console actif
  ☐ RevenueCat dashboard configuré
  ☐ 12 IAP products créés (6 yearly + 3 monthly + 3 packs) sur App Store Connect + Play Console
  ☐ rc-webhook déployé + idempotency table
  ☐ Lifecycle abonnements testé en sandbox (7 events)
  ☐ Billing issue handler + email fonctionnel

Freemium Gate :
  ☐ Blur server-side appliqué pour subscription_tier = 'freemium'
  ☐ Pop-up paywall affiché sur résultats floutés
  ☐ Plans.tsx : toggle monthly/yearly, 3 tiers, packs, avantage yearly affiché
  ☐ Quantum scoring visible pour tous (freemium inclus)

Crédits & Queue :
  ☐ Credit sync mensuel (cron) fonctionnel
  ☐ generation_jobs table + pgmq queue
  ☐ Rate limiting tiered par plan
  ☐ Réservation atomique crédits avant génération

Qualité :
  ☐ tsc --noEmit → 0 erreurs
  ☐ i18n : 6 langues à jour pour toutes les nouvelles strings
  ☐ Tests E2E simulateur iOS + Android
  ☐ Tests payment sandbox RevenueCat
  ☐ audit_generations logging actif

Legal :
  ☐ Privacy Policy : mention Gemini + FAL + pays de traitement
  ☐ CGU : politique modération (mineurs, deepfakes, consentement)
  ☐ Consentement UI upload
```

---

## Prochaine étape immédiate

**Action J1 (maintenant) :** Créer le compte Apple Developer sur developer.apple.com — 1-3 jours de processing Apple, ça ne se raccourcit pas. Tout le reste peut attendre 1h. Ça, non.

**Ordre d'exécution P0 :**  
P0-7 → P0-8 → P0-1 → P0-2 → P0-3 → P0-4 → P0-5 → P0-6

---

*Document produit le 2026-05-02 — Session d'alignement plan.txt × plan2.txt × décisions utilisateur*  
*Prochaine revue recommandée : fin semaine 1 (J7) — vérifier avancement P1 vs timeline*

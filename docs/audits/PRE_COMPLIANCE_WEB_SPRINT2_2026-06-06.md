# PRE-COMPLIANCE — Sprint 2: Payment Web / LemonSqueezy
**Date:** 2026-06-06
**Scope:** LS adapter, checkout, webhook, idempotency, credits allocation, subscription sync, refunds, platform detection, security
**Status:** PRE-COMPLIANCE ONLY — No code. No commit. No deploy.

---

## TABLE DES MATIÈRES

1. [Contexte & RÈGLE PREUVE OBLIGATOIRE](#1-contexte--règle-preuve-obligatoire)
2. [Fichiers à modifier / créer](#2-fichiers-à-modifier--créer)
3. [DB tables / columns nécessaires](#3-db-tables--columns-nécessaires)
4. [Secrets / env vars nécessaires](#4-secrets--env-vars-nécessaires)
5. [LemonSqueezy product / variant mapping](#5-lemonsqueezy-product--variant-mapping)
6. [Webhook event mapping](#6-webhook-event-mapping)
7. [Idempotency strategy](#7-idempotency-strategy)
8. [Refund / chargeback strategy](#8-refund--chargeback-strategy)
9. [Credit allocation rules](#9-credit-allocation-rules)
10. [Subscription plan mapping](#10-subscription-plan-mapping)
11. [Platform detection strategy](#11-platform-detection-strategy)
12. [Security checklist](#12-security-checklist)
13. [Sandbox validation checklist](#13-sandbox-validation-checklist)
14. [Do-not-touch list](#14-do-not-touch-list)
15. [Estimation réaliste](#15-estimation-réaliste)
16. [Questions Bloquantes](#16-questions-bloquantes)

---

## 1. Contexte & RÈGLE PREUVE OBLIGATOIRE

### Findings vérifiés

| Claim | Preuve | Ligne |
|-------|--------|-------|
| Plans.tsx — tous CTA = "Coming Soon" | `src/pages/Plans.tsx:334-335` — `toast.info(t('plans.paymentComingSoon'))` | Plans.tsx:334 |
| Boost packs aussi = "Coming Soon" | `src/pages/Plans.tsx:380-398` — même pattern | Plans.tsx:380 |
| rc-webhook: HMAC validation référence | `supabase/functions/rc-webhook/index.ts:70-76` — `REVENUECAT_WEBHOOK_SECRET` + fail-closed | rc-webhook:70 |
| applyPurchaseEvent.ts: logique partagée | `supabase/functions/_shared/applyPurchaseEvent.ts` — utilisé par rc-webhook + admin-simulate | _shared |
| creditAmounts.ts: SSOT crédits | `supabase/functions/_shared/creditAmounts.ts` — SUBSCRIPTION_CREDITS, BOOST_CREDITS, TRIAL_CREDITS | _shared |
| deduct_credits_atomic() exists | `supabase/migrations/20250104_atomic_credits.sql:5-77` | migration |
| refund_credits_atomic() exists | `supabase/migrations/20250104_atomic_credits.sql:80-145` | migration |
| credit_transactions table | `supabase/migrations/20250104_atomic_credits.sql:148-183` | migration |
| AUCUN orders/payments table | Grep sur toutes migrations — 0 résultat pour "CREATE TABLE.*orders\|payments\|lm_" | N/A |
| AUCUN webhook LS | `supabase/functions/` — 0 fichier avec "lemonsqueezy\|lemon" | N/A |
| Platform detection exists | `src/lib/platform.ts` — `getClientPlatform()` retourne `'ios' \| 'android' \| 'web'` | platform.ts |
| RevenueCat SDK: NOT installed | `src/lib/trialEligibility.ts` — `// TODO P1-1: Replace stub with real RevenueCat call` | trialEligibility.ts |
| profiles schema: credits + subscription_status | `src/integrations/supabase/types.ts:641-688` | types.ts |
| profiles: AUCUN lemonsqueezy_customer_id | Grep migrations — 0 colonne de ce nom | N/A |

### Architecture existante (référence)
```
RevenueCat (iOS/Android) → rc-webhook Edge Function
                         → applyPurchaseEvent.ts (business logic partagée)
                         → deduct_credits_atomic / refund_credits_atomic
                         → profiles table (credits, subscription_status, bonuses)

LemonSqueezy (Web) → [À CRÉER] lemonsqueezy-webhook Edge Function
                   → applyPurchaseEvent.ts [À ÉTENDRE]
                   → [EXISTANT] atomic credit functions
                   → [À CRÉER] lm_orders table + lm_customer_id sur profiles
```

---

## 2. Fichiers à modifier / créer

### Groupe A — Backend (Supabase Edge Functions)

#### `supabase/functions/lemonsqueezy-webhook/index.ts` — CRÉER
- Point d'entrée webhook LS : `POST /lemonsqueezy-webhook`
- Valide signature HMAC-SHA256 (`X-Signature` header)
- Route vers handlers par `event_name`
- Idempotence : vérifie `lm_orders` avant traitement
- Appelle `applyPurchaseEvent()` avec `provider: 'lemonsqueezy'`

#### `supabase/functions/_shared/lemonsqueezyClient.ts` — CRÉER
- HMAC-SHA256 validation : `validateLemonSqueezySignature(body, sig, secret)`
- Product SKU → tier mapping : `getLSTierFromVariantId(variantId)`
- Boost pack lookup : `getLSBoostFromVariantId(variantId)`
- Optionnel : API client pour refund via LS REST API

#### `supabase/functions/_shared/applyPurchaseEvent.ts` — MODIFIER
- Ajouter `provider: 'revenuecat' | 'lemonsqueezy'` au type d'événement
- Ajouter les event types LS (`order_created`, `subscription_payment_success`, etc.)
- Mapping LS event types → actions business identiques à RevenueCat
- **CONTRAINTE : ne pas casser le path RevenueCat existant**

#### `supabase/functions/_shared/creditAmounts.ts` — MODIFIER (minime)
- Ajouter `LS_VARIANT_IDS` mapping (variantId → tier/boost) — à remplir après création dashboard LS
- **CONTRAINTE : SUBSCRIPTION_CREDITS, BOOST_CREDITS, TRIAL_CREDITS inchangés**

---

### Groupe B — Database Migrations

#### Migration 1 : `supabase/migrations/20260606001_lm_orders.sql` — CRÉER
- Table `lm_orders` (audit log payments LS)
- Table `lm_subscriptions` (état abonnement LS)
- Voir §3 pour schéma détaillé

#### Migration 2 : `supabase/migrations/20260606002_lm_customer_id.sql` — CRÉER
- Colonne `lemonsqueezy_customer_id TEXT` sur `profiles`
- Index pour lookup rapide par customer_id

---

### Groupe C — Frontend

#### `src/lib/lemonsqueezy.ts` — CRÉER
- `getLSCheckoutUrl(tier, billingCycle, userId)` → URL de checkout LS avec prefill email
- `getLSBoostCheckoutUrl(boostSku, userId)` → URL checkout one-time boost

#### `src/pages/Plans.tsx` — MODIFIER
- Importer `getClientPlatform()` et `getLSCheckoutUrl()`
- CTA onClick: `if (platform === 'web') → window.location.href = getLSCheckoutUrl(...)` 
- Sinon (mobile): conserver le toast "Coming Soon" ou path RevenueCat futur
- **Contrainte : ne pas toucher la logique de prices, plans, billingCycle**

#### `src/pages/BillingPage.tsx` — MODIFIER (minime)
- Afficher l'état d'abonnement LS si `lemonsqueezy_customer_id` est présent
- Masquer le bouton "Restore Purchases" pour les utilisateurs web (mobile-only)
- **Contrainte : ne pas toucher la logique RC**

---

### Groupe D — Fichiers NON TOUCHÉS (confirmé)

Voir §14 Do-not-touch list.

---

## 3. DB tables / columns nécessaires

### 3.1 — Table `lm_orders` (NOUVELLE)

```sql
CREATE TABLE public.lm_orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lm_order_id      TEXT UNIQUE NOT NULL,          -- LS order_id (idempotency key)
  lm_subscription_id TEXT,                         -- LS subscription_id si abonnement
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_sku      TEXT NOT NULL,                  -- 'essential_monthly', 'boost_xl', etc.
  event_type       TEXT NOT NULL,                  -- 'order_created', 'subscription_payment_success', etc.
  status           TEXT NOT NULL DEFAULT 'pending' -- 'pending' | 'completed' | 'failed' | 'refunded'
                   CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  amount_cents     INTEGER,                        -- Montant payé en centimes (€)
  currency         TEXT DEFAULT 'EUR',
  credits_granted  INTEGER DEFAULT 0,
  credits_revoked  INTEGER DEFAULT 0,
  raw_payload      JSONB DEFAULT '{}',             -- Full LS event payload (audit)
  idempotency_key  TEXT UNIQUE,                    -- lm_order_id + event_type (prevents duplicate events)
  processed_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour lookup rapide
CREATE INDEX idx_lm_orders_user_id ON public.lm_orders(user_id);
CREATE INDEX idx_lm_orders_lm_order_id ON public.lm_orders(lm_order_id);

-- RLS : lecture admin seulement (pas de SELECT public)
ALTER TABLE public.lm_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only" ON public.lm_orders
  USING (auth.uid() IN (SELECT id FROM public.profiles WHERE subscription_status = 'elite'));
```

### 3.2 — Table `lm_subscriptions` (NOUVELLE)

```sql
CREATE TABLE public.lm_subscriptions (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lm_subscription_id    TEXT UNIQUE NOT NULL,     -- LS subscription_id
  user_id               UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier                  TEXT NOT NULL,             -- 'essential' | 'pro' | 'elite'
  billing_period        TEXT NOT NULL,             -- 'monthly' | 'yearly'
  status                TEXT NOT NULL,             -- 'active' | 'cancelled' | 'expired' | 'paused'
  current_period_start  TIMESTAMPTZ,
  current_period_end    TIMESTAMPTZ,
  trial_ends_at         TIMESTAMPTZ,
  cancelled_at          TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 3.3 — Colonne `lemonsqueezy_customer_id` sur `profiles` (EXISTANT MODIFIÉ)

```sql
ALTER TABLE public.profiles 
  ADD COLUMN lemonsqueezy_customer_id TEXT;

CREATE INDEX idx_profiles_lm_customer_id 
  ON public.profiles(lemonsqueezy_customer_id) 
  WHERE lemonsqueezy_customer_id IS NOT NULL;
```

### 3.4 — Tables existantes suffisantes (aucune modification)

| Table | Usage Sprint 2 | Statut |
|-------|---------------|--------|
| `credit_transactions` | Log déductions/remboursements | ✅ suffisant |
| `profiles.credits` | Balance utilisateur | ✅ suffisant |
| `profiles.subscription_status` | Statut plan | ✅ suffisant (enum supporte 'essential', 'elite', 'trialing') |
| `profiles.boost_credits` | Crédits boosts cumulés | ✅ suffisant |
| `profiles.billing_grace_period_until` | Délai BILLING_ISSUE | ✅ suffisant |
| `profiles.yearly_bonus_*_pending` | Bonus annuels | ✅ suffisant |
| `profiles.has_successful_charge` | Gate premier paiement | ✅ suffisant |
| `deduct_credits_atomic()` | Déduction sécurisée | ✅ suffisant |
| `refund_credits_atomic()` | Remboursement sécurisé | ✅ suffisant |

---

## 4. Secrets / env vars nécessaires

### À créer dans Supabase Dashboard → Edge Functions → Secrets

| Variable | Description | Source |
|----------|-------------|--------|
| `LEMONSQUEEZY_WEBHOOK_SECRET` | Secret partagé pour HMAC-SHA256 | LS Dashboard → Webhooks |
| `LEMONSQUEEZY_API_KEY` | API Key pour appels REST LS (refunds, lookup) | LS Dashboard → API Keys |
| `LEMONSQUEEZY_STORE_ID` | ID du store LS | LS Dashboard → Store |

### Variables existantes — INCHANGÉES

| Variable | Statut |
|----------|--------|
| `REVENUECAT_WEBHOOK_SECRET` | ✅ Conserver tel quel |
| `SUPABASE_URL` | ✅ Conserver |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ Conserver |
| Toutes autres variables existantes | ✅ Inchangées |

### Variables frontend (`.env` / Vite)

| Variable | Description |
|----------|-------------|
| `VITE_LEMONSQUEEZY_CHECKOUT_URL_ESSENTIAL_MONTHLY` | URL checkout LS par variant |
| `VITE_LEMONSQUEEZY_CHECKOUT_URL_ESSENTIAL_YEARLY` | URL checkout LS par variant |
| `VITE_LEMONSQUEEZY_CHECKOUT_URL_PRO_MONTHLY` | URL checkout LS par variant |
| `VITE_LEMONSQUEEZY_CHECKOUT_URL_ELITE_MONTHLY` | URL checkout LS par variant |
| `VITE_LEMONSQUEEZY_CHECKOUT_URL_BOOST_S` through `_BOOST_XXL` | Boost one-time URLs |

**Pourquoi des URLs par variant au lieu d'une URL générique ?**
LemonSqueezy génère une URL de checkout unique par variant. Le prefill email (`checkout[email]=...`) + `checkout[custom][user_id]=...` sont ajoutés dynamiquement en query params.

---

## 5. LemonSqueezy product / variant mapping

### Produits à créer dans le LS Dashboard (sandbox d'abord)

#### Subscriptions (recurring)

| LS Product Name | LS Variant | Tier | Billing | Prix |
|----------------|-----------|------|---------|------|
| GlowRate Essential | essential_monthly | essential | monthly | €9.99/mo |
| GlowRate Essential | essential_yearly  | essential | yearly  | €119.99/yr |
| GlowRate Pro       | pro_monthly       | pro        | monthly | €15.99/mo |
| GlowRate Elite     | elite_monthly     | elite      | monthly | €29.99/mo |

#### One-time (boost credit packs)

| LS Product Name | LS Variant | SKU | Prix | Crédits |
|----------------|-----------|-----|------|---------|
| Credit Boost S  | boost_s   | boost_s   | €2.99 | 80 cr |
| Credit Boost M  | boost_m   | boost_m   | €5.99 | 200 cr |
| Credit Boost L  | boost_l   | boost_l   | €9.99 | 400 cr |
| Credit Boost XL | boost_xl  | boost_xl  | €15.99 | 650 cr |
| Credit Boost XXL | boost_xxl | boost_xxl | €27.99 | 1250 cr |

### Mapping côté code (`_shared/lemonsqueezyClient.ts`)

```typescript
// Sera rempli APRÈS création des produits dans LS Dashboard
// Les IDs numériques sont assignés par LS (ex: variant_id: 123456)
export const LS_VARIANT_MAP: Record<string, { tier?: string; boost?: string; billing?: string }> = {
  // Subscriptions
  '<essential_monthly_variant_id>': { tier: 'essential', billing: 'monthly' },
  '<essential_yearly_variant_id>':  { tier: 'essential', billing: 'yearly'  },
  '<pro_monthly_variant_id>':       { tier: 'pro',       billing: 'monthly' },
  '<elite_monthly_variant_id>':     { tier: 'elite',     billing: 'monthly' },
  // Boost packs (one-time)
  '<boost_s_variant_id>':   { boost: 'S'   },
  '<boost_m_variant_id>':   { boost: 'M'   },
  '<boost_l_variant_id>':   { boost: 'L'   },
  '<boost_xl_variant_id>':  { boost: 'XL'  },
  '<boost_xxl_variant_id>': { boost: 'XXL' },
};
```

**Dépendance bloquante** : Les variant IDs ne peuvent pas être connus avant la création dans LS Dashboard (sandbox). Cette étape doit précéder le déploiement.

---

## 6. Webhook event mapping

### 6.1 — Events LS → Actions business

| LS Event Name | RevenueCat Équivalent | Action |
|--------------|----------------------|--------|
| `order_created` | `INITIAL_PURCHASE` (one-time) | Boost pack → add credits |
| `subscription_created` | `INITIAL_PURCHASE` (sub) | Set plan + credits + bonus pending |
| `subscription_payment_success` | `RENEWAL` | Renouvellement → reset credits mensuel |
| `subscription_payment_failed` | `BILLING_ISSUE` | Grace period 3 jours |
| `subscription_payment_recovered` | `UNCANCELLATION` | Clear grace period |
| `subscription_cancelled` | `CANCELLATION` | Access until period end, no credit change |
| `subscription_expired` | `EXPIRATION` | Set freemium, clear subscription fields |
| `subscription_updated` | `PRODUCT_CHANGE` | Upgrade/downgrade tier |
| `order_refunded` | — | Reverser credits (voir §8) |

### 6.2 — Événements ignorés (log only, no action)

- `subscription_payment_refunded` → géré via `order_refunded`
- `license_key_created` → non utilisé (pas de license delivery)
- `subscription_paused` → retourner 200, logger, ne pas agir (cas rare)

### 6.3 — Payload LS (structure clé)

```typescript
// Champs critiques dans le payload LS webhook
interface LSWebhookPayload {
  meta: {
    event_name: string;          // e.g. 'subscription_created'
    custom_data?: {
      user_id: string;           // CRUCIAL: lié à Supabase auth.uid via checkout URL
    };
  };
  data: {
    id: string;                  // order_id ou subscription_id
    attributes: {
      customer_id: number;       // LS customer ID → stocker dans profiles
      variant_id: number;        // Détermine tier/boost
      status: string;
      total: number;             // En centimes
      currency: string;
      first_subscription_item?: {
        subscription_id: number;
      };
    };
  };
}
```

**Point critique**: `meta.custom_data.user_id` doit être injecté dans l'URL de checkout côté frontend :
```
https://store.lemonsqueezy.com/checkout/buy/<variant_id>?checkout[custom][user_id]=<supabase_uid>
```
Sans ce champ, le webhook ne peut pas identifier l'utilisateur.

---

## 7. Idempotency strategy

### Principe : double-protection

**Niveau 1 — `idempotency_key` dans `lm_orders`**
```
idempotency_key = lm_order_id + ':' + event_type
```
- UNIQUE constraint → INSERT échoue si événement déjà traité
- Webhook handler check avant tout traitement :
  ```typescript
  const key = `${orderId}:${eventName}`;
  const { data: existing } = await supabase
    .from('lm_orders').select('id').eq('idempotency_key', key).single();
  if (existing) return new Response('Already processed', { status: 200 });
  ```

**Niveau 2 — Transaction atomique**
```typescript
// INSERT pending FIRST
await supabase.from('lm_orders').insert({ ..., status: 'pending', idempotency_key: key });
// THEN apply business logic
await applyPurchaseEvent(eventType, userId, tier, credits);
// THEN update to completed
await supabase.from('lm_orders').update({ status: 'completed' }).eq('idempotency_key', key);
```
Si le serveur crash entre INSERT pending et UPDATE completed → réception du webhook une 2ème fois → `idempotency_key` déjà en base → 200 sans double-crédit.

**Niveau 3 — `deduct_credits_atomic()` déjà atomique**
La fonction SQL existante utilise `SELECT FOR UPDATE`. Si deux webhooks arrivent simultanément, le second attend la fin du premier.

### Cas edge
| Scénario | Protection |
|----------|-----------|
| Webhook reçu 2× (LS retry) | `idempotency_key` UNIQUE → second ignoré |
| Crash après INSERT pending | Réception 2× → déjà en base → ignoré |
| `subscription_payment_success` + `subscription_created` même jour | `event_type` différent → 2 entrées distinctes, actions distinctes |
| Race condition (2 webhooks simultanés) | INSERT UNIQUE échoue pour le second → 200 |

---

## 8. Refund / chargeback strategy

### 8.1 — One-time boost refund (`order_refunded`)

**Règle** : Reverser les crédits accordés, CAPÉ au solde actuel (pas de balance négative).

```
crédits à reverser = MIN(credits_granted, profil.credits)
```

Implementation : utiliser `refund_credits_atomic()` existant avec `amount = MIN(credits_granted, current_balance)`.

Audit : enregistrer dans `lm_orders` → `status: 'refunded'` + `credits_revoked: N`.

### 8.2 — Subscription refund

**Règle** :
1. Révoquer l'accès immédiatement (set `subscription_status = 'freemium'`)
2. Reverser les crédits accordés depuis le dernier billing cycle (capé au solde actuel)
3. Effacer `billing_grace_period_until` et `yearly_bonus_*_pending`
4. Mettre à jour `lm_subscriptions.status = 'refunded'`

**Cas pro-rata** : LS ne pro-rate pas les remboursements automatiquement. Si l'utilisateur a payé 30 jours et remboursé à J+15, on révoque tout (pas de crédit pro-rata).

### 8.3 — Chargeback (dispute bank)

LemonSqueezy gère les chargebacks côté MoR (Merchant of Record). Ils enverront un `order_refunded` event au résultat du dispute. Même traitement que §8.1/8.2.

Ajout : setter `profiles.is_blocked = true` si chargeback détecté (champ existant). Admin peut débloquer manuellement.

### 8.4 — Cas limite : utilisateur a dépensé plus que le remboursement

```
Crédits accordés: 400 (Essential monthly)
Crédits dépensés: 350
Crédits restants: 50
Remboursement demandé: 400

→ Reverser: MIN(400, 50) = 50
→ Balance finale: 0 (pas négatif)
→ L'utilisateur a "utilisé" 350 crédits sans payer — ACCEPTABLE pour Sprint 2 MVP
→ Amélioration future: flag utilisateur à haut risque après 2+ remboursements
```

---

## 9. Credit allocation rules

### Source de vérité : `supabase/functions/_shared/creditAmounts.ts`

| Événement | Crédits | Règle |
|-----------|---------|-------|
| `subscription_created` Essential | 400 | `SUBSCRIPTION_CREDITS.essential` |
| `subscription_created` Pro | 650 | `SUBSCRIPTION_CREDITS.pro` |
| `subscription_created` Elite | 1250 | `SUBSCRIPTION_CREDITS.elite` |
| `subscription_payment_success` | = tier amount | Reset to plan amount (not cumulative) |
| `order_created` Boost S | +80 | `BOOST_CREDITS.S` (additive, no reset) |
| `order_created` Boost M | +200 | `BOOST_CREDITS.M` |
| `order_created` Boost L | +400 | `BOOST_CREDITS.L` |
| `order_created` Boost XL | +650 | `BOOST_CREDITS.XL` |
| `order_created` Boost XXL | +1250 | `BOOST_CREDITS.XXL` |

### Yearly bonus (Essential Yearly, Pro Yearly, Elite Yearly)
Inchangé par rapport au système RC : `yearly_bonus_j8_pending` + `yearly_bonus_j15_pending` distribués par cron existant.

### Trial credits (Essential Yearly uniquement)
**⚠️ Question bloquante Q3** — voir §16. Sur mobile (RC), `TRIAL_CREDITS = 120`. Sur web (LS), comportement à définir.

### Règle gate `has_successful_charge`
Setter `has_successful_charge = true` lors du premier `subscription_payment_success` ou `order_created` (boost). Gate le yearly bonus distribution (inchangé).

### Règle `is_blocked`
Si `profiles.is_blocked = true`, refuser le traitement du webhook et retourner 200 (ne pas accorder de crédits). Logger l'événement.

---

## 10. Subscription plan mapping

### Mapping tier → subscription_status (champ `profiles`)

| LemonSqueezy tier | subscription_status | Valeur dans l'enum |
|------------------|--------------------|--------------------|
| essential (monthly ou yearly) | `essential` | ✅ déjà dans l'enum |
| pro (monthly) | `pro` | ✅ déjà dans l'enum |
| elite (monthly) | `elite` | ✅ déjà dans l'enum |
| refund / expiration | `freemium` | ✅ déjà dans l'enum |
| billing_issue + grace | `trialing` (temporaire) | ✅ déjà dans l'enum |

**Note**: L'enum `subscription_status` contient déjà tous les états nécessaires. Aucune migration d'enum requise.

### Mapping credits_included_per_month (champ `profiles`)

| Tier | credits_included_per_month |
|------|--------------------------|
| essential | 400 |
| pro | 650 |
| elite | 1250 |
| freemium | 0 |

Ce champ est mis à jour lors de chaque `subscription_created` et `subscription_updated`.

---

## 11. Platform detection strategy

### Logique de routing payment (frontend)

```typescript
// src/lib/platform.ts — EXISTANT, non modifié
export function getClientPlatform(): 'ios' | 'android' | 'web' { ... }

// src/lib/lemonsqueezy.ts — NOUVEAU
export function getLSCheckoutUrl(tier: string, billing: string, userId: string, email?: string): string {
  const baseUrl = getVariantCheckoutUrl(tier, billing); // env var lookup
  const params = new URLSearchParams({
    'checkout[custom][user_id]': userId,
    ...(email ? { 'checkout[email]': email } : {}),
  });
  return `${baseUrl}?${params.toString()}`;
}

// Plans.tsx — modifier le onClick CTA uniquement
const platform = getClientPlatform();
onClick={() => {
  if (platform === 'web') {
    const url = getLSCheckoutUrl(plan.tier, billingCycle, userId, userEmail);
    window.location.href = url;  // Redirect to LS checkout (new tab ou même onglet)
  } else {
    // Mobile: RevenueCat path (futur) ou toast informatif
    toast.info(t('plans.useNativeApp') || 'Use the mobile app to subscribe');
  }
}}
```

### Règles d'accès par plateforme

| Feature | Web (LS) | Mobile iOS/Android (RC) |
|---------|---------|------------------------|
| Subscribe to plan | ✅ LemonSqueezy checkout | ✅ RevenueCat (existant) |
| Buy boost pack | ✅ LemonSqueezy checkout | ✅ RevenueCat (existant) |
| Restore purchases | ❌ Non applicable | ✅ recover-purchase Edge Fn |
| Manage subscription | ✅ LS Customer Portal URL | ✅ App Store / Play Store |
| Trial (Essential Yearly) | ⚠️ Q3 — voir §16 | ✅ 7 jours via RC |

---

## 12. Security checklist

### 🔴 CRITIQUE — Webhook validation

- [ ] Valider `X-Signature` AVANT tout traitement (HMAC-SHA256 avec `LEMONSQUEEZY_WEBHOOK_SECRET`)
- [ ] Utiliser `crypto.timingSafeEqual()` pour la comparaison (pas de `===` — timing attack)
- [ ] Rejeter les requêtes sans signature avec 401 (fail-closed, pattern identique à rc-webhook)
- [ ] Valider `Content-Type: application/json`
- [ ] Logger toute signature invalide (potentiel scan)

### 🔴 CRITIQUE — User ID binding

- [ ] `meta.custom_data.user_id` DOIT être présent et valide (UUID format check)
- [ ] Vérifier que l'utilisateur existe dans `profiles` avant tout crédit
- [ ] Ne jamais faire confiance à `meta.custom_data.user_id` seul — vérifier aussi `lemonsqueezy_customer_id`
- [ ] Si `custom_data.user_id` absent → rejeter l'événement et alerter (Sentry)

### 🔴 CRITIQUE — Idempotency (voir §7)

- [ ] Vérifier `idempotency_key` en base AVANT tout traitement de crédit
- [ ] INSERT pending AVANT d'accorder les crédits

### 🟡 MOYEN — Credits granting

- [ ] Toujours utiliser `refund_credits_atomic()` pour les remboursements (jamais UPDATE direct)
- [ ] Vérifier `is_blocked` avant d'accorder des crédits
- [ ] Logguer chaque opération dans `credit_transactions` (déjà le cas avec les fonctions atomiques)
- [ ] Valider que `variant_id` est connu dans `LS_VARIANT_MAP` — sinon rejeter (attaque par variant inconnu)

### 🟡 MOYEN — API Key protection

- [ ] `LEMONSQUEEZY_API_KEY` n'est accessible que côté Edge Function (jamais frontend)
- [ ] `VITE_LEMONSQUEEZY_CHECKOUT_URL_*` sont des URLs publiques (pas de secret)
- [ ] Pas de `LEMONSQUEEZY_API_KEY` dans le bundle Vite

### 🟢 FAIBLE — Cashflow protection

- [ ] Amount validation : vérifier que `total_cents` correspond au prix attendu du variant
- [ ] Alerte Sentry si montant inattendu (potentiel test de manipulation de prix)
- [ ] Rate limit sur le webhook : 100 req/minute max (Supabase Edge Functions default est suffisant)

---

## 13. Sandbox validation checklist

### Phase 1 — LS Dashboard Setup

- [ ] Créer un compte LemonSqueezy (sandbox mode)
- [ ] Créer le store "GlowRate"
- [ ] Créer les 4 produits subscription + 5 produits boost (voir §5)
- [ ] Récupérer tous les `variant_id` → remplir `LS_VARIANT_MAP`
- [ ] Configurer le webhook URL : `https://<project_ref>.supabase.co/functions/v1/lemonsqueezy-webhook`
- [ ] Copier le webhook secret → `LEMONSQUEEZY_WEBHOOK_SECRET`
- [ ] Récupérer `LEMONSQUEEZY_API_KEY` et `LEMONSQUEEZY_STORE_ID`

### Phase 2 — Backend Tests

- [ ] Déployer `lemonsqueezy-webhook` Edge Function en mode `--dry-run`
- [ ] Envoyer un `subscription_created` test depuis LS Dashboard → vérifier crédits accordés
- [ ] Envoyer un `order_created` (boost) → vérifier crédits accordés
- [ ] Envoyer le même `order_created` 2× → vérifier idempotency (2ème ignoré)
- [ ] Envoyer un `order_refunded` → vérifier crédits reversés (capé)
- [ ] Envoyer un `subscription_payment_failed` → vérifier grace period
- [ ] Envoyer un `subscription_expired` → vérifier retour freemium
- [ ] Test avec `user_id` invalide → vérifier rejet 400
- [ ] Test avec signature invalide → vérifier rejet 401
- [ ] Vérifier `lm_orders` table contient les entrées correctes

### Phase 3 — Frontend Tests

- [ ] Sur `/plans` en mode web : clic CTA Essential → redirect vers LS sandbox checkout
- [ ] Compléter le paiement sandbox → vérifier réception du webhook → crédits accordés
- [ ] Vérifier que `lemonsqueezy_customer_id` est stocké dans `profiles`
- [ ] Sur `/plans` sur mobile (simuler UA Android) : CTA affiche toast "use native app"
- [ ] Sur `/billing` : bouton "Restore Purchases" masqué pour utilisateur web (platform === 'web')

### Phase 4 — E2E Critique

- [ ] **Double checkout** : ouvrir LS checkout 2× pour le même plan → LS empêche ou notre idempotency gère
- [ ] **Webhook delay** : checkout complété → attendre 30s → crédits accordés (pas de polling frontend requis)
- [ ] **Refund flow** : acheter Essential → rembourser dans LS Dashboard → vérifier crédits reversés
- [ ] **Plan upgrade** : Essential → Pro → vérifier `subscription_updated` appliqué correctement

---

## 14. Do-not-touch list

**ABSOLU — jamais modifier dans Sprint 2 :**
- `supabase/functions/_shared/aiClient.ts` — god module (4481 lignes)
- `supabase/functions/_shared/goldenMasterPrompt.ts` — god module
- `supabase/functions/_shared/universalMatrix.ts` — god module
- `supabase/functions/enhance-image/index.ts` — god module
- `supabase/functions/analyze-image/` — production, ne pas toucher
- `supabase/functions/rc-webhook/` — RevenueCat path intact
- `supabase/functions/_shared/signatureBlend.ts` / `faithfulEngine.ts` / `creativeEngine.ts`
- Sprint 1A / 1B — fichiers déjà committés
- Capacitor / mobile app code
- `src/components/HeroSection.tsx`
- `src/hooks/useAuth.tsx` (consommer seulement)
- Système de scoring quantum
- Telegram handler

**Autorisé Sprint 2 (uniquement) :**
- `supabase/functions/_shared/applyPurchaseEvent.ts` — ÉTENDRE seulement (provider param)
- `supabase/functions/_shared/creditAmounts.ts` — AJOUTER `LS_VARIANT_MAP` seulement
- `src/pages/Plans.tsx` — MODIFIER onClick CTA seulement (pas de logique plans)
- `src/pages/BillingPage.tsx` — MODIFIER affichage web/mobile seulement

---

## 15. Estimation réaliste

| Tâche | Complexité | Temps estimé |
|-------|-----------|-------------|
| Setup LS Dashboard (sandbox) | Externe | 1-2h (manuel) |
| Migration `lm_orders` + `lm_subscriptions` | Simple | 30 min |
| Migration `lemonsqueezy_customer_id` | Trivial | 10 min |
| `_shared/lemonsqueezyClient.ts` (HMAC + mapping) | Moyen | 1h |
| `lemonsqueezy-webhook/index.ts` | Complexe | 3-4h |
| `applyPurchaseEvent.ts` extension | Moyen | 1h |
| `creditAmounts.ts` — LS_VARIANT_MAP | Simple | 30 min (après IDs connus) |
| `src/lib/lemonsqueezy.ts` | Simple | 30 min |
| `Plans.tsx` — onClick CTA web/mobile | Simple | 30 min |
| `BillingPage.tsx` — platform-aware | Simple | 20 min |
| Tests backend sandbox (Phase 2) | Moyen | 2-3h |
| Tests frontend sandbox (Phase 3+4) | Moyen | 2h |
| **TOTAL sans setup LS dashboard** | | **~12-14h** |
| **TOTAL avec setup + validation** | | **~15-17h (2 sessions)** |

**Dépendance critique** : Impossible de remplir `LS_VARIANT_MAP` sans avoir créé les produits dans LS Dashboard. Setup LS Dashboard est un prérequis bloquant qui doit précéder toute implémentation.

---

## 16. Questions Bloquantes

### Q1 — LemonSqueezy Dashboard : compte existant ?

**Contexte**: `LS_VARIANT_MAP`, les URLs de checkout, `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID` et `LEMONSQUEEZY_WEBHOOK_SECRET` ne peuvent être connus qu'après création dans le dashboard LS.

**Question**: As-tu déjà un compte LemonSqueezy avec les produits créés (ou un sandbox configuré) ? Ou cette configuration dashboard fait-elle partie du scope Sprint 2 ?

**Impact sur l'implémentation** : Si non-existant, la phase de développement code peut commencer avec des placeholders, mais aucun test E2E n't est possible avant le setup dashboard.

---

### Q2 — Redirect vs overlay checkout

**Contexte**: LemonSqueezy propose 2 modes de checkout :
- **Redirect** : `window.location.href = checkoutUrl` — l'utilisateur quitte l'app, revient après paiement
- **Overlay** : injection d'un `<script>` LS + `<a href="..." class="lemonsqueezy-button">` — checkout dans une modale

**Recommandation** : Redirect est plus simple, plus fiable sur mobile web, et ne nécessite pas d'injection de script tiers dans le bundle.

**Question** : Valides-tu le mode **redirect** pour Sprint 2 ? (Overlay peut être Sprint 3 si désiré)

---

### Q3 — Trial credits sur web (Essential Yearly)

**Contexte** : Sur mobile via RevenueCat, Essential Yearly déclenche `TRIAL_CREDITS = 120` crédits additionnels les 7 premiers jours. Sur web via LemonSqueezy, il n'y a pas de mécanisme de "trial" natif — l'utilisateur paye directement.

**Options** :
- **Option A** : Pas de trial crédits sur web. Essential Yearly web = 400 cr/mois + yearly bonus. Simple.
- **Option B** : Accorder 120 crédits "welcome" sur `subscription_created` Essential Yearly web (décision business, pas technique).

**Question** : Valides-tu **Option A** pour Sprint 2 (no trial sur web) ? Option B peut être ajouté en 1 ligne dans `applyPurchaseEvent.ts` si tu changes d'avis.

---

### Q4 — Refund crédit reversal : politique exacte

**Contexte** : Si un utilisateur achète Essential (400 cr) et les dépense tous en 2 jours avant de rembourser, on ne peut reverser que MIN(400, 0) = 0 crédits. L'utilisateur a utilisé le service gratuitement.

**Options** :
- **Option A** : Reverser seulement ce qui reste (MIN). Simple, pas de balance négative.
- **Option B** : Permettre balance négative (ex: -350 crédits). L'utilisateur doit "rembourser" en achetant des crédits.
- **Option C** : Bloquer le compte (`is_blocked = true`) si refund après utilisation totale.

**Recommandation** : Option A pour Sprint 2 (simple, pas de complexité juridique), Option C en flag admin pour les cas abusifs (déjà possible avec `is_blocked`).

**Question** : Confirmes-tu **Option A** pour Sprint 2 ?

---

## ÉTAT PRE-COMPLIANCE

```
[ ] Q1 — LS Dashboard existant ou à créer ? → RÉPONSE REQUISE
[ ] Q2 — Mode checkout : redirect validé ? → RÉPONSE REQUISE
[ ] Q3 — Trial crédits web : Option A (no trial) validé ? → RÉPONSE REQUISE
[ ] Q4 — Refund policy : Option A (MIN, pas négatif) validé ? → RÉPONSE REQUISE

→ Aucun code avant réponses + GO explicite.
```

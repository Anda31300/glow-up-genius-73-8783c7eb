# PRE-COMPLIANCE ADDENDUM — Sprint 2: Payment Web / LemonSqueezy
**Date:** 2026-06-06
**Addendum to:** `PRE_COMPLIANCE_WEB_SPRINT2_2026-06-06.md`
**Scope:** Dashboard setup · Billing variants · Architecture Option B · Final scope
**Status:** PRE-COMPLIANCE ONLY — No code. No commit. No deploy.

---

## A. LemonSqueezy Dashboard Setup Steps

### Prérequis
- Compte bancaire / Stripe Connect LS (pour recevoir les paiements)
- Email professionnel GlowRate
- IBAN ou compte US pour les payouts

### Étapes (sandbox d'abord, production après validation)

**Étape 1 — Compte**
1. Créer un compte sur `app.lemonsqueezy.com`
2. Compléter le KYC business (nom, adresse, pays)
3. Dans **Settings → Tax** : activer le mode MoR (Merchant of Record) — LS gère la TVA EU automatiquement

**Étape 2 — Store**
1. Créer un Store : `GlowRate`
2. URL du store : `glowrate.lemonsqueezy.com` (ou custom domain futur)
3. Dans **Settings → Store** : activer **Test Mode** (sandbox complet, cartes de test Stripe disponibles)

**Étape 3 — Billing variants (voir §B)**
- Créer les 9 variants listés dans §B
- Pour chaque variant : noter le **Variant ID** numérique affiché dans l'URL du dashboard

**Étape 4 — Webhook**
1. Aller dans **Settings → Webhooks** → `+ Add endpoint`
2. URL : `https://<project_ref>.supabase.co/functions/v1/lemonsqueezy-webhook`
3. Events à activer (cocher exactement ces 8) :
   - `order_created`
   - `order_refunded`
   - `subscription_created`
   - `subscription_updated`
   - `subscription_payment_success`
   - `subscription_payment_failed`
   - `subscription_payment_recovered`
   - `subscription_expired`
4. Copier le **Signing Secret** généré → sera `LEMONSQUEEZY_WEBHOOK_SECRET`

**Étape 5 — API Key**
1. **Settings → API** → `+ New API Key`
2. Nom : `glow-rate-backend`
3. Scope : Read + Write (pour refunds et lookups futurs)
4. Copier → sera `LEMONSQUEEZY_API_KEY`
5. Copier le **Store ID** affiché dans Settings → General → sera `LEMONSQUEEZY_STORE_ID`

---

## B. Billing Variants à créer

> Terminologie correcte : dans GlowRate, les entités Lemon Squeezy sont des **billing variants** (checkout variants), pas des produits e-commerce physiques.

### Subscriptions récurrentes (4 variants)

| Variant Name | Type | Prix | Fréquence | SKU interne |
|-------------|------|------|-----------|-------------|
| GlowRate Essential Monthly | Subscription | €9.99/mois  | Monthly | `essential_monthly` |
| GlowRate Essential Yearly  | Subscription | €119.99/an  | Yearly  | `essential_yearly`  |
| GlowRate Pro Monthly       | Subscription | €15.99/mois | Monthly | `pro_monthly`       |
| GlowRate Elite Monthly     | Subscription | €29.99/mois | Monthly | `elite_monthly`     |

> **⚠️ Elite pricing non confirmé** — ne pas créer le variant Elite avant confirmation du prix.

### Credit boost packs — one-time (5 variants)

| Variant Name | Type | Prix | Crédits | SKU interne |
|-------------|------|------|---------|-------------|
| Credit Boost S   | Single payment | €2.99  | 80 cr   | `boost_s`   |
| Credit Boost M   | Single payment | €5.99  | 200 cr  | `boost_m`   |
| Credit Boost L   | Single payment | €9.99  | 400 cr  | `boost_l`   |
| Credit Boost XL  | Single payment | €15.99 | 650 cr  | `boost_xl`  |
| Credit Boost XXL | Single payment | €27.99 | 1250 cr | `boost_xxl` |

### Après création : collecter les IDs

Pour chaque variant créé, noter son **Variant ID** numérique. Ces IDs sont des entiers (ex: `123456`), visibles dans l'URL du dashboard LS au format :
```
https://app.lemonsqueezy.com/products/XXXXX/variants/[VARIANT_ID]
```

Ces IDs alimenteront les secrets Supabase `LEMONSQUEEZY_VARIANT_*` (voir §C).

---

## C. Architecture — Option B validée : `create-checkout` Edge Function

### Décision : Option B retenue

| Critère | Option A (VITE env vars) | Option B (Edge Function) |
|---------|------------------------|------------------------|
| Variant IDs | Exposés dans bundle frontend | Backend-only (Supabase secrets) |
| Email prefill | Client-fourni (falsifiable) | Serveur-side depuis `auth.users` |
| SKU validation | Côté client (contournable) | Côté serveur (enforcement garanti) |
| Migration future LS → Stripe | Modifier N env vars + redeploy | Modifier 1 Edge Function |
| Règles business (déjà abonné, bloqué) | Impossibles côté client | Triviales côté serveur |
| Complexité | Simple | +1 Edge Function |

**Option B est la bonne architecture pour Sprint 2.**

### Spec `create-checkout` Edge Function

```
POST /functions/v1/create-checkout
Authorization: Bearer <supabase_user_jwt>   ← authentification obligatoire
Content-Type: application/json
Body: { "sku": "essential_monthly" }        ← un SKU parmi les 9 autorisés

→ 200 OK:     { "checkout_url": "https://store.lemonsqueezy.com/checkout/buy/..." }
→ 400:        { "error": "INVALID_SKU" }
→ 401:        { "error": "UNAUTHORIZED" }
→ 409:        { "error": "ALREADY_ON_PLAN" }   (déjà abonné au même plan)
→ 500:        { "error": "CHECKOUT_CREATION_FAILED" }
```

**Logique interne :**
1. Vérifier JWT → extraire `user_id` + `email` depuis `auth.users`
2. Valider que `sku` ∈ `ALLOWED_SKUS` (whitelist hardcodée)
3. Si SKU subscription : vérifier `profiles.subscription_status` — refuser si déjà sur ce plan
4. Vérifier `profiles.is_blocked` — refuser si bloqué
5. Résoudre `variant_id` : `Deno.env.get('LEMONSQUEEZY_VARIANT_' + sku.toUpperCase())`
6. Construire URL : `https://store.lemonsqueezy.com/checkout/buy/{variant_id}?checkout[custom][user_id]={user_id}&checkout[email]={email}`
7. Retourner `{ checkout_url }`

**Frontend Plans.tsx (pattern, pas code final) :**
```
onClick (web path) :
  → invoke('create-checkout', { body: { sku: `${tier}_${billing}` } })
  → si checkout_url → window.location.href = checkout_url
  → si erreur → toast.error(message)
```

### Mise à jour de la liste des env vars

**Retirer (Option A supprimée) :**
```
# Ces variables N'EXISTENT PLUS dans Sprint 2
VITE_LEMONSQUEEZY_CHECKOUT_URL_ESSENTIAL_MONTHLY  ← supprimé
VITE_LEMONSQUEEZY_CHECKOUT_URL_*                  ← tous supprimés (9 variables)
```

**Ajouter (backend Supabase Edge Function secrets) :**
```
LEMONSQUEEZY_WEBHOOK_SECRET         ← inchangé (webhook validation HMAC)
LEMONSQUEEZY_API_KEY                ← inchangé
LEMONSQUEEZY_STORE_ID               ← inchangé

# Variant IDs (à remplir après setup dashboard LS)
LEMONSQUEEZY_VARIANT_ESSENTIAL_MONTHLY   = <variant_id>
LEMONSQUEEZY_VARIANT_ESSENTIAL_YEARLY    = <variant_id>
LEMONSQUEEZY_VARIANT_PRO_MONTHLY         = <variant_id>
LEMONSQUEEZY_VARIANT_ELITE_MONTHLY       = <variant_id>  ← après confirmation prix
LEMONSQUEEZY_VARIANT_BOOST_S             = <variant_id>
LEMONSQUEEZY_VARIANT_BOOST_M             = <variant_id>
LEMONSQUEEZY_VARIANT_BOOST_L             = <variant_id>
LEMONSQUEEZY_VARIANT_BOOST_XL            = <variant_id>
LEMONSQUEEZY_VARIANT_BOOST_XXL           = <variant_id>
```

**Total secrets backend :** 12 (3 existants + 9 variant IDs)
**Secrets frontend :** 0 (aucune variable VITE_ liée à LS)

---

## D. Trial / Free Entry on Web — Clarification

**Décision actuelle :**
- Lemon Squeezy = paid checkout only (aucun "trial" LS natif en Sprint 2)
- Logique free credits / welcome credits GlowRate existante = **inchangée, préservée**
- Les utilisateurs web peuvent tester l'app avant paiement via les crédits d'onboarding existants
- `TRIAL_CREDITS = 120` dans `creditAmounts.ts` = inchangé (mobile RC seulement pour l'instant)

**Formulation officielle Sprint 2 :**
> Do not implement LemonSqueezy native trial in Sprint 2. Preserve existing GlowRate free credits / trial-like onboarding logic intact. No changes to `creditAmounts.ts.TRIAL_CREDITS`.

---

## E. Scope Final Sprint 2 — Après Addendum

### Fichiers à créer

| Fichier | Action | Note |
|---------|--------|------|
| `supabase/functions/create-checkout/index.ts` | CRÉER | ← remplace VITE env vars |
| `supabase/functions/lemonsqueezy-webhook/index.ts` | CRÉER | |
| `supabase/functions/_shared/lemonsqueezyClient.ts` | CRÉER | HMAC validator + SKU resolver |
| `supabase/migrations/20260606001_lm_orders.sql` | CRÉER | Table audit payments |
| `supabase/migrations/20260606002_lm_customer_id.sql` | CRÉER | Colonne profiles |

### Fichiers à modifier

| Fichier | Changement | Contrainte |
|---------|-----------|-----------|
| `supabase/functions/_shared/applyPurchaseEvent.ts` | Ajouter `provider: 'lemonsqueezy'` | Sans casser RC path |
| `supabase/functions/_shared/creditAmounts.ts` | Ajouter `ALLOWED_SKUS` whitelist | SUBSCRIPTION_CREDITS inchangé |
| `src/pages/Plans.tsx` | CTA onClick web → `invoke('create-checkout')` | Pas de logique plans/billing |
| `src/pages/BillingPage.tsx` | Masquer "Restore Purchases" si web | Pas de logique RC |

> `src/lib/lemonsqueezy.ts` — **ne plus créer**. La logique de construction d'URL est dans `create-checkout` Edge Function (backend). Le frontend invoque juste la function via supabase client standard.

### Fichiers supprimés du scope original

| Fichier | Raison |
|---------|--------|
| `src/lib/lemonsqueezy.ts` | Logique déplacée vers Edge Function |
| Variables `VITE_LEMONSQUEEZY_CHECKOUT_URL_*` | Remplacées par backend secrets |

### Do-not-touch — inchangé depuis PRE-COMPLIANCE v1

Voir section §14 du document parent. Aucun changement.

### Estimation mise à jour

| Tâche | Sprint 2 v1 | Sprint 2 v2 (Option B) |
|-------|------------|----------------------|
| `create-checkout` Edge Function | Non prévu | +1h |
| `src/lib/lemonsqueezy.ts` | 30 min | 0 (supprimé) |
| VITE env vars (9) | 15 min | 0 (supprimé) |
| Backend secrets (12) | 15 min | 15 min |
| **Delta total** | | **+45 min net** |
| **TOTAL estimé** | ~15-17h | **~16-18h** |

---

## F. Séquence de démarrage Sprint 2 (ordre obligatoire)

```
1. Confirmer le prix Elite Monthly → débloquer création variant Elite
2. Setup LS sandbox dashboard (§A)
3. Créer les 8-9 billing variants (§B)
4. Récupérer les 9 variant IDs → remplir env vars backend
5. GO implémentation (après validation user)
6. Tests sandbox (§13 document parent)
7. GO production dashboard (après validation sandbox complète)
```

**Dépendance bloquante restante :**
- **Elite pricing** — création du variant `elite_monthly` impossible avant confirmation du prix.
- Si Elite est exclu du Sprint 2 initial, les 8 autres variants peuvent être créés immédiatement.

---

## G. Questions résiduelles (non bloquantes pour démarrer)

| # | Question | Impact | Délai |
|---|----------|--------|-------|
| G1 | Prix Elite Monthly ? | Bloque création variant Elite uniquement | Avant deploy prod |
| G2 | Pro Yearly variant à créer ? (€??/yr) | Non demandé en Sprint 2 — confirmer si inclus | Avant deploy prod |
| G3 | Redirection après checkout : `/plans` (retour) ou `/billing` (confirmation) ? | UX post-paiement | Avant implémentation Plans.tsx |

---

## ÉTAT ADDENDUM

```
[✅] Q1 — Dashboard setup : inclus dans scope Sprint 2
[✅] Q2 — Redirect validé
[✅] Q3 — No LS trial / preserve GlowRate onboarding
[✅] Q4 — Refund = MIN(credits_granted, balance), pas de négatif
[✅] Architecture — Option B (create-checkout Edge Function) retenue
[⚠️] Elite pricing — non confirmé (bloque 1 variant sur 9)
[⚠️] G3 — URL redirection post-checkout — non confirmée

→ Aucun code avant GO explicite.
```

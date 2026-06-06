# PRE-COMPLIANCE — Web Sprint 1 : Web-First Foundation

**Date :** 2026-06-06  
**Scope :** Web-first foundation · PWA installability safe · SEO quick wins · Cloudflare security headers · Payment provider architecture (design only — pas de code payment en Sprint 1)  
**Mode :** PRE-COMPLIANCE uniquement — aucun code, aucun commit, aucun déploiement  
**Références :** `AUDIT_WEB_PWA_PHASE0_2026-06-06.md` · `ADDENDUM_WEB_PWA_PLAN_A_PRIME_2026-06-06.md`

---

## Périmètre Sprint 1 — Items couverts

| # | Item | Type |
|---|---|---|
| W-P0.1 | `<link rel="manifest">` dans index.html | 1 ligne |
| W-P0.2 | Service Worker ré-enregistré (minimal / safe) | Modification main.tsx + SW spec |
| W-P0.3 | `og:image` liée dans index.html | Asset + 1 ligne |
| W-P0.4 | `sitemap.xml` pages publiques | Nouveau fichier statique |
| W-P0.5 | Security headers dans Cloudflare Workers | Config wrangler.toml |
| W-P0.6 | Cookie banner RGPD + GA4 consent conditionnel | Composant React + i18n 6 langues |
| W-P0.7 | **Architecture payment adapter** | Design uniquement — aucun code en Sprint 1 |

**Exclus de Sprint 1 :** implémentation LemonSqueezy · webhook handler · Plans.tsx payment branch · DB migrations payment

---

## Règles concernées

| Règle | Source | Applicabilité |
|---|---|---|
| Zero Deconstruction | MASTER_MISSION_PROTOCOL | ✅ Tous les items sont additifs. main.tsx:161-168 = modification d'une unregister() vers register(). |
| Backward compat mobile | ADDENDUM §1 | ✅ capacitor.config.json inchangé. RevenueCat path inchangé. Mobile freeze respecté. |
| Token Shield — Grep before Read | CLAUDE.md | ✅ Appliqué — fichiers ciblés identifiés avant lecture |
| API keys NEVER logged | MEMORY.md | ✅ Applicable au futur webhook (Sprint 2) — pas de code credentials en Sprint 1 |
| Do not touch `_shared/*` | MEMORY.md | ✅ Aucun fichier `_shared` touché en Sprint 1 |
| QUARANTAINE v18.11 | MASTER_MISSION_PROTOCOL | ✅ Aucun touchpoint prompt/faithful engine |
| LOI UNICITÉ (pas de +=) | MASTER_MISSION_PROTOCOL | ✅ Non applicable (pas de fichiers prompt) |
| i18n 6 langues | MEMORY.md | ⚠️ Signal : Cookie banner = nouveau texte UI → doit couvrir en/fr/de/es/it/pt |
| RÈGLE DE VÉRACITÉ | COMPLIANCE_PROTOCOL | ✅ Aucune assertion "validé" sans preuve d'exécution |
| Approbation Explicite | MASTER_MISSION_PROTOCOL | ✅ Ce document = plan soumis avant toute implémentation |
| RGPD cookie consent | ADDENDUM §5 | ✅ GA4 conditionné sur consent avant toute activation |
| Zero Deconstruction — SW | Ajustement user | ✅ Stratégie définie : static assets uniquement, réseau-only pour tout le reste |

---

## Fichiers susceptibles d'être impactés

### Sprint 1 — Fichiers modifiés

| Fichier | Modification | Lignes estimées |
|---|---|---|
| `index.html` | +`<link rel="manifest">` · og:image URL renseignée | +2 lignes |
| `src/main.tsx:161-168` | `unregisterAll()` → `register('/sw.js')` | ~8 lignes modifiées |
| `public/sw.js` | SW minimal rewrité selon spec safe (cf. §SW) | ~40 lignes |
| `public/sitemap.xml` | Nouveau fichier | ~20 lignes |
| `wrangler.toml` | Section `[headers]` avec CSP + security headers | ~30 lignes |
| `src/components/CookieBanner.tsx` | Nouveau composant | ~80 lignes |
| `src/App.tsx` | Import + rendu `<CookieBanner />` | +3 lignes |
| `src/lib/translations/en.ts` | Clés cookie banner | +5 clés |
| `src/lib/translations/fr.ts` | Clés cookie banner | +5 clés |
| `src/lib/translations/de.ts` | Clés cookie banner | +5 clés |
| `src/lib/translations/es.ts` | Clés cookie banner | +5 clés |
| `src/lib/translations/it.ts` | Clés cookie banner | +5 clés |
| `src/lib/translations/pt.ts` | Clés cookie banner | +5 clés |

### Sprint 1 — Nouveaux fichiers

| Fichier | Type | Contenu |
|---|---|---|
| `public/og-image.png` | Asset design | Image de prévisualisation sociale (1200×630px) |
| `public/sitemap.xml` | XML statique | Pages publiques : `/`, `/plans`, `/before-after`, `/legal/privacy`, `/legal/terms` |

### Sprint 1 — Fichiers NON touchés (confirmation explicite)

```
❌ capacitor.config.json
❌ supabase/functions/_shared/*
❌ supabase/functions/enhance-image/*
❌ supabase/functions/analyze-image/*
❌ src/hooks/useCredits.tsx
❌ src/pages/Plans.tsx
❌ signatureBlend.ts, faithfulEngine.ts, goldenMasterPrompt.ts
❌ universalMatrix.ts, scoringConstants.ts, types/gemini.ts
❌ src/integrations/supabase/client.ts
❌ Tout fichier RevenueCat existant
```

---

## Risques de violation

### RV-1 — SW cache de données privées
**Signal :** main.tsx neutralisait le SW pour une raison (v15.11). La raison exacte est « éviter les problèmes de cache pendant le développement ». Si le SW est ré-enregistré sans précautions, il pourrait intercepter et cacher des réponses Supabase contenant des données utilisateur.

**Mitigation :** Stratégie de cache strictement limitée (cf. §SW spec). Network-only imposé pour tout ce qui n'est pas un asset haché statique.

**Statut :** 🔍 Signal — vérifiable à l'implémentation par inspection de la fetch handler

### RV-2 — CSP bloque des ressources légitimes
**Signal :** Ajouter des Content-Security-Policy dans Cloudflare Workers peut bloquer GA4, Supabase, Sentry ou les fonts si la whitelist est incomplète.

**Mitigation :** Inventaire des origines requises défini ci-dessous (cf. §CSP spec). Tester sur wrangler dev avant deploy.

**Statut :** 🔍 Signal — vérifiable à l'implémentation

### RV-3 — GA4 ne se charge plus après cookie banner
**Signal :** Si la condition de chargement GA4 est mal implémentée, GA4 peut être bloqué même après consentement, ou au contraire ignoré (toujours chargé).

**Mitigation :** Pattern d'implémentation défini (cf. §cookie). Tester : accept → vérifier gtag network call. Refuser → vérifier absence network call.

**Statut :** 🔍 Signal — vérifiable à l'implémentation

### RV-4 — i18n manquante pour cookie banner
**Signal :** Clés manquantes en fr/de/es/it/pt = runtime TypeScript error ou fallback silencieux.

**Mitigation :** Les 5 clés doivent être ajoutées dans les 6 fichiers de traduction simultanément.

**Statut :** 🔍 Signal — vérifiable par `tsc --noEmit`

### RV-5 — App.tsx : position CookieBanner
**Signal :** Si CookieBanner est rendu après HelmetProvider ou après les routes, il peut bloquer le rendu ou créer un flash.

**Mitigation :** CookieBanner rendu comme premier enfant de `<HelmetProvider>`, avant le `<Router>`.

**Statut :** 🔍 Signal — vérifiable visuellement

---

## Régressions potentielles

### Backend
✅ Aucun changement — enhance-image, analyze-image, supabase functions intacts.

### Frontend
⚠️ `main.tsx:161-168` — modification SW register/unregister. Risque : comportement de cache inattendu si sw.js spec incorrecte. Mitigation : stratégie SW définie précisément ci-dessous.  
⚠️ `App.tsx` — ajout CookieBanner. Risque : rendu conditionnel mal géré. Mitigation : composant autonome sans effet de bord sur routing.

### Database
✅ Aucun changement de DB en Sprint 1.

### Auth
✅ Supabase client inchangé. localStorage auth inchangé.

### i18n
⚠️ 6 fichiers de traduction modifiés. Risque : clé manquante dans une langue. Mitigation : toutes les clés ajoutées simultanément + `tsc --noEmit`.

### Analytics
⚠️ GA4 conditionné sur cookie consent. Risque : perte de tracking si le gate est trop restrictif. Mitigation : comportement défini précisément (cf. §cookie). Accepter → load immédiat. Refuser → jamais.

### SSE
✅ Aucun changement.

### Prompting
✅ Aucun changement.

### Billing
✅ Plans.tsx et useCredits inchangés. Mobile path (RevenueCat) intact. Aucun changement billing en Sprint 1.

---

## Spécification technique détaillée

### § SW — Service Worker Minimal / Safe

**Stratégie** : Cache-first pour assets statiques à hash figé. Network-only pour tout le reste.

```
CACHE — assets statiques uniquement :
  ✅ JS bundles   (/assets/*.js)   → hash figé = safe
  ✅ CSS bundles  (/assets/*.css)  → hash figé = safe
  ✅ Fonts        (/assets/*.woff2) → hash figé = safe
  ✅ Favicon, logo statique

NETWORK-ONLY — toujours fresh :
  ❌ /api/* — réponses Supabase
  ❌ *.supabase.co/* — Edge Functions + Storage
  ❌ URL signées Supabase Storage (contiennent ?token=)
  ❌ /index.html — shell applicatif (network-first avec fallback cache)
  ❌ Tout ce qui contient des données utilisateur
  ❌ Appels GA4, Sentry

STRATÉGIE index.html :
  Network-first (tente le réseau).
  Si réseau échoue → sert depuis cache (évite écran blanc offline).
  À chaque chargement réseau réussi → met à jour le cache.

UPDATE STRATEGY :
  skipWaiting() : oui (mise à jour immédiate pour éviter versions périmées)
  clients.claim() : oui
```

**Ce que le SW ne fait PAS :**
```
❌ Pas de cache des réponses API Supabase
❌ Pas de cache des images utilisateur (signées URLs)
❌ Pas de background sync
❌ Pas de push notifications (Sprint 1)
❌ Pas de precache de toutes les routes (SPA routing = 1 seul shell)
```

**Implémentation en Sprint 1 :** réécrire `public/sw.js` (~40 lignes) + modifier `main.tsx:161-168` pour `navigator.serviceWorker.register('/sw.js')`.

---

### § CSP — Origines autorisées (inventaire)

```
default-src 'self'

script-src 'self' 'unsafe-inline'
  https://www.googletagmanager.com
  https://www.google-analytics.com
  https://challenges.cloudflare.com    ← Turnstile futur (P2)

style-src 'self' 'unsafe-inline'
  https://fonts.googleapis.com

font-src 'self'
  https://fonts.gstatic.com

connect-src 'self'
  https://*.supabase.co
  https://generativelanguage.googleapis.com
  https://api.replicate.com
  https://fal.run
  https://www.google-analytics.com
  https://o*.ingest.sentry.io

img-src 'self' data: blob:
  https://*.supabase.co
  https://picsum.photos            ← mock provider Telegram test
  https://replicate.delivery
  https://storage.googleapis.com

frame-ancestors 'none'             ← anti-clickjacking
```

**Headers supplémentaires dans wrangler.toml :**
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

**Note :** camera=() bloque l'API caméra en contexte non-PWA. Sur PWA installée, getUserMedia est géré au niveau système. À tester sur W-P1.5.

---

### § Cookie — GA4 Consent Pattern

**Comportement attendu :**

```
Premier visit :
  → Banner affiché
  → GA4 NON chargé
  → Choix stocké dans localStorage ('gug-cookie-consent': 'accepted' | 'rejected')

Si 'accepted' :
  → gtag('consent', 'update', { analytics_storage: 'granted' })
  → GA4 se charge normalement

Si 'rejected' :
  → GA4 ne se charge pas
  → Aucun cookie tiers posé

Visite suivante :
  → Banner non réaffiché (consent déjà stocké)
  → GA4 respecte le choix précédent dès le mount
```

**Clés i18n requises (5 clés × 6 langues = 30 entrées) :**
```
cookie.banner.message
cookie.banner.accept
cookie.banner.reject
cookie.banner.learnMore    ← lien /legal/privacy
cookie.banner.title
```

**Contrainte design :**
- Bouton "Refuser" aussi visible que "Accepter" (RGPD dark pattern interdit)
- Pas de pré-coché, pas de "continuer = accepter"

---

### § Sitemap — Pages à indexer

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://[domaine]/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <!-- hreflang × 6 langues -->
  </url>
  <url>
    <loc>https://[domaine]/plans</loc>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://[domaine]/before-after</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://[domaine]/legal/privacy</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>https://[domaine]/legal/terms</loc>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>
```

**Pages exclues du sitemap :**
```
/auth          → noindex (page login)
/upload/*      → noindex (session privée)
/profile       → noindex
/history       → noindex
/admin/*       → noindex
```

**Note :** le domaine web définitif doit être confirmé avant génération du sitemap.

---

## § LemonSqueezy — Confirmation de couverture

Validation systématique des besoins GlowRate contre les capacités LemonSqueezy.

| Besoin GlowRate | LemonSqueezy support | Mécanisme | Status |
|---|---|---|---|
| One-time credit packs | ✅ | Products + Variants (variant = pack size) | Confirmé |
| Subscriptions (mensuel/annuel) | ✅ | Plans — recurring billing | Confirmé |
| Webhooks | ✅ | order_created · subscription_created · subscription_updated · subscription_cancelled · order_refunded | Confirmé |
| Customer portal (gérer abonnement) | ✅ | Self-service portal URL générée via API | Confirmé |
| Coupons / codes promo | ✅ | Discount codes (% ou fixe, limité ou illimité) | Confirmé |
| EU VAT automatique | ✅ | MoR — collecte + remise automatique | Confirmé |
| Invoices PDF | ✅ | Générées automatiquement par LemonSqueezy | Confirmé |
| Refund events | ✅ | `order_refunded` webhook event | Confirmé |
| Refund events → crédit reversal | ⚠️ | L'event arrive, mais la logique de reversal crédits doit être implémentée côté webhook handler | À coder Sprint 2 |
| Payout | ✅ | Virement bancaire (KYC requis à l'onboarding) | Confirmé — délai ~7-14j |
| Test / Sandbox mode | ✅ | Mode "Test" dans le dashboard — webhooks + checkout simulés | Confirmé |
| Idempotency (no double-credit) | ⚠️ | LemonSqueezy ne garantit pas l'idempotence nativement — le webhook handler doit stocker l'`order_id` et refuser les replays | À implémenter Sprint 2 |
| Chargeback events | ⚠️ | LemonSqueezy (MoR) gère les chargebacks. Pas de webhook spécifique "chargeback" — le statut abonnement passe à `cancelled` | Acceptable — MoR absorbe |

**Résumé** : LemonSqueezy couvre tous les besoins de V1. Deux points nécessitent une implémentation côté webhook handler (crédit reversal sur refund · idempotence sur order_id) — ces points sont Sprint 2, pas Sprint 1.

---

## § Architecture Payment Adapter — Design (Sprint 1 = design only)

**Principe** : l'adapter isole la logique de checkout/webhook du reste de l'application. Changer de provider = changer d'adapter uniquement.

### Interface (design, pas encore typé en code)

```
PaymentAdapter
  createCheckoutUrl(item: CreditPack | PlanId, userId: string, locale: string): Promise<string>
  getCustomerPortalUrl(customerId: string): Promise<string>
  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean
  mapWebhookEventToIntent(event: ProviderEvent): PaymentIntent | null

PaymentIntent (interne GlowRate — provider-agnostique)
  type: 'credit_pack' | 'subscription_created' | 'subscription_updated' | 'subscription_cancelled' | 'refund'
  userId: string
  creditsToAdd?: number
  planId?: string
  orderId: string               ← clé d'idempotence
  refundAmount?: number
```

### Fichiers à créer en Sprint 2 (pas Sprint 1)

```
src/
  hooks/
    usePayment.ts               ← Platform detection → routage vers adapter web ou mobile
  lib/
    payment/
      adapter.ts                ← Interface PaymentAdapter
      lemonSqueezy.ts           ← Implémentation LemonSqueezy
      stripe.ts                 ← Stub / futur
      paddle.ts                 ← Stub / futur

supabase/functions/
  payment-webhook/
    index.ts                    ← Handler générique → délègue à l'adapter
    lemonSqueezy.ts             ← Vérification signature + mapping events
```

### Platform detection (web vs native)

```typescript
// Logique de détection — design only
const isNativeApp = (): boolean =>
  typeof (window as any).Capacitor !== 'undefined' &&
  (window as any).Capacitor.isNativePlatform()

// usePayment.ts
const provider = isNativeApp() ? 'revenuecat' : 'lemon-squeezy'
```

**Backward compat mobile** : le chemin RevenueCat existant n'est pas touché. La detection isNativeApp() retourne `true` sur Capacitor → RevenueCat path inchangé. Sur browser → LemonSqueezy.

---

### § Staging Minimal — Validation Payment (P0 confirmé)

Avant le lancement web, les scénarios suivants doivent être testés en sandbox LemonSqueezy avant tout deploy production :

| Scénario | Test requis | Comment |
|---|---|---|
| Checkout sandbox | Acheter un credit pack en test mode | LemonSqueezy test dashboard |
| Webhook signature | Vérifier que la signature est rejetée si invalide | Header `X-Signature` tampered |
| Paiement réussi | Crédits ajoutés exactement 1 fois | Vérifier profiles.credits avant/après |
| Paiement échoué | Aucun crédit ajouté | Déclencher via test mode |
| Refund event | Crédits retirés (si applicable) | Via LemonSqueezy dashboard refund |
| Subscription created | subscription_status mis à jour | Vérifier profiles.subscription_status |
| Subscription cancelled | subscription_status → cancelled | Via test dashboard |
| No double-credit | Rejouer le même webhook → idempotent | Envoyer 2× le même order_id |
| Client-side bypass | Tenter credit sans webhook | Vérifier que credits ne s'ajoutent que via webhook, jamais via FE direct |

**Infrastructure staging requise :**
- Projet Supabase de staging (ou même projet, environnement test) : ⚠️ à confirmer
- LemonSqueezy test mode : ✅ disponible nativement
- URL webhook de test : `wrangler dev` local + ngrok OU Supabase Functions staging

**Note** : le staging complet (Cloudflare Workers staging + Supabase staging) reste P2. Le minimal P0 = LemonSqueezy test mode + webhook testé localement via `supabase functions serve`.

---

## Plan de protection

| Risque | Protection |
|---|---|
| SW cache données privées | Network-only imposé sur *.supabase.co + URLs signées. Fetch handler explicite. |
| SW version périmée | skipWaiting() + clients.claim() — mise à jour immédiate à chaque deploy |
| CSP bloque Supabase / GA4 | Origines inventoriées et testées localement avant deploy |
| GA4 toujours actif | Chargement conditionnel strict sur consent localStorage |
| Cookie banner dark pattern | Bouton refuser visible, pas de pré-coché |
| i18n manquante | 6 fichiers modifiés simultanément, `tsc --noEmit` vérifie les clés manquantes si typé |
| Mobile path cassé | Plans.tsx non modifié en Sprint 1. capacitor.config.json non modifié. |
| Double crédit payment | orderId stocké en DB, refus des replays (Sprint 2) |
| Webhook sans signature check | verifyWebhookSignature() obligatoire avant tout traitement (Sprint 2) |
| og:image manquante au deploy | Asset créé avant modification de index.html |

---

## Validation de faisabilité

**W-P0.1 (manifest link)** : 1 ligne HTML. Zero risque. Compatible avec tous les browsers. ✅  
**W-P0.2 (SW minimal)** : main.tsx modification ciblée (8 lignes). public/sw.js réécrit (~40 lignes). Stratégie définie et contrainte ci-dessus. Testable localement via `wrangler dev`. ✅  
**W-P0.3 (og:image)** : asset PNG à créer + 1 ligne index.html. Aucun impact applicatif. ✅  
**W-P0.4 (sitemap.xml)** : fichier XML statique dans public/. Aucun impact applicatif. Domaine à confirmer. ✅  
**W-P0.5 (CSP Cloudflare)** : wrangler.toml headers section. Origines inventoriées. Testable via `wrangler dev`. Risque détecté mais mitigable avant deploy. ✅  
**W-P0.6 (CookieBanner)** : composant React autonome + i18n 6 langues + gate GA4. Pattern standard, aucune interaction avec le pipeline IA. ✅  
**W-P0.7 (architecture adapter)** : design only en Sprint 1. Aucun code, aucun risque. ✅  

**Toutes les modifications respectent Zero Deconstruction.** Aucun fichier _shared touché. Aucun pipeline prompt/scoring/billing modifié. Mobile path préservé.

---

## MISSION STATUS

```
Audit Phase 0 terminé :              ✅
Addendum Plan A′ Web-First :         ✅
PRE-COMPLIANCE Sprint 1 produit :    ✅
Autorisation utilisateur :           ⏳ En attente
Implémentation autorisée :           ❌ Non

Prochaine action possible : confirmation utilisateur → USER VALIDATION CHECK
→ Sprint 1 implémentation W-P0.1 à W-P0.6
→ Sprint 2 (séparé) : payment adapter + webhook + Plans.tsx branch
```

**Questions bloquantes avant GO Sprint 1 :**

| # | Question | Recommandation |
|---|---|---|
| Q1 | Le domaine web définitif est-il connu ? (pour sitemap + og:image + CSP) | Confirmer avant W-P0.3/W-P0.4 sinon générer avec placeholder |
| Q2 | L'og:image doit-elle être générée automatiquement (ex: screenshot de l'app) ou créée comme asset design statique ? | Asset statique (1200×630px) — plus simple, plus fiable |
| Q3 | Cookie banner : conserver le consent 30 jours ou indéfiniment (jusqu'à vidage localStorage) ? | Indéfini (jusqu'à vidage) — standard acceptable |
| Q4 | Le projet Supabase de staging existe-t-il, ou faut-il utiliser le même projet en test mode pour les webhooks payment ? | Même projet + LemonSqueezy test mode — suffisant pour V1 |

---

*PRE-COMPLIANCE produit le 2026-06-06 — Aucune implémentation avant validation utilisateur explicite.*

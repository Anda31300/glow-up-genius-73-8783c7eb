# AUDIT FORMEL — Launch Readiness (v1.0 Launch)
**Date :** 2026-05-01  
**Auditeur :** Claude Sonnet 4.6 (Lead Architect)  
**Scope :** Readiness complète avant premier launch public — paiement, sécurité, UX, DB, compliance  
**Méthodologie :** 4 agents parallèles (code-explorer) — paiement, sécurité/RGPD, UX, DB/migrations  
**Mode :** READ-ONLY → DIAGNOSTIC  

---

## Table des matières

1. [AXE 1 — Système de paiement et monétisation](#axe-1)
2. [AXE 2 — Sécurité, Auth & Rate Limiting](#axe-2)
3. [AXE 3 — UX complétude et flows utilisateur](#axe-3)
4. [AXE 4 — Architecture DB et migrations](#axe-4)
5. [AXE 5 — Compliance RGPD & Legal](#axe-5)
6. [SYNTHÈSE GLOBALE — Scorecard](#synthese)
7. [PLAN 30 TO 3](#plan-30-to-3)
8. [MATRICE PARETO P0/P1/P2](#pareto)

---

## AXE 1 — Système de paiement et monétisation {#axe-1}

**Score : 2/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Stripe SDK | ABSENT | Aucun import | 🔴 Bloquant |
| Webhook Stripe | ABSENT | Aucune edge function | 🔴 Bloquant |
| `stripe_customer_id` sur profiles | ABSENT | Migration fondatrice | 🔴 Bloquant |
| Boutons "Acheter" Plans.tsx | `toast.info('Payment feature coming soon')` | `Plans.tsx:212` | 🔴 Bloquant |
| Table subscriptions/plans | ABSENTE | Toutes migrations | 🔴 Bloquant |
| `subscription_status` auto-update | ABSENT — manuellement seulement | `profiles` ENUM | 🔴 Bloquant |
| Gift cards | ✅ Fonctionnel (atomique) | `RedeemCodeCard.tsx:59` → `redeem_gift_card_v2` | ✅ OK |
| Promo codes validation | ⚠️ `current_uses` jamais incrémenté | `RedeemCodeCard.tsx:109` | 🟠 Bug |
| Promo code rate limit | Client-only (localStorage) — contournable | `RedeemCodeCard.tsx:13` | 🟠 Faible |
| Crédits initiaux (50) | ✅ Via DEFAULT SQL trigger | `profiles.credits DEFAULT 50` | ✅ OK |
| Refunds automatiques SSE/Autopilot | ✅ Atomiques | `enhance-image:3508,3727,3566` | ✅ OK |
| `reset_monthly_ratings()` | Définie, aucun cron migration visible | `20251010013530:34` | ⚠️ Latent |

### Analyse critique

**Le flow d'achat ne fonctionne pas.** Un utilisateur qui veut passer de Freemium à Basic (9,99€/mois) clique "Choisir ce plan" et voit un toast "Payment feature coming soon". Il n'existe aucun mécanisme de paiement réel.

**Impact utilisateur :** L'application peut être utilisée gratuitement (50 crédits de départ) mais ne peut pas être monétisée. Le launch sans paiement = 0€ de revenu.

**Point fort inattendu :** Le système de gift cards est solide (double SELECT FOR UPDATE, audit trail dans `credit_transactions`, RGPD compliant). Il peut servir de bridge avant Stripe.

**Bug critique — promo_codes :** `current_uses` n'est jamais incrémenté lors du rachat (`RedeemCodeCard.tsx:109` — lecture directe depuis la table sans RPC atomique). N'importe qui peut utiliser un code promo un nombre illimité de fois. Le `max_uses` est une protection factice.

---

## AXE 2 — Sécurité, Auth & Rate Limiting {#axe-2}

**Score : 7/10 🟡 BON**

### Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| JWT verify (fonctions sensibles) | ✅ Toutes les fonctions de prod | `config.toml:3-37` | ✅ |
| JWT verify (fonctions absentes config.toml) | manage-character, generate-from-character, delete-account-data ont auth manuelle en fallback | `manage-character:137` | ✅ Couvert |
| Rate limit enhance-image | ✅ 5 req/min, DB-distributed | `securityGuards.ts:32-38` | ✅ |
| Rate limit analyze-image | ⚠️ Compte dans `enhancement_history` (pas une table d'analyse) | `analyze-image:1330` | 🟠 Faille |
| Rate limit autres fonctions | ABSENT sur manage-character, generate-from-character, refund-credits | — | 🟠 |
| Fail-open sur erreur DB | Laisse passer si DB indisponible | `securityGuards.ts:72-74` | 🟠 |
| RLS profiles | ✅ Complet | `20250930090212:22-34` | ✅ |
| RLS history | ✅ Complet | `20250930090212:62-74` | ✅ |
| RLS characters | ✅ Complet + storage bucket | `20260427_characters_multi:95-117` | ✅ |
| RLS tables récentes | ⚠️ Non vérifié : system_overrides, style_presets, character_training_metrics | — | ⚠️ À vérifier |
| Clés API hardcodées | AUCUNE — tout via `Deno.env.get()` | `aiClient.ts:34-35` | ✅ |
| Frontend — anon key exposée | ✅ Normal — publishable key uniquement | `supabase/client.ts:5` | ✅ |
| Sentry PII scrubber | ✅ Bidirectionnel FE+BE | `sentryScrub.ts` | ✅ |
| Logs base64 | Longueur seulement (pas contenu) | `aiClient.ts:1262,2282` | ℹ️ Info |
| Timeout Edge Function | 150s platform default — multi-char 2-pass ~90-120s, marge faible | `config.toml` — absence | ⚠️ |
| Abort signals internes | Fetches secondaires couverts (10-15s) | `enhance-image:103,2813` | 🟡 |

### Bug identifié — Promo codes sans protection serveur

`RedeemCodeCard.tsx:13` — rate limit localStorage = 5 tentatives / 5 minutes. **Contournable** en ouvrant un onglet privé. Un bot peut tester des codes promo indéfiniment. Criticité moyenne avant launch (impact limité à la dévaluation des codes).

---

## AXE 3 — UX complétude et flows utilisateur {#axe-3}

**Score : 5/10 🟠 INSUFFISANT**

### Inventaire factuel

| Flux | État | Fichier:Ligne | Verdict |
|------|------|---------------|---------|
| Onboarding post-signup | ABSENT — arrive directement sur `/` | `src/App.tsx:124-160` — aucune route onboarding | 🔴 |
| OnboardingChecklist | Existe mais enterré dans Settings | `src/pages/Settings.tsx:357` | 🟠 |
| Steps auto-complétés | JAMAIS — aucun appel à `completeStep()` depuis les hooks | `useOnboardingChecklist.ts` | 🔴 Bug |
| Plans — bouton achat | `toast.info('Payment feature coming soon')` | `Plans.tsx:212` | 🔴 |
| og:image | **Lovable.dev placeholder** — pas GlowRate branded | `index.html:18` | 🔴 |
| Double domaine | `glowupgenius.com` (App.tsx) vs `glowrate.app` (index.html) | `App.tsx:56`, `index.html:10` | 🔴 |
| JSON-LD rating | Fictif hardcodé (4.8, 120 avis) | `App.tsx:74-77` | 🟠 |
| Emails transactionnels | ABSENT — Supabase default non brandé | — | 🟠 |
| Support / FAQ | Uniquement `mailto:` dans footer légal | `LegalFooter.tsx:37` | 🟠 |
| Mentions légales | ✅ Complètes FR/EN | `src/pages/legal/` | ✅ |
| Navigation mobile | ✅ Excellent — PWA, haptics, accessible | `MobileNav.tsx` | ✅ |
| Error boundaries | ✅ 5 niveaux imbriqués | `GlobalErrorBoundary.tsx` etc. | ✅ |
| Page 404 | ✅ Soignée | `NotFound.tsx` | ✅ |
| Empty states | ✅ Partiels — History/Profile OK, Index manquant | `EmptyState.tsx` | 🟡 |
| Profile deconnexion | `window.confirm()` datée vs AlertDialog pour suppression | `Profile.tsx:69` | 🟠 |
| "Welcome to GlowRate!" | Hardcodé EN — non i18né | `Profile.tsx:159` | 🟠 |
| 404 page — i18n | FR/EN seulement — DE/ES/IT/PT tombent sur EN | `NotFound.tsx:16-31` | 🟠 |

### Découverte critique — og:image Lovable placeholder

`index.html:18` : `og:image` = `https://lovable.dev/opengraph-image-p98pqg.png`

Tout partage de lien sur WhatsApp, Twitter, Instagram affichera l'aperçu avec le logo Lovable.dev — pas GlowRate. **Critique pour la viralité au launch.**

### Découverte critique — Double domaine

`src/App.tsx:56` : `BASE_URL = 'https://glowupgenius.com'`  
`index.html:10` : `<link rel="canonical" href="https://glowrate.app/">`

Deux domaines différents dans le même codebase. Canonical pointe vers `glowrate.app`, le code JS utilise `glowupgenius.com`. Les hreflang et JSON-LD utilisent des URLs contradictoires → pénalité SEO potentielle, liens cassés en prod.

---

## AXE 4 — Architecture DB et migrations {#axe-4}

**Score : 5/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | État | Migration | Verdict |
|---------|------|-----------|---------|
| Table `diagnostic_jobs` | **ABSENTE des migrations** | Signalé dans `20260310:10` | 🔴 |
| Table `diagnostics` | **ABSENTE des migrations** | `diagnose-focus:213,590` | 🔴 |
| Bucket Storage `images` | **Non déclaré en migration** | `enhance-image:3129,3240` | 🟠 |
| `stripe_customer_id` sur profiles | ABSENT | Aucune migration | 🔴 (si Stripe) |
| Table subscriptions | ABSENTE | Aucune migration | 🔴 (si Stripe) |
| `promo_codes.current_uses` | Pas de mise à jour atomique | `20250930090212:84` | 🟠 Bug |
| `reset_monthly_ratings()` | Définie, pas de cron migration | `20250930090212:233` | ⚠️ |
| RLS profiles/history/characters | ✅ Complet | `20250930090212:22-117` | ✅ |
| Index critiques | ✅ Couvre user_id + created_at + GIN | Migrations diverses | ✅ |
| Index manquant | `profiles(subscription_status)` absent | — | 🟠 |
| RGPD Art. 17 (suppression) | ✅ Complet + anonymisation transactions | `delete-account-data/index.ts` | ✅ |
| Backup PITR | Non configuré dans le code | `config.toml` — absence | ⚠️ |

### Découverte critique — Tables sans migration (fresh deploy cassé)

`supabase/functions/enhance-image/index.ts:3129` écrit dans le bucket Storage `images` (Identity Pass). Ce bucket n'a aucune migration `INSERT INTO storage.buckets`. Sur un fresh deploy, l'Identity Pass échouerait silencieusement.

`diagnostic_jobs` : 2 tables (`diagnostic_iterations`, `diagnostic_logs`) ont des FK vers `diagnostic_jobs` qui n'a jamais été migrée. Signalé explicitement dans `20260310:10` : *"diagnostic_jobs CREATE TABLE was not found in migrations"*. Un `supabase db reset` casserait les diagnostics.

---

## AXE 5 — Compliance RGPD & Legal {#axe-5}

**Score : 8/10 🟡 BON**

### Inventaire factuel

| Élément | État | Fichier | Verdict |
|---------|------|---------|---------|
| Privacy Policy FR+EN | ✅ | `docs/legal/PRIVACY_POLICY.md` | ✅ |
| CGU FR+EN | ✅ | `docs/legal/TERMS_OF_SERVICE.md` | ✅ |
| Registre RGPD Art.30 | ✅ | `docs/legal/REGISTRE_RGPD.md` | ✅ |
| Cookie banner | ✅ | `CookieBanner.tsx` | ✅ |
| Consentement signup | ✅ CGU + Privacy cochés à l'inscription | `Auth.tsx:21-25` | ✅ |
| Suppression compte | ✅ Atomique, 6 buckets + anonymisation transactions | `delete-account-data/index.ts` | ✅ |
| Sentry PII scrubber | ✅ Emails, JWT, IPs, CB scrubés | `sentryScrub.ts` | ✅ |
| Contenu RGPD (base légale, DPO) | ⚠️ Non vérifié dans les .md | `docs/legal/PRIVACY_POLICY.md` | ⚠️ À valider |
| Mention Gemini (Google) dans Privacy | ⚠️ Non confirmé | `docs/legal/PRIVACY_POLICY.md` | ⚠️ À ajouter |
| Mention génération IA dans CGU | ⚠️ Non confirmé | `docs/legal/TERMS_OF_SERVICE.md` | ⚠️ À valider |
| DPA Google (Gemini) | ⚠️ Non mentionné dans le code | — | ⚠️ À vérifier |
| Consent checkbox upload | ✅ 3 flows × 6 langues | `Upload.tsx:56` | ✅ |
| Consent character localStorage | ✅ Par character, une seule fois | `Upload.tsx:CHAR_CONSENT_KEY` | ✅ |

---

## SYNTHÈSE GLOBALE — Scorecard {#synthese}

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| Paiement / Monétisation | 2/10 | ⛔ | Stripe absent, boutons toast "coming soon", promo_codes bug |
| Sécurité / Auth | 7/10 | 🟡 | JWT OK, RLS OK, rate limit partiel, timeout marge faible |
| UX / Flows | 5/10 | 🟠 | og:image Lovable, double domaine, onboarding enterré, pas d'email branded |
| DB / Migrations | 5/10 | 🟠 | 2 tables sans migration, bucket images non déclaré |
| RGPD / Legal | 8/10 | 🟡 | Très bon, vérifier contenu mention Gemini |

**Score moyen pondéré : 5.4/10 🟠 INSUFFISANT pour launch**

---

## PLAN 30 TO 3 {#plan-30-to-3}

```
+──────────────────────────────────────────────────────────────────────────+
│ PLAN A (RECOMMANDÉ) : Lemon Squeezy (zéro gestion TVA/VAT)              │
│   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10               │
│                                                                          │
│ Pourquoi : Lemon Squeezy est un "Merchant of Record" — il gère         │
│ automatiquement la TVA EU, les reçus, la compliance fiscale.           │
│ Pour une app lancée à 0 users, éviter la complexité fiscale Stripe      │
│ est un gain de temps énorme. API REST simple, webhooks, plans          │
│ d'abonnement natifs. Comparable à Stripe mais "batteries included".    │
│                                                                          │
│ Fichiers : Plans.tsx (checkout link), nouvelle edge function           │
│ lemon-webhook, migration stripe→lemon_customer_id + subscriptions      │
│                                                                          │
│ Risques : Nouveau provider à apprendre, frais ~5% vs ~2.9% Stripe.    │
│ Acceptable en phase early.                                              │
+──────────────────────────────────────────────────────────────────────────+
│ PLAN B : Stripe direct (raw)                                            │
│   Impact: 10/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10             │
│                                                                          │
│ Pourquoi : Standard industrie, contrôle total, prix le plus bas.       │
│ Mais : gestion TVA manuelle, complexité webhook, stripe-webhook        │
│ edge function + gestion idempotency + subscriptions DB schema           │
│                                                                          │
│ Fichiers : stripe-webhook (edge function), Plans.tsx (Checkout),       │
│ migrations (stripe_customer_id, subscriptions table)                   │
│                                                                          │
│ Risques : Complexité fiscale EU (TVA à gérer manuellement), plus       │
│ long à implémenter (~2-3 jours vs ~1 jour LemonSqueezy).              │
+──────────────────────────────────────────────────────────────────────────+
│ PLAN C : Bridge gift cards (paiement externe, 0 code)                  │
│   Impact: 5/10 | Faisabilité: 10/10 | Effort/Valeur: 6/10             │
│                                                                          │
│ Pourquoi : Le système gift cards est DÉJÀ opérationnel et atomique.   │
│ Vendre les gift cards via Gumroad/Payhip (gèrent le paiement), les    │
│ créer manuellement en DB, les envoyer par email. Zéro code à écrire.  │
│                                                                          │
│ Fichiers : Aucun — création manuelle en DB via Admin Supabase          │
│                                                                          │
│ Risques : Non scalable, opérationnel uniquement en early stage.        │
│ Pas d'abonnement récurrent. Pour valider l'intérêt avant Stripe.      │
+──────────────────────────────────────────────────────────────────────────+
```

---

## MATRICE PARETO P0/P1/P2 {#pareto}

### P0 — Bloquants immédiats (< 2h chacun)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P0.1 | **og:image** — remplacer le Lovable placeholder par image GlowRate | 15min | Critique viralité | `index.html:18` |
| P0.2 | **Double domaine** — unifier `glowupgenius.com` vs `glowrate.app` dans App.tsx et index.html | 30min | SEO + liens cassés | `App.tsx:56`, `index.html:10` |
| P0.3 | **Promo codes `current_uses`** — ajouter RPC atomique `redeem_promo_code_v2` avec SELECT FOR UPDATE | 1h | Bug revenu | `RedeemCodeCard.tsx:109` |
| P0.4 | **Timeout Supabase** — configurer 150s via Dashboard + vérifier plan Supabase (Pro requis pour multi-char) | 5min | Crash multi-char | Dashboard Supabase |
| P0.5 | **Bucket `images` migration** — ajouter `INSERT INTO storage.buckets` pour Identity Pass | 15min | Fresh deploy cassé | Nouvelle migration |

### P1 — Sprint suivant (< 1 jour chacun)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P1.1 | **Paiement** — intégration Lemon Squeezy (Plan A recommandé) OU Stripe (Plan B) | 1-3 jours | Monétisation | `Plans.tsx`, new edge fn |
| P1.2 | **`diagnostic_jobs` migration** — créer `CREATE TABLE` manquante (export depuis prod) | 2h | Fresh deploy cassé | Nouvelle migration |
| P1.3 | **OnboardingChecklist** — surfacer dans l'app (modal post-signup) + auto-compléter les steps | 3h | Activation user | `useOnboardingChecklist.ts` |
| P1.4 | **Email de bienvenue** — template branded via Supabase SMTP custom (Resend ou Brevo) | 2h | Rétention | Supabase Auth templates |
| P1.5 | **JSON-LD rating fictif** — supprimer `aggregateRating` hardcodé | 15min | Pénalité Google | `App.tsx:74-77` |
| P1.6 | **Privacy Policy** — ajouter mention explicite de Gemini/Google comme sous-traitant | 30min | RGPD Art.13 | `docs/legal/PRIVACY_POLICY.md` |

### P2 — Vague post-launch

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P2.1 | **Page FAQ/Support** dédiée | 2h | Réduction support | Nouvelle page |
| P2.2 | **Emails transactionnels** complets (reçu achat, facture) | 4h | Pro UX | Via paiement intégré |
| P2.3 | **404 i18n** — étendre DE/ES/IT/PT | 30min | Polissage | `NotFound.tsx:16-31` |
| P2.4 | **reset_monthly_ratings() cron** — migration pg_cron | 1h | Abonnements auto | Nouvelle migration |
| P2.5 | **RLS tables récentes** — vérifier system_overrides, style_presets, character_training_metrics | 1h | Sécurité | Migrations récentes |
| P2.6 | **Welcome to GlowRate!** i18n | 15min | Polissage | `Profile.tsx:159` |
| P2.7 | **sourceModeFE.ts characterIds[] backward compat** (tâche #10 ouverte) | 1h | Robustesse | `sourceModeFE.ts` |

---

## RÉCAPITULATIF EXÉCUTIF

**Ce qui est prêt ✅**
- Sécurité globale (JWT, RLS, no hardcoded keys, Sentry PII scrubber)
- RGPD Art.17 suppression complète
- Legal pages FR/EN complètes
- Error boundaries (5 niveaux)
- Navigation mobile PWA-ready
- Multi-char generation v35.9 (ce sprint)
- Rate limiting 5 req/min (déjà en place)
- Gift cards atomiques

**Ce qui bloque le launch 🔴**
1. **Paiement Stripe/LemonSqueezy** — 0€ de revenu possible aujourd'hui
2. **og:image Lovable placeholder** — chaque partage = publicité pour Lovable.dev
3. **Double domaine** — SEO et liens cassés
4. **Tables sans migration** — fresh deploy casserait les diagnostics

**Ce qui peut sortir après le J-Day 🟠**
- Onboarding guidé, emails transactionnels, page FAQ

---

*Rapport produit le 2026-05-01 | Auditeur : Claude Sonnet 4.6 | Mode : READ-ONLY DIAGNOSTIC*  
*Prochaine étape : Exécuter P0.1-P0.5 (2h total) puis trancher Plan A/B/C pour le paiement*

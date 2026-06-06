# ADDENDUM — Phase 0 Web/PWA : Plan A′ Web-First

**Date :** 2026-06-06  
**Auditeur :** Claude Sonnet 4.6  
**Référence :** `docs/audits/AUDIT_WEB_PWA_PHASE0_2026-06-06.md`  
**Correction stratégique :** Web-first, Mobile preserved for later  
**Mode :** READ-ONLY — aucun code, aucun commit, aucune implémentation  

---

## Table des matières

1. [Correction stratégique — Plan A′ Web-First](#1-correction-stratégique--plan-a-web-first)
2. [P0/P1/P2/P3 Web-First Reclassifiés](#2-p0p1p2p3-web-first-reclassifiés)
3. [Comparaison Payment Providers](#3-comparaison-payment-providers)
4. [PWA Installabilité — Ce qui est P0 vs P1/P2](#4-pwa-installabilité)
5. [Légal / Privacy / Données Renforcé](#5-légal--privacy--données)
6. [Architecture / SDLC / Validation Check](#6-architecture--sdlc--validation-check)
7. [Alignement Nano Banana 2](#7-alignement-nano-banana-2)

---

## 1. Correction stratégique — Plan A′ Web-First

### Ce qui change vs Plan A

| Point | Plan A (ancien) | Plan A′ (corrigé) |
|---|---|---|
| Séquence | Mobile J0 → Web J+14 | **Web/PWA J0 → Mobile App Store later** |
| Priorité business | Mobile-first | **Web-first** |
| Capacitor | Intact | Intact — conservé pour futur lancement stores |
| RevenueCat | Blocker P0 mobile | Déprioritisé — relevant seulement pour la phase mobile future |
| Stripe | P0 web J+14 | **P0 web immédiat** |
| Plan mobile existant | Chemin principal | Préservé intégralement comme plan futur |

### Plan A′ — Séquence corrigée

```
Phase 0 (maintenant)
  → Audit + Blueprint confirmé (ce document)
  → Autorisation utilisateur

Phase Web P0 (Sprint 1 — ~5 jours)
  → W-P0.1 : manifest link (5 min)
  → W-P0.2 : og:image (30 min)
  → W-P0.3 : sitemap.xml (1h)
  → W-P0.4 : CSP headers Cloudflare (2h)
  → W-P0.5 : cookie banner RGPD (2h)
  → W-P0.6 : Service Worker minimal (2h)

Phase Web P0 (Sprint 2 — ~3 jours)
  → W-P0.7 : Payment provider intégration
  → W-P0.8 : Platform detection (web vs native)
  → W-P0.9 : Plans.tsx branche web vs mobile
  → W-P0.10 : Validation E2E payments + types + build

Lancement Web/PWA
  ↓
Mobile App Phase (timing ultérieur, plan existant préservé)
  → Intégration RevenueCat (plan existant P0.8)
  → Apple IAP + Google Play Billing
  → App Store / Google Play submission
```

### Gel mobile — principes non-négociables

```
DO NOT TOUCH (pendant la phase web) :
  capacitor.config.json
  src/hooks/useRevenueCat.tsx (ou équivalent)
  Plans.tsx → chemin IAP (ajouter branche web SANS modifier l'existant)
  useCredits.tsx → étendre uniquement (ne pas modifier)
  supabase/functions/_shared/*
  enhance-image, analyze-image, signatureBlend, goldenMasterPrompt
  Tout le pipeline prompting + scoring
```

---

## 2. P0/P1/P2/P3 Web-First Reclassifiés

### P0 Web — Bloquants absolus (sans ça, pas de lancement)

| # | Item | Effort est. | Dépendances | Risque si absent |
|---|---|---|---|---|
| **W-P0.1** | `<link rel="manifest">` dans index.html | 5 min | Aucune | App non-installable |
| **W-P0.2** | Service Worker minimal enregistré (pas neutralisé) | 2h | W-P0.1 | App non-installable (Chrome exige SW) |
| **W-P0.3** | `og:image` créée et liée | 30 min | Asset design | Preview social vide |
| **W-P0.4** | `sitemap.xml` pages publiques | 1h | Aucune | Indexation incomplète |
| **W-P0.5** | CSP + Security headers dans Cloudflare Workers | 2h | Aucune | Sécurité inactive (vercel.json ne s'applique pas) |
| **W-P0.6** | Cookie banner RGPD + GA4 consent | 2h | — | Infraction RGPD active dès lancement |
| **W-P0.7** | **Payment provider intégration web** | 2-3j | Choix provider (cf. §3) | Zéro revenu web |
| **W-P0.8** | Platform detection (web vs native) | 2h | W-P0.7 | Mauvais provider appelé |
| **W-P0.9** | Plans.tsx — branche web (payment web) | 3h | W-P0.7/W-P0.8 | Users web ne voient pas les prix corrects |
| **W-P0.10** | Validation E2E complète + tsc + build | 2h | Tout W-P0 | Régression silencieuse |

**Effort P0 total estimé : 2-3 jours (hors payment provider) + 3 jours (payment) = ~5-6 jours**

### P1 Web — Qualité (premier sprint post-lancement)

| # | Item | Effort est. | Impact |
|---|---|---|---|
| W-P1.1 | SW cache assets statiques (workbox / vite-plugin-pwa) | 2h | UX offline partielle |
| W-P1.2 | CI/CD Cloudflare auto-deploy (GitHub Actions) | 1h | Déploiement manuel éliminé |
| W-P1.3 | Soft install prompt PWA (30s post-génération) | 2h | Conversions install |
| W-P1.4 | Image retention CRON activé (P0.7 plan mobile) | 1h | RGPD compliance |
| W-P1.5 | useCamera — test + fix Safari PWA installée | 1h test | Upload caméra garanti |
| W-P1.6 | GA4 source tagging (source=web) | 1h | Attribution correcte |

### P2 Web — Post-stabilisation

| # | Item | Effort est. | Impact |
|---|---|---|---|
| W-P2.1 | Rich snippets Pricing (JSON-LD Offer) | 2h | SEO rich results |
| W-P2.2 | DMCA clause dans CGU | 1h | Protection contenu public |
| W-P2.3 | Before/After page — valider assets owned/licensed | 1h | Légal |
| W-P2.4 | AI spend protection (rate limiting par IP/user) | 3h | Budget API |
| W-P2.5 | Staging environment séparé | 2j | SDLC risque réduit |

### P3 Web — Optimisations futures

| # | Item |
|---|---|
| W-P3.1 | Offline mode complet (shell + historique) |
| W-P3.2 | Web push notifications (génération terminée) |
| W-P3.3 | Rewarded ads web (AdSense — équivalent AdMob mobile) |
| W-P3.4 | Nano Banana 2 sur web (futur — cf. §7) |

---

## 3. Comparaison Payment Providers

### Critères d'évaluation

Pour GlowRate web : app de niche (retouche photo IA), utilisateurs EU majoritaires, modèle crédits + abonnements, lancement solo/petite équipe, réglementation TVA EU critique.

### Tableau comparatif

| Critère | Stripe | Lemon Squeezy | Paddle |
|---|---|---|---|
| **Merchant of Record (MoR)** | ❌ Non | ✅ Oui | ✅ Oui |
| **TVA/VAT EU automatique** | ❌ Manuel (Stripe Tax +0.5%) | ✅ Géré intégralement | ✅ Géré intégralement |
| **VAT OSS compliance** | À ta charge (enregistrement + déclaration) | À leur charge | À leur charge |
| **Payout délai** | 2-7j (ajustable) | 7-14j (hebdo/bi-hebdo) | 7-14j |
| **Risque gel de compte** | ⚠️ Élevé pour nouveaux comptes IA/photo | 🟡 Modéré | 🟡 Modéré |
| **Chargebacks** | À ta charge (taux > 1% = risque fermeture) | MoR gère | MoR gère |
| **Frais transaction** | ~2.9% + €0.30 | ~5% + fees (~8-9% total) | ~5% + fees (~8-9% total) |
| **Frais abonnements** | 0.5-0.8% (Stripe Billing) | Inclus | Inclus |
| **Crédits (one-time)** | ✅ Excellent | ✅ OK | ✅ OK |
| **Abonnements** | ✅ Excellent (Stripe Billing) | ✅ Bon | ✅ Très bon (SaaS-focus) |
| **Vitesse d'intégration** | Rapide (Checkout links) | Très rapide (buy now links) | Moyen (plus de config) |
| **Complexité webhook** | Standard | Simple | Standard |
| **Compatibilité crédits GlowRate** | ✅ Stripe Payment Links + Checkout | ✅ Checkout embed | ✅ Checkout overlay |
| **Documentation** | ✅✅✅ Meilleure de l'industrie | ✅✅ Bonne | ✅✅ Bonne |
| **Migration future** | Facile (standard) | Possible | Possible |
| **Adapté petite équipe EU** | 🟡 Requiert expertise fiscale | ✅✅ Optimal | ✅ Bon |

### Analyse risque : "Gel de compte"

C'est un risque **réel et sous-estimé pour les apps IA**. Stripe a une réputation connue de geler des comptes de nouvelles entreprises dans des catégories jugées "à risque" (IA, contenu généré, photos de personnes) — parfois sans prévenir, avec des fonds bloqués 90-180 jours.

Les Merchant of Record (LemonSqueezy / Paddle) absorbent ce risque eux-mêmes — leur relation avec les networks de paiement (Visa/Mastercard) est établie. Un refus ou un freeze chez eux ne bloque pas tes fonds.

### Analyse risque : "TVA EU"

Sans MoR, vendre à un utilisateur français (20% TVA) et un utilisateur allemand (19% TVA) et un utilisateur espagnol (21% TVA) = 3 régimes à gérer. En dessous du seuil OSS (10 000€/an de ventes EU hors pays d'établissement), une règle simplifiée existe — mais dès que tu dépasses, c'est 27 régimes TVA à déclarer via OSS. Les MoR suppriment cette complexité entièrement.

### Recommandation

**Pour le lancement web Phase 0 → Lemon Squeezy.**

| Raison | Détail |
|---|---|
| MoR = TVA EU automatique | Critique pour un lancement EU — zéro overhead fiscal |
| Frais élevés OK au début | À faible volume (<5k€/mois), la différence Stripe vs LemonSqueezy est < 150€/mois — acceptable |
| Risque gel réduit | Nouveau compte IA/photo = profil à risque sur Stripe |
| Intégration rapide | Buy Now links + webhook simple = 2-3j max |
| Migration possible | Si volume justifie Stripe (>15-20k€/mois), migration réalisable |

**Paddle** : alternative valable si tu veux plus de contrôle UI ou que LemonSqueezy ne convient pas (pricing, conditions). Même garanties MoR.

**Stripe** : recommandé uniquement si (a) le volume est >15k€/mois dès le départ OU (b) tu as déjà un conseiller fiscal gérant la TVA EU OU (c) tu veux le maximum de contrôle sur le checkout UI.

### Architecture webhook (valable pour tous les providers)

```
User → LemonSqueezy / Paddle / Stripe Checkout
  ↓
Payment success
  ↓
Webhook → supabase/functions/[provider]-webhook/
  ↓
Vérification signature (CRITIQUE — leçon P0.12 plan mobile)
  ↓
profiles.subscription_status mis à jour (même table que RevenueCat)
profiles.credits mis à jour (même logique atomic que mobile)
```

Le backend est platform-agnostique. La logique crédits (`deduct_credits_atomic`, `refund_credits_atomic`) reste inchangée.

---

## 4. PWA Installabilité

### Ce que Chrome exige réellement pour "Add to Home Screen"

| Critère Chrome PWA | Requis pour install | Status actuel |
|---|---|---|
| HTTPS | ✅ Obligatoire | ✅ Cloudflare |
| `<link rel="manifest">` | ✅ Obligatoire | ❌ Absent de index.html |
| `manifest.json` valide (name, icons, start_url, display) | ✅ Obligatoire | ✅ manifest.json présent |
| Service Worker **enregistré** (pas neutralisé) | ✅ Obligatoire | ❌ Neutralisé (main.tsx:161-168 — unregister()) |
| Service Worker gère l'événement `fetch` | ✅ Obligatoire | ⚠️ dist/sw.js passe à travers mais est désenregistré |
| Offline fallback | ❌ Non requis pour install | Non — P1 |
| Cache strategy | ❌ Non requis pour install | Non — P1 |

### Conclusion : deux bloquants P0, pas cinq

**W-P0.1** : `<link rel="manifest">` dans index.html  
**W-P0.2** : Ré-enregistrer le SW (au lieu de le neutraliser) — `main.tsx:161-168`

Le SW actuel (`dist/sw.js`) passe déjà les requêtes à travers. Il n'a pas besoin de cacher quoi que ce soit pour que l'app soit installable. Il doit juste être **enregistré** (pas supprimé) et gérer `fetch` (déjà le cas dans dist/sw.js).

### Ce qui reste P1/P2 (pas requis pour install)

| Feature | Priorité | Raison |
|---|---|---|
| Cache assets statiques (cache-first) | P1 | Performance, pas condition install |
| Offline fallback page | P1 | UX, pas condition install |
| Background sync | P2 | Nice-to-have |
| Push notifications | P2 | Feature séparée |
| vite-plugin-pwa | P1 | Outil pour automatiser — pas une condition |
| workbox | P1 | Outil pour cache strategy — pas une condition |

**Résumé** : Pour le lancement web, seuls W-P0.1 (manifest link) et W-P0.2 (SW ré-enregistré) sont nécessaires pour l'installabilité. Tout le reste peut suivre en P1.

---

## 5. Légal / Privacy / Données

### Cookie Banner / GA Consent — BLOQUANT RGPD

**Statut actuel** : GA4 est chargé sans consent. Dès qu'un utilisateur EU visite le site, des données sont collectées sans consentement explicite.

**Exigence RGPD (Art. 6 + Art. 7)** : Le tracking analytique est une finalité secondaire non-essentielle. Il requiert un consentement actif avant activation.

**Solution minimale acceptable** : Banner "Accepter / Refuser" qui conditionne le chargement de GA4. Pas de dark patterns. Bouton "Refuser" aussi visible que "Accepter".

**En pratique** : GA4 ne doit pas se charger avant `gtag('consent', 'update', {...})`. Une librairie légère (react-cookie-consent, ou composant custom) suffit.

### Stripe / LemonSqueezy / Paddle → Mise à jour Privacy Policy

Quel que soit le provider choisi, la Privacy Policy doit mentionner :
- Que des données de paiement sont transmises à [Provider] (en tant que sous-traitant ou MoR)
- Pour les MoR (LemonSqueezy/Paddle) : ils sont co-responsables du traitement des données paiement
- La durée de rétention des données de transaction
- Le droit à l'effacement ne s'applique pas aux données fiscales (conservation légale 7 ans EU)

### Image Retention / Suppression

**Statut actuel** : CRON de suppression présent mais commenté (plan P0.7).

**Exigence** : Les images uploadées par les utilisateurs (photos originales + retouches générées) ne doivent pas être conservées indéfiniment. Un délai raisonnable est acceptable (30 jours post-upload, ou à la suppression du compte).

**Pour le lancement web** : activer le CRON en P1 au minimum. Mentionner la durée de rétention dans la Privacy Policy dès le lancement.

### Contenu Public — Images Exemples

Les pages `/before-after` et la homepage contiennent probablement des images d'exemple. Ces images doivent être :
- Soit des assets owned par GlowRate (photos originales + retouches générées en interne)
- Soit des images sous licence explicite (model release + droits commerciaux)

**À NE PAS utiliser** : photos de profil d'utilisateurs réels, images scrappées, photos sans model release.

### Indexation des données privées

Les bucket Storage Supabase sont sous RLS (confirmé). Les URLs pré-signées expirent. Les photos utilisateurs ne sont pas indexables par Google. ✅ Aucune action requise.

### Résumé légal web

| Point | Status | Action |
|---|---|---|
| Cookie banner RGPD | ❌ Absent | **P0** avant lancement |
| Privacy Policy à jour (payment provider) | ⚠️ À compléter | P0 dès provider choisi |
| Image retention CRON | ⚠️ Commenté | P1 |
| Images exemples owned/licensed | ⚠️ À vérifier | P1 |
| Données paiement hors EU (Stripe US) | ⚠️ Si Stripe | Mentionner dans PP |
| Données paiement EU (LemonSqueezy/Paddle EU) | ✅ | Note dans PP |
| Storage privé + RLS | ✅ | OK |

---

## 6. Architecture / SDLC / Validation Check

### Commandes de validation exactes

#### Frontend (TypeScript)
```bash
# Zéro erreur obligatoire avant tout commit
node_modules/.bin/tsc --noEmit

# Build Cloudflare Workers
npm run build
# ou : npx vite build

# Preview local (Cloudflare Workers local)
npm run preview
# ou : wrangler dev
```

#### Edge Functions (Deno)
```bash
# Check TypeScript Deno
deno check supabase/functions/[function-name]/index.ts

# Tests Deno (si tests présents)
deno test supabase/functions/[function-name]/

# Déploiement edge functions
supabase functions deploy [function-name] --project-ref [ref]
```

#### Dépendances
```bash
# Audit sécurité npm
npm audit

# Vérifier outdated
npm outdated
```

### Gaps SDLC identifiés

| Gap | Severity | Description |
|---|---|---|
| CI/CD Cloudflare Workers | ⚠️ P1 | Aucun workflow GitHub Actions pour `wrangler deploy` — déploiement 100% manuel |
| Staging environment | ⚠️ P2 | Pas de Cloudflare Workers staging séparé — prod = seul environnement |
| `deno check` dans CI | ⚠️ P1 | ci.yml ne vérifie probablement pas les edge functions TypeScript |
| Rollback plan | ⚠️ P1 | Pas de procédure documentée |

### Rollback Plan

En cas de régression post-déploiement web :

```bash
# Rollback frontend — redéployer le commit précédent
git revert [commit-hash]
npm run build && wrangler deploy

# Rollback edge function — redéployer la version précédente
git checkout [previous-commit] -- supabase/functions/[name]/
supabase functions deploy [name] --project-ref [ref]
```

Supabase Edge Functions : pas de versioning natif. Le rollback = re-déployer le code de l'ancien commit. La DB (migrations) ne se rollback pas automatiquement — les migrations doivent être backward-compatible (additive).

### AI Spend Protection

Le plan existant ne mentionne pas de protection spécifique contre les abus API en contexte web. Sur web (pas de store = pas de review Apple), l'accès est plus direct.

**Risques web-spécifiques :**
- Bots qui créent des comptes et consomment les 12 crédits gratuits en masse
- Replay d'attaques sur les endpoints Edge Functions
- Usage abusif du tier gratuit (scraping de génération)

**Protections existantes à vérifier :**
- `deviceFingerprint.ts` → X-Device-FP header → à vérifier si le backend valide ce header
- Rate limiting sur `analyze-image` et `enhance-image` (via circuit breaker dans aiClient.ts)
- Turnstile / CAPTCHA : non mentionné dans le plan — à envisager pour les endpoints de génération

**Recommandation** : Cloudflare offre Turnstile (CAPTCHA gratuit, sans friction) nativement. À ajouter en P2 sur le formulaire d'upload.

### Séparation Staging / Production

**Actuellement :** pas de staging Cloudflare Workers dédié.

**Recommandation P2** : créer un Worker de staging sur un sous-domaine (staging.glowrate.app) pointant vers un projet Supabase de staging. Non bloquant pour P0 — acceptable en V1 avec une discipline de tests locaux.

---

## 7. Alignement Nano Banana 2

### Position confirmée

**Nano Banana 2 reste Future Architecture / Monetization Input uniquement.**

NB2 n'est pas mentionné dans le roadmap web P0/P1/P2/P3. Il n'est pas une condition de lancement web. Sa gate de plan (au-dessus d'Essential) et son coût (10 crédits) sont architecture-agnostiques — ils s'appliqueront identiquement sur web et mobile le jour où NB2 sera implémenté.

### Pourquoi NB2 n'est pas P0 web

| Raison | Détail |
|---|---|
| Aucun code NB2 existant | Rien à déployer |
| Dépend d'un nouveau modèle Gemini | Modèle non encore validé |
| Sprint de Validation bloquant | 20 portraits × 4 prompts = non passé |
| Risque de régression | Tout ajout NB2 sans validation = risque sur pipeline existant |

### Ce que NB2 apporte au business web (futur)

Quand NB2 sera lancé, son tier 10 crédits créera un **palier de monétisation intermédiaire** entre Nano Banana 1 (5 crédits, Standard/Free) et FLUX 2 MAX (20 crédits, Pro/Elite) — accessible via le payment provider web choisi aujourd'hui. L'infrastructure payment web que tu construis maintenant sera compatible avec NB2 sans changement.

### Mention dans le plan

NB2 sera mentionné dans `AUDIT_PRE_LAUNCH_PLUS_WEB.md` comme point futur à ajouter dans la section "Architecture future" — mais pas comme item P0/P1/P2/P3 de la roadmap web actuelle.

---

## Synthèse — Décisions à prendre

Aucune décision n'est validée automatiquement. Attente de confirmation utilisateur.

| Décision | Options | Recommandation |
|---|---|---|
| Payment provider web | Stripe / Lemon Squeezy / Paddle | **Lemon Squeezy** (MoR + TVA EU + risque gel réduit) |
| Séquence lancement | Web-first vs Mobile-first | **Web-first** (confirmé par l'utilisateur) |
| SW P0 | Ré-enregistrer (minimal) vs laisser neutralisé | **Ré-enregistrer** (condition installabilité) |
| Staging | P0 vs P2 | **P2** — non bloquant pour V1 |
| Turnstile CAPTCHA | P1 vs P2 | **P2** — amélioration post-lancement |
| AI spend protection | P1 vs P2 | **P2** — circuit breakers existants suffisants à court terme |

---

## Pied de page

**Date :** 2026-06-06  
**Auditeur :** Claude Sonnet 4.6  
**Mode :** READ-ONLY — aucun code modifié, aucun commit  
**Prochaine étape :** Validation utilisateur des 3 décisions clés (provider, SW, séquence) → PRE-COMPLIANCE → Implémentation W-P0.1 à W-P0.6 (Sprint 1)

> Aucune suggestion de ce document n'est validée automatiquement.  
> Attendre validation explicite avant toute modification de code, config ou plan.

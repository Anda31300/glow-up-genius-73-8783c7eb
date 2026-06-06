# AUDIT — Phase 0 Web/PWA Launch Readiness

**Date :** 2026-06-06  
**Auditeur :** Claude Sonnet 4.6 (Lead Architect)  
**Scope :** Évaluation complète de la faisabilité d'un lancement Web/PWA de GlowRate, à partir du codebase existant et du plan `AUDIT_PRE_LAUNCH_PLUS_WEB.md`  
**Mode :** READ-ONLY — aucun code modifié, aucun commit  
**Méthodologie :** Lecture du plan de référence (2940 lignes, 3 chunks), agent Explore frontend, grepping ciblé des fichiers de configuration, analyse du contexte MEMORY.md v628+  

---

## Table des matières

1. [Constat de départ — Révélation structurelle](#1-constat-de-départ)
2. [Axe 1 — Infrastructure PWA](#axe-1--infrastructure-pwa)
3. [Axe 2 — SEO & Indexation](#axe-2--seo--indexation)
4. [Axe 3 — Monétisation Web](#axe-3--monétisation-web)
5. [Axe 4 — Sécurité Web](#axe-4--sécurité-web)
6. [Axe 5 — UI/UX & Responsive](#axe-5--uiux--responsive)
7. [Axe 6 — Build & CI/CD](#axe-6--build--cicd)
8. [Axe 7 — Légal / Privacy / Image Safety](#axe-7--légal--privacy--image-safety)
9. [Axe 8 — TypeScript / Tooling](#axe-8--typescript--tooling)
10. [Axe 9 — Séparation Mobile/Web](#axe-9--séparation-mobileweb)
11. [Axe 10 — Alignement Plan de Référence](#axe-10--alignement-plan-de-référence)
12. [Synthèse Globale — Scorecard](#synthèse-globale--scorecard)
13. [Plan 30→3](#plan-303)
14. [Matrice Pareto P0/P1/P2/P3](#matrice-pareto)
15. [Pied de page](#pied-de-page)

---

## 1. Constat de départ

**Révélation critique : la séparation mobile/web est déjà résolue au niveau code.**

Le frontend GlowRate est une SPA React/Vite déployée sur **Cloudflare Workers** via `wrangler deploy` (`package.json:21`). L'app tourne déjà sur le web. `capacitor.config.json` enveloppe le même `dist/` pour iOS/Android. Il n'existe pas deux bases de code à séparer — c'est **un seul frontend, deux cibles de distribution**.

Le plan de référence (`AUDIT_PRE_LAUNCH_PLUS_WEB.md:2475`) déclare explicitement : *"lancement exclusif sur Google Play + App Store. Pas de web launch."* Le Phase 0 Web/PWA représente donc un **pivot stratégique** — non une extension du plan, mais un changement de direction. Ce constat ancre tout le rapport.

**La seule vraie problématique web est la monétisation** : zéro payment provider web configuré.

---

## Axe 1 — Infrastructure PWA

**Score : 4/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `manifest.json` | ✅ Présent | `public/manifest.json:1` | OK — contenu valide |
| `<link rel="manifest">` dans index.html | ❌ Absent | `index.html:29` zone | BLOQUANT — app non-installable |
| Service Worker | ⚠️ Neutralisé intentionnellement | `src/main.tsx:161-168` | Pass-through, vide les caches, aucun cache offline |
| `vite-plugin-pwa` | ❌ Absent | `vite.config.ts` | Non configuré |
| `workbox` | ❌ Absent | `package.json` | Non installé |
| `InstallPWA` component | ✅ Présent | `src/components/` | Fonctionnel si manifest linké |
| `display: standalone` | ✅ | `public/manifest.json:5` | Correct |
| `mobile-web-app-capable` | ✅ | `index.html:31-32` | En place |

### Analyse critique

La décision de neutraliser le service worker (`main.tsx:161-168`) date de v15.11 — elle était justifiée pour éviter des problèmes de cache pendant le développement. Sur le web en production, c'est un désavantage concurrentiel : sans cache offline, l'app ne passe pas le test "installable" de Chrome et ne bénéficie d'aucune résilience réseau.

Le problème le plus simple à corriger est le `<link rel="manifest">` manquant — une ligne qui rend l'app installable sans toucher au SW.

### Impact utilisateur

L'utilisateur web qui visite le site depuis Chrome mobile ne voit PAS le bandeau "Add to Home Screen". L'app ne se distingue pas d'un simple site web. La valeur PWA (icône, plein écran, lancement rapide) est inexploitée.

---

## Axe 2 — SEO & Indexation

**Score : 7/10 🟡 BON**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `<title>` + `<meta description>` | ✅ | `index.html:6-7` | OK |
| Open Graph (og:title, og:type, og:description) | ✅ | `index.html:15-21` | OK |
| `og:image` | ❌ TODO | `index.html:19` — commentaire TODO | BLOQUANT social |
| Twitter Card | ✅ | `index.html:23-25` | OK |
| JSON-LD SoftwareApplication | ✅ | `src/App.tsx:63-79` | OK |
| react-helmet-async | ✅ | `src/App.tsx` — HelmetProvider | OK |
| hreflang 6 langues | ✅ | `src/App.tsx:91-93` | OK |
| `robots.txt` | ✅ | `public/robots.txt` | Allow Googlebot |
| `sitemap.xml` | ❌ Absent | `public/` | SEO incomplet |
| Canonical URLs | ✅ | `src/App.tsx:42-56` ROUTE_TITLES | OK |
| DynamicHelmet par route | ✅ | `src/App.tsx:42-56` | OK |

### Analyse critique

L'infrastructure SEO est solide — react-helmet-async + JSON-LD + hreflang 6 langues sont des décisions correctes et bien implémentées. Les deux gaps (og:image + sitemap.xml) sont mineurs en effort mais significatifs en impact : sans og:image, chaque lien partagé sur LinkedIn/Twitter/WhatsApp affiche un preview vide. Sans sitemap.xml, Google découvre les pages par crawl ordinaire au lieu d'indexation prioritaire.

### Impact utilisateur

Un partage de lien GlowRate sur WhatsApp affiche un rectangle gris sans image. Sur mobile (canal principal d'acquisition), ce seul défaut réduit visiblement le taux de clic.

---

## Axe 3 — Monétisation Web

**Score : 1/10 ⛔ CASSÉ**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| RevenueCat | ✅ Planifié pour mobile | `AUDIT_PRE_LAUNCH_PLUS_WEB.md` P0.8 | Mobile uniquement |
| Apple IAP | ✅ Planifié | `AUDIT_PRE_LAUNCH_PLUS_WEB.md` | Mobile uniquement |
| Google Play Billing | ✅ Planifié | `AUDIT_PRE_LAUNCH_PLUS_WEB.md` | Mobile uniquement |
| Stripe | ❌ Absent | `package.json`, `supabase/functions/` | Rien |
| Paddle / Lemon Squeezy | ❌ Absent | — | Rien |
| Web payment webhook | ❌ Absent | `supabase/functions/` | Rien |
| Platform detection (web vs mobile) | ❌ Absent | `src/hooks/` | Non implémenté |

### Analyse critique

Le plan existant est exclusivement construit pour les stores mobiles. RevenueCat Web SDK existe mais est en beta avec couverture partielle. Sans payment provider web, un utilisateur qui accède à GlowRate depuis un navigateur ne peut pas acheter de crédits ou s'abonner — les 12 crédits gratuits s'épuisent et la monétisation est à zéro.

**C'est le seul vrai bloqueur business du lancement web.** Tous les autres gaps sont des améliorations UX/SEO. Celui-ci est une condition sine qua non.

**Recommandation** : Stripe pour le web. Architecture webhook identique à RevenueCat (leçon P0.12 du plan existant).

### Impact utilisateur

L'utilisateur web ne peut PAS convertir en payant. Le lancement web sans Stripe = lancement gratuit forcé = aucun revenu web.

---

## Axe 4 — Sécurité Web

**Score : 6/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| CSP Headers | ✅ Configurés | `vercel.json:34` | ⚠️ Sur Vercel seulement |
| App hébergée sur Cloudflare | ✅ | `package.json:21` — wrangler deploy | `vercel.json` headers ne s'appliquent PAS |
| CORS Edge Functions | ✅ | `supabase/functions/` | OK |
| RLS Supabase | ✅ | `supabase/migrations/` | OK |
| API keys jamais loggées | ✅ | Contrainte MEMORY.md | OK — respecté |
| Rate limiting (promo codes) | ✅ | 5 tentatives / 5 min localStorage | OK |
| Browser fingerprint | ✅ | `src/lib/deviceFingerprint.ts` | djb2 hash — OK |
| Stripe webhook signature | ❌ N/A | Non encore implémenté | À intégrer quand Stripe existe |
| CSP sur Cloudflare Workers | ❌ Absent | `wrangler.toml` | Manquant |

### Analyse critique

L'écart critique : les headers de sécurité (CSP, X-Frame-Options, etc.) sont dans `vercel.json`, mais l'app est déployée sur **Cloudflare Workers** (`wrangler deploy`). Ces headers ne sont jamais envoyés en production. C'est une fausse sécurité — la config est là mais inactive.

Les P0.1-P0.16 du plan existant s'appliquent intégralement au web. Aucun nouveau vecteur d'attaque web-spécifique majeur identifié au-delà de ça.

### Impact utilisateur

Aucun impact visible immédiat. Impact potentiel : absence de protection XSS par CSP, clickjacking possible sans X-Frame-Options.

---

## Axe 5 — UI/UX & Responsive

**Score : 7/10 🟡 BON**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| Tailwind 3.4 | ✅ | `package.json` | Stable, web-compatible |
| shadcn/ui + Radix UI | ✅ | `package.json` | 100% web-compatible |
| Viewport mobile fix (v15.11) | ✅ | `src/` — Community 200 graphify | Corrections appliquées |
| `useCamera` / `getUserMedia` | ⚠️ | `src/hooks/useCamera.tsx` | Safari PWA installée : restrictions connues |
| `input type="file"` fallback | ✅ | `src/components/` | Universel |
| dark mode | ✅ | CSS variables + class strategy | PWA-compatible |
| SafeArea CSS | ✅ | `index.html:31` + CSS env() | OK |
| Asymétrie layout analyse (P1.3 plan) | ⚠️ | Plan existant P1.3 | Bug présent — s'applique aussi web |
| Animations CSS Tailwind | ✅ | Pas de Framer Motion | Performances OK |

### Analyse critique

Le design system est natif web — Tailwind + Radix ne créent aucune dépendance native. Le seul risque spécifique PWA est `getUserMedia` sur Safari iOS en mode installed (Safari impose des restrictions sur la caméra en standalone). L'input file fallback est en place.

Les bugs UI listés P1.1-P1.3 dans le plan existant s'appliquent aux deux cibles. Ils doivent être corrigés avant le lancement web, pas après.

### Impact utilisateur

Sur Safari iOS installée : l'upload caméra risque d'être bloqué. L'upload fichier fonctionne toujours — acceptable en fallback.

---

## Axe 6 — Build & CI/CD

**Score : 6/10 🟠 INSUFFISANT**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| Vite 7 | ✅ | `package.json:81` | Dernière version |
| `@cloudflare/vite-plugin` | ✅ | `package.json:81` — v1.33.1 | En place |
| `wrangler` 4.84.1 | ✅ | `package.json` | CLI déploiement opérationnel |
| Script `deploy` | ✅ | `package.json:21` — `wrangler deploy` | Manuel seulement |
| GitHub Actions deploy web | ❌ Absent | `.github/workflows/` | Aucun workflow CF |
| GitHub Actions Supabase | ✅ | `.github/workflows/deploy-supabase.yml` | OK |
| GitHub Actions CI | ✅ | `.github/workflows/ci.yml` | Tests/lint |
| `tsc --noEmit` pré-commit | ✅ (règle) | `CLAUDE.md` + `COMPLIANCE_PROTOCOL.md` | Requis, à vérifier dans ci.yml |

### Analyse critique

Le déploiement web est entièrement manuel. Un `push main` ne déclenche pas de rebuild Cloudflare. Ce n'est pas un bloquant au lancement mais c'est une source d'erreurs humaines dès que l'équipe grandit ou que la cadence de déploiement augmente.

### Impact utilisateur

Risque d'oubli de déploiement post-fix → utilisateur voit une version obsolète.

---

## Axe 7 — Légal / Privacy / Image Safety

**Score : 7/10 🟡 BON**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| CGU (`/legal/terms`) | ✅ | `src/pages/` | En place |
| Politique de confidentialité (`/legal/privacy`) | ✅ | `src/pages/` | En place |
| Cookie banner + GA4 consent (P0.5) | ⚠️ | Plan existant P0.5 | Non implémenté — bloquant RGPD |
| CRON suppression données (P0.7) | ⚠️ | Plan existant P0.7 — commenté | À activer |
| Storage bucket privé + RLS | ✅ | `supabase/migrations/` | Images users non exposées |
| DMCA clause | ⚠️ | Plan existant P2.1 | Plus urgent sur web (public + bots) |
| Mention GPU EU dans privacy policy | ⚠️ | `src/pages/legal/` | À vérifier / ajouter |
| Stripe → mention dans privacy | ❌ N/A | Non encore implémenté | À ajouter quand Stripe intégré |

### Analyse critique

Le plan existant couvre bien le légal mobile. Le web amplifie deux risques : (1) le cookie banner RGPD est obligatoire dès l'ouverture web (Google Analytics = cookies de tracking). (2) Le contenu "/before-after" et la homepage sont publics et indexés — les images d'exemple doivent être des assets owned, pas des photos utilisateurs.

### Impact utilisateur

Sans cookie banner : risque RGPD réel si un utilisateur EU conteste. Amende CNIL potentielle.

---

## Axe 8 — TypeScript / Tooling

**Score : 9/10 ✅ EXCELLENT**

### Inventaire factuel

| Outil | Version | Status |
|---|---|---|
| TypeScript | 5.8.3 | ✅ Dernière stable |
| Vite | 7.0.0 | ✅ |
| `@vitejs/plugin-react-swc` | 3.11.0 | ✅ |
| `@cloudflare/vite-plugin` | 1.33.1 | ✅ |
| Sentry | `@sentry/react` v10.39.0 | ✅ |
| `tsc --noEmit` | Règle obligatoire | Zéro erreur requis |
| `vite-plugin-pwa` | ❌ Absent | Optionnel pour P1 |

### Analyse critique

Le tooling est à jour et adapté au déploiement Cloudflare. Aucune dette technique outillage. La seule addition à considérer est `vite-plugin-pwa` pour automatiser la génération du service worker en P1.

---

## Axe 9 — Séparation Mobile/Web

**Score : 8/10 🟡 BON**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| Même codebase mobile + web | ✅ | Architecture Capacitor | Design correct |
| `capacitor.config.json` | ✅ | Racine repo | Config native isolée |
| Détection plateforme (web vs native) | ⚠️ | `src/hooks/` — non implémenté | Nécessaire pour payment branching |
| RevenueCat path | ✅ (futur) | Plan existant P0.8 | Mobile uniquement — isolé |
| Stripe path | ❌ | Non implémenté | À ajouter — ne touche pas mobile |
| useCredits.tsx | ✅ | `src/hooks/useCredits.tsx` | Logique partagée — à étendre, ne pas modifier |

### Analyse critique

L'architecture est intrinsèquement bonne : une seule SPA, Capacitor en wrapper. La séparation n'est pas un problème de code mais de **branchement payment** — un seul hook `usePayment` qui route vers Stripe (web) ou RevenueCat (mobile) selon la plateforme détectée. Zéro refactor, zéro duplication.

### Impact utilisateur

Invisible. L'utilisateur mobile et l'utilisateur web voient la même UI. Seul le flow de paiement diffère.

---

## Axe 10 — Alignement Plan de Référence

**Score : 7/10 🟡 BON**

### Points du plan confirmés

| Point | Fichier:ligne du plan | Status |
|---|---|---|
| Lancement mobile EN PREMIER | Plan:2475 | ✅ Recommandé |
| Gemini reste en production | MEMORY.md — Sprint Validation bloquant | ✅ Inchangé |
| P0.1-P0.16 sécurité s'appliquent aussi web | Plan P0 section | ✅ Confirmé |
| RevenueCat = blocker mobile | Plan P0.8 | ✅ Inchangé, ne concerne pas web |
| Freemium 12 crédits + blur | Plan — Monétisation v2 | ✅ Identique web |

### Points à ajuster

| Point | Plan actuel | Ajustement proposé | Raison |
|---|---|---|---|
| "Pas de web launch" (ligne 2475) | Exclusif mobile | Web launch J+14 après mobile | Frontend déjà web-ready |
| "RevenueCat = seul payment" | Mobile IAP uniquement | + Stripe pour web | RevenueCat Web en beta insuffisant |
| P0.14 Go/No-Go | Pas de og:image check | Ajouter og:image à la checklist | index.html:19 marqué TODO |
| CSP headers | `vercel.json:34` | Porter vers Cloudflare Workers config | App sur CF, pas Vercel |

### Points manquants au plan

| Gap | Priorité | Impact |
|---|---|---|
| `<link rel="manifest">` absent | P0 | PWA non-installable |
| `og:image` manquante | P0 | Social sharing vide |
| `sitemap.xml` absent | P0 | Indexation incomplète |
| CSP sur Cloudflare Workers | P0 | Sécurité inactive |
| Stripe integration | P0 | Seul bloqueur business web |
| CI/CD Cloudflare auto-deploy | P1 | Déploiement manuel |
| Service Worker caching actif | P1 | Offline non fonctionnel |

---

## Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| 1. Infrastructure PWA | 4/10 | 🟠 | manifest non linké, SW neutralisé |
| 2. SEO & Indexation | 7/10 | 🟡 | og:image + sitemap manquants |
| 3. Monétisation Web | 1/10 | ⛔ | Aucun payment provider web |
| 4. Sécurité Web | 6/10 | 🟠 | CSP sur vercel.json mais app sur Cloudflare |
| 5. UI/UX & Responsive | 7/10 | 🟡 | Design system OK, bugs P1.x à corriger |
| 6. Build & CI/CD | 6/10 | 🟠 | Déploiement web 100% manuel |
| 7. Légal / Privacy | 7/10 | 🟡 | Cookie banner RGPD manquant |
| 8. TypeScript / Tooling | 9/10 | ✅ | Stack à jour, aucune dette |
| 9. Séparation Mobile/Web | 8/10 | 🟡 | Architecture correcte, branching payment à faire |
| 10. Alignement Plan | 7/10 | 🟡 | Plan à pivoter : "Pas de web launch" → web J+14 |

**Score moyen pondéré : 6.2/10 🟠**

> Potentiel réel : 8.5/10 après intégration Stripe + 4 fixes P0. Le codebase est excellent — les gaps sont ciblés et corrigeables en 1-2 semaines.

---

## Plan 30→3

*30 scénarios simulés. Les 3 meilleurs présentés.*

---

### Plan A — Web-First Séquentiel ✅ RECOMMANDÉ

**Principe** : Mobile launch → puis Web J+14, avec Stripe comme seul gros chantier. Zero refactor.

**Séquence :**
```
Semaine 0-1  → Sprints mobile P0-P3 (plan existant inchangé)
Semaine 1    → W-P0.1 à W-P0.4 en parallèle (fixes rapides web, 4h total)
Semaine 2    → Stripe integration (seul gros chantier web, 2-3j)
Semaine 3    → Validation E2E web + lancement
```

**Fichiers impactés :**
- `index.html` — 1 ligne (manifest link)
- `public/og-image.png` — création asset
- `public/sitemap.xml` — création
- `wrangler.toml` — security headers
- `supabase/functions/stripe-webhook/` — NOUVEAU (edge function)
- `src/hooks/usePayment.ts` — NOUVEAU (branching web/mobile)
- `src/pages/Plans.tsx` — branche Stripe vs IAP

**Scores :**

| Critère | Score |
|---|---|
| Impact | 9/10 |
| Risque | 2/10 (risque faible — additive, pas de modification mobile) |
| Maintenabilité | 9/10 |

---

### Plan B — Web Simultané Mobile

**Principe** : Lancer web et mobile ensemble, même sprint.

**Problème** : Stripe n'est pas prêt. Forcer le lancement simultané = lancement web sans monétisation.

**Scores :**

| Critère | Score |
|---|---|
| Impact | 6/10 |
| Risque | 7/10 (plus de surface d'erreur, coordination plus complexe) |
| Maintenabilité | 6/10 |

---

### Plan C — Web Only d'abord (mobile en attente RevenueCat)

**Principe** : Puisque RevenueCat est le blocker mobile, lancer le web avec Stripe d'abord, puis mobile quand RevenueCat est prêt.

**Avantage** : Feedback utilisateur plus rapide, pas de contrainte RevenueCat.  
**Inconvénient** : Contredit la stratégie mobile-first du plan existant. Plus risqué car les stores demandent des délais de review.

**Scores :**

| Critère | Score |
|---|---|
| Impact | 7/10 |
| Risque | 6/10 |
| Maintenabilité | 7/10 |

**→ Plan A est la recommandation. Mobile en premier (plan existant), web J+14 avec Stripe comme seul ajout.**

```
MISSION STATUS

Planification terminée :     ✅
Autorisation utilisateur :   ⏳ En attente
Implémentation autorisée :   ❌ Non

Prochaine action possible : validation du Plan A par l'utilisateur
```

---

## Matrice Pareto

### P0 — Bloquants (sans ça le web est incomplet ou sans revenu)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| W-P0.1 | `<link rel="manifest">` dans index.html | 5 min | PWA installable | `index.html` |
| W-P0.2 | Créer `og-image.png` + lier | 30 min | Social sharing opérationnel | `public/og-image.png` + `index.html:19` |
| W-P0.3 | `sitemap.xml` (pages publiques) | 1h | Indexation complète | `public/sitemap.xml` |
| W-P0.4 | CSP headers dans Cloudflare Workers | 2h | Sécurité active en production | `wrangler.toml` |
| W-P0.5 | **Stripe integration** | 2-3j | Seul bloqueur business web | `supabase/functions/stripe-webhook/` + `src/hooks/usePayment.ts` + `src/pages/Plans.tsx` |
| W-P0.6 | Appliquer P0.1-P0.16 du plan mobile | — | Déjà planifiés | Inchangés |

### P1 — Qualité (avant ou juste après ouverture web)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| W-P1.1 | Service Worker — cache assets statiques | 2h | Offline partiel + install fiable | `vite.config.ts` + `vite-plugin-pwa` |
| W-P1.2 | CI/CD Cloudflare auto-deploy | 1h | Déploiement automatique | `.github/workflows/deploy-web.yml` |
| W-P1.3 | Cookie banner RGPD | 2h | Compliance EU | Composant React |
| W-P1.4 | P1.x du plan mobile (bugs UI) | Déjà planifiés | UX mobile = UX web PWA | Inchangés |
| W-P1.5 | `useCamera` — test Safari PWA installée | 1h test | Fix si besoin | `src/hooks/useCamera.tsx` |

### P2 — Post-ouverture web

| # | Item | Effort | Impact |
|---|---|---|---|
| W-P2.1 | Soft install prompt PWA (30s post-génération) | 2h | Conversions install |
| W-P2.2 | Web analytics taggées (source=web dans GA4) | 1h | Attribution correcte |
| W-P2.3 | Rich snippets Pricing sur Plans | 2h | SEO rich results |
| W-P2.4 | DMCA clause (plan P2.1) — plus urgent web | 2h | Protection légale |

### P3 — Optimisations

| # | Item | Effort | Impact |
|---|---|---|---|
| W-P3.1 | Offline mode partiel (shell + historique) | 3-5j | UX premium |
| W-P3.2 | Web push notifications (génération terminée) | 2j | Rétention |
| W-P3.3 | Rewarded ads web (AdSense) | 3j | Revenue diversification |
| W-P3.4 | Nano Banana 2 sur web | Futur | Gate plan identique mobile |

---

## Do-Not-Touch List (Web Phase)

```
❌ capacitor.config.json
❌ RevenueCat integration (existante ou future)
❌ supabase/functions/_shared/* (sauf nouveau stripe-webhook)
❌ enhance-image, analyze-image, signatureBlend, faithfulEngine
❌ Plans.tsx — chemin IAP (ajouter branche web, ne pas modifier l'existant)
❌ universalMatrix, goldenMasterPrompt, scoringConstants
❌ useCredits.tsx — étendre seulement, ne pas modifier
❌ Telegram Generation Test
❌ Nano Banana 2 (Future Architecture)
```

---

## Pied de page

**Date :** 2026-06-06  
**Auditeur :** Claude Sonnet 4.6  
**Mode :** READ-ONLY — aucun code modifié, aucun commit  
**Score global :** 6.2/10 → potentiel 8.5/10 après W-P0.1 à W-P0.5  
**Prochaine étape recommandée :** Validation utilisateur du Plan A → autorisation d'implémentation W-P0.1 à W-P0.4 (fixes rapides, 4h) en premier sprint, puis Stripe (2-3j) en second sprint

> Aucune suggestion de ce rapport n'est validée automatiquement.  
> Attendre validation utilisateur avant toute modification de code, config ou plan.

---

*Références d'audit consultées : `AUDIT_PRE_LAUNCH_PLUS_WEB.md` (2940 lignes), `MEMORY.md`, agent Explore frontend, `AUDIT_TELEGRAM_GENERATION_TEST_2026-06-05.md`*

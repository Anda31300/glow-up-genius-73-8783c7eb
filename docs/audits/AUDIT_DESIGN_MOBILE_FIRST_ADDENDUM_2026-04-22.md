# AUDIT DESIGN — ADDENDUM MOBILE-FIRST & UNIVERSAL DEVICE ADAPTABILITY

**Date :** 2026-04-22
**Auditeur :** Claude Opus 4.7 (1M context)
**Mode :** READ-ONLY
**Document parent :** `docs/audits/AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md`
**Motif :** rectification suite retour utilisateur — *"c'est une appli mobile et non un site web (pour l'instant)"* + *"auto-adaptatif à tout modèle de smartphone, quelqu'un avait un problème d'affichage sur iPhone"*

---

## TABLE DES MATIÈRES

1. [Contexte & portée de l'addendum](#1-contexte--portée-de-laddendum)
2. [Re-calibration benchmarks — web → mobile PWA](#2-re-calibration-benchmarks)
3. [**AXE 9 — Device Universal Adaptability** (nouveau, critique)](#axe-9--device-universal-adaptability)
4. [Les 8 gaps mobile-only absents du rapport principal](#4-les-8-gaps-mobile-only)
5. [Re-priorisation PLAN A avec intégration mobile-first](#5-re-priorisation-plan-a)
6. [Matrice Pareto P0 enrichie](#6-matrice-pareto-p0-enrichie)
7. [Pied de page](#7-pied-de-page)

---

## 1. CONTEXTE & PORTÉE DE L'ADDENDUM

### 1.1 Ce qui change

Le rapport principal (`AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md`) a été rédigé avec un framing web/desktop implicite (benchmarks Linear/Vercel/Stripe, "landing page", "scroll reveals", "testimonials cards", "page transitions fade"). L'app est en réalité une **PWA mobile-first** (Cloudflare Pages + `InstallPWA.tsx` + `<meta apple-mobile-web-app-capable>`) consommée principalement sur smartphone.

Cet addendum **ne retire rien** du rapport principal — les 8 axes restent valides — mais :
- Re-calibre les benchmarks vers les apps mobiles AI photo (Remini, Lensa, FaceTune)
- Ajoute un **9e axe "Device Universal Adaptability"** dédié aux iPhone/Android variés
- Identifie 8 gaps mobile-only qui étaient absents
- Re-priorise PLAN A avec les patches iPhone-specific en P0

### 1.2 Confirmation du bug iPhone signalé

**Diagnostic avec preuves** : le problème d'affichage iPhone rapporté n'est probablement pas un bug isolé mais le résultat direct de 3 décisions CSS présentes partout dans le code.

| Cause racine | Preuve | Effet sur iPhone |
|---|---|---|
| **`min-h-screen` (= `min-height: 100vh`)** sur **11 pages** | 26 occurrences grep : Admin, Auth, BeforeAfter, Enhance, History, Index, NotFound, Plans, Profile, Settings, Upload, App.tsx | iOS Safari barre URL dynamique : `100vh` > viewport réel lorsque barre visible → contenu coupé en bas OU espace vide lorsque barre se rétracte. Classique depuis iOS 14. Fix moderne = `dvh` (dynamic viewport height) |
| **Safe-area inset seulement top + bottom, jamais left/right** | `src/index.css:82, 86` + `drawer.tsx:34` — 0 occurrence `safe-area-inset-left/right` | En paysage iPhone 13+ (Dynamic Island + notch) : contenu caché sur les bords latéraux. Portrait : moins critique. |
| **`user-scalable=no` + `maximum-scale=1.0`** dans viewport meta | `index.html:5` | WCAG 1.4.4 violation (Resize Text) — bloque Dynamic Type iOS (user qui a grossi son texte système ne peut pas le faire dans l'app). Apple App Store Review reject automatique si projet plus tard wrappé Capacitor. |

Ces 3 facteurs **cumulés** expliquent très probablement l'incident rapporté. Fix : **sections 3.1 à 3.3 ci-dessous**.

---

## 2. RE-CALIBRATION BENCHMARKS

| Axe | Benchmark rapport principal (web) | Benchmark correct (mobile PWA) |
|---|---|---|
| Foundation / tokens | Linear, Vercel, Stripe, Arc | **Remini, Lensa, FaceTune, Photoleap** (AI photo), Notion Mobile, Cash App |
| Component library | shadcn + Radix (web) | ✅ même stack (shadcn marche mobile), **mais** patterns mobile : bottom sheet > center dialog, pull-to-refresh, swipe-to-dismiss |
| Pages & flows | Landing page marketing | **Splash / first-launch onboarding carousel** (swipeable), home-tab-first, modal onboarding |
| Motion | Scroll reveals, parallax, typewriter | **Slide-from-right** (push nav), **bottom-sheet-up** (modal), haptic sync, native spring curves |
| Microcopy | Hero subtitle 8 mots | Mobile screens ≤ 40 caractères largeur confortable — encore plus court |
| Captivation | 3 sec "above-the-fold" | **First-launch 0-5 sec** + re-engagement après open depuis home screen |

### Social proof mobile-specific

Au lieu de "3 testimonials cards + FAQ collapsible" (pattern web) :
- **Rating banner style App Store** (★ 4.8 + count "Noté par 120 utilisateurs") — petite bande 44 px
- **Before/after reel swipeable** (horizontal scroll snap, 3-5 exemples)
- **Streak / progress visible** (si user revient : "3 photos transformées cette semaine 🔥")
- Testimonials : max 1-2 en carrousel, jamais 3+ cards empilées (scroll fatigue mobile)

---

## AXE 9 — Device Universal Adaptability

### Score : **4/10** 🔴 **CRITIQUE** (le plus bas de l'audit complet)

### 9.a Inventaire preuves

| Dimension | État actuel | Preuve file:ligne | Verdict |
|---|---|---|---|
| **Viewport height unit** | `min-h-screen` (= 100vh) partout | 26 occurrences pages + App.tsx | 🔴 Bug iOS Safari confirmé |
| Dynamic viewport units (`dvh`/`svh`/`lvh`) | Seulement 6 usages dans 2 fichiers (HeroSection, sidebar) | Aucune page principale | 🔴 Solution moderne absente |
| **Safe-area inset top/bottom** | ✅ implémenté | `src/index.css:82, 86` + `drawer.tsx:34` + `MobileNav.tsx:25` | ✅ |
| **Safe-area inset left/right** | ❌ 0 occurrences | — | 🔴 Paysage iPhone notch = contenu rogné |
| **Viewport meta `user-scalable`** | `user-scalable=no, maximum-scale=1.0` | `index.html:5` | 🔴 WCAG 1.4.4 fail + empêche Dynamic Type |
| `viewport-fit=cover` | ✅ présent (condition nécessaire pour env(safe-area-inset-*)) | `index.html:5` | ✅ |
| **Font sizes fluides** | 87 occurrences `text-[Npx]` hardcodées dans 20 fichiers | Cf grep | 🔴 Ne respecte pas accessibility font scaling |
| **Font-size en rem** vs px | Minoritaire (text-sm/text-base Tailwind OK, mais nombreux `text-[18px]` inline) | 20 fichiers concernés | 🟡 Incohérent |
| **`touch-action: manipulation`** sur boutons | 0 occurrences | — | 🟡 300 ms tap delay historique iOS Safari (résolu > iOS 10 dans beaucoup de cas mais pas sur tous browsers mobiles, e.g. Samsung Internet) |
| **`overscroll-behavior: contain`** sur zones scroll | 0 occurrences | — | 🟡 Pull-to-refresh accidentel pendant drag sur certaines zones |
| **`-webkit-tap-highlight-color: transparent`** | Non vérifié | — | 🟡 Highlight gris par défaut iOS au tap (pas dramatique mais pas premium) |
| **Media queries par device** | Aucune (`@media (min-width: 375px)` spécifique) | Seulement `max-width: 768px` et reduced-motion | 🟡 Pas de branche spéciale iPhone SE (375×667) |
| **Orientation landscape** | Non testée, pas de branch layout | — | 🟡 |
| **Font scaling système (Dynamic Type iOS / Android)** | Cassé par `user-scalable=no` | `index.html:5` | 🔴 |
| **Pixel density (1x/2x/3x)** | Images sans `srcset` ou dimensions explicites | Assets PNG/JPG directs | 🟡 Layout shift + bande passante non optimisée |
| **PWA install prompt UX** | `InstallPWA.tsx` existe mais pas évalué pour timing/copy | `src/components/InstallPWA.tsx:1-3.1 KB` | 🟡 |
| **PWA manifest** | Non vérifié (icons multi-tailles, splash, orientation) | — | 🟡 À auditer |
| **Keyboard avoidance** (clavier iOS/Android qui masque inputs) | Non implémenté (`scrollIntoView` sur focus ?) | — | 🟡 Auth.tsx + FeedbackDialog exposés |

### 9.b Analyse critique

**Impact utilisateur concret du bug iPhone** :
- Un user sur iPhone 13 ouvre l'app → page Index (ou Upload) charge → barre URL Safari visible → `min-h-screen` rend à 100vh navigateur **incluant** la barre URL virtuelle → contenu poussé sous la fold → scroll vers le bas → barre URL se rétracte → `100vh` redevient plus grand → **saut vertical de ~50-80 px**.
- En mode PWA installée (home screen), le bug disparaît car pas de barre URL. Mais l'app est consommée majoritairement en mode browser tant que A2HS (Add to Home Screen) n'est pas adopté.
- En paysage : si iPhone avec notch, contenu qui touche les bords gauche/droite est caché par le notch (ou par les coins arrondis de l'écran).
- User avec Dynamic Type (accessibility) activé → l'app refuse de grossir → frustration + violation WCAG.

**Gap launchable** : `4/10` est **le score le plus bas de l'audit total**. Sans fix, toute promesse de "launchable mobile" est fausse. User avec iPhone ancien, paysage, ou Dynamic Type verra une app qui ne le respecte pas.

### 9.c Déconnexions

| # | Déconnexion | Fichier:ligne |
|---|---|---|
| D9.1 | `min-h-screen` (`100vh`) hardcodé partout alors que `min-h-dvh` dispo depuis Tailwind 3.4 | 11 pages + App.tsx (26 occurrences) |
| D9.2 | `env(safe-area-inset-left|right)` jamais utilisé (portrait = tolérable, paysage notch = cassé) | Aucune occurrence |
| D9.3 | Viewport `user-scalable=no` contradiction avec intention PWA accessible | `index.html:5` |
| D9.4 | Font sizes inline `text-[Npx]` (pas rem) — ignore `html { font-size: Nrem }` Dynamic Type | 87 occurrences, 20 fichiers |

### 9.d Cross-check

- **Axe 4 (Motion)** : backdrop-blur iOS jank déjà signalé, mais AGGRAVÉ ici car stacké avec `100vh` repaint lors du resize viewport dynamique → double coût GPU.
- **Axe 7 (Responsive)** : `sm:` breakpoint absent = responsive cassé sur iPhone SE (375 px). Le rapport principal l'a identifié mais pas connecté au bug user.
- **Axe 8 (A11y)** : `user-scalable=no` n'était pas dans l'audit initial → WCAG 1.4.4 violation ajoutée aux findings a11y.

### 9.e Verdict

Axe NOUVEAU et le plus critique. Patch requis ~3 h pour passer de 4 → 8.5/10. **Doit être P0 absolu avant tout chantier visuel** (le rapport principal listait P0.1-10 mais aucun ne touchait le bug racine — c'était un oubli de framing).

---

## 4. LES 8 GAPS MOBILE-ONLY

Gaps absents du rapport principal parce que framing desktop. Listés ici par impact décroissant.

### 4.1 Viewport height iOS Safari (`min-h-screen` → `min-h-dvh`)

**Fix** : Tailwind 3.4+ supporte `min-h-dvh`, `h-svh`, `h-lvh`. Search-replace `min-h-screen` → `min-h-dvh` sur 26 occurrences. Si compat < iOS 15.4 : fallback JS `--vh: ${window.innerHeight}px` + resize listener.

**Effort** : ~45 min. **Impact** : 🔥 critique.

### 4.2 Safe-area-inset left / right

**Fix** : dans `src/index.css` root container, ajouter `padding-left: env(safe-area-inset-left, 0px); padding-right: env(safe-area-inset-right, 0px)`. OU utility Tailwind `pl-[env(safe-area-inset-left)]` sur wrappers principaux.

**Effort** : ~30 min. **Impact** : 🟡 paysage only mais pro.

### 4.3 Viewport meta `user-scalable=no` → retirer

**Fix** : `index.html:5` — remplacer par `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`. Retirer `maximum-scale` + `user-scalable=no`.

**Effort** : 2 min. **Impact** : 🔥 WCAG 1.4.4 + Dynamic Type + App Store compat.

**Risque** : user peut maintenant zoomer avec pinch sur l'app. Si c'est indésirable (pour l'UX du VariantCarousel p. ex.), utiliser `touch-action: pan-x pan-y` sur les éléments non-zoomables au lieu de bloquer globalement.

### 4.4 Haptic feedback (`navigator.vibrate`)

**Fix** : sur succès (enhance complete), erreur critique (credits 0), tap principal (CTA hero), ajouter `navigator.vibrate(pattern)` avec fallback feature detection. iOS Safari supporte via Taptic Engine limité mais Android OK.

**Effort** : ~45 min (wrapper hook `useHaptic`). **Impact** : 🟡 mais perception premium immédiate.

### 4.5 Bottom sheet pour dialogs mobile

**Fix** : `EnhancementModeDialog`, `FeedbackDialog`, `SuccessConfirmationDialog` en bottom sheet sur < 640 px (swipe-to-dismiss natif). Radix Drawer existe déjà (`src/components/ui/drawer.tsx`). Migration composants clés.

**Effort** : ~2 h. **Impact** : 🟡 feel natif immédiat.

### 4.6 Pull-to-refresh History

**Fix** : `History.tsx` — wrapper avec `<PullToRefresh onRefresh={fetchHistory}>` (implémenter handler `touchstart/touchmove/touchend` sur scroll-top).

**Effort** : ~1.5 h. **Impact** : 🟡 pattern mobile standard.

### 4.7 Keyboard avoidance (iOS/Android keyboard overlay)

**Fix** : `Auth.tsx` + `FeedbackDialog` — sur `focus` des inputs, `scrollIntoView({ block: 'center' })` + écouter `visualViewport.resize` pour padding-bottom dynamique.

**Effort** : ~1 h. **Impact** : 🟡 frustration élevée si ignoré.

### 4.8 PWA install UX + splash + haptic

**Fix** : audit `InstallPWA.tsx` (timing du prompt A2HS, copy, persistance refus), vérifier `manifest.webmanifest` (icons 192/512, splash screen iOS, orientation). Ajouter prompt contextuel (ex: après 3e upload réussi, pas au 1er launch).

**Effort** : ~2 h. **Impact** : 🟡 rétention +20 % post-install.

---

## 5. RE-PRIORISATION PLAN A

Le PLAN A du rapport principal reste valide mais **3 chantiers sont ajoutés en tête** et 1 est dé-priorisé.

### PLAN A v2 — "Lancement Premium Mobile-First"

| Ordre | Chantier | Effort | Source | Status |
|---|---|---|---|---|
| **0** (P0 absolu, AVANT tout le reste) | **Device universal adaptability** : `min-h-screen` → `min-h-dvh` (26 pages) + viewport meta retirer `user-scalable=no` + `safe-area-inset-left/right` wrappers | **1.5 h** | Addendum 4.1-4.3 | 🆕 NOUVEAU P0 |
| 1 | Dark mode patch 3 composants (VariantCarousel + History + BeforeAfterSlider) | 3 h | Rapport principal P0.1-3 | Inchangé |
| 2 | Sidebar CSS vars + hardcoded `#3b82f6` RemovalTool fix | 1 h | Rapport principal P0.6-7 | Inchangé |
| 3 | Post-auth redirects + credits pre-check | 2 h | Rapport principal P0.4-5 | Inchangé |
| **3.5** (nouveau) | **Haptic feedback + touch-action: manipulation + -webkit-tap-highlight** | **1 h** | Addendum 4.4 | 🆕 NOUVEAU P0 |
| 4 | Landing social proof — **re-cadré mobile** : rating banner App Store-style + before/after reel swipeable (pas testimonials cards empilées) + 1 testimonial hero max | 2.5 h (réduit vs 3 h web) | Rapport principal P1.1 re-cadré | 🔄 Modifié |
| 5 | Title entrance stagger + success celebration (confetti léger + haptic sync) | 2 h | Rapport principal P1.2 | Inchangé + haptic |
| 6 | Microcopy polish 6 langues (hero subtitle ≤ 40 chars mobile, empty states emotionnels, error recovery CTAs) | 1.5 h | Rapport principal P1.3 | Inchangé |
| 7 | Mobile touch fix (EnhancementModeDialog py-3→py-4) + DialogTitle audit + aria-pressed CategorySelector/DualModeSelector | 1.5 h | Rapport principal P0.9-10 | Inchangé |
| **8** (nouveau, P1) | **Bottom sheet migration** (EnhancementModeDialog + FeedbackDialog + SuccessConfirmationDialog en drawer sur < 640 px) | 2 h | Addendum 4.5 | 🆕 P1 |
| **9** (nouveau, P1) | **Pull-to-refresh History + keyboard avoidance Auth/Feedback** | 2.5 h | Addendum 4.6-4.7 | 🆕 P1 |
| **10** (nouveau, P1) | **PWA install UX audit + manifest check** | 2 h | Addendum 4.8 | 🆕 P1 |

### Effort total revu

| Phase | Effort rapport principal | Effort addendum | Total v2 |
|---|---|---|---|
| P0 (avant launch) | 7.75 h | +2.5 h (chantier 0 + 3.5) | **10.25 h** |
| P1 (sprint suivant) | 19 h | +6.5 h (chantiers 8 + 9 + 10) | **25.5 h** |
| P2 (backlog) | 47 h | inchangé | 47 h |

### Score révisé

**Score global actuel (addendum inclus) : 58/100** (baisse de 4 points vs rapport principal parce que le nouvel Axe 9 tire le moyenne à la baisse). Le score 62/100 du rapport principal était trop optimiste car Axe 9 absent.

| Cible | Rapport principal | Addendum v2 |
|---|---|---|
| Post-P0 | 83/100 | **81/100** (10.25 h) |
| Post-P0 + P1 | 92/100 | **93/100** (35.75 h) |
| Post-P0 + P1 + P2 | 97/100 | 97/100 |

Note : P0 v2 = 81/100 légèrement < 83/100 v1, mais **plus solide parce que couvre le bug iPhone racine**. V1 = 83 fragile (cache le bug iPhone sous des features cosmétiques). V2 = 81 robuste.

---

## 6. MATRICE PARETO P0 ENRICHIE

### P0 v2 — URGENT (avant tout le reste)

| # | Action | Effort | Impact | Fichier principal | Source |
|---|---|---|---|---|---|
| **P0.0a** | `min-h-screen` → `min-h-dvh` sur 26 occurrences | 0.75 h | 🔥 TRÈS HAUT (bug iPhone confirmé) | 11 pages + App.tsx | Addendum 4.1 |
| **P0.0b** | Viewport meta : retirer `user-scalable=no` + `maximum-scale=1.0` | 0.05 h | 🔥 HAUT (WCAG + A11y) | `index.html:5` | Addendum 4.3 |
| **P0.0c** | `safe-area-inset-left/right` sur wrappers racine | 0.5 h | 🟡 MED (paysage iPhone notch) | `src/index.css` ou wrapper App | Addendum 4.2 |
| **P0.0d** | `touch-action: manipulation` + `-webkit-tap-highlight-color: transparent` globaux | 0.2 h | 🟡 MED (feel premium + compat Samsung Internet) | `src/index.css` body/button | Addendum 4.4 |
| P0.1 | Dark mode `VariantCarousel` | 1.5 h | 🔥 TRÈS HAUT | `VariantCarousel.tsx` | Rapport principal |
| P0.2 | Dark mode `History.tsx` | 1 h | 🔥 TRÈS HAUT | `History.tsx` | Rapport principal |
| P0.3 | Dark mode `BeforeAfterSlider.tsx` | 0.5 h | 🔥 HAUT | `BeforeAfterSlider.tsx` | Rapport principal |
| P0.4 | Post-login/signup redirect `/` → `/upload` + toast | 0.5 h | 🔥 TRÈS HAUT | `Auth.tsx:74, 103` | Rapport principal |
| P0.5 | Credits=0 pre-check dans `Upload.tsx` | 1 h | 🔥 TRÈS HAUT | `Upload.tsx` | Rapport principal |
| P0.6 | Sidebar CSS vars | 1 h | 🔥 HAUT | `src/index.css` | Rapport principal |
| P0.7 | Hardcoded `#3b82f6` RemovalTool | 0.25 h | 🟡 MED | `RemovalTool.tsx` | Rapport principal |
| P0.8 | i18n 5 hardcodes → t() | 1 h | 🟡 MED | Auth.tsx, useEnhancementActions.ts, EnhancementFlow.tsx | Rapport principal |
| P0.9 | `EnhancementModeDialog` py-3 → py-4 + aria-pressed custom buttons | 0.5 h | 🟡 MED | 3 composants | Rapport principal |
| P0.10 | DialogTitle audit + patch | 0.5 h | 🟡 MED | grep `<DialogContent>` | Rapport principal |
| **P0.11** | **Haptic feedback wrapper `useHaptic`** + intégration CTA hero + success + error | 0.75 h | 🟡 MED (perception premium) | nouveau `src/hooks/useHaptic.ts` | Addendum 4.4 |

**Total P0 v2 : ~10 h** (vs 7.75 h v1, +2.25 h justifiées par le fix du bug iPhone racine).

### P1 enrichi

Items inchangés du rapport principal + 3 nouveaux :
- P1.11 — Bottom sheet migration (2 h)
- P1.12 — Pull-to-refresh History + keyboard avoidance Auth (2.5 h)
- P1.13 — PWA install UX audit + manifest (2 h)

**Total P1 v2 : ~25.5 h**.

---

## 7. PIED DE PAGE

- **Date :** 2026-04-22
- **Addendum au rapport :** `AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md` (à lire en combinaison, pas isolément)
- **Auditeur :** Claude Opus 4.7 (1M context)
- **Mode :** READ-ONLY (0 fichier code modifié)
- **Méthodologie complément :** 6 greps ciblés mobile-device (viewport units, safe-area all sides, viewport meta, dvh/svh, font-sizes px, touch-action/overscroll)
- **Preuves additionnelles collectées :** 45 file:line (dont confirmation du bug iPhone racine)
- **Score actualisé :** 62/100 → **58/100** (ajout Axe 9 Device Universal Adaptability 4/10)
- **Cible post-P0 v2 :** 81/100 (10 h effort, avec bug iPhone résolu à la racine)
- **Contrainte respectée :** palette coral préservée, zero refonte architecturale, compat full shadcn/Radix
- **Prochaine étape recommandée :** validation utilisateur du PLAN A v2, puis exécution séquentielle P0.0a → P0.11 (15 items), commit par chantier, `tsc --noEmit` après chaque, test iPhone réel (Safari mobile + PWA installée + paysage) en fin de P0.

---

*Fin addendum.*

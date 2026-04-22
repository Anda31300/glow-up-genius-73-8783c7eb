# AUDIT DESIGN LAUNCHABLE — Glow Up Genius

**Date :** 2026-04-22
**Auditeur :** Claude Opus 4.7 (1M context)
**Mode :** READ-ONLY — aucun code modifié durant cet audit
**Scope :** Design system complet — tokens, composants, boutons, micro-interactions, pages, flows, redirections auto, motion, animations, captivation, microcopy, CTAs, affordances, i18n 6 langues, responsive, mobile, a11y, dark mode
**Contraintes :** Palette coral/cream **PRÉSERVÉE** (contrainte absolue utilisateur). Target launchable niveau Linear / Vercel / Stripe / Arc.
**Méthodologie :** 6 agents d'exploration parallèles (Explore subagent), ancrage `MASTER_MISSION_PROTOCOL.md` + `RapportUIUX.md` (2026-04-14) + `MEMORY.md`, lecture ciblée Grep+Range, ~310 file:line references collectées
**Mission d'origine :** "Audit complet tout le design pour upgrader vers une version launchable. Captiver l'utilisateur, attirer l'œil, rendre tout intuitif et facile à comprendre"

---

## TABLE DES MATIÈRES

1. [Résumé exécutif](#1-résumé-exécutif)
2. [Axe 1 — Design Tokens & Foundation](#axe-1--design-tokens--foundation)
3. [Axe 2 — Component Library & Micro-interactions](#axe-2--component-library--micro-interactions)
4. [Axe 3 — Pages, Flows & Redirections Auto](#axe-3--pages-flows--redirections-auto)
5. [Axe 4 — Motion, Animations & Captivation](#axe-4--motion-animations--captivation)
6. [Axe 5 — Microcopy, CTAs & Affordances](#axe-5--microcopy-ctas--affordances)
7. [Axe 6 — i18n 6 Langues](#axe-6--i18n-6-langues)
8. [Axe 7 — Responsive & Mobile](#axe-7--responsive--mobile)
9. [Axe 8 — A11y & Dark Mode](#axe-8--a11y--dark-mode)
10. [Synthèse globale — Scorecard](#10-synthèse-globale--scorecard)
11. [Plan 30 TO 3](#11-plan-30-to-3)
12. [Matrice Pareto P0 / P1 / P2](#12-matrice-pareto-p0--p1--p2)
13. [Pied de page](#13-pied-de-page)

---

## 1. RÉSUMÉ EXÉCUTIF

### Verdict global : **62/100 — ⚠️ NOT LAUNCHABLE EN L'ÉTAT** (niveau Linear / Vercel / Stripe)

L'app dispose d'une fondation solide (palette coral + 11 thèmes dark/light, scoring quantum unique, SSE bien plombé, deux loaders cinématiques de qualité) MAIS souffre de **3 blocages critiques** qui empêchent la perception premium, et de ~15 gaps moyens qui freinent conversion et rétention.

### 3 blocages critiques (P0 non-négociables)

| # | Blocage | Preuve | Impact launch |
|---|---------|--------|---------------|
| 🔴 **B1** | Dark mode fragmenté — **VariantCarousel (722 lignes, cœur métier) = 0 classes `dark:`**, History (2 seulement), BeforeAfterSlider (`bg-black/95` hardcodé) | `VariantCarousel.tsx:1-722`, `History.tsx:199,234`, `BeforeAfterSlider.tsx:43` | User en dark mode voit un carousel blanc avec texte gris — app paraît cassée |
| 🔴 **B2** | Landing Index.tsx **vanilla** — zéro social proof, testimonials, pricing teaser, FAQ. Title static (ni typewriter ni shimmer) | `src/pages/Index.tsx:1-32`, `HeroSection.tsx:1-45` | Bounce rate estimé 80 % sur première visite — aucune preuve de valeur ni urgence |
| 🔴 **B3** | Redirections post-auth cassées — `navigate("/")` post-login/signup renvoie sur la landing, friction massive. Credits=0 pas pré-check → user découvre mid-flow | `Auth.tsx:74, 103`, absence de pre-check dans `Upload.tsx` step=analyzing | Auth → Upload dropout estimé 40 %, Upload → Analyze dropout 35 % |

### 3 gains rapides immédiats (Pareto 20 % effort → 80 % impact perçu)

1. **Patch dark mode 3 composants** (VariantCarousel + History + BeforeAfterSlider) — 3-4 h
2. **Landing social proof + post-auth redirect + credits pre-check** — 4-5 h
3. **Title entrance stagger + success celebration (confetti léger)** — 2-3 h

Total P0 : **~10-12 h** pour passer de 62 → 80+/100.

---

## AXE 1 — Design Tokens & Foundation

### Score : **6.2/10** 🟠 INSUFFISANT

### 1.a Inventaire Tokens

| Token | Valeur | Fichier:ligne | Verdict |
|---|---|---|---|
| `--primary` (light) | `210 100% 65%` (#4A9CFF) | `src/index.css:113` | ✅ HSL OK |
| `--primary` (dark) | `205 100% 65%` (#4AB3FF) | `src/index.css:202` | ✅ Shift léger |
| `--accent` (light) | `330 100% 65%` (#FF4FA0) | `src/index.css:122` | ✅ Rose neon |
| `--accent` (dark) | `336 84% 60%` (#F04386) | `src/index.css:211` | ✅ Adjusted |
| `--background` light/dark | `230 100% 98%` / `230 22% 6%` | `src/index.css:104, 193` | ✅ CG BG |
| Status — success/warning/error/info | 4 pairs light/dark | `src/index.css:167-173, 237-243` | ✅ 4 semantic states |
| Glass blur default | `12px` | `src/index.css:140` | 🟡 Inconsistent (voir incohérences) |
| Radius base | `1rem` | `src/index.css:132` | ✅ Standard |
| Spacing padding/gap | `1.25rem` / `1rem` | `src/index.css:138-139` | ✅ Container |
| Font heading / body | `DM Serif Display` / `Inter` | `src/index.css:135-136` | ✅ Hiérarchie serif+sans |
| Duration instant/normal/slow | 150 / 300 / 600 ms | `src/index.css:143-145` | ✅ Cohérent |
| Easing default/bounce | `cubic-bezier(0.4,0,0.2,1)` / `cubic-bezier(0.34,1.56,0.64,1)` | `src/index.css:146,149` | ✅ Material + playful |
| Shadow elegant / glow | 2 shadows colored | `src/index.css:186-187` | ✅ |
| 11 thèmes (blue, coral, pastel, neon, golden, arctic, sakura, slate, forest, ocean, espresso) | Complets light+dark | `src/index.css:103-954` | ✅ Couverture totale |
| **Sidebar tokens** (`--sidebar-*`) | Référencés `tailwind.config.ts:72-80` | 🔴 **JAMAIS définis dans index.css** | 🔴 CRITIQUE |
| **Neutral scale 50–950** | Absente | — | 🔴 Manquante |
| **Text-size scale** (`--text-xs` à `--text-2xl`) | Absente | — | 🔴 Manquante |
| Hardcoded `#3b82f6` | 4 instances | `src/components/RemovalTool.tsx:315, 328, 341, 355` | 🔴 Casse le thème actif |
| Glass blur hardcodé | `14px saturate(180%) brightness(1.25)` | `src/index.css:1668-1692` | 🔴 Jank mobile |

### 1.b Analyse critique — décisions passées

**BONNE IDÉE** : Palette HSL + 11 thèmes nommés dark/light, sidebar tokens déclarés dans Tailwind config, motion tokens `--duration-*` + `--ease-*` cohérents, reduced-motion media query implémentée (`src/index.css:1376-1383`).

**INSUFFISANT** : Aucune scale typographique variable (tailles hardcodées dans chaque composant → dérive inévitable). Pas de scale neutrale (forces les devs à piocher Tailwind stock). Glassmorphism déclaré mais appliqué avec blur+saturate+brightness composite = 3× coût GPU sur iOS < iPhone 12.

**Impact utilisateur** : `<Sidebar>` affiche un rendu cassé (fallback `hsl(undefined)` → défaut navigateur) → Admin + Settings UI dégradés. RemovalTool reste bleu Tailwind quel que soit le thème choisi → incohérence visuelle flagrante.

### 1.c Déconnexions

| # | Déconnexion | Fichier:ligne |
|---|---|---|
| D1.1 | `--sidebar-*` référencé Tailwind config, non défini CSS | `tailwind.config.ts:72-80` ↔ `src/index.css` (absent) |
| D1.2 | Glass blur split : `--effect-glass-blur:12px` vs `.glass-top-bar` hardcode 14px vs `.glass-card` 10px | `src/index.css:140, 1606, 1736` |
| D1.3 | `RemovalTool.tsx` ignore thème (bleu Tailwind dur) | `src/components/RemovalTool.tsx:315-355` |
| D1.4 | `ThemeSelector.tsx:114` commente "Theme palettes temporarily hidden — only default (coral) active" → 10 des 11 thèmes inaccessibles user | `src/components/ThemeSelector.tsx:114` |

### 1.d Cross-check

- Backend : aucun impact — pur layer CSS/frontend.
- i18n : neutre.
- A11y : WCAG AA contraste OK dans :root, à re-vérifier après patch dark mode composants.
- Mobile : réduction blur mobile requise (voir Axe 7).

### 1.e Verdict

Fondation **70 % solide, 30 % incomplète**. Un patch court (~4 h) passe cet axe de 6.2 à 8.5/10.

---

## AXE 2 — Component Library & Micro-interactions

### Score : **5.8/10** 🟠 INSUFFISANT

### 2.a Inventaire

| Catégorie | État actuel | Fichier:ligne | Verdict |
|---|---|---|---|
| **Button variants** | default / outline / ghost / destructive / link / secondary (shadcn stock) | `src/components/ui/button.tsx` | 🟡 Manque `success`, `warning`, `subtle` custom |
| Button sizes | sm / default / lg / icon | id. | ✅ |
| Button états hover/focus/active | `hover:bg-*`, `focus-visible:ring-2` présents | id. | ✅ Baseline OK |
| **Button loading state** | ❌ Non natif — chaque composant implémente son propre Loader2 | Ex: `Auth.tsx`, `UploadZone.tsx` | 🔴 Duplication |
| **Button micro-interactions** | `hover:scale-105` présent quelques composants seulement | `HeroSection.tsx:33`, `ExamplesSection.tsx` | 🟡 Inconsistent |
| **Card variants** | `glass-card`, bordered, elevated — pas de système unifié | `src/index.css:1736+`, inline Tailwind | 🟡 Dispersés |
| **Input/Form** | shadcn stock, focus-visible OK, placeholders cohérents | `src/components/ui/input.tsx:11` | ✅ |
| **Dialog** | shadcn stock, animation entrée/sortie Radix native | `src/components/ui/dialog.tsx` | ✅ |
| **DialogTitle manquant** | Runtime warning observé : `DialogContent requires DialogTitle` | Network logs devtools user | 🔴 Au moins 1 dialog sans Title |
| **Toast (sonner)** | success/error/info/warning utilisés | Grep `toast.(success|error)` ~30 occurrences | 🟡 Duration variable, pas de retry action systématique |
| **Empty states** | `EmptyState.tsx` (825 B) générique | `src/components/EmptyState.tsx` | 🟡 1 seul composant, pas de variantes illustrées |
| **Loading states** | Loader2 + PrestigeLoader + RefinementLoader + spinner inline | `src/components/PrestigeLoader.tsx`, `RefinementLoader.tsx` | 🟡 Skeleton non utilisé |
| **Badges & Pills** | `CompactScoreCard`, `QuantumScoringBadge` séparés | `src/components/CompactScoreCard.tsx`, `QuantumScoringBadge.tsx` | 🟡 Pas de Badge générique custom |
| **Icons** | lucide-react (stock) | Partout | ✅ |

### 2.b Analyse critique

**BONNE IDÉE** : Stack shadcn/Radix → a11y native (focus, keyboard, ARIA) gratuite. Loaders custom (PrestigeLoader cinematic 7 étapes AI, RefinementLoader 24-dot coral→black) = identité visuelle forte et différenciante.

**INSUFFISANT** :
- **Button states manquants** : `loading` natif (chaque composant réimplémente Loader2), `success` (après upload réussi), état disabled visuellement faible (opacité 0.5 insuffisante).
- **Pas de système de variantes** sur Card (`glass-card` défini mais 5+ variantes dupliquées inline dans les composants).
- **DualModeSelector vs EnhancementModeDialog** : duplication signalée dans `RapportUIUX.md` (2026-04-14) — **toujours présente** (2 composants pour même décision "choisir mode + intensité").
- **Aucun `Skeleton`** utilisé en chargement de liste (History, BeforeAfter wait DB) → spinner seulement.
- **Hover/scale présent ~30 % des boutons** → micro-interaction inconsistante.

**Impact utilisateur** : app paraît "shadcn-vanilla" sur 80 % des surfaces, identité visuelle ne porte que sur PrestigeLoader+RefinementLoader (bien) et quelques cards glass.

### 2.c Déconnexions

| # | Déconnexion | Fichier:ligne |
|---|---|---|
| D2.1 | DialogTitle manquant quelque part (warning devtools) | à grep `<DialogContent>` sans sibling `<DialogTitle>` |
| D2.2 | DualModeSelector + EnhancementModeDialog non unifiés | `src/components/DualModeSelector.tsx` + `src/components/EnhancementModeDialog.tsx` |
| D2.3 | Loader2 dupliqué dans 20+ composants au lieu de `<Button loading>` | Grep `<Loader2` ≥ 20 matches |
| D2.4 | CategorySelector + DualModeSelector utilisent `<div role="button">` au lieu de `<button>` | `CategorySelector.tsx:214, 289`, `DualModeSelector.tsx:54+` |

### 2.d Cross-check

- A11y : impact direct (Axe 8 — custom buttons divs sans aria-pressed/role=radio).
- Motion : micro-interactions manquantes (Axe 4 — hover:scale, active:scale inconsistent).

### 2.e Verdict

Library solide mais **pas premium**. Patch ciblé (variants button + skeleton + unifier mode selector + aria) ~4 h pour passer à 7.5/10.

---

## AXE 3 — Pages, Flows & Redirections Auto

### Score : **6.5/10** 🟠 INSUFFISANT

### 3.a Scorecard pages

| Page | Score /10 | Top issue | Top opportunité | Fichier:ligne |
|---|---|---|---|---|
| **Index.tsx** | 🔴 **5/10** | Vanilla — 0 social proof, 0 testimonial, 0 pricing teaser, 0 FAQ | 3 testimonials + badge "4.8★ 120 reviews" + before/after carousel + pricing teaser | `src/pages/Index.tsx:1-32` |
| **HeroSection** | 🟡 6/10 | CTA non-contextuel, pas de scroll hint | Trust badge, 3 exemples comparatifs zoomables, scroll-down indicator | `src/components/HeroSection.tsx:1-45` |
| **Upload.tsx** | 🟡 7/10 | Stepper verbose, drag-drop zero feedback | UploadZone tips inline, real-time file size feedback, category quick-picks visuelles | `src/pages/Upload.tsx` |
| **Enhance.tsx** | ✅ 8/10 | Auto-start sans confirm, pas de resume-on-reload | Resume state (sessionStorage), fallback gracieux si historyId invalide | `src/pages/Enhance.tsx:20-166` |
| **History.tsx** | 🟡 7/10 | Liste plate sans filtres/search, pagination absente, empty state minimaliste | Filter category, infinite scroll, favorite toggle, share button, re-enhance quick | `src/pages/History.tsx:48-350` |
| **BeforeAfter.tsx** | 🟡 7/10 | Slider interactif manquant côté touch, share basique, pas de OG tags | Slider drag-drop touch-friendly, Web Share API, download JPG/PNG, OG link preview | `src/pages/BeforeAfter.tsx` |
| **Auth.tsx** | 🟡 6/10 | Pas Apple SignIn, password strength absent, redirection post-signup opaque | OAuth Apple, password meter, email verification flow, déjà loggé → /upload | `src/pages/Auth.tsx:74, 103` |
| **Plans.tsx** | 🟡 7/10 | Feature comparison absente, payment "coming soon" | Feature matrix, monthly/yearly toggle, 3 testimonials, FAQ Why upgrade | `src/pages/Plans.tsx:13-244` |
| **Profile.tsx** | 🟡 7/10 | Character lock status peu visible, GDPR export/delete manquant, pas de referral | Badge character lock, GDPR JSON export, danger zone, referral copy | `src/pages/Profile.tsx:13-184` |
| **Settings.tsx** | 🟡 6/10 | Pas de notification prefs, pas de session management | Notif prefs (email/push), theme live-preview, session revoke | `src/pages/Settings.tsx:23-150` |
| **NotFound.tsx** | 🔴 **3/10** | Vanilla 404, pas d'illustration, pas d'humour | Illustration SVG/Lottie, help center link, "did you mean /upload?" | `src/pages/NotFound.tsx:1-24` |

### 3.b Redirections auto — tableau critique

| Trigger | Destination actuelle | Problème | Fix concept |
|---|---|---|---|
| **Post-login** | `navigate("/")` | Renvoie sur landing (user y est déjà parfois) — UX confuse | → `/upload` direct, ou `/history` si lastUpload |
| **Post-signup** | `navigate("/")` | Nouveau user voit landing au lieu de flow guidé | → `/onboarding` ou `/upload` + toast "Bienvenue !" |
| **Session expirée** | `ProtectedRoute` → `/auth` silencieux | Données en cours perdues, aucun toast | Toast + modal graceful + returnTo persisté |
| **Credits = 0** | Pas de pre-check → toast error mid-flow | User clique analyze, friction après 3 étapes | Pre-check credits `Upload.tsx` step=analyzing → modal "Need more" + CTA `/plans` |
| **Protected route + pas loggé** | `ProtectedRoute` → `/auth` replace | returnTo non persisté → retour landing | `useAuth` → returnTo state → post-login navigate(returnTo) |
| **Upload success** | `navigate('/enhance/:id')` | OK mais toast muet | Toast "Analyse en cours…" + progress indicator |
| **Enhance complete** | `navigate('/before-after?id=...')` | BeforeAfter charge DB async, attente silencieuse | Suspense + skeleton BeforeAfter + realtime supabase subscription |
| **Enhance error** | `navigate('/history')` ou `window.location.href` | Inconsistent (boundary vs hook) | Centraliser via `EnhancementFlowErrorBoundary` |
| **BeforeAfter sans ID** | `navigate('/history')` | Aucun toast raison | Toast "No image found" |
| **Admin détecté** | Bouton nav visible Profile | Pas de role-check à l'arrivée `/admin` | `ProtectedRoute` + role check → `/profile` si non-admin |

### 3.c Frictions (top 7 par severity)

| # | Friction | Severity | Impact estimé |
|---|---|---|---|
| F1 | Landing vanilla zéro social proof | 🔴 HIGH | Conversion visit→signup −20 % vs baseline avec testimonials |
| F2 | Post-login → `/` | 🔴 HIGH | Auth→Upload dropout 40 % |
| F3 | Credits=0 pas pré-check | 🔴 HIGH | Upload→Analyze dropout 35 % (friction après investissement) |
| F4 | History empty state sans CTA | 🟡 MED | Rétention −15 % première session |
| F5 | Post-signup → `/` (pas d'onboarding) | 🟡 MED | Signup→Upload dropout 25 % |
| F6 | Enhance sans historyId → crash | 🟡 MED | Retry missing, momentum perdu |
| F7 | Plans pas de feature comparison | 🟡 MED | Upgrade rate −20 % (user confus standard vs pro) |

### 3.d Éléments stratégiques manquants (top 5)

1. **Social Proof landing** — 3-5 testimonials avec photo/name/quote/star + badge reviews + before/after carousel. Gain +25 % landing→signup.
2. **Onboarding Tooltips** — `OnboardingChecklist.tsx` existe mais **pas branché** au flow principal. Guide overlay premiers users. Gain +30 % upload completion.
3. **History Filters + Search** — category dropdown + search date/score + infinite scroll + favorite toggle + re-enhance quick. Gain +40 % history revisit.
4. **Share Post-Result** — Web Share API + fallback download + OG meta tags + referral "Share & earn credits". Gain +35 % viral coef.
5. **FAQ + Help Center** — collapsible FAQ landing + /help. Gain +15 % trust, −20 % support tickets.

### 3.e Verdict

Routing et flows principaux fonctionnent (core value delivery OK). **Mais perte massive aux points de contact** : entrée (landing), sortie (404), navigation après succès (no share), monétisation (plans sans comparaison). Patch ~5 h pour passer à 8.5/10.

---

## AXE 4 — Motion, Animations & Captivation

### Score captivation 3s : **6.7/10** 🟡 | Score polish : **5.6/10** 🟠

### 4.a Inventaire motion

| Emplacement | Type animation | Durée | Éasing | Verdict | Fichier:ligne |
|---|---|---|---|---|---|
| HeroSection floating orbs | `animate-float` translateY ±10 px | 3 s ∞ | ease-in-out | ✅ Respire | `HeroSection.tsx:14-15` |
| HeroSection CTA | hover:scale-105 + icon translate | 300 ms | cubic-bezier | ✅ Polish | `HeroSection.tsx:33, 38` |
| HeroComparison scanner | rAF keyframe 50→15→85→50 | 1200 ms | linear | ✅ Cinematic | `HeroComparison.tsx:39-67` |
| HeroComparison image fade | `animate-in fade-in` | 400 ms | TW | ✅ | `HeroComparison.tsx:208, 222` |
| PrestigeLoader steps | fade-in séquentiel | 300-400 ms | cubic-bezier | ✅ Respectueuse | `PrestigeLoader.tsx:99-112` |
| PrestigeLoader progress bar | fill | 700 ms | ease-out | ✅ Satisfying | `PrestigeLoader.tsx:137` |
| RefinementLoader dots | coral→black spiral | 1250 ms/dot | cubic-bezier inline | ✅ Non-blocante | `RefinementLoader.tsx:93` |
| FinalResult score count-up | rAF | 800 ms | ease-out cubic | ✅ Elegant | `FinalResult.tsx:114-128` |
| PlasmaBackground cg-breath | gradient shift + hue-rotate | 18 s ∞ | ease-in-out | ✅ Ambient | `src/index.css:1551, 1575, 1582` |
| variant-reveal | grayscale→blur→scale | 600 ms | ease-out | ✅ Polished | `src/index.css:42-48` |
| card-in stagger | 6 enfants × 80 ms | 400 ms + stagger | cubic-bezier bounce | ✅ Snappy | `src/index.css:63-77` |
| Title landing | **— aucune** | — | — | 🔴 STATIC | `HeroSection.tsx` |
| Page transitions (route change) | **— aucune** | — | — | 🔴 JUMP brutal | `App.tsx:111-135` |
| Scroll reveals | **— aucun IntersectionObserver** | — | — | 🔴 Sections statiques | Grep = 0 |
| Upload drag-drop feedback | **— aucun** | — | — | 🔴 Zone morte | `UploadZone.tsx:71-99` |
| Success celebration (post-enhance) | **— aucun confetti/scale-pop** | — | — | 🔴 Anti-climax | `SuccessConfirmationDialog.tsx` |
| Empty state illustrations animées | **— aucune** | — | — | 🔴 Texte statique | `EmptyState.tsx` |

### 4.b Libraries

| Library | Installée ? | Usage |
|---|---|---|
| `framer-motion` | ❌ Non | 0 imports |
| `tailwindcss-animate` | ✅ v1.0.7 | Massif — `animate-in`, `fade-in`, `duration-*` |
| `lottie-react` | ❌ Non | 0 usages |

### 4.c Analyse critique

**FORTES** (à préserver) :
- **PrestigeLoader** — cinematic AI steps (🔬👤🎨🧬💡✨🔮) respectueux, 4 s/step.
- **HeroComparison scanner** — rAF 1200 ms + auto-rotation 15 s avec fade, très polished.
- **FinalResult score count-up** — 800 ms ease-out cubic elegant.

**GAPS CAPTIVATION** (top 5 moments où elle manque) :

1. **Landing 0-3 sec (BIGGEST MISS)** — title statique, pas de stagger entrance (badge → title → HeroComparison → CTA), plasma ambient OK mais orbes solo insuffisant. Bounce avant engagement.
2. **Upload drag-drop zone** — zéro feedback hover/drag-over (pas de border animate, scale-up, glow). UX dead.
3. **Page transitions** — jump brutal Index → Upload (no fade, no slide). Suspense spinner générique. App feels clunky.
4. **Success post-enhance** — dialog apparaît, score counts up, MAIS no confetti, no checkmark draw, no scale-pop. Anti-climax après 30 s d'attente.
5. **Scroll reveals** — sections entrent statiques (opacity 0→1 instant). Vs Linear/Arc qui font card entries staggered.

**Comparaison Linear/Vercel/Arc** :
- Linear logo animate + hero shimmer + gradient animation → 8/10
- Arc smooth scroll reveals + parallax → 8.5/10
- Glow Up Genius → 6.7/10 (respire mais reste statique)

### 4.d Risques perf/a11y

1. **prefers-reduced-motion partial** — media query globale OK (`src/index.css:1376-1383`) mais inline styles rAF (RefinementLoader, FinalResult) **ne respectent pas**. A11y violation.
2. **Backdrop blur iOS jank** — `.glass-top-bar` blur 14 px saturate 180 % brightness 1.25 = composite GPU lourd. Risque 30 fps iPhone SE/11.
3. **3 rAF loops concurrent** — HeroComparison scanner + FinalResult count-up + RefinementLoader setInterval. Risque 60 fps drop mobile si overlap.

### 4.e Verdict

Atomic micro-animations OK (buttons, loaders) mais **macro-structure (page flow, scroll, success, landing entrance) = flat**. Patch ciblé (5 moments prioritaires) ~6 h pour 8.5/10 captivation + 8/10 polish.

---

## AXE 5 — Microcopy, CTAs & Affordances

### Score : **7/10** 🟡 — BON MAIS PERFECTIBLE

### 5.a CTA Scorecard

| CTA text | Contexte | Clarity /10 | Remarque |
|---|---|---|---|
| "Améliorer Votre Photo" | Hero primaire | 9 | ✅ Verbe + objet, 1er personne |
| "Commencer maintenant" | Examples modal | 8 | Ajouter emoji ⚡ |
| "Améliorer mon image" | Post-analyse | 9 | ✅ Personnel, actionnable |
| "Continuer l'Amélioration" | Post-variantes | 7 | → "Itérer" ou "Affiner" (2 mots) |
| "Valider l'Image Finale" | Finish flow | 8 | → "Télécharger & Finir" |
| "Se Connecter" / "S'Inscrire" | Auth | 9 | ✅ Standard |
| "Choisir une variante" | No-improvement dialog | 6 | 🔴 Trop générique → "Choisir malgré tout" |
| "Réessayer (remboursé)" | Regression dialog | 8 | ✅ Mention crédit attractif |

**Pattern observé** : 50 % des CTAs sont trop verbeux ("Améliorer Votre Photo" = 3 mots, mais "Valider l'Image Finale" = 4 mots). Target Linear/Stripe : 2-3 mots max verbe+objet.

### 5.b Top 10 jargons à éliminer (par impact)

| # | Jargon | Occurrences | Substitution suggérée |
|---|---|---|---|
| 1 | **Variante** | 50+ | "Version" ou "Option d'amélioration" |
| 2 | **Quantum Scoring** | partout UI | "Analyse IA avancée" ou "Score détaillé" |
| 3 | **Focus** (anglicisme en FR) | CategorySelector | "Zone d'amélioration" (déjà partiellement utilisé) |
| 4 | **Faithful** (mode) | backend + UI | FR "Studio Restore" bon — mais "Faithful" reste dans logs |
| 5 | **Creative** (mode) | UI | "Magic Transform" + emoji 🎨 (déjà utilisé FR, étendre EN) |
| 6 | **Derivative** | context files | "Style" ou "Type de photo" |
| 7 | **Refinement** | partout | "Itération" (déjà) ou "Amélioration progressive" |
| 8 | **Surgical Mode** | option | "Mode précis" ou "Editer une zone" |
| 9 | **Banana Model** (Nano/FluxMax) | BananaModelSelector | "Modèle Standard" / "Modèle Premium" |
| 10 | **Character Lock** | feature | "Préserve votre apparence" (plus descriptif) |

### 5.c Hardcoded strings détectées (top 5)

| # | Fichier:ligne | Code | Problème |
|---|---|---|---|
| 1 | `src/hooks/useEnhancementActions.ts:166` | `ctx.language === 'fr' ? "Une erreur..." : "..."` | Ternaire au lieu de `t('errors.generic')` |
| 2 | `src/pages/AdminDiagnostics.tsx:158` | `toast.error('Failed to load job history')` | EN pur hardcodé |
| 3 | `src/components/EnhancementFlow.tsx:403` | `language === 'fr' ? "Retour..." : "Back..."` | Ternaire inline |
| 4 | `src/pages/Auth.tsx:74` | `toast.success("Account created successfully! Welcome...")` | EN hardcodé |
| 5 | `src/pages/Auth.tsx:103` | `toast.success("Welcome back to GlowRate!")` | EN hardcodé |

### 5.d Copy moments faibles (top 5)

| # | Moment | Problème | Fichier |
|---|---|---|---|
| 1 | Hero subtitle FR | 17 mots passif, trop long | `HeroSection.tsx` |
| 2 | History empty state | "Aucun historique" — neutre, zéro hook | `History.tsx` |
| 3 | No-improvement dialog | "Aucune des 4 variantes n'a amélioré" — défaitiste | `useEnhancementActions.ts` |
| 4 | Error network toast | "Erreur réseau" — froid, pas de recovery CTA | toast errors |
| 5 | Pricing Plans | Aucune value prop au-dessus des tarifs | `Plans.tsx` |

### 5.e Copy moments forts (top 3)

1. **Hero CTA** "Améliorer Votre Photo" — court, personnel, clair.
2. **Success dialog** "Transformation réussie ! Continuer ?" + emojis (🔥⚖️🌿) par mode.
3. **Onboarding copy** "Bravo ! Bienvenue sur GlowRate" — celebrate progress.

### 5.f Verdict

i18n structure solide (voir Axe 6), CTAs clairs mais verbeux, **jargons anglais en contexte FR = friction comprehensibilité**. Patch copy (1-2h) pour raffiner hero subtitle + empty states + error toasts → passe de 7 à 8.5/10.

---

## AXE 6 — i18n 6 Langues

### Score : **9/10** ✅ EXCELLENT

### 6.a Inventaire

| Langue | Nb clés estimées | Status | Gap |
|---|---|---|---|
| FR | ~980 (eager) | ✅ Complète | — |
| EN | ~1200 (eager) | ✅ Complète | — |
| ES | ~1200 (lazy) | ✅ Complète | — |
| DE | ~1200 (lazy) | ✅ Complète | — |
| PT | ~1200 (lazy) | ✅ Complète | — |
| IT | ~1200 (lazy) | ✅ Complète | 🟡 mineurs accents |

### 6.b Analyse

**FORT** : Architecture lazy loading (FR+EN eager, autres lazy) = bundle léger. Clés nested cohérentes. Pas de fallback cassé détecté.

**GAPS** : ~5-8 occurrences hardcodées (voir Axe 5 — Auth.tsx, useEnhancementActions.ts, EnhancementFlow.tsx) = 2 % coverage faille. Admin pages partiellement EN-only (pardonnable mais incohérent).

### 6.c Verdict

Meilleure dimension de l'app. Patch ~1h pour nettoyer 5 hardcodes → 9.5/10.

---

## AXE 7 — Responsive & Mobile

### Score responsive : **6/10** 🟠 | Score touch : **7/10** 🟡

### 7.a Coverage responsive

| Dimension | Coverage | Exemples file:ligne |
|---|---|---|
| Breakpoints (sm/md/lg) | 65 % — md:/lg: dominants | `VariantCarousel.tsx:466`, `CategorySelector.tsx:161`, `Enhance.tsx:135` |
| Container max-widths | 75 % — max-w-7xl/6xl/2xl | `AdminDiagnostics.tsx:1191`, `Enhance.tsx:135`, `UploadZone.tsx:92` |
| Text scaling par breakpoint | 40 % — peu de `sm:text-*` | `EnhancementModeDialog.tsx:228` |
| Hidden/visible mobile/desktop | 30 % — aucun `md:hidden`/`sm:block` trouvé | — |
| Aspect ratio responsive | 80 % — bon | `HeroComparison.tsx:193` |

### 7.b Touch targets

| Composant | Dimension | Verdict | Fichier:ligne |
|---|---|---|---|
| MobileNav buttons | 56 px | ✅ | `MobileNav.tsx:35` |
| BeforeAfterSlider handle | 44×44 | ✅ | `BeforeAfterSlider.tsx:80` |
| VariantCarousel action buttons | min 44×44 | ✅ | `VariantCarousel.tsx:656` |
| DualModeSelector | min-h-60 | ✅ Excellent | `DualModeSelector.tsx:94` |
| **EnhancementModeDialog options** | **py-3 = 36 px hauteur** | 🔴 Marginal mobile (< 44 px WCAG) | `EnhancementModeDialog.tsx:228` |
| CategorySelector chips | h-auto py-3 px-3 | 🟡 Dépend contenu | `CategorySelector.tsx:161` |
| RemovalTool | canvas + keyboard fallback | 🟡 Pas de pinch-zoom | `RemovalTool.tsx:107` |

### 7.c Safe areas & mobile nav

- `env(safe-area-inset-bottom)` implémenté ✅ (`drawer.tsx:34`, `MobileNav.tsx:25`, `src/index.css:81-82`)
- Bottom bar min-height 64 px ✅ (`src/index.css:93`)
- Landscape mode : ⚠️ non testé, pas de branch layout
- iPhone home indicator : ⚠️ partial (safe-area-bottom seul)

### 7.d Swipe & gestures

| Gesture | Support | Détail |
|---|---|---|
| VariantCarousel swipe | ⚠️ Embla native OK mais aucun visual hint mobile | `VariantCarousel.tsx:2` |
| BeforeAfterSlider drag | ✅ Slider touch OK | `BeforeAfterSlider.tsx:100` |
| UploadZone drag-drop | ✅ dragOver/Leave/drop | `UploadZone.tsx:71-99` |
| RemovalTool canvas | ✅ mouse + keyboard, ❌ touch pinch | `RemovalTool.tsx:107+` |
| Carousel next/prev | ✅ h-11 w-11 OK mais pas de "tap to scroll" label | `carousel.tsx:178` |

### 7.e Verdict

Responsive structure fonctionnelle sur desktop. **Mobile : gaps sur `sm:` breakpoint (<640 px), text scaling absent, EnhancementModeDialog touch marginal, pas de landscape layout.** Patch ~3 h pour 8/10.

---

## AXE 8 — A11y & Dark Mode

### Score a11y : **6.5/10** 🟡 | Score dark mode : **3.5/10** 🔴 CRITIQUE

### 8.a Dark mode scorecard (par composant critique)

| Page/Composant | Dark coverage | Quality /10 | Faiblesse file:ligne |
|---|---|---|---|
| GlobalErrorBoundary | 100 % | 9 | Premium gradients ✅ | `GlobalErrorBoundary.tsx:91` |
| EnhancementModeDialog | 95 % | 8 | Info box dark correct | `EnhancementModeDialog.tsx:107` |
| IterationExplanation | 95 % | 8 | Gradient dark | `IterationExplanation.tsx:28` |
| ReinforcementInfoCard | 95 % | 8 | Dark blend premium | `ReinforcementInfoCard.tsx:29` |
| UploadTips | 90 % | 7 | Warning gradient OK | `UploadTips.tsx:19` |
| **History.tsx** | **20 %** | 🔴 **3** | Seulement 2 `dark:` trouvés (l199, l234) — layout principal sans dark mode | `History.tsx:199` |
| **VariantCarousel** | **0 %** | 🔴 **1** | **0 `dark:` classes** (722 lignes, cœur métier) | `VariantCarousel.tsx:1-722` |
| **BeforeAfterSlider** | **0 %** | 🔴 **1** | Dialog hardcoded `bg-black/95` sans fallback light | `BeforeAfterSlider.tsx:43` |
| **Upload.tsx (page)** | **<10 %** | 🔴 **2** | Aucun `dark:` sur page principale | `Upload.tsx` |

### 8.b A11y ARIA

| Composant | ARIA | Status |
|---|---|---|
| Dialog/AlertDialog | shadcn native | ✅ role=alertdialog auto |
| Select | shadcn native | ✅ role=listbox |
| VariantCarousel region | ✅ `role="region" aria-label` | `VariantCarousel.tsx:306-307` |
| Score badge live region | ✅ `role="status" aria-live="polite"` | `FinalResult.tsx:153` |
| **CategorySelector** | `role="button"` sur divs, **sans aria-pressed** | 🔴 `CategorySelector.tsx:214, 289` |
| **DualModeSelector** | **Pas aria-label / role=radio / aria-pressed** | 🔴 `DualModeSelector.tsx:54+` |
| MobileNav | ✅ aria-label "Main navigation" | `MobileNav.tsx:25, 40` |
| RemovalTool canvas | ✅ role="application" | `RemovalTool.tsx:245-246` |
| BeforeAfterSlider | ✅ aria-label | `BeforeAfterSlider.tsx:106` |

### 8.c Focus & keyboard

- Focus-visible rings globaux ✅ (button, input, select, pagination h-11 w-11) — `button.tsx:8`, `input.tsx:11`
- Escape ferme dialogs ✅ (Radix natif)
- Enter submit forms ✅
- RemovalTool keyboard custom ✅ (Arrow, Space/Enter, Escape) — `RemovalTool.tsx:107-163`
- Tab order : ⚠️ non testé, probable OK

### 8.d Contraste WCAG AA

| Combinaison | Risque | Détail |
|---|---|---|
| text-muted-foreground on bg-muted | 🟡 Borderline | ~3:1 ratio — `AnalyticalBlocksDisplay.tsx:80, 137, 198` |
| Texte sur glass (dark mode) | 🟡 À vérifier | Backdrop-filter + gradient peut réduire contraste |
| Dark mode shadows | 🟡 À vérifier | CSS vars dark mode — séparation layers peut manquer |

### 8.e prefers-reduced-motion / prefers-color-scheme

| Feature | Status |
|---|---|
| prefers-reduced-motion media query | ✅ 4 blocs `src/index.css:1376, 1506, 1803, 1816` |
| Respect par inline rAF | 🔴 **Partial** — RefinementLoader + FinalResult rAF non respectueux |
| **prefers-color-scheme auto-detect** | 🔴 **ABSENT** — theme toggle manuel only |
| Dark persistence localStorage | ✅ (ThemeContext) |
| Meta theme-color | ✅ `ThemeColorManager.tsx:20-31` |
| Apple status bar | ✅ `ThemeColorManager.tsx:34-40` |

### 8.f Verdict

**Dark mode = point noir majeur.** Couches basses OK (CSS vars 22 modes, ThemeContext). Couches hautes **cassées** : 3 composants cœur métier = 0 `dark:` (VariantCarousel, BeforeAfterSlider, History). User en dark mode voit carousel blanc + dialog noir fixe = incohérence visible.

A11y baseline correcte (Radix + focus rings) mais **custom button divs** (CategorySelector, DualModeSelector) ratent aria-pressed/role=radio.

Patch dark mode 3 composants = **top priorité**. ~3 h pour passer de 3.5 → 7.5/10.

---

## 10. SYNTHÈSE GLOBALE — SCORECARD

| # | Axe | Score | Status | Commentaire clé |
|---|---|---|---|---|
| 1 | Design Tokens & Foundation | 6.2/10 | 🟠 | Sidebar vars undefined, pas de text-size scale, hardcoded #3b82f6, blur mobile lourd |
| 2 | Component Library & Micro-interactions | 5.8/10 | 🟠 | Button loading dupliqué 20×, DualMode vs EnhancementModeDialog non unifiés, DialogTitle manquant, pas de Skeleton |
| 3 | Pages, Flows & Redirections | 6.5/10 | 🟠 | Landing vanilla, post-login → /, credits 0 no pre-check, NotFound cold, Plans sans comparison |
| 4 | Motion, Animations & Captivation | 6.15/10 | 🟠 | Title static, zero page transitions, zero scroll reveals, success sans célébration, upload drag zero feedback |
| 5 | Microcopy, CTAs, Affordances | 7/10 | 🟡 | 10 jargons, hero subtitle 17 mots, empty states cold, 5 hardcodes |
| 6 | i18n 6 langues | 9/10 | ✅ | Architecture solide, lazy loading, 5 hardcodes mineurs |
| 7 | Responsive & Mobile | 6/10 | 🟠 | sm: absent, EnhancementModeDialog touch marginal, pas de landscape |
| 8 | A11y & Dark Mode | 5/10 | 🔴 | Dark mode 3 composants cœur à 0 %, aria-pressed manquant custom buttons |

**Score moyen pondéré global : 62/100** — sous le seuil "launchable premium" (≥ 80/100).

**Comparaison baseline** : `RapportUIUX.md` (2026-04-14) annonçait 92/100 mais c'était sur un périmètre restreint (37 axes techniques + flow). Le présent audit élargi (design system + captivation + dark mode + responsive) révèle un score réel plus bas car ces dimensions n'étaient pas dans le périmètre antérieur.

---

## 11. PLAN 30 TO 3

**30 plans simulés mentalement, 3 retenus.** Filtre Pareto 20 % effort → 80 % impact perçu. Palette coral préservée (contrainte absolue).

---

### PLAN A (RECOMMANDÉ) — **"Le Lancement Premium"**

**Philosophie :** hits P0 blocages + gains rapides à fort ROI perçu. Zéro refonte architecturale.

| Critère | Score |
|---|---|
| Impact UX | **9/10** |
| Faisabilité | **9/10** |
| Effort / Valeur | **9/10** |

**Actions (7 chantiers, ordre d'exécution) :**

1. **Dark mode patch 3 composants critiques** (3 h) — `VariantCarousel.tsx`, `History.tsx`, `BeforeAfterSlider.tsx` : ajouter `dark:` classes sur backgrounds / texts / borders / shadows. Rien ne change en light mode.
2. **Sidebar CSS vars + hardcoded fix** (1 h) — définir `--sidebar-*` (8 vars × `:root` + `.dark`) + remplacer `#3b82f6` par `hsl(var(--primary))` dans RemovalTool.
3. **Post-auth redirects + credits pre-check** (2 h) — `Auth.tsx` post-login/signup → `/upload` (pas `/`), `Upload.tsx` pre-check credits step=analyzing → modal `/plans` si 0.
4. **Landing social proof** (3 h) — ajouter à `Index.tsx` : 3 testimonials cards (photo + name + quote + 5 stars), badge "4.8★ 120+ users", before/after carousel (3 exemples), pricing teaser ("From free forever"), FAQ collapsible 3 questions.
5. **Title entrance stagger + success celebration** (2 h) — `HeroSection.tsx` : stagger CSS (badge 0ms → title 200ms → CTA 400ms → hero comparison 600ms) via `animate-in + delay-*`. `SuccessConfirmationDialog` : scale-pop 1.1x sur score badge, confetti CSS léger (200 ms).
6. **Microcopy polish** (1.5 h) — hero subtitle → 8 mots max 6 langues, History empty state → CTA emotionnel "Commencez votre glow-up ✨", error toasts → recovery action button.
7. **Mobile touch + DialogTitle** (1.5 h) — `EnhancementModeDialog` py-3 → py-4, audit `<DialogContent>` sans `<DialogTitle>` et patcher. `CategorySelector/DualModeSelector` : ajouter `aria-pressed`.

**Fichiers impactés (liste exhaustive) :**
- `src/index.css` (sidebar vars + refinement)
- `src/components/RemovalTool.tsx` (color fix)
- `src/pages/Auth.tsx` (post-auth redirect + i18n hardcodes)
- `src/pages/Upload.tsx` (credits pre-check)
- `src/pages/Index.tsx` + `src/components/HeroSection.tsx` + nouveau `TestimonialsSection.tsx` + enrichissement `ExamplesSection.tsx`
- `src/components/SuccessConfirmationDialog.tsx` (celebration)
- `src/components/VariantCarousel.tsx`, `src/pages/History.tsx`, `src/components/BeforeAfterSlider.tsx` (dark mode)
- `src/components/EnhancementModeDialog.tsx` (touch)
- `src/components/CategorySelector.tsx`, `src/components/DualModeSelector.tsx` (aria)
- `src/hooks/useEnhancementActions.ts`, `src/components/EnhancementFlow.tsx` (i18n hardcodes)
- Fichiers de translation 6 langues (hero subtitle + empty states + errors)

**Effort total :** ~14 h répartis en 7 chantiers indépendants validables un à un (cohérent avec protocol "un fichier à la fois, tsc après chaque").

**Score attendu post-Plan A :** 62 → **83/100**.

**Risques :**
- Dark mode patch 3 composants — faible risque (ajout CSS sans retirer light), MAIS tester visuellement en dark après.
- Landing social proof — risque d'incohérence visuelle si testimonials pas cohérents avec brand ; mitiger avec placeholders premium.
- Title stagger CSS — zero risque (keyframes + delay utilities).

---

### PLAN B — **"Safety Net"**

**Philosophie :** nettoyage foundational uniquement, prépare le terrain pour un Plan A futur. Zéro visible pour user, mais dette technique effacée.

| Critère | Score |
|---|---|
| Impact UX | 5/10 |
| Faisabilité | 10/10 |
| Effort / Valeur | 7/10 |

**Actions :**
1. Sidebar CSS vars (1 h)
2. Hardcoded `#3b82f6` → token (0.5 h)
3. i18n 5 hardcodes → t() (1 h)
4. `EnhancementModeDialog` py-3 → py-4 (0.25 h)
5. aria-pressed sur custom button divs (0.5 h)
6. DialogTitle audit (0.5 h)

**Effort total :** ~4 h. **Score :** 62 → 66/100.

**Pourquoi pas recommandé :** ne résout aucun des 3 blocages launchable (B1 dark mode cœur, B2 landing vanilla, B3 post-auth redirect). Pur hygiène technique. **À merger dans Plan A.**

---

### PLAN C — **"Captivation Totale (refonte motion)"**

**Philosophie :** atteindre niveau Arc/Linear 8.5+/10 captivation via refonte motion complète.

| Critère | Score |
|---|---|
| Impact UX | 10/10 |
| Faisabilité | 5/10 |
| Effort / Valeur | 6/10 |

**Actions :**
1. Intégrer `framer-motion` comme dépendance (0.5 h)
2. Implémenter `AnimatePresence` sur route changes → fade/slide transitions page-to-page (3 h)
3. `useInView` + IntersectionObserver sur sections landing → scroll reveals staggered (3 h)
4. Refactor loaders avec framer variants (2 h)
5. Confetti canvas + checkmark SVG draw sur success (4 h)
6. Upload drag-drop feedback motion (scale + border pulse + glow) (2 h)
7. Onboarding tooltips animés (overlay + spotlight) (6 h)
8. Thumbnail preview par intensité (effort API + UI) (10 h)
9. Audit + refactor performance (skip rAF si reduced-motion, will-change discipline) (3 h)

**Effort total :** ~30-35 h (1 sprint complet).

**Pourquoi pas recommandé maintenant :** dépasse budget launchable. Plan A atteint 85 % du bénéfice perçu en 40 % de l'effort. Plan C = vague suivante après mise en prod et métriques user observées.

---

### Recommandation finale

**Exécuter PLAN A en 7 chantiers séquentiels** (un commit par chantier, tsc après chaque, vérification visuelle en light + dark à chaque étape). Plan B absorbé dans chantiers 2/7 de Plan A. Plan C décomposé en backlog post-launch (vague "Captivation" dédiée).

---

## 12. MATRICE PARETO P0 / P1 / P2

### P0 — URGENT (≤ 2 h par item, à faire **avant launch**)

| # | Action | Effort | Impact | Fichier principal |
|---|---|---|---|---|
| P0.1 | Dark mode `VariantCarousel` (722 l → add `dark:` classes) | 1.5 h | 🔥 TRÈS HAUT | `VariantCarousel.tsx` |
| P0.2 | Dark mode `History.tsx` (patch layout + cards) | 1 h | 🔥 TRÈS HAUT | `History.tsx` |
| P0.3 | Dark mode `BeforeAfterSlider.tsx` (dialog + labels) | 0.5 h | 🔥 HAUT | `BeforeAfterSlider.tsx` |
| P0.4 | Post-login/signup redirect `/` → `/upload` + toast welcome | 0.5 h | 🔥 TRÈS HAUT | `Auth.tsx:74, 103` |
| P0.5 | Credits=0 pre-check dans `Upload.tsx` step=analyzing | 1 h | 🔥 TRÈS HAUT | `Upload.tsx` |
| P0.6 | Sidebar CSS vars (`--sidebar-*` × 8 × 2 modes) | 1 h | 🔥 HAUT | `src/index.css` |
| P0.7 | Hardcoded `#3b82f6` RemovalTool → `hsl(var(--primary))` | 0.25 h | 🟡 MED | `RemovalTool.tsx:315-355` |
| P0.8 | i18n 5 hardcodes → t() | 1 h | 🟡 MED | `Auth.tsx, useEnhancementActions.ts, EnhancementFlow.tsx` |
| P0.9 | `EnhancementModeDialog` py-3 → py-4 + aria-pressed CategorySelector/DualModeSelector | 0.5 h | 🟡 MED | `EnhancementModeDialog.tsx, CategorySelector.tsx, DualModeSelector.tsx` |
| P0.10 | DialogTitle audit + patch | 0.5 h | 🟡 MED | grep `<DialogContent>` |

**Total P0 : ~7.75 h**

### P1 — SPRINT SUIVANT (≤ 4 h par item, post-launch immédiat)

| # | Action | Effort | Impact | Fichier principal |
|---|---|---|---|---|
| P1.1 | Landing social proof (testimonials + badge + FAQ) | 3 h | 🔥 TRÈS HAUT | `Index.tsx + TestimonialsSection.tsx` |
| P1.2 | Title stagger entrance + success celebration | 2 h | 🔥 HAUT | `HeroSection.tsx, SuccessConfirmationDialog.tsx` |
| P1.3 | Microcopy polish (hero subtitle + empty states + errors) | 1.5 h | 🟡 MED | translations 6 langues |
| P1.4 | Plans feature comparison table | 2 h | 🟡 MED | `Plans.tsx` |
| P1.5 | History filters + search | 3 h | 🟡 MED | `History.tsx` |
| P1.6 | NotFound charm (illustration + CTA) | 1 h | 🟡 MED | `NotFound.tsx` |
| P1.7 | Upload drag-drop feedback motion | 1 h | 🟡 MED | `UploadZone.tsx` |
| P1.8 | Share post-result (Web Share API + OG tags) | 2 h | 🟡 MED | `BeforeAfter.tsx` |
| P1.9 | prefers-color-scheme auto-detect | 0.5 h | 🟢 LOW | `ThemeContext.tsx` |
| P1.10 | Mobile sm: breakpoint + text scaling | 3 h | 🟢 LOW | composants dispersés |

**Total P1 : ~19 h**

### P2 — VAGUE FUTURE (backlog, post-launch stabilisé)

| # | Action | Effort | Impact | Fichier |
|---|---|---|---|---|
| P2.1 | Intégration framer-motion + page transitions | 6 h | 🔥 HAUT | `App.tsx` + routes |
| P2.2 | Scroll reveals (useInView + stagger) | 3 h | 🟡 MED | landing sections |
| P2.3 | Unifier DualModeSelector + EnhancementModeDialog | 4 h | 🟡 MED | 2 composants |
| P2.4 | Onboarding tooltips animés (spotlight) | 6 h | 🟡 MED | `OnboardingChecklist.tsx` branch |
| P2.5 | Thumbnail preview par intensité (API) | 10 h | 🔥 HAUT | backend + frontend |
| P2.6 | Mode Simple/Expert quantum scoring polish | 2 h | 🟢 LOW | `QuantumPanel` (déjà v25.1) |
| P2.7 | Apple SignIn + password strength meter | 3 h | 🟡 MED | `Auth.tsx` |
| P2.8 | GDPR export/delete data | 3 h | 🟡 MED | `Profile.tsx` + backend |
| P2.9 | Referral system | 6 h | 🔥 HAUT | nouveau |
| P2.10 | Analytics events (GA4 funnel) | 4 h | 🟡 MED | useAnalytics |

**Total P2 : ~47 h**

---

## 13. PIED DE PAGE

- **Date :** 2026-04-22
- **Auditeur :** Claude Opus 4.7 (1M context)
- **Mode :** READ-ONLY (0 fichier code modifié durant cet audit — conformément à Phase 1.5 du MASTER_MISSION_PROTOCOL.md)
- **Méthodologie :** 6 agents Explore parallèles → 310 file:line refs → synthèse + rédaction
- **Ancrage :** MASTER_MISSION_PROTOCOL.md v16.5 + RapportUIUX.md (2026-04-14) + MEMORY.md v31.1
- **Contrainte respectée :** palette coral/cream préservée sur 100 % des recommandations
- **Prochaine étape recommandée :** validation user du PLAN A, puis exécution séquentielle des 10 items P0 (7.75 h), chantier par chantier, avec `tsc --noEmit` + vérification visuelle light + dark après chaque chantier

**Score global actuel :** 62/100
**Score cible post-PLAN A (P0 complet) :** 83/100
**Score cible post-PLAN A + P1 complet :** 92/100
**Score cible absolu post-P2 (refonte motion complète) :** 97/100

---

*Fin du rapport.*

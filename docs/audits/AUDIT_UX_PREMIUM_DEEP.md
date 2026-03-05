# AUDIT UX/UI PREMIUM DEEP — GLOW UP GENIUS

**Version:** 1.0.0
**Date:** 2026-03-05
**Methode:** PROMPT_UNIVERSAL_INSTRUCTIONS.md (Phase 0→1 Reconnaissance) + "30 TO 3"
**Benchmark:** FaceTune, Lensa AI, Remini, EPIK (apps photo premium, cible 18-35 ans)
**Contrainte:** Identite corail preservee
**Principe:** Ne rien deconstruire — enrichir vers un standard luxe/premium

---

## TABLE DES MATIERES

1. [Synthese Executif](#1-synthese-executif)
2. [Tableau de Bord — 30 Axes UX/UI sur /100](#2-tableau-de-bord)
3. [Benchmark Concurrentiel — Patterns Cles](#3-benchmark-concurrentiel)
4. [Audit Per-Page Detaille](#4-audit-per-page)
5. [Audit Connexions Frontend↔Backend](#5-audit-connexions)
6. [Cross-Cutting Issues](#6-cross-cutting-issues)
7. [Design Reference — Recommandations Premium](#7-design-reference)
8. [Top 30 Improvements Ranked](#8-top-30-improvements)
9. [Plans "30 TO 3"](#9-plans-30-to-3)

---

## 1. SYNTHESE EXECUTIF

### Score Global UX/UI Actuel: ~52/100

Ce score reflete le niveau UX/UI mesure contre les standards des apps photo premium (FaceTune 4.6★, Remini 4.6★ $5.3M/mois, EPIK 4.7★). L'infrastructure technique est solide (Pipeline SSE 8.7/10, Architecture ~90/100) mais l'habillage UI et l'experience utilisateur sont en-dessous des standards concurrentiels.

**Forces:**
- Pipeline SSE robuste (retry, resume, watchdog, stages)
- Skeleton loaders + lazy loading deja en place
- Systeme CSS vars mature (tokens semantiques, glass, motion)
- Architecture composants bien separee (hooks, contexts)

**Faiblesses critiques:**
- i18n incomplet (~40 strings hardcodees FR/EN)
- Design system fragmente (3+ composants hors theme)
- Emojis dans le chrome UI (anti-premium)
- Pas de close/cancel sur EnhancementModeDialog
- Scores presentes en style "gaming" pas "luxe"
- Loading states inconsistants (3 patterns differents)
- Payment non implemente (dead end conversion)
- Pas de ProtectedRoute (routes auth non gardees)

---

## 2. TABLEAU DE BORD — 30 AXES UX/UI sur /100

### Groupe D — Design System & Visual Identity

| # | Axe | Score | Poids | Justification |
|---|-----|:-----:|:-----:|---------------|
| D1 | Coherence Design System | 45/100 | x3 | 3+ composants (ScoreBreakdown, DualModeSelector, BananaModelSelector) cassent le theme avec des couleurs hardcodees. ScoreBreakdown = dark glass glow, DualModeSelector = bg-[#0F1115] force, Enhance.tsx = blue-50/pink-50 hardcode |
| D2 | Typographie | 55/100 | x2 | Poppins OK mais generique. text-[9px] dans DualModeSelector. Pas de hierarchy headline/body differenciee. Pas de tracking negatif sur titres. Echelle non modulaire |
| D3 | Systeme d'espacement | 70/100 | x2 | Tailwind space-y-* et gap-* bien utilises. Conteneurs contraints (max-w-md, max-w-2xl). Mais padding parfois serre sur mobile (p-3 au lieu de p-5 pour premium) |
| D4 | Palette de couleurs | 60/100 | x3 | Tokens semantiques en place (success/warning/error/info). Identite corail preservee. MAIS orange/coral gradients de ScoreBreakdown creent un clash visuel avec le reste. Pas de warm neutrals |
| D5 | Glassmorphism & Effets | 50/100 | x2 | CSS vars glass-bg/glass-border definies mais sous-utilisees. ScoreBreakdown utilise backdrop-blur mais avec bg-black/60 (trop opaque). Pas de gradient ambient derriere les panels glass |
| D6 | Dark Mode Quality | 40/100 | x2 | Dark mode existe mais non optimise pour la photo (les photos sont mieux sur fond sombre). Pas de switch auto en dark quand on visualise des resultats. DualModeSelector force le dark quelle que soit le theme |
| D7 | Responsive Mobile | 60/100 | x2 | Mobile-first dans la majorite des cas. max-h-[75vh] overflow-y-auto sur les modals. MAIS CategorySelector force en Drawer pour TOUS les viewports (desktop aussi). Admin tabs 5 colonnes = crampee sur mobile |
| D8 | Animations & Micro-interactions | 45/100 | x2 | Tokens motion definis (duration-instant/normal/slow, ease-*). MAIS presque aucune animation implementee dans l'UI. Pas de spring physics. Pas de stagger sur les grilles. Logo ping infini |

### Groupe E — User Experience & Flow

| # | Axe | Score | Poids | Justification |
|---|-----|:-----:|:-----:|---------------|
| E1 | Onboarding / First Time UX | 30/100 | x3 | Pas d'onboarding progressif. Pas de before/after exemple sur le landing. Pas de social proof (user count, temoignages). Process steps et features grid caches dans le DOM (hidden) |
| E2 | Upload Experience | 65/100 | x2 | UploadZone propre avec drag-drop, camera, validation fichier. MAIS pas de tips visuels (bon vs mauvais photo). "Camera" hardcode EN. Pas de preview HD avant enhancement |
| E3 | Enhancement Dialog UX | 50/100 | x3 | Pas de bouton Cancel/Close (dialog trap). Contenu trop dense (6 sections dans un modal). Sur petit telephone le scroll est long. Auto mode bien mis en avant (border-2 + badge) |
| E4 | Generation Progress UX | 75/100 | x2 | Scanner d'Expert avec icones dynamiques (implemente V6). Stage labels SSE. Progress bar aria-live. MAIS pas de reveal progressif des images (Material Design 3-phase). Pas de skeleton pour le grid variants |
| E5 | Results Presentation | 55/100 | x3 | VariantCarousel avec sort by score et before/after slider. MAIS badge overload (jusqu'a 7 badges par image). 3 boutons d'action par variant (select/refine/feedback). Pas de 2x2 grid option pour comparer |
| E6 | Score Visualization | 60/100 | x2 | ScoreBreakdown visuellement impressionnant (gradients, glow, text-7xl). MAIS style "gaming" pas "luxe". Tooltips hover-only (inaccessibles sur mobile). Clash visuel avec le reste de l'app |
| E7 | History & Comparison | 40/100 | x2 | Liste chronologique basique, pas de search/filter/sort. Limite a 50 items sans pagination. Dates hardcodees fr-FR. Pas de delete. Variantes labels hardcodes FR |
| E8 | Plans & Monetization | 25/100 | x3 | Payment NON IMPLEMENTE (toast "coming soon"). Pas de toggle annuel/mensuel. Pas de FAQ. Prix non formates selon locale. Zero conversion possible actuellement |
| E9 | Auth Flow | 45/100 | x2 | Login/Signup tabs OK. Google OAuth OK. MAIS bug password hint (t('settings.username') au lieu de "characters"). "Or continue with" hardcode EN. Pas de forgot password. Pas de show/hide password. Loading = "..." sans spinner |
| E10 | Navigation & Wayfinding | 60/100 | x2 | MobileNav 4 items avec haptic feedback. MAIS /profile pointe vers route potentiellement inexistante (Settings = /settings). Pas de breadcrumbs. Admin 5 tabs crampees |

### Groupe F — Technical UX Quality

| # | Axe | Score | Poids | Justification |
|---|-----|:-----:|:-----:|---------------|
| F1 | i18n Completude | 55/100 | x3 | Systeme t() en place dans 6 langues. 135+ strings migrees. MAIS ~40 strings encore hardcodees (FR et EN melangees). Ternaires language==='fr' dans Upload.tsx. Date fr-FR hardcodee |
| F2 | Loading States Consistency | 50/100 | x2 | 3 patterns differents: "..." texte (Auth), Loader2 spinner (History/Admin), PrestigeLoader cinematique (Upload). Pas de squelettes pour Settings/Plans |
| F3 | Error Handling Frontend | 60/100 | x2 | SSE errors excellents (9/10 — codes differencies, retry, resume). MAIS Auth errors = raw Supabase strings non i18n. Plans/Settings = console.error silencieux. Credits fail = compteur invisible |
| F4 | Empty States | 55/100 | x1 | History = bon empty state. Upload = bon. MAIS Settings = rien si profil fail. Admin = rien. Credits = null (invisible). 0-variant stream end = ecran vide |
| F5 | Protected Routes | 20/100 | x2 | Pas de composant ProtectedRoute. Chaque page verifie auth individuellement. Settings crasherait sans user (user!.id). Admin = pas de verif auth visible |
| F6 | Accessibility WCAG | 55/100 | x2 | Bons aria-live/role sur GenerationProgressView et carousel. Touch targets 44px sur pagination/breadcrumb. MAIS DualModeSelector 9px text + petites cibles. Tooltips hover-only. Admin tabs sans aria-labels |
| F7 | Performance Perceived | 65/100 | x2 | Lazy load tabs (-27% chunk). React.memo sur 6 composants. Suspense boundaries. MAIS 2 sections hidden rendues dans le DOM (HeroSection). Logo ping infini. Credits null = layout shift |
| F8 | Connection Robustness (SSE) | 87/100 | x2 | SSE pipeline 8.7/10 — retry expo backoff, resume partiel, watchdog 75s, stalled 120s, stage labels, per-variant error handling. Le meilleur axe de l'app |
| F9 | Connection Robustness (REST) | 40/100 | x2 | Auth = 0 retry, 0 timeout. Profile = 0 retry, 0 timeout. Plans = 0 error handling. Credits = React Query stale OK mais no error display. Theme sync = .then(() => {}) swallow all |
| F10 | Security Frontend | 65/100 | x1 | sanitizeFilename + sanitizeUserInput en backend. MAIS pas de ProtectedRoute. Style Reference URL = input texte sans validation. Country = free text |

---

## 3. BENCHMARK CONCURRENTIEL — PATTERNS CLES

### Comparaison vs FaceTune / Lensa / Remini / EPIK

| Pattern | FaceTune | Lensa | Remini | EPIK | GlowRate (actuel) |
|---------|:--------:|:-----:|:------:|:----:|:-----------------:|
| Onboarding | Tooltips contextuel | 11 etapes | Quiz visuel | 1 etape | Aucun |
| Upload guidance | Minimal | Tips detailles | Tips visuels | Tips + genre | Texte basique |
| Processing UX | Instant (on-device) | Feature explore | Cross-sell pendant attente | Loading anime + tiers delivery | Stage labels + progress bar |
| Before/After | Toggle tap | Grid style | Slider drag | Slider | Slider (bon) |
| Premium gating | Soft (save limits) | Hard (full gate) | Soft + personalized | Soft + badges | Toast "coming soon" |
| Dark mode | Light default | Dark workspace | Dark workspace | Dark workspace | Light default (pas optimise photo) |
| Emojis dans UI | Jamais | Jamais | Jamais | Jamais | Partout |
| Revenu mensuel | $10M+ | $450K | $5.3M | $850K | $0 (pas de payment) |

### 5 Commandements Premium (issus du benchmark)

1. **Le Wow Moment doit arriver vite** — Upload → 1 tap → transformation spectaculaire. Le before/after slider est le proof mechanism universel
2. **Le temps d'attente est du temps de design** — Stage labels, skeleton screens, reveal progressif (Material Design 3-phase: opacity 0→100%, desaturated→full color)
3. **Dark Premium est le default** — 82% des users mobiles preferent dark mode. Photos sont plus belles sur fond sombre. Base #0D0D14 + glassmorphism
4. **Gate les features, pas la valeur** — Laisser experimenter le "wow" AVANT de demander de payer. Badges "Pro", pas de hard locks. Framer les trials comme des cadeaux
5. **Simplicite > Densite** — Chaque concurrent reduit les operations IA complexes a 1 tap. Cacher la complexite par progressive disclosure

---

## 4. AUDIT PER-PAGE DETAILLE

### 4.1 Landing / Hero (src/pages/Index.tsx + HeroSection.tsx) — 55/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 7/10 | Clamp() responsive, animated bg circles, glass-card features, gradient-hero CTA |
| UX | 5/10 | 2 sections hidden rendues inutilement. Logo ping infini. Pas de social proof. Pas de footer legal |
| Issues | — | Process steps + features grid = hidden dans le DOM. Pas de before/after exemple. Pas de temoignages |

### 4.2 Auth (src/pages/Auth.tsx) — 45/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 6/10 | Card gradient-card shadow-elegant. Labels avec icons inline (feeling date) |
| UX | 4/10 | BUG: password hint utilise t('settings.username'). "Or continue with" hardcode EN. "Birth Date" hardcode EN. Pas de forgot password. Pas de show/hide password. Loading = "..." |
| Issues | — | Country = free text input. Signup form 5 champs + Google = tres long sur mobile |

### 4.3 Upload (src/pages/Upload.tsx) — 60/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 6/10 | ProgressStepper. Before badge emoji. Pro Tools section emoji. Image preview rounded-2xl |
| UX | 5/10 | Desktop CategorySelector hidden (force Drawer pour tous). Tabs resultats = emojis + FR hardcode. Back navigation inconsistante. Mode step = ternaires FR/EN inline |
| Issues | — | ~12 strings hardcodees. Desktop UX sous-optimale (tout en Drawer) |

### 4.4 Enhance (src/pages/Enhance.tsx) — 60/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 6/10 | SkeletonAnalysis bon. Background gradient hardcode (blue-50, pink-50) |
| UX | 6/10 | Lazy loading EnhancementFlow OK. Error boundary OK. MAIS console.log dans le JSX (production). Background hors theme system |
| Issues | — | console.log line 211 en production. Gradient hardcode ne respecte pas les themes |

### 4.5 Settings (src/pages/Settings.tsx) — 60/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 7/10 | Card p-6 space-y-6. Sections bien separees par border-t. Character Lock confidence bar OK |
| UX | 5/10 | "Codes & Promos" hardcode EN. Toast Character Lock hardcode EN. Style Reference tout en EN. Pas de validation formulaire inline. Pas de skeleton pendant load profil |
| Issues | — | Pas de email change. Pas de password change. Pas de delete account (GDPR). ThemeSelector = juste dark toggle |

### 4.6 Plans (src/pages/Plans.tsx) — 25/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 7/10 | Grid responsive. Popular badge. Cards hover shadow-coral. Credits card subtle |
| UX | 2/10 | PAYMENT NON IMPLEMENTE — dead end total. Pas de toggle annuel/mensuel. Prix format non locale. Pas de FAQ. Pas de Stripe/payment |
| Issues | — | Bloqueur #1 pour la monetisation. Aucune conversion possible |

### 4.7 History (src/pages/History.tsx) — 45/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 6/10 | Score overlays backdrop-blur. Score delta badges. Empty state avec icon |
| UX | 4/10 | Pas de search/filter/sort. Limite 50 items sans pagination. Dates fr-FR hardcodees. Variantes labels FR hardcodes. Pas de delete |
| Issues | — | Flat chronological dump. Pas de navigation avancee dans l'historique |

### 4.8 Admin (src/pages/Admin.tsx) — 55/100

| Critere | Score | Detail |
|---------|:-----:|--------|
| Visual | 7/10 | Stats cards uniformes avec icones colorees. Quick access cards |
| UX | 5/10 | 5 tabs grid-cols-5 = crampee mobile. Gift Cards/Promo Codes/Themes hardcodes EN. Moderation = placeholder vide |
| Issues | — | Tabs debordent sur mobile. Plusieurs strings non traduites |

---

## 5. AUDIT CONNEXIONS FRONTEND↔BACKEND

### Tableau de Scores par Point de Connexion

| Connexion | Loading | Error | Optimistic | Retry | Timeout | Empty State | Success | **Global** |
|-----------|:-------:|:-----:|:----------:|:-----:|:-------:|:-----------:|:-------:|:----------:|
| SSE Pipeline | 9 | 9 | 8 | 9 | 10 | 7 | 9 | **8.7** |
| Upload/Analysis | 8 | 9 | N/A | 8 | 9 | 8 | 8 | **8.3** |
| BeforeAfter | 8 | 8 | N/A | N/A | N/A | 8 | N/A | **8.0** |
| History | 9 | 8 | 6 | 6 | 2 | 9 | 8 | **6.9** |
| Feedback | 7 | 8 | N/A | 1 | N/A | N/A | 9 | **6.3** |
| Redeem Codes | 9 | 9 | 3 | 1 | N/A | N/A | 8 | **6.0** |
| Auth | 7 | 7 | N/A | 3 | 2 | 5 | 8 | **5.3** |
| Credits | 7 | 3 | 9 | 7 | 2 | 4 | N/A | **5.3** |
| Profile | 5 | 4 | N/A | 1 | 1 | 6 | 8 | **4.2** |
| Plans/Payment | 3 | 2 | N/A | 1 | 1 | 6 | 4 | **2.8** |

### Problemes Critiques Connexions

1. **Plans page = 0 error handling, 0 loading state** → plan freemium flash puis update
2. **Settings profile load silencieusement echoue** → console.error only, pas de toast
3. **Pas de ProtectedRoute** → Settings crasherait sans user (user!.id)
4. **Auth errors = strings Supabase brutes** non i18n
5. **Credits error = compteur invisible** au lieu d'un fallback/retry
6. **Theme sync = .then(() => {})** avale toutes les erreurs
7. **0-variant stream end = ecran vide** pas de message/retry

---

## 6. CROSS-CUTTING ISSUES

### Issue #1: i18n Incomplet (CRITIQUE — ~40 strings)

Strings hardcodees identifiees:
- **Auth**: "Or continue with", "Birth Date", password hint bug, loading "..."
- **Upload**: "Resume", "Scores", "Combis", "Generer les Ameliorations", "Analyser une autre image", "Aucune strategie", "Pro Tools", mode ternaires FR/EN
- **History**: "Masquer", "Voir", "Selectionner", "Variante", dates fr-FR
- **Settings**: "Codes & Promos", Character Lock toasts, Style Reference section
- **Admin**: "Gift Cards", "Promo Codes", "Themes", "Admin Panel"
- **DualModeSelector**: "Studio Restore", "Magic Transform", "Subtle", "Medium", "Intense"
- **VariantCarousel**: Camera labels
- **EnhancementFlow**: Tab emojis mixtes

### Issue #2: Emojis dans le Chrome UI (ANTI-PREMIUM)

FaceTune, Lensa, Remini, EPIK n'utilisent JAMAIS d'emojis dans les tabs, headers ou boutons. L'app en utilise partout:
- Tab headers (target, wand, chart emojis)
- Section headers ("Pro Tools" wrench)
- Badges ("Before" camera)
→ **Remplacer par des icones Lucide pour un feeling professionnel**

### Issue #3: Design System Fragmente

| Composant | Probleme | Correction |
|-----------|----------|------------|
| ScoreBreakdown | bg-black/60 backdrop-blur-xl + orange gradients = style "gaming" | Adapter au theme system, garder l'identite corail mais en version luxe |
| DualModeSelector | bg-[#0F1115] hardcode, text-[9px] | Utiliser les tokens theme, minimum 11px text |
| BananaModelSelector | bg-black border border-white/10 hardcode | Utiliser bg-foreground text-background |
| Enhance.tsx | blue-50/pink-50/gray-900 hardcode | Utiliser CSS vars from-primary/5 to-accent/5 |

### Issue #4: Dialog Trap (EnhancementModeDialog)

Le modal n'a pas de bouton Cancel/Close. L'utilisateur DOIT choisir un mode. C'est un anti-pattern UX reconnu. Ajouter un X ou bouton "Annuler".

### Issue #5: Badge Overload (VariantCarousel)

Une image variant peut avoir jusqu'a 7 badges superposees (score, fallback, improvement, HD, character lock, seed, expert's choice) + 3 boutons d'action. Sur un telephone, c'est de l'encombrement visuel.

---

## 7. DESIGN REFERENCE — RECOMMANDATIONS PREMIUM

### 7.1 Typographie Premium

| Recommandation | Detail |
|---------------|--------|
| **Pair recommandee** | DM Serif Display (headlines) + Inter (body/UI) |
| **Alternative Gen Z** | Sora (headlines) + Inter (body) — plus tech-forward |
| **Echelle** | Major Third (1.250): 10px, 13px, 16px, 20px, 25px, 31px, 39px, 49px |
| **Tracking titres** | -0.02em sur titres > 24px (feeling premium) |
| **Line height** | Body: 1.6, Headings: 1.2, UI labels: 1.0–1.2 |
| **Min text size** | 11px absolu minimum (DualModeSelector = 9px = a corriger) |

### 7.2 Couleurs Coral Premium

```
Coral Identity:
  coral-500: #FF7F50 (PRIMARY — CTA, scores, active states)
  coral-600: #E0623A (pressed/active)
  coral-400: #FF9566 (secondary)

Warm Neutrals (au lieu de gris purs):
  warm-50:  #FDFCFB (background light)
  warm-900: #161412 (background dark — PAS pure #000)

Complementaire:
  teal-500: #1B9DA8 (accent complementaire)

Regle: Coral = 10-15% max de l'ecran. Genereux en neutrals chauds.
```

### 7.3 Animations Premium

| Interaction | Animation | Duree | Easing |
|------------|-----------|-------|--------|
| Button hover | scale(1.02) + brightness | 150ms | ease-out |
| Button press | scale(0.97) | 100ms | ease-in |
| Card appear | translateY(16px) + opacity 0→1 | 300ms | ease-out |
| Modal open | scale(0.95) + opacity 0→1 | 300ms | spring gentle |
| Variant appear | fade-in + scale(0.95→1) stagger 100ms | 400ms | ease-dramatic |
| Score ring fill | stroke-dashoffset SVG | 1000ms | ease-dramatic |
| Photo reveal | opacity 0→1 + desaturated→full (3-phase) | 600ms | ease-out |
| Skeleton shimmer | gradient sweep left→right | 1500ms | linear loop |

### 7.4 Dark Mode pour Photo

- Switcher auto en dark quand on visualise des resultats photo
- Base: warm near-black (#161412) pas pure #000
- Photos paraissent plus vibrantes sur fond sombre
- Coral saturation reduite de ~10% en dark pour eviter effet neon
- Glass panels: backdrop-blur 12-20px, bg opacity 5-15%

### 7.5 Patterns Mobile Gen Z

| Pattern | Implementation |
|---------|---------------|
| Long-press photo | Afficher l'original (before) |
| Double-tap | Toggle before/after |
| Swipe gauche/droite | Naviguer entre variants en plein ecran |
| Swipe vers le bas | Dismisser la vue plein ecran |
| Pinch | Zoom in/out sur la photo |
| Pull-down | Regenerer |

---

## 8. TOP 30 IMPROVEMENTS RANKED

Classe par ratio impact/effort (le plus impactant et facile en premier).

| # | Improvement | Impact | Effort | Categorie |
|---|------------|:------:|:------:|-----------|
| 1 | Fix bug password hint (t('settings.username') → "characters") | CRITIQUE | 5 min | Bug |
| 2 | Remove console.log JSX dans Enhance.tsx line 211 | MOYEN | 2 min | Bug |
| 3 | Fix MobileNav /profile → /settings | HAUT | 5 min | Bug |
| 4 | Ajouter Cancel/Close sur EnhancementModeDialog | HAUT | 15 min | UX |
| 5 | Remove 2 sections hidden-but-rendered dans HeroSection | MOYEN | 5 min | Perf |
| 6 | Stop Logo ping animation apres 3s | BAS | 10 min | Perf |
| 7 | Fix dates fr-FR hardcodees → user language | HAUT | 10 min | i18n |
| 8 | Traduire "Or continue with" + "Birth Date" Auth | HAUT | 15 min | i18n |
| 9 | Ajouter Loader2 spinner sur boutons Auth | MOYEN | 15 min | UX |
| 10 | Increase DualModeSelector text 9px → 12px | MOYEN | 10 min | A11Y |
| 11 | Remplacer emojis tabs par icones Lucide | MOYEN | 1h | Visual |
| 12 | Migrer les ~40 strings hardcodees vers t() | HAUT | 3h | i18n |
| 13 | Ajouter ProtectedRoute wrapper | HAUT | 30 min | Security |
| 14 | Ajouter "Forgot Password" link Auth | HAUT | 30 min | Feature |
| 15 | DualModeSelector: utiliser tokens theme (pas hardcode) | MOYEN | 30 min | Design System |
| 16 | ScoreBreakdown: adapter au theme system | MOYEN | 1h | Design System |
| 17 | Enhance.tsx: gradient → CSS vars theme | MOYEN | 15 min | Design System |
| 18 | BananaModelSelector: bg-black → bg-foreground | MOYEN | 10 min | Design System |
| 19 | Ajouter show/hide password toggle Auth | MOYEN | 20 min | UX |
| 20 | Plans: ajouter loading state + error handling | HAUT | 30 min | Robustesse |
| 21 | Settings: ajouter skeleton pendant load profil | MOYEN | 20 min | UX |
| 22 | Credits: skeleton au lieu de null pendant loading | MOYEN | 15 min | UX |
| 23 | Auth errors: mapper strings Supabase vers i18n | MOYEN | 1h | i18n |
| 24 | VariantCarousel: consolider badges en info bar expandable | MOYEN | 2h | Visual |
| 25 | Ajouter search/filter dans History | HAUT | 3h | Feature |
| 26 | Ajouter footer legal (Privacy, Terms) sur landing | MOYEN | 1h | Compliance |
| 27 | Desktop CategorySelector visible sur md: | MOYEN | 30 min | UX |
| 28 | 0-variant stream end: afficher message + retry | MOYEN | 30 min | Robustesse |
| 29 | Country free-text → searchable dropdown | MOYEN | 1h | UX |
| 30 | Before/After slider premium (glass divider, snap center) | MOYEN | 2h | Premium |

---

## 9. PLANS "30 TO 3"

*30 plans simules mentalement, les 3 meilleurs presentes ci-dessous.*

### PLAN A (RECOMMANDE): "Foundation Fix + Premium Polish"

**Philosophie:** Corriger tous les bugs et inconsistances d'abord (fondations solides), puis appliquer le polish premium par-dessus. 3 vagues progressives.

**Vague 1 — "Zero Defects" (effort: Moyen, 4-5h)**
- Fix 6 bugs (#1-6 du Top 30)
- Migrer les ~40 strings i18n hardcodees (#7, #8, #12)
- Ajouter ProtectedRoute (#13)
- Ajouter Cancel sur EnhancementModeDialog (#4)
- Loading states manquants: Auth spinner, Settings skeleton, Credits skeleton, Plans error handling (#9, #20, #21, #22)
- Impact: Score 52→~65/100

**Vague 2 — "Design System Unification" (effort: Moyen, 3-4h)**
- Unifier les 4 composants hors-theme (#15-18)
- Remplacer emojis → Lucide icons (#11)
- VariantCarousel badge consolidation (#24)
- Enhance.tsx gradient → theme CSS vars (#17)
- DualModeSelector text size + theme tokens (#10, #15)
- Warm neutrals dans la palette (pas de gris purs)
- Impact: Score 65→~75/100

**Vague 3 — "Premium Experience" (effort: Eleve, 5-7h)**
- Typographie upgrade (Inter + DM Serif Display ou Sora)
- Animations spring sur modals, cards, variants (Framer Motion ou CSS)
- Score ring SVG anime (remplace la bar actuelle)
- Photo reveal 3-phase Material Design (skeleton→desaturated→full)
- Dark mode auto pour la vue resultats
- Before/After slider premium (glass divider, snap)
- Stagger animation grid variants
- Impact: Score 75→~88/100

| Metrique | Valeur |
|----------|--------|
| Impact | 9/10 |
| Faisabilite | 8/10 |
| Effort/Valeur | 9/10 |
| Fichiers impactes | ~25 fichiers |
| Risque regression | Faible (V1 = bugs, V2 = CSS, V3 = animations) |
| **Recommande car** | Fondations d'abord = zero risque de regression. Chaque vague livre de la valeur independamment. Si on s'arrete apres V1, l'app est deja plus solide. |

---

### PLAN B: "Visual Shock Therapy"

**Philosophie:** Aller directement sur le visual premium (typo, couleurs, animations) pour un impact visuel immediat, et corriger les bugs en parallele.

**Vague 1 — "Premium Visual Layer" (effort: Eleve, 5-6h)**
- Typographie upgrade (fonts + echelle modulaire)
- Warm neutrals palette
- Glassmorphism sur cards et modals
- Dark mode optimise photo
- Animations spring + reveal 3-phase
- Score ring SVG

**Vague 2 — "Fix & Unify" (effort: Moyen, 4-5h)**
- Tous les bugs du Top 30
- Design system unification (4 composants)
- i18n completude
- ProtectedRoute
- Loading states

| Metrique | Valeur |
|----------|--------|
| Impact | 9/10 |
| Faisabilite | 6/10 |
| Effort/Valeur | 7/10 |
| Fichiers impactes | ~30 fichiers |
| Risque regression | Moyen (changement visuel global = potentiels conflits CSS) |
| Pas recommande car | Changer le visuel avant de fixer les bugs = risque d'instabilite. Les bugs masques par le polish sont plus durs a debugger. |

---

### PLAN C: "Dark Premium Rebrand"

**Philosophie:** Pivoter l'app vers un mode dark-first (comme Remini/Lensa/EPIK). Tous les concurrents utilisent un workspace sombre pour l'edition photo.

**Vague unique — "Dark First" (effort: Tres Eleve, 8-10h)**
- Dark mode par defaut pour l'app entiere
- Redesign glassmorphism complet (panels translucides sur fond gradient)
- Ambient gradient orbs derriere les panels glass
- Nouveau color system: coral sur dark = AAA contrast
- Redesign ScoreBreakdown pour devenir le style de reference (au lieu du clash)
- Tous les bugs + i18n + unification en parallele

| Metrique | Valeur |
|----------|--------|
| Impact | 10/10 |
| Faisabilite | 5/10 |
| Effort/Valeur | 5/10 |
| Fichiers impactes | ~40+ fichiers |
| Risque regression | Eleve (changement global de direction visuelle) |
| Pas recommande car | Trop ambitieux pour une seule session. Risque de regression eleve. Le pivot dark-first devrait etre une decision produit validee, pas un changement technique. |

---

## APPENDICE A — Sources de Recherche

### Benchmark Concurrentiel
- ScreensDesign: Remini, EPIK, Lensa showcases
- Remini paywall analysis ($5.3M/month revenue)
- FaceTune pricing & feature breakdown
- EPIK AI Yearbook viral case study

### Design Engineering
- Apple Human Interface Guidelines: Progress Indicators, Images
- Material Design: Loading Images (3-phase pattern), Progress Indicators
- Dark Glassmorphism 2026 trends
- UI/UX Design Trends for AI-First Apps 2026

### Premium Design
- Designing Digital Luxury (Design Bootcamp)
- What Makes Mobile Apps Feel Premium (Glance)
- Luxury Website Colors & Design Tips
- Coral Color Theory & Palettes (Figma, Piktochart)

### Typography & Animation
- Best Google Fonts 2026 (Typewolf, Buzzcube, Untitled UI)
- Motion (Framer Motion) spring physics documentation
- CSS GPU Acceleration guide
- Easing functions deep-dive (Smashing Magazine)

### Mobile & Gen Z
- Designing for Gen Z (Smashing Magazine)
- Mobile-First UX Patterns 2026
- Thumb Zone optimization studies
- Mobile Navigation Patterns 2026

### Loading & Progress
- Skeleton Screens 101 (Nielsen Norman Group)
- Labor Illusion UX Psychology
- Stop Using Loading Spinners (UX research)

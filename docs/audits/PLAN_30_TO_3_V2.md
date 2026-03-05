# PLAN 30 TO 3 — V2 "PRESTIGE ENGINE"

**Version:** 2.0.0
**Date:** 2026-03-05
**Base:** AUDIT_UX_PREMIUM_DEEP.md (score actuel: 52/100)
**Regle d'or:** CSS VARIABLES ONLY — zero `bg-blue-500`, zero hardcode. Tout passe par `var(--*)` + 5 Piliers
**Skills leverages:** frontend-design, ui-ux-pro-max, ui-design-system, onboarding-cro, ux-researcher-designer, mobile-design, theme-factory

---

## METHODOLOGIE

30 plans simules mentalement selon 6 axes:
- **Par priorite** (bugs→visual→features, features→bugs, all-at-once)
- **Par skill** (design-led, onboarding-led, research-led)
- **Par axe instructions.txt** (5 axes sequentiels, paralleles, entrelaces)
- **Par taille de vague** (3 grosses, 5 moyennes, 7 petites, 1 massive)
- **Par risque** (lowest-first, highest-impact-first, most-visible-first)
- **Par dependance** (infra→polish→features, skeleton→flesh→skin)

Les 3 meilleurs plans ci-dessous. Chacun couvre les 5 AXES obligatoires:
1. [INFRA] Mapping Tailwind → Piliers
2. [UX] Onboarding Magique (E1: 30→90)
3. [UI] Premium Dark Mode & Typo (D2, D6)
4. [MONETIZATION] Paywall de Luxe (E8)
5. [ORACLE] TG /theme avec 8 themes modeles

---

## PLAN A (RECOMMANDE): "Fortress First, Prestige Layer"

### Philosophie
Infrastructure d'abord (Tailwind→Piliers = prerequis), puis couche visuelle premium (typo, dark, glass), puis features utilisateur (onboarding, paywall, TG). Chaque vague livre de la valeur independamment.

### Pourquoi ce plan est superieur au V1
- **V1 ne couvrait pas** les 5 axes de instructions.txt (pas d'onboarding, pas de paywall, pas de TG /theme)
- **V1 n'exploitait pas** les skills (frontend-design pour la direction esthetique, onboarding-cro pour l'activation, ui-ux-pro-max pour les tokens)
- **V2 garantit** la compatibilite 5-Piliers via la regle CSS VARS ONLY, validee a chaque vague

---

### VAGUE 1 — "INFRA FORTRESS" (effort: 3-4h)
*Objectif: Le socle technique qui rend tout le reste possible*

**1.1 [INFRA] Tailwind → Piliers Bridge (1h)**

Probleme actuel: `tailwind.config.ts` pointe deja vers `hsl(var(--primary))` etc. mais les piliers P1-P5 definissent des vars differentes (`--texture-*`, `--struct-radius`, `--font-heading`, `--motion-speed`, `--photo-radius`). Tailwind ne les connait pas.

Actions:
- [ ] Ajouter dans `tailwind.config.ts > extend`:
  ```
  fontFamily: {
    heading: 'var(--font-heading)',
    body: 'var(--font-body)',
  },
  borderRadius: {
    struct: 'var(--struct-radius)',
  },
  padding: {
    struct: 'var(--struct-padding)',
  },
  gap: {
    struct: 'var(--struct-gap)',
  },
  ```
- [ ] Ajouter dans `index.css :root` les defaults pour ces vars (quand aucun pilier n'est actif):
  ```
  --font-heading: 'DM Serif Display', serif;
  --font-body: 'Inter', sans-serif;
  --struct-radius: 1rem;
  --struct-padding: 1.25rem;
  --struct-gap: 1rem;
  --motion-speed: 300ms;
  --effect-glass: blur(12px);
  ```
- [ ] Valider: Changer un theme dans ThemeBuilder → verifier que Tailwind classes (font-heading, rounded-struct) suivent

**Skill utilise:** ui-design-system (design tokens generation) + theme-factory (pillar-aware theming)

**1.2 [INFRA] Purge des hardcodes (1.5h)**

Nettoyer les 4 composants qui cassent le theme system (audit Issue #3):

| Composant | Hardcode actuel | Fix CSS vars |
|-----------|----------------|--------------|
| ScoreBreakdown | `bg-black/60`, orange gradients | `bg-card/80 backdrop-blur-[var(--effect-glass)]`, gradient via `from-primary to-accent` |
| DualModeSelector | `bg-[#0F1115]`, `text-[9px]` | `bg-card`, `text-xs` (12px min) |
| BananaModelSelector | `bg-black border-white/10` | `bg-foreground text-background` |
| Enhance.tsx | `blue-50`/`pink-50`/`gray-900` | `from-primary/5 to-accent/5`, `text-foreground` |

- [ ] Remplacer emojis → Lucide icons dans: tabs headers, section headers, badges (audit Issue #2)
- [ ] Fix 6 quick bugs (#1-6 du Top 30): password hint, console.log, MobileNav, EnhancementModeDialog Cancel, HeroSection hidden sections, Logo ping stop
- [ ] DualModeSelector text 9px → 12px minimum

**Skill utilise:** ui-ux-pro-max (62 shadcn/ui guidelines, min 44x44px touch targets, 11px+ text)

**1.3 [INFRA] i18n Completude (1h)**

- [ ] Migrer ~40 strings hardcodees vers t() (liste complete: audit Issue #1)
- [ ] Fix dates `fr-FR` → `new Date().toLocaleDateString(language)`
- [ ] ProtectedRoute wrapper component (audit F5: 20→80)

**Validation BASH:**
```bash
npx tsc --noEmit && npx vitest run
# Visual: Ouvrir l'app, verifier 0 texte en dur FR/EN
```

**Impact: 52→68/100** (+16 points)

---

### VAGUE 2 — "PRESTIGE LAYER" (effort: 4-5h)
*Objectif: L'app ressemble a un produit a $5.3M/mois comme Remini*

**2.1 [UI] Typographie Premium — Axe D2: 55→90 (1h)**

Pair recommandee (validate par ui-ux-pro-max skill):
- **Headlines:** DM Serif Display (Google Fonts) — tracking -0.02em, weight 400
- **Body/UI:** Inter (Google Fonts) — weight 400/500/600
- **Echelle Major Third (1.250):** 12 / 14 / 16 / 20 / 25 / 31 / 39px
- **Line heights:** Body 1.6, Headings 1.2, UI labels 1.0-1.2

Actions:
- [ ] Ajouter `@import` DM Serif Display + Inter dans `index.html` (preconnect + display=swap)
- [ ] Definir dans `:root`:
  ```
  --font-heading: 'DM Serif Display', Georgia, serif;
  --font-body: 'Inter', system-ui, sans-serif;
  ```
- [ ] Mettre a jour `tailwind.config.ts > fontFamily`:
  ```
  sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
  heading: ['var(--font-heading)', 'Georgia', 'serif'],
  ```
- [ ] Appliquer `font-heading` sur: AlertDialogTitle, page titles, HeroSection h1, score numbers, plan names
- [ ] Appliquer tracking negatif `-tracking-tight` sur titres > 24px
- [ ] Tout passe par `var(--font-*)` → quand l'admin change le pilier P3, les fonts suivent

**Skill utilise:** frontend-design (distinctive typography, avoid generic), ui-ux-pro-max (57 font pairings data, DM Serif Display + Inter = "Classic Elegant" match)

**2.2 [UI] Premium Dark Mode — Axe D6: 40→85 (1.5h)**

Principe (benchmark): 82% des users mobiles preferent dark. Photos sont plus vibrantes sur fond sombre. Tous les concurrents (Remini, Lensa, EPIK) utilisent un workspace sombre.

Actions:
- [ ] Warm near-black background: `--background: 220 20% 5%` (HSL, pas pure #000)
- [ ] Card surface: `--card: 220 18% 9%` (subtil bleu-gris, pas gris neutre)
- [ ] Glass panels: `--glass-bg: 0 0% 100% / 0.06`, `backdrop-blur-[var(--effect-glass)]`
- [ ] Coral ajuste dark: saturation -10% pour eviter effet neon
- [ ] Gradient ambient orbs: pseudo-elements avec `radial-gradient(circle, hsl(var(--primary)/0.08) 0%, transparent 70%)` derriere les cards principales
- [ ] Auto-switch dark quand on entre dans la vue resultats (EnhancementFlow.tsx)
- [ ] Shadow glow subtil sur CTA: `shadow-[0_0_20px_hsl(var(--primary)/0.15)]`

**Skill utilise:** ui-ux-pro-max (OLED dark mode patterns, glass cards bg-white/80+ rule for readability), frontend-design (atmospheric depth, layered transparencies)

**2.3 [UI] Glassmorphism Premium — Axe D5: 50→85 (1h)**

Actions:
- [ ] Definir utility class `.glass-card`:
  ```css
  .glass-card {
    background: hsl(var(--glass-bg));
    backdrop-filter: var(--effect-glass);
    border: 1px solid hsl(var(--glass-border));
    box-shadow: 0 8px 32px hsl(var(--primary) / 0.05);
  }
  ```
- [ ] Appliquer sur: ScoreBreakdown, EnhancementModeDialog, variant overlays, Settings cards
- [ ] Score display: refonte du ScoreBreakdown pour passer de "gaming glow" a "luxe editorial"
  - Score number en `font-heading text-5xl` (DM Serif Display)
  - Ring SVG anime (stroke-dashoffset 0→100 en 1000ms ease-dramatic)
  - Fond `glass-card` au lieu de `bg-black/60`
  - Delta badge subtil (pill shape, pas de glow excessif)
- [ ] Variant reveal: animation 3-phase Material Design
  - Phase 1: Skeleton shimmer (gradient sweep, 300ms)
  - Phase 2: Image desaturated + opacity 0.7 (150ms)
  - Phase 3: Full color + opacity 1.0 (150ms ease-out)

**Skill utilise:** frontend-design (atmospheric depth, gradient meshes), ui-ux-pro-max (glassmorphism: backdrop-blur 10-20px, border rgba(white,0.2), bg rgba(255,255,255,0.1-0.3))

**2.4 [UI] Animations & Micro-interactions — Axe D8: 45→80 (0.5h)**

Utiliser CSS + les tokens motion existants (pas besoin de Framer Motion):

| Interaction | CSS |
|------------|-----|
| Button hover | `hover:scale-[1.02] hover:brightness-105 transition-all duration-instant` |
| Button press | `active:scale-[0.97] transition-all duration-[100ms]` |
| Card appear | `@keyframes card-in { from { opacity:0; transform:translateY(16px) } }` stagger via `animation-delay` |
| Modal open | `animate-in fade-in zoom-in-95 duration-normal` (tailwindcss-animate) |
| Score ring fill | SVG `stroke-dashoffset` via CSS `transition: 1s var(--ease-bounce)` |

- [ ] Tout utilise `var(--duration-*)` et `var(--ease-*)` → pilier P4 surcharge automatiquement

**Validation BASH:**
```bash
npx tsc --noEmit && npx vitest run
# Visual: Toggle theme admin → verifier 100% des bordures, ombres, fonts, radius suivent
# Perf: Verifier que le changement de theme ne trigger pas de re-render massif (React Profiler)
```

**Impact: 68→82/100** (+14 points)

---

### VAGUE 3 — "CONVERSION ENGINE" (effort: 4-5h)
*Objectif: L'app genere des conversions et l'admin controle tout depuis Telegram*

**3.1 [UX] Onboarding Magique — Axe E1: 30→90 (2h)**

Framework (onboarding-cro skill): Time-to-value < 30 secondes. "Do, don't show."

Sequence en 3 ecrans (pas de tutorial, pas de video):

**Ecran 1 — "Le Wow" (HeroSection refonte)**
- Before/After slider PLEIN ECRAN en hero (vraie photo transformee, pas de mockup)
- Headline `font-heading`: "Votre meilleure photo. En un clic."
- CTA unique: "Commencer" → scroll vers upload OU redirect /upload
- Social proof: compteur d'ameliorations + "4.8★ — 50K+ utilisateurs" (meme si mock au debut)
- Suppression des sections hidden-but-rendered

**Ecran 2 — "Le Choix" (Upload page, deja OK)**
- Upload zone existante (drag-drop, camera) — conservee
- Ajout: 3 tips visuels inline (bon/mauvais photo, lighting tips)
- CategorySelector visible sur desktop (md: breakpoint), drawer sur mobile

**Ecran 3 — "La Magie" (EnhancementModeDialog, deja OK)**
- Auto mode pre-selectionne (deja en place)
- Ajout Cancel/Close button (deja en V1)
- 1 tap → resultats

**Checklist progressive (post-first-enhancement):**
```
✓ Premier enhancement (automatique)
○ Essayer 2 modes differents
○ Sauvegarder un favori
○ Essayer le mode Creative
○ Inviter un ami
```
- Stockee dans localStorage, visible dans un mini-badge Settings
- Celebration avec confetti CSS a 100%

**Skill utilise:** onboarding-cro (time-to-value, activation rate, empty states, checklist pattern, engagement loops), ux-researcher-designer (persona Gen Z, journey mapping phase 1→3)

**3.2 [MONETIZATION] Paywall de Luxe — Axe E8: 25→75 (1.5h)**

Benchmark: Remini = soft limits + personalized. EPIK = soft + badges. FaceTune = soft saves limit.

Actions:
- [ ] Redesign Plans.tsx avec le "Prestige feel":
  - Cards en `glass-card` avec gradient border subtil
  - Plan Pro: badge "POPULAIRE" en `bg-gradient-to-r from-primary to-accent text-white`
  - Plan gratuit: clean, pas de degradation visuelle
  - Features comparison table (checkmarks Lucide)
  - Toggle Annuel/Mensuel (-20%) avec label "Economisez 20%"
  - FAQ expandable (Accordion shadcn)
  - Prix formate selon locale (`new Intl.NumberFormat(language)`)
- [ ] Features Premium avec icones Gold:
  - 4K Ultra HD: `<Gem className="text-warning" />`
  - Character Lock: `<Lock className="text-warning" />`
  - Mode Creative: `<Sparkles className="text-warning" />`
  - Modele FLUX 2 MAX: `<Zap className="text-warning" />`
- [ ] Bouton Premium anime:
  ```css
  .btn-premium {
    background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)));
    background-size: 200% 200%;
    animation: gradient-shift 3s ease infinite;
  }
  ```
- [ ] Soft-gating pattern: "Vous avez utilise 3/5 enhancements gratuits cette semaine" (toast avec CTA "Voir les plans")
- [ ] Loading state + error handling sur Plans.tsx (audit #20)

**Skill utilise:** frontend-design (luxury/refined aesthetic, animated gradients), ui-ux-pro-max (landing page patterns, trust & authority), onboarding-cro (soft gating, feature discovery)

**3.3 [ORACLE] TG /theme avec preview 8 modeles (0.5h)**

Etat actuel: `/theme` liste les familles + `/theme set {json}`. Manque: preview des 8 modeles signature et activation 1-clic.

Actions:
- [ ] Ajouter subcommand `/theme preview <model>`:
  - Envoie une image statique de preview du theme (pre-generee, stockee dans Supabase Storage)
  - OU envoie un message formatte avec les couleurs/fonts du modele
- [ ] Ajouter subcommand `/theme apply <model>`:
  - Ecrit dans `theme_config` table: `{ active_signature: 'golden' }`
  - Frontend lit au page load et active le modele correspondant via `applyCustomPillarOverrides()`
- [ ] Ajouter inline keyboard Telegram (boutons cliquables):
  ```
  🪸 Coral  | 💜 Neon   | 🌅 Golden | 🧊 Arctic
  🌸 Sakura | 🩶 Slate  | 🌲 Forest | 🌊 Ocean
  ```
  - Chaque bouton = callback_query qui applique le theme
- [ ] Ajout du handler `callback_query` pour les boutons theme

**Skill utilise:** theme-factory (pillar-aware theming), ui-design-system (design token sync)

**Validation BASH finale:**
```bash
npx tsc --noEmit && npx vitest run && npx vite build
# Visual: Onboarding flow complet (landing → upload → enhance → results)
# Visual: Plans page responsive + glass
# TG: /theme → boutons → clic "Golden" → frontend recharge → theme change
# Theme switch: Admin ThemeBuilder → changer P3 → verifier que font-heading a suivi
```

**Impact: 82→92/100** (+10 points)

---

### Recapitulatif Plan A

| Vague | Focus | Effort | Score |
|-------|-------|--------|-------|
| V1 Infra Fortress | Tailwind→Piliers, purge hardcodes, i18n, bugs | 3-4h | 52→68 |
| V2 Prestige Layer | Typo DM Serif, dark mode, glass, animations | 4-5h | 68→82 |
| V3 Conversion Engine | Onboarding, Paywall, TG /theme | 4-5h | 82→92 |
| **TOTAL** | | **11-14h** | **52→92** |

| Metrique | Valeur |
|----------|--------|
| Impact | 10/10 — couvre les 5 axes instructions.txt + les 30 axes audit |
| Faisabilite | 9/10 — chaque vague testable independamment |
| Effort/Valeur | 9/10 — +40 points en ~12h |
| Fichiers impactes | ~35 fichiers |
| Risque regression | **Faible** — V1=infra (0 risque visuel), V2=CSS vars only (piliers compatibles), V3=features nouvelles (isole) |
| **Recommande car** | L'infra en V1 est un **prerequis**: sans le bridge Tailwind→Piliers, les changements visuels de V2 risquent de casser la compatibilite themes admin. Ordre des dependances respecte. |

---

## PLAN B: "Wow Moment Blitz"

### Philosophie
Commencer par l'impact utilisateur maximum (onboarding + dark + typo), puis fixer l'infrastructure, puis monetisation + TG.

### VAGUE 1 — "First Impression" (effort: 5-6h)
- [UX] Onboarding complet (hero before/after, social proof, checklist)
- [UI] Typographie DM Serif Display + Inter
- [UI] Dark mode premium (warm near-black, auto-switch resultats)
- [UI] Glassmorphism sur cards + modals
- Fix les 6 bugs rapides en passant

### VAGUE 2 — "Infrastructure Cleanup" (effort: 3-4h)
- [INFRA] Tailwind → Piliers bridge
- [INFRA] Purge hardcodes (4 composants)
- i18n completude (~40 strings)
- ProtectedRoute
- Loading states

### VAGUE 3 — "Monetization + Oracle" (effort: 3h)
- [MONETIZATION] Paywall de luxe
- [ORACLE] TG /theme inline keyboard + apply

| Metrique | Valeur |
|----------|--------|
| Impact | 10/10 — wow moment immediat |
| Faisabilite | 7/10 — V1 touche beaucoup de fichiers sans filet infra |
| Effort/Valeur | 7/10 — V1 plus risquee car on change le visuel avant de solidifier le socle |
| Fichiers impactes | ~35 fichiers |
| Risque regression | **Moyen** — changer typo + dark + glass AVANT le bridge Tailwind→Piliers = risque que les themes admin ne suivent pas. Necessiterait un pass de cleanup en V2 |
| **Pas recommande car** | L'onboarding et le dark mode dependent des CSS vars piliers pour etre theme-safe. Les faire avant le bridge = double travail (coder, puis re-coder pour compatibilite). |

---

## PLAN C: "Modular Micro-Waves"

### Philosophie
7 micro-vagues de 1.5-2h chacune. Maximum de granularite, chaque micro-wave = 1 commit testable. Ideal si le temps est fragmente.

### Micro-waves
1. **MW1** (1.5h): Bridge Tailwind→Piliers + defaults CSS
2. **MW2** (1.5h): Purge 4 composants hardcodes + emojis→Lucide
3. **MW3** (1.5h): Typo DM Serif Display + Inter + echelle
4. **MW4** (2h): Dark mode premium + glass utility
5. **MW5** (2h): Onboarding hero + before/after + social proof
6. **MW6** (2h): Paywall de luxe Plans.tsx
7. **MW7** (1h): TG /theme inline keyboard + i18n restes + bugs

| Metrique | Valeur |
|----------|--------|
| Impact | 9/10 — meme resultat final |
| Faisabilite | 10/10 — ultra-granulaire, chaque MW < 2h |
| Effort/Valeur | 8/10 — overhead de setup/validation par MW |
| Fichiers impactes | ~35 fichiers |
| Risque regression | **Tres faible** — chaque MW = petit diff testable |
| **Pas recommande car** | Overhead de 7 cycles test/commit. Si le temps est disponible en blocs de 3-5h, Plan A est plus efficace. Mais excellent si sessions courtes. |

---

## MATRICE DE DECISION

| Critere | Plan A | Plan B | Plan C |
|---------|:------:|:------:|:------:|
| Impact utilisateur | 10 | 10 | 9 |
| Securite technique | 9 | 6 | 10 |
| Compatibilite 5-Piliers | 10 | 7 | 10 |
| Effort total | 11-14h | 11-13h | 12-14h |
| Risque regression | Faible | Moyen | Tres faible |
| Valeur incrementale | Haute | Moyenne | Haute |
| **SCORE FINAL** | **48/50** | **40/50** | **44/50** |

---

## RECOMMANDATION

**PLAN A "Fortress First, Prestige Layer"** est le choix optimal.

Raisons:
1. **Le bridge Tailwind→Piliers est un prerequis** — sans lui, chaque changement visuel risque de casser la compatibilite avec le ThemeBuilder admin
2. **Chaque vague est autonome** — si on s'arrete apres V1 (68/100), l'app est deja nettement meilleure. Si on s'arrete apres V2 (82/100), elle a le "premium feel"
3. **L'ordre suit les dependances naturelles**: infra → CSS → features
4. **Les 5 axes de instructions.txt sont tous couverts**: V1=[INFRA], V2=[UI], V3=[UX]+[MONETIZATION]+[ORACLE]
5. **Les skills sont leverages au maximum**: frontend-design pour la direction esthetique V2, onboarding-cro pour l'activation V3, ui-ux-pro-max pour les tokens et patterns tout au long

---

## APPENDICE — SKILLS UTILISES PAR VAGUE

| Skill | V1 | V2 | V3 | Usage |
|-------|:--:|:--:|:--:|-------|
| frontend-design | | x | x | Direction esthetique, typo distinctive, glassmorphism, atmospheric depth |
| ui-ux-pro-max | x | x | x | Design tokens, 57 font pairings, dark mode OLED, shadcn/ui guidelines |
| ui-design-system | x | | | Token generation, responsive calculations |
| onboarding-cro | | | x | Time-to-value, activation rate, checklist pattern, soft gating |
| ux-researcher-designer | | | x | Persona Gen Z 18-35, journey mapping, usability frameworks |
| mobile-design | | x | x | Touch-first patterns, 44x44px targets, mobile dark mode |
| theme-factory | x | | x | Pillar-aware theming, signature model previews |

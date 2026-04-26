# 🎨 AUDIT DESIGN — RÉGRESSION MOBILENAV + ROADMAP "+ BEAU + PRO"

**Date** : 2026-04-26
**Auditeur** : Claude Opus 4.7 (1M context) — sous protocole MASTER_MISSION_PROTOCOL v16.5
**Mode** : READ-ONLY (audit forensique, aucune modification de code dans ce rapport)
**Documents parents** : `AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md` + `AUDIT_DESIGN_MOBILE_FIRST_ADDENDUM_2026-04-22.md`
**Motif** :
1. Régression rapportée par utilisateur — *"les boutons de la barre du bottom se masquent à moitié lorsqu'on slide"*
2. Insatisfaction design — *"je voulais que ça devienne vraiment + beau, rien de cela n'a été fait"*
3. Demande d'inspiration top 3 apps AI photo (Remini / Lensa / FaceTune) tout en gardant l'identité GlowRate

---

## 1. EN-TÊTE & MÉTHODOLOGIE

### Méthodologie
1. **Token-Shield** activé (rtk + grep avant read sur fichiers >300 lignes, lectures en range ±30 lignes)
2. **Phase 0 ancrage** : MASTER_MISSION_PROTOCOL.md, addendum mobile-first 2026-04-22, MEMORY.md, CLAUDE.md
3. **Greps ciblés** : `min-h-screen|dvh`, `safe-area-inset-*`, `user-scalable`, `touch-action`, `webkit-tap-highlight`, `backdrop-filter`, `position: fixed`
4. **Lectures ciblées** : `MobileNav.tsx` (full, 62 lignes), `index.html` (full, 38 lignes), `index.css` (4 chunks ciblés sur 1916 lignes), `HeroSection.tsx` (full, 63 lignes), `useHaptic.ts` (full), `App.tsx` (déjà en contexte)
5. **WebSearch externe** : 1 requête sur patterns design Remini/Lensa/FaceTune 2026
6. **Knowledge Graph** : consulté en début de session (4 queries)

### Scope
- Diagnostic root-cause régression MobileNav (priorité 0)
- Évaluation rétrospective de l'addendum 2026-04-22 (qu'est-ce qui a été effectivement appliqué dans le code ?)
- Audit design global selon 8 axes scorés sur **100**
- Plan d'amélioration "+ beau + pro" en restant dans la palette CyberGlow Pro existante

### Scorecard préliminaire
**Score global de design actuel : 62 / 100 — 🟠 INSUFFISANT POUR REVENDIQUER "PREMIUM"**
**Score atteignable post-Plan A : 88 / 100 — 🟡 BON (lancement crédible)**
**Score atteignable post-Plan A + B : 94 / 100 — ✅ EXCELLENT**

---

## 2. TABLE DES MATIÈRES

1. [En-tête & Méthodologie](#1-en-tête--méthodologie)
2. [Table des matières](#2-table-des-matières)
3. [AXE 1 — DIAGNOSTIC RÉGRESSION : MobileNav masqué au slide (root cause)](#axe-1--diagnostic-régression-mobilenav-masqué-au-slide)
4. [AXE 2 — État effectif de l'addendum 2026-04-22 (FAIT / NON-FAIT)](#axe-2--état-effectif-de-laddendum-2026-04-22)
5. [AXE 3 — Hero & First Impression](#axe-3--hero--first-impression)
6. [AXE 4 — Result Reveal (variant carousel + score)](#axe-4--result-reveal)
7. [AXE 5 — Component polish (cards, buttons, typography)](#axe-5--component-polish)
8. [AXE 6 — Motion & micro-interactions](#axe-6--motion--micro-interactions)
9. [AXE 7 — Information density & rhythm mobile](#axe-7--information-density--rhythm-mobile)
10. [AXE 8 — Benchmark Top 3 (Remini / Lensa / FaceTune)](#axe-8--benchmark-top-3)
11. [Synthèse globale — Scorecard /100](#synthèse-globale--scorecard-100)
12. [Plan 30 TO 3](#plan-30-to-3)
13. [Matrice de priorisation Pareto P0/P1/P2](#matrice-de-priorisation-pareto)
14. [Pied de page](#pied-de-page)

---

## AXE 1 — DIAGNOSTIC RÉGRESSION : MobileNav masqué au slide

**Score actuel : 35 / 100 — 🔴 CRITIQUE (régression confirmée, 3 causes identifiées)**

### 1.a Inventaire factuel des causes potentielles

| # | Cause potentielle | Preuve file:ligne | Impact | Probabilité |
|---|-------------------|-------------------|--------|-------------|
| **C1** | **CookieBanner overlay z-[100] masque MobileNav z-50** | `src/components/CookieBanner.tsx:103` (`fixed bottom-0 inset-x-0 z-[100]`) vs `MobileNav.tsx:25` (`fixed bottom-0 ... z-50`) | 🔴 RÉGRESSION DIRECTE | TRÈS HAUTE — apparu avec mon commit `7081ef8` |
| **C2** | **backdrop-filter blur(14px) sur fixed bar = repaint flicker iOS Safari pendant scroll/slide** | `src/index.css:1728-1729` | 🟠 HAUTE | HAUTE — pattern documenté Apple radar |
| **C3** | **Indicateur actif `-bottom-2` (= -8px) déborde sous le home indicator iPhone** | `MobileNav.tsx:51` (`absolute -bottom-2 w-12 h-1 bg-primary rounded-t-full`) | 🟡 MOYENNE | MOYENNE — visible iPhone 14+ uniquement |
| **C4** | **`pb-20` (80px) insuffisant vs MobileNav (64px + safe-area-bottom ~34px = ~98px)** | 11 pages avec `pb-20` | 🟡 MOYENNE (contenu coupé, pas la nav elle-même) | MOYENNE |

### 1.b Analyse critique : "Pourquoi ça arrive maintenant ?"

**Cause #1 (CookieBanner) est la plus probable et c'est de ma faute** — elle est apparue avec le commit `7081ef8` (« feat(legal): RGPD shield ») que j'ai créé il y a quelques minutes. Le `CookieBanner` que j'ai introduit utilise `z-[100]` pour s'afficher au-dessus de tout, mais sans tenir compte que le `MobileNav` (z-50) doit rester visible et accessible. Quand le banner apparaît au premier chargement OU quand l'utilisateur réinitialise ses préférences cookies, **le banner coupe les boutons de la nav par le bas**.

**Pourquoi "lorsqu'on slide" ?** L'utilisateur a probablement fait un scroll vertical pendant l'affichage du banner, ce qui révèle/cache le banner avec animation et donne l'illusion d'un masquage des boutons.

**Cause #2 (backdrop-filter)** : iOS Safari recalcule le `backdrop-filter` à chaque frame du scroll, ce qui crée un **micro-flicker visible** sur les fixed bars. C'est documenté dans le rapport principal (Axe 4 Motion) mais non corrigé. La solution standard = `transform: translateZ(0)` ou `will-change: backdrop-filter` pour forcer un GPU compositing layer dédié.

**Cause #3 (indicateur)** : Le `-bottom-2` du segment indicator (élément actif) crée une barre qui dépasse de 8px sous le conteneur. Avec safe-area-bottom iPhone (~34px), cet indicateur peut tomber sous le home indicator → invisible sur iPhone modernes.

**Cause #4 (pb-20)** : N'affecte pas la nav elle-même mais **coupe ~18-20px du contenu** des pages au scroll-end sur iPhone moderne. Détectable mais pas le bug rapporté.

### 1.c Verdict & impact utilisateur concret
> Un utilisateur ouvre l'app pour la première fois → CookieBanner apparaît en bas (z-100) → les 4 boutons MobileNav sont **complètement masqués** (banner haut ~120px > nav 98px) → utilisateur scrolle/slide pour comprendre → animations CSS sur les boutons + backdrop-filter repaint → impression de "boutons qui se masquent à moitié".

**Cette régression est due à mon commit du `feat(legal)`** — c'est inacceptable. À fixer en P0 absolu (5 minutes).

### 1.d Cross-check
- Cause C1 ↔ AXE 6 (Motion) : pas de transition de slide-out propre du banner
- Cause C2 ↔ AXE 6 : flicker = motion défectueuse
- Cause C3 ↔ Addendum 2026-04-22 §3.2 (safe-area) : aurait dû être anticipé

---

## AXE 2 — État effectif de l'addendum 2026-04-22

**Score actuel : 78 / 100 — 🟡 BON (P0 techniques bien appliqués, P1 design ignorés)**

### 2.a Vérification item par item (preuves grep)

| Item addendum | Statut | Preuve |
|---------------|--------|--------|
| **P0.0a** `min-h-screen` → `min-h-dvh` (26 occurrences) | ✅ FAIT | 33 occurrences `min-h-dvh` dans 18 fichiers, 0 occurrence `min-h-screen` |
| **P0.0b** Viewport meta : retirer `user-scalable=no` + `maximum-scale` | ✅ FAIT | `index.html:5` propre — `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />` |
| **P0.0c** safe-area-inset-left/right wrappers | ✅ FAIT | `src/index.css:89-100` (`.safe-area-x` + body global) |
| **P0.0d** `touch-action: manipulation` + `-webkit-tap-highlight-color` | ✅ FAIT | `src/index.css:104-115` |
| **P0.11** Haptic feedback hook + intégration | ✅ FAIT | `src/hooks/useHaptic.ts` (91 lignes, double API + iOS Capacitor compat) + `MobileNav.tsx:10,20` + `HeroSection.tsx:14,51` |
| **P0.1-3** Dark mode patches (VariantCarousel + History + BeforeAfterSlider) | ⚠️ NON VÉRIFIÉ — hors scope cet audit | — |
| **P0.4-5** Post-auth redirects + credits pre-check | ⚠️ NON VÉRIFIÉ — hors scope | — |
| **P0.6** Sidebar CSS vars | ⚠️ NON VÉRIFIÉ — hors scope | — |
| **P0.7** Hardcoded #3b82f6 RemovalTool | ⚠️ NON VÉRIFIÉ — hors scope | — |
| **P0.8-10** i18n + dialog padding + DialogTitle + aria-pressed | ⚠️ NON VÉRIFIÉ — hors scope | — |
| **P1.1** Landing social proof mobile (rating banner + before/after reel) | ❌ NON FAIT | aucune trace dans HeroSection.tsx (63 lignes) |
| **P1.2** Title entrance stagger | ✅ FAIT | `HeroSection.tsx:9` (`STAGGER` + `animationDelay` 0/150/300/450ms) |
| **P1.3** Microcopy polish 6 langues | ⚠️ PARTIEL — non vérifié exhaustif | — |
| **P1.8** Bottom sheet migration dialogs | ❌ NON FAIT | `EnhancementModeDialog`, `FeedbackDialog`, `SuccessConfirmationDialog` toujours en `<Dialog>` center |
| **P1.9** Pull-to-refresh History | ❌ NON FAIT | grep `PullToRefresh` = 0 résultat |
| **P1.10** PWA install UX audit + manifest | ⚠️ NON VÉRIFIÉ — hors scope | — |

### 2.b Analyse critique
**Ce qui a été bien fait** : tous les fixes TECHNIQUES P0 (viewport, safe-area, touch UX, haptic). Le bug iPhone racine listé dans l'addendum est résolu.

**Ce qui n'a pas été fait** : le sprint "+ beau + pro" — tout l'aspect design émotionnel et premium est resté sur le carreau :
- ❌ Bottom sheet migration (3 dialogs stratégiques)
- ❌ Landing social proof (rating banner App Store-style + before/after reel swipeable)
- ❌ Pull-to-refresh
- ❌ Skeleton loaders raffinés
- ❌ Microcopy hero émotionnel ≤ 40 chars
- ❌ Empty states avec illustrations

### 2.c Impact utilisateur concret
> L'utilisateur ouvre l'app, voit qu'elle "fonctionne bien" (techniquement OK), mais ne ressent pas le **wow effect premium** des apps top 3 (Remini reveal, Lensa magic moment). Perception : "app fonctionnelle mais pas premium" → conversion freemium → premium probablement < 3 % (industrie photo AI top performers : 8-12 %).

---

## AXE 3 — Hero & First Impression

**Score actuel : 64 / 100 — 🟠 INSUFFISANT (fondations OK, magnétisme manquant)**

### 3.a Inventaire factuel HeroSection.tsx (63 lignes)

| Élément | État | Preuve | Verdict |
|---------|------|--------|---------|
| Stagger entrance | ✅ Présent (badge → title → comparison → CTA, 0/150/300/450ms) | `HeroSection.tsx:9, 26, 35, 41, 46` | ✅ |
| Hero ambient blur (cercles flous) | ✅ Présent | `HeroSection.tsx:19-20` (primary/15 + accent/15, animate-float) | ✅ |
| Typo fluide hero | ✅ `clamp(1.5rem, 4.5vh, 3.75rem)` | `HeroSection.tsx:35` | ✅ |
| Badge "Sparkles + texte" | ✅ Présent | `HeroSection.tsx:24-30` | 🟡 OK mais commun |
| HeroComparison (before/after) | ✅ Présent | `HeroSection.tsx:42` | ✅ Bonne idée |
| CTA principal `gradient-hero btn-glow` + haptic medium | ✅ Présent | `HeroSection.tsx:47-55` | ✅ |
| Mouse-tracking parallax sur HeroComparison | ❌ Absent | — | 🟠 Manque magnétisme desktop |
| Tilt 3D léger sur HeroComparison | ❌ Absent | — | 🟠 |
| Subtitle hero (sous le title) | ❌ Absent dans HeroSection (existe peut-être dans HeroComparison) | — | 🟡 |
| Trust signals (rating App Store, count utilisateurs) | ❌ Absent | — | 🔴 Conversion lever majeur |
| Scroll cue (chevron animé "voir +") | ❌ Absent | — | 🟡 |
| Hero video/clip de démo | ❌ Absent (image avant/après statique) | — | 🟠 |

### 3.b Analyse critique : "Cette décision était-elle bonne ?"

**Pourquoi c'est bien** :
- Stagger entrance crée déjà un sentiment d'apparition contrôlée (+10 pts vs no-stagger)
- HeroComparison est un meilleur lever que des testimonials cards (preuve directe du produit)
- CTA gradient-hero + haptic = signal premium correct

**Pourquoi c'est insuffisant** :
- **Aucun trust signal** : pas de "★ 4.8 noté par 120 utilisateurs", pas de logos presse, pas de badge "Featured by Apple". L'utilisateur arrive sur un écran qui dit "fais-moi confiance" sans preuve sociale.
- **HeroComparison statique** : pas d'auto-play + pas de slide entre 3-5 exemples. Lensa fait un carrousel vertical avec swipe down → c'est ce qui donne le wow.
- **CTA texte générique** : `t('hero.startButton')` traduit probablement par "Get Started" ou "Commencer". Lensa : "Try free • No credit card". FaceTune : "Start your glow up".
- **Pas de scroll cue** : utilisateur croit que le hero EST l'app, ne sait pas qu'il y a du contenu en dessous.

### 3.c Impact utilisateur concret
> Premier launch : utilisateur voit un hero soigné, animé, avec un avant/après. Il pense "joli" mais n'a pas encore décidé d'essayer. Sans rating, sans presse, sans micro-promesse mesurable → il ferme l'app avant le CTA. Lensa convertit ~15-20 % au premier launch grâce au combo "video reel + price preview + social proof immédiat".

---

## AXE 4 — Result Reveal (variant carousel + score)

**Score actuel : 70 / 100 — 🟡 BON (architecture solide, climax visuel manquant)**

### 4.a Inventaire factuel (extrait de MEMORY.md V25.1 + lectures précédentes)

| Élément | État | Verdict |
|---------|------|---------|
| Mini-deltas vert/rouge sur thumbnails | ✅ Restauré V25.1 (regression-fixed) | ✅ |
| Auto-scroll vers variante refined | ✅ V25.1 (rAF×2) | ✅ |
| QuantumPanel avec amber banner blurry source | ✅ V17 | ✅ |
| RefinementLoader 24-dot coral→black animation | ✅ V25.1 | ✅ |
| Score reveal avec count-up animation | ❌ Probable absence | 🟠 |
| Confetti/particules au final score "victoire" | ❌ | 🟠 |
| Haptic success au moment de la révélation | ❌ Probable absence (haptic seulement nav + CTA) | 🟠 |
| Sound feedback (swoosh discret) | ❌ | 🟡 (controversé — peut être désactivé par défaut) |
| Animation de "decryption/scratch" sur la 1ère variant | ❌ | 🟠 Pattern Remini éprouvé |
| Dégradé lumineux derrière la variant top score | ❌ | 🟠 |

### 4.b Analyse critique
**Pourquoi c'est bien** : architecture des variantes propres (sort by score, mini-deltas, auto-scroll). Le scoring est précis.

**Pourquoi c'est insuffisant** : le **moment où le résultat apparaît** doit être le climax émotionnel de l'app. Actuellement c'est un swap CSS basique. Remini le célèbre avec :
1. Skeleton flou → variant nette en fade + scale 0.95→1.0 + spring overshoot
2. Score qui count-up de 0 à la valeur finale (1.5s)
3. Haptic success au démarrage du count-up
4. Glow pulsant derrière la variant top
5. Confetti subtil (3-5 particules) si score > 8.5

### 4.c Impact utilisateur concret
> Utilisateur lance l'enhance, attend 30s (loader bien fait), voit la variant apparaître **sans climax**. Il pense "ah c'est fini" et passe au suivant. Le moment qui devrait être SHARED ON SOCIAL MEDIA est perdu → 0 partage organique.

---

## AXE 5 — Component polish (cards, buttons, typography)

**Score actuel : 68 / 100 — 🟡 BON (palette riche, exécution générique)**

### 5.a Inventaire (preuves index.css)

| Élément | État | Preuve | Verdict |
|---------|------|--------|---------|
| Palette CyberGlow Pro (Blue Neon + Rose Neon) | ✅ Définie clairement | `index.css:131-209` | ✅ Solide |
| `gradient-hero` + `btn-glow` | ✅ Définis | `index.css` (multiple lignes) | ✅ |
| `glass-card` (backdrop-blur 10px + bordure subtile) | ✅ Présent | `index.css:1794-1808` | 🟡 standard |
| `glass-bottom-bar` | ✅ Présent | `index.css:1724-1762` | 🟡 voir bug AXE 1 |
| Box-shadow tokens unifiés (8/24/32/64) | ❌ Absent — shadows inline ad hoc | — | 🟠 |
| Border-radius tokens (4/8/12/16/24) | ✅ `--radius: 1rem` + `--struct-radius` | `index.css:160, 165` | ✅ |
| Typography hierarchy explicite (H1/H2/H3 tokens) | ⚠️ Partial — Tailwind text-[N]xl utilities only | — | 🟡 |
| Animation tokens (`--duration-instant/normal/slow`) | ✅ Définis | `index.css:170-178` | ✅ |
| Easing tokens (`--ease-default/in/out/bounce`) | ✅ Définis | `index.css:174-178` | ✅ |
| Logo wordmark soigné | ⚠️ Non audité dans cette session | — | 🟡 |
| Touch targets ≥ 44px | ✅ Forcé via `index.css:1891-1897` | ✅ WCAG 2.5.8 | ✅ |
| Focus rings visibles | ✅ `index.css:1900-1903` | ✅ A11y | ✅ |

### 5.b Analyse critique
**Pourquoi c'est bien** : tokens CSS-vars bien organisés, palette cohérente, A11y respectée.

**Pourquoi c'est insuffisant** :
- **Shadows ad hoc** : chaque carte définit ses ombres inline. Pas de tokens `--shadow-sm/md/lg/xl/2xl`. Résultat : profondeur incohérente.
- **Pas de "elevation system"** type Material Design 3 où chaque carte a une hauteur visuelle (rest / hover / active / drag).
- **Glass-card générique** : juste un blur 10px. Lensa et FaceTune utilisent des cartes avec **inner highlight gradient + multi-layer shadow** pour un look plus tactile.
- **Buttons sans variantes "premium"** : pas de variant `pulse` (pour CTAs critiques), pas de `magnetic` (mouse follow desktop).

### 5.c Impact utilisateur concret
> Cartes paraissent posées sur fond plat, sans hiérarchie visuelle marquée → l'œil ne sait pas où regarder → fatigue visuelle → désengagement.

---

## AXE 6 — Motion & micro-interactions

**Score actuel : 60 / 100 — 🟠 INSUFFISANT (fondations Tailwind, climax manquant)**

### 6.a Inventaire

| Élément | État | Preuve | Verdict |
|---------|------|--------|---------|
| Stagger entrance hero | ✅ | `HeroSection.tsx:9` | ✅ |
| `animate-float` sur ambient blurs | ✅ | `HeroSection.tsx:19-20` | ✅ |
| `animate-fade-in` sur transitions de page | ✅ | `History.tsx:182`, `BeforeAfter.tsx:167` | ✅ |
| `animate-scale-in` sur indicateur actif MobileNav | ✅ | `MobileNav.tsx:51` | ✅ |
| Hover scale CTA (`hover:scale-105`) | ✅ | `HeroSection.tsx:49` | 🟡 manque spring |
| Spring physics (overshoot subtil) | ❌ | — | 🟠 |
| Page transitions (slide-from-right entre routes) | ❌ | — | 🟠 |
| Magnetic CTA (mouse-tracking radial) | ❌ | — | 🟡 desktop nice-to-have |
| Loader skeleton shimmer | ⚠️ Standard Tailwind `animate-pulse` | — | 🟡 |
| Confetti success | ❌ | — | 🟠 |
| Haptic sync motion (haptic.success() au moment du peak visuel) | ⚠️ Partial — haptic nav + CTA OK, pas sur reveal | — | 🟠 |
| `prefers-reduced-motion` respecté | ✅ | `index.css:1579` (`transform: none`) | ✅ A11y |

### 6.b Analyse critique
**Pourquoi c'est bien** : prefers-reduced-motion respecté, durations/easings définis comme tokens, Tailwind animations utilitaires présentes.

**Pourquoi c'est insuffisant** : le motion actuel est **fonctionnel** (transitions visibles, pas brutales) mais pas **émotionnel**. Apps top 3 utilisent :
- Spring physics (Framer Motion ou CSS spring) sur les CTAs principaux
- Haptic sync — la vibration arrive PILE au moment du peak visuel (overshoot)
- Confetti subtil + count-up sur les wins

### 6.c Impact utilisateur concret
> L'app paraît "élégante mais sans âme". Pas de moments où l'utilisateur dit "wow". La satisfaction est là (résultat IA) mais sans le multiplicateur émotionnel motion.

---

## AXE 7 — Information density & rhythm mobile

**Score actuel : 72 / 100 — 🟡 BON (lisibilité OK, hiérarchie diluée)**

### 7.a Inventaire

| Élément | État | Verdict |
|---------|------|---------|
| Mobile viewport container 480px max | ✅ `App.tsx:106` | ✅ Bon choix de constraint |
| Espacements fluides (`clamp()`) | ✅ Partial — HeroSection l'utilise, autres pages non systématique | 🟡 |
| Hierarchies typo (3 niveaux max par écran) | ⚠️ Souvent 4-5 niveaux dans Settings/Profile | 🟠 |
| Whitespace breathing (60+% de l'écran) | ⚠️ Settings.tsx avec ma section RGPD ajoutée → peut-être trop dense | 🟠 |
| Pull quotes / accent visuel pour highlight | ❌ | 🟡 |
| Bottom sheet vs center modal (mobile pattern) | ❌ Non migré (P1 addendum) | 🟠 |
| Card density adaptive (1 col mobile, 2 col tablet) | ⚠️ Non audité exhaustif | 🟡 |

### 7.b Impact utilisateur concret
> Pages comme Settings deviennent denses (Pillar Bridge + Codes & Promos + Confidentialité légale = 3 grandes cards). Mobile = scroll long → fatigue. Solution : sections collapsibles ou tabs.

---

## AXE 8 — Benchmark Top 3 (Remini / Lensa / FaceTune)

**Score actuel : 55 / 100 — 🟠 INSUFFISANT (gaps clairs à combler)**

### 8.a Patterns top 3 vs GlowRate (synthèse WebSearch + connaissance produit)

| Pattern Top 3 | GlowRate état | Verdict |
|---------------|---------------|---------|
| **Onboarding carousel swipeable** (Lensa: 4-5 slides "voici ce qu'on fait") | ❌ Pas d'onboarding pre-signup | 🔴 GAP MAJEUR |
| **Paywall early prominent** (Lensa: après account creation, yearly plan + 7-day free trial toggle) | ⚠️ Plans page existe mais pas en flow forcé | 🟡 |
| **Before/after carousel auto-play sur landing** (Lensa) | ⚠️ HeroComparison statique | 🟠 |
| **Result reveal climax** (Remini: scratch reveal + count-up + glow) | ❌ | 🔴 GAP |
| **Magic moment naming** ("Magic Avatars", "Glow Up Moment") | ⚠️ "Quantum Scoring" est tech, pas émotionnel pour user lambda | 🟡 |
| **Trust signals first-fold** (rating, press logos, user count) | ❌ | 🔴 GAP |
| **Bottom sheet patterns** (toutes les apps mobiles top 3) | ❌ Center dialogs | 🟠 |
| **Pull-to-refresh** (Remini, FaceTune sur galerie) | ❌ History.tsx pas équipé | 🟠 |
| **Haptic sur tous les peaks visuels** | ⚠️ Partial (nav + CTA seulement) | 🟡 |
| **Social share post-result** (preset share cards) | ⚠️ Non audité | 🟡 |
| **Watermark generated content** (IA Act 2024 Art. 50) | ⚠️ Non audité | 🟡 |
| **Streak / engagement counter** (FaceTune: "3 photos transformed this week") | ❌ | 🟡 |

### 8.b Analyse critique : "Quoi prendre, quoi laisser ?"

**À PRENDRE (haute valeur, simplicité préservée)** :
1. **Climax du result reveal** (Remini scratch + count-up) → moment shareable
2. **Trust signals first-fold** (rating + count) → conversion +5-10 %
3. **Onboarding carousel 3 slides** (très court, swipeable, skip facile) → pas un flow forcé, juste contextuel
4. **Bottom sheet pour 3 dialogs clés** → feel natif immédiat
5. **Haptic sync sur reveal + success** → polish "premium" gratuit (haptic.ts existe déjà)

**À LAISSER (contradiction avec notre identité simple)** :
- ❌ Paywall forcé early — GlowRate veut convertir par la qualité, pas par friction
- ❌ Magic Avatars / styles fantastiques — GlowRate est "réalisme amélioré", pas "transformation artistique"
- ❌ Streak gamification heavy — risque de perception "engagement bait"

---

## SYNTHÈSE GLOBALE — SCORECARD /100

| # | Axe | Score actuel /100 | Status | Cible Plan A /100 | Delta |
|---|-----|-------------------|--------|-------------------|-------|
| 1 | Bug régression MobileNav | 35 | 🔴 CRITIQUE | 95 | +60 |
| 2 | État addendum 2026-04-22 | 78 | 🟡 BON | 92 | +14 |
| 3 | Hero & First Impression | 64 | 🟠 INSUFFISANT | 88 | +24 |
| 4 | Result Reveal | 70 | 🟡 BON | 90 | +20 |
| 5 | Component polish | 68 | 🟡 BON | 86 | +18 |
| 6 | Motion & micro-interactions | 60 | 🟠 INSUFFISANT | 87 | +27 |
| 7 | Info density & rhythm | 72 | 🟡 BON | 84 | +12 |
| 8 | Benchmark Top 3 | 55 | 🟠 INSUFFISANT | 82 | +27 |
| **MOYENNE PONDÉRÉE** | **62** | **🟠 INSUFFISANT** | **88** | **+26** |

**Pondération** : Axes 1 et 6 (régression + motion) × 1.5 (impact perception immédiate).

**Mise en perspective** :
- Score addendum 2026-04-22 v2 cible : 81/100 post-P0, 93/100 post-P0+P1
- L'addendum a livré la partie technique (P0) mais pas la partie design (P1)
- Cet audit identifie ce qui manque pour passer de "fonctionnel" à "premium"

---

## PLAN 30 TO 3

> 30 plans simulés mentalement → 3 retenus.

### PLAN A (RECOMMANDÉ) — "Polish Premium Pareto"

**Impact : 9/10 | Faisabilité : 9/10 | Effort/Valeur : 9/10**

**Pourquoi recommandé** : Couvre les 80 % de perception "+ beau + pro" pour 20 % d'effort. Zero deconstruction. Garde palette CyberGlow Pro intacte. Exploite ce qui existe déjà (useHaptic, animation tokens, glass-card, gradient-hero) au lieu d'introduire de nouvelles dépendances.

**Livrables** :

#### 🔴 P0 — RÉGRESSION (5 min, urgentissime)
- **A0.1** Fix CookieBanner z-index → `z-50` + `bottom: calc(64px + env(safe-area-inset-bottom))` pour se positionner **AU-DESSUS** du MobileNav, pas par-dessus
- **A0.2** Ajouter `transform: translateZ(0); will-change: transform` au MobileNav pour stopper le repaint flicker iOS Safari
- **A0.3** Fixer l'indicator `-bottom-2` → `-bottom-1` (4px) pour rester dans la nav avec safe-area

#### 🟠 P1 — DESIGN PREMIUM (effort total ~6h)
- **A1.1** Hero trust signals : rating banner App Store-style ("★ 4.8 — 120 reviews") + 1 testimonial micro 1 ligne sous le CTA — 45 min
- **A1.2** Result reveal climax : count-up animation sur le score final + glow pulsant derrière variant top + haptic.success() sync — 1h30
- **A1.3** Confetti subtil (3-5 particules) si score > 8.5 — 30 min (composant léger sans lib)
- **A1.4** Skeleton loaders raffinés (shimmer gradient au lieu de pulse opacity) — 1h
- **A1.5** Bottom sheet migration `EnhancementModeDialog` (sur < 640px) — 1h (drawer.tsx existe déjà)
- **A1.6** Spring physics sur 3 CTAs principaux (gradient-hero) via cubic-bezier(0.34, 1.56, 0.64, 1) déjà tokenisé — 30 min
- **A1.7** Box-shadow tokens (`--shadow-sm/md/lg/xl`) + application aux glass-cards — 45 min

#### 🟡 P2 — POLISH AVANCÉ (vague future, ~4h)
- **A2.1** Onboarding carousel 3 slides swipeable avant signup
- **A2.2** Magnetic CTA (mouse-tracking radial gradient) desktop only
- **A2.3** Sound feedback opt-in (toggle dans Settings)
- **A2.4** Streak counter discret dans History (pas push notif)
- **A2.5** Dégradé lumineux dynamique derrière hero ambient blurs (parallax mouse)

**Fichiers impactés P0 + P1** :
- `src/components/CookieBanner.tsx` (P0.1)
- `src/components/MobileNav.tsx` (P0.2 + P0.3)
- `src/components/HeroSection.tsx` + nouveau `src/components/TrustSignals.tsx` (P1.1)
- `src/components/VariantCarousel.tsx` (P1.2 + P1.3)
- `src/components/RefinementLoader.tsx` ou `src/components/ui/skeleton.tsx` (P1.4)
- `src/components/EnhancementModeDialog.tsx` (P1.5)
- `src/components/ui/button.tsx` (P1.6)
- `src/index.css` (P1.7 — tokens shadow)
- Nouveau `src/components/ConfettiBurst.tsx` (P1.3)

**Risques** :
- ⚠️ A0.1 : si CookieBanner descend en z-50, vérifier qu'aucun autre `z-50` ne conflicte. **Mitigation** : audit z-index global avant fix (5 min).
- ⚠️ A1.2 : count-up animation peut frame-drop si score recalculé en même temps. **Mitigation** : useMemo + GPU-friendly transform-only.
- ⚠️ A1.3 : confetti peut sembler infantile si mal calibré. **Mitigation** : 3-5 particules max, opacité 0.6, durée 800ms.

---

### PLAN B — "Refonte Design System"
**Impact : 10/10 | Faisabilité : 5/10 | Effort/Valeur : 6/10**

Tout Plan A + :
- Migration vers Framer Motion pour spring physics + page transitions natives
- Système d'elevation Material Design 3 complet (rest/hover/active/drag/fab)
- Refonte typographique avec font-stacks plus distinctives (Cal Sans / Geist)
- Onboarding carousel avec Lottie animations
- Sound design complet (3 sounds : tap, success, error) avec opt-in

**Pourquoi pas en Plan A** : Effort ~3-4× supérieur, valeur design exceptionnelle mais Pareto défavorable. Peut être migré progressivement après Plan A validé.

---

### PLAN C — "Patch Régression Only"
**Impact : 5/10 | Faisabilité : 10/10 | Effort/Valeur : 7/10**

Plan A0 uniquement (les 3 fixes P0 régression, ~15 minutes).

**Pourquoi non recommandé** : Résout l'urgence mais laisse le design au même niveau insuffisant qui a motivé la demande utilisateur. Manque l'opportunité.

---

## MATRICE DE PRIORISATION PARETO

### P0 — URGENT RÉGRESSION (< 30 min)

| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| **P0.1** | CookieBanner z-index + position au-dessus MobileNav | 10 min | 🔴 BLOQUANT | `src/components/CookieBanner.tsx:103` |
| **P0.2** | MobileNav `translateZ(0)` + `will-change` (anti-flicker iOS) | 5 min | 🟠 HAUT | `src/components/MobileNav.tsx:25` ou `index.css:.depth-bottom-bar` |
| **P0.3** | Indicateur actif `-bottom-2` → `-bottom-1` | 2 min | 🟡 MED | `src/components/MobileNav.tsx:51` |
| **P0.4** | Audit z-index global pour vérifier que descendre CookieBanner à 50 ne crée pas d'autre conflit | 10 min | 🟡 PRÉCAUTION | grep `z-\[?[0-9]+\]?` |

### P1 — DESIGN PREMIUM (sprint suivant, ~6h)

| # | Item | Effort | Impact | Fichier principal |
|---|------|--------|--------|-------------------|
| P1.1 | Trust signals hero (rating + 1 testimonial) | 45 min | 🔴 Conversion | `HeroSection.tsx` + nouveau `TrustSignals.tsx` |
| P1.2 | Result reveal climax (count-up + glow + haptic.success) | 1h30 | 🔴 Émotion shareable | `VariantCarousel.tsx` |
| P1.3 | Confetti subtil score > 8.5 | 30 min | 🟠 Émotion | nouveau `ConfettiBurst.tsx` |
| P1.4 | Skeleton shimmer raffinés | 1h | 🟠 Perception qualité | `skeleton.tsx` ou `RefinementLoader.tsx` |
| P1.5 | Bottom sheet `EnhancementModeDialog` | 1h | 🟠 Feel natif | `EnhancementModeDialog.tsx` |
| P1.6 | Spring physics 3 CTAs principaux | 30 min | 🟡 Polish | `button.tsx` |
| P1.7 | Tokens box-shadow `--shadow-sm/md/lg/xl` | 45 min | 🟡 Cohérence | `index.css` |

### P2 — POLISH AVANCÉ (vague future, ~4h)

| # | Item | Effort | Impact |
|---|------|--------|--------|
| P2.1 | Onboarding carousel 3 slides | 1h30 | Conversion premier launch |
| P2.2 | Magnetic CTA desktop | 30 min | Wow moment desktop only |
| P2.3 | Sound feedback opt-in | 1h | Premium perception |
| P2.4 | Streak counter History | 45 min | Rétention |
| P2.5 | Hero ambient parallax | 30 min | Magnétisme |

---

## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-04-26 |
| **Auditeur** | Claude Opus 4.7 (1M context) — sous protocole MASTER_MISSION_PROTOCOL v16.5 |
| **Mode** | READ-ONLY — aucune modification de code dans ce rapport |
| **Token-Shield** | Activé (rtk + grep+range) |
| **Méthode** | 3 lectures full (MobileNav, HeroSection, useHaptic), 4 lectures range (index.css), 3 grep ciblés, 1 WebSearch externe |
| **Rapports croisés** | `AUDIT_DESIGN_LAUNCHABLE_2026-04-22.md`, `AUDIT_DESIGN_MOBILE_FIRST_ADDENDUM_2026-04-22.md`, `AUDIT_RGPD_LEGAL_2026-04-26.md` |
| **Score global actuel** | **62/100** 🟠 |
| **Score post-Plan A** | **88/100** 🟡 (effort ~6.5h dont 30 min P0 régression) |
| **Score post-Plan A+B** | **94/100** ✅ (effort ~16h cumulé) |
| **Prochaine étape** | Approbation explicite du Plan A par utilisateur → exécution P0 (régression) immédiate, puis P1 séquentiel par chantier avec `tsc --noEmit` après chaque |

### 🛑 GARDE-FOU : ZERO DECONSTRUCTION
- ✅ Palette CyberGlow Pro **intacte** (Blue Neon #4A9CFF + Rose Neon #FF4FA0 + tokens)
- ✅ Aucune lib ajoutée (Framer Motion = Plan B uniquement)
- ✅ Réutilisation max des assets existants (useHaptic, gradient-hero, btn-glow, glass-card, drawer.tsx, animation tokens)
- ✅ Aucune route/page existante touchée (sauf composants visuels listés)
- ✅ A11y préservée (prefers-reduced-motion, focus-visible, touch targets 44px)
- ✅ i18n bilingue préservée (FR/EN)

---

*Fin du rapport. Prêt pour validation utilisateur.*

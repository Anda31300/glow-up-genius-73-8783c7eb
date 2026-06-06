# PRE-COMPLIANCE — Sprint 1B: Desktop / SEO MVP Layout
**Date:** 2026-06-06
**Scope:** TopNav, SidebarNav, MobileNav hide desktop, Homepage sections, Plans 3-col, lg: breakpoints, noindex
**Status:** PRE-COMPLIANCE ONLY — No code. No commit. No deploy.

---

## TABLE DES MATIÈRES

1. [Contexte & Preuve Obligatoire](#1-contexte--preuve-obligatoire)
2. [Fichiers exacts à modifier](#2-fichiers-exacts-à-modifier)
3. [Composants existants à réutiliser](#3-composants-existants-à-réutiliser)
4. [Composants nouveaux à créer](#4-composants-nouveaux-à-créer)
5. [Risques de régression mobile](#5-risques-de-régression-mobile)
6. [Stratégie responsive mobile / tablet / desktop](#6-stratégie-responsive-mobile--tablet--desktop)
7. [Ce qui reste identique en mobile](#7-ce-qui-reste-identique-en-mobile)
8. [Ce qui change uniquement desktop](#8-ce-qui-change-uniquement-desktop)
9. [Validation prévue](#9-validation-prévue)
10. [Do-not-touch list](#10-do-not-touch-list)
11. [Estimation réaliste](#11-estimation-réaliste)
12. [Questions Bloquantes](#12-questions-bloquantes)

---

## 1. Contexte & Preuve Obligatoire

### RÈGLE PREUVE OBLIGATOIRE — Findings vérifiés

| Claim | Preuve | Ligne |
|-------|--------|-------|
| `max-w-[480px]` sur le container global | `src/App.tsx:116` — `className="mx-auto max-w-[480px] relative z-10 mobile-viewport-container"` | App.tsx:116 |
| MobileNav: aucun breakpoint responsive | `src/components/MobileNav.tsx:56` — `fixed bottom-0 z-50 max-w-[480px]` — 0 occurrence de `lg:` | MobileNav.tsx |
| MobileNav présent dans 18 fichiers | 16 pages + LegalLayout + Admin — liste exhaustive ci-dessous | Multiple |
| TopNav / SidebarNav inexistants | Grep sur `src/components/` + `src/layouts/` — 0 résultat | N/A — à créer |
| 0 classe `lg:` ou `xl:` dans les pages | Grep `src/pages/` — 0 fichier contient `lg:` ou `xl:` | N/A |
| `useLocation` déjà importé dans App.tsx | `src/App.tsx:6` et ligne 82 | App.tsx:6,82 |
| DynamicHelmet gère les meta par route | `src/App.tsx:81-99` — `useLocation().pathname` → `ROUTE_TITLES[pathname]` | App.tsx:81-99 |
| Homepage = `Index.tsx` → `HeroSection` uniquement | `src/pages/Index.tsx` — pas de HowItWorks, pas de FAQ | Index.tsx |
| CookieBanner connaît MobileNav (bottom positioning) | `src/components/CookieBanner.tsx:110-161` — `ROUTES_WITHOUT_MOBILENAV` + `hasMobileNav` | CookieBanner.tsx:118 |
| Plans.tsx: 0 grille desktop | `src/pages/Plans.tsx` — `max-w-md` par carte, pas de `lg:grid-cols-3` | Plans.tsx |
| HeroSection: `min-h-[calc(100dvh-72px)]` | `src/components/HeroSection.tsx:19` — hauteur plein écran mobile-first | HeroSection.tsx:19 |

### 18 usages MobileNav (exhaustif)
```
src/components/legal/LegalLayout.tsx:80
src/pages/Admin.tsx:306
src/pages/AppearancePage.tsx:21
src/pages/BeforeAfter.tsx:348
src/pages/BillingPage.tsx:96 + 296
src/pages/CharactersPage.tsx:134 + 209
src/pages/History.tsx:866
src/pages/Index.tsx:26
src/pages/LanguagePage.tsx:69
src/pages/Plans.tsx:404
src/pages/PrivacyPage.tsx:194
src/pages/Profile.tsx:519
src/pages/PromoPage.tsx:21
src/pages/SupportPage.tsx:139
src/pages/Upload.tsx:1165-1166
```

---

## 2. Fichiers exacts à modifier

### Groupe A — Layout shell (critique)

#### `src/App.tsx` — 2 changements distincts

**A1. Container `max-w-[480px]` (ligne 116)**
```
AVANT : className="mx-auto max-w-[480px] relative z-10 mobile-viewport-container"
APRÈS : className="mx-auto max-w-[480px] lg:max-w-none relative z-10 mobile-viewport-container"
```
Ajouter `lg:max-w-none` uniquement. Mobile: comportement inchangé. Desktop: déplafonne la largeur.

**A2. DynamicHelmet — noindex routes privées (lignes 81-99)**
Ajouter un tableau `PRIVATE_ROUTES` et injecter `<meta name="robots" content="noindex,nofollow" />` quand `pathname` matche. Utilise `useLocation()` déjà présent.
```
Routes noindex : /upload, /history, /profile, /billing, /enhance/*, 
                 /characters, /promos, /support, /privacy, /admin, /admin/*,
                 /auth, /settings, /appearance, /language
Routes indexées : /, /plans, /before-after, /legal/*
```

**A3. Layout wrapper desktop (nouveau bloc additionnel autour de `<main>`)**
Ajouter un `<div className="lg:flex lg:min-h-screen">` englobant pour permettre le SidebarNav latéral sur desktop. Mobile: `lg:flex` est inactif sous 1024px — comportement préservé.

#### `src/components/MobileNav.tsx` — 1 changement (ligne 56)
```
AVANT : <nav className="fixed bottom-0 ... max-w-[480px] ..."
APRÈS : <nav className="fixed bottom-0 ... max-w-[480px] ... lg:hidden"
```
**Impact**: propagation automatique aux 18 sites d'usage. MobileNav disparaît sur desktop (≥1024px) sans toucher aucune page.

---

### Groupe B — Pages

#### `src/pages/Index.tsx`
- Ajouter `<HowItWorksSection />` sous `<HeroSection />`
- Ajouter `<TrustFaqSection />` sous `<HowItWorksSection />`
- Envelopper la page dans un conteneur desktop `lg:max-w-5xl lg:mx-auto` pour les nouvelles sections
- HeroSection.tsx : **NON TOUCHÉ**

#### `src/pages/Plans.tsx`
- Modifier le wrapper des cartes plan : ajouter `lg:grid lg:grid-cols-3 lg:gap-6`
- Retirer `max-w-md` sur le wrapper externe uniquement en desktop : `max-w-md lg:max-w-none`
- Cartes individuelles : `lg:max-w-none` pour qu'elles s'étendent dans leur colonne de grille

#### `src/pages/Upload.tsx`
- Zone de drop + panneau de configuration : `lg:flex lg:flex-row lg:gap-8 lg:items-start`
- Section résultats / flow : `lg:max-w-5xl lg:mx-auto`

#### `src/pages/History.tsx`
- Grille de variants : `md:grid-cols-3 lg:grid-cols-4`
- Header de page : `lg:max-w-6xl lg:mx-auto`

#### `src/pages/Enhance.tsx` _(Result page)_
- Split vertical → horizontal desktop : `lg:flex lg:flex-row lg:gap-8 lg:max-w-6xl lg:mx-auto`

---

### Groupe C — Composant existant à adapter

#### `src/components/CookieBanner.tsx`
- `hasMobileNav` positioning logic (ligne 161) : ajouter une guard `window.innerWidth < 1024` ou CSS media query pour éviter que le banner se positionne au-dessus d'un MobileNav invisible sur desktop
- **⚠️ Risque isolé** : visible uniquement si l'utilisateur ouvre le banner la première fois sur desktop
- **Stratégie** : ajouter `lg:bottom-4 lg:!transform-none` en CSS override sur le wrapper du banner

---

## 3. Composants existants à réutiliser

| Composant | Fichier | Usage dans Sprint 1B |
|-----------|---------|---------------------|
| `HeroSection` | `src/components/HeroSection.tsx` | Réutilisé tel quel — NON TOUCHÉ |
| `HeroComparison` | `src/components/HeroComparison.tsx` | Réutilisé tel quel |
| `TrustBadge` | `src/components/TrustBadge.tsx` | Réutilisé dans TrustFaqSection |
| `LegalFooter` | `src/components/LegalFooter.tsx` | Réutilisé dans TrustFaqSection |
| `Button` | `src/components/ui/button.tsx` | TopNav CTA + SidebarNav items |
| `DynamicHelmet` (inline App.tsx) | `src/App.tsx:81-99` | Étendu pour noindex |
| `useLocation` | `react-router-dom` (déjà importé) | Route detection pour noindex + nav state |
| `useAuth` | `src/hooks/useAuth.ts` | SidebarNav : afficher liens auth-only |
| `ProtectedRoute` | `src/components/ProtectedRoute.tsx` | Non modifié — logique auth préservée |

---

## 4. Composants nouveaux à créer

### `src/components/TopNav.tsx`
- **Visibilité**: `hidden lg:flex` — desktop uniquement
- **Routes publiques**: `/`, `/plans`, `/before-after`
- **Contenu**: Logo (lien `/`) + nav links (Plans, Before & After) + Sign In CTA
- **Layout**: `sticky top-0 z-40 w-full h-16 border-b backdrop-blur`
- **Mobile**: `hidden` — invisible, 0 impact

### `src/components/SidebarNav.tsx`
- **Visibilité**: `hidden lg:flex flex-col` — desktop authentifié uniquement
- **Routes authentifiées**: Upload, History, Profile, Billing
- **Contenu**: Logo + icônes avec labels + active state
- **Layout**: `fixed left-0 top-0 h-full w-16 border-r flex-col items-center py-4 z-40`
- **Mobile**: `hidden` — invisible, 0 impact
- **Auth gating**: `const { user } = useAuth()` → si `!user`, retourne `null`

### `src/components/HowItWorksSection.tsx`
- **Visibilité**: mobile + desktop (responsive)
- **Contenu**: 3 étapes — Upload → AI Analysis → Enhanced Result
- **Layout desktop**: `lg:flex lg:flex-row lg:gap-8` (horizontal)
- **Layout mobile**: stack vertical (par défaut)

### `src/components/TrustFaqSection.tsx`
- **Visibilité**: mobile + desktop (responsive)
- **Contenu**: 3-4 FAQ accordéon + badges trust (RGPD, no storage, secure AI)
- **Layout desktop**: `lg:grid lg:grid-cols-2` (FAQ + trust badges côte à côte)
- **Réutilise**: `TrustBadge`, `LegalFooter`

---

## 5. Risques de régression mobile

### 🔴 CRITIQUE — `App.tsx:116` container

**Risque**: `lg:max-w-none` retire le plafond 480px sur desktop. Sur mobile, `lg:` est inactif → comportement inchangé.
**Mitigation**: La classe `max-w-[480px]` reste présente pour mobile/tablet. Le `lg:max-w-none` ne s'active qu'à 1024px+.
**Test obligatoire**: Vérifier chaque page à 375px, 390px, 414px après changement.

### 🔴 CRITIQUE — MobileNav `lg:hidden`

**Risque**: Si un breakpoint Tailwind est mal configuré ou si une page override le display du nav, MobileNav pourrait disparaître sur tablette (768px–1023px).
**Mitigation**: `lg:hidden` = `display:none` à ≥1024px seulement. Tablette (md = 768px) préservée.
**Test obligatoire**: Vérifier MobileNav visible sur 768px (iPad portrait).

### 🟡 MOYEN — CookieBanner bottom positioning

**Risque**: `hasMobileNav` (CookieBanner.tsx:118) calcule la position en bas via JS. Sur desktop, MobileNav est `lg:hidden` mais existe encore dans le DOM. Le banner pourrait se positionner 64px au-dessus du bas (là où MobileNav serait).
**Mitigation**: Override CSS `lg:bottom-4` sur le wrapper CookieBanner. Seul le cas "première visite sur desktop" est affecté.
**Urgence Sprint 1B**: Medium — visuellement incorrect sur desktop mais non bloquant.

### 🟡 MOYEN — HeroSection `min-h-[calc(100dvh-72px)]`

**Risque**: Sur desktop avec TopNav (64px), la hauteur héro reste calibrée pour mobile header (72px). Le calcul devient légèrement incorrect sur desktop.
**Mitigation**: HeroSection non touchée en Sprint 1B. Le décalage est ~8px — imperceptible. Correction Sprint 2.

### 🟢 FAIBLE — Plans.tsx `max-w-md` removal

**Risque**: Retirer `max-w-md` sur le wrapper en desktop pourrait étirer les cartes au-delà du design attendu.
**Mitigation**: La grille `lg:grid-cols-3` contrôle la largeur par colonne. Test immédiat sur 1440px.

### 🟢 FAIBLE — SidebarNav `useAuth()` appel

**Risque**: SidebarNav utilise `useAuth` — si le composant est rendu avant l'hydratation auth, il pourrait flasher.
**Mitigation**: `if (!user) return null` en tête du composant. SidebarNav invisible jusqu'à auth resolved.

---

## 6. Stratégie responsive mobile / tablet / desktop

### Breakpoints actifs

| Breakpoint | Largeur | Comportement |
|------------|---------|-------------|
| Base | 0–639px | Mobile — layout actuel 100% préservé |
| `sm:` | 640–767px | Ajustements mineurs (déjà en place) |
| `md:` | 768–1023px | Tablet — layout mobile + quelques adapts existantes |
| `lg:` | 1024–1279px | **Desktop** — nouveaux composants nav + grilles |
| `xl:` | 1280px+ | Desktop large — extensions optionnelles Sprint 2+ |

### Règles d'inclusion par breakpoint

| Élément | Mobile (0–1023px) | Desktop (≥1024px) |
|---------|-------------------|-------------------|
| MobileNav (bottom bar) | ✅ Visible | ❌ `lg:hidden` |
| TopNav (public pages) | ❌ `hidden` | ✅ `lg:flex` |
| SidebarNav (auth pages) | ❌ `hidden` | ✅ `lg:flex` |
| App.tsx max-w-[480px] | ✅ Actif | ❌ `lg:max-w-none` |
| Plans 3-col grid | ❌ Stack vertical | ✅ `lg:grid-cols-3` |
| HowItWorks horizontal | ❌ Stack vertical | ✅ `lg:flex-row` |
| HeroSection (unchanged) | ✅ Inchangé | ✅ Inchangé (full-width) |

### Architecture de layout App.tsx (post Sprint 1B)

```
<HelmetProvider>
  <BrowserRouter>
    <DynamicHelmet />        ← noindex injecté ici selon route
    <SkipToContent />
    <div className="lg:flex lg:min-h-screen">   ← NOUVEAU wrapper desktop
      <TopNav />             ← hidden lg:flex (public routes seulement)
      <SidebarNav />         ← hidden lg:flex (auth routes + user connected)
      <main
        className="mx-auto max-w-[480px] lg:max-w-none lg:flex-1 ...">
        <Routes>...</Routes>
      </main>
    </div>
    <CookieBanner />
  </BrowserRouter>
</HelmetProvider>
```

**Note architecture**: TopNav et SidebarNav sont toujours dans le DOM mais `hidden` sur mobile — 0 impact sur le rendu mobile. Le CSS `hidden lg:flex` est la technique standard Tailwind pour ce pattern.

---

## 7. Ce qui reste identique en mobile view

Les éléments suivants sont garantis **identiques** en mobile (0–1023px) après Sprint 1B :

- Layout global `max-w-[480px]` centré — **inchangé**
- MobileNav bottom bar — **inchangé** (sauf ajout de `lg:hidden` sans effet mobile)
- HeroSection — **non touchée**, fonctionnement identique
- HeroComparison before/after slider — **non touché**
- Plans.tsx layout mobile (stack vertical) — **inchangé** (`lg:grid-cols-3` inactif)
- Upload.tsx interactions et flow — **inchangés**
- History.tsx grid mobile `md:grid-cols-3` — **inchangé**
- Authentification flow `/auth` — **non touchée**
- CookieBanner mobile behaviour — **inchangé** (seul desktop override ajouté)
- Tous les composants UI shadcn/ui — **non touchés**
- Tous les hooks, contexts, supabase calls — **non touchés**
- Scoring, AI, génération d'image — **non touchés**

---

## 8. Ce qui change uniquement desktop (≥1024px)

| Élément | Avant | Après |
|---------|-------|-------|
| Navigation | MobileNav (visible partout) | TopNav public OU SidebarNav auth + MobileNav caché |
| Container width | Max 480px sur tous écrans | Pleine largeur, chaque page contrôle son max-w interne |
| Homepage | HeroSection seule | HeroSection + HowItWorks + TrustFAQ sections |
| Plans layout | Stack vertical (une carte par ligne) | Grille 3 colonnes |
| Upload layout | Stack vertical | Split 2 colonnes (drop zone + settings) |
| History layout | `md:grid-cols-3` | `lg:grid-cols-4` |
| Enhance/Result | Stack vertical | Side-by-side (image + panel) |
| SEO routes privées | Indexées par défaut | `noindex,nofollow` injecté via DynamicHelmet |

---

## 9. Validation prévue

### Validation technique
```bash
node_modules/.bin/tsc --noEmit    # Zéro erreur obligatoire
npx vite build                    # Build clean obligatoire
```

### Validation visuelle (navigateur)
| Check | Viewport | Attendu |
|-------|----------|---------|
| MobileNav visible | 375px | ✅ Présent en bas |
| MobileNav visible | 768px (iPad) | ✅ Présent en bas |
| MobileNav caché | 1440px | ❌ Absent |
| TopNav visible / | 1440px non auth | ✅ Présent en haut |
| SidebarNav visible /upload | 1440px auth | ✅ Présent à gauche |
| Plans 3 colonnes | 1440px | ✅ 3 cartes côte à côte |
| Plans stack | 375px | ✅ Cartes empilées |
| Homepage sections | 1440px | ✅ HowItWorks + FAQ visibles |
| noindex /upload | DevTools > Elements > head | ✅ `<meta name="robots" content="noindex">` |
| noindex absent / | DevTools > Elements > head | ✅ Absent sur homepage |

### Validation accessibilité
- Skip link (déjà présent App.tsx:109) reste fonctionnel
- TopNav et SidebarNav incluent `aria-label="Main navigation"` et `aria-current="page"` sur le lien actif

---

## 10. Do-not-touch list

**ABSOLU — aucune exception :**
- `supabase/functions/_shared/*` — tous les fichiers partagés
- `supabase/functions/enhance-image/*`
- `supabase/functions/analyze-image/*`
- `src/components/signatureBlend.ts`
- `src/components/faithfulEngine.ts`
- `src/components/creativeEngine.ts`
- `_shared/goldenMasterPrompt.ts`
- Tout fichier de scoring ou de génération IA
- Système de crédits / Stripe / RevenueCat
- Capacitor / mobile native code
- Telegram handler / Generation Test
- `supabase/migrations/` — aucune migration

**HORS-SCOPE Sprint 1B :**
- Payment / LemonSqueezy / Plans.tsx billing logic
- `HeroSection.tsx` — non touchée
- `src/hooks/useAuth.ts` — non touchée (consommée seulement)
- `ProtectedRoute.tsx` — non touchée
- `src/lib/sentry.ts` — non touchée
- `CookieBanner.tsx` — 1 seul changement CSS autorisé (lg: override bottom)
- Tout composant non listé dans la section 2 ci-dessus

---

## 11. Estimation réaliste

| Tâche | Complexité | Temps estimé |
|-------|-----------|-------------|
| `App.tsx` — container + layout wrapper + noindex | Moyen | 30 min |
| `MobileNav.tsx` — `lg:hidden` | Trivial | 5 min |
| `TopNav.tsx` — nouveau composant | Moyen | 45 min |
| `SidebarNav.tsx` — nouveau composant | Moyen | 45 min |
| `HowItWorksSection.tsx` — nouveau | Moyen | 30 min |
| `TrustFaqSection.tsx` — nouveau | Moyen | 30 min |
| `Index.tsx` — intégration sections | Simple | 15 min |
| `Plans.tsx` — lg:grid-cols-3 | Simple | 20 min |
| `Upload.tsx` — lg: breakpoints | Simple | 20 min |
| `History.tsx` — lg:grid-cols-4 | Simple | 15 min |
| `Enhance.tsx` — lg: split layout | Simple | 20 min |
| `CookieBanner.tsx` — lg: override | Trivial | 10 min |
| Validation + tsc + build + visual check | — | 30 min |
| **TOTAL** | | **~5h (1 session)** |

**Risque buffer**: +1h pour régressions inattendues sur CookieBanner ou App.tsx container.

---

## 12. Questions Bloquantes

### Q1 — Stratégie `lg:hidden` sur MobileNav (propagation globale)

**Contexte**: Ajouter `lg:hidden` directement dans `MobileNav.tsx:56` est le changement le plus économique — 1 ligne, propagation automatique aux 18 usages. L'alternative est de modifier 18 fichiers séparément.

**Risque**: CookieBanner.tsx positionne son banner en JS au-dessus de MobileNav. Sur desktop avec `lg:hidden`, ce calcul JS reste actif mais MobileNav est invisible → le banner peut flotter 64px trop haut.

**Recommandation**: Modifier `MobileNav.tsx` (1 ligne) + ajouter un override CSS `lg:!bottom-4 lg:!transform-none` sur le wrapper du CookieBanner. 2 fichiers, 2 lignes.

**Question**: Valides-tu ce changement centralisé dans `MobileNav.tsx` + le fix CookieBanner CSS ?

---

### Q2 — `App.tsx:116` `max-w-[480px]` → `lg:max-w-none`

**Contexte**: Retirer le plafond 480px sur desktop déplace la responsabilité du contrôle de largeur vers chaque page individuellement. Sur desktop, chaque page doit ajouter ses propres `lg:max-w-*` et `lg:mx-auto`. Sur mobile, comportement inchangé.

**Alternative non recommandée**: Garder `max-w-[480px]` et faire des overrides `!important` dans chaque page — fragile et non maintenable.

**Question**: Acceptes-tu que `lg:max-w-none` soit la seule modification sur App.tsx:116 (additive pure), et que chaque page gère sa propre largeur desktop ?

---

### Q3 — HomePage nouvelles sections

**Contexte**: HeroSection.tsx est calibrée `min-h-[calc(100dvh-72px)]` pour mobile. Sur desktop avec TopNav (64px), le calcul est légèrement off. 2 choix :

**Option A** (recommandée Sprint 1B): Ne pas toucher HeroSection. Ajouter HowItWorksSection + TrustFaqSection sous elle dans Index.tsx. Sur desktop, la page défile après la hero — comportement acceptable.

**Option B** (Sprint 2): Modifier HeroSection pour un layout desktop 2 colonnes (texte gauche + comparaison droite) — plus ambitieux, hors-scope Sprint 1B.

**Question**: Confirmes-tu Option A pour Sprint 1B — HeroSection inchangée, nouvelles sections en dessous ?

---

## ÉTAT PRE-COMPLIANCE

```
[ ] Q1 — MobileNav lg:hidden centralisé + CookieBanner fix → RÉPONSE REQUISE
[ ] Q2 — App.tsx max-w-[480px] lg:max-w-none → RÉPONSE REQUISE
[ ] Q3 — Homepage sections additive (Option A) → RÉPONSE REQUISE

→ Aucun code avant réponses + GO explicite.
```

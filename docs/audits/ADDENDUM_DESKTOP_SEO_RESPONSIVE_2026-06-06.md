# ADDENDUM — Desktop Web Layout, SEO Content Architecture & Responsive Inclusion Rules

**Date :** 2026-06-06  
**Auditeur :** Claude Sonnet 4.6  
**Référence :** `AUDIT_WEB_PWA_PHASE0_2026-06-06.md` · `ADDENDUM_WEB_PWA_PLAN_A_PRIME_2026-06-06.md`  
**Skills activés :** `glow-up-ui-patterns` · `ui-ux-pro-max` · `frontend-design` · `marketing-psychology` · `onboarding-cro` · `copywriting` · `mobile-design`  
**Mode :** READ-ONLY — aucun code, aucun commit, aucun déploiement

---

## Constat Critique — Diagnostic desktop

**Trouvaille confirmée par grep :** `0 occurrences de lg:/xl:/2xl: dans src/pages/`

L'intégralité du frontend est conçu pour un viewport de **375–480px**. La `MobileNav` est plafonnée à `max-w-[480px]` (`MobileNav.tsx:56`). Sur un écran de 1440px, le contenu occupe exactement **1/3 de la largeur** — les 2/3 restants sont du vide non géré. 

L'app n'est pas « web-ready » pour desktop. Elle est web-déployée, mais desktop-broken.

Le Tailwind container est configuré `2xl: 1400px` (`tailwind.config.ts:11-13`) — le breakpoint est en place, mais **aucune page ne l'utilise**.

---

## Table des matières

1. [Desktop Whitespace Strategy](#1-desktop-whitespace-strategy)
2. [Responsive Inclusion Rules](#2-responsive-inclusion-rules)
3. [Public SEO Page Structure](#3-public-seo-page-structure)
4. [Authenticated App Layout — Desktop Adaptation](#4-authenticated-app-layout)
5. [Design System / UI Audit](#5-design-system--ui-audit)
6. [SEO Content vs App Content Separation](#6-seo-content-vs-app-content-separation)
7. [Launch Priority P0/P1/P2/P3](#7-launch-priority)
8. [Sprint 1 Scope Update](#8-sprint-1-scope-update)

---

## 1. Desktop Whitespace Strategy

### Où l'espace vide va apparaître (screens à risque)

| Page | Problème desktop | Gravité |
|---|---|---|
| `/upload` (Upload.tsx) | `max-w-2xl` (672px) centré sur 1440px → ~385px vide de chaque côté | 🔴 |
| Résultat génération (Enhance.tsx) | Carrousel 300px de large centré → images minuscules | 🔴 |
| `/history` (History.tsx) | Grille mobile 2 colonnes → soit vide soit étirée | 🔴 |
| `/plans` (Plans.tsx) | Cartes de pricing empilées verticalement sur écran large | 🟠 |
| `/profile` (Profile.tsx) | Formulaire simple narrow centré | 🟠 |
| `/` (Index.tsx) | Header + contenu dans container narrow → aucun hero large | 🔴 |
| `/before-after` (BeforeAfter.tsx) | Comparaison d'images dans narrow container | 🟠 |
| `/auth` (Auth.tsx) | Formulaire login centré → acceptable | 🟡 |

### Ce qui doit remplir l'espace — par type d'écran

**Pages publiques (SEO/Marketing)** → l'espace extra = surface de conversion
- Hero full-width (image ou before/after plein écran)
- Grilles de features en 3 colonnes
- Before/after viewer large format
- Témoignages en caroussel horizontal
- Pricing cards côte à côte (3 colonnes)
- FAQ en accordéon 2 colonnes

**App authentifiée** → l'espace extra = surface de productivité
- Upload : split-pane — paramètres à gauche, zone upload + preview à droite
- Résultat : image large + score panel à droite (quantique visible en permanence)
- Historique : galerie 4-6 colonnes au lieu de 2
- Profile : sidebar navigation settings + contenu à droite

### Ce qui NE DOIT PAS remplir l'espace

```
❌ Publicités ou promotions dans les écrans de génération (disruption de flux)
❌ Panneaux d'aide qui s'ouvrent automatiquement
❌ Colonnes de contenu marketing dans les vues authentifiées
❌ Animations de fond lourdes sur les pages core (performance)
❌ Second carrousel "vous pourriez aussi aimer" dans le result screen
❌ Chat widget imposant dans les vues de génération
```

**Règle Piliers Bridge** (glow-up-ui-patterns) : l'espace supplémentaire doit respecter les tokens existants — `glass-card`, `ambient-orb` derrière les sections hero uniquement, `card-stagger` pour les grilles.

---

## 2. Responsive Inclusion Rules

### Breakpoints cibles

| Nom | Tailwind | Min-width | Description |
|---|---|---|---|
| Mobile | (default) | 0px | Viewport < 768px |
| Tablet | `md:` | 768px | iPad, petits laptops |
| Desktop | `lg:` | 1024px | Laptops, desktops |
| Wide | `xl:` | 1280px | Grands écrans |
| Max | `2xl:` | 1400px | Container cap (déjà configuré) |

### Matrice par screen — Ce qui apparaît à chaque breakpoint

#### Pages publiques

| Élément | Mobile | Tablet | Desktop |
|---|---|---|---|
| Top navigation bar | Logo + hamburger (ou none) | Logo + liens + CTA | Logo + liens complets + CTA |
| MobileNav bottom | ✅ si connecté | ❌ caché | ❌ caché |
| Hero | Full-width, image stacked | Split: texte+image | Split ou full-bleed avec overlay |
| Before/After viewer | Plein écran scroll | Full-width | Full-width + détails côte à côte |
| Features grid | 1 colonne | 2 colonnes | 3 colonnes |
| Pricing cards | 1 colonne vertical scroll | 2 colonnes | 3 colonnes côte à côte |
| FAQ | Accordéon 1 col | Accordéon 1 col | 2 colonnes ou accordéon large |
| Footer | Simplifié | Complet | Complet |
| Trust signals | Inline dans hero | Inline | Rangée dédiée sous hero |

#### App authentifiée (post-login)

| Screen | Mobile (< 768px) | Tablet (768-1024px) | Desktop (> 1024px) | PWA installée | Futur natif |
|---|---|---|---|---|---|
| Upload / Flow | Flow étapes verticales | Flow étapes + preview | Split-pane : gauche params, droite preview | Comme mobile | Comme mobile |
| Waiting/Analysis | Animation centrée | Idem | Idem + description contextuelle à droite | Comme mobile | Comme mobile |
| Résultat | Carrousel plein écran | Carrousel + scores à droite | Image large + panneau score quantique permanent à droite | Comme mobile | Comme mobile |
| Historique | Grid 2 cols | Grid 3 cols | Grid 4-6 cols + filtres latéraux | Comme mobile | Comme mobile |
| Profile / Settings | Navigation verticale en liste | Idem | Sidebar navigation + contenu principal à droite | Comme mobile | Comme mobile |
| Plans / Billing | Cartes verticales | 2 colonnes | 3 colonnes horizontal | Comme mobile | Comme mobile |
| Characters | Liste verticale | 2 colonnes | 3 colonnes + filtres | Comme mobile | Comme mobile |

#### Navigation — Règle de séparation

```
< 768px  → MobileNav (bottom bar, max-w-[480px]) INCHANGÉE
≥ 768px  → MobileNav CACHÉE (hidden md:block sur wrapper)

Public pages ≥ 768px  → TopNav horizontal (logo + liens + CTA bouton)
Auth pages ≥ 768px    → SidebarNav verticale (icons + labels, collapsable)
```

---

## 3. Public SEO Page Structure

### Philosophie (copywriting + marketing-psychology skills)

L'objectif des pages publiques n'est pas de décrire le produit — c'est de **faire vivre la transformation** avant même le signup. Jobs to Be Done principal : *"Je veux une belle photo de moi pour mes réseaux, mais mes photos actuelles ne sont pas au niveau."*

**Avant signup** : peut-on faire vivre la valeur ? Oui → before/after sur la homepage est l'arme principale.

**Une CTA principale par page.** Pas de « Essayer / S'inscrire / En savoir plus / Voir les prix » sur la même page — choisir un seul appel.

---

### Page 1 — Homepage `/`

**SEO purpose :** Requêtes : "AI photo retouching", "améliorer photo IA", "retouche photo intelligente", "enhance photo AI"  
**Conversion purpose :** Convaincre → CTA "Essayer gratuitement" (upload direct ou signup)  
**CTA principale :** "Transformer ma photo" → `/upload` ou `/auth`

#### Blocs de contenu requis

| Bloc | Description | Desktop | Mobile | Priorité |
|---|---|---|---|---|
| **Hero** | Titre + sous-titre + CTA + before/after animé | Split : texte gauche, B/A droite | Stacked : B/A d'abord, texte dessous | P0 |
| **Trust bar** | "X photos retouchées · Noté 4.8 · Gratuit pour commencer" | Rangée horizontale sous hero | 3 items en ligne | P0 |
| **Before/After interactive** | 2-3 exemples swipables | 3 colonnes côte à côte | Scroll horizontal ou slider | P0 |
| **How It Works** | 3 étapes : Upload → Choisir le style → Résultat en 15s | 3 colonnes icône+titre+texte | Steps verticaux | P0 |
| **Modes / Features** | Faithful vs Creative, 6 modes, derivatives | 2-3 colonnes avec icônes | Liste verticale | P1 |
| **Pricing teaser** | 3 plans en résumé → lien /plans | 3 colonnes | Scroll horizontal ou 1 col | P1 |
| **FAQ snippet** | 3-4 questions fréquentes | 2 colonnes accordéon | Accordéon 1 col | P1 |
| **Social proof** | Témoignages ou stats | 3 cartes témoignages | Scroll horizontal | P1 |
| **Final CTA** | Répétition CTA principal | Full-width block | Full-width block | P0 |

**Structured data :** SoftwareApplication déjà en place (App.tsx:63-79) ✅ + FAQ schema à ajouter sur cette page  
**SEO gap actuel :** La homepage existante (Index.tsx) est probablement l'app shell — **pas une landing page SEO**. À confirmer et à transformer.

---

### Page 2 — Pricing `/plans`

**SEO purpose :** "prix retouche photo IA", "GlowRate tarif", comparaison de plans  
**Conversion purpose :** Convertir les visiteurs en users payants  
**CTA principale :** "Commencer" sur le plan recommandé

#### Blocs de contenu requis

| Bloc | Desktop | Mobile | Priorité |
|---|---|---|---|
| **Pricing cards** | 3-4 colonnes côte à côte, plan recommandé mis en avant | 1 col vertical, plan recommandé fixé | P0 |
| **Feature comparison table** | Tableau complet avec checkmarks | Accordéon par feature | P1 |
| **FAQ pricing** | 4-6 questions sur billing/crédits | Accordéon | P1 |
| **Money-back / trust** | "12 crédits gratuits · Pas de CB requise" | Inline sous CTA | P0 |

**Structured data :** Offer/PriceSpecification JSON-LD à ajouter  

---

### Page 3 — Before/After `/before-after`

**SEO purpose :** "avant après retouche IA", "exemples retouche photo IA", galerie résultats  
**Conversion purpose :** Prouver la qualité → amener vers upload  
**CTA principale :** "Essayer avec ma photo"

#### Blocs de contenu requis

| Bloc | Desktop | Mobile | Priorité |
|---|---|---|---|
| **Galerie B/A interactive** | Grid 3 cols avec hover slider | Scroll vertical, slider touch | P0 |
| **Filtres par mode/style** | Sidebar filtres | Dropdown compact | P1 |
| **CTA sticky** | Bouton fixe en bas à droite | Bouton sticky bottom | P0 |
| **Note légale** | "Exemples générés en interne" | Idem | P0 |

**⚠️ Contrainte légale :** Tous les exemples doivent être des images owned ou sous licence (model release). Voir Addendum §5.

---

### Page 4 — How It Works `/how-it-works` *(à créer)*

**SEO purpose :** "comment fonctionne retouche photo IA", "IA retouche portrait"  
**Conversion purpose :** Lever les objections techniques → rassurer  
**CTA principale :** "Essayer gratuitement"

| Bloc | Desktop | Mobile | Priorité |
|---|---|---|---|
| 3 steps (Upload → Paramètres → Résultat) | 3 colonnes ou timeline horizontal | Steps verticaux | P0 |
| Explication modes (Faithful / Creative) | 2 colonnes comparaison | Onglets | P1 |
| Schéma IA simplifié | Visuel + description | Même en petit | P2 |
| FAQ technique | 4-5 questions | Accordéon | P1 |

**Priorité page :** P1 (pas bloquant pour launch, mais fort impact SEO)

---

### Page 5 — FAQ `/faq` *(à créer)*

**SEO purpose :** Capture de requêtes longue traîne, featured snippets Google  
**Conversion purpose :** Lever les objections avant décision d'achat

| Bloc | Desktop | Mobile | Priorité |
|---|---|---|---|
| FAQ catégorisée (Usage / Pricing / Confidentialité / IA) | 2 colonnes accordéon | Accordéon 1 col | P1 |
| Lien vers support | Inline | Inline | P1 |

**Structured data :** FAQPage JSON-LD — fort potentiel featured snippets

---

### Pages légales (déjà existantes)

| Route | Statut | Priorité |
|---|---|---|
| `/legal/privacy` | ✅ Existe | Mettre à jour avec payment provider + image retention |
| `/legal/terms` | ✅ Existe | OK |
| `/legal/cookies` | ✅ Existe | Vérifier cohérence avec cookie banner |
| `/legal/registre` | ✅ Existe | Registre des traitements RGPD |

---

### Pages SEO landing (P2/P3 — post-launch)

| URL | Requête cible | Priorité |
|---|---|---|
| `/retouche-photo-ia` | Trafic FR long tail | P2 |
| `/ai-photo-enhancement` | Trafic EN | P2 |
| `/portrait-retouch` | Trafic EN spécifique | P3 |

---

## 4. Authenticated App Layout

### Principe directeur

**Mobile baseline = source de vérité UX.** Le flow existant (upload → mode → catégorie → résultat) est validé et fonctionnel. Sur desktop, on NE PAS refaire le flow — on lui donne plus d'espace et on ajoute de la valeur contextuelle.

**Philosophie desktop :** Moins de clics, plus de contexte visible simultanément.

---

### Layout Shell Desktop (≥ 1024px)

```
┌─────────────────────────────────────────────────────────┐
│ TopBar (logo + breadcrumb + crédits + user avatar)      │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│ Sidebar  │         Main Content Area                   │
│ Nav      │         (max-w: 1200px)                      │
│ (64px)   │                                              │
│          │                                              │
│ icons    │                                              │
│ +labels  │                                              │
│          │                                              │
│          │                                              │
└──────────┴──────────────────────────────────────────────┘
```

**Sidebar navigation desktop :**
```
📸 Retoucher          ← /upload (CTA principale)
📋 Historique         ← /history
👤 Profil             ← /profile
💳 Plans              ← /plans
---
⚙️ Paramètres         ← /profile#settings
🆘 Support            ← /support
```

La `MobileNav` reste **inchangée** pour < 768px. Elle est simplement cachée sur `md:` et remplacée par la sidebar.

---

### Screen par screen — Adaptation desktop

#### Upload / Flow de génération

**Mobile baseline :** Étapes séquentielles (mode → catégorie → focus → derivative)  
**Desktop adaptation :**

```
Desktop (≥ 1024px) :
┌──────────────────────┬─────────────────────────────────┐
│ Paramètres (gauche)  │ Zone upload + preview (droite)  │
│ - Mode               │                                 │
│ - Intensité          │   [drop zone / image preview]   │
│ - Catégorie          │                                 │
│ - Focus              │   Crédits disponibles           │
│ - Derivative         │   Bouton "Générer"              │
└──────────────────────┴─────────────────────────────────┘
```

**Ce qui s'ajoute :** Preview immédiate de l'image uploadée à droite  
**Ce qui reste identique :** Toute la logique de sélection, les validations, les contraintes de mode  
**Ce qui se cache :** Rien — tout est visible simultanément, pas de steps cachés

---

#### Résultat / Génération (Enhance.tsx)

**Mobile baseline :** Carrousel de variants + QuantumPanel accessible via onglet  
**Desktop adaptation :**

```
Desktop (≥ 1024px) :
┌──────────────────────────────┬──────────────────────────┐
│                              │ Score Quantique          │
│   Image / Carrousel          │ (QuantumPanel permanent) │
│   (large format)             │                          │
│                              │ Scores par axe           │
│   [← variant 1 → variant 4] │ Delta badges             │
│                              │                          │
│                              │ Bouton Raffiner          │
│                              │ Bouton Télécharger       │
└──────────────────────────────┴──────────────────────────┘
```

**Ce qui s'ajoute :** QuantumPanel visible en permanence (pas derrière un onglet)  
**Ce qui reste identique :** Scoring, deltas, logique de raffinement, variants  
**Ce qui se cache :** Rien

---

#### Historique (History.tsx)

**Mobile baseline :** Grid 2 colonnes  
**Desktop adaptation :** Grid 4-6 colonnes + filtres en sidebar latérale ou barre de filtres en haut

---

#### Profile / Settings (Profile.tsx)

**Mobile baseline :** Sections verticals  
**Desktop adaptation :** Sidebar navigation settings (Compte / Apparence / Langue / Confidentialité / Billing) + contenu à droite

---

#### Plans / Billing (Plans.tsx)

**Mobile baseline :** Cartes verticales  
**Desktop adaptation :** 3 colonnes côte à côte + feature comparison table sous les cartes

---

## 5. Design System / UI Audit

### Tokens existants — Piliers Bridge v1.0 (à préserver)

| Token | Valeur | Usage |
|---|---|---|
| `font-heading` | `var(--font-heading)` | H1, titres de dialog, prix |
| `font-body` | `var(--font-body)` | Corps de texte, labels |
| `coral-dark` | `hsl(220 20% 5%)` | Near-black dark mode |
| `glass-card` | Classe CSS | Panneaux, dialogs, settings |
| `glass-effect` | Classe CSS | Badges, overlays légers |
| `ambient-orb` | Classe CSS | Derrière hero uniquement |
| `btn-interactive` | Classe CSS | Hover scale + press |
| `btn-glow` | Classe CSS | Glow sur elements accent |
| `card-stagger` | Classe CSS | Fade-in listes/grilles |
| `rounded-struct` | CSS var | Border-radius structure |

**Règle absolue (glow-up-ui-patterns) :** Tout nouveau composant desktop DOIT utiliser ces tokens. Pas de hardcode de hex, pas de `font-sans` au lieu de `font-heading`.

### Ce qui manque pour desktop

| Élément manquant | Description | Impact |
|---|---|---|
| **TopBar component** | Header horizontal desktop avec logo + nav + user | P0 desktop |
| **SidebarNav component** | Navigation latérale authenticated (64px collapsed, 200px expanded) | P0 desktop |
| **DesktopTopNav component** | Navigation publique (logo + liens + CTA) | P0 desktop |
| **SplitPane layout** | Container 2 colonnes pour upload + result | P1 |
| **lg: breakpoints dans les pages** | Toutes les pages manquent de `lg:` classes | P0 desktop |
| **max-w pour public pages** | Hero et sections full-width | P0 public pages |

### Système de grille desktop recommandé

```
Container max-width : 1400px (déjà configuré — tailwind.config.ts:12)
Gouttières : gap-6 (24px) sur desktop, gap-4 (16px) sur mobile
Sidebar width : 64px (icons) / 220px (expanded)
Content max-width authenticated : calc(100vw - 64px) → max 1336px
Split-pane ratio : 40/60 (paramètres/preview) ou 50/50 (résultat)
```

### Navigation desktop — Recommandation

**Public pages (non connecté) :**
```tsx
<TopNav>
  <Logo />
  <NavLinks>
    <a href="/plans">Tarifs</a>
    <a href="/before-after">Exemples</a>
    <a href="/how-it-works">Comment ça marche</a>
  </NavLinks>
  <CTAButton href="/auth">Essayer gratuitement</CTAButton>
</TopNav>
```

**Authenticated pages (connecté) :**
```tsx
<SidebarNav>  // hidden sur mobile, visible md:
  <NavItem icon={<Upload />} href="/upload" label="Retoucher" />
  <NavItem icon={<Grid />} href="/history" label="Historique" />
  <NavItem icon={<User />} href="/profile" label="Profil" />
  <NavItem icon={<CreditCard />} href="/plans" label="Plans" />
</SidebarNav>
// MobileNav reste inchangée pour mobile
```

### Spacing et max-widths

```css
/* Authenticated screens */
.app-content { max-width: 1200px; }

/* Public marketing sections */
.section-narrow  { max-width: 780px;  }  /* Text sections */
.section-medium  { max-width: 1024px; }  /* Features grids */
.section-wide    { max-width: 1400px; }  /* Hero, pricing, gallery */
.section-full    { max-width: 100%;   }  /* Full bleed sections */
```

### Typography scale desktop

| Usage | Mobile | Desktop |
|---|---|---|
| H1 hero | 2rem (32px) | 3.5rem (56px) |
| H2 section | 1.5rem (24px) | 2.25rem (36px) |
| H3 card | 1.125rem (18px) | 1.5rem (24px) |
| Body | 1rem (16px) | 1rem (16px) |
| Caption | 0.875rem (14px) | 0.875rem (14px) |

### États requis (à implémenter dans les nouveaux composants)

| État | Description | Exemple |
|---|---|---|
| Empty state | Aucun historique, aucun personnage | Illustration + CTA "Créer" |
| Loading state | Génération en cours | RefinementLoader existant + skeleton |
| Error state | Échec de génération | Message + bouton retry |
| Offline state | PWA hors ligne | Banner discret "Mode hors ligne" |
| Upgrade prompt | Feature premium non disponible | Inline upsell contextuel, non intrusif |

---

## 6. SEO Content vs App Content Separation

### Routes indexables (sitemap + noindex absent)

| Route | Indexable | Raison |
|---|---|---|
| `/` | ✅ OUI | Landing page principale |
| `/plans` | ✅ OUI | Pricing — trafic intent fort |
| `/before-after` | ✅ OUI | Preuve sociale — galerie d'exemples |
| `/how-it-works` | ✅ OUI | SEO long tail |
| `/faq` | ✅ OUI | Featured snippets |
| `/legal/privacy` | ✅ OUI (priority 0.3) | Trust |
| `/legal/terms` | ✅ OUI (priority 0.3) | Trust |
| `/legal/cookies` | ✅ OUI (priority 0.2) | RGPD |

### Routes noindex (authentification requise ou privé)

| Route | noindex | Raison |
|---|---|---|
| `/auth` | ❌ noindex | Formulaire login — aucune valeur SEO |
| `/upload` | ❌ noindex | Session privée, contenu dynamique |
| `/enhance/:id` | ❌ noindex | Résultat privé utilisateur |
| `/history` | ❌ noindex | Données privées |
| `/profile` | ❌ noindex | Compte privé |
| `/billing` | ❌ noindex | Données privées |
| `/promos` | ❌ noindex | Interne |
| `/characters` | ❌ noindex | Données privées |
| `/admin/*` | ❌ noindex | Admin only |

**Implémentation :** `<meta name="robots" content="noindex">` via DynamicHelmet (react-helmet-async) sur les routes privées. Déjà partiellement couvert par `robots.txt` — à compléter au niveau meta tags.

### Protection contenu utilisateur

- Storage Supabase : RLS actif → URLs signées expirantes ✅
- Aucune image utilisateur exposée sur routes publiques ✅
- `/before-after` : exemples internes uniquement (voir contrainte légale Addendum §5)

### Stratégie contenu SEO

```
App flow (privé) :         /upload → /enhance/:id → /history
    ↕ aucune connexion
SEO content (public) :     / → /before-after → /plans → /how-it-works → /faq
```

Les deux univers sont **étanches**. Un visiteur SEO ne voit jamais de contenu utilisateur. Un user connecté utilise le flow app sans distraction marketing.

**Exception calculée :** Les pages `/plans` et `/before-after` sont à la fois public SEO ET utilisées par les users connectés (upgrade, inspiration). Elles doivent fonctionner dans les deux contextes — nav adaptée selon auth state.

---

## 7. Launch Priority

### P0 — Requis avant tout lancement web

| # | Item | Effort | Qui est bloqué si absent |
|---|---|---|---|
| D-P0.1 | TopNav public (logo + liens + CTA) | 3h | Tout visiteur desktop |
| D-P0.2 | SidebarNav authenticated desktop | 4h | Tout user connecté sur desktop |
| D-P0.3 | MobileNav caché sur `md:` | 1h | UX desktop dégradée |
| D-P0.4 | Homepage — hero block + before/after + CTA | 1j | SEO + conversion first visit |
| D-P0.5 | Plans page — layout desktop 3 colonnes | 3h | Conversion pricing |
| D-P0.6 | `lg:` breakpoints sur les pages principales (Upload, Result, History) | 2j | App inutilisable sur desktop |
| D-P0.7 | noindex sur routes privées (meta robots) | 2h | Indexation de pages privées |

### P1 — Mieux avant launch, possible juste après

| # | Item | Effort |
|---|---|---|
| D-P1.1 | Homepage — how it works + trust bar + social proof | 1j |
| D-P1.2 | Split-pane Upload desktop | 1j |
| D-P1.3 | QuantumPanel permanent sur Result desktop | 4h |
| D-P1.4 | Before/After page — viewer large format desktop | 4h |
| D-P1.5 | Profile / Settings sidebar desktop | 4h |
| D-P1.6 | Historique — galerie 4-6 cols desktop | 3h |
| D-P1.7 | How It Works page `/how-it-works` (nouvelle page) | 1j |
| D-P1.8 | FAQ page `/faq` (nouvelle page) | 4h |

### P2 — Post-stabilisation

| # | Item | Effort |
|---|---|---|
| D-P2.1 | Empty states (historique vide, etc.) | 1j |
| D-P2.2 | Homepage — pricing teaser + FAQ snippet + final CTA | 4h |
| D-P2.3 | SEO landing pages `/retouche-photo-ia` + `/ai-photo-enhancement` | 2j |
| D-P2.4 | Filtres latéraux sur historique desktop | 1j |
| D-P2.5 | Feature comparison table dans Plans | 4h |

### P3 — Optimisations futures

| # | Item |
|---|---|
| D-P3.1 | Blog / contenu long-form SEO |
| D-P3.2 | Testimonials dynamiques (depuis DB) |
| D-P3.3 | Animations de hero sophistiquées |
| D-P3.4 | Dark/Light theme toggle dans TopNav |

---

## 8. Sprint 1 Scope Update

### Verdict : Sprint 1 reste purement technique

Les items D-P0.x (desktop layout) sont **importants** mais ne font **pas partie de Sprint 1**. Voici pourquoi :

| Raison | Explication |
|---|---|
| Les items W-P0.1 à W-P0.6 sont des prérequis infra | Manifest, SW, CSP, cookie → doivent être déployés avant toute UI |
| Le desktop layout nécessite un design system decision point | Quel TopNav ? Quelle SidebarNav ? Réutiliser le composant `ui/sidebar.tsx` existant ? |
| Sprint 1 = fondation technique. Sprint 2 = UI + payments | Les deux sprints doivent rester découplés pour limiter la surface de risque |
| TypeScript + tsc doit passer après chaque sprint | Mélanger infra + layout dans un sprint = surface d'erreur élevée |

### Séquence mise à jour

```
Sprint 1 (technique — ~5-6 jours)
  W-P0.1  manifest link
  W-P0.2  SW minimal ré-enregistré
  W-P0.3  og:image
  W-P0.4  sitemap.xml
  W-P0.5  CSP Cloudflare Workers
  W-P0.6  Cookie banner RGPD
  → tsc --noEmit : zéro erreur
  → wrangler dev : validation locale

Sprint 2 (UI desktop fondation + payment — ~10 jours)
  D-P0.1  TopNav public desktop
  D-P0.2  SidebarNav authenticated desktop
  D-P0.3  MobileNav caché md:
  D-P0.4  Homepage hero
  D-P0.5  Plans page desktop layout
  D-P0.6  lg: breakpoints pages principales
  D-P0.7  noindex routes privées
  W-P0.7  Payment adapter + LemonSqueezy
  W-P0.8  Platform detection + Plans.tsx branch
  W-P0.9  Validation E2E sandbox
  → tsc --noEmit : zéro erreur

Sprint 3 (qualité — post-launch)
  D-P1.x  Split-pane, QuantumPanel desktop, How It Works, FAQ
  W-P1.x  SW cache assets, CI/CD Cloudflare
```

### Décision à prendre avant Sprint 2

Une seule question bloquante pour D-P0.1 et D-P0.2 :

> **Le composant `src/components/ui/sidebar.tsx` est-il à réutiliser pour la SidebarNav, ou faut-il créer un composant dédié ?**

Si `sidebar.tsx` est un composant shadcn/ui générique → à réutiliser (Zero Deconstruction).  
Si il est couplé à un pattern spécifique → créer `SidebarNav.tsx` dédié.  
→ Recommandation Claude : inspecter `sidebar.tsx` au début de Sprint 2 avant décision.

---

## Résumé des décisions restantes

| Décision | Statut | Recommandation |
|---|---|---|
| Sprint 1 = purement technique | ✅ Confirmé | OK |
| Desktop navigation : sidebar vs top | ⏳ À valider | Sidebar pour auth + TopNav pour public |
| Sidebar réutiliser `ui/sidebar.tsx` ou créer | ⏳ Sprint 2 | Inspecter au début Sprint 2 |
| Homepage : refaire Index.tsx ou créer `/` page dédiée | ⏳ À valider | Refaire Index.tsx (même route) |
| How It Works + FAQ : P0 ou P1 | ⏳ À valider | P1 (pas bloquant launch) |
| og:image : asset statique ou généré | ⏳ Q2 PRE-COMPLIANCE Sprint 1 | Asset statique recommandé |

---

*Aucune suggestion de ce document n'est validée automatiquement. Attendre validation utilisateur avant toute implémentation.*  
*Mode READ-ONLY — aucun code modifié, aucun commit, aucun déploiement.*  
*Date : 2026-06-06 — Auditeur : Claude Sonnet 4.6*

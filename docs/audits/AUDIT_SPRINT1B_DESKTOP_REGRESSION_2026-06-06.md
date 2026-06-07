# AUDIT SPRINT 1B — Desktop UI Regression Report
**Version :** 1.1.0 (AMENDED — R3 root cause corrected, P0-UI4 ajouté)  
**Date :** 2026-06-06  
**Scope :** Sprint 1B commit f8b4bab2 — Desktop layout regressions  
**Auditor :** Claude (Lead Architect)  
**Méthode :** Grep ciblé + lecture range ±30 lignes + git diff f8b4bab2~1 f8b4bab2 — Token Shield respecté  
**Statut :** 🔴 BLOCANT — 5 régressions confirmées + 1 root cause CSS identifiée (SMOKING GUN) avant tout deploy

---

## Table des matières

1. [Contexte & Méthodologie](#1-contexte--méthodologie)
2. [R1 — i18n keys brutes dans TopNav](#2-r1--i18n-keys-brutes-dans-topnav-critique)
3. [R2 — Logo non approuvé dans TopNav](#3-r2--logo-non-approuvé-dans-topnav-moyen)
4. [R3 — Phone-frame simulation sur desktop (SMOKING GUN)](#4-r3--phone-frame-simulation-sur-desktop-élevé--smoking-gun)
5. [R4 — Sidebar recouvre le contenu (pages privées)](#5-r4--sidebar-recouvre-le-contenu-pages-privées-élevé)
6. [R5 — Boutons trop larges sur desktop](#6-r5--boutons-trop-larges-sur-desktop-faible-moyen)
7. [Scorecard globale](#7-scorecard-globale)
8. [Plan 30 TO 3](#8-plan-30-to-3)
9. [Matrice Pareto P0/P1/P2](#9-matrice-pareto-p0p1p2)
10. [Risques mobiles](#10-risques-mobiles)
11. [Nouvelles règles à ajouter au Master Plan](#11-nouvelles-règles-à-ajouter-au-master-plan)

---

## 1. Contexte & Méthodologie

Sprint 1B (commit f8b4bab2) a introduit TopNav, SidebarNav, MobileNav et les classes `lg:` de layout desktop sur 18 fichiers. L'audit visuel runtime post-commit révèle 5 régressions actives bloquant le deploy.

**Méthode d'investigation :**
- Grep ciblé sur TopNav.tsx, LanguageContext.tsx, SidebarNav.tsx, App.tsx, pages privées
- Vérification croisée : quelles pages ont `lg:pl-16` vs lesquelles sont dans `PRIVATE_PREFIXES`
- Vérification fallback `t()` dans LanguageContext.tsx ligne 86
- `git diff f8b4bab2~1 f8b4bab2` — analyse exacte de chaque fichier modifié par Sprint 1B
- Analyse CSS global `index.css` — classe `mobile-viewport-container` et media queries 768px+ → SMOKING GUN découvert en phase d'audit approfondi mobile/desktop
- Aucun fichier AI/payment/Supabase touché

> **⚠️ NOTE v1.1.0 :** La section R3 a été corrigée après la version initiale du rapport. La v1.0.0 diagnostiquait R3 comme "inner containers max-w-*" — c'est un symptôme secondaire. La vraie root cause est la classe CSS `mobile-viewport-container` dans `index.css:2078`.

---

## 2. R1 — i18n keys brutes dans TopNav (CRITIQUE)

**Symptôme observable :** `nav.beforeAfter`, `nav.plans`, `nav.signIn` affichés textuellement dans la nav desktop.

### Evidence file:line

| Fichier | Ligne | Code |
|---------|-------|------|
| `src/components/TopNav.tsx` | 36 | `{t('nav.beforeAfter') \|\| 'Before & After'}` |
| `src/components/TopNav.tsx` | 45 | `{t('nav.plans') \|\| 'Plans'}` |
| `src/components/TopNav.tsx` | 51 | `{t('nav.signIn') \|\| 'Sign In'}` |
| `src/lib/translations/en.ts` | 25-31 | `nav` object — **clés absentes** |
| `src/contexts/LanguageContext.tsx` | 86 | `if (fallback === undefined) return key;` |

### Analyse causale

Le `nav` object dans `en.ts` (lignes 25-31) contient uniquement `home`, `upload`, `history`, `profile`, `settings`. Les clés `beforeAfter`, `plans`, `signIn` sont **absentes des 6 fichiers de traduction** (en, fr, de, es, it, pt).

Le fallback `|| 'Before & After'` ne s'active **jamais** : `t()` retourne la chaîne clé (`'nav.beforeAfter'`) quand la clé est absente (LanguageContext.tsx:86). Une chaîne non-vide est truthy → le `||` évalue à gauche → l'utilisateur voit la clé brute.

### Fix minimal

Ajouter 3 clés dans les 6 fichiers de traduction (`nav` object) :

```typescript
// src/lib/translations/en.ts — nav object (après 'settings')
beforeAfter: 'Before & After',
plans: 'Plans',
signIn: 'Sign In',

// src/lib/translations/fr.ts
beforeAfter: 'Avant & Après',
plans: 'Offres',
signIn: 'Connexion',

// + de.ts / es.ts / it.ts / pt.ts — même pattern, traductions appropriées
```

**Fichiers touchés :** 6 (en.ts, fr.ts, de.ts, es.ts, it.ts, pt.ts)  
**Risque mobile :** ⚠️ Aucun — TopNav est `hidden lg:flex` (TopNav.tsx:19), jamais rendu sur mobile

---

## 3. R2 — Logo non approuvé dans TopNav (MOYEN)

**Symptôme observable :** Un nouveau logo/header apparaît en haut de page — icône Sparkles + texte "GlowRate" — différent du `<Logo />` component existant.

### Evidence file:line

| Fichier | Lignes | Code |
|---------|--------|------|
| `src/components/TopNav.tsx` | 21-26 | `<Sparkles className="w-4 h-4 text-primary" />` + `<span>GlowRate</span>` |
| `src/pages/Index.tsx` | 17-22 | `<header className="...lg:hidden">` + `<Logo />` (caché desktop ✅) |

### Analyse causale

TopNav crée une variante de logo inline non autorisée : `Sparkles` icon + texte hardcodé. L'existant `<Logo />` component (utilisé partout ailleurs) n'est pas importé dans TopNav.

Note : ce n'est techniquement PAS un doublon visible — l'ancien header Index.tsx est `lg:hidden` (correct), donc il n'apparaît pas sur desktop. Mais c'est une **identité visuelle divergente non approuvée** : le design système possède un `<Logo />` component unifié qui doit être la source unique de vérité pour le branding.

### Fix minimal

```typescript
// src/components/TopNav.tsx — remplacer lignes 2 et 21-26
// Avant :
import { Sparkles } from "lucide-react";
// + lignes 21-26 avec Sparkles + span

// Après :
import Logo from "@/components/Logo";
// + lignes 21-26 remplacées par :
<Link to="/">
  <Logo />
</Link>
```

**Fichiers touchés :** 1 (TopNav.tsx)  
**Risque mobile :** Aucun — TopNav jamais rendu mobile

---

## 4. R3 — Phone-frame simulation sur desktop (ÉLEVÉ — SMOKING GUN)

**Symptôme observable :** Sur desktop 768px+, toute la page s'affiche avec un cadre de téléphone (box-shadow, border-radius arrondi, overflow hidden). Le contenu semble "encapsulé dans un iPhone" même à 1440px — indépendamment de la largeur.

> **Root cause confirmée par `git diff f8b4bab2~1 f8b4bab2` + lecture `index.css:2077-2084`.**

### Evidence file:line — SMOKING GUN

| Fichier | Lignes | Code | Verdict |
|---------|--------|------|---------|
| `src/index.css` | 2077-2084 | `@media (min-width: 768px) { .mobile-viewport-container { box-shadow: 0 0 80px rgba(0,0,0,0.3); border-radius: 24px; overflow: hidden; background: hsl(var(--background)); } }` | 🔴 SMOKING GUN |
| `src/App.tsx` | 129 | `className="mx-auto max-w-[480px] lg:max-w-none relative z-10 mobile-viewport-container"` | Classe toujours présente sur `<main>` |

### Analyse causale

La classe `mobile-viewport-container` était intentionnelle à l'origine : elle simule un cadre de téléphone physique (device frame) sur desktop pour prévisualiser l'app dans un look "phone on screen". Sprint 1B a ajouté `lg:max-w-none` pour débloquer la largeur desktop — **mais a oublié de désactiver le CSS de simulation du cadre téléphone.**

Résultat : le `<main>` à 1440px de large a maintenant :
- `box-shadow: 0 0 80px rgba(0,0,0,0.3)` — aura noire autour de toute la page
- `border-radius: 24px` — angles arrondis comme un écran de phone
- `overflow: hidden` — clips le contenu aux bords arrondis

**Ce n'est pas un problème de inner containers** — c'est le `<main>` lui-même qui ressemble à un téléphone.

### Note sur les inner containers (observation secondaire)

Les `max-w-2xl mx-auto` dans Upload.tsx (lignes 618, 813, 832) produisent du blanc latéral sur desktop, mais c'est un **symptôme de design**, pas une régression CSS. Ce choix (colonnes centrées intentionnelles vs 2-colonnes) reste une décision design à valider séparément après le hotfix P0-UI4.

### Fix minimal (P0-UI4)

Deux approches équivalentes — Approche A recommandée (moins de risque) :

**Approche A** — Override CSS via media query `lg:` dans App.tsx :
```tsx
// src/App.tsx ligne 129 — ajouter les classes Tailwind :
className="... mobile-viewport-container lg:rounded-none lg:shadow-none lg:overflow-visible"
```

**Approche B** — Ajouter media query override dans index.css :
```css
@media (min-width: 1024px) {
  .mobile-viewport-container {
    box-shadow: none;
    border-radius: 0;
    overflow: visible;
  }
}
```

**Fichiers touchés :** 1 seul (App.tsx avec Approche A)  
**Risque mobile :** ✅ Nul — classes `lg:` n'affectent pas mobile (<1024px)  
**Risque overflow :** Vérifier que `overflow: visible` sur `<main>` ne cause pas de scroll horizontal inattendu — tester à 375px après fix

---

## 5. R4 — Sidebar recouvre le contenu (pages privées) — ÉLEVÉ

**Symptôme observable :** Sur Profile/Settings, la sidebar gauche overlaps/masque le contenu de la page.

### Evidence file:line — SidebarNav positionning

| Fichier | Ligne | Code |
|---------|-------|------|
| `src/components/SidebarNav.tsx` | 23 | `fixed left-0 top-0 h-dvh w-16 z-40` |
| `src/components/SidebarNav.tsx` | 5 | `PRIVATE_PREFIXES = ['/upload', '/history', '/profile', '/characters', '/billing', '/promos', '/privacy', '/support', '/enhance']` |

La sidebar est **fixed** (hors du flux normal) + `w-16` (64px). Chaque page doit ajouter `lg:pl-16` (64px padding gauche) pour compenser. Sprint 1B l'a fait sur Upload, History, Enhance. **Mais pas sur les autres routes privées.**

### Pages manquantes (dans PRIVATE_PREFIXES + pas de lg:pl-16)

| Page | Route | lg:pl-16 | Root container (line) |
|------|-------|----------|-----------------------|
| `src/pages/Profile.tsx` | `/profile` | ❌ MANQUANT | `min-h-dvh pb-20` (l. 184) |
| `src/pages/BillingPage.tsx` | `/billing` | ❌ MANQUANT | non confirmé |
| `src/pages/CharactersPage.tsx` | `/characters` | ❌ MANQUANT | non confirmé |

Pages hors scope ou non-confirmées à vérifier : `/promos`, `/privacy`, `/support`

### Pages correctes (Sprint 1B a bien appliqué)

| Page | Route | lg:pl-16 |
|------|-------|----------|
| `src/pages/Upload.tsx` | `/upload` | ✅ |
| `src/pages/History.tsx` | `/history` | ✅ |
| `src/pages/Enhance.tsx` | `/enhance/*` | ✅ |

### Fix minimal

Ajouter `lg:pl-16` sur le div racine de chaque page manquante :

```tsx
// Profile.tsx ligne 184 — avant :
<div className="min-h-dvh pb-20">
// après :
<div className="min-h-dvh pb-20 lg:pl-16">

// BillingPage.tsx et CharactersPage.tsx — même pattern sur leur div racine
```

**Fichiers touchés :** 3-5 selon vérification de promos/privacy/support  
**Risque mobile :** Nul — `lg:` s'active uniquement à ≥1024px

---

## 6. R5 — Boutons trop larges sur desktop (FAIBLE-MOYEN)

**Symptôme observable :** Certains boutons CTA occupent toute la largeur du content area sur desktop.

### Evidence file:line

| Fichier | Ligne | Code |
|---------|-------|------|
| `src/pages/Upload.tsx` | 948 | `className="w-full gradient-hero text-white"` |

### Analyse causale

`w-full` est correct sur mobile (bouton pleine largeur dans container 480px). Sur desktop, avec `max-w-2xl mx-auto` (672px), un `w-full` donne un bouton 672px — acceptable. Le vrai problème visuel vient de la combinaison avec R3 : si le layout desktop était structuré en 2 colonnes, `w-full` dans une colonne serait 300px — correct. C'est un **symptôme secondaire de R3**, pas une régression indépendante.

**Fix :** Conditionnel à la décision layout R3. Une fois le desktop layout décidé (centré intentionnel vs 2 cols), les boutons s'adaptent naturellement. Pas d'action isolée recommandée.

---

## 7. Scorecard globale

| Régression | Sévérité | Fichiers source | Lignes | Risque mobile | Bloquant deploy |
|-----------|----------|-----------------|--------|---------------|-----------------|
| R1 — i18n keys brutes | 🔴 CRITIQUE | 6 fichiers trad | nav object l.25-31 | Aucun | ✅ Oui |
| R2 — Logo non approuvé | 🟡 MOYEN | TopNav.tsx | 21-26 | Aucun | ✅ Oui |
| R3 — Phone-frame CSS sur desktop (SMOKING GUN) | 🔴 ÉLEVÉ | index.css + App.tsx | 2077-2084 / 129 | Nul (lg: only) | ✅ Oui |
| R4 — Sidebar overlap | 🔴 ÉLEVÉ | Profile + Billing + Characters | racine div | Nul | ✅ Oui |
| R5 — Boutons larges | 🟢 FAIBLE | Upload.tsx | 948 | Nul | ❌ Non (dépend R3) |

**Score global Sprint 1B desktop :** 2.5/10 (v1.1.0 — R3 re-évalué ÉLEVÉ)  
**Verdict :** Pas deployable en l'état. R1 + R3 + R4 bloquants absolus. R2 bloquant brand. R3 (smoking gun) = fix chirurgical 1 fichier. Hotfix total estimé <45 min.

---

## 8. Plan 30 TO 3

### Option A — RECOMMANDÉE : Fix chirurgical immédiat (R1 + R2 + R3 + R4 + P0 i18n sections)

```
Impact : 9/10 | Faisabilité : 10/10 | Effort/Valeur : 9/10
```

**Périmètre :** R1 + R2 + R3 (smoking gun) + R4. R5 secondaire. Les inner containers (observation secondaire de R3) = décision design séparée, non bloquant.

**Pourquoi :** R1 (i18n), R2 (logo), R3 (phone-frame CSS), R4 (sidebar overlap) sont des bugs discrets avec fixes chirurgicaux. Aucun choix architectural requis. Estimé <45 min total.

**Fichiers touchés :**
- `src/lib/translations/en.ts` — +3 lignes dans nav object (R1)
- `src/lib/translations/fr.ts` — +3 lignes (R1)
- `src/lib/translations/de.ts` — +3 lignes (R1)
- `src/lib/translations/es.ts` — +3 lignes (R1)
- `src/lib/translations/it.ts` — +3 lignes (R1)
- `src/lib/translations/pt.ts` — +3 lignes (R1)
- `src/components/TopNav.tsx` — remplacer Sparkles inline par `<Logo />` (R2)
- `src/App.tsx` — ajouter `lg:rounded-none lg:shadow-none lg:overflow-visible` sur `<main>` (R3 — P0-UI4)
- `src/pages/Profile.tsx` — ajouter `lg:pl-16` sur div racine (R4)
- `src/pages/BillingPage.tsx` — ajouter `lg:pl-16` sur div racine (R4)
- `src/pages/CharactersPage.tsx` — ajouter `lg:pl-16` sur div racine (R4)

**Risques :** Quasi-nuls. Modifications additives ou substitutions d'imports existants. P0-UI4 : vérifier overflow scroll horizontal sur mobile post-fix (5 min QA).

---

### Option B — Structurelle : Fix R1 + R2 + R4 + décision R3 now

```
Impact : 10/10 | Faisabilité : 7/10 | Effort/Valeur : 6/10
```

Inclut Option A + choix du layout desktop (centré max-w-xl intentionnel comme Stripe/Linear, ou 2-colonnes avec sidebar + main). Nécessite une décision de design approuvée par l'utilisateur AVANT code.

**Pourquoi moins prioritaire :** R3 n'est pas une régression Sprint 1B — c'est une non-adaptation desktop héritée. Ne bloque pas le deploy si les 3 autres régressions sont corrigées.

---

### Option C — Guard rails : Fix + layout wrapper générique

```
Impact : 7/10 | Faisabilité : 6/10 | Effort/Valeur : 5/10
```

Crée un `<PrivatePageLayout>` wrapper qui applique `lg:pl-16` automatiquement sur toutes les routes privées. Empêche toute prochaine page de manquer l'offset.

**Pourquoi moins prioritaire :** Sur-ingénierie pour le problème actuel. Ajoute un composant qui peut introduire des conflits avec les pages qui ont des layouts complexes (Enhance, Upload). Option A est plus sûre.

---

## 9. Matrice Pareto P0/P1/P2

| # | Item | Priorité | Effort | Impact | Fichiers |
|---|------|----------|--------|--------|----------|
| P0-UI1 | R1 — Ajouter nav.beforeAfter/plans/signIn dans 6 fichiers trad | P0 | XS (18 lignes) | 10/10 — brand-critical | 6 trad files |
| P0-UI2 | R4 — Ajouter lg:pl-16 sur Profile + Billing + Characters | P0 | XS (3 lignes) | 9/10 — layout broken | 3 pages |
| P0-UI3 | R2 — Remplacer Sparkles logo inline par `<Logo />` dans TopNav | P0 | XS (2 lignes) | 8/10 — brand consistency | TopNav.tsx |
| P0-UI4 | **R3 SMOKING GUN** — Désactiver phone-frame CSS sur desktop (App.tsx `lg:rounded-none lg:shadow-none lg:overflow-visible`) | P0 | XS (1 ligne) | 10/10 — desktop looks broken | App.tsx |
| P0-UI5 | i18n — HowItWorksSection + TrustFaqSection : ajouter clés howItWorks.* + faq.* dans 6 fichiers trad | P0 | S (30-40 lignes) | 8/10 — raw keys visible on mobile+desktop | 6 trad files |
| P0-UI6 | TrustFaqSection — corriger "20 free credits" → "10 credits" dans faq.a3.aFallback | P0 | XS (1 ligne) | 7/10 — product data incorrect | TrustFaqSection.tsx |
| P1-UI1 | R3 observation secondaire — Décision layout desktop (centré intentionnel ou 2 cols) + implémentation | P1 | M (decision + ~20 lignes) | 6/10 — UX quality | Upload + autres |
| P1-UI2 | Vérifier promos/privacy/support routes pour sidebar offset | P1 | XS | 5/10 | 0-3 pages |
| P2-UI1 | R5 — Boutons max-width sur desktop | P2 | Résolu par P1-UI1 | — | — |
| P2-UI2 | Règle CI : tsc --noEmit + screenshot QA checklist obligatoire | P2 | S | Prévention | CLAUDE.md/protocol |

---

## 10. Risques mobiles

| Régression | Fix proposé | Risque mobile | Pourquoi |
|-----------|-------------|---------------|---------|
| R1 i18n | Ajout clés dans trad files | ✅ Nul | Keys already truthy-fallback on mobile too → améliore mobile |
| R2 logo | `<Logo />` import dans TopNav | ✅ Nul | TopNav `hidden lg:flex` — jamais rendu mobile |
| R3 phone-frame CSS | `lg:rounded-none lg:shadow-none lg:overflow-visible` sur App.tsx main | ✅ Nul | `lg:` prefix n'affecte pas mobile (<1024px) — mais vérifier overflow scroll horizontal post-fix |
| R4 sidebar | `lg:pl-16` ajouté sur divs racine | ✅ Nul | `lg:` prefix n'affecte pas mobile |
| R5 boutons | Dépend R3 | ✅ Nul | `w-full` sur mobile reste inchangé |

**Verdict global risque mobile :** Vert. Aucun fix P0/P1 n'affecte l'expérience mobile si les classes `lg:` sont correctement utilisées.

---

## 11. Nouvelles règles à ajouter au Master Plan

### A. Visual QA obligatoire pour les changements UI desktop

> **Règle à ajouter dans `docs/audits/WEB_PWA_PRE_LAUNCH_MASTER_PLAN_2026-06-06_EN.md` (P0 section) :**
> 
> P0-UI — Runtime visual QA is mandatory before any commit touching desktop layout. Code-level `lg:` class inspection is insufficient. Required: screenshot-based QA at 1440px (/, /auth, /profile or /settings, /plans, /upload) + 375px (same routes). tsc --noEmit must pass first.

### B. Sidebar offset pattern (mandatory for any new private page)

> Chaque nouvelle page dans `PRIVATE_PREFIXES` doit ajouter `lg:pl-16` sur son div racine. Sans exception.

### C. i18n coverage before commit (TopNav / any navigation component)

> Tout composant de navigation qui appelle `t('nav.X')` doit vérifier que `X` est défini dans les 6 fichiers de traduction avant commit. Le fallback `||` est trompeur — une clé manquante est truthy.

### D. P1 — Bundle size audit (performance tracking, non-urgent)

> Ajouter en P1 post-launch :
> - Run bundle analyzer
> - Identifier les chunks les plus larges
> - Vérifier route-level lazy loading (React.lazy/Suspense)
> - Ne pas ajuster `chunkSizeWarningLimit` pour masquer le warning
> - Ne pas toucher AI/payment logic pendant l'optimisation

---

## MISSION STATUS

```
Phase 1 Audit :              ✅ Terminé
Phase 1.5 Rapport formel :   ✅ Produit (ce document — v1.1.0 amended)
Plan 30 TO 3 :               ✅ Inclus (mis à jour v1.1.0)
Autorisation utilisateur :   ⏳ En attente (GO Sprint 1B Hotfix)
Implémentation autorisée :   ❌ Non

Recommandation : Option A (chirurgicale) — R1 + R2 + R3 (SMOKING GUN) + R4
Items P0 : P0-UI1 + P0-UI2 + P0-UI3 + P0-UI4 + P0-UI5 + P0-UI6
Prochaine action possible : GO utilisateur → PRE-COMPLIANCE Sprint 1B Hotfix → implémentation
```

---

*Rapport produit le 2026-06-06 — commit f8b4bab2. v1.1.0 amendé : R3 root cause corrigée (mobile-viewport-container CSS smoking gun), P0-UI4/5/6 ajoutés. Fix total estimé <45 min si Option A approuvée.*

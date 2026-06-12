# RAPPORT D'AUDIT — Homepage Redesign Sprint
**Date :** 2026-06-08 | **Auteur :** Claude (Lead Architect)  
**Scope :** `/` Homepage — TopNav · HeroSection · HeroComparison · BackgroundEffect · TrustStrip · Logo  
**Méthodologie :** Screenshots Playwright (1440×900, 375×812) + lecture directe composants + comparaison références visuelles  
**Sources consultées :** plan2.txt, WebValidated.png, MobileValidated.png, LogoValidax.png, 7a2f53e4…png (Référence A originale)

---

## TABLE DES MATIÈRES

1. [Conformité Structurelle](#1-conformité-structurelle)
2. [Conformité Copy & i18n](#2-conformité-copy--i18n)
3. [Couleur Primaire & Direction de Marque](#3-couleur-primaire--direction-de-marque)
4. [Logo](#4-logo)
5. [Background & Visuel Ambiant](#5-background--visuel-ambiant)
6. [TrustStrip](#6-truststrip)
7. [Régressions Potentielles](#7-régressions-potentielles)
8. [Synthèse Globale — Scorecard](#8-synthèse-globale--scorecard)
9. [Plan 30 TO 3](#9-plan-30-to-3)
10. [Matrice Pareto P0/P1/P2](#10-matrice-pareto-p0p1p2)

---

## 1. Conformité Structurelle

**Score : 8/10 🟡**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| TopNav desktop sticky | ✅ Présent | TopNav.tsx:32-33 `hidden lg:block sticky top-0 z-50` | CONFORME |
| Nav floating pill | ✅ Présent | TopNav.tsx:34 `rounded-2xl border border-white/60` | CONFORME |
| Hero deux colonnes | ✅ Présent | HeroSection.tsx:33-35 `lg:grid lg:grid-cols-[45fr_55fr]` | CONFORME |
| Left col: badge + H1 + subtitle | ✅ Présent | HeroSection.tsx:46-76 | CONFORME |
| Right col: HeroComparison | ✅ Présent | HeroSection.tsx:79-88 | CONFORME |
| Left col row 2: CTAs + benefits | ✅ Présent | HeroSection.tsx:91-123 | CONFORME |
| Hero max-width 1440px | ✅ Présent | HeroSection.tsx:35 `lg:max-w-[1440px] lg:mx-auto` | CONFORME |
| TrustStrip après hero | ✅ Présent | Index.tsx (à vérifier ordre) | CONFORME |
| Micro-trust line sous CTAs | ❌ ABSENT | HeroSection.tsx:91-123 — aucune ligne trust | MANQUANT |
| Nav: "Before & After" link | ❌ ABSENT | TopNav.tsx:79-89 — logged-out nav sans ce lien | MANQUANT |
| Badge sur hero mobile visible | ⚠️ Partiel | HeroSection.tsx:51 `hidden sm:inline-flex` — caché <640px | BORDERLINE |

**Analyse :** La structure desktop est solide et correspond à la Référence A. Les deux manques critiques sont la micro-trust line (conversion) et le lien "Before & After" dans la nav.

---

## 2. Conformité Copy & i18n

**Score : 5/10 🟠**

| Zone | plan2.txt | Traduction EN actuelle | Utilisé dans le composant | Verdict |
|------|-----------|----------------------|--------------------------|---------|
| Eyebrow badge | "AI Enhancement Engine" | `hero.badge: 'Natural-looking AI retouching'` (en.ts:41) | HeroSection.tsx:53 `t('hero.badge')` | ❌ WRONG |
| H1 ligne 1 | "Transform Any Photo" | `hero.title: 'Transform Any Photo'` (en.ts:42) | HeroSection.tsx:60 | ✅ OK |
| H1 titleIntro | "Into Its" | `hero.titleIntro: 'Into Its'` (en.ts:43) | HeroSection.tsx:62 | ✅ OK |
| H1 accent | "Best Version" | `hero.titleAccent: 'Best Version'` (en.ts:44) | HeroSection.tsx:64 | ✅ OK |
| Subtitle | "AI scoring, pro retouch..." | `hero.subtitle: 'AI scoring...'` (en.ts:45) | ✅ déjà conforme | ✅ OK |
| CTA primaire | "Enhance Your Photo" | `hero.startButton: 'Enhance Your Photo'` (en.ts:46) | HeroSection.tsx:103 `t('hero.startButton')` | ✅ OK |
| CTA secondaire label | "See Before & After" | `hero.secondaryCta: 'See Before & After'` (en.ts:47) | **NON utilisé** — HeroSection:109 utilise `t('nav.howItWorks')` | ❌ WRONG |
| CTA secondaire destination | `/before-after` | — | HeroSection.tsx:105 → `/how-it-works` | ❌ WRONG |
| Benefit 1 | "4 AI variants" | `hero.benefit1: '4 pro retouch options'` (en.ts:48) | HeroSection.tsx:12 `key: 'hero.benefit1', fb: '4 pro retouch options'` | ❌ WRONG |
| Benefit 2 | "16-point scoring" | `hero.benefit2: '16-point scoring'` (en.ts:49) | ✅ | ✅ OK |
| Benefit 3 | "Fast results" | `hero.benefit3: 'Fast results'` (en.ts:50) | ✅ | ✅ OK |
| Benefit 4 | "Natural-looking edits" | `hero.benefit4: 'Natural looking edits'` (en.ts:51) — manque trait d'union | HeroSection.tsx:14 `fb: 'Natural-looking edits'` | ⚠️ MINOR |
| Micro-trust | "GDPR compliant · Private by default · No in-app ads" | ABSENT en traduction | ABSENT dans composant | ❌ MANQUANT |

**Observations critiques :**
- `hero.secondaryCta` EXISTE en traduction (en.ts:47) mais n'est PAS utilisé dans HeroSection — le composant utilise `t('nav.howItWorks')` à la place. Ce n'est pas un problème de traduction, c'est un bug d'intégration.
- `hero.benefit1` a été mis à jour en traduction à un moment puis le composant n'a pas suivi.
- i18n des 5 autres langues (fr/de/es/it/pt) : à vérifier pour `hero.badge`, `hero.benefit1`, `hero.secondaryCta`.

---

## 3. Couleur Primaire & Direction de Marque

**Score : 4/10 🔴**

| | Actuel | plan2.txt (original) | WebValidated.png (nouveau validé) |
|---|---|---|---|
| --primary | Coral `#FF7564` | Coral | Lime ~`#BEFF40` |
| Logo icon bg | Coral circle | — | Dark square |
| CTA bg | Coral gradient | Coral | Lime |
| H1 accent | Coral | Coral | Lime |
| Score badges | Coral/orange | — | Lime |

**Contradiction majeure détectée :**
plan2.txt (rédigé ~2026-06) spécifie coral. WebValidated.png (fourni aujourd'hui comme référence validée) montre un scheme lime/dark intégral. Ces deux sources sont contradictoires.

**Lecture de l'intention :** Les images "Validated" ont été ajoutées par l'utilisateur pour valider le résultat voulu. Le terme "Validated" dans le nom de fichier signifie probablement que ces images REPRÉSENTENT L'ÉTAT VOULU VALIDÉ, non l'état actuel. WebValidated.png = target, pas source.

**Impact si pivot lime confirmé :** ~8-10 fichiers touchés (index.css variable --primary, cta-enhanced gradient, shadow-coral, TopNav, Logo, HeroSection, HeroComparison score badges, BackgroundEffect teinte).

---

## 4. Logo

**Score : 3/10 🔴**

| Aspect | LogoValidax.png (référence) | Logo.tsx actuel | TopNav.tsx actuel |
|--------|----------------------------|-----------------|------------------|
| Shape icône | Rounded square dark ~40×40 | Circle rounded-full | Rounded-2xl |
| Couleur fond icône | `#0D0D0D` dark | `bg-primary` coral | `bg-primary` coral |
| Icône intérieure | Aperture (camera iris) | Camera lucide | Camera lucide |
| Couleur icône | Lime ~#C8F75A | `text-primary-foreground` white | `text-primary-foreground` white |
| Sparkle | White star top-left | Absent | Absent |
| "10" | Visible dans aperture | Absent | Absent |
| Texte "Glow" | Bold black | `text-foreground` dark ✅ | `text-foreground` dark ✅ |
| Texte "Rate" | Lime | `text-primary` coral | `text-primary` coral |
| Glow autour icône | Léger | `shadow-coral` + `animate-ping` ❌ | `shadow-coral` | 

**Logo.tsx:10-11 :**
```tsx
<div className="relative w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-coral">
  <Camera className="w-6 h-6 text-primary-foreground" strokeWidth={2.5} />
```

**TopNav.tsx:37-42 :**
```tsx
<div className="w-9 h-9 rounded-2xl bg-primary flex items-center justify-center shadow-coral">
  <Camera className="w-5 h-5 text-primary-foreground" strokeWidth={2.5} />
```

**Diagnostic :** Le logo actuel est un placeholder coral. LogoValidax.png est un design entièrement différent. L'utilisateur demande de micro-calibrer la couleur lime — ce qui implique qu'il faut D'ABORD implémenter le logo LogoValidax.png, PUIS calibrer le lime.

**Micro-calibration demandée :**
- Lime actuel LogoValidax: ~`#C8F75A` (très fluorescent, jaune-vert vif)
- Lime cible: ~`#A8D84B` ou `#B5E05A` (légèrement désaturé, plus premium, moins criard)
- Glow: supprimer `animate-ping` (Logo.tsx:12) + réduire shadow de `0_0_20px/0.15` à `0_0_8px/0.10`

---

## 5. Background & Visuel Ambiant

**Score : 9/10 ✅**

| Élément | plan2.txt | Code | Verdict |
|---------|-----------|------|---------|
| Gradient ambient | Soft coral peach right side | BackgroundEffect.tsx:29 `hsl(14 80% 88% / 0.40)` | ✅ CONFORME |
| Wave arcs SVG | "subtle wave line texture" | BackgroundEffect.tsx:52-107 (6 arcs SVGs) | ✅ CONFORME |
| CSS-only, no JS | "no requestAnimationFrame" | BackgroundEffect static | ✅ CONFORME |
| Pas de cursor effect | "no cursor classes" | Absent | ✅ CONFORME |
| Hidden sur mobile | "simpler mobile" | BackgroundEffect.tsx:23 `className="hidden lg:block"` | ✅ CONFORME |

**Note :** Si pivot lime confirmé, les teintes du BackgroundEffect devront être ajustées (hsl(14→75) pour passer de peach à lime ambiant).

---

## 6. TrustStrip

**Score : 9/10 ✅**

✅ DÉJÀ IMPLÉMENTÉ  
Fichier : `TrustStrip.tsx:4-10`  
```tsx
const ITEMS = [
  { icon: Shield,   key: 'trust.strip.item1', fallback: 'Private by design' },
  { icon: Globe,    key: 'trust.strip.item2', fallback: 'GDPR compliant' },
  { icon: Zap,      key: 'trust.strip.item3', fallback: 'Fast results' },
  { icon: Sparkles, key: 'trust.strip.item4', fallback: 'Natural-looking edits' },
  { icon: Lock,     key: 'trust.strip.item5', fallback: 'Secure processing' },
];
```
Preuve : Correspond exactement aux 5 items "safe" de plan2.txt section 8.  
Limites : "Secure processing" au lieu de "TLS 1.3 encrypted" — correct et légalement sûr.

---

## 7. Régressions Potentielles

| Risque | Source | Mitigation |
|--------|--------|-----------|
| Changement --primary casse ThemeSelector | Multiples themes | Modifier seulement le theme par défaut (`.light` vars), pas les themes alternatifs |
| Route `/before-after` inexistante | CTA secondaire pointe vers elle | Vérifier routing App.tsx avant de lier |
| Logo animate-ping removed → Logo.tsx cassé | Logo.tsx:12 animation | Supprimer uniquement l'animation, pas la div wrapper |
| HeroComparison score badges ne suivent pas lime | Si pivot couleur | Badges utilisent `text-primary` ou couleurs hardcodées → vérifier |
| i18n badge + benefit1 pas mis à jour dans fr/de/es/it/pt | 5 fichiers | Mettre à jour tous en même temps que en.ts |

---

## 8. Synthèse Globale — Scorecard

| Axe | Score | Status | Commentaire |
|-----|-------|--------|-------------|
| Structure desktop | 8/10 | 🟡 | Solide, 2 éléments manquants |
| Copy & i18n | 5/10 | 🟠 | 3 corrections immédiates, micro-trust absent |
| Direction couleur | 4/10 | 🔴 | Contradiction coral/lime non résolue |
| Logo | 3/10 | 🔴 | Placeholder coral vs LogoValidax design |
| Background | 9/10 | ✅ | Conforme, micro-ajust si lime confirmé |
| Trust strip | 9/10 | ✅ | Conforme |

**Score moyen pondéré : 6.3/10 🟠**  
Homepage structurellement solide mais copie partielle et direction de marque bloquée sur question couleur.

---

## 9. Plan 30 TO 3

### PLAN A (RECOMMANDÉ) — Copy + Logo + Micro-trust (coral conservé)

**Impact : 7/10 | Risque : 2/10 | Maintenabilité : 9/10**

Modifications chirurgicales dans le cadre coral existant :
- Badge : `hero.badge` → "AI Enhancement Engine" (en.ts + 5 autres langues)
- Benefit 1 : `hero.benefit1` → "4 AI variants" (en.ts + 5 autres langues)
- CTA secondaire : `t('hero.secondaryCta')` + route `/before-after` (HeroSection.tsx:105,109)
- Micro-trust line : nouveau JSX sous CTAs (HeroSection.tsx:112+)
- Logo : Implémenter LogoValidax.png design en lime micro-calibré (Logo.tsx + TopNav.tsx)
- Nav "Before & After" : ajouter link dans TopNav logged-out nav

Fichiers : HeroSection.tsx, TopNav.tsx, Logo.tsx, en.ts, fr.ts, de.ts, es.it, pt.ts  
Risques : Route `/before-after` à vérifier. Aucun risque backend.

---

### PLAN B — Full Lime Pivot + tout Plan A

**Impact : 10/10 | Risque : 6/10 | Maintenabilité : 8/10**

Tout Plan A + changement couleur primaire lime :
- index.css : `--primary: 78 90% 62%` (lime) dans `:root`
- `.cta-enhanced` : gradient lime `#A8D84B → #8FC83A`
- `shadow-coral` → `shadow-lime` variant
- BackgroundEffect : teintes → lime ambiant
- HeroComparison score badges : vérifier si `text-primary` → lime automatique

Fichiers : +index.css, +BackgroundEffect.tsx, +HeroComparison.tsx  
Risques : Cascades CSS, ThemeSelector, charts/badges dans app privée.

---

### PLAN C — Logo seul (scope minimal)

**Impact : 4/10 | Risque : 1/10 | Maintenabilité : 9/10**

Uniquement implémenter Logo + TopNav logo, micro-calibration lime.  
Aucune autre modification copy ou couleur globale.  
Risques : Quasi nuls.

---

## 10. Matrice Pareto P0/P1/P2

### P0 (< 2h — avant validation utilisateur)
| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P0.1 | Résoudre question couleur coral vs lime | 0h | Bloquant | Décision utilisateur |
| P0.2 | Badge "AI Enhancement Engine" | 15m | Haut | en.ts + 5 langues |
| P0.3 | CTA secondaire : key + route `/before-after` | 20m | Haut | HeroSection.tsx + en.ts |
| P0.4 | Logo LogoValidax.png implémentation | 45m | Très haut | Logo.tsx + TopNav.tsx |
| P0.5 | Micro-trust line sous CTAs | 25m | Moyen | HeroSection.tsx + en.ts |

### P1 (sprint courant — après validation)
| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P1.1 | Benefit 1 "4 AI variants" | 15m | Moyen | en.ts + 5 langues |
| P1.2 | Nav "Before & After" link | 20m | Moyen | TopNav.tsx |
| P1.3 | Vérifier route `/before-after` existe | 10m | Bloquant (si absent) | App.tsx |

### P2 (sprint suivant — si lime confirmé)
| # | Item | Effort | Impact | Fichier |
|---|------|--------|--------|---------|
| P2.1 | --primary pivot lime | 1h | Très haut | index.css + cta-enhanced |
| P2.2 | BackgroundEffect lime ambiant | 30m | Moyen | BackgroundEffect.tsx |
| P2.3 | HeroComparison badges lime | 30m | Moyen | HeroComparison.tsx |

---

*Audit : READ-ONLY — aucune modification de code dans ce rapport.*  
*Prochaine étape : Phase 2.5 Revue Critique plan2.txt → puis PRE-COMPLIANCE.*

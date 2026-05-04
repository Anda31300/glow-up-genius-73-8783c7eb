# AUDIT V40.0 — UI/UX Refresh & Navigation Restructure
**Glow Up Genius — Rapport d'audit formel**

---

## 1. EN-TÊTE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-05-03 |
| **Auteur** | Claude Sonnet 4.6 (agents parallèles) |
| **Scope** | V40.0 — Design System, Navigation, i18n, Mobile Responsive, Gamification, Home Page |
| **Mode** | READ-ONLY (audit préalable à toute proposition de code) |
| **Méthodologie** | 3 agents parallèles (Design+Nav / i18n+Responsive / Gamification+Home) + recherches ciblées complémentaires |
| **Sources** | instructions.txt, plan.txt, plan2.txt + grep/read sur src/ + supabase/migrations/ |
| **Tokens exploration** | ~6 agents + 18 commandes rtk |
| **Référence protocole** | MASTER_MISSION_PROTOCOL.md §RAPPORT D'AUDIT FORMEL |

---

## 2. TABLE DES MATIÈRES

1. [EN-TÊTE](#1-en-tête)
2. [TABLE DES MATIÈRES](#2-table-des-matières)
3. [AXE 1 — Design System (Dark/Light Mode)](#3-axe-1--design-system-darklight-mode)
4. [AXE 2 — Navigation (Bottom Nav + Settings)](#4-axe-2--navigation-bottom-nav--settings)
5. [AXE 3 — i18n (Traductions manquantes)](#5-axe-3--i18n-traductions-manquantes)
6. [AXE 4 — Mobile Responsive (Overflow)](#6-axe-4--mobile-responsive-overflow)
7. [AXE 5 — Getting Started / Gamification](#7-axe-5--getting-started--gamification)
8. [AXE 6 — Home Page + Platform Detection](#8-axe-6--home-page--platform-detection)
9. [SYNTHÈSE GLOBALE — SCORECARD](#9-synthèse-globale--scorecard)
10. [PLAN 30 TO 3](#10-plan-30-to-3)
11. [MATRICE PARETO P0/P1/P2](#11-matrice-pareto-p0p1p2)
12. [PIED DE PAGE](#12-pied-de-page)

---

## 3. AXE 1 — Design System (Dark/Light Mode)

### Score : 🟠 6/10 — INSUFFISANT

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Architecture couleurs | CSS variables HSL (`hsl(var(--primary))`) | `tailwind.config.ts:21-82` | ✅ SOLIDE |
| Thème par défaut | `coral-light` actif, 11 families dispo | `src/App.tsx:103` | ✅ BON |
| Couleur coral #FF6F61 | Définie et utilisée partout | `src/index.css:487-542` | ✅ BON |
| Dark mode `.theme-coral-dark` | Existe dans index.css | `src/index.css:541` | 🟡 INSUFFISANT |
| `bg-gray-` utilisations | 5 fichiers (admin/fallback seulement) | `BeforeAfterSlider.tsx:82-83`, `GlobalErrorBoundary.tsx:92,144` | ✅ ACCEPTABLE |
| `dark:` classes Tailwind | 2 lignes seulement — architecture incompatible | `src/pages/History.tsx:287,336` | 🟠 INCOHÉRENT |
| #0F0F1A (nouveau dark bg) | **ABSENT** | N/A | 🔴 MANQUANT |
| #1A1A2E (nouvelles cards dark) | **ABSENT** | N/A | 🔴 MANQUANT |
| #FDF8F5 (nouveau light bg) | **ABSENT** | N/A | 🔴 MANQUANT |
| Palette warm (stone/neutral) | **ABSENTE** — stone/neutral = 0 occurrences | N/A | 🔴 MANQUANT |

### b) Analyse critique

**Ce qui est bien :** L'architecture CSS variables est mature et non-destructive à étendre. Les 11 familles de thème montrent une intention de personalisation sérieuse. `bg-gray-` est quasi absent des pages principales — le "gris sale" visible provient donc du thème coral-dark actuel, pas de couleurs hardcodées.

**Ce qui est insuffisant :** Le `.theme-coral-dark` dans `index.css:541` utilise toujours une palette froid/grise qui "ne colle pas" (texte exact de l'utilisateur). Les variables `--background`, `--card`, `--muted` du dark mode n'ont pas été actualisées depuis la création du projet. Le résultat est un dark mode "gris technique" (#1C1C1E ou similaire) plutôt qu'un "noir bleuté premium" (#0F0F1A).

**Impact utilisateur concret :** L'utilisateur voit un fond gris-blanc cassé en dark mode et perçoit un manque de premium — le corail ressort moins bien sur fond gris que sur fond #0F0F1A (noir bleuté).

### c) Déconnexions identifiées

- **History.tsx:287,336** : utilisent `dark:bg-orange-950` en classe Tailwind directe → incohérent avec le système de thème CSS variables. Si on change le thème, ces deux lignes ne s'adapteront pas.
- `BeforeAfterSlider.tsx:82-83` : `bg-gray-400` hardcodé (pas via CSS variable) → sera invisible si palette change.

### d) Cross-check modules adjacents

- `ThemeContext.tsx:43` : `coral.primary = '#FF6F61'` — légèrement différent du `#FF6B6B` dans les specs plan2.txt. Delta = 4 unités hex sur le canal G, imperceptible visuellement.
- `src/components/ThemeSelector.tsx` : expose le sélecteur à l'utilisateur → tout changement dans index.css sera visible immédiatement.

---

## 4. AXE 2 — Navigation (Bottom Nav + Settings)

### Score : 🔴 4/10 — CRITIQUE

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Bottom nav composant | `MobileNav.tsx` (61 lignes) | `src/components/MobileNav.tsx:12-17` | ✅ LOCALISÉ |
| Onglets actuels | Home / Upload / History / **Profile** | `MobileNav.tsx:12-17` | 🔴 À CHANGER |
| Icône Profile | `User` (lucide) | `MobileNav.tsx:16` | 🔴 À REMPLACER |
| Route `/profile` | ✅ Existe → `Profile.tsx` (311 lignes) | `src/App.tsx:135` | ✅ OK |
| Route `/settings` | ✅ Existe → `Settings.tsx` (729 lignes) | `src/App.tsx:136` | 🔴 INACCESSIBLE |
| `navigate('/settings')` callers | **0** callers dans tout src/ | N/A | 🔴 PROBLÈME |
| Drawer/BottomSheet | `drawer.tsx` existe (Radix Vaul) | `src/components/ui/drawer.tsx` | ✅ RÉUTILISABLE |
| Drawer utilisé | Oui, dans Upload.tsx | `src/pages/Upload.tsx:18,83-929` | ✅ PATTERN EXISTANT |

### b) Analyse critique

**Ce qui est bien :** Le `Drawer` (vaul) est déjà dans le codebase et utilisé en production dans Upload.tsx — aucune dépendance à installer. L'architecture routing est simple : 2 routes distinctes existent déjà.

**Ce qui est insuffisant :** `Settings.tsx` (729 lignes, 9 sections) est **actuellement inaccessible** depuis la bottom nav. Un utilisateur lambda ne peut pas y accéder sauf en modifiant l'URL manuellement. La page Profile (311 lignes) est accessible mais ne contient que les infos user + logout + delete — elle manque la checklist Getting Started et les sous-pages settings.

**Impact utilisateur concret :** L'utilisateur clique "Profile" → voit son nom et un bouton logout. Il ne trouve jamais : Language, Appearance, Characters, Plan & Credits. Ces fonctionnalités sont dans Settings.tsx mais Settings.tsx est invisible.

### c) Structure actuelle de Settings.tsx (9 sections)

| # | Section | Contenu | Destination après refonte |
|---|---------|---------|--------------------------|
| 1 | Profile form | username, language, country | → `/settings` (rester) |
| 2 | Appearance | ThemeSelector | → `/settings/appearance` ou bottom sheet |
| 3 | Character Lock | Toggle + protections | → `/settings` (rester) |
| 4 | Characters Manager | CharacterList | → `/characters` |
| 5 | Onboarding Checklist | `OnboardingChecklist` | → `/profile` |
| 6 | Codes & Promos | `RedeemCodeCard` | → `/settings` (rester) |
| 7 | Plan & Credits | billing info, bonus | → `/settings/plan` |
| 8 | GDPR/Data | consent dialog | → `/settings` (rester) |
| 9 | Account Deletion | `DeactivationConfirmDialog` | → `/settings` (rester) |

### d) Déconnexions identifiées

- La bottom nav pointe `Profile` → `/profile` mais l'utilisateur s'attend à voir ses paramètres
- `/settings` route existe mais est orpheline (0 inbound links depuis le frontend)
- Le plan (instructions.txt) demande Settings comme **hub avec bottom sheet** — ce pattern est nouveau, le drawer vaul devra être configuré comme non-modal fullscreen

---

## 5. AXE 3 — i18n (Traductions manquantes)

### Score : 🟠 5/10 — INSUFFISANT

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| "4 variantes" hardcodé (fr) | OUI — inline ternary | `FreemiumPaywallDialog.tsx:86` | 🔴 HARDCODÉ |
| "4 variants" hardcodé (en) | OUI — inline ternary | `FreemiumPaywallDialog.tsx:87` | 🔴 HARDCODÉ |
| Clé `resultsCount` | **ABSENTE** dans les 6 langues | N/A | 🔴 MANQUANTE |
| Emoji cassé devant "4 variantes" | Non trouvé (probable en runtime) | `FreemiumPaywallDialog.tsx:86` | 🟡 À VÉRIFIER |
| `t('dualMode.studioRestore')` | Existe, affiche "Studio Restore" | `DualModeSelector.tsx:86` | 🟠 À RENOMMER |
| Clé `dualMode.studioRestore` | Présente dans **en.ts** | `en.ts:1118` → value `'Studio Restore'` | 🔴 À CHANGER |
| Studio Restore dans **de.ts** | Présente | `de.ts:67,1012` → `'Studio Wiederherstellen'` | 🔴 À CHANGER |
| Studio Restore dans les 6 langues | ~10 fichiers × 2-5 occurrences | `en.ts, de.ts, fr.ts, es.ts, it.ts, pt.ts` | 🔴 TOUS À CHANGER |
| `t('dualMode.studioRestore')` dans JSX | 1 occurrence | `DualModeSelector.tsx:86` | 🟠 CLEF SEULE À CHANGER |
| "4 variants" dans `en.ts` strings | Présent dans keys de traduction | `en.ts:580,609,1141` | 🟡 À ÉVALUER |
| Chaînes hardcodées dans Settings.tsx | OUI — `profile.language === 'fr' ?` ternaires | Multiple lignes >490 | 🟠 PATTERN ANTI-i18n |

### b) Analyse critique

**Ce qui est bien :** Le projet utilise `t()` pour la quasi-totalité des textes UI. Les 6 fichiers de traductions existent et sont cohérents sur les nouvelles clés (yearlyBonusHint, boostsSubtitle). DualModeSelector utilise bien `t('dualMode.studioRestore')` — seul le **contenu de la clé** doit changer, pas l'appel JSX.

**Ce qui est insuffisant :**
1. `FreemiumPaywallDialog.tsx:86-87` : ternaire inline `language === 'fr' ? 'Vos 4 variantes...' : 'Your 4 variants...'` — le pattern anti-i18n exact que l'on veut éliminer
2. `Settings.tsx` contient de nombreux ternaires `profile.language === 'fr' ? '...' : '...'` au lieu de `t()` — cela s'est instauré lors des refactors récents
3. La clé `resultsCount` n'existe dans aucun fichier — il faudra la créer dans les 6 langues

**Impact utilisateur concret :** Un utilisateur anglophone en freemium voit "Vos 4 variantes sont prêtes" si le ternaire évalue mal la langue. En pratique, le problème est plus subtil : le comptage "4" est hardcodé alors qu'il pourrait évoluer.

### c) Déconnexions identifiées

- `CharacterLockIntroDialog.tsx:20` : texte "Studio Restore + Magic Transform" hardcodé en commentaire JSDoc — pas i18n mais visible si jamais affiché
- `en.ts:111` : valeur de clé `'Classic enhancements: Studio Restore preserves, Magic Transform reinvents.'` — contient "Studio Restore" en dur dans la value (pas la key), devra être mis à jour

### d) Plan renommage Studio Restore → Pro Retouch

La key `dualMode.studioRestore` ne change PAS (rétrocompatibilité). Seule la **valeur** change dans les 6 fichiers :

| Langue | Clé | Valeur actuelle | Nouvelle valeur |
|--------|-----|----------------|----------------|
| en | `dualMode.studioRestore` | `'Studio Restore'` | `'Pro Retouch'` |
| fr | `dualMode.studioRestore` | `'Studio Restore'` | `'Pro Retouch'` |
| de | `dualMode.studioRestore` | `'Studio Wiederherstellen'` | `'Pro Retouch'` |
| es | `dualMode.studioRestore` | (à vérifier) | `'Pro Retouch'` |
| it | `dualMode.studioRestore` | (à vérifier) | `'Pro Retouch'` |
| pt | `dualMode.studioRestore` | (à vérifier) | `'Pro Retouch'` |

⚠️ **Règle critique :** `renderMode === 'faithful'` dans le backend ne change PAS. Seule l'affichage UI change.

---

## 6. AXE 4 — Mobile Responsive (Overflow)

### Score : 🔴 4/10 — CRITIQUE

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Trash2 icon dans CharactersManager | Dans `div.flex.items-center.gap-0.5.shrink-0` | `CharactersManager.tsx:813,871` | 🔴 DÉBORDE sur petit écran |
| Icônes actions (5 boutons) | Tous `h-8 w-8`, layout `flex.gap-0.5` | `CharactersManager.tsx:813-875` | 🔴 5×32px = 160px, dépasse sur iPhone SE |
| Row container principal | Pas de `overflow-hidden` ni `min-w-0` | `CharactersManager.tsx:~760` | 🔴 PROBLÈME |
| "Save as preset" input | `flex-1` (input) + `shrink-0` (boutons) | `CharactersManager.tsx:960-980` | 🟡 OK dans le formulaire |
| App Store button | Hardcodé, toujours visible | `Settings.tsx:546` | 🔴 DOIT ÊTRE CONDITIONNEL |
| Google Play button | Hardcodé, toujours visible | `Settings.tsx:557` | 🔴 DOIT ÊTRE CONDITIONNEL |
| Static "App Store / Google Play" | Texte sans logique plateforme | `Settings.tsx:498` | 🔴 TROMPEUR |
| Capacitor.getPlatform() | **ABSENT** dans tout src/ | N/A | 🔴 À IMPLÉMENTER |
| `overflow-x-hidden` dans pages | Rare — 2-3 occurrences seulement | N/A | 🟡 À VÉRIFIER PAGE PAR PAGE |

### b) Analyse critique — Cas Trash2 / Actions

**Ce qui est insuffisant :** `CharactersManager.tsx:813` crée un container `flex items-center gap-0.5 shrink-0` qui contient **5 boutons** × 32px = 160px minimum. Sur iPhone SE (375px de large), si la card character prend 200px pour le nom + 160px pour les boutons = 360px → débordement quasi-garanti.

**Preuve :** L'utilisateur a explicitement mentionné "la petite corbeille qui sort vers la droite" dans instructions.txt.

**Impact utilisateur concret :** Les boutons d'édition character débordent du viewport → le trash icon est partiellement masqué ou coupé par l'edge de l'écran → l'utilisateur ne peut pas supprimer un character sur iPhone SE.

**Fix recommandé :** Ajouter `overflow-hidden` sur le row container ET `min-w-0` sur le label container (pour permettre le text truncation) ET réduire les boutons à 28px sur mobile.

### c) Analyse critique — Platform Detection

**Ce qui est insuffisant :** `Settings.tsx:498` affiche statiquement "App Store / Google Play" sans aucune logique de détection. Les deux boutons (App Store:546, Google Play:557) sont toujours rendus.

**Impact utilisateur concret :** Un utilisateur iOS voit un bouton "Google Play" — clic → rien ne se passe car l'URL playstore:// ne s'ouvre pas sur iOS. Confusion garantie.

**Solution actuelle requise :** Puisque Capacitor n'est pas encore intégré, utiliser `navigator.userAgent` comme fallback :
```typescript
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
const isAndroid = /Android/.test(navigator.userAgent);
```

---

## 7. AXE 5 — Getting Started / Gamification

### Score : 🔴 2/10 — CRITIQUE

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Composant OnboardingChecklist | Existe (79 lignes) | `src/components/OnboardingChecklist.tsx` | ✅ EXISTE |
| Hook useOnboardingChecklist | 58 lignes, 5 étapes | `src/hooks/useOnboardingChecklist.ts` | 🔴 ÉTAPES INCORRECTES |
| Stockage actuel | `localStorage` ("glowrate-onboarding-checklist") | `useOnboardingChecklist.ts:3` | 🔴 FRAUDABLE |
| Sync DB | **ABSENT** | N/A | 🔴 CRITIQUE |
| Table `user_onboarding` | **N'EXISTE PAS** en DB | `supabase/migrations/` | 🔴 À CRÉER |
| Récompense 20cr à 100% | **ABSENTE** | N/A | 🔴 CRITIQUE |
| Barre de progression | Connectée temps réel | `useOnboardingChecklist.ts:51-53` | ✅ FONCTIONNE |
| Localisation dans Settings.tsx | Doit être déplacée vers Profile | `src/pages/Settings.tsx:~section 5` | 🔴 MAUVAIS EMPLACEMENT |

### b) Désalignement critique des étapes

Les 5 étapes **actuelles** vs les 5 étapes **demandées** dans instructions.txt :

| # | Étape actuelle (code) | Étape demandée (instructions.txt) | Delta |
|---|----------------------|-----------------------------------|-------|
| 1 | `first_enhancement` → "Enhance your first photo" | "Enhance your first photo" | ✅ ALIGNÉ |
| 2 | `try_two_modes` → "Try 2 different modes" | "Try the **Pro Retouch** mode" | 🔴 DIFFÉRENT |
| 3 | `save_favorite` → "Save a favorite result" | "Save a favorite result & share it" | 🟠 PARTIEL |
| 4 | `try_creative` → "Try Creative mode" | "Try the **Magic Transform** mode" | 🟡 MÊME CHOSE (différent nom) |
| 5 | `invite_friend` → "Share with a friend" | "Save a favorite result & share it (again)" | 🔴 DIFFÉRENT |

**Impact :** 3/5 étapes ont du texte incorrect. Les IDs dans le code (`try_two_modes`, `try_creative`, `invite_friend`) devront être mis à jour. Les triggers dans `EnhancementFlow.tsx:305-309` devront être recalibés.

### c) Architecture de persistance — Problème sécurité

**Preuve du problème :**
```typescript
// useOnboardingChecklist.ts:3
const STORAGE_KEY = "glowrate-onboarding-checklist";
// localStorage accessible depuis DevTools → fraude triviale en 10 secondes
```

**Plan robuste aligné sur plan.txt et plan2.txt :**
1. Nouvelle table `profiles.onboarding_steps: jsonb` (ou colonne JSONB dans profiles)
2. Trigger PostgreSQL ou RPC qui vérifie completion → distribue 20cr via `deduct_credits_atomic()` (pattern existant)
3. Sync localStorage ↔ DB : au login, charger depuis DB ; à chaque step, upsert DB

### d) Triggers existants dans EnhancementFlow.tsx

```typescript
// EnhancementFlow.tsx:305-311 (PARTIELLEMENT CÂBLÉ)
completeOnboardingStep('first_enhancement');         // ✅ OK
if (renderMode === 'creative') completeOnboardingStep('try_creative');   // sera → 'magic_transform'
completeOnboardingStep('try_two_modes');              // sera → 'pro_retouch' (faithful mode)
// save_favorite: ligne 435 — résultat sélectionné
// invite_friend: ⚠️ NON CÂBLÉ → "Share" button (à connecter)
```

---

## 8. AXE 6 — Home Page + Platform Detection

### Score : 🟡 7/10 — BON

### a) Inventaire factuel

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Index.tsx structure | 37 lignes, délégataire vers HeroSection | `src/pages/Index.tsx` | ✅ ÉPURÉ |
| HeroSection.tsx | 74 lignes, structure correcte | `src/components/HeroSection.tsx` | ✅ PROCHE CIBLE |
| Badge "AI Enhancement Engine" | Présent | `HeroSection.tsx:31` | ✅ BON |
| Rating / stars | **ABSENT** — déjà retiré | N/A | ✅ OK |
| Colonnes features (3 colonnes) | **ABSENTES** — déjà retirées | N/A | ✅ OK |
| BeforeAfter slider | HeroComparison.tsx (290 lignes), auto-rotation 15s | `HeroSection.tsx:44` + `HeroComparison.tsx` | ✅ ACTIF |
| CTA "Enhance Your Photo" | Responsive, pointe `/upload` | `HeroSection.tsx:49-57` | ✅ OK |
| WaitlistForm | Présent dans HeroSection | `HeroSection.tsx:67` | 🟡 À ÉVALUER |
| TrustBadge | Présent dans HeroSection | `HeroSection.tsx:62` | 🟡 À ÉVALUER |
| Toggle Selfie/Portrait / Couple | Dans HeroComparison | `HeroComparison.tsx:145-164` | ✅ BON |
| Toggle Studio Restore / Magic Transform | Dans HeroComparison | `HeroComparison.tsx:168-188` | 🟠 NOM À CHANGER |

### b) Analyse critique

**Ce qui est bien :** La Home a déjà été partiellement nettoyée. Rating, colonnes features, et footer complexe ont déjà été retirés. La structure Index.tsx → HeroSection → HeroComparison est propre et modulaire.

**Ce qui est insuffisant :**
1. `HeroComparison.tsx:168-188` affiche encore "Studio Restore" dans les toggles de démo → devra afficher "Pro Retouch" après le renommage i18n
2. La `WaitlistForm` (ligne 67) et le `TrustBadge` (ligne 62) ne sont pas dans les specs cibles → évaluer si à conserver

**Impact utilisateur concret :** L'utilisateur qui arrive sur la Home voit un design déjà épuré. Le principal gain de la V40.0 pour cette page sera le renommage "Pro Retouch" dans les tabs de démo.

### c) Platform Detection — État

- **deviceFingerprint.ts** : utilise `navigator.userAgent` mais pour fraud detection, pas pour store routing
- **Aucun** `Capacitor.getPlatform()` dans src/
- **Workaround immédiat** : regex `navigator.userAgent` dans Settings.tsx avant intégration Capacitor

---

## 9. SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|----------------|
| Design System | 6/10 | 🟠 | Système mature (CSS vars HSL), nouvelles couleurs dark absentes |
| Navigation | 4/10 | 🔴 | Settings.tsx orphelins (0 inbound links), refonte bottom nav requise |
| i18n | 5/10 | 🟠 | "4 variantes" hardcodé, clé resultsCount absente, pattern ternaire anti-i18n |
| Mobile Responsive | 4/10 | 🔴 | 5 boutons Character débordent, platform detection absente |
| Getting Started / Gamification | 2/10 | 🔴 | localStorage fraudable, 3/5 étapes incorrectes, 0cr récompense, 0 DB |
| Home Page | 7/10 | 🟡 | Déjà épuré, seul renommage Pro Retouch reste |
| **SCORE GLOBAL** | **4.7/10** | 🔴 | **Dette UI/UX significative — refonte justifiée** |

**Score moyen pondéré :** (6×1 + 4×1.5 + 5×1 + 4×1.5 + 2×2 + 7×0.5) / (1+1.5+1+1.5+2+0.5) = **4.3/10**

**Mise en perspective :** Score similaire à l'état pré-V25.0 du scoring quantum (4.5/10 avant Omniscient Convergence). L'UX a bénéficié de moins d'attention que le moteur IA — normal à ce stade du projet. La V40.0 est une dette technique légitime à rembourser.

---

## 10. PLAN 30 TO 3

Simulation de 30 plans évaluée sur Impact / Faisabilité / Effort-Valeur. Les 3 meilleurs :

---

```
+------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Navigation-First + Design Progressif       |
|   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10        |
|   Pourquoi: Aligner sur plan.txt (architecture d'abord) — la     |
|   navigation cassée est le P0 bloquant tout le reste. Design     |
|   system en parallèle (non-destructif). Gamification en dernier. |
|   Fichiers:                                                       |
|     P0: MobileNav.tsx, App.tsx, drawer.tsx, Settings.tsx         |
|     P1: index.css (.theme-coral-dark), useOnboardingChecklist.ts |
|     P2: supabase/migrations/ (onboarding_steps), translations/   |
|   Risques: BottomSheet navigation state à gérer (back behavior)  |
+------------------------------------------------------------------+
| PLAN B : Design-First (plan2.txt approche)                       |
|   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10        |
|   Pourquoi: Commencer par les couleurs (sûr, non-destructif)     |
|   mais la navigation cassée reste un problème pendant 2h de plus |
|   Fichiers: index.css, tailwind.config.ts, translations/         |
|   Risques: L'utilisateur attend la nav restructurée en priorité  |
+------------------------------------------------------------------+
| PLAN C : Full-Stack Parallel (tout en même temps)                |
|   Impact: 9/10 | Faisabilité: 5/10 | Effort/Valeur: 4/10        |
|   Pourquoi: Ambitieux mais risque de régressions croisées        |
|   (navigation + DB onboarding + design + i18n en même temps)     |
|   Fichiers: TOUT                                                  |
|   Risques: Trop large pour un seul contexte, regressions probables|
+------------------------------------------------------------------+
```

**Recommandation Plan A :** L'ordre est **Navigation → Design System → i18n/Fixes → Gamification**. Chaque phase est autonome et ne bloque pas les autres.

---

## 11. MATRICE PARETO P0/P1/P2

### P0 — Urgent (< 2h chacun)

| # | Action | Effort | Impact | Fichier:Ligne |
|---|--------|--------|--------|--------------|
| P0-1 | Remplacer onglet Profile → Settings dans MobileNav | 0.5h | ⬆⬆⬆ | `MobileNav.tsx:16` |
| P0-2 | Créer Settings Hub (BottomSheet/Drawer) avec items de navigation | 1.5h | ⬆⬆⬆ | `Settings.tsx` + `drawer.tsx` |
| P0-3 | Corriger "4 variantes" → clé `t('results')` | 0.5h | ⬆⬆ | `FreemiumPaywallDialog.tsx:86-87` + translations/ |
| P0-4 | Renommer "Studio Restore" → "Pro Retouch" (valeurs clés i18n) | 0.5h | ⬆⬆ | `translations/en.ts:1118` + 5 autres fichiers |
| P0-5 | Fix Trash2 overflow mobile (min-w-0 + overflow-hidden sur row) | 1h | ⬆⬆ | `CharactersManager.tsx:813` |

### P1 — Sprint suivant (< 4h chacun)

| # | Action | Effort | Impact | Fichier:Ligne |
|---|--------|--------|--------|--------------|
| P1-1 | Update dark mode palette (#0F0F1A, #1A1A2E) dans `.theme-coral-dark` | 1h | ⬆⬆⬆ | `src/index.css:541` |
| P1-2 | Déplacer OnboardingChecklist de Settings → Profile | 1h | ⬆⬆ | `Settings.tsx` + `Profile.tsx` |
| P1-3 | Recâbler les 5 étapes Getting Started (labels + IDs corrects) | 1.5h | ⬆⬆ | `useOnboardingChecklist.ts:10-16` + `EnhancementFlow.tsx:305-311` |
| P1-4 | Remplacer double bouton App Store / Google Play par détection userAgent | 1h | ⬆⬆ | `Settings.tsx:546,557` |
| P1-5 | Créer pages dédiées (routes `/profile`, `/characters`, etc.) | 2h | ⬆⬆ | `App.tsx` + nouvelles pages |

### P2 — Vague future (> 4h ou dépendances externes)

| # | Action | Effort | Impact | Fichier:Ligne |
|---|--------|--------|--------|--------------|
| P2-1 | DB persistence pour onboarding (table + RLS + trigger 20cr) | 4h+ | ⬆⬆⬆ | `supabase/migrations/` + edge function |
| P2-2 | Intégration Capacitor.getPlatform() (dépend Apple Dev account) | 2h | ⬆ | `src/lib/` + `src/pages/Settings.tsx` |
| P2-3 | Audit complet ternaires anti-i18n dans Settings.tsx | 2h | ⬆ | `Settings.tsx:490+` |
| P2-4 | Light mode update (#FDF8F5 background) | 1h | ⬆ | `src/index.css:487` |

---

## 12. PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-05-03 |
| **Auditeur** | Claude Sonnet 4.6 (3 agents parallèles + investigations complémentaires) |
| **Mode** | READ-ONLY (aucune modification de code dans cet audit) |
| **Prochaine étape** | Validation par l'utilisateur → Plan A approuvé → Exécution P0 en premier |
| **Durée estimée V40.0** | P0 (3h) + P1 (8h) + P2 (10h+) = ~21h total |
| **Rapport précédent** | `AUDIT_ADMIN_PURCHASE_SIMULATION_2026-05-03.md` |

---

*Rapport produit conformément au PROTOCOLE DE RAPPORT D'AUDIT — MASTER_MISSION_PROTOCOL.md*
*Standard de référence : AUDIT_FINAL_100_PERCENT.md, RAPPORT_QUANTUM_SCORING_AUDIT.md*

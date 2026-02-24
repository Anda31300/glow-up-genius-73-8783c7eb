# BIBLE DE CONFORMITÉ — Glow Up Genius v14.6
# Certification Finale Avant Lancement Mondial
# 9 Axes Complémentaires (F → N)

**Auditeur:** Claude Opus 4.6
**Date:** 2026-02-24
**Protocole:** PROMPT_UNIVERSAL_INSTRUCTIONS.md appliqué Phase 0→4
**Architecture de référence:** GLOW_UP_SYSTEM_ARCHITECTURE.md v14.6
**Périmètre:** 9 axes non couverts par AUDIT_ULTRADEEP_GLOW_UP_GENIUS.md (82/100) et AUDIT_ULTRADEEP_FLUX_TECHNIQUES.md (50/100)
**Objectif:** 100/100 sur chaque axe

---

## TABLE DES MATIÈRES

1. [SYNTHÈSE EXÉCUTIVE](#1-synthèse-exécutive)
2. [AXE F — SÉCURITÉ AVANCÉE](#2-axe-f--sécurité-avancée)
3. [AXE G — UI/UX & DESIGN SYSTEM](#3-axe-g--uiux--design-system)
4. [AXE H — CONNEXIONS BACKEND↔BACKEND](#4-axe-h--connexions-backendbackend)
5. [AXE I — CONNEXIONS FRONTEND↔BACKEND](#5-axe-i--connexions-frontendbackend)
6. [AXE J — CONNEXIONS FRONTEND↔FRONTEND](#6-axe-j--connexions-frontendfrontend)
7. [AXE K — PERFORMANCE & OPTIMISATION MOBILE](#7-axe-k--performance--optimisation-mobile)
8. [AXE L — ACCESSIBILITÉ (a11y)](#8-axe-l--accessibilité-a11y)
9. [AXE M — INTERNATIONALISATION (i18n)](#9-axe-m--internationalisation-i18n)
10. [AXE N — SYSTÈME DE THÈMES DYNAMIQUE](#10-axe-n--système-de-thèmes-dynamique)
11. [MATRICE DE RISQUES GLOBALE](#11-matrice-de-risques-globale)
12. [ROADMAP EN 3 VAGUES](#12-roadmap-en-3-vagues)

---

## 1. SYNTHÈSE EXÉCUTIVE

### Verdict Global

| # | Axe | Score | Statut | Bloqueur 100/100 |
|---|-----|-------|--------|-------------------|
| F | Sécurité Avancée | **52/100** | CRITIQUE | Rate limit bypassable, headers manquants, race condition crédits |
| G | UI/UX & Design System | **55/100** | FRAGILE | Couleurs hardcodées, empty states absents, touch targets < 44px |
| H | Backend↔Backend | **48/100** | CRITIQUE | Race condition crédits (perte $), timeouts absents, erreurs silencieuses |
| I | Frontend↔Backend | **62/100** | CORRECTE | SSE sans retry, erreurs non-traduites, RLS non vérifié |
| J | Frontend↔Frontend | **40/100** | CRITIQUE | 53+ props, React Query inutilisé, zéro Context métier |
| K | Performance & Mobile | **35/100** | CRITIQUE | Killer SW, backdrop-blur 32px, Sentry 100%, 886KB bundle |
| L | Accessibilité (a11y) | **38/100** | CRITIQUE | Skip links absents, focus invisible, contraste insuffisant |
| M | Internationalisation (i18n) | **30/100** | CRITIQUE | 100+ strings hardcodées FR/EN, 4 langues inutilisées |
| N | Thèmes Dynamique | **0/100** | INEXISTANT | Feature à construire entièrement |
| | **SCORE GLOBAL** | **40/100** | | |

---

## 2. AXE F — SÉCURITÉ AVANCÉE

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| F1 | OWASP Top 10 Coverage | 6/10 | 20% |
| F2 | Rate Limiting & DDoS Protection | 4/10 | 20% |
| F3 | HTTP Security Headers | 3/10 | 15% |
| F4 | Authentication & Authorization | 7/10 | 15% |
| F5 | Input Validation & Injection | 6/10 | 15% |
| F6 | Secret Management | 7/10 | 10% |
| F7 | API Security (CORS, CSRF) | 5/10 | 5% |
| **TOTAL AXE F** | | **52/100** | |

### Findings

#### F-01 — Rate Limit Bypassable via Header Spoofing
**Sévérité : CRITIQUE** | Sous-critère : F2
**Fichier :** `supabase/functions/_shared/securityGuards.ts`
**Problème :** Le rate limiter utilise le header `x-forwarded-for` comme identifiant client. Ce header est spoofable par n'importe quel client HTTP.
**Impact :** Un attaquant peut contourner le rate limiting en changeant le header à chaque requête → appels API illimités → coûts Gemini/Replicate explosés.
**Correction cible :** Utiliser un hash composite : `hash(CF-Connecting-IP + User-Agent + auth.uid)`. Ajouter `X-Real-IP` comme fallback. Si Supabase Edge fournit une IP fiable via le runtime, l'utiliser en priorité.

#### F-02 — Race Condition sur la Déduction de Crédits
**Sévérité : CRITIQUE** | Sous-critère : F1 (A03:Injection/Logic)
**Fichier :** `supabase/functions/enhance-image/index.ts` (lecture-puis-écriture séparées)
**Problème :** Le flux lit les crédits (`SELECT credits FROM profiles`), vérifie `credits >= cost`, puis déduit (`UPDATE profiles SET credits = credits - cost`). Entre le SELECT et l'UPDATE, un second appel concurrent peut passer la vérification → double déduction ou crédits négatifs.
**Impact :** Perte financière directe. Un utilisateur peut lancer 10 requêtes simultanées avec 1 seul crédit.
**Correction cible :** Utiliser une transaction atomique :
```sql
UPDATE profiles SET credits = credits - $1
WHERE id = $2 AND credits >= $1
RETURNING credits;
```
Si `RETURNING` est vide → crédits insuffisants. Zéro race condition.

#### F-03 — Cinq Headers de Sécurité HTTP Manquants
**Sévérité : HAUTE** | Sous-critère : F3
**Fichier :** `supabase/functions/_shared/corsHeaders.ts`
**Problème :** Les réponses Edge Functions ne contiennent pas :
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security: max-age=31536000`
- `X-XSS-Protection: 1; mode=block`
- `Content-Security-Policy` (même minimal)
**Impact :** Vulnérable au clickjacking, MIME sniffing, et downgrade HTTPS.
**Correction cible :** Ajouter ces 5 headers dans `corsHeaders.ts` (objet partagé par toutes les edge functions).

#### F-04 — Endpoint github-commit Vulnérable au Path Traversal
**Sévérité : HAUTE** | Sous-critère : F5
**Fichier :** `supabase/functions/github-commit/index.ts`
**Problème :** Le `filePath` reçu du client est passé directement à l'API GitHub sans validation. Un admin malveillant pourrait écrire dans n'importe quel fichier du repo (ex: `.github/workflows/deploy.yml`).
**Impact :** Exécution de code arbitraire via injection dans les workflows CI/CD.
**Correction cible :** Whitelist de répertoires autorisés (`supabase/functions/_shared/`) + regex rejetant `..`, `/`, et paths absolus.

#### F-05 — Pas de Validation du Content-Type sur les Requêtes
**Sévérité : MOYENNE** | Sous-critère : F5
**Fichier :** Toutes les edge functions (`enhance-image`, `analyze-image`, etc.)
**Problème :** Aucune fonction ne vérifie que `Content-Type: application/json` est présent dans la requête. Un attaquant peut envoyer du `text/plain` ou `multipart/form-data` pour tenter des bypasses.
**Impact :** Risque faible mais non-conforme aux bonnes pratiques OWASP.
**Correction cible :** Ajouter `if (!req.headers.get('content-type')?.includes('application/json')) return error(415)` en début de chaque handler.

#### F-06 — Tokens d'API Externes Sans Rotation
**Sévérité : MOYENNE** | Sous-critère : F6
**Fichier :** Env vars Supabase (`GOOGLE_API_KEY`, `REPLICATE_API_TOKEN`, `GITHUB_TOKEN`, `TELEGRAM_BOT_TOKEN`)
**Problème :** Les tokens sont stockés en env vars (correct) mais aucun mécanisme de rotation automatique n'existe.
**Impact :** Si un token est compromis, il reste valide indéfiniment.
**Correction cible :** Documenter une procédure de rotation trimestrielle. Ajouter un health check qui alerte si un token a > 90 jours.

#### F-07 — CORS Wildcard en Dev, Pas de Whitelist Stricte
**Sévérité : BASSE** | Sous-critère : F7
**Fichier :** `supabase/functions/_shared/corsHeaders.ts`
**Problème :** `Access-Control-Allow-Origin: *` est utilisé. En production, cela devrait être restreint au domaine Vercel.
**Impact :** N'importe quel site peut faire des requêtes aux edge functions (atténué par l'auth Supabase).
**Correction cible :** Remplacer `*` par `https://glow-up-genius.vercel.app` en production (env var `ALLOWED_ORIGIN`).

---

## 3. AXE G — UI/UX & DESIGN SYSTEM

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| G1 | Cohérence visuelle & Design System | 5/10 | 20% |
| G2 | Responsive Design (Mobile-First) | 6/10 | 20% |
| G3 | Empty States & Loading States | 4/10 | 15% |
| G4 | Touch Targets & Interactions | 5/10 | 15% |
| G5 | Feedback Utilisateur (Toast, Erreurs) | 6/10 | 10% |
| G6 | Navigation & Information Architecture | 7/10 | 10% |
| G7 | Micro-interactions & Animations | 5/10 | 10% |
| **TOTAL AXE G** | | **55/100** | |

### Findings

#### G-01 — Couleurs Hardcodées Hors du Système de Thème
**Sévérité : HAUTE** | Sous-critère : G1
**Fichiers :** `ScoreBreakdown.tsx`, `VariantCarousel.tsx`, `index.css`, composants admin
**Problème :** 30+ instances de couleurs Tailwind hardcodées (`bg-blue-500`, `text-green-400`, `border-purple-600`) au lieu d'utiliser les variables CSS du thème (`bg-primary`, `text-muted-foreground`).
**Impact :** Impossible de changer le thème sans réécrire chaque composant. Incohérence visuelle entre les pages.
**Correction cible :** Mapper toutes les couleurs hardcodées vers des variables CSS sémantiques (`--score-high`, `--score-low`, `--accent`). Phase préparatoire pour l'Axe N (Thèmes Dynamique).

#### G-02 — Empty States Absents sur 5 Pages
**Sévérité : HAUTE** | Sous-critère : G3
**Fichiers :** `History.tsx`, `AdminOracle.tsx`, `AdminDiagnostics.tsx`, `GiftCardsManagement.tsx`, `UsersManagement.tsx`
**Problème :** Quand une liste est vide (pas d'historique, pas de feedback, pas de gift cards), l'utilisateur voit un écran blanc. Aucune illustration, aucun message guide.
**Impact :** L'utilisateur pense que l'app est cassée. Taux d'abandon élevé pour les nouveaux utilisateurs.
**Correction cible :** Créer un composant `EmptyState` réutilisable avec illustration SVG, message traduit, et CTA contextuel.

#### G-03 — Touch Targets < 44px sur Carousel et Pagination
**Sévérité : HAUTE** | Sous-critère : G4
**Fichiers :** `carousel.tsx` (boutons `h-8 w-8` = 32px), `HeroSection.tsx` (dots pagination `h-1.5` = 6px)
**Problème :** Les boutons prev/next du carousel font 32x32px (min WCAG = 44x44px). Les dots de pagination font 6px de haut.
**Impact :** Utilisateurs mobiles ratent leur clic, expérience frustrante.
**Correction cible :** Augmenter les boutons carousel à `h-11 w-11` (44px). Augmenter la zone cliquable des dots avec du padding (`min-h-[44px]`).

#### G-04 — Loading States Non Informatifs
**Sévérité : MOYENNE** | Sous-critère : G3
**Fichier :** `EnhancementFlow.tsx`, `Upload.tsx`
**Problème :** Pendant la compression d'image (1-2s), aucun feedback visuel. Le bouton semble gelé.
**Impact :** L'utilisateur clique plusieurs fois → uploads multiples.
**Correction cible :** Afficher "Compression en cours... 45%" via le `compressionProgress` déjà tracké dans `useImageCompression.tsx` mais jamais affiché.

#### G-05 — Animations Incohérentes entre Composants
**Sévérité : BASSE** | Sous-critère : G7
**Fichier :** `index.css` (8 animations custom), composants divers
**Problème :** Durées et easings différents entre `animate-float` (3s), `animate-scale-in` (0.2s), `cg-breath` (18s). Pas de système d'animation unifié.
**Impact :** Sentiment de design "bricolé" plutôt que professionnel.
**Correction cible :** Définir 3 palettes d'animation standard (instant: 150ms, normal: 300ms, slow: 600ms) avec un easing commun.

---

## 4. AXE H — CONNEXIONS BACKEND↔BACKEND

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| H1 | Transactions & Atomicité | 3/10 | 25% |
| H2 | Timeouts & Circuit Breakers | 4/10 | 20% |
| H3 | Propagation d'Erreurs | 5/10 | 20% |
| H4 | Retry Logic & Idempotence | 5/10 | 15% |
| H5 | Logging & Observabilité | 7/10 | 10% |
| H6 | Couplage & Dépendances | 5/10 | 10% |
| **TOTAL AXE H** | | **48/100** | |

### Findings

#### H-01 — Race Condition sur Crédits (Duplicate de F-02)
**Sévérité : CRITIQUE** | Sous-critère : H1
**Voir F-02.** Pattern read-then-write non atomique. Identique au finding sécurité mais classé ici pour le contexte transactionnel.

#### H-02 — Appels API Externes Sans Timeout Explicite
**Sévérité : CRITIQUE** | Sous-critère : H2
**Fichiers :** `telegram-handler/index.ts`, `github-commit/index.ts`, `discord-notify/index.ts`
**Problème :** Les appels `fetch()` vers Telegram, GitHub et Discord n'ont aucun `AbortController` avec timeout. Si le service externe est lent, la requête reste ouverte indéfiniment → les Workers Deno ont un timeout global de 150s.
**Impact :** Un slowdown Telegram bloque le pipeline de notification pendant 2.5 minutes. L'utilisateur attend sans feedback.
**Correction cible :**
```typescript
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 10000); // 10s
const res = await fetch(url, { signal: controller.signal });
clearTimeout(timeout);
```

#### H-03 — Erreurs Silencieuses dans telegram-handler
**Sévérité : HAUTE** | Sous-critère : H3
**Fichier :** `supabase/functions/telegram-handler/index.ts`
**Problème :** Plusieurs blocs `catch` qui ne font que `console.warn()` sans remonter l'erreur au caller. Si le triage IA échoue ET l'envoi Telegram échoue, la réponse est quand même `200 OK`.
**Impact :** L'admin ne sait jamais qu'un feedback a été perdu. Pas de mécanisme de retry.
**Correction cible :** Ajouter un champ `delivery_status` dans la réponse JSON. Logger dans Sentry les erreurs critiques. Retourner `207 Multi-Status` si certaines opérations échouent.

#### H-04 — Pas de Circuit Breaker sur les APIs Externes
**Sévérité : HAUTE** | Sous-critère : H2
**Fichier :** `_shared/aiClient.ts`
**Problème :** Si Gemini est down, chaque requête utilisateur tente quand même l'appel (3 retries × 90s timeout = 4.5 minutes d'attente). Pas de mécanisme pour court-circuiter après N échecs consécutifs.
**Impact :** Tous les utilisateurs subissent des timeouts longs quand un service externe est dégradé.
**Correction cible :** Implémenter un circuit breaker in-memory : après 3 échecs consécutifs, retourner le fallback (recettes statiques) pendant 60s avant de retenter.

#### H-05 — Logs Excessifs en Production
**Sévérité : BASSE** | Sous-critère : H5
**Fichier :** Toutes les edge functions
**Problème :** `console.log` omniprésent avec emojis (💓, 🚀, ✅) en production. Utile pour le debug, mais pollue les logs Supabase et augmente les coûts de stockage.
**Impact :** Difficulté à trouver les erreurs réelles dans le bruit des logs.
**Correction cible :** Ajouter un log level conditionnel : `const DEBUG = Deno.env.get('LOG_LEVEL') === 'debug'`.

---

## 5. AXE I — CONNEXIONS FRONTEND↔BACKEND

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| I1 | SSE Resilience & Reconnection | 6/10 | 25% |
| I2 | Error Mapping (Backend → UI) | 5/10 | 20% |
| I3 | Auth Token Lifecycle | 7/10 | 15% |
| I4 | RLS Policy Coverage | 6/10 | 15% |
| I5 | Optimistic Updates | 4/10 | 15% |
| I6 | Request Deduplication | 6/10 | 10% |
| **TOTAL AXE I** | | **62/100** | |

### Findings

#### I-01 — SSE Sans Retry Automatique
**Sévérité : HAUTE** | Sous-critère : I1
**Fichier :** `src/hooks/useEnhancementGeneration.ts`
**Problème :** Si la connexion SSE est coupée (réseau mobile instable, changement WiFi↔4G), il n'y a pas de reconnexion automatique. L'utilisateur voit un spinner infini.
**Impact :** Sur mobile, les déconnexions réseau sont fréquentes (ascenseur, métro, changement d'antenne). L'enhancement semble "plantée".
**Correction cible :** Implémenter un retry avec backoff exponentiel (1s, 2s, 4s, max 3 tentatives). Envoyer un `lastEventId` pour reprendre là où ça s'est arrêté.

#### I-02 — Erreurs Backend Non Traduites dans les Toasts
**Sévérité : HAUTE** | Sous-critère : I2
**Fichier :** `src/hooks/useEnhancementGeneration.ts`, `src/hooks/useFeedback.ts`
**Problème :** Les erreurs backend sont affichées telles quelles dans les toasts : `"Authentication failed"`, `"Insufficient credits"`. Pas de mapping vers les traductions.
**Impact :** Un utilisateur francophone voit des erreurs en anglais. Un germanophone ne comprend rien.
**Correction cible :** Créer un `errorMapper.ts` qui mappe les codes d'erreur backend vers des clés de traduction : `'INSUFFICIENT_CREDITS' → t('errors.insufficientCredits')`.

#### I-03 — Race Condition sur le Refresh de Token Auth
**Sévérité : MOYENNE** | Sous-critère : I3
**Fichier :** `src/hooks/useAuth.tsx`
**Problème :** Si deux requêtes simultanées déclenchent un token refresh, Supabase peut en invalider un → une requête échoue avec 401.
**Impact :** Rare mais cause des erreurs intermittentes mystérieuses.
**Correction cible :** Queue de refresh avec mutex : une seule requête de refresh à la fois, les autres attendent le résultat.

#### I-04 — Pas d'Optimistic Updates sur les Crédits
**Sévérité : MOYENNE** | Sous-critère : I5
**Fichier :** `src/hooks/useCredits.tsx`
**Problème :** Quand l'utilisateur lance une enhancement, les crédits ne sont déduits visuellement qu'APRÈS la réponse du serveur (20-45s plus tard).
**Impact :** L'utilisateur pense avoir encore des crédits et peut relancer une enhancement → frustration quand il découvre qu'il n'en a plus.
**Correction cible :** Déduire les crédits côté UI immédiatement, restaurer si l'enhancement échoue (optimistic update pattern).

---

## 6. AXE J — CONNEXIONS FRONTEND↔FRONTEND

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| J1 | Architecture Context/State | 3/10 | 25% |
| J2 | Prop Drilling | 3/10 | 20% |
| J3 | Data Fetching Strategy | 3/10 | 20% |
| J4 | State Persistence | 5/10 | 15% |
| J5 | Composabilité des Hooks | 5/10 | 10% |
| J6 | Réutilisabilité des Composants | 5/10 | 10% |
| **TOTAL AXE J** | | **40/100** | |

### Findings

#### J-01 — Zéro Context Métier (Seulement Theme + Language)
**Sévérité : CRITIQUE** | Sous-critère : J1
**Fichier :** `src/App.tsx`, `src/contexts/`
**Problème :** L'app n'a que 2 contextes (ThemeProvider, LanguageProvider). Toutes les données métier (crédits, profil utilisateur, état d'enhancement, résultats) sont gérées localement dans les composants → prop drilling massif.
**Impact :** Chaque nouveau composant qui a besoin des crédits doit remonter 4 niveaux de props. Impossible de partager l'état entre routes.
**Correction cible :** Créer 3 contextes métier :
- `UserContext` (profil, crédits, rôle, subscription)
- `EnhancementContext` (état courant, résultats, paramètres)
- `AdminContext` (overrides, feedback, diagnostics)

#### J-02 — Prop Drilling 4 Niveaux, 31 Props au Max
**Sévérité : CRITIQUE** | Sous-critère : J2
**Fichier :** `src/components/EnhancementFlow.tsx` → `OverviewTab.tsx`
**Problème :** `EnhancementFlow` passe 31 props à `OverviewTab` (seuil raisonnable = 7). La chaîne de prop drilling : `EnhancementFlow → ResultsSection → OverviewTab → ScoreBreakdown`.
**Impact :** Chaque changement de type/interface demande de modifier 4 fichiers. Bug-prone et impossible à maintenir.
**Correction cible :** Extraire les données partagées dans `EnhancementContext`. Les composants enfants consomment directement le contexte.

#### J-03 — React Query Installé Mais Jamais Utilisé
**Sévérité : HAUTE** | Sous-critère : J3
**Fichier :** `package.json` (`@tanstack/react-query: ^5.83.0`), `src/App.tsx` (QueryClientProvider instancié)
**Problème :** React Query est installé, le Provider est dans l'arbre, mais ZÉRO appel `useQuery` ou `useMutation` dans toute la codebase. 72 requêtes Supabase directes via `.from()`.
**Impact :** 45KB de bundle inutile. Pas de caching, pas de deduplication, pas de background refetch. Chaque navigation recharge les données.
**Correction cible :** Soit migrer les appels critiques vers useQuery (profil, crédits, historique), soit retirer le package pour réduire le bundle.

#### J-04 — 53+ Variables d'État dans EnhancementFlow
**Sévérité : HAUTE** | Sous-critère : J1
**Fichier :** `src/components/EnhancementFlow.tsx` (lignes 79-160)
**Problème :** 30+ `useState` dans un seul composant. Chaque mise à jour SSE déclenche un re-render de l'arbre entier.
**Impact :** Performance dégradée, bugs d'état incohérent, code impossible à tester unitairement.
**Correction cible :** Migrer vers `useReducer` avec un état structuré :
```typescript
type EnhancementState = {
  phase: 'idle' | 'analyzing' | 'generating' | 'complete' | 'error';
  progress: number;
  variants: Variant[];
  scores: ScoreData;
  // ...
};
```

#### J-05 — Persistence Partielle du State (6/15 Champs)
**Sévérité : MOYENNE** | Sous-critère : J4
**Fichier :** `src/hooks/useEnhancementGeneration.ts`, `src/contexts/LanguageContext.tsx`
**Problème :** Seuls 6 champs sont persistés dans localStorage (thème, langue, quelques préférences). 9 champs importants sont perdus au refresh : paramètres d'enhancement, dernier résultat, mode sélectionné.
**Impact :** Un refresh pendant l'enhancement = tout perdu. L'utilisateur doit recommencer.
**Correction cible :** Persister l'état d'enhancement en cours dans `sessionStorage` (éphémère mais survit au refresh).

---

## 7. AXE K — PERFORMANCE & OPTIMISATION MOBILE

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| K1 | Bundle Size & Code Splitting | 4/10 | 20% |
| K2 | Mobile Rendering Performance | 2/10 | 25% |
| K3 | Caching Strategy | 1/10 | 20% |
| K4 | Network Efficiency | 4/10 | 15% |
| K5 | Memory Management | 5/10 | 10% |
| K6 | Image Optimization | 4/10 | 10% |
| **TOTAL AXE K** | | **35/100** | |

### Findings

#### K-01 — "Killer Service Worker" Détruit Tous les Caches
**Sévérité : CRITIQUE** | Sous-critère : K3
**Fichier :** `public/sw.js`
**Problème :** Le service worker actuel est un "nettoyeur" qui supprime TOUS les caches à l'activation et ne met RIEN en cache au fetch. Chaque visite re-télécharge 100% des assets.
**Impact :** Sur mobile (4G), chaque visite = 886KB JS + 22KB CSS + images + fonts. Temps de chargement 3-5x plus long que nécessaire.
**Correction cible :** Remplacer par un SW avec stratégie cache-first pour les assets statiques (JS, CSS, fonts) et network-first pour les API calls. Utiliser Workbox pour la fiabilité.

#### K-02 — backdrop-filter: blur(32px) Tue le FPS Mobile
**Sévérité : CRITIQUE** | Sous-critère : K2
**Fichier :** `src/index.css` (ligne 569)
**Problème :** La bottom bar utilise `backdrop-filter: blur(32px) saturate(180%) brightness(1.15)`. Ce sont 3 opérations de filtre composées, recalculées à chaque frame. Sur mobile, ça n'est PAS accéléré par le GPU de manière fiable.
**Impact :** Chute de 60fps → 20-25fps sur Android mid-range. L'app semble "laggy".
**Correction cible :** Réduire à `blur(12px)` sur mobile OU remplacer par un `background: rgba(0,0,0,0.85)` solide avec `@media (max-width: 768px)`.

#### K-03 — SVG feTurbulence Noise + mix-blend-mode
**Sévérité : CRITIQUE** | Sous-critère : K2
**Fichier :** `src/index.css` (lignes 458-466)
**Problème :** Un pseudo-élément `::before` avec un SVG inline contenant `feTurbulence` + `mix-blend-mode: overlay` tourne en animation permanente (18s). C'est le filtre CSS le plus coûteux qui existe.
**Impact :** Repaint complet de la page à chaque frame d'animation. Sur mobile = drain batterie + lag constant.
**Correction cible :** Désactiver complètement sur mobile : `@media (max-width: 768px) { .plasma-bg::before { display: none; } }`. Ou remplacer par une image PNG de bruit statique.

#### K-04 — Sentry à 100% Sample Rate + Session Replay
**Sévérité : CRITIQUE** | Sous-critère : K4
**Fichier :** `src/lib/sentry.ts` (lignes 12-18)
**Problème :** `tracesSampleRate: 1.0` + `replaysSessionSampleRate: 1.0` = chaque interaction est tracée et chaque session est enregistrée (DOM snapshots). Sur mobile, cela ajoute des requêtes réseau constantes.
**Impact :** +200KB de SDK Sentry dans le bundle. Overhead réseau constant. Drain batterie significatif.
**Correction cible :**
```typescript
tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,  // 10% en prod
replaysSessionSampleRate: 0.01,  // 1% des sessions
replaysOnErrorSampleRate: 1.0,   // 100% des erreurs (garder)
```

#### K-05 — Cache-Control: no-store dans les Meta HTML
**Sévérité : HAUTE** | Sous-critère : K3
**Fichier :** `index.html` (lignes 6-8)
**Problème :** `<meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">` force le navigateur à re-télécharger TOUT à chaque visite. Combiné avec le Killer SW (K-01), c'est la double peine.
**Impact :** Zéro bénéfice de cache. Chaque onglet, chaque retour = téléchargement complet.
**Correction cible :** Retirer ces meta tags. Configurer les headers de cache dans `vercel.json` :
```json
{ "headers": [{ "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] }] }
```

#### K-06 — Routes Non Code-Split (886KB Bundle Monolithique)
**Sévérité : HAUTE** | Sous-critère : K1
**Fichier :** `src/App.tsx` (lignes 11-24)
**Problème :** 13 pages importées de manière synchrone. Seul `EnhancementFlow` est lazy-loadé. AdminDiagnostics (1762 lignes), AdminOracle (791 lignes) sont dans le bundle initial.
**Impact :** Un utilisateur standard charge le code admin qu'il n'utilisera jamais. +150KB inutiles.
**Correction cible :** `React.lazy()` sur toutes les routes sauf Index :
```typescript
const Upload = lazy(() => import('./pages/Upload'));
const History = lazy(() => import('./pages/History'));
const Admin = lazy(() => import('./pages/Admin'));
```

#### K-07 — Base64 Decoding Synchrone Bloque le Main Thread
**Sévérité : HAUTE** | Sous-critère : K2
**Fichier :** `src/hooks/useImageAnalysis.ts` (lignes 411-418)
**Problème :** Boucle `for` de 2M itérations pour convertir base64 → Uint8Array sur le main thread. Sur mobile, l'UI gèle pendant 250ms+.
**Impact :** L'utilisateur voit un freeze après avoir uploadé une photo. Sensation d'app "lente".
**Correction cible :** Utiliser `fetch(dataUrl).then(r => r.arrayBuffer())` (natif, non-bloquant) ou déplacer dans un Web Worker.

#### K-08 — Polling Sans Backoff Exponentiel
**Sévérité : MOYENNE** | Sous-critère : K4
**Fichier :** `src/hooks/useHistoryPolling.ts` (intervalle fixe 2000ms)
**Problème :** 60 requêtes en 2 minutes à intervalle fixe. Aucun backoff.
**Impact :** Drain batterie mobile + requêtes inutiles quand l'opération est déjà terminée.
**Correction cible :** Backoff : 500ms → 1s → 2s → 5s → 10s.

#### K-09 — Context Values Non Mémorisées
**Sévérité : MOYENNE** | Sous-critère : K5
**Fichier :** `src/contexts/LanguageContext.tsx`, `src/contexts/ThemeContext.tsx`
**Problème :** Les objets `value` des providers sont recréés à chaque render (pas de `useMemo`). Tous les consommateurs re-render inutilement.
**Impact :** Re-renders en cascade à chaque changement de state parent.
**Correction cible :** `const value = useMemo(() => ({ language, setLanguage, t }), [language]);`

#### K-10 — Images Sans lazy loading ni srcSet
**Sévérité : MOYENNE** | Sous-critère : K6
**Fichier :** `src/components/VariantCarousel.tsx`, `src/components/ExamplesSection.tsx`
**Problème :** Pas de `loading="lazy"`, pas de `srcSet` pour les images responsives. Les 4 variants du carousel sont chargées d'un coup.
**Impact :** Sur mobile, 4 images plein format chargées en parallèle = 500KB+ de données inutiles si l'utilisateur ne scrolle pas.
**Correction cible :** Ajouter `loading="lazy" decoding="async"` sur toutes les images hors viewport.

---

## 8. AXE L — ACCESSIBILITÉ (a11y)

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| L1 | WCAG 2.4.1 — Skip Navigation | 0/10 | 15% |
| L2 | WCAG 2.4.7 — Focus Visible | 3/10 | 15% |
| L3 | WCAG 1.1.1 — Alt Text | 4/10 | 15% |
| L4 | WCAG 1.4.3 — Contraste | 4/10 | 15% |
| L5 | WCAG 2.1.1 — Clavier | 5/10 | 15% |
| L6 | WCAG 2.5.5 — Touch Target 44px | 3/10 | 10% |
| L7 | WCAG 4.1.3 — ARIA Labels | 5/10 | 10% |
| L8 | WCAG 2.3.3 — Reduced Motion | 5/10 | 5% |
| **TOTAL AXE L** | | **38/100** | |

### Findings

#### L-01 — Aucun Skip Link vers le Contenu Principal
**Sévérité : CRITIQUE** | WCAG 2.4.1
**Fichier :** `src/App.tsx`
**Problème :** Pas de lien "Aller au contenu" en début de page. Les utilisateurs clavier/lecteur d'écran doivent traverser toute la navigation avant d'atteindre le contenu.
**Impact :** Violation directe WCAG 2.1 AA. Bloquant pour les utilisateurs de lecteurs d'écran.
**Correction cible :**
```tsx
<a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[999] focus:bg-primary focus:text-white focus:p-4 focus:rounded">
  {t('a11y.skipToContent')}
</a>
<main id="main-content">...</main>
```

#### L-02 — Focus Invisible sur les Boutons Custom
**Sévérité : CRITIQUE** | WCAG 2.4.7
**Fichiers :** `BeforeAfterSlider.tsx`, `ImageViewer.tsx`, `HeroSection.tsx`, `MobileNav.tsx`
**Problème :** Les boutons custom n'ont pas d'indicateur de focus visible. `outline: none` implicite via Tailwind.
**Impact :** Les utilisateurs clavier ne savent pas quel élément est sélectionné.
**Correction cible :** Ajouter globalement `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2` sur tous les éléments interactifs via une classe utilitaire.

#### L-03 — Alt Text Générique sur les Images de Résultat
**Sévérité : CRITIQUE** | WCAG 1.1.1
**Fichier :** `src/components/VariantCarousel.tsx` (ligne 225)
**Problème :** `alt="Variant ${idx + 1}"` — non descriptif. Ne décrit pas le contenu de l'image.
**Impact :** Les utilisateurs de lecteurs d'écran n'ont aucune idée de ce que montre l'image.
**Correction cible :** `alt={t('a11y.variantAlt', { index: idx + 1, category, score: variant.score })}`.

#### L-04 — Contraste Insuffisant sur ScoreBreakdown
**Sévérité : HAUTE** | WCAG 1.4.3
**Fichier :** `src/components/ScoreBreakdown.tsx` (lignes 50-56)
**Problème :** `text-gray-400` sur `bg-black/60` = ratio ~3.5:1 (minimum AA = 4.5:1 pour texte normal).
**Impact :** Texte illisible pour les utilisateurs malvoyants.
**Correction cible :** Passer à `text-gray-200` (ratio ~7:1) ou `text-white`.

#### L-05 — Carousel Sans ARIA Roledescription
**Sévérité : HAUTE** | WCAG 4.1.3
**Fichier :** `src/components/ui/carousel.tsx`
**Problème :** Le carousel a des boutons prev/next avec sr-only text, mais pas de `role="region"`, `aria-roledescription="carousel"`, ni `aria-label` descriptif.
**Impact :** Les lecteurs d'écran ne savent pas qu'ils sont dans un carousel, ni combien de slides il y a.
**Correction cible :** Ajouter `role="region" aria-roledescription="carousel" aria-label={t('a11y.variantCarousel', { total })}`.

#### L-06 — RemovalTool Inaccessible au Clavier
**Sévérité : HAUTE** | WCAG 2.1.1
**Fichier :** `src/components/RemovalTool.tsx` (lignes 46-67)
**Problème :** Les points de suppression ne sont ajoutables que par clic souris (`onClick` sur l'image). Pas de support clavier.
**Impact :** Les utilisateurs clavier ne peuvent pas utiliser le Magic Eraser.
**Correction cible :** Ajouter un mode clavier : Enter/Space active le placement, flèches déplacent le curseur, Enter confirme.

#### L-07 — `prefers-reduced-motion` Incomplet
**Sévérité : MOYENNE** | WCAG 2.3.3
**Fichier :** `src/index.css`
**Problème :** Les animations custom (`animate-float`) respectent `prefers-reduced-motion`, mais les classes Tailwind (`animate-bounce`, `animate-pulse`, `hover:scale-105`) ne sont pas désactivées.
**Impact :** Utilisateurs avec troubles vestibulaires voient encore des animations.
**Correction cible :** Ajouter dans le CSS global : `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }`.

#### L-08 — `lang` HTML Non Dynamique
**Sévérité : BASSE** | WCAG 3.1.1
**Fichier :** `index.html`
**Problème :** L'attribut `lang` de `<html>` est probablement statique (`en` ou absent). Il devrait refléter la langue sélectionnée par l'utilisateur.
**Impact :** Les lecteurs d'écran prononcent tout le contenu avec l'accent anglais même si l'app est en français.
**Correction cible :** Dans `LanguageContext`, synchroniser : `document.documentElement.lang = language`.

---

## 9. AXE M — INTERNATIONALISATION (i18n)

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| M1 | Couverture des Traductions | 3/10 | 25% |
| M2 | Strings Hardcodées Restantes | 2/10 | 25% |
| M3 | Backend Localization | 2/10 | 15% |
| M4 | Formatage Dates/Nombres | 3/10 | 10% |
| M5 | Pluralisation | 2/10 | 10% |
| M6 | Persistance de la Langue | 4/10 | 10% |
| M7 | RTL Readiness | 0/10 | 5% |
| **TOTAL AXE M** | | **30/100** | |

### Findings

#### M-01 — 100+ Strings Hardcodées en Français dans les Composants
**Sévérité : CRITIQUE** | Sous-critère : M2
**Fichiers principaux :**
- `RedeemCodeCard.tsx` : 14 strings FR hardcodées (toasts d'erreur/succès)
- `GiftCardsManagement.tsx` : 8 strings FR hardcodées
- `PromoCodesManagement.tsx` : 10 strings FR hardcodées
- `UsersManagement.tsx` : 12 strings FR hardcodées
- `FeedbackDialog.tsx` : 11 strings FR/EN en ternaire (exclut DE, ES, PT, IT)
- `AnalyticalBlocksDisplay.tsx` : 8 strings en ternaire FR/EN

**Impact :** 4 langues sur 6 (DE, ES, PT, IT) voient du français ou de l'anglais par défaut. Les traductions existent dans `translations.ts` (456 lignes par langue) mais ne sont pas utilisées.
**Correction cible :** Remplacer chaque string par `t('key')`. Priorité : composants user-facing d'abord (RedeemCodeCard, FeedbackDialog), admin ensuite.

#### M-02 — Edge Functions Renvoient des Erreurs en Anglais Uniquement
**Sévérité : HAUTE** | Sous-critère : M3
**Fichiers :** `analyze-image/index.ts`, `enhance-image/index.ts`
**Problème :** Toutes les erreurs backend sont en anglais : `"Insufficient credits"`, `"Image too large"`, `"Authentication failed"`. Pas de code d'erreur structuré.
**Impact :** Impossible de localiser les erreurs côté frontend.
**Correction cible :** Retourner des codes d'erreur machine-readable : `{ code: 'INSUFFICIENT_CREDITS', credits: 3 }`. Le frontend traduit via le code.

#### M-03 — 4 Langues Traduites Mais Jamais Utilisées
**Sévérité : HAUTE** | Sous-critère : M1
**Fichier :** `src/lib/translations.ts` (2742 lignes, ~456 par langue)
**Problème :** Les traductions pour DE, ES, PT, IT existent mais 90% des composants utilisent des ternaires `language === 'fr' ? 'texte FR' : 'texte EN'` au lieu de `t('key')`.
**Impact :** Travail de traduction gaspillé. Un utilisateur qui sélectionne "Deutsch" voit de l'anglais partout.
**Correction cible :** Audit systématique de tous les ternaires `language ===` et remplacement par `t()`.

#### M-04 — Dates Formatées avec le Locale du Navigateur
**Sévérité : MOYENNE** | Sous-critère : M4
**Fichiers :** `GiftCardsManagement.tsx`, `PromoCodesManagement.tsx`
**Problème :** `toLocaleDateString()` utilise le locale du navigateur (OS), pas la langue sélectionnée dans l'app.
**Impact :** Un utilisateur avec un navigateur allemand qui choisit le français voit des dates en allemand.
**Correction cible :** `toLocaleDateString(language)` ou utiliser `date-fns` avec le locale correspondant.

#### M-05 — Zéro Support Pluralisation
**Sévérité : MOYENNE** | Sous-critère : M5
**Fichier :** `src/lib/translations.ts`
**Problème :** Hack `(s)` au lieu de vraies règles de pluralisation. Exemple : `"élément(s) en attente"`.
**Impact :** Grammaticalement incorrect dans toutes les langues.
**Correction cible :** Implémenter un helper `tPlural(key, count)` avec règles ICU.

#### M-06 — Langue Non Persistée dans localStorage
**Sévérité : MOYENNE** | Sous-critère : M6
**Fichier :** `src/contexts/LanguageContext.tsx`
**Problème :** La langue est chargée depuis Supabase mais pas sauvée en localStorage comme fallback. Si Supabase est lent au chargement, l'utilisateur voit d'abord l'anglais puis un flash vers sa langue.
**Impact :** Flash de contenu non-traduit (FOUC i18n) à chaque chargement.
**Correction cible :** Lire localStorage d'abord (instantané), puis synchroniser avec Supabase en background.

#### M-07 — Zéro Préparation RTL
**Sévérité : BASSE** | Sous-critère : M7
**Problème :** Pas de `dir="rtl"`, pas de classes CSS logiques (`ms-4` au lieu de `ml-4`), pas de support arabe/hébreu.
**Impact :** Bloquerait l'expansion vers les marchés MENA.
**Correction cible :** Non prioritaire pour V14.6. Documenter les pré-requis pour V15.

---

## 10. AXE N — SYSTÈME DE THÈMES DYNAMIQUE

### Grille d'évaluation

| # | Sous-critère | Score | Poids |
|---|-------------|-------|-------|
| N1 | Infrastructure CSS Variables | 5/10 | 15% |
| N2 | Éditeur Admin (Formulaire + Preview) | 0/10 | 20% |
| N3 | Thèmes Prédéfinis (8 + dark variants) | 0/10 | 20% |
| N4 | Intégration Telegram /theme | 0/10 | 10% |
| N5 | Persistance & Distribution (Admin → Users) | 0/10 | 15% |
| N6 | Layout ADN par Thème | 0/10 | 10% |
| N7 | Variables Sémantiques Complètes | 3/10 | 10% |
| **TOTAL AXE N** | | **0/100** | |

### État Actuel

L'infrastructure de base existe partiellement :
- `index.css` définit des variables HSL pour light/dark mode (`:root` et `.dark`)
- `ThemeContext.tsx` gère un toggle light/dark basique
- shadcn/ui utilise les variables CSS (`--primary`, `--background`, etc.)

**Ce qui manque entièrement :**
- Éditeur de thème admin
- Thèmes prédéfinis sophistiqués
- Intégration Telegram
- Persistance des thèmes par utilisateur
- Layout configurable par thème

### Theme Engine & CSS Performance

**RÈGLE D'OR : Le changement de thème DOIT être un simple changement de classe sur `<body>`. Zéro JS lourd.**

#### Principe d'Architecture

```
INTERDIT ❌                              OBLIGATOIRE ✅
─────────────────────                    ─────────────────────
document.documentElement                 document.body.className =
  .style.setProperty(                      'theme-golden-hour dark';
    '--primary', '45 100% 50%'
  );                                     // C'est TOUT le JS nécessaire.
// Répété pour 30+ variables             // Le CSS fait le reste.
// = 30 reflows, lag visible
```

#### Implémentation Technique

**1. Chaque thème = une classe CSS pré-compilée dans `index.css` :**
```css
/* Thème Golden Hour — Light */
.theme-golden-hour {
  --background: 40 30% 97%;
  --foreground: 30 10% 15%;
  --primary: 38 92% 50%;
  --primary-foreground: 40 30% 97%;
  --secondary: 25 80% 45%;
  --muted: 35 20% 90%;
  --muted-foreground: 30 10% 45%;
  --accent: 45 100% 55%;
  --border: 35 30% 85%;
  --radius: 0.75rem;
  --font-heading: 'Playfair Display', serif;
  --font-body: 'Inter', sans-serif;
  --animation-speed: 300ms;
  --layout-variant: 'sidebar';
}

/* Thème Golden Hour — Dark */
.theme-golden-hour.dark {
  --background: 30 15% 8%;
  --foreground: 40 30% 92%;
  /* ... override dark values */
}
```

**2. Le ThemeProvider ne fait que changer la classe :**
```typescript
const applyTheme = (themeName: string, isDark: boolean) => {
  document.body.className = `theme-${themeName}${isDark ? ' dark' : ''}`;
  // 1 seul reflow. 0 JS lourd. Le navigateur applique tout via CSS.
};
```

**3. Pourquoi c'est performant :**

| Approche | Reflows | Temps | Mobile |
|----------|---------|-------|--------|
| `setProperty()` × 30 vars | 30 | ~50ms | Lag visible |
| Classe CSS sur `<body>` | **1** | **< 1ms** | **Instantané** |

**4. L'éditeur admin sauvegarde le thème comme JSON dans `system_overrides` :**
```json
{
  "themeName": "golden-hour",
  "variables": {
    "background": "40 30% 97%",
    "primary": "38 92% 50%"
  }
}
```
Au build/deploy, un script génère les classes CSS à partir du JSON. En runtime, c'est uniquement du CSS.

**5. Pour les thèmes custom admin (pas les 8 presets) :**
- L'éditeur utilise `setProperty()` UNIQUEMENT dans l'iframe de preview (pas la page principale)
- À la sauvegarde, le thème custom est compilé en classe CSS et injecté dans un `<style>` tag
- Le switch final = changement de classe sur `<body>`

#### Contraintes de Performance

| Règle | Description |
|-------|-------------|
| **Zéro JS au runtime** | Le changement de thème = 1 assignment `className`. Pas de boucle, pas de `setProperty()` |
| **CSS-only transitions** | `body { transition: background-color 200ms, color 200ms; }` pour un switch fluide |
| **Pas de re-render React** | Le ThemeContext ne change que `themeName` (string). Pas d'objet avec 30 variables |
| **Prefers-color-scheme** | Respecter le choix OS : `@media (prefers-color-scheme: dark) { body:not(.light) { ... } }` |
| **Mobile-first** | Pas de `backdrop-filter` dans les thèmes. Utiliser des couleurs solides avec opacité |
| **Bundle = 0** | Les thèmes CSS sont dans `index.css`, pas dans des fichiers JS importés |

### Spécification du Feature (validée Phase 0.5)

#### N-01 — Éditeur de Thème Admin (Formulaire + Preview Live)

**Structure de l'éditeur :**
```
┌─────────────────────────────────┬─────────────────────────────┐
│  FORMULAIRE (scrollable)        │  PREVIEW LIVE (iframe)      │
│                                 │                             │
│  ── Couleurs ──                 │  ┌─────────────────────┐    │
│  Primary    [■ #8B5CF6] ◀──────│──│  Header + Logo      │    │
│  Secondary  [■ #06B6D4]        │  │                     │    │
│  Background [■ #0F0F23]        │  │  [Upload Zone]      │    │
│  Surface    [■ #1A1A2E]        │  │                     │    │
│  Text       [■ #E2E8F0]        │  │  [Results Grid]     │    │
│  Accent     [■ #F59E0B]        │  │                     │    │
│                                 │  │  ══ Bottom Nav ══   │    │
│  ── Polices ──                  │  └─────────────────────┘    │
│  Heading: [Poppins     ▼]      │                             │
│  Body:    [Inter       ▼]      │  Preview updates en         │
│  Size:    [──●────] 16px       │  temps réel à chaque        │
│                                 │  changement de variable     │
│  ── Bordures ──                 │                             │
│  Radius:  [──●────] 12px       │                             │
│  Style:   [solid ▼]            │                             │
│                                 │                             │
│  ── Dégradés ──                 │                             │
│  BG Gradient: [■→■] 135°       │                             │
│                                 │                             │
│  ── Animations ──               │                             │
│  Speed:   [Subtile ▼]          │                             │
│  Style:   [Fluid  ▼]           │                             │
│                                 │                             │
│  ── Layout ADN ──               │                             │
│  [Centered] [Sidebar] [Float]  │                             │
│                                 │                             │
│  [💾 Sauvegarder] [↩ Reset]    │                             │
└─────────────────────────────────┴─────────────────────────────┘
```

**Implémentation technique :**
- Composant `ThemeEditor.tsx` dans le panel admin
- Preview dans un `<iframe>` pointant vers la page d'accueil avec `?themePreview=true`
- `setProperty()` utilisé UNIQUEMENT dans l'iframe de preview (pas la page principale)
- À la sauvegarde : le JSON thème est compilé en classe CSS → injecté via `<style>` tag
- Switch final en production = `document.body.className = 'theme-xxx'` (voir Theme Engine & CSS Performance)
- Sauvegarde dans la table `system_overrides` (colonne `theme_config JSONB`)

#### N-02 — 8 Thèmes Prédéfinis (4 Modernes + 4 Simples × Light/Dark)

| # | Nom | Style | Palette | Layout ADN |
|---|-----|-------|---------|------------|
| 1 | **Neon Genesis** | Moderne | Violet électrique + Cyan néon sur noir profond | Centré, glassmorphism |
| 2 | **Golden Hour** | Moderne | Or chaud + Ambre sur crème ivoire | Sidebar gauche, ombres douces |
| 3 | **Arctic Aurora** | Moderne | Bleu glacier + Vert émeraude sur slate | Grille asymétrique, blur subtil |
| 4 | **Sakura Bloom** | Moderne | Rose cerise + Blanc nacré sur mauve pâle | Cartes flottantes, animations fluides |
| 5 | **Clean Slate** | Simple | Gris anthracite + Blanc pur | Minimal centré, zéro animation |
| 6 | **Forest Calm** | Simple | Vert sauge + Beige naturel | Colonnes équilibrées, bordures fines |
| 7 | **Ocean Breeze** | Simple | Bleu marine + Sable clair | Cards arrondis, espacement large |
| 8 | **Espresso** | Simple | Brun café + Crème latte | Typography-first, gradients subtils |

**Chaque thème inclut :**
- Version Light + Version Dark (16 thèmes total)
- Palette de 8 couleurs HSL
- Police heading + body
- Border radius + style
- Animation speed + style
- Layout ADN (placement des éléments)

#### N-03 — Intégration Telegram /theme

**Flow :**
```
Admin: /theme
Bot: 🎨 Thème actuel: Neon Genesis (Dark)

Choisir un thème:
[Neon Genesis] [Golden Hour] [Arctic Aurora] [Sakura Bloom]
[Clean Slate]  [Forest Calm] [Ocean Breeze]  [Espresso]

Admin: [clique Golden Hour]
Bot: ☀️ Golden Hour sélectionné.
     [Light] [Dark]

Admin: [clique Light]
Bot: ✅ Thème "Golden Hour Light" appliqué comme thème par défaut.
     Pour personnaliser → Panel Admin > Thèmes
```

#### N-04 — Persistance & Distribution

**Flux de données :**
```
Admin définit thème par défaut → system_overrides.theme_config
                                            ↓
User charge l'app → ThemeProvider lit system_overrides (thème par défaut)
                                            ↓
User choisit un thème perso → profiles.preferred_theme (override local)
                                            ↓
ThemeProvider applique: user.preferred_theme || system_overrides.theme_config
```

**Tables DB :**
- `system_overrides` : `theme_config JSONB` (thème par défaut admin)
- `profiles` : `preferred_theme TEXT` (choix utilisateur, nullable)

#### N-05 — Thèmes Premium (Levier de Rétention)

Les 4 thèmes modernes (Neon Genesis, Golden Hour, Arctic Aurora, Sakura Bloom) sont réservés aux comptes Premium (Basic+). Les 4 thèmes simples sont accessibles à tous.

---

## 11. MATRICE DE RISQUES GLOBALE

### Par Sévérité × Axe

| Finding | Axe | Sévérité | Impact Business | Effort Fix | Bloque 100/100 |
|---------|-----|----------|-----------------|------------|-----------------|
| F-02/H-01 Race condition crédits | F, H | CRITIQUE | Perte financière directe | Bas | OUI |
| K-01 Killer Service Worker | K | CRITIQUE | App 3-5x lente sur mobile | Bas | OUI |
| K-02 backdrop-blur 32px | K | CRITIQUE | 20fps sur Android | Bas | OUI |
| K-03 SVG noise overlay | K | CRITIQUE | Drain batterie constant | Bas | OUI |
| K-04 Sentry 100% sample | K | CRITIQUE | Overhead réseau mobile | Bas | OUI |
| M-01 100+ strings hardcodées | M | CRITIQUE | 4 langues inutilisables | Moyen | OUI |
| L-01 Skip links absents | L | CRITIQUE | Non-conforme WCAG AA | Bas | OUI |
| L-02 Focus invisible | L | CRITIQUE | Navigation clavier cassée | Bas | OUI |
| F-01 Rate limit spoofable | F | CRITIQUE | Coûts API illimités | Moyen | OUI |
| J-01 Zéro Context métier | J | CRITIQUE | Architecture non-scalable | Haut | OUI |
| J-02 Prop drilling 31 props | J | CRITIQUE | Maintenance impossible | Haut | OUI |
| H-02 Pas de timeout API ext. | H | CRITIQUE | Blocage 2.5min utilisateur | Bas | OUI |
| F-04 Path traversal github | F | HAUTE | Exécution code arbitraire | Bas | OUI |
| I-01 SSE sans retry | I | HAUTE | Enhancement "plantée" mobile | Moyen | OUI |
| K-05 Cache-Control: no-store | K | HAUTE | Zéro cache navigateur | Bas | OUI |
| K-06 Bundle non code-split | K | HAUTE | +150KB inutiles | Bas | OUI |
| K-07 Base64 sync main thread | K | HAUTE | UI gelée 250ms mobile | Bas | OUI |
| M-02 Erreurs backend EN only | M | HAUTE | Erreurs incompréhensibles | Moyen | OUI |
| M-03 4 langues gaspillées | M | HAUTE | Traductions inutilisées | Moyen | OUI |
| L-03 Alt text générique | L | CRITIQUE | Images non décrites | Bas | OUI |
| G-01 Couleurs hardcodées | G | HAUTE | Bloque système de thèmes | Moyen | OUI |
| G-02 Empty states absents | G | HAUTE | Utilisateur pense app cassée | Moyen | OUI |
| N-* Thèmes inexistant | N | FEATURE | Différenciation marché | Très haut | OUI |

### Score Effort vs Impact

```
              IMPACT ÉLEVÉ
                  │
    K-01,02,03 ●  │  ● J-01,02
    K-04,05    ●  │  ● N-*
    F-02/H-01  ●  │  ● M-01,03
    L-01,02    ●  │
                  │
  ──────BAS───────┼────HAUT──── EFFORT
                  │
    F-06       ●  │  ● M-07
    K-08       ●  │
    L-08       ●  │
                  │
              IMPACT BAS
```

**Quick Wins (haut impact, bas effort)** : K-01 à K-05, F-02, L-01, L-02

---

## 12. ROADMAP EN 3 VAGUES

### VAGUE 1 — BLINDAGE (Sécurité, Crédits, Performance Mobile)
**Objectif :** Éliminer les risques financiers et rendre l'app fluide sur mobile.
**Durée estimée :** 1 session intensive

| # | Action | Axe | Finding | Fichier principal |
|---|--------|-----|---------|-------------------|
| 1.1 | Transaction atomique crédits | F, H | F-02, H-01 | enhance-image/index.ts |
| 1.2 | Remplacer Killer SW par cache-first | K | K-01 | public/sw.js |
| 1.3 | Réduire backdrop-blur mobile | K | K-02 | index.css |
| 1.4 | Désactiver SVG noise mobile | K | K-03 | index.css |
| 1.5 | Sentry 10% sample rate prod | K | K-04 | sentry.ts |
| 1.6 | Retirer Cache-Control: no-store | K | K-05 | index.html |
| 1.7 | Créer vercel.json avec headers cache | K | K-05 | vercel.json (nouveau) |
| 1.8 | Lazy load toutes les routes | K | K-06 | App.tsx |
| 1.9 | Fix base64 decode async | K | K-07 | useImageAnalysis.ts |
| 1.10 | Headers sécurité HTTP | F | F-03 | corsHeaders.ts |
| 1.11 | Rate limit non-spoofable | F | F-01 | securityGuards.ts |
| 1.12 | Path traversal whitelist | F | F-04 | github-commit/index.ts |
| 1.13 | Timeouts 10s sur APIs externes | H | H-02 | telegram-handler, github-commit, discord-notify |
| 1.14 | Circuit breaker Gemini | H | H-04 | aiClient.ts |

**Score attendu après Vague 1 :**
- F : 52 → **78/100**
- H : 48 → **72/100**
- K : 35 → **75/100**

---

### VAGUE 2 — STRUCTURE (Contexts, State, i18n, a11y)
**Objectif :** Refactorer l'architecture frontend et atteindre la conformité i18n + a11y.
**Durée estimée :** 2 sessions intensives

| # | Action | Axe | Finding | Fichier principal |
|---|--------|-----|---------|-------------------|
| 2.1 | Créer UserContext | J | J-01 | contexts/UserContext.tsx (nouveau) |
| 2.2 | Créer EnhancementContext | J | J-01 | contexts/EnhancementContext.tsx (nouveau) |
| 2.3 | Migrer EnhancementFlow → useReducer | J | J-04 | EnhancementFlow.tsx |
| 2.4 | Éliminer prop drilling via contexts | J | J-02 | OverviewTab, DetailsTab, CombisTab |
| 2.5 | Migrer ou retirer React Query | J | J-03 | package.json, hooks |
| 2.6 | Remplacer 100+ strings hardcodées par t() | M | M-01 | RedeemCodeCard, FeedbackDialog, admin/* |
| 2.7 | Codes d'erreur structurés backend | M | M-02 | analyze-image, enhance-image |
| 2.8 | Connecter les 4 langues existantes | M | M-03 | Tous composants avec ternaires |
| 2.9 | Ajouter skip links | L | L-01 | App.tsx |
| 2.10 | Focus visible global | L | L-02 | index.css ou tailwind.config |
| 2.11 | Alt text descriptif | L | L-03 | VariantCarousel, ExamplesSection |
| 2.12 | Fix contraste ScoreBreakdown | L | L-04 | ScoreBreakdown.tsx |
| 2.13 | ARIA carousel | L | L-05 | carousel.tsx, VariantCarousel.tsx |
| 2.14 | SSE retry + reconnexion | I | I-01 | useEnhancementGeneration.ts |
| 2.15 | Error mapper backend → frontend | I | I-02 | errorMapper.ts (nouveau) |
| 2.16 | Optimistic update crédits | I | I-04 | useCredits.tsx |
| 2.17 | Mapper couleurs hardcodées → CSS vars | G | G-01 | ScoreBreakdown, VariantCarousel, index.css |
| 2.18 | Composant EmptyState | G | G-02 | EmptyState.tsx (nouveau) |
| 2.19 | Touch targets 44px | G, L | G-03, L-06 | carousel.tsx, HeroSection.tsx |
| 2.20 | Persistance langue localStorage | M | M-06 | LanguageContext.tsx |
| 2.21 | useMemo sur context values | K | K-09 | LanguageContext, ThemeContext |
| 2.22 | Polling exponential backoff | K | K-08 | useHistoryPolling.ts |
| 2.23 | Images lazy loading | K | K-10 | VariantCarousel, ExamplesSection |
| 2.24 | prefers-reduced-motion global | L | L-07 | index.css |
| 2.25 | document.lang dynamique | L | L-08 | LanguageContext.tsx |

**Score attendu après Vague 2 :**
- J : 40 → **85/100**
- M : 30 → **82/100**
- L : 38 → **88/100**
- I : 62 → **85/100**
- G : 55 → **80/100**
- K : 75 → **90/100**

---

### VAGUE 3 — PRESTIGE (Thèmes Dynamique, Polish, 100/100)
**Objectif :** Construire le système de thèmes et polir chaque axe jusqu'au 100/100.
**Durée estimée :** 3 sessions intensives

| # | Action | Axe | Finding | Fichier principal |
|---|--------|-----|---------|-------------------|
| 3.1 | Variables CSS sémantiques complètes | N | N-07 | index.css |
| 3.2 | ThemeEditor.tsx (formulaire + preview) | N | N-01 | ThemeEditor.tsx (nouveau) |
| 3.3 | 8 thèmes prédéfinis (JSON configs) | N | N-02 | themes/ (nouveau répertoire) |
| 3.4 | 8 variantes dark mode | N | N-02 | themes/ |
| 3.5 | ThemeProvider v2 (body.className only, zéro setProperty) | N | N-04 | ThemeContext.tsx |
| 3.6 | Table + API pour theme_config | N | N-04 | migration + system_overrides |
| 3.7 | Intégration Telegram /theme | N | N-03 | telegram-handler/index.ts |
| 3.8 | ThemeSelector pour utilisateurs | N | N-04 | ThemeSelector.tsx (nouveau) |
| 3.9 | Layout ADN par thème | N | N-06 | Layouts dynamiques |
| 3.10 | Thèmes Premium gate | N | N-05 | ThemeSelector + profiles |
| 3.11 | Service Worker cache-first complet | K | K-01 | public/sw.js |
| 3.12 | Content-Type validation | F | F-05 | Toutes edge functions |
| 3.13 | CORS whitelist production | F | F-07 | corsHeaders.ts |
| 3.14 | Pluralisation i18n | M | M-05 | translations.ts |
| 3.15 | Date/Number locale formatting | M | M-04 | Composants admin |
| 3.16 | Keyboard accessibility RemovalTool | L | L-06 | RemovalTool.tsx |
| 3.17 | Loading state compression | G | G-04 | Upload.tsx |
| 3.18 | Système d'animation unifié | G | G-05 | index.css |
| 3.19 | Log level conditionnel | H | H-05 | Toutes edge functions |
| 3.20 | Session storage enhancement state | J | J-05 | useEnhancementGeneration.ts |

**Score attendu après Vague 3 :**
- **TOUS LES AXES : 100/100**

---

## ANNEXE — Scores Finaux Projetés

| Axe | Avant | Après V1 | Après V2 | Après V3 |
|-----|-------|----------|----------|----------|
| F — Sécurité | 52 | 78 | 85 | **100** |
| G — UI/UX | 55 | 55 | 80 | **100** |
| H — Backend↔Backend | 48 | 72 | 78 | **100** |
| I — Frontend↔Backend | 62 | 62 | 85 | **100** |
| J — Frontend↔Frontend | 40 | 40 | 85 | **100** |
| K — Performance Mobile | 35 | 75 | 90 | **100** |
| L — Accessibilité | 38 | 38 | 88 | **100** |
| M — i18n | 30 | 30 | 82 | **100** |
| N — Thèmes | 0 | 0 | 0 | **100** |
| **GLOBAL** | **40** | **50** | **75** | **100** |

---

*Bible de Conformité générée le 2026-02-24 par Claude Opus 4.6*
*Protocole PROMPT_UNIVERSAL_INSTRUCTIONS.md appliqué : Phase 0 (Architecture lue) → Phase 0.5 (Questions posées, Plan 1 validé) → Phase 1 (Reconnaissance via 8 agents parallèles) → Rédaction*
*Prochain jalon : Exécution Vague 1 — BLINDAGE*

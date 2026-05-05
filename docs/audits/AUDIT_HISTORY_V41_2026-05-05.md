# AUDIT ULTRA-DEEP — HISTORY PAGE (V41.0)
**Date :** 2026-05-05 | **Auditeur :** Claude Sonnet 4.6 | **Mode :** READ-ONLY + PARTIAL EXEC (session interrompue)  
**Scope :** `src/pages/History.tsx` (664 lignes post-édits partiels) + 6 fichiers de traduction + schéma DB  
**Méthodologie :** 2 agents parallèles d'exploration + grep ciblés + lecture directe sections critiques  
**Sources :** History.tsx (complète), migrations Supabase, scoringConstants.ts, DetailsTab.tsx patterns, translations/*.ts

---

## TABLE DES MATIÈRES

1. [AXE 1 — Data Layer & Query](#axe-1--data-layer--query)
2. [AXE 2 — UX & Layout](#axe-2--ux--layout)
3. [AXE 3 — Performance](#axe-3--performance)
4. [AXE 4 — i18n Coverage](#axe-4--i18n-coverage)
5. [AXE 5 — Sécurité](#axe-5--sécurité)
6. [AXE 6 — Fonctionnalités & Régressions](#axe-6--fonctionnalités--régressions)
7. [SYNTHÈSE GLOBALE — Scorecard](#synthèse-globale--scorecard)
8. [PLAN 30 TO 3](#plan-30-to-3)
9. [MATRICE PARETO P0/P1/P2](#matrice-pareto-p0p1p2)

---

## AXE 1 — DATA LAYER & QUERY

**Score : 7/10 🟡 BON**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| SELECT initial — champs principaux | ✅ | History.tsx:82 | id, created_at, image_url, category, sub_category, score_original, final_score, explanation, advice, chosen_improved_url, quantum_scores, all_generated_images, improved_images |
| `quantum_scores` dans SELECT | ✅ VALIDE | History.tsx:82 + migration:20260310_v2_quantum_scoring.sql:14 | Colonne JSONB réelle, `ADD COLUMN IF NOT EXISTS` confirmé |
| `all_generated_images` dans SELECT | ✅ FIXÉ | History.tsx:82 | Bug principal corrigé en session — était absent, variants jamais affichées |
| `improved_images` dans SELECT | ✅ FIXÉ | History.tsx:82 | Idem |
| Cohérence SELECT initial ↔ loadMore | ✅ | History.tsx:82 et 122 | Identiques (`replace_all: true` appliqué) |
| Filtre `user_id` | ✅ | History.tsx:83, 123 | `.eq("user_id", user!.id)` présent dans les deux queries |
| Gestion erreur query | ✅ | History.tsx:86 | `if (error) throw error;` → react-query catch |
| Pagination cursor-based | ✅ | History.tsx:115-136 | `.lt("created_at", cursor)` + append-only |
| PAGE_SIZE = 50 | ✅ | History.tsx:66 | Raisonnable avec les champs actuels |
| React Query staleTime | ✅ | History.tsx:78 | 30s — bon compromis |
| Isloading / isError state | ⚠️ | History.tsx:71 | `isLoading` géré, `isError` absent → pas d'état d'erreur UI si query échoue |
| `queryFn` avec throw sans `onError` | ⚠️ | History.tsx:75-88 | React Query v5 : throw dans queryFn = automatiquement `isError=true`, mais non affiché |

**Analyse :**  
Le bug principal — `all_generated_images` absent du SELECT — est corrigé. `quantum_scores` est valide (colonne DB réelle via migration `20260310_v2_quantum_scoring.sql:14`). La déconnexion restante : absence d'état d'erreur UI — si la query échoue silencieusement, l'utilisateur voit juste le skeleton indéfiniment.

**Pourquoi c'était bien :** L'architecture react-query avec cursor-based pagination est solide et scalable.  
**Pourquoi c'est insuffisant :** Pas d'`isError` branch dans le render — l'utilisateur ne sait pas si la page a chargé ou planté.

---

## AXE 2 — UX & LAYOUT

**Score : 8/10 🟡 BON**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Skeleton pendant loading | ✅ AJOUTÉ | History.tsx:258-278 | 3 cards skeleton avec layout md:flex-row — remplace spinner seul |
| Empty state — historique vide | ✅ | History.tsx:349-368 | Clock icon + t('history.empty') + description |
| Empty state — search sans résultat | ✅ | History.tsx:351-365 | Différencie search vs vide total |
| Layout card desktop | ✅ | History.tsx:431 | `flex-col md:flex-row gap-6` — responsive correct |
| Image originale affichée | ✅ | History.tsx:437-444 | Score overlay + border — propre |
| Image chosen_improved_url | ✅ | History.tsx:449-459 | Score overlay + delta vert si amélioration |
| Quantum Analysis display | ✅ CODE OK | History.tsx:503-553 | 4 barres couleur + 16 sub-scores — s'affiche si quantum_scores peuplé |
| Quantum Analysis — données disponibles ? | ⚠️ | DB state | `quantum_scores` NULL pour sessions antérieures à V18.0 → section invisible pour old data |
| Collapsible "Voir variantes" | ✅ FIXÉ | History.tsx:555-604 | Basé sur `all_generated_images\|\|improved_images` — fonctionnel après fix |
| Navigate → Before/After | ✅ | History.tsx:459 | `/before-after?id=${item.id}` |
| Bouton delete | ✅ AJOUTÉ | History.tsx:620-638 | Inline confirmation (2 boutons : confirm/cancel) — sans import AlertDialog |
| Date locale hardcodée fr-FR | ✅ FIXÉ | History.tsx:411, 607 | Remplacé par `dateLocale` (localeMap[language] ?? 'en-US') |

**Analyse :**  
L'UX est bonne dans l'ensemble. Le seul gap notable : le Quantum Analysis sera vide pour toutes les sessions créées avant V18.0 (quantum_scores = NULL). C'est attendu et documenté — pas un bug, mais l'utilisateur voit la section disparaître selon les sessions, ce qui peut créer de la confusion.

---

## AXE 3 — PERFORMANCE

**Score : 8/10 🟡 BON**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `loading="lazy"` sur toutes les images | ✅ | History.tsx:382, 439, 457, 584 | Complet |
| `decoding="async"` | ✅ | History.tsx:383, 440, 458, 585 | Complet |
| Lazy-load variants | ✅ | History.tsx:198-219 | On-demand via loadVariants() quand Collapsible ouvert |
| `all_generated_images` dans SELECT initial | ⚠️ | History.tsx:82 | Payload 50 sessions × ~8 URLs ≈ 150-200 KB JSON — acceptable |
| React Query cache | ✅ | History.tsx:75-88 | staleTime 30s, invalidateQueries sur sync |
| Cursor-based pagination | ✅ | History.tsx:115-136 | Scalable, append-only, cursor = `created_at` |
| No Base64 in SELECT | ✅ | History.tsx:82 | Seulement URLs, pas de payloads image bruts |

**Analyse :**  
Performance globalement solide. Le seul risque : inclure `all_generated_images` dans le SELECT initial gonfle légèrement le payload (toutes les sessions chargent leurs URLs variants d'emblée), mais c'est le prix de la correction du bug. Avec des URLs (pas du Base64), 150-200 KB pour 50 sessions est acceptable.

---

## AXE 4 — i18N COVERAGE

**Score : 3/10 🔴 CRITIQUE**

| Clé | en.ts | fr.ts | de.ts | es.ts | it.ts | pt.ts |
|-----|-------|-------|-------|-------|-------|-------|
| Clés existantes (avant session) | ✅ 22 | ✅ 22 | ✅ 22 | ✅ 22 | ✅ 22 | ✅ 22 |
| `searchPlaceholder` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `sortNewest/Oldest/BestScore/LowestScore` (4) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `searchNoResults` / `searchNoResultsFor` (2) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `loadMore` / `loading` (2) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `quantumTitle` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `delete` / `deleteConfirm` / `deleteCancel` / `deleteSuccess` / `deleteError` (5) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Couverture** | **36/36** | **22/36** | **22/36** | **22/36** | **22/36** | **22/36** |

**Déclencheur :** Session interrompue par l'utilisateur après ajout des clés dans en.ts seulement.

**Impact :** 5/6 langues affichent les clés brutes pour les 14 nouvelles clés :
- `history.searchPlaceholder` → affiché tel quel dans le champ de recherche
- `history.delete` → bouton "history.delete" non-traduit
- `history.sortNewest` → option select illisible
- `history.quantumTitle` → entête Quantum cassée

**Proof :** `grep -c "searchPlaceholder\|sortNewest\|deleteSuccess" src/lib/translations/fr.ts` → **0**

---

## AXE 5 — SÉCURITÉ

**Score : 8/10 🟡 BON**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `deleteItem` : double filtre id + user_id | ✅ | History.tsx:244 | `.eq('id', historyId).eq('user_id', user!.id)` — solide |
| `selectVariant` : filtre user_id absent | ⚠️ | History.tsx:221-236 | UPDATE par id uniquement → RLS-dépendant |
| SELECT : aucun champ sensible | ✅ | History.tsx:82 | Pas d'email, password, biometric_data |
| Auth guard avant query | ✅ | History.tsx:77 | `enabled: !!user` |
| Hard-delete RGPD conforme | ✅ | History.tsx:241-244 | Art. 17 conforme — suppression immédiate |

**Note :** `selectVariant` sans filtre `user_id` est une vulnérabilité théorique (RLS devrait bloquer), mais la défense en profondeur recommande l'ajout du filtre explicite.

---

## AXE 6 — FONCTIONNALITÉS & RÉGRESSIONS

**Score : 7/10 🟡 BON**

| Fonctionnalité | État | Fichier:Ligne | Verdict |
|---------------|------|---------------|---------|
| Affichage variants | ✅ FIXÉ | History.tsx:422-426 | `all_generated_images` dans SELECT → `hasVariants` fonctionne |
| Skeleton loading | ✅ AJOUTÉ | History.tsx:258-278 | 3 cards skeleton |
| Bouton delete + confirmation | ✅ AJOUTÉ | History.tsx:620-638 | Inline confirm/cancel sans AlertDialog |
| Date locale 6 langues | ✅ FIXÉ | History.tsx:411, 607 | `localeMap[language]` |
| Strings hardcodées restantes | ✅ 0 | History.tsx | `grep "language === 'fr'"` → 0 résultats |
| Navigate Before/After | ✅ | History.tsx:459 | Fonctionnel |
| Quantum Analysis (data conditionnelle) | ⚠️ | History.tsx:503-553 | Fonctionnel si `quantum_scores` peuplé — NULL pour sessions pre-V18 |
| Bouton Régénérer (re-upload) | ❌ ABSENT | History.tsx | Non implémenté |
| Bouton Partager | ❌ ABSENT | History.tsx | ReferralShare non importé |
| isError state affiché | ❌ ABSENT | History.tsx:71 | Si query échoue, spinner permanent |

---

## SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| **1. Data Layer** | 7/10 | 🟡 BON | Bug variants fixé, quantum_scores valide, isError manquant |
| **2. UX & Layout** | 8/10 | 🟡 BON | Skeleton + delete + date locale fixés |
| **3. Performance** | 8/10 | 🟡 BON | Lazy images + cursor pagination, payload ok |
| **4. i18n** | 3/10 | 🔴 CRITIQUE | 14 clés manquantes dans 5/6 langues — P0 |
| **5. Sécurité** | 8/10 | 🟡 BON | selectVariant sans user_id filter — mineur |
| **6. Fonctionnalités** | 7/10 | 🟡 BON | Core fixes faits, Régénérer/Partager absents |
| **GLOBAL** | **6.8/10** | 🟠 INSUFFISANT | Score bloqué par i18n P0 non complété |

**Score avant session :** ~4/10 (variants jamais affichées, spinner seul, strings hardcodées)  
**Score après completion complète estimé :** **8.5/10** (si i18n complété + isError + selectVariant fix)

---

## PLAN 30 TO 3

```
+---------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : "Compléter ce qui a été commencé"       |
|   Impact: 9/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10    |
|   Pourquoi: Les edits History.tsx sont corrects et complets.  |
|   Il manque uniquement les 14 clés i18n dans 5 fichiers +     |
|   2 fixes mineurs (isError state, selectVariant user_id)      |
|   Fichiers: fr.ts, de.ts, es.ts, it.ts, pt.ts, History.tsx   |
|   Risques: Aucun — ajout pur, zéro déconstruction            |
|   Effort: ~45 min                                             |
+---------------------------------------------------------------+
| PLAN B : "Régénérer + Partager (features supplémentaires)"    |
|   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 6/10     |
|   Ajouter bouton Régénérer (navigate /upload + imageUrl)      |
|   Ajouter ReferralShare compact sur chosen_improved_url        |
|   Effort: +1h30 sur Plan A                                    |
|   Risques: Faibles — navigate simple + composant existant     |
+---------------------------------------------------------------+
| PLAN C : "isError state + tests i18n coverage"                |
|   Impact: 5/10 | Faisabilité: 9/10 | Effort/Valeur: 7/10     |
|   Ajouter état d'erreur UI si query échoue                    |
|   Ajouter test i18n coverage automatique                      |
|   Effort: +45 min sur Plan A                                  |
|   Risques: Aucun — additionnel                                |
+---------------------------------------------------------------+
```

**Recommandation : Plan A en priorité absolue (P0 i18n bloquant), puis Plan C (robustesse), Plan B en backlog.**

---

## MATRICE PARETO P0/P1/P2

### P0 — Urgent, < 1h (bloquant utilisateur non-anglophone)

| # | Problème | Effort | Impact | Fichier:Ligne | Fix |
|---|----------|--------|--------|---------------|-----|
| 1 | 14 clés `history.*` manquantes dans fr/de/es/it/pt | 40 min | CRITIQUE | fr.ts:454, de.ts:413, es.ts:385, it.ts:390, pt.ts:390 | Ajouter les 14 clés dans le bloc `history:` existant de chaque fichier |

### P1 — Sprint actuel, < 2h (robustesse)

| # | Problème | Effort | Impact | Fichier:Ligne | Fix |
|---|----------|--------|--------|---------------|-----|
| 2 | `isError` state absent — spinner permanent si query échoue | 15 min | MOYEN | History.tsx:71 + render | Ajouter `isError` branch avec Card d'erreur + bouton retry |
| 3 | `selectVariant` sans filtre `user_id` | 5 min | FAIBLE | History.tsx:225 | `.eq('user_id', user!.id)` |

### P2 — Backlog

| # | Problème | Effort | Impact | Fix |
|---|----------|--------|--------|-----|
| 4 | Bouton Régénérer manquant | 30 min | MOYEN | navigate('/upload', { state: { imageUrl } }) |
| 5 | Bouton Partager absent | 30 min | FAIBLE | `<ReferralShare compact imageUrl={chosen_improved_url} />` |
| 6 | Quantum Analysis invisible pour sessions pre-V18 | Backend requis | MOYEN | Backfill quantum_scores ou message "Analyze again" |

---

## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-05-05 |
| **Auditeur** | Claude Sonnet 4.6 |
| **Mode** | PARTIAL EXEC (session interrompue — History.tsx modifié, i18n incomplète) |
| **État actuel** | History.tsx : 664 lignes, tous les fixes code faits. i18n : en.ts complet, fr/de/es/it/pt : 14 clés manquantes chacun |
| **Prochaine étape recommandée** | Exécuter P0 (compléter i18n 5 fichiers) → P1 (isError + selectVariant) → commit → post-resolution vérification |

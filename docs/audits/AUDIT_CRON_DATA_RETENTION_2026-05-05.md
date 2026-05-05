# AUDIT — CRON Data Retention (P2)
**Date :** 2026-05-05 | **Auteur :** Claude | **Scope :** Sprint P2 purge automatique RGPD
**Méthodologie :** Graphify → Grep migrations → Read ±30 lignes. Mode READ-ONLY.

---

## Table des Matières
- [Axe 1 — Infrastructure pg_cron](#axe-1)
- [Axe 2 — last_active_at + trigger](#axe-2)
- [Axe 3 — Fonctions purge](#axe-3)
- [Axe 4 — Sécurité Premium / garde-fous](#axe-4)
- [Synthèse & Plan 30 TO 3](#synthese)
- [Pareto P0/P1/P2](#pareto)

---

## Axe 1 — Infrastructure pg_cron {#axe-1}
**Score : 8/10 ✅**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| pg_cron utilisé dans le projet | ✅ | `20260502002.sql:34`, `20260503003.sql:89` | Pattern établi |
| Pattern conditionnel (cron schema check) | ✅ | `20260502002.sql:34` — `information_schema.schemata WHERE schema_name='cron'` | À copier |
| `WHERE NOT EXISTS (cron.job WHERE jobname=...)` | ✅ | `20260502002.sql:47` | Idempotence garantie |
| `CREATE EXTENSION IF NOT EXISTS pg_cron` (plan2.txt) | ❌ DIVERGENCE | plan2.txt — NOT le pattern projet | Utiliser pattern conditionnel |
| cleanup-stale-character-photos | ✅ | `supabase/functions/cleanup-stale-character-photos/index.ts:18` | Précédent Edge+cron |

**Critique :** plan2.txt utilise `CREATE EXTENSION IF NOT EXISTS pg_cron` — invalide sur Supabase géré (extension activée par Supabase, pas par le tenant). Le projet utilise déjà `IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron')`. **Utiliser ce pattern.**

---

## Axe 2 — last_active_at + trigger {#axe-2}
**Score : 0/10 ⛔ (absent)**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Colonne `last_active_at` dans profiles | ❌ | - | À créer |
| Trigger `update_last_active_at` sur history INSERT | ❌ | - | À créer |
| Initialisation pour users existants | ❌ | - | `DEFAULT NOW()` = acceptable MVP |
| Mise à jour au login | ❌ | plan2.txt PC2 | À faire via enhance-image (P1.5) |

**Impact utilisateur :** Sans `last_active_at`, le cron est aveugle — il ne peut pas distinguer un user actif d'un inactif. Colonne critique pour tout le système de rétention.

---

## Axe 3 — Fonctions purge {#axe-3}
**Score : 0/10 ⛔ (absent)**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| `purge_expired_history()` SECURITY DEFINER | ❌ | - | À créer |
| `run_scheduled_purge()` avec audit log | ❌ | - | À créer |
| `data_purge_audit` table | ❌ | - | À créer |
| Soft-delete `marked_for_deletion_at` (plan.txt PC5) | ❌ | plan.txt PC5 | NON implémenté dans plan2.txt |
| Grace buffer (+7j) comme alternative légère | ❌ | - | À évaluer |

**Cross-check chosen_improved_url :** présent en `history:54` → détection "sessions abandonnées" (`chosen_improved_url IS NULL`) valide.

---

## Axe 4 — Sécurité Premium / garde-fous {#axe-4}
**Score : 3/10 🔴**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|--------------|---------|
| Enum `subscription_status` complet | ✅ | `20250930090212.sql:3` — freemium,basic,standard,pro,ultra,inactive | Connu |
| Guard `NOT IN ('basic','standard','pro','ultra')` | ❌ | plan2.txt dit exclusion, mais `ultra` absent de sa liste | DIVERGENCE |
| NULL dans IN clause (plan2.txt bug) | ❌ | `WHERE p.subscription_status IN ('freemium', 'inactive', NULL)` | SQL invalide |

**Bug plan2.txt ligne 124 :** `NULL` dans une clause `IN` est ignoré par SQL. La condition doit être `(subscription_status IN ('freemium', 'inactive') OR subscription_status IS NULL)`.

---

## Synthèse & Plan 30 TO 3 {#synthese}

| Axe | Score | Status |
|-----|-------|--------|
| Infrastructure pg_cron | 8/10 | ✅ Pattern existant à copier |
| last_active_at + trigger | 0/10 | ⛔ À créer |
| Fonctions purge | 0/10 | ⛔ À créer |
| Sécurité Premium | 3/10 | 🔴 2 bugs plan2.txt à corriger |

```
+-----------------------------------------------------------+
| PLAN A (RECOMMANDÉ) — Migration SQL pure, pattern projet  |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10 |
|   1 migration SQL:                                        |
|   - last_active_at + trigger history INSERT               |
|   - purge_expired_history() SECURITY DEFINER corrigée    |
|   - run_scheduled_purge() + data_purge_audit             |
|   - cron.schedule conditionnel (pattern projet)           |
|   - Grace buffer +7j au lieu de soft-delete              |
|   Fichiers: 1 migration, 1 edge function update optionnel |
+-----------------------------------------------------------+
| PLAN B — Soft-delete complet (marked_for_deletion_at)     |
|   Impact: 9/10 | Faisabilité: 6/10 | Effort/Valeur: 6/10 |
|   Ajoute colonne + 2 jobs cron (marque puis purge à J+7)  |
|   Plus safe, beaucoup plus complexe.                      |
+-----------------------------------------------------------+
| PLAN C — Edge Function + pg_cron trigger (hybride)        |
|   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10 |
|   pg_cron appelle une Edge Function qui purge. Plus de    |
|   flexibilité mais cold start, timeouts, coût.            |
+-----------------------------------------------------------+
```

**Recommandation : Plan A** — SQL pur, pattern projet, corrections des 2 bugs plan2.txt.

---

## Matrice Pareto P0/P1/P2 {#pareto}

### P0 — Ce sprint (< 3h)
| # | Action | Effort | Impact |
|---|--------|--------|--------|
| 1 | Migration : `last_active_at` + trigger + purge + cron | 2h | Critique — active tout le système |
| 2 | Corriger 2 bugs plan2.txt (NULL in IN, ultra manquant, CREATE EXTENSION) | 0 | Bloquant sans correction |

### P1 — Optionnel ce sprint
| # | Action | Effort | Impact |
|---|--------|--------|--------|
| 1 | Mettre à jour `last_active_at` dans `enhance-image/index.ts` au moment génération | 30min | Moyen — améliore précision inactivité |

### P2 — Sprint suivant
| # | Action | Effort | Impact |
|---|--------|--------|--------|
| 1 | Soft-delete complet si besoin rollback | 4h | Faible pour MVP |
| 2 | `content_reports CASCADE` décision admin | 30min | Admin-side uniquement |

---

*Date : 2026-05-05 | Auditeur : Claude | Mode : READ-ONLY → EXECUTION après approbation*

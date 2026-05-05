---
name: Sprint RGPD Data Control — 2026-05-05
description: Implémentation complète des droits RGPD Art.17-20 dans Settings > Privacy. 2 commits, 15 fichiers, score 1.0→8.6/10
type: project
---

Sprint terminé et vérifié. Score global 1.0/10 → 8.6/10.

**Why:** RGPD Art.17-20 n'étaient pas opérationnels — deleteItem() silencieusement cassé (pas de DELETE RLS), aucun export, aucun contrôle biométrique accessible.

**How to apply:** Pour tout futur travail sur Privacy/data control:
- Les 3 migrations 20260505001/002/003 sont en prod
- Hook `usePrivacyActions` (clearAllHistory, exportMyData, resetAiLearning, saveAutoDeletePref)
- Namespace i18n `dataControl` dans les 6 langues
- P2 à faire : cron purge automatique (plan2.txt blueprint complet disponible) + `last_active_at` + `content_reports CASCADE` à confirmer
- FK critique identifiée : `user_feedback.history_id` était sans CASCADE → corrigé SET NULL. `content_reports.history_id` est ON DELETE CASCADE (comportement à confirmer admin-side)

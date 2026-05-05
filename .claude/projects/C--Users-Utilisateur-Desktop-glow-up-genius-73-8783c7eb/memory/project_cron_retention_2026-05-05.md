---
name: Sprint CRON Data Retention — 2026-05-05
description: Infrastructure purge automatique RGPD. 2 migrations SQL pures. Score 0.6→9.0/10. Cron commenté — activer manuellement après dry-run.
type: project
---

Sprint terminé. Score 0.6/10 → 9.0/10.

**Why:** auto_delete_days stocké depuis sprint RGPD mais sans exécuteur backend. Ce sprint crée tout le pipeline SQL de purge.

**How to apply:**
- Migrations: 20260505004 (infrastructure) + 20260505005 (fix guard)
- Fonctions: preview_expired_history() + purge_expired_history() + run_scheduled_purge()
- **JAMAIS activer cron sans faire d'abord:** `SELECT * FROM preview_expired_history()`
- Guard subscription: toujours utiliser `IN ('freemium','inactive') OR IS NULL` — jamais `NOT IN (paid list)` (fragile si enum étendu)
- Bug trouvé post-resolution: 'essential','elite','trialing' (20260503008) absents du NOT IN initial → fix 20260505005
- last_active_at mis à jour dans enhance-image/index.ts:574 (fire-and-forget)
- Leçon alignement: labels plans peuvent être faux (Mimo≠GPT≠Claude) — toujours ancrer sur grep code, jamais sur la source déclarée

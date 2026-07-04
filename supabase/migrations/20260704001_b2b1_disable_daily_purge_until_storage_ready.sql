-- ═══════════════════════════════════════════════════════════════════════════
-- B2B1-SAFE (2026-07-04) — Retention pre-flight
-- ═══════════════════════════════════════════════════════════════════════════
--
-- 1. UNSCHEDULE daily-data-purge (intentionnel, jusqu'à B2B3)
--    Constat runtime (2026-07-04) :
--      - le job 'daily-data-purge' a été schedulé HORS migrations (dashboard),
--        commande = SELECT public.run_scheduled_purge(), cron '0 4 * * *' ;
--      - 60/60 exécutions en échec : purge_expired_history() contient un bug
--        SQL « column reference "user_id" is ambiguous » (variable PL/pgSQL vs
--        colonne) — data_purge_audit est vide, AUCUNE purge n'a jamais eu lieu ;
--      - purge_expired_history() est DB-ONLY : si le bug était corrigé sans
--        ramasseur Storage, chaque row history supprimée orphelinerait
--        generated-images/{historyId}/* (variants + identity/bio outputs).
--    → Le job reste désactivé tant que purge-storage (B2B2) n'existe pas et
--      que la fonction n'est pas corrigée (B2B3).
--
--    ROLLBACK (re-schedule, à n'exécuter qu'en B2B3) :
--      SELECT cron.schedule('daily-data-purge', '0 4 * * *',
--        $$SELECT public.run_scheduled_purge()$$);
--
--    DRY-RUN MANUEL (lecture seule, recommandé avant B2B3) :
--      SELECT * FROM preview_expired_history();
--    Ne PAS exécuter purge_expired_history() manuellement.
--
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron') THEN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'daily-data-purge') THEN
      PERFORM cron.unschedule('daily-data-purge');
      RAISE NOTICE 'B2B1: daily-data-purge unscheduled (disabled until B2B3 — DB-only purge would orphan Storage)';
    ELSE
      RAISE NOTICE 'B2B1: daily-data-purge not scheduled — nothing to do';
    END IF;
  ELSE
    RAISE NOTICE 'B2B1: pg_cron schema absent — nothing to do';
  END IF;
END;
$$;

-- ═══════════════════════════════════════════════════════════════════════════
-- 2. glowrate-character-stale-cleanup — NON SCHEDULÉ (préconditions absentes)
-- ═══════════════════════════════════════════════════════════════════════════
--
-- Ce job nettoierait les photos de référence Character Lock inactives
-- (edge function cleanup-stale-character-photos : seuil 90j + >=20 photos,
-- purge Storage character-photos + reset DB, PRÉSERVE markers/style_matrix).
-- Il ne touche PAS generated-images et n'active PAS daily-data-purge.
--
-- PRÉCONDITIONS VÉRIFIÉES EN PROD LE 2026-07-04 — TOUTES ABSENTES :
--   [ ] extension pg_net : DÉSACTIVÉE (net.http_post impossible)
--   [ ] setting app.supabase_url : NULL
--   [ ] setting app.cron_secret : ABSENT
--   [ ] secret edge CRON_SECRET : non vérifiable depuis le repo
-- Scheduler maintenant créerait un job en échec permanent (401/erreur setting).
--
-- POUR ACTIVER (B2B1-bis, après configuration dashboard) :
--   1. Dashboard → Database → Extensions → activer pg_net
--   2. SQL : ALTER DATABASE postgres SET app.supabase_url = 'https://<ref>.supabase.co';
--            ALTER DATABASE postgres SET app.cron_secret  = '<valeur>';
--   3. Dashboard → Edge Functions → Secrets → CRON_SECRET = même valeur
--   4. Décommenter le bloc ci-dessous dans une nouvelle migration.
--
-- ROLLBACK : SELECT cron.unschedule('glowrate-character-stale-cleanup');
--
-- DO $$
-- BEGIN
--   IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'cron')
--      AND EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_net') THEN
--     PERFORM cron.schedule('glowrate-character-stale-cleanup', '0 3 * * 1',
--       $sql$SELECT net.http_post(
--         url := current_setting('app.supabase_url') || '/functions/v1/cleanup-stale-character-photos',
--         headers := jsonb_build_object(
--           'Content-Type', 'application/json',
--           'x-cron-secret', current_setting('app.cron_secret')
--         ),
--         body := '{"source":"pg_cron","job":"glowrate-character-stale-cleanup"}'::jsonb
--       )$sql$
--     ) WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'glowrate-character-stale-cleanup');
--   END IF;
-- END;
-- $$;

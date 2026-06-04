# ROLLBACK PLAN — GlowRate Launch
**Version 1.0 — 2026-06-04**

> Objectif : réagir en < 5 minutes sur n'importe quel incident au lancement.
> Ce document est le seul à consulter en cas de crise — pas d'autre doc, pas de réflexion.

---

## DÉCISION TREE D'URGENCE

```
Quelque chose ne fonctionne pas
↓
Est-ce que des utilisateurs sont affectés ?
  NON → monitorer, ne pas toucher
  OUI → identifier le composant (tableau ci-dessous)
         ↓
         Appliquer le rollback correspondant
         ↓
         Notifier sur Telegram
```

---

## TABLEAU DE ROLLBACK PAR COMPOSANT

| Composant | Symptôme | Rollback | Temps |
|-----------|----------|---------|-------|
| **Plans.tsx** (prix cassés) | Mauvais prix affichés | `git revert <commit> && npm run build && deploy` | ~3 min |
| **Paywall** (EnhancementFlow/Upload) | Paywall ne s'ouvre pas | Revert commit P0.8 spécifique | ~3 min |
| **Turnstile** (signup bloqué) | Utilisateurs ne peuvent pas créer de compte | `TURNSTILE_ENABLED=false` dans Supabase Edge Functions → Settings → Secrets | ~1 min |
| **GDPR cron** (suppression involontaire) | Données supprimées anormalement | `SELECT cron.unschedule('purge-expired-data');` dans SQL Editor | ~1 min |
| **IAP webhook** (paiements échouent) | Subscriptions ne s'activent pas | Désactiver endpoint webhook temporairement dans RevenueCat dashboard | ~2 min |
| **enhance-image** (génération KO) | 0 image générée | Vérifier logs Supabase → si code → revert dernier commit | ~5 min |
| **CharactersPage gate** (accès bloqué) | Pro users bloqués en /characters | Revert commit P0.10 CharactersPage.tsx | ~3 min |

---

## COMMANDES PRÊTES À COPIER-COLLER

### Rollback frontend rapide (Vite build)
```bash
git revert HEAD --no-edit    # revert dernier commit
npm run build                 # rebuild
# déployer le dist/ sur ton hébergeur frontend
```

### Désactiver Turnstile (1 min)
```
Supabase Dashboard
→ Edge Functions
→ Settings
→ Secrets
→ TURNSTILE_ENABLED → false
```

### Désactiver GDPR cron (urgence)
```sql
SELECT cron.unschedule('purge-expired-data');
-- vérifier :
SELECT * FROM cron.job WHERE jobname = 'purge-expired-data';
-- doit être vide
```

### Désactiver re-engagement crons (si relancés par erreur)
```sql
SELECT cron.unschedule('glowrate-reengagement-d7');
SELECT cron.unschedule('glowrate-reengagement-d30');
```

### Check logs Supabase (erreurs 500)
```
Supabase Dashboard → Logs → Edge Functions → filter: status >= 500
```

---

## CONTACTS & CANAUX

| Canal | Usage |
|-------|-------|
| **Telegram bot** | Bug reports utilisateurs en temps réel |
| **Supabase Dashboard → Logs** | Erreurs backend (edge functions) |
| **RevenueCat Dashboard** | Paiements, webhooks, subscriptions |
| **Replicate / Hetzner** | GPU, génération, coûts |

---

## RÈGLE D'OR

> **En cas de doute : ne pas toucher.**
> Un bug visible vaut mieux qu'un rollback qui en crée deux.
> Monitorer 15 min avant d'agir si le problème ne s'aggrave pas.

---

*Maintenir ce document à jour après chaque sprint.*

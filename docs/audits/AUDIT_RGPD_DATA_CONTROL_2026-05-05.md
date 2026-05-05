# AUDIT RGPD — Data Control & Privacy Features
**Date :** 2026-05-05  
**Auteur :** Claude (Lead Architect)  
**Scope :** Implémentation des 5 contrôles utilisateur du plan.txt (RGPD Art. 17-20)  
**Méthodologie :** Graphify query → Grep ciblé → Read ±30 lignes. 4 fichiers de migration lus, 6 fichiers source analysés, 2 graphify traversals (depth=3). Mode READ-ONLY.

---

## Table des Matières
- [Axe 1 — Suppression session individuelle (historique)](#axe-1)
- [Axe 2 — Vider tout l'historique](#axe-2)
- [Axe 3 — Export des données](#axe-3)
- [Axe 4 — Suppression Character Lock (identité)](#axe-4)
- [Axe 5 — Auto-delete (préférences rétention)](#axe-5)
- [Axe 6 — PrivacyPage / Hub contrôle](#axe-6)
- [Synthèse Globale — Scorecard](#synthese)
- [Plan 30 TO 3](#plan)
- [Matrice Pareto P0/P1/P2](#pareto)

---

## Axe 1 — Suppression session individuelle {#axe-1}
**Score : 2/10 🔴 CRITIQUE**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| UI bouton "supprimer" | ✅ Existe | `src/pages/History.tsx:738-741` | OK |
| Dialog confirmation | ✅ Existe | `History.tsx:113, 318` | OK |
| `deleteItem()` function | ✅ Existe | `History.tsx:307-324` | OK |
| Appel supabase `.delete()` | ✅ Codé | `History.tsx:309-313` | OK |
| **DELETE RLS policy sur `history`** | ❌ **MANQUANTE** | `migrations/20250930090212_…sql` | **CASSÉ** |
| Suppression images Storage | ⚠️ N/A | URLs Replicate CDN (externes) | Info |

**Analyse critique :**  
La fonction `deleteItem` appelle `.from('history').delete().eq('id', …).eq('user_id', …)`. Sans politique RLS `FOR DELETE`, Supabase retourne une erreur `42501` ou 0 lignes supprimées silencieusement. **L'utilisateur croit supprimer — rien ne se passe côté DB.** Impact RGPD Art. 17 direct (droit à l'effacement inopérant).

**Migration d'origine** : `20250930090212_…sql` crée `history` avec `SELECT` + `INSERT` policies uniquement — aucun `DELETE`.

---

## Axe 2 — Vider tout l'historique {#axe-2}
**Score : 0/10 ⛔ CASSÉ**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| UI "Vider tout" | ❌ Absent | - | MANQUANT |
| Fonction backend | ❌ Absent | - | MANQUANT |
| RLS DELETE pour bulk | ❌ Absent | - | MANQUANT |

Aucune implémentation. L'utilisateur ne peut pas effacer l'intégralité de son historique en une action.

---

## Axe 3 — Export des données {#axe-3}
**Score : 0/10 ⛔ CASSÉ**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| UI "Exporter" | ❌ Absent | - | MANQUANT |
| Edge function export | ❌ Absent | - | MANQUANT |
| `audit_generations` table prête | ✅ Existe | `20260502001_p1_audit_generations.sql` | Prêt à exposer |
| `user_identity_profile` exportable | ✅ Existe | `20260224000_user_identity_profile.sql` | Prêt |

**Infrastructure partielle** : La table `audit_generations` contient déjà les métadonnées RGPD (Art. 15). Aucune couche API ne l'expose à l'utilisateur.

---

## Axe 4 — Suppression Character Lock {#axe-4}
**Score : 3/10 🔴 CRITIQUE**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Suppression personnage individuel | ✅ Fonctionne | `manage-character/index.ts:291,314` | OK |
| Storage purge personnage | ✅ Fonctionne | `manage-character/index.ts:291` | OK |
| Reset `user_identity_profile` | ❌ Absent | - | MANQUANT |
| DELETE/RESET depuis PrivacyPage | ❌ Absent | - | MANQUANT |
| DELETE policy user sur `user_identity_profile` | ❌ Absent (UPDATE only) | `20260224000_user_identity_profile.sql:30-34` | MANQUANT |

**Analyse :** `user_identity_profile` a des policies `SELECT`, `UPDATE`, `INSERT` utilisateur + `service_role ALL`. Pas de `DELETE` user. Pour "supprimer le Character Lock", il faut soit une UPDATE qui remet les marqueurs biométriques à NULL + `character_lock_enabled=false`, soit une SECURITY DEFINER function. L'UPDATE policy existe déjà → UPDATE NULL est la voie la plus safe et RGPD-compliant (pas besoin de DELETE la row).

---

## Axe 5 — Auto-delete (préférences rétention) {#axe-5}
**Score : 0/10 ⛔ CASSÉ**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| Colonne `auto_delete_days` dans `profiles` | ❌ Absent | `20250930090212_….sql` | MANQUANT |
| UI sélecteur rétention | ❌ Absent | - | MANQUANT |
| Job/cron purge automatique | ❌ Absent | - | MANQUANT |

**Note :** La table `audit_generations` a un commentaire `-- Auto-purge after 2 years` mais pas de pg_cron configuré (`20260502001_p1_audit_generations.sql:25-27`).

---

## Axe 6 — PrivacyPage / Hub contrôle {#axe-6}
**Score : 1/10 ⛔ CASSÉ**

| Élément | État | Fichier:Ligne | Verdict |
|---------|------|---------------|---------|
| `PrivacyPage.tsx` | ✅ Existe | `src/pages/PrivacyPage.tsx:1-50` | Vide (liens légaux) |
| Liens légaux (Privacy Policy, ToS) | ✅ Fonctionnel | `PrivacyPage.tsx:21-24` | OK |
| Contrôles data utilisateur | ❌ Absent | - | MANQUANT |
| GDPR Art. 17 (droit effacement) | ❌ Non opérationnel | - | MANQUANT |
| GDPR Art. 20 (portabilité) | ❌ Non opérationnel | - | MANQUANT |

`PrivacyPage.tsx` = **50 lignes de liens** vers des pages légales statiques. Zéro contrôle actionnable. C'est visuellement acceptable mais légalement insuffisant pour RGPD Art. 17-20.

---

## Synthèse Globale — Scorecard {#synthese}

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| Suppression session individuelle | 2/10 | 🔴 | UI existe, RLS DELETE manquante → opération silencieusement ignorée |
| Vider tout l'historique | 0/10 | ⛔ | Absent |
| Export données | 0/10 | ⛔ | Infrastructure prête, couche API manquante |
| Suppression Character Lock | 3/10 | 🔴 | Perso individuels supprimables, reset identity profile absent |
| Auto-delete préférences | 0/10 | ⛔ | Absent |
| PrivacyPage contrôle | 1/10 | ⛔ | Liens légaux seulement, aucun contrôle utilisateur |

**Score global : 1.0/10 ⛔**  
Mise en perspective : les fondations sont là (tables RLS, manage-character, audit_generations) mais la couche RGPD utilisateur-actionnable est entièrement absente.

---

## Plan 30 TO 3 {#plan}

```
+----------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) — Privacy Data Control Page                |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10      |
|   Pourquoi: Enrichir PrivacyPage.tsx avec une section          |
|   "Mes données" + 3 nouvelles migrations SQL (RLS + schema)    |
|   + 1 edge function delete-user-data. Zéro déconstruction,     |
|   tout additionnel sur pages existantes.                        |
|   Fichiers: PrivacyPage.tsx, 3 migrations, 1 edge function,    |
|   translations (6 langues), 1 hook usePrivacyActions           |
|   Risques: RLS migration doit être idempotente                  |
+----------------------------------------------------------------+
| PLAN B — Edge function RGPD unifiée (API-first)                |
|   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10      |
|   1 edge function gdpr-data-controller gère delete/export/     |
|   reset. Frontend = boutons simples appelant cette function.    |
|   Plus robuste mais + complexe, latence SSE à gérer.           |
+----------------------------------------------------------------+
| PLAN C — Inline History + Settings (dispersé)                  |
|   Impact: 6/10 | Faisabilité: 8/10 | Effort/Valeur: 5/10      |
|   Ajouter contrôles là où on est déjà (History page, profil). |
|   Moins cohérent RGPD, expérience fragmentée.                  |
+----------------------------------------------------------------+
```

**Recommandation : Plan A** — conforme au plan.txt qui demande "Settings / Privacy", zéro déconstruction, tout additionnel.

---

## Matrice Pareto P0/P1/P2 {#pareto}

### P0 — Urgent (< 2h)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P0-1 | Ajouter DELETE RLS policy sur `history` | 5min | Critique — répare deleteItem() existant | Migration SQL |
| P0-2 | Ajouter DELETE RLS policy sur `enhancement_series` | 5min | Critique — cohérence | Migration SQL |
| P0-3 | Section "Mes données" dans PrivacyPage + "Vider historique" | 1h | Haut — droit Art. 17 | PrivacyPage.tsx + hook |
| P0-4 | Translations 6 langues pour les nouveaux contrôles | 30min | Requis — cohérence i18n | translations/*.ts |

### P1 — Sprint suivant (< 4h)

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P1-1 | "Supprimer Character Lock" depuis PrivacyPage | 1h | Haut — RGPD biométrie | PrivacyPage.tsx + edge function reset |
| P1-2 | "Exporter mes données" (JSON download) | 2h | Moyen — Art. 20 portabilité | Edge function + UI |
| P1-3 | `auto_delete_days` colonne profiles + UI sélecteur | 2h | Moyen — politique rétention | Migration + PrivacyPage |

### P2 — Backlog

| # | Action | Effort | Impact | Fichier |
|---|--------|--------|--------|---------|
| P2-1 | Job pg_cron pour purge auto inactive accounts | 4h | Moyen — RGPD proactif | Supabase scheduled function |
| P2-2 | Notification email avant purge compte inactif | 4h | Faible-moyen | Edge function email |

---

## Pied de page
**Date :** 2026-05-05 | **Auditeur :** Claude Sonnet 4.6 | **Mode :** READ-ONLY  
**Prochaine étape :** Phase 2.5 — Revue Critique du plan.txt → attendre approbation → Exécution Plan A

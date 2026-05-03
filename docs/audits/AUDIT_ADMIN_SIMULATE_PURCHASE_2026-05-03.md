# AUDIT — Admin Simulate Purchase : Déconnexions critiques
**Date :** 2026-05-03  
**Auteur :** Claude Sonnet 4.6  
**Scope :** Flux complet apply simulation : edge function → applyPurchaseEvent → DB update + email  
**Mode :** READ-ONLY + FORENSIQUE  
**Méthodologie :** 2 agents parallèles (backend flow + frontend flow) + lecture directe des 3 fichiers critiques

---

## Table des Matières

1. [Axe A — Flux apply simulation : subscription_status jamais changé](#axe-a)
2. [Axe B — Email jamais envoyé même avec send_real_email=true](#axe-b)
3. [Axe C — UPDATE DB sans vérification d'erreur](#axe-c)
4. [Axe D — UI : pas de cache invalidation après apply](#axe-d)
5. [Axe E — emailSent=true menti](#axe-e)
6. [Synthèse Globale — Scorecard](#scorecard)
7. [Plan 30 TO 3](#plan-30-to-3)
8. [Matrice Pareto P0/P1/P2](#matrice)

---

## Axe A — Flux apply simulation : subscription_status jamais changé {#axe-a}

**Score : 3/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `effectiveDryRun = dry_run \|\| !send_real_email` | Logiquement correct | `admin-simulate-purchase/index.ts:137` | ✅ |
| Second appel `applyPurchaseEvent({ dryRun: false })` | Présent dans `if (!dry_run)` | `index.ts:157-166` | ✅ |
| `supabase.from('profiles').update(updates).eq('id', userId)` | **Aucun check d'erreur** | `applyPurchaseEvent.ts:301` | 🔴 |
| Résultat `applied.success` vérifié avant audit log | **Vérifié depuis commit fix** | `index.ts:172-175` | ✅ |

### Analyse critique

La déconnexion principale n'est **pas** dans le flow de contrôle — il est correct. La déconnexion est dans **l'absence totale de vérification du résultat de l'UPDATE**.

```typescript
// applyPurchaseEvent.ts:301 — CASSÉ
await supabase.from('profiles').update(updates).eq('id', userId);
// ← result complètement ignoré
```

Quand cet UPDATE échoue (ex: contrainte RLS, colonne manquante encore non migrée, type mismatch), supabase-js retourne `{ data: null, error: {...} }` — jamais de throw. Le code continue, retourne `success: true`, et l'appelant croit que tout s'est passé.

**Impact utilisateur :** "J'ai cliqué Apply, j'ai vu 'Simulation applied ✅', mais rien n'a changé dans la DB."

**Décision passée : MAUVAISE** — L'UPDATE sans error-check est un anti-pattern critique pour tout outil admin.

---

## Axe B — Email jamais envoyé même avec send_real_email=true {#axe-b}

**Score : 2/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `profiles.email` souvent NULL | Confirmé — email vit dans `auth.users` | `applyPurchaseEvent.ts:116` | 🔴 Root cause |
| `if (email)` guard avant build emailPreview | Si email=null → emailPreview jamais créé | `applyPurchaseEvent.ts:161` | 🔴 |
| `RESEND_API_KEY` présent dans l'env de la fonction | **Non vérifié** | `emailTemplates.ts:113` | 🟡 |
| `emailSent = true` positionné après `.catch()` | Set **inconditionnellement** même si key absente | `applyPurchaseEvent.ts:307` | 🔴 |

### Analyse critique

**Déconnexion 1 — Source email :** `profiles.email` est NULL pour la majorité des comptes (l'email vit dans `auth.users`, pas dans `profiles`). `applyPurchaseEvent` n'utilise que `profile.email` depuis le SELECT de profiles. Résultat : `emailPreview` est `undefined`, `if (emailPreview)` ne s'exécute jamais, `emailSent = false`, zéro email.

**Déconnexion 2 — `emailSent` menteur :**
```typescript
// applyPurchaseEvent.ts:303-308
if (emailPreview) {
  await sendTransactionalEmail(emailPreview.to, emailPreview).catch((e) =>
    console.warn('[applyPurchaseEvent] Email send failed:', e)
  );
  emailSent = true;  // ← Set même si RESEND_API_KEY absent ou HTTP 500 Resend
}
```
`emailSent = true` est positionné après le `.catch()` sans conditionner au succès réel.

**Fix requis :** Récupérer l'email depuis `auth.users` directement (via service role, comme `admin_find_user_by_email` le fait déjà) plutôt que depuis `profiles.email`.

---

## Axe C — UPDATE DB sans vérification d'erreur {#axe-c}

**Score : 3/10 🔴**

```typescript
// applyPurchaseEvent.ts:301 — aucun destructuring de l'erreur
await supabase.from('profiles').update(updates).eq('id', userId);
```

Résultat attendu : `{ data: ProfileSnapshot[], error: null }` ou `{ data: null, error: PostgrestError }`.

**Fix :**
```typescript
const { error: updateErr } = await supabase.from('profiles').update(updates).eq('id', userId);
if (updateErr) {
  console.error('[applyPurchaseEvent] UPDATE failed:', updateErr.message);
  return { success: false, ..., error: `UPDATE_FAILED: ${updateErr.message}` };
}
```

---

## Axe D — UI : pas de cache invalidation après apply {#axe-d}

**Score : 5/10 🟠**

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `setApplied(true)` + toast success | Présent | `SimulatePurchase.tsx:168-171` | ✅ |
| Cache invalidation useCredits / subscription | **Absent** | — | 🔴 |
| Refetch automatique credits display | **Absent** | — | 🔴 |

L'admin voit "Simulation applied ✅" mais les crédits affichés dans le header restent ceux d'avant l'apply. Il doit faire F5 pour voir le changement, ce qui rompt la confiance dans l'outil.

---

## Axe E — emailSent=true menteur + RESEND_API_KEY non vérifié {#axe-e}

**Score : 3/10 🔴**

`sendTransactionalEmail` retourne `void`, ne lance pas d'exception si `RESEND_API_KEY` est absent (juste un `console.warn`). Le `emailSent = true` en-dessous est donc non-conditionnel. La simulation peut retourner `{ email_sent: true }` sans qu'aucun email n'ait été envoyé.

**Cross-check :** `RESEND_API_KEY` dans les secrets Supabase de la fonction `admin-simulate-purchase` n'a pas été vérifié — les edge functions ont leurs propres secrets séparés, et si la variable n'est pas définie dans cette fonction spécifiquement (même si elle l'est dans rc-webhook), les emails ne partiront jamais.

---

## Synthèse Globale — Scorecard {#scorecard}

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| A — Apply DB update | 3/10 | 🔴 | UPDATE sans error-check → succès silencieux menteur |
| B — Email flow | 2/10 | 🔴 | profiles.email=NULL → emailPreview jamais buildé |
| C — Error propagation | 3/10 | 🔴 | Erreurs DB avalées, success=true systématique |
| D — UI cache | 5/10 | 🟠 | Pas de refetch après apply → UI obsolète |
| E — emailSent flag | 3/10 | 🔴 | Non-conditionnel → dashboard stats faussées |

**Score moyen pondéré : 3.2/10 🔴**

---

## Plan 30 TO 3 {#plan-30-to-3}

```
+-----------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Fix chirurgical — 5 correctifs ciblés           |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             |
|   1. applyPurchaseEvent: destructure + check UPDATE error              |
|   2. Récupérer email depuis auth.users via RPC (profiles.email=NULL)  |
|   3. emailSent conditionné au succès réel de sendTransactionalEmail    |
|   4. SimulatePurchase: queryClient.invalidateQueries après apply       |
|   5. Edge fn: vérifier RESEND_API_KEY + logger clairement si absent    |
|   Fichiers: applyPurchaseEvent.ts, admin-simulate-purchase/index.ts,   |
|             SimulatePurchase.tsx, emailTemplates.ts                    |
+-----------------------------------------------------------------------+
| PLAN B : Refactoring complet — applyPurchaseEvent retourne             |
|   un résultat enrichi avec emailStatus enum                            |
|   Impact: 8/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10             |
|   Trop long, risque de régression sur rc-webhook qui l'utilise aussi  |
+-----------------------------------------------------------------------+
| PLAN C : Bypass applyPurchaseEvent — écriture SQL directe dans        |
|   la edge function admin, sans partage de logique                     |
|   Impact: 6/10 | Faisabilité: 8/10 | Effort/Valeur: 4/10             |
|   Viole Zero Déconstruction + crée drift futur                        |
+-----------------------------------------------------------------------+
```

---

## Matrice Pareto P0/P1/P2 {#matrice}

### P0 — Bloquants (ce sprint)

| # | Fix | Effort | Fichier:ligne |
|---|---|---|---|
| P0-1 | UPDATE error-check dans applyPurchaseEvent | 10min | `applyPurchaseEvent.ts:301` |
| P0-2 | Récupérer email depuis auth.users (RPC déjà existante) | 20min | `applyPurchaseEvent.ts:116` + `admin-simulate-purchase/index.ts` |
| P0-3 | emailSent conditionné au succès Resend HTTP | 10min | `applyPurchaseEvent.ts:303-308` |
| P0-4 | Vérifier RESEND_API_KEY dans admin-simulate-purchase, logger si absent | 5min | `admin-simulate-purchase/index.ts` |
| P0-5 | Cache invalidation après apply dans SimulatePurchase | 10min | `SimulatePurchase.tsx:168` |

### P1 — Sprint suivant

| # | Fix | Effort |
|---|---|---|
| P1-1 | Ajouter `email` à profiles via trigger `auth.users` (pour cohérence) | 2h |
| P1-2 | Test Deno unitaire pour le flux apply simulation | 1h |

---

*Audit produit le 2026-05-03 — Mode FORENSIQUE READ-ONLY*  
*Prochaine étape : exécution Plan A P0-1 → P0-5*

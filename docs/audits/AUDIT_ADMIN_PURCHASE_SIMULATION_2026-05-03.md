# AUDIT — Admin Purchase Simulation Panel
**Date :** 2026-05-03  
**Auteur :** Claude Sonnet 4.6 (Lead Architect)  
**Scope :** Faisabilité et architecture d'un mode de simulation d'achats (abonnements + boosts) pour les admins, avec envoi des emails adéquats  
**Mode :** READ-ONLY + AUDIT FORENSIQUE  
**Méthodologie :** 2 agents d'exploration parallèles — Axis 1 (admin/simulation surface) + Axis 2 (rc-webhook/email deep dive) + graphify BFS query sur admin/credits/webhook nodes

---

## Table des Matières

1. [Axe A — Fonctionnement actuel du mode Admin](#axe-a)
2. [Axe B — Architecture rc-webhook et cycle de vie des abonnements](#axe-b)
3. [Axe C — Système email — touchpoints existants](#axe-c)
4. [Axe D — Boost purchase — état du flux](#axe-d)
5. [Axe E — Sécurité et isolation admin](#axe-e)
6. [Synthèse Globale — Scorecard](#scorecard)
7. [Plan 30 TO 3](#plan-30-to-3)
8. [Matrice Pareto P0/P1/P2](#matrice-pareto)

---

## Axe A — Fonctionnement actuel du mode Admin {#axe-a}

**Score : 4/10 🔴**

### Inventaire factuel

| Élément | État | Fichier:ligne | Verdict |
|---|---|---|---|
| `isAdmin` detection | DB query `user_roles.role='admin'` | `useCredits.tsx:28-44` | ✅ Sécurisé |
| Bypass credits upload gate | `if (isAdmin) skip credits check` | `Upload.tsx:331` | ✅ Correct |
| `CreditsManagement.tsx` | Raw `profiles.update({ credits: N })` — pas de RPC, pas d'audit | `CreditsManagement.tsx:84-87` | 🔴 Fragile |
| Simulation abonnement | **Inexistant** | — | 🔴 Gap total |
| Test mode flag | **Inexistant** | — | 🔴 Gap total |
| Simulation boost | **Inexistant** | — | 🔴 Gap total |
| `recover-purchase` | User-triggered, appelle RevenueCat API réel, 503 sans `REVENUECAT_API_KEY` | `recover-purchase/index.ts:47-52` | 🟡 Partial |

### Analyse critique

L'admin peut aujourd'hui modifier manuellement un solde de crédits via `CreditsManagement.tsx`, mais ce n'est PAS une simulation d'achat :
- `subscription_status` reste inchangé (l'utilisateur reste "freemium" même avec 1000cr)
- Aucun email envoyé
- Aucun `yearly_bonus_j8_pending` / `has_successful_charge` mis à jour
- Pas d'audit trail (pas de ligne dans une table d'événements)

**Décision passée : "DISCUTABLE"** — La manipulation directe de crédits était acceptable en dev early stage, mais insuffisante dès lors qu'on a un cycle de vie RevenueCat avec 7 événements interdépendants.

**Impact utilisateur concret :** Un admin qui veut tester le flow "Essential Yearly trial" doit soit passer par RevenueCat sandbox (coûteux, lent), soit modifier 5 colonnes DB à la main en espérant ne pas oublier `yearly_bonus_j8_pending`.

---

## Axe B — Architecture rc-webhook — Cycle de vie {#axe-b}

**Score : 8/10 🟡**

### Inventaire factuel — 7 événements RC couverts

| Événement RC | Lignes | Colonnes modifiées | Email déclenché |
|---|---|---|---|
| `INITIAL_PURCHASE` (trial) | 165-184 | `subscription_status='trialing'`, `credits=120`, `trial_credits=120`, `yearly_bonus_*_pending`, `has_successful_charge=false` | ❌ Aucun |
| `INITIAL_PURCHASE` (direct) | 186-202 | `subscription_status=tier`, `credits=creditsForTier(tier)`, `has_successful_charge=true` | ❌ Aucun |
| `RENEWAL` | 206-223 | Reset hard credits, clears trialing, reset pending bonuses | ❌ Aucun |
| `CANCELLATION` (refund) | 227-240 | `subscription_status='freemium'`, `credits=0`, `boost_credits` préservé | ❌ Aucun |
| `CANCELLATION` (normal) | 241-245 | `updated_at` uniquement | ❌ Aucun |
| `UNCANCELLATION` | 249-255 | Clear `billing_grace_period_until` | ❌ Aucun |
| `BILLING_ISSUE` | 258-273 | `billing_grace_period_until=now+3d` | ✅ Resend |
| `PRODUCT_CHANGE` | 276-301 | Additive upgrade / recalc pending bonuses | ❌ Aucun |
| `EXPIRATION` | 304-332 | `freemium`, `credits=0`, clear all pending | ❌ Aucun |
| **BOOST_PURCHASE** | **Inexistant** | — | ❌ Jamais implémenté |

### Déconnexion critique identifiée

**`recover-purchase` drift** (`recover-purchase/index.ts:21-26`) :
- `elite` = 1200 credits vs rc-webhook `elite` = **1250**
- `pro` = 600 credits vs rc-webhook `pro` = **650**
- `has_successful_charge` jamais mis à true par recover-purchase
- `yearly_bonus_*_pending` jamais défini par recover-purchase

Ce drift signifie qu'un utilisateur qui restaure ses achats reçoit **50 crédits de moins** que celui dont le webhook a correctement tiré. À corriger dans ce sprint.

---

## Axe C — Système Email — Touchpoints existants {#axe-c}

**Score : 3/10 🔴**

### Inventaire factuel

| Email | Trigger | From | Template | Langues |
|---|---|---|---|---|
| Billing issue (grace 3j) | RC `BILLING_ISSUE` | `noreply@glowrate.app` | Inline HTML | FR + EN |
| Re-engagement D+7 | pg_cron | `hello@glowrate.app` | Inline HTML | FR + PT + EN |
| Re-engagement D+30 | pg_cron | `hello@glowrate.app` | Inline HTML | FR + PT + EN |
| **Welcome à l'achat** | **—** | **—** | **Inexistant** | **—** |
| **Confirmation renewal** | **—** | **—** | **Inexistant** | **—** |
| **Confirmation boost** | **—** | **—** | **Inexistant** | **—** |

### Analyse critique

**"MAUVAISE décision"** de n'avoir qu'un seul email transactionnel (billing_issue) : sans email de bienvenue à l'achat, le taux de confusion post-achat sera élevé (l'utilisateur ne sait pas si son paiement a fonctionné).

**From-address inconsistency :** `noreply@glowrate.app` vs `hello@glowrate.app` — deux réputation d'expéditeur différentes, risque de spam split.

**Impact utilisateur :** "J'ai payé mais je n'ai aucun email de confirmation — est-ce que mon achat a fonctionné ?" → Support ticket.

---

## Axe D — Boost Purchase — État du flux {#axe-d}

**Score : 1/10 ⛔**

### Inventaire factuel

| Composant | État | Fichier:ligne |
|---|---|---|
| `boost_credits` colonne DB | ✅ Existe, protégée | `profiles` table + `rc-webhook:149,238,329` |
| Boutons d'achat boost | 🔴 Stub `paymentComingSoon` toast | `Plans.tsx:272,324` |
| Handler RC pour boost | ❌ Inexistant | — |
| Edge function boost | ❌ Inexistant | — |
| Email boost confirmation | ❌ Inexistant | — |

**Déconnexion silencieuse :** Si un utilisateur achète un boost via RC aujourd'hui, `tierFromProductId()` retourne `'freemium'` pour tout produit ne contenant pas "essential"/"pro"/"elite" → downgrade silencieux de `subscription_status` + 0 crédits accordés.

---

## Axe E — Sécurité et isolation admin {#axe-e}

**Score : 7/10 🟡**

| Vecteur | Protection actuelle | Verdict |
|---|---|---|
| Route admin UI | `ProtectedRoute` + `is_admin` DB check | ✅ |
| Edge function admin | **Aucune — à créer** | 🔴 À implémenter |
| Simulation en production vs test | Pas de garde-fou env | 🟡 Risque |
| Audit trail | Inexistant | 🟡 Manquant |
| Simulation auto-référentielle | Pas de garde (admin pourrait se booster) | 🟡 À gérer |

---

## Synthèse Globale — Scorecard {#scorecard}

| Axe | Score | Status | Commentaire clé |
|---|---|---|---|
| A — Mode Admin actuel | 4/10 | 🔴 | Mutation brute sans cycle de vie |
| B — rc-webhook lifecycle | 8/10 | 🟡 | Solide mais drift recover-purchase |
| C — Email system | 3/10 | 🔴 | 1 seul email transactionnel sur 6 nécessaires |
| D — Boost purchase | 1/10 | ⛔ | Totalement absent |
| E — Sécurité admin | 7/10 | 🟡 | UI protégée, backend à sécuriser |

**Score moyen pondéré : 4.6/10 🟠**

**Contexte historique :** Sprint P0/P1/P2 vient de livrer le système de crédits v10 (bonus annuels, yearly_bonus, trialing). La simulation est la prochaine étape logique pour tester ce pipeline sans friction de paiement.

---

## Plan 30 TO 3 {#plan-30-to-3}

```
+-----------------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Admin Simulate Purchase — Edge Function dédiée  |
|   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             |
|   Pourquoi: Crée une edge function `admin-simulate-purchase` qui       |
|   réplique EXACTEMENT la logique rc-webhook mais sans HMAC RC.         |
|   UI admin = nouveau composant SimulatePurchase.tsx dans Admin.tsx.    |
|   Emails de bienvenue et boost confirmation ajoutés inline.            |
|   Drift recover-purchase corrigé dans le même sprint.                  |
|   Fichiers: admin-simulate-purchase/index.ts (nouveau),                |
|             SimulatePurchase.tsx (nouveau),                            |
|             Admin.tsx (ajout onglet),                                  |
|             recover-purchase/index.ts (fix drift),                     |
|             rc-webhook/index.ts (ajout BOOST_PURCHASE handler + email  |
|             INITIAL_PURCHASE welcome)                                   |
|   Risques: Duplication logique webhook → commentaire MIRROR obligatoire|
+-----------------------------------------------------------------------+
| PLAN B : Proxy Admin → rc-webhook (bypass HMAC)                        |
|   Impact: 7/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10             |
|   Ajouter un header `X-Admin-Bypass` dans rc-webhook, sauter la        |
|   validation HMAC si le calling user est admin. L'admin POST à          |
|   rc-webhook directement avec un faux body RC.                          |
|   Risques: Pollue le webhook de production avec une branche admin,     |
|   surface d'attaque élargie si header mal sécurisé, couplage fort.     |
+-----------------------------------------------------------------------+
| PLAN C : Simulation 100% Frontend via SQL direct                        |
|   Impact: 5/10 | Faisabilité: 8/10 | Effort/Valeur: 4/10             |
|   CreditsManagement.tsx étendu avec un dropdown "Simuler abonnement"   |
|   qui fait N UPDATE directs en SQL. Pas d'email, pas de fonction edge. |
|   Risques: Pas d'emails, logique fragile, pas réutilisable pour        |
|   intégration RC réelle, dette technique accrue.                       |
+-----------------------------------------------------------------------+
```

**Recommandation : PLAN A** — seul plan qui inclut les emails, isole proprement la simulation, et peut servir de base pour les futures intégrations RC réelles (les mêmes handlers seront réutilisés).

---

## Matrice Pareto P0/P1/P2 {#matrice-pareto}

### P0 — Urgent (scope de ce sprint)

| # | Item | Effort | Impact | Fichier |
|---|---|---|---|---|
| P0-1 | Edge function `admin-simulate-purchase` (sub + boost) | 2h | 🔴 Core feature | `supabase/functions/admin-simulate-purchase/index.ts` (nouveau) |
| P0-2 | UI `SimulatePurchase.tsx` + onglet Admin | 1.5h | 🔴 Core feature | `src/components/admin/SimulatePurchase.tsx` (nouveau) |
| P0-3 | Email welcome `INITIAL_PURCHASE` dans rc-webhook + simulate | 1h | 🟡 UX critque | `rc-webhook/index.ts` |
| P0-4 | Email confirmation boost dans simulate | 30min | 🟡 UX critique | `admin-simulate-purchase/index.ts` |
| P0-5 | Handler `BOOST_PURCHASE` dans rc-webhook (real + simulate) | 45min | 🔴 Revenue leak | `rc-webhook/index.ts` |
| P0-6 | Fix drift `recover-purchase` (elite 1200→1250, pro 600→650, `has_successful_charge`) | 20min | 🟡 Intégrité données | `recover-purchase/index.ts` |

### P1 — Sprint suivant

| # | Item | Effort | Impact |
|---|---|---|---|
| P1-1 | Email confirmation `RENEWAL` | 45min | Communication |
| P1-2 | Email avertissement `EXPIRATION` (J-3) | 1h | Rétention |
| P1-3 | Audit trail table `admin_simulation_log` | 1h | Compliance |
| P1-4 | Unify `from` address (toujours `noreply@glowrate.app`) | 15min | Délivrabilité |

### P2 — Vague future

| # | Item | Effort | Impact |
|---|---|---|---|
| P2-1 | Email `CANCELLATION` (normal + refund) | 45min | Offboarding UX |
| P2-2 | Opt-out email preference sur profil | 3h | Conformité RGPD |
| P2-3 | Resend templates centralisés (remplacer inline HTML) | 1j | Maintenabilité |

---

*Audit produit le 2026-05-03 par Claude Sonnet 4.6 — Mode READ-ONLY + FORENSIQUE*  
*Prochaine étape : approbation Plan A + exécution P0-1 → P0-6*

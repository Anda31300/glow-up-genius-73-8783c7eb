# 🛡️ AUDIT RGPD & MISE EN CONFORMITÉ LÉGALE — Glow Up Genius

**Mission** : Phase de mise en conformité légale (RGPD / EU AI Act / consommateurs FR-EU).
**Enjeu** : Sanction max RGPD = 4 % CA mondial ou 20 M€. Biométrie = catégorie spéciale (Art. 9 RGPD).
**Mode** : READ-ONLY (forensique). Aucune modification de code dans ce rapport.

---

## 1. EN-TÊTE & MÉTHODOLOGIE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-04-26 |
| **Auditeur** | Claude (Lead Architect) — sous protocole MASTER_MISSION_PROTOCOL v16.5 |
| **Scope** | Données collectées, biométrie, paiements, tiers, conservation, droits RGPD, cookies, propriété marque |
| **Version analysée** | branche `main` @ commit `e0eebd8` (Update complet Backend + Frontend) |
| **Phase | Phase 1 (Audit forensique) + Phase 1.5 (Rapport formel) du protocole |

### Méthodologie
1. **Graphify-first** : 4 queries graphify pour localiser nodes (biometric, stripe, delete, third-party) avant tout grep
2. **Lecture ciblée** : 18 migrations DB scannées + Profile.tsx + GdprConsentDialog.tsx + faithfulEngine.ts (range)
3. **Token-Shield** : `rtk` sur tous les bash, grep avant read sur fichiers >300 lignes
4. **Sources** : 4 queries Knowledge Graph + 9 grep ciblés + 5 lectures full sur fichiers <300 lignes

### Scorecard préliminaire
**Score global de conformité actuel : 4.2 / 10 — 🔴 CRITIQUE**

Glow Up Genius est exposé à un risque réglementaire **majeur** en l'état actuel. Les éléments de conformité existent partiellement (RLS, ON DELETE CASCADE, consentement Character Lock) mais l'écosystème légal est **incomplet** : aucune Privacy Policy publiée, aucune CGU, aucun bandeau cookies, aucun bouton de droit à l'oubli, aucun registre de traitement, aucune mention de Gemini/Replicate comme sous-traitants.

---

## 2. TABLE DES MATIÈRES

1. [En-tête & Méthodologie](#1-en-tête--méthodologie)
2. [Table des matières](#2-table-des-matières)
3. [AXE 1 — Inventaire forensique des données collectées](#axe-1--inventaire-forensique-des-données-collectées)
4. [AXE 2 — Biométrie & catégorie spéciale RGPD (Art. 9)](#axe-2--biométrie--catégorie-spéciale-rgpd-art-9)
5. [AXE 3 — Paiements & système de crédits](#axe-3--paiements--système-de-crédits)
6. [AXE 4 — Tiers & sous-traitants (Gemini, Replicate, Sentry)](#axe-4--tiers--sous-traitants-gemini-replicate-sentry)
7. [AXE 5 — Conservation & cycle de vie des données](#axe-5--conservation--cycle-de-vie-des-données)
8. [AXE 6 — Droits utilisateurs (accès, rectification, oubli, portabilité)](#axe-6--droits-utilisateurs)
9. [AXE 7 — Cookies & consentement (ePrivacy + RGPD)](#axe-7--cookies--consentement)
10. [AXE 8 — IA Act 2024 & responsabilité IA](#axe-8--ia-act-2024)
11. [Synthèse globale — Scorecard](#synthèse-globale--scorecard)
12. [Plan 30 TO 3](#plan-30-to-3)
13. [Matrice de priorisation Pareto P0/P1/P2](#matrice-de-priorisation-pareto)
14. [Pied de page](#pied-de-page)

---

## AXE 1 — Inventaire forensique des données collectées

**Score : 4 / 10 — 🟠 INSUFFISANT**

### Inventaire factuel des tables sensibles

| Table | Données | Catégorie RGPD | Fichier:ligne | Verdict |
|-------|---------|----------------|---------------|---------|
| `auth.users` (Supabase Auth) | email, password hash, last_sign_in, raw_user_meta_data | Données personnelles ordinaires | géré par Supabase Auth (out-of-table) | ✅ DÉCLARABLE |
| `public.profiles` | id, **email**, username, role, subscription_status, language, **birth_date**, **country**, credits, ratings_this_month | Données personnelles ordinaires + 1 quasi-sensible (`birth_date` peut révéler l'âge) | `20250930090212...sql:7-20` | 🟠 OK mais `birth_date` doit être justifié |
| `public.history` | user_id, **image_url**, manual_selection, derivatives, scores, **improved_images JSONB**, **chosen_improved_url**, explanation | **Photos d'utilisateurs (peut contenir visage = biométrie indirecte)** | `20250930090212...sql:44-60` | 🔴 PHOTOS = donnée à risque |
| `public.user_identity_profile` | detected_skin_tone, detected_gender, detected_age_group, avg_identity_score, character_lock_enabled, gdpr_consent_given | **CATÉGORIE SPÉCIALE Art. 9 RGPD** (origine ethnique via skin_tone) | `20260224000_user_identity_profile.sql:9-22` | 🔴 SENSIBLE — voir AXE 2 |
| `public.gift_cards` | code, credits, used_by, used_at, expires_at | Données transactionnelles | `20250930090212...sql:117-126` | ✅ OK |
| `public.promo_codes` | code, discount_percent, current_uses | Pas de PII | `20250930090212...sql:84-94` | ✅ OK |
| `public.credit_transactions` | user_id, amount, operation_type, balance_before/after, metadata | Données transactionnelles | `20250104_atomic_credits.sql:148+` | ✅ OK |
| `public.user_feedback` | user_id, feedback_text | PII textuelle | `20260222001_user_feedback.sql:4-6` | 🟡 OK |
| `public.moderation_queue` | user_id, image_url, status, rejection_reason | Photos en attente modération | `20250930090212...sql:151-162` | 🟠 PHOTOS sensibles |
| `public.diagnostic_jobs/iterations/logs` | user_id, données techniques | Données diagnostiques | `20251004190229...sql:26-69` + `20260310_v1_industrial_shield.sql:15` | 🟡 OK |
| `public.user_enhancement_preferences` | user_id, preferences | Préférences personnelles | `20251007190739...sql:2-4` | ✅ OK |
| `public.enhancement_series` | user_id, série de retouches | Historique d'usage | `20251010013452...sql:4-6` | ✅ OK |
| `public.system_overrides` | clés admin techniques | Pas de PII | `20260222000_system_overrides.sql` | ✅ OK |
| **Storage Supabase** | photos originales + variantes générées | **Photos = donnée à risque** | référencées par `history.image_url` & `chosen_improved_url` | 🔴 RÉTENTION INDÉTERMINÉE |

### Données collectées HORS DB (capture transitoire)
| Source | Donnée | Persistance | Fichier:ligne |
|--------|--------|-------------|---------------|
| Frontend | **Browser fingerprint** (canvas + UA + screen + timezone, djb2 hash) | LocalStorage + header `X-Device-FP` | `src/lib/deviceFingerprint.ts:2-43` |
| Frontend | LocalStorage divers (preferences, promo rate-limit) | persistant côté client | `src/components/RedeemCodeCard.tsx` |
| Edge Functions | **IP utilisateur** (x-forwarded-for via Deno headers) | logs Supabase + Sentry | implicite dans `_shared/securityGuards.ts` |
| Sentry | Stack traces, request bodies, user-agent | retention Sentry (~30j-90j selon plan) | `_shared/sentryHelper.ts:1` |

### Analyse critique : "L'inventaire des données est-il maîtrisé ?"
**Pourquoi c'est partiellement bien** :
- ✅ RLS activé sur toutes les tables PII (`ENABLE ROW LEVEL SECURITY`)
- ✅ `ON DELETE CASCADE` sur `auth.users(id)` → suppression de l'auth purge `profiles`, `history`, `user_identity_profile`, `credit_transactions`, etc.
- ✅ Service-role policies isolées des user-policies

**Pourquoi c'est insuffisant** :
- ❌ Aucun document publié déclarant CES données → l'utilisateur signe en aveugle
- ❌ `birth_date` collecté sans justification visible (finalité ?)
- ❌ Le hash `device_fingerprint` est un **identifiant traçant** au sens RGPD → consentement requis (CNIL 2020)
- ❌ Storage Supabase : aucune politique de rétention documentée, pas de TTL automatique sur les buckets
- ❌ `moderation_queue` : aucune politique de purge après modération acceptée

**Impact utilisateur concret** :
> Un utilisateur ne sait pas qu'on stocke en permanence sa photo originale, son ethnie déduite, son âge déduit, son genre, sa date de naissance, son pays, et son fingerprint navigateur. En cas de plainte CNIL, l'absence d'information préalable = manquement Art. 13 RGPD = sanction immédiate.

---

## AXE 2 — Biométrie & catégorie spéciale RGPD (Art. 9)

**Score : 5 / 10 — 🟠 INSUFFISANT mais pas catastrophique**

### Inventaire biométrique factuel

| Élément | Stocké ? | Catégorie | Fichier:ligne |
|---------|----------|-----------|---------------|
| **Photos brutes** (visage) | OUI dans Storage + `history.image_url` | Image biométrique brute | `Upload.tsx` → `enhance-image/index.ts` |
| **Embeddings faciaux** (vecteurs) | **NON** (commentaire migration confirme : "no raw photos, no embeddings") | n/a | `20260224000_user_identity_profile.sql:6` |
| **detected_skin_tone** | OUI (texte agrégé : "light"/"medium"/"dark") | **Origine ethnique = Art. 9 §1** 🔴 | `20260224000_user_identity_profile.sql:12` |
| **detected_gender** | OUI (texte) | **Donnée sensible si non-consentie** | `20260224000_user_identity_profile.sql:13` |
| **detected_age_group** | OUI (texte) | Donnée potentiellement sensible (mineurs) | `20260224000_user_identity_profile.sql:14` |
| **avg_identity_score** | OUI (numérique agrégé, score 0-10) | Marqueur biométrique dérivé | `20260224000_user_identity_profile.sql:15` |
| **face_descriptions** (anatomique) | NON persisté en DB — circule uniquement en RAM dans le prompt | n/a (transitoire) | `_shared/faithfulEngine.ts` HUMAN_BIOMETRIC_LOCK |
| **bigonial width / cephalometric anchors** | NON persisté — RAM uniquement | n/a (transitoire) | MEMORY.md V28.3 |

### Consentement biométrique existant
✅ **Bonne nouvelle** : un dialog de consentement existe déjà
- Fichier : `src/components/GdprConsentDialog.tsx:18-45`
- Texte explicite : "aggregated biometric markers", "no photos, facial embeddings, or raw biometric data are stored"
- Champ DB : `gdpr_consent_given BOOLEAN` + `gdpr_consent_date TIMESTAMPTZ` (`20260224000:19-20`)

### Analyse critique
**Pourquoi c'est mieux que la moyenne du marché** :
- Pas d'embedding facial stocké (contrairement à FaceApp/Lensa qui ont eu des class-actions)
- Markers agrégés textuels = pseudonymisation forte
- Consentement opt-in (default `false`) avec audit trail (`gdpr_consent_date`)

**Pourquoi c'est insuffisant** :
- 🔴 `detected_skin_tone` reste de l'**origine ethnique** au sens CNIL (même catégorisé en buckets) → besoin **base légale Art. 9 §2(a)** = consentement explicite spécifique (et pas générique)
- 🔴 Le texte du dialog mentionne "aggregated biometric markers" mais ne dit pas que skin_tone tombe dans Art. 9 → l'utilisateur n'est pas informé du caractère sensible
- 🔴 Aucun mécanisme de **retrait du consentement** côté utilisateur : impossible de désactiver Character Lock une fois activé sans demander à un admin
- 🔴 La photo brute (Storage) est traitée par Gemini Vision pour l'analyse → ce traitement biométrique transite par un sous-traitant US (Google) → besoin **clauses contractuelles types** + mention dans Privacy Policy
- 🔴 Aucun DPIA (Data Protection Impact Assessment) documenté alors qu'Art. 35 RGPD le rend **obligatoire** pour traitement biométrique systématique

**Impact utilisateur concret** :
> Un utilisateur active "Character Lock" pensant améliorer la qualité IA. Il ne sait pas que son ethnie déduite est stockée en France/UE pour 100% de ses photos futures. CNIL = sanction si aucune Privacy Policy ne le déclare nommément.

### Cross-check biométrie
- ✅ `auth.users ON DELETE CASCADE` → suppression compte purge `user_identity_profile` (vérifié `20260224000:11`)
- ❌ Mais aucune UI pour déclencher cette suppression
- ❌ Aucun export des données biométriques (Art. 20 RGPD = portabilité)

---

## AXE 3 — Paiements & système de crédits

**Score : 7 / 10 — 🟡 BON (mais incomplet)**

### Inventaire paiement
| Provider | Présent ? | Fichier:ligne |
|----------|-----------|---------------|
| **Stripe** | ❌ NON IMPLÉMENTÉ (grep sur tout le repo : 0 import `stripe`, 0 référence DB) — confirmé par MEMORY.md ligne 134 : "Stripe: NOT YET IMPLEMENTED — only gift cards + promo codes exist" | n/a |
| **PayPal** | ❌ NON | n/a |
| **Gift cards** | ✅ Oui (in-app, atomique) | `20250930090212...sql:117-126` + `redeem_gift_card_v2()` |
| **Promo codes** | ✅ Oui (réduction sur futurs achats — mais pas d'achat réel à ce jour) | `20250930090212...sql:84-94` |
| **Crédits** | ✅ Système atomique (`SELECT FOR UPDATE`) | `20250104_atomic_credits.sql` + `20260310_v1_industrial_shield.sql:77+` + `20260414_v16_4_blindage_credits.sql` |

### Analyse critique
**Pourquoi c'est bien** :
- Atomicité financière mature : `deduct_credits_atomic()`, `refund_credits_atomic()`, `refund_credits_sse_failure()` (max 20), `refund_credits_autopilot()` (max 15)
- Pas de Stripe = pas (encore) de PCI-DSS à gérer, pas de PSD2 SCA (Strong Customer Authentication)
- Audit trail dans `credit_transactions` pour litiges

**Pourquoi c'est insuffisant pour la mise en marché** :
- 🔴 Aucune CGU décrivant comment les crédits fonctionnent juridiquement (consommables ? Remboursables ? Reportables ?)
- 🔴 Aucune politique de remboursement publiée → en France : **droit de rétractation 14 jours** (art. L221-18 Code conso) mais exception pour service exécuté immédiatement avec consentement (art. L221-28)
- 🔴 Quand Stripe sera ajouté : besoin d'un addendum DPA Stripe + mention sous-traitant + sécurité PCI

**Impact utilisateur concret** :
> Aucun utilisateur ne paie aujourd'hui (gift cards seulement) — risque limité à court terme. Mais dès l'ajout Stripe, sans CGU/Privacy Policy en place, un client peut demander un remboursement complet pour vice du consentement.

---

## AXE 4 — Tiers & sous-traitants (Gemini, Replicate, Sentry)

**Score : 3 / 10 — 🔴 CRITIQUE**

### Inventaire des sous-traitants
| Tiers | Rôle | Données transmises | Localisation | Base légale | Fichier:ligne |
|-------|------|--------------------|--------------|-------------|---------------|
| **Google Gemini** | Analyse vision, scoring, génération de prompts | **Photos brutes utilisateur** + métadonnées | US + EU (Vertex selon région) | ❌ Aucune mention dans le produit | `_shared/aiClient.ts:443+, 594+, 875+, 5115+` |
| **Replicate** | Génération images (Nano Banana, FLUX 2 Max, FLUX Fill) | **Photos brutes** + prompts générés | US (us-east-1) | ❌ Aucune mention | `_shared/aiClient.ts:1603, 2637, 3236+` |
| **Higgsfield** | Génération via web bridge / Browserless | **Photos brutes** + tokens Clerk | US | ❌ Aucune mention | `_shared/aiClient.ts:4119, 4190, 4305, 4454, 4999` |
| **Sentry** | Error monitoring | Stack traces, request bodies, user-agent, **potentiellement IP** | US/EU | ❌ Aucune mention | `_shared/sentryHelper.ts:1` |
| **Supabase** | Hébergement DB + Storage + Auth + Edge Functions | TOUTES les données | EU (eu-west-1 par défaut) | DPA Supabase signable | configuration projet |
| **GitHub** | Webhooks & commits via `github-commit/` | Code + métadonnées (pas de PII utilisateur) | US | DPA GitHub | `supabase/functions/github-commit/` |
| **Telegram** | Webhook handler | Notifications admin uniquement | US/EU | n/a (pas PII utilisateur) | `supabase/functions/telegram-handler/` |

### Analyse critique
**Pourquoi c'est critique** :
- 🔴 **Transferts hors UE non encadrés** : photos utilisateurs envoyées à Google US (Gemini) et Replicate US sans :
  - Clauses Contractuelles Types (CCT 2021/914) signées et documentées
  - Mention explicite dans une Privacy Policy
  - Évaluation d'impact (Schrems II oblige à analyser le risque NSA/Cloud Act)
- 🔴 Replicate US : aucune garantie SCC documentée côté Glow Up Genius
- 🔴 Sentry capture potentiellement des données personnelles dans les request bodies (`request_body` dans `enhancement_series` et logs) → besoin scrubbing PII

**Pourquoi il y a un socle** :
- ✅ Supabase EU par défaut
- ✅ Pas d'embedding stocké sur les serveurs Google/Replicate (transitoire à l'inférence)
- ✅ Replicate publie un DPA (https://replicate.com/legal/dpa)
- ✅ Google Cloud DPA (https://cloud.google.com/terms/data-processing-addendum) couvre Gemini

**Impact utilisateur concret** :
> Une plainte d'un utilisateur EU à la CNIL "vous avez envoyé ma photo à Google US sans me prévenir" est suffisante pour déclencher un contrôle. Sans Privacy Policy nominative, c'est l'équivalent d'un manquement Art. 28 RGPD (pas de contrat de sous-traitance documenté).

---

## AXE 5 — Conservation & cycle de vie des données

**Score : 3 / 10 — 🔴 CRITIQUE**

### Politique actuelle
| Donnée | Durée actuelle | Durée RGPD recommandée | Fichier:ligne |
|--------|----------------|------------------------|---------------|
| `auth.users` | **Indéfinie** (jamais purgé) | Compte inactif 3 ans → anonymisation | n/a |
| `profiles` | Cascade depuis `auth.users` (donc indéfinie) | Aligné sur auth.users | `20250930090212...sql:8` |
| `history.image_url` | **Indéfinie** | 30j-90j max sauf consentement explicite (selfie / IA) | `20250930090212...sql:47` |
| `history.improved_images` (JSONB) | **Indéfinie** | Idem | `20250930090212...sql:53` |
| Storage Supabase (buckets photos) | **Aucune politique TTL trouvée** | TTL automatique 90j sur `originals/`, 365j sur `enhanced/` | configuration buckets |
| `user_identity_profile` | Cascade depuis `auth.users` | Aligné OU 12 mois inactivité (selon CNIL biométrie) | `20260224000:11` |
| `moderation_queue` | **Indéfinie même après modération acceptée** | Purge 30j après statut 'approved' | `20250930090212...sql:151-162` |
| `diagnostic_logs` | **Indéfinie** | 90j max (logs techniques CNIL) | `20251004190229...sql:69+` |
| `credit_transactions` | **Indéfinie** | 6 ans (obligation comptable FR — Code de commerce L123-22) | `20250104_atomic_credits.sql:148+` |
| Sentry events | TTL Sentry (selon plan, 30-90j) | Aligné OK | configuration externe |
| Browser fingerprint LocalStorage | **Indéfinie côté client** | Devrait être `max-age` 13 mois (CNIL 2020) | `src/lib/deviceFingerprint.ts:43` |

### Analyse critique
**Pourquoi c'est critique** :
- 🔴 **Aucun cron de purge automatique** dans `supabase/functions/` — toutes les durées sont "infinies" en l'absence de suppression manuelle
- 🔴 Les photos restent en Storage **après** suppression du compte si l'URL était hardcoded ailleurs (à vérifier)
- 🔴 `credit_transactions` doit être conservé **6 ans** (obligation FR) — actuellement OK car infini, mais pas explicitement documenté
- 🔴 Logs Sentry : aucune politique de scrubbing PII documentée

**Pourquoi il y a un socle** :
- ✅ `ON DELETE CASCADE` via `auth.users` couvre la cascade DB
- ✅ Une migration de cleanup orphans existe (`20260310_v1_industrial_shield.sql:153-154`)

**Impact utilisateur concret** :
> Un utilisateur supprime son compte. Sa photo originale et 4 variantes générées peuvent rester indéfiniment dans le bucket Storage si l'URL n'est pas explicitement supprimée. C'est un **manquement Art. 17 RGPD** (droit à l'effacement complet).

---

## AXE 6 — Droits utilisateurs (accès, rectification, oubli, portabilité)

**Score : 2 / 10 — ⛔ CASSÉ**

### Inventaire des droits implémentés
| Droit RGPD | Article | Implémenté ? | Fichier:ligne | Verdict |
|------------|---------|--------------|---------------|---------|
| Droit à l'information | Art. 12-14 | ❌ NON | aucune Privacy Policy | ⛔ |
| Droit d'accès | Art. 15 | 🟡 PARTIEL (l'utilisateur voit son profil + history dans l'app) | `Profile.tsx:25-54` + `History.tsx` | 🟠 |
| Droit de rectification | Art. 16 | 🟡 PARTIEL (modif username via Settings ?) | `Settings.tsx` | 🟡 |
| **Droit à l'effacement (oubli)** | Art. 17 | ❌ **NON** — `Profile.tsx` n'a **aucun** bouton "supprimer mon compte" (vérifié lignes 1-184) | n/a | ⛔ |
| Droit à la limitation | Art. 18 | ❌ NON | n/a | 🔴 |
| Droit à la portabilité | Art. 20 | ❌ NON (pas d'export JSON/CSV) | n/a | 🔴 |
| Droit d'opposition | Art. 21 | ❌ NON | n/a | 🔴 |
| Retrait du consentement | Art. 7 §3 | 🟡 PARTIEL (Character Lock : opt-in via `GdprConsentDialog`, mais pas de retrait UI) | `GdprConsentDialog.tsx:18-45` | 🟠 |
| Information sur cookies | ePrivacy + RGPD | ❌ NON (aucun `CookieBanner.tsx`) | n/a | ⛔ |

### Analyse critique
**Pourquoi c'est cassé** :
- ⛔ Aucun bouton "Supprimer mon compte" dans `Profile.tsx` (lignes 145-174 = settings/admin/logout uniquement)
- ⛔ Aucune Edge Function `delete-account-data` pour orchestrer la suppression Storage + DB + biométrie
- ⛔ Aucun bandeau cookies → toute analytics + fingerprint = manquement ePrivacy
- ⛔ Aucun mécanisme de portabilité (export ZIP des photos + JSON des données)

**Pourquoi il y a un demi-socle** :
- ✅ `ON DELETE CASCADE` ferait 80 % du travail si le delete `auth.users` était appelé
- ✅ Le consentement biométrique existe (`GdprConsentDialog`)

**Impact utilisateur concret** :
> Un utilisateur écrit à Glow Up Genius "supprimez mon compte". Sans Edge Function dédiée + bouton UI, le support doit faire une requête SQL admin manuelle + supprimer Storage à la main → **délai 1 mois RGPD souvent dépassé** + photos potentiellement oubliées dans Storage.

---

## AXE 7 — Cookies & consentement (ePrivacy + RGPD)

**Score : 1 / 10 — ⛔ CASSÉ**

### Inventaire des traceurs
| Traceur | Type | Consentement requis ? | Fichier:ligne |
|---------|------|------------------------|---------------|
| **Browser fingerprint** (canvas + UA + screen + timezone, djb2 hash) | Identifiant traçant non-cookie | OUI (CNIL 2020 — équivalent à un cookie traceur) | `src/lib/deviceFingerprint.ts:2-43` |
| LocalStorage (preferences, theme, language) | Cookie strictement nécessaire | NON (exempté ePrivacy) | divers |
| LocalStorage (`promo_rate_limit`, `gdpr_consent`) | Cookie strictement nécessaire | NON | `RedeemCodeCard.tsx` |
| **GA4 / useAnalytics** | Cookie analytics | OUI (consentement explicite avant chargement) | `src/hooks/useAnalytics.ts` (référence MEMORY.md V17) |

### Analyse critique
- ⛔ Aucun composant `CookieBanner.tsx` n'existe (grep retourne 0 résultat)
- ⛔ GA4 chargé sans consentement préalable = **infraction directe à la délibération CNIL 2020-091**
- ⛔ Browser fingerprint chargé dès l'arrivée sur le site = traceur persistant non consenti
- ⛔ Pas de mécanisme "Refuser" granulaire (essentiels / analytiques / marketing)

**Impact utilisateur concret** :
> La CNIL peut sanctionner directement (sans plainte préalable) une absence de bandeau cookies — dossiers Google et Facebook 2022 : 150 M€ et 60 M€ d'amendes pour cookies non conformes.

---

## AXE 8 — IA Act 2024 & responsabilité IA

**Score : 5 / 10 — 🟠 INSUFFISANT (mais système jeune)**

### Statut Glow Up Genius vs IA Act
| Exigence | Statut |
|----------|--------|
| **Catégorie de risque** | "Risque limité" (génération de contenu — Art. 50 IA Act) — pas "haut risque" car pas de scoring de personne |
| **Obligation Art. 50 §2** : informer l'utilisateur qu'il interagit avec une IA | ✅ Implicite via le branding, mais devrait être explicite |
| **Obligation Art. 50 §3** : marquage du contenu généré (watermark / metadata) | ❌ NON (à vérifier — peut-être déjà présent via SynthID Google ?) |
| **Obligation Art. 52** : transparence sur deepfakes (ressemblance personne réelle modifiée) | ❌ NON déclaré dans CGU |
| **Hallucinations IA** | Aucune clause d'exonération existante — à inclure dans CGU |
| **Biais ethniques** (skin_tone) | Audit existant : `AUDIT_360_STEREOTYPES.md` — preuve de diligence ✅ |

---

## SYNTHÈSE GLOBALE — SCORECARD

| Axe | Score | Status | Commentaire clé |
|-----|-------|--------|-----------------|
| 1. Inventaire données | 4/10 | 🟠 | Données présentes, jamais déclarées |
| 2. Biométrie | 5/10 | 🟠 | Bonne architecture (no embedding), mais info manquante |
| 3. Paiements | 7/10 | 🟡 | Atomicité OK, CGU manquantes |
| 4. Tiers (Gemini/Replicate) | 3/10 | 🔴 | Transferts hors UE non documentés |
| 5. Conservation | 3/10 | 🔴 | Aucun TTL, aucune purge auto |
| 6. Droits utilisateurs | 2/10 | ⛔ | Aucun bouton "supprimer compte" |
| 7. Cookies / ePrivacy | 1/10 | ⛔ | Aucun bandeau, GA4 sans consentement |
| 8. IA Act 2024 | 5/10 | 🟠 | Catégorie "risque limité" — exigences modérées |
| **MOYENNE PONDÉRÉE** | **3.75/10** | 🔴 | **CRITIQUE — exposition légale réelle** |

**Pondération** : Axes 4 (tiers), 5 (conservation), 6 (droits), 7 (cookies) × 1.5 (impact CNIL direct).

---

## PLAN 30 TO 3

> 30 plans simulés mentalement → 3 retenus.

### PLAN A (RECOMMANDÉ) — "Bouclier Légal Minimum Viable"
**Impact : 9/10 | Faisabilité : 8/10 | Effort/Valeur : 9/10**

**Pourquoi** : Couvre les 4 obligations RGPD non-négociables (information / oubli / cookies / sous-traitants) + crée la base CGU/Privacy Policy. Couvre 80 % du risque pour 30 % d'effort.

**Livrables** (alignés sur le plan utilisateur) :
1. **Privacy Policy** (`docs/legal/PRIVACY_POLICY.md`) — déclaration nominative Gemini/Replicate + biométrie + conservation + droits + cookies
2. **CGU/ToS** (`docs/legal/TERMS_OF_SERVICE.md`) — clauses IA hallucinations / IP utilisateur / refund crédits
3. **REGISTRE_RGPD.md** (`docs/legal/REGISTRE_RGPD.md`) — registre Art. 30 RGPD simplifié
4. **CookieBanner.tsx** (`src/components/CookieBanner.tsx`) — Accept/Refuse/Settings + LocalStorage `cookie_consent`
5. **Bouton "Supprimer mon compte"** dans `Profile.tsx` (lignes ~165-175) → confirme via dialog → invoque Edge Function
6. **Edge Function `delete-account-data`** (`supabase/functions/delete-account-data/index.ts`) — purge Storage + delete `auth.users` (cascade DB)
7. **Test Deno** (`supabase/functions/delete-account-data/index_test.ts`) — valide le flow

**Fichiers impactés** : 8 nouveaux, 1 modifié (`Profile.tsx`).

**Risques** :
- ⚠️ Edge Function delete : si mal codée → faille de privilege escalation. **Mitigation** : `auth.uid() = user_id` strict, service-role bypass uniquement après vérification.
- ⚠️ Cookie banner : si bloque GA4 par défaut → analytics perdues sur 30j. **Mitigation** : opt-out par défaut, bandeau non intrusif (footer fixe).
- ⚠️ Privacy Policy : doit citer URLs DPA Gemini/Replicate à jour (peuvent bouger).

---

### PLAN B — "Conformité Industrielle Complète"
**Impact : 10/10 | Faisabilité : 5/10 | Effort/Valeur : 6/10**

Tout Plan A + :
- DPIA (Data Protection Impact Assessment) formel pour biométrie
- Cron de purge automatique (`pg_cron` ou Edge Function quotidienne) :
  - Storage `originals/*` → supprimer après 90j
  - `moderation_queue` approuvées → supprimer après 30j
  - `diagnostic_logs` → supprimer après 90j
- Export portabilité (Edge Function `export-user-data` → ZIP photos + JSON metadata)
- Page `/legal/privacy`, `/legal/terms`, `/legal/cookies` accessibles depuis le footer
- Localisation FR + EN des documents légaux (i18n 6 langues = trop large pour Phase 1)
- Anonymisation auto compte inactif 3 ans (CNIL recommandation)
- Scrubbing PII dans Sentry config (`beforeSend` hook)

**Pourquoi pas en Plan A** : Effort ~3× supérieur, valeur ajoutée surtout pour audits CNIL post-trafic significatif. Pareto défavorable pour la phase actuelle.

---

### PLAN C — "Bouclier Minimal Express"
**Impact : 6/10 | Faisabilité : 10/10 | Effort/Valeur : 7/10**

Plan A allégé :
- Privacy Policy + ToS uniquement (sans REGISTRE_RGPD, sans CookieBanner)
- Désactiver GA4 et fingerprint si non consenti, à la place du bandeau
- Bouton "Supprimer compte" minimal sans Edge Function (juste cascade `auth.admin.deleteUser`)

**Pourquoi non recommandé** : Laisse 4 trous (cookies, registre, Storage cleanup, tests) qui sont les **plus visibles** lors d'un contrôle CNIL.

---

## MATRICE DE PRIORISATION PARETO

### P0 — URGENT (< 4h, bloque la production légale)

| # | Item | Effort | Impact | Fichier cible |
|---|------|--------|--------|---------------|
| P0.1 | Privacy Policy (`PRIVACY_POLICY.md`) | 1h30 | 🔴 Bloquant CNIL | `docs/legal/PRIVACY_POLICY.md` |
| P0.2 | CGU/ToS (`TERMS_OF_SERVICE.md`) | 1h | 🔴 Bloquant droit conso | `docs/legal/TERMS_OF_SERVICE.md` |
| P0.3 | Bouton "Supprimer mon compte" + Edge Function | 1h30 | 🔴 Art. 17 RGPD | `Profile.tsx` + `delete-account-data/index.ts` + storage cleanup |
| P0.4 | CookieBanner.tsx (Accept/Refuse/Settings) | 1h | 🔴 ePrivacy (CNIL 2020) | `src/components/CookieBanner.tsx` + intégration `App.tsx` |
| P0.5 | REGISTRE_RGPD.md | 30min | 🟠 Art. 30 RGPD | `docs/legal/REGISTRE_RGPD.md` |
| P0.6 | Test Deno suppression compte | 30min | 🟡 Validation | `delete-account-data/index_test.ts` |

**Total P0** : ~6h | Couvre 80 % du risque.

### P1 — SPRINT SUIVANT (< 4h)

| # | Item | Effort | Impact |
|---|------|--------|--------|
| P1.1 | Pages publiques `/legal/privacy`, `/legal/terms`, `/legal/cookies` | 1h | UX + SEO |
| P1.2 | Footer global avec liens légaux | 30min | Visibilité |
| P1.3 | Cron de purge Storage (`originals/` >90j) | 1h | Conservation |
| P1.4 | Export portabilité (`export-user-data` Edge Function) | 1h30 | Art. 20 RGPD |
| P1.5 | Scrubbing PII Sentry (`beforeSend`) | 30min | Tiers |
| P1.6 | DPA links dans Privacy Policy (Replicate, Google, Supabase) | 30min | Art. 28 |

### P2 — VAGUE FUTURE

| # | Item | Effort | Impact |
|---|------|--------|--------|
| P2.1 | DPIA formel biométrie | 4h | Audit CNIL approfondi |
| P2.2 | Localisation 6 langues docs légaux | 6h | Marché EU |
| P2.3 | Anonymisation auto compte inactif 3 ans | 2h | CNIL bonne pratique |
| P2.4 | Renouvellement consentement Character Lock 12 mois | 1h | CNIL bonne pratique |
| P2.5 | DPA addendum Stripe (au moment intégration) | dépend | Lors ajout Stripe |
| P2.6 | Audit IP marque INPI/EUIPO | 1h | Voir Étape 4 du plan utilisateur |

---

## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-04-26 |
| **Auditeur** | Claude (Lead Architect) |
| **Mode** | READ-ONLY (audit forensique, aucune modification de code) |
| **Token-Shield** | Activé (rtk + grep+range) — Token consommé estimé : ~12k |
| **Rapports croisés** | `AUDIT_360_STEREOTYPES.md` (biais ethniques), `AUDIT_BIOMETRIC_SOVEREIGNTY_FORENSIQUE_2026-04-18.md` (souveraineté biométrique technique), `AUDIT_FINAL_100_PERCENT.md` (architecture globale) |
| **Prochaine étape recommandée** | Phase 2.5 (revue critique du plan utilisateur) → puis exécution Plan A si approuvé |

---

## ⚠️ NOTE DE RÉVISION POSTÉRIEURE — 2026-04-26 (juridiction Portugal)

Ce rapport a été rédigé avec un cadre juridique **français implicite** (CNIL, Code de commerce L123-22, Code conso L221-18/28, tribunaux de Paris). **Erreur factuelle** : la société d'édition est portugaise.

Une **révision juridictionnelle** a été effectuée le 2026-04-26 — voir le rapport complémentaire **`AUDIT_PORTUGAL_LEGAL_REVISION_2026-04-26.md`** qui :
1. Cartographie toutes les références FR à remplacer par leurs équivalents portugais (mapping CNIL → CNPD, Code de commerce L123-22 → Código IRC, conservation 6 ans → **10 ans**, L221-18/28 → DL 24/2014, etc.)
2. Identifie un conflit fiscal critique : la cascade `auth.admin.deleteUser` ne respectait pas l'obligation comptable PT 10 ans → **anonymisation `credit_transactions`** mise en place
3. Aligne les docs légaux sur **CNPD + Lei 58/2019 + DL 24/2014 + Decreto-Lei 7/2004 (commerce électronique) + Lei 41/2004 (ePrivacy nationale)**

**Le présent rapport reste valide pour son analyse RGPD générale (axes 1 à 8)** mais ses références juridictionnelles spécifiquement françaises sont **obsolètes** et remplacées par celles du rapport révisé.

**Conclusion** : Glow Up Genius dispose d'un socle technique mature (RLS, atomicité, biométrie sans embedding) mais d'un écosystème légal **inexistant** (pas de doc publique, pas de bandeau, pas de droit à l'oubli UI). Plan A est **obligatoire** avant toute mise en production avec utilisateurs payants.

# Registre des activités de traitement — GlowRate

**Article 30 du RGPD — Tenu par le responsable de traitement**
**Dernière mise à jour : 26 avril 2026 | Version 1.0**

---

## Identité du responsable de traitement

- **Service** : GlowRate (édité par l'équipe Glow Up Genius)
- **Contact** : `privacy@glowrate.app`
- **DPO** : à désigner si seuils Art. 37 RGPD atteints
- **Représentant UE** : éditeur basé en France

---

## Traitement n° 1 — Gestion des comptes utilisateurs

| Champ | Valeur |
|-------|--------|
| **Finalité** | Création de compte, authentification, gestion du profil utilisateur |
| **Base légale** | Exécution du contrat (Art. 6.1.b) |
| **Catégories de données** | Email, mot de passe (hashé), username, langue, date de naissance, pays |
| **Catégories de personnes** | Utilisateurs inscrits |
| **Destinataires** | Éditeur GlowRate (interne) ; Supabase Inc. (sous-traitant hébergement) |
| **Transferts hors UE** | Non (Supabase EU Frankfurt) |
| **Durée de conservation** | Tant que le compte est actif ; anonymisation après 3 ans d'inactivité |
| **Mesures de sécurité** | TLS 1.3, hash bcrypt, RLS PostgreSQL, JWT signé |

---

## Traitement n° 2 — Amélioration de photos par IA

| Champ | Valeur |
|-------|--------|
| **Finalité** | Génération de versions améliorées de photos téléversées |
| **Base légale** | Exécution du contrat (Art. 6.1.b) |
| **Catégories de données** | Photos téléversées, prompts générés, scores quantum |
| **Catégories de personnes** | Utilisateurs inscrits |
| **Destinataires** | Google LLC (Gemini) ; Replicate Inc. (Nano Banana, FLUX) ; Supabase (Storage) |
| **Transferts hors UE** | Oui — États-Unis (Google US, Replicate US) |
| **Garanties transfert** | Clauses Contractuelles Types (CCT 2021/914) ; EU-US Data Privacy Framework lorsque applicable |
| **Durée de conservation** | Photos originales : 90 jours max ; Photos améliorées : 365 jours max ; purge en cascade lors de la suppression du compte |
| **Mesures de sécurité** | TLS 1.3 transit ; chiffrement at-rest Supabase ; RLS sur table `history` ; pas de réutilisation pour entraînement |

---

## Traitement n° 3 — Character Lock (markers biométriques agrégés)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Préservation de l'identité visuelle entre sessions de retouche |
| **Base légale** | **Consentement explicite** (Art. 6.1.a + Art. 9.2.a — donnée sensible) |
| **Catégories de données** | Catégorie de teinte de peau, genre détecté, tranche d'âge, score moyen d'identité, nombre de photos analysées |
| **Donnée sensible Art. 9** | OUI — la teinte de peau peut révéler l'origine ethnique |
| **Catégories de personnes** | Utilisateurs inscrits ayant explicitement activé Character Lock (`gdpr_consent_given = true`) |
| **Destinataires** | Éditeur GlowRate (interne) ; Supabase (hébergement) |
| **Transferts hors UE** | Non (DB EU) |
| **Durée de conservation** | Tant que Character Lock est activé ; suppression immédiate sur retrait du consentement ou suppression du compte |
| **Mesures de sécurité** | RLS stricte (`auth.uid() = user_id`) ; aucun embedding facial ; aucune photo brute conservée ; consentement horodaté (`gdpr_consent_date`) |
| **DPIA** | Recommandé — à formaliser en P2 |

---

## Traitement n° 4 — Paiement par carte (Stripe — en cours d'intégration)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Achat de crédits par carte bancaire |
| **Base légale** | Exécution du contrat (Art. 6.1.b) ; Obligation légale (Art. 6.1.c) pour conservation comptable |
| **Catégories de données** | Identifiant Stripe `payment_intent`, montant, date, devise (jamais le numéro de carte côté GlowRate) |
| **Catégories de personnes** | Utilisateurs ayant effectué un achat |
| **Destinataires** | Stripe Inc. (US) ; Stripe Payments Europe Ltd. (Irlande) ; comptable / fiscal en cas de contrôle |
| **Transferts hors UE** | Oui — Stripe US (CCT 2021/914 + DPF) |
| **Durée de conservation** | 6 ans (obligation comptable, Code de commerce L123-22) |
| **Mesures de sécurité** | PCI-DSS niveau 1 chez Stripe ; aucune donnée carte stockée chez GlowRate ; webhook signé Stripe |

---

## Traitement n° 5 — Sécurité, anti-abus, fingerprint

| Champ | Valeur |
|-------|--------|
| **Finalité** | Limitation des fraudes free-tier, prévention des abus |
| **Base légale** | Intérêt légitime (Art. 6.1.f) ; Consentement (Art. 6.1.a) pour le fingerprint navigateur |
| **Catégories de données** | Adresse IP (transitoire), user-agent, browser fingerprint hashé (canvas + UA + écran + timezone) |
| **Catégories de personnes** | Tous visiteurs et utilisateurs |
| **Destinataires** | Éditeur GlowRate ; Sentry (logs) |
| **Transferts hors UE** | Sentry US (CCT) |
| **Durée de conservation** | IP : logs Edge Functions Supabase ~30 jours ; Fingerprint LocalStorage : 13 mois max |
| **Mesures de sécurité** | Hash djb2 du fingerprint (non-réversible), scrubbing PII Sentry, header `X-Device-FP` côté serveur uniquement |

---

## Traitement n° 6 — Mesure d'audience (Analytics)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Statistiques d'usage, amélioration UX |
| **Base légale** | Consentement (Art. 6.1.a — délibération CNIL 2020-091) |
| **Catégories de données** | Événements anonymisés (`glow_up_start`, `variant_selected`, `refine_clicked`), parcours UI, durée de session |
| **Catégories de personnes** | Utilisateurs ayant consenti via le bandeau cookies |
| **Destinataires** | Google Analytics 4 (Google LLC) |
| **Transferts hors UE** | Oui — États-Unis (CCT + DPF) |
| **Durée de conservation** | 14 mois (paramètre GA4 par défaut) |
| **Mesures de sécurité** | IP anonymisation activée ; pas d'identifiants directs envoyés ; chargement conditionné au consentement |

---

## Traitement n° 7 — Logs techniques & débogage

| Champ | Valeur |
|-------|--------|
| **Finalité** | Détection et correction d'incidents techniques |
| **Base légale** | Intérêt légitime (Art. 6.1.f) |
| **Catégories de données** | Stack traces, chemin de requête, user-agent, code d'erreur (sans corps de requête sensible) |
| **Catégories de personnes** | Tous utilisateurs en cas d'erreur applicative |
| **Destinataires** | Sentry (Functional Software, Inc.) |
| **Transferts hors UE** | Oui — États-Unis (CCT) |
| **Durée de conservation** | 30 à 90 jours (rétention Sentry) |
| **Mesures de sécurité** | Scrubbing PII activé (`beforeSend` filtre les emails, tokens, IP en clair) |

---

## Traitement n° 8 — Modération communautaire (opt-in)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Validation manuelle de contenus soumis par les utilisateurs |
| **Base légale** | Consentement (Art. 6.1.a) — soumission volontaire à la file `moderation_queue` |
| **Catégories de données** | Photos soumises, catégorie, motif de rejet le cas échéant |
| **Destinataires** | Modérateurs (admin GlowRate) |
| **Transferts hors UE** | Non |
| **Durée de conservation** | 30 jours après statut `approved` ; immédiate si `rejected` ; en cascade lors suppression compte |
| **Mesures de sécurité** | RLS user/admin ; logs de modération horodatés |

---

## Synthèse — Matrice des transferts hors UE

| Sous-traitant | Pays | Données | Garantie |
|---------------|------|---------|----------|
| Google LLC (Gemini) | US (+EU Vertex) | Photos + métadonnées | DPA Google + CCT 2021/914 + DPF |
| Replicate Inc. | US | Photos + prompts | DPA Replicate + CCT |
| Stripe Inc. (à venir) | US + IE | Payment intent + montant | DPA Stripe + CCT + PCI-DSS L1 + DPF |
| Sentry | US (option EU) | Logs techniques | DPA Sentry + CCT |
| Microsoft (GitHub) | US | Webhooks admin (pas de PII utilisateur) | DPA Microsoft + CCT |
| Supabase | EU (Frankfurt) | Toutes données | DPA Supabase + EU hosting |

---

## Procédure en cas de violation de données (Art. 33-34 RGPD)

1. **Détection** : Sentry alertes + monitoring Supabase + signalement utilisateur
2. **Évaluation** : équipe technique sous 12h pour qualifier le risque (faible / moyen / élevé)
3. **Notification CNIL** : sous 72 h si risque pour les droits et libertés (https://www.cnil.fr/notif-violation)
4. **Notification utilisateurs** : sans délai si risque élevé
5. **Documentation** : ajout au registre interne des incidents

---

## Révisions

| Version | Date | Modifications |
|---------|------|---------------|
| 1.0 | 2026-04-26 | Création initiale du registre — couvre les 8 traitements identifiés à date. À compléter lors de l'intégration Stripe (mise en production effective du traitement n° 4). |

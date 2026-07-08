# Registre des activités de traitement — GlowRate

**Article 30 du RGPD + Lei n.º 58/2019 — Tenu par le responsable de traitement**
**Dernière mise à jour : 7 juillet 2026 | Version 1.5 — Migration paiement vers Stripe Managed Payments (Stripe = Merchant of Record)**

---

## Identité du responsable de traitement

- **Service** : GlowRate
- **Responsable de traitement** : Antoni D'Acampora (personne physique)
- **Établissement** : Portugal
- **Contact** : `privacy@glowrate.io`
- **DPO** : à désigner si seuils Art. 37 RGPD + Lei 58/2019 Art. 9 atteints. En attendant, contact via `privacy@glowrate.io`.
- **Représentant UE** : non requis (l'éditeur est établi dans l'UE — Portugal)
- **Autorité de contrôle compétente** : **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/

---

## Traitement n° 1 — Gestion des comptes utilisateurs

| Champ | Valeur |
|-------|--------|
| **Finalité** | Création de compte, authentification, gestion du profil utilisateur |
| **Base légale** | Exécution du contrat (Art. 6.1.b RGPD) |
| **Catégories de données** | Email, mot de passe (hashé), username, langue, date de naissance, pays |
| **Catégories de personnes** | Utilisateurs inscrits |
| **Destinataires** | Éditeur GlowRate (interne) ; Supabase Inc. (sous-traitant hébergement) |
| **Transferts hors UE** | Non (Supabase EU Frankfurt) |
| **Durée de conservation** | Tant que le compte est actif ; anonymisation après période d'inactivité prolongée (recommandation EDPB ≈ 24-36 mois). |
| **Mesures de sécurité** | TLS 1.3, hash bcrypt, RLS PostgreSQL, JWT signé |

---

## Traitement n° 2 — Amélioration de photos par IA

| Champ | Valeur |
|-------|--------|
| **Finalité** | Génération de versions améliorées de photos téléversées |
| **Base légale** | Exécution du contrat (Art. 6.1.b RGPD) |
| **Catégories de données** | Photos téléversées, prompts générés, scores quantum |
| **Catégories de personnes** | Utilisateurs inscrits |
| **Destinataires** | Google LLC (Gemini) ; Replicate Inc. (Nano Banana, FLUX) ; FAL Inc. fal.ai (fallback génération) ; Supabase (Storage) |
| **Transferts hors UE** | Oui — États-Unis (Google US, Replicate US, FAL US) |
| **Garanties transfert** | Clauses Contractuelles Types (CCT 2021/914) ; EU-US Data Privacy Framework lorsque applicable |
| **Durée de conservation** | Photos originales : 90 jours max ; Photos améliorées : 365 jours max (purge appliquée par contrôles techniques de rétention, incluant à ce jour des opérations de nettoyage contrôlées manuellement et auditées, dans l'attente d'une automatisation complète) ; Historique : nettoyages automatiques anticipés — sessions sans résultat sélectionné après 30 jours, comptes gratuits/inactifs après 180 jours d'inactivité, ou préférence utilisateur `auto_delete_days` (mesure de minimisation Art. 5.1.c) ; purge en cascade lors de la suppression du compte. La suppression est déclenchée au niveau applicatif ; les sauvegardes et règles de cycle de vie Supabase peuvent prolonger la rétention au niveau infrastructure. |
| **Mesures de sécurité** | TLS 1.3 transit ; chiffrement at-rest Supabase ; RLS sur table `history` ; pas de réutilisation pour entraînement. **Rétention appliquée par** : purge automatisée quotidienne de l'historique (pg_cron → `purge_expired_history`, avec fonction de prévisualisation read-only `purge_expired_history_preview`) ; nettoyage Storage en mode dry-run par défaut, exécution destructive uniquement manuelle sous autorisation forte (service-role + secret) — **aucune suppression Storage automatisée** ; journal d'audit des suppressions (`data_purge_audit`) à des fins de redevabilité (conservé 24 mois). |

---

## Traitement n° 3 — Character Lock multi-personnage (markers biométriques + photo de référence)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Préservation de l'identité visuelle entre sessions de retouche + génération de nouvelles images depuis le profil d'un personnage (Magic Transform B.2) |
| **Base légale** | **Consentement explicite et spécifique par personnage** (Art. 6.1.a + Art. 9.2.a RGPD + Lei 58/2019 Art. 9 — donnée sensible) |
| **Catégories de données** | (1) Markers agrégés par personnage : teinte de peau, genre, tranche d'âge, score d'identité, fenêtre glissante des 5 dernières détections ; (2) **Photo de référence** par personnage (1 photo, désignée auto/user override) ; (3) Style reference URL et prompt textuel (optionnel) |
| **Donnée sensible Art. 9** | **OUI — double sensibilité** : la teinte de peau peut révéler l'origine ethnique ET la photo de référence est une donnée biométrique au sens strict |
| **Catégories de personnes** | Utilisateurs inscrits ayant explicitement activé Character Lock pour au moins un personnage (`gdpr_consent_given = true` dans `characters`) |
| **Limite par utilisateur** | 5 personnages maximum |
| **Destinataires** | Éditeur GlowRate (interne) ; Supabase (hébergement DB + Storage chiffré) ; Google Gemini + Replicate + FAL Inc. (analyse + génération, photo de référence transmise via URL signée pendant l'inférence) |
| **Transferts hors UE** | Oui — la photo de référence transite par Google US (Gemini), Replicate US et FAL US lors des générations « depuis personnage » et synergie. Couverts par CCT 2021/914 + EU-US DPF |
| **Durée de conservation** | Tant que le personnage existe ET que Character Lock est activé pour ce personnage ; suppression immédiate (cascade Storage + DB) sur retrait du consentement, suppression du personnage ou suppression du compte |
| **Mesures de sécurité** | RLS stricte (`auth.uid() = user_id` sur `characters` + RLS Storage bucket privé) ; **aucun embedding facial** stocké ; URL signée 1h pour accès photo référence ; consentement horodaté par personnage (`gdpr_consent_date`) ; mode majoritaire window=5 (résilience aux outliers) ; Anti-Drift Guard universel (gender flip + age gap radical bloqués) |
| **DPIA** | **Renforcé** — formalisation recommandée avant prod publique vu le stockage de photo de référence (Art. 9 strict). DPO obligatoire si scale > 1000 utilisateurs actifs avec Character Lock + photo de référence (Lei 58/2019 Art. 9) |

---

## Traitement n° 4 — Paiement, abonnements et facturation (Stripe)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Achat de crédits et gestion des abonnements via Stripe Managed Payments (Stripe = Merchant of Record, ventes « Sold through Link ») |
| **Base légale** | Exécution du contrat (Art. 6.1.b) ; Obligation légale (Art. 6.1.c) pour conservation comptable |
| **Catégories de données** | Identifiants de commande et d'abonnement Stripe, plan/variante, cycle de facturation, statut, montant, devise, date (jamais le numéro de carte côté GlowRate) |
| **Catégories de personnes** | Utilisateurs ayant effectué un achat ou souscrit un abonnement |
| **Destinataires** | Stripe (Stripe Payments Europe, Ltd — IE / Stripe, Inc. — US) — Merchant of Record via Link : gère cartes, TVA (calcul, collecte, reversement), remboursements, rétrofacturations, en qualité de responsable de traitement indépendant ; Autoridade Tributária e Aduaneira en cas de contrôle |
| **Transferts hors UE** | Oui — Stripe, Inc. US (CCT 2021/914 + EU-US DPF) |
| **Durée de conservation** | **10 ans** (obligation comptable portugaise — Código IRC + Decreto Regulamentar). Lors de la suppression du compte, anonymisation (lien `user_id` retiré) et conservation pseudonymisée pour respecter cette obligation légale (Art. 17.3.b RGPD). |
| **Mesures de sécurité** | PCI-DSS compliance chez Stripe ; aucune donnée carte stockée chez GlowRate ; webhooks signés Stripe (vérification de signature) |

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
| **Base légale** | Consentement (Art. 6.1.a — Lei n.º 41/2004 Art. 5 + EDPB Guidelines 03/2022) |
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
| **Base légale** | Consentement (Art. 6.1.a) — soumission volontaire à `moderation_queue` |
| **Catégories de données** | Photos soumises, catégorie, motif de rejet le cas échéant |
| **Destinataires** | Modérateurs (admin GlowRate) |
| **Transferts hors UE** | Non |
| **Durée de conservation** | 30 jours après statut `approved` ; immédiate si `rejected` ; en cascade lors suppression compte |
| **Mesures de sécurité** | RLS user/admin ; logs de modération horodatés |

---

## Traitement n° 9 — Filtrage sécurité des contenus (détection d'images de mineurs)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Analyse automatisée de chaque photo téléversée, avant traitement, afin d'appliquer l'interdiction des images représentant des personnes mineures (moins de 18 ans), de protéger les mineurs et de faire respecter les CGU |
| **Base légale** | Intérêt légitime (Art. 6.1.f — protection des mineurs, prévention des abus) ; exécution du contrat (Art. 6.1.b — application des CGU) |
| **Catégories de données** | Photo téléversée ; résultat d'analyse de sécurité (estimation catégorielle de tranche d'âge apparente). **Aucun gabarit biométrique, aucune identification unique de la personne — il ne s'agit pas d'une identification biométrique** |
| **Catégories de personnes** | Utilisateurs téléversant des photos |
| **Destinataires** | Google LLC (Gemini — analyse vision) ; Supabase (infrastructure) |
| **Transferts hors UE** | Oui — Google US (CCT 2021/914 + EU-US DPF lorsque applicable) |
| **Durée de conservation** | Le résultat du filtrage est rattaché à l'analyse concernée ; aucun profil de sécurité dédié n'est constitué. Dans le flux normal, les images bloquées avant traitement ne sont pas conservées dans l'historique et aucun crédit n'est débité |
| **Mesures de sécurité** | Blocage avant traitement et avant débit de crédits dans le flux normal ; garde défensive côté serveur au moment de la génération ; messages neutres présentés à l'utilisateur |

---

## Synthèse — Matrice des transferts hors UE

| Sous-traitant | Pays | Données | Garantie |
|---------------|------|---------|----------|
| Google LLC (Gemini) | US (+EU Vertex) | Photos + métadonnées | DPA Google + CCT 2021/914 + DPF |
| Replicate Inc. | US | Photos + prompts | DPA Replicate + CCT |
| FAL Inc. (fal.ai) | US | Photos (URL signée temp.) + prompts | CCT applicables |
| Stripe, Inc. (via Stripe Payments Europe, Ltd — IE) | US | Identifiants abonnement/commande + montant | Politique de confidentialité Stripe + CCT + EU-US DPF + PCI-DSS compliance |
| Sentry | US (option EU) | Logs techniques | DPA Sentry + CCT |
| Microsoft (GitHub) | US | Webhooks admin (pas de PII utilisateur) | DPA Microsoft + CCT |
| Supabase | EU (Frankfurt) | Toutes données | DPA Supabase + EU hosting |

---

## Procédure en cas de violation de données (Art. 33-34 RGPD + Lei 58/2019 Art. 26)

1. **Détection** : Sentry alertes + monitoring Supabase + signalement utilisateur
2. **Évaluation** : équipe technique sous 12h pour qualifier le risque (faible / moyen / élevé)
3. **Notification CNPD** : sous 72 h si risque pour les droits et libertés — formulaire en ligne https://www.cnpd.pt/comunicar-violacao/
4. **Notification utilisateurs** : sans délai si risque élevé
5. **Documentation** : ajout au registre interne des incidents

---

## Révisions

| Version | Date | Modifications |
|---------|------|---------------|
| 1.0 | 2026-04-26 | Création initiale (cadre juridique français) — couvre les 8 traitements identifiés à date. |
| 1.1 | 2026-04-26 | **Migration juridiction Portugal** : CNIL → CNPD ; Code commerce L123-22 → Código IRC ; conservation comptable 6 ans → 10 ans avec anonymisation à la suppression du compte ; suppression du « Représentant UE basé en France » (éditeur établi PT) ; cadre cookies aligné Lei 41/2004 + Orientações CNPD ; identité éditeur PT (raison sociale, NIPC, siège). |
| 1.2 | 2026-04-27 | **Multi-personnage B.2** : Traitement #3 étendu pour supporter jusqu'à 5 personnages par utilisateur, chacun avec consentement séparé. Ajout du stockage d'une **photo de référence par personnage** (Storage privé, URL signée 1h) pour la génération « depuis personnage » (Magic Transform sans upload). Transferts hors UE étendus à Google + Replicate pour cette photo lors des inférences. DPIA renforcé recommandé. RLS strict cross-personnage (cross-user leak prévention). |
| 1.3 | 2026-06-13 | **FAL Inc. (fal.ai)** ajouté comme sous-traitant génération d'images (fallback). Clarification du cycle de vie des données Supabase dans Traitement n°2 : suppression déclenchée au niveau applicatif, sauvegardes et règles infrastructure Supabase indépendantes. |
| 1.4 | 2026-07-04 | **Alignement légal B2/B2B3** : ajout du Traitement n°9 (filtrage sécurité automatisé des contenus / détection d'images de mineurs — sans identification biométrique ni identification unique). Traitement n°2 enrichi : mesures de rétention documentées (purge quotidienne automatisée de l'historique via pg_cron + fonction de prévisualisation read-only ; journal d'audit `data_purge_audit` ; nettoyage Storage manuel contrôlé, dry-run par défaut — **aucune suppression Storage automatisée**) ; nettoyages anticipés de l'historique (sessions abandonnées 30 j, inactivité freemium 180 j, préférence utilisateur). Correction de l'incohérence de version d'en-tête (l'en-tête indiquait 1.2 alors que la révision 1.3 existait). |
| 1.5 | 2026-07-07 | **Migration paiement LemonSqueezy → Stripe Managed Payments** : Traitement n°4 mis à jour — Stripe (Stripe Payments Europe, Ltd / Stripe, Inc.) devient le prestataire de paiement et **Merchant of Record** (ventes « Sold through Link ») ; Stripe agit en responsable de traitement indépendant pour les données de paiement ; TVA calculée, collectée et reversée par Stripe ; transferts US encadrés CCT + EU-US DPF ; webhooks signés Stripe. Matrice des transferts hors UE mise à jour en conséquence. |

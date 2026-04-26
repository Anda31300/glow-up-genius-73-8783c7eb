# Politique de Confidentialité — GlowRate

**Dernière mise à jour : 26 avril 2026**
**Version : 1.0**

---

## 1. Identité du responsable de traitement

GlowRate (ci-après « **le Service** ») est édité par l'équipe Glow Up Genius. Pour toute question relative à la protection des données, contactez : `privacy@glowrate.app`.

Le responsable de traitement au sens du RGPD (Règlement (UE) 2016/679) est l'éditeur du Service.

---

## 2. Données que nous collectons

### 2.1 Données fournies directement par vous
- **Email** : nécessaire à la création de compte (Supabase Auth).
- **Nom d'utilisateur (`username`)** : choisi librement.
- **Mot de passe** : stocké uniquement sous forme de hash (bcrypt via Supabase Auth) — jamais en clair.
- **Date de naissance et pays** (optionnels) : utilisés pour adapter le contenu et vérifier la majorité (16 ans minimum, conformément à l'article 8 RGPD pour les services d'information à mineurs).
- **Photos que vous téléversez** : utilisées exclusivement pour générer une amélioration esthétique. Vous restez propriétaire des photos d'origine et de leurs versions améliorées (cf. article 7 ci-dessous).

### 2.2 Données générées automatiquement par le Service
- **Historique de retouches** (`history`) : URL de la photo originale, catégorie/sous-catégorie, score initial, variantes générées, score final, explications IA.
- **Identifiant de session navigateur** (browser fingerprint) : un hash dérivé d'éléments de votre navigateur (canvas, user-agent, résolution écran, fuseau horaire) pour limiter les abus du free-tier. Cet identifiant est non-cookie mais traçant — son chargement est conditionné à votre consentement (cf. article 8).
- **Adresse IP** : capturée par les Edge Functions Supabase pour des raisons de sécurité (anti-abus, protection contre attaques) et journalisée temporairement.
- **Logs techniques** (Sentry) : traces d'erreur incluant chemin de la requête et user-agent (sans corps de requête sensible — scrubbing PII activé).

### 2.3 Données biométriques agrégées (Character Lock — opt-in uniquement)

Si vous activez la fonctionnalité **Character Lock**, les marqueurs biométriques **agrégés** suivants sont stockés (table `user_identity_profile`) :
- Catégorie de teinte de peau (`detected_skin_tone` : « light », « medium », « dark »)
- Genre détecté (`detected_gender`)
- Tranche d'âge détectée (`detected_age_group`)
- Score moyen d'identité (`avg_identity_score`)

**Ce que nous ne stockons PAS** :
- ❌ Aucune photo brute n'est conservée pour Character Lock
- ❌ Aucun embedding facial (vecteur biométrique) n'est créé ni stocké
- ❌ Aucun gabarit biométrique permettant de reconnaître votre visage de manière unique

> ⚠️ **Information importante (Art. 9 RGPD)** : la catégorie de teinte de peau peut, selon la CNIL, être considérée comme révélant l'origine ethnique. Elle constitue donc une **donnée sensible** au sens de l'article 9 du RGPD. Son traitement n'est possible qu'avec votre **consentement explicite et spécifique**, recueilli via le dialogue de consentement avant activation de Character Lock. Vous pouvez retirer ce consentement à tout moment depuis vos paramètres ou en supprimant votre compte (cf. article 9).

### 2.4 Données de paiement (Stripe — à venir / en cours d'intégration)

Lorsque vous effectuez un achat de crédits via Stripe :
- Les données de carte bancaire (numéro, CVC, date d'expiration) sont **collectées et traitées exclusivement par Stripe Inc.** (États-Unis) et Stripe Payments Europe Ltd. (Irlande). Nous ne voyons **jamais** votre numéro de carte.
- Nous conservons un identifiant `payment_intent` Stripe et le montant de la transaction pour les obligations comptables (6 ans, art. L123-22 Code de commerce français).
- Stripe est certifié PCI-DSS niveau 1 et est notre sous-traitant au sens de l'article 28 RGPD. Le DPA Stripe : https://stripe.com/legal/dpa

---

## 3. Finalités du traitement

| Finalité | Base légale (Art. 6 RGPD) |
|----------|----------------------------|
| Création et gestion de compte | Exécution du contrat (Art. 6.1.b) |
| Amélioration de photos par IA | Exécution du contrat (Art. 6.1.b) |
| Stockage de l'historique de retouches | Exécution du contrat (Art. 6.1.b) |
| Character Lock — markers biométriques | Consentement explicite (Art. 6.1.a + Art. 9.2.a) |
| Sécurité, anti-abus, fingerprint | Intérêt légitime (Art. 6.1.f) — limitation des fraudes free-tier |
| Paiement (Stripe) | Exécution du contrat (Art. 6.1.b) |
| Statistiques d'usage (Analytics) | Consentement (Art. 6.1.a) — désactivable via bandeau cookies |
| Logs et débogage (Sentry) | Intérêt légitime (Art. 6.1.f) |
| Obligations comptables | Obligation légale (Art. 6.1.c) — Code de commerce L123-22 |

---

## 4. Destinataires & sous-traitants (Art. 28 RGPD)

Vos données sont transmises aux sous-traitants suivants, encadrés par des accords de traitement (DPA) :

| Sous-traitant | Rôle | Localisation | Données concernées | Garanties |
|---------------|------|--------------|-------------------|-----------|
| **Supabase** | Hébergement DB + Storage + Auth + Edge Functions | UE (Frankfurt par défaut) | Toutes données | DPA Supabase + EU hosting |
| **Google Gemini** (Google LLC / Google Cloud) | Analyse vision IA + scoring + génération de prompts | États-Unis + UE (Vertex selon région) | Photos téléversées + métadonnées techniques | DPA Google Cloud + Clauses Contractuelles Types (CCT 2021/914) |
| **Replicate Inc.** | Génération d'images via modèles Nano Banana, FLUX 2 Max, FLUX Fill | États-Unis | Photos téléversées + prompts générés | DPA Replicate (https://replicate.com/legal/dpa) + CCT |
| **Stripe Inc. / Stripe Payments Europe Ltd.** | Traitement paiement par carte | États-Unis + Irlande | Données de paiement uniquement | DPA Stripe + PCI-DSS niveau 1 + CCT |
| **Sentry (Functional Software, Inc.)** | Journalisation d'erreurs | États-Unis (option EU possible) | Stack traces + métadonnées techniques (PII scrubbing actif) | DPA Sentry + CCT |
| **GitHub** (Microsoft Corp.) | Webhooks de versioning (admin uniquement) | États-Unis | Pas de PII utilisateur | DPA Microsoft + CCT |

### Transferts hors UE
Les transferts vers les États-Unis (Google, Replicate, Stripe US, Sentry, GitHub) sont encadrés par les **Clauses Contractuelles Types** (Décision de la Commission UE 2021/914) et, le cas échéant, par le cadre **EU-US Data Privacy Framework** (https://www.dataprivacyframework.gov/) lorsque le sous-traitant y est inscrit.

---

## 5. Durée de conservation

| Donnée | Durée |
|--------|-------|
| Compte (`auth.users` + `profiles`) | Tant que le compte est actif. Anonymisation programmée après 3 ans d'inactivité (recommandation CNIL). |
| Photos originales (Storage) | Maximum 90 jours après dernière utilisation, sauf conservation explicite par l'utilisateur. |
| Photos améliorées (Storage) | 365 jours puis purge, sauf si exportées par l'utilisateur. |
| Historique de retouches (`history`) | Tant que le compte est actif (purge en cascade lors de la suppression du compte). |
| Markers biométriques (`user_identity_profile`) | Tant que Character Lock est activé. Suppression immédiate sur retrait du consentement ou suppression du compte. |
| Transactions de crédits (`credit_transactions`) | 6 ans (obligation comptable française — Code de commerce L123-22). |
| Logs techniques Sentry | 30 à 90 jours selon la rétention Sentry. |
| Browser fingerprint (côté client) | 13 mois maximum (recommandation CNIL délibération 2020-091). |

---

## 6. Sécurité (Art. 32 RGPD)

- **Chiffrement** : TLS 1.3 pour tous les transits ; chiffrement at-rest géré par Supabase et Stripe.
- **Authentification** : mots de passe hashés (bcrypt) + JWT signé pour les sessions.
- **Cloisonnement** : Row-Level Security (RLS) PostgreSQL sur 100 % des tables contenant des données personnelles.
- **Atomicité financière** : opérations de crédits sécurisées par `SELECT FOR UPDATE` (anti-double-débit).
- **Limitation des accès** : seuls les administrateurs (`role = 'admin'`) accèdent aux tables d'administration.
- **Surveillance** : circuits breakers et logs Sentry sans capture de PII utilisateur.

---

## 7. Propriété des images

- Les **photos originales que vous téléversez** restent votre propriété pleine et entière.
- Les **photos améliorées générées par le Service** sont également votre propriété : vous bénéficiez d'une licence pleine et exclusive sur le résultat de la retouche, à des fins personnelles ou commerciales.
- GlowRate ne réutilise **jamais** vos photos pour entraîner ses modèles ni pour les afficher publiquement, sauf consentement explicite via la file de modération (`moderation_queue`).

---

## 8. Cookies & traceurs (ePrivacy + RGPD)

GlowRate utilise les types de traceurs suivants :

| Type | Exemples | Consentement requis ? |
|------|----------|------------------------|
| **Strictement nécessaires** | Session, préférences linguistiques, panier de crédits | Non (exempté ePrivacy) |
| **Mesure d'audience** | Analytics (Google Analytics 4 / GA4) | **Oui** |
| **Identifiant traçant non-cookie** | Browser fingerprint (canvas + UA + écran + fuseau, hashé) | **Oui** |
| **Tiers paiement** | Cookies Stripe sur la page de paiement | **Oui** (intégré au consentement paiement) |

Vous pouvez à tout moment :
- Accepter ou refuser tout ou partie des traceurs via le **bandeau cookies** présenté dès votre première visite
- Modifier votre choix depuis le lien « Gérer les cookies » dans le pied de page

Consentement enregistré dans le LocalStorage de votre navigateur (clé `glowrate_cookie_consent`).

---

## 9. Vos droits (Art. 15 à 22 RGPD)

À tout moment, depuis votre compte ou par email à `privacy@glowrate.app`, vous pouvez :

| Droit | Comment l'exercer |
|-------|-------------------|
| **Accès** (Art. 15) | Profil + Historique visibles directement dans l'application |
| **Rectification** (Art. 16) | Modifier votre profil dans `Paramètres` |
| **Effacement / droit à l'oubli** (Art. 17) | Bouton « Supprimer mon compte et mes données » dans `Profil` → suppression immédiate de : compte, profil, photos Storage, marqueurs biométriques, historique, transactions associées (sous réserve de conservation comptable obligatoire 6 ans pour les transactions financières) |
| **Limitation** (Art. 18) | Sur demande à `privacy@glowrate.app` |
| **Portabilité** (Art. 20) | Export ZIP (photos) + JSON (données) sur demande à `privacy@glowrate.app` ou via fonctionnalité d'export à venir |
| **Opposition** (Art. 21) | Désactivation des analytics via bandeau cookies + désactivation de Character Lock dans `Paramètres` |
| **Retrait du consentement** (Art. 7.3) | Bandeau cookies + désactivation Character Lock + suppression du compte |
| **Réclamation à la CNIL** | https://www.cnil.fr/fr/plaintes — vous pouvez introduire une réclamation à tout moment |

**Délai de réponse** : 1 mois maximum (Art. 12.3 RGPD), généralement immédiat pour la suppression de compte.

---

## 10. Mineurs

Le Service est interdit aux moins de 16 ans (Art. 8 RGPD). Si nous découvrons qu'un compte appartient à un mineur de moins de 16 ans sans consentement parental, le compte sera suspendu et les données supprimées.

---

## 11. Transparence sur l'IA générative (IA Act 2024)

GlowRate utilise des modèles d'intelligence artificielle générative (Google Gemini, modèles via Replicate). Conformément à l'article 50 du Règlement (UE) 2024/1689 (« IA Act ») :
- Les images générées par GlowRate sont **du contenu IA généré** et peuvent contenir un marquage technique (watermark / metadata SynthID) lorsque le modèle source en génère.
- L'IA peut produire des résultats inattendus ou imparfaits (« hallucinations »). GlowRate ne peut être tenu responsable d'un résultat IA jugé non satisfaisant — voir Conditions Générales d'Utilisation.

---

## 12. Modifications de la présente politique

Toute modification matérielle sera notifiée par email aux utilisateurs actifs au moins 30 jours avant entrée en vigueur. La version courante est toujours accessible depuis le pied de page du Service.

---

## 13. Contact & DPO

- **Email confidentialité** : `privacy@glowrate.app`
- **Délégué à la Protection des Données (DPO)** : à désigner si seuils Art. 37 RGPD atteints (traitement biométrique systématique de personnes à grande échelle).
- **Autorité de contrôle compétente** : CNIL (France) — https://www.cnil.fr

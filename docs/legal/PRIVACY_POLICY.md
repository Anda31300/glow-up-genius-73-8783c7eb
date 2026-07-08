# Politique de Confidentialité — GlowRate

**Dernière mise à jour : 7 juillet 2026**
**Version : 1.6 — Migration du traitement des paiements vers Stripe Managed Payments (Stripe = Merchant of Record, ventes « Sold through Link »)**

---

## 1. Identité du responsable de traitement

GlowRate (ci-après « **le Service** ») est édité par :

- **Responsable de traitement** : Antoni D'Acampora (personne physique)
- **Établissement** : Portugal
- **Email confidentialité** : `privacy@glowrate.io`

Le responsable de traitement au sens du RGPD (Règlement (UE) 2016/679) et de la **Lei n.º 58/2019, de 8 de agosto** (loi portugaise d'exécution du RGPD) est l'éditeur du Service.

---

## 2. Données que nous collectons

### 2.1 Données fournies directement par vous
- **Email** : nécessaire à la création de compte (Supabase Auth).
- **Nom d'utilisateur (`username`)** : choisi librement.
- **Mot de passe** : stocké uniquement sous forme de hash (bcrypt via Supabase Auth) — jamais en clair.
- **Date de naissance et pays** (optionnels) : utilisés pour adapter le contenu et vérifier la majorité (16 ans minimum, conformément à l'article 8 RGPD pour les services d'information à mineurs).
- **Photos que vous téléversez** : utilisées exclusivement pour générer une amélioration esthétique. Vous restez propriétaire des photos d'origine et de leurs versions améliorées (cf. article 7 ci-dessous).

### 2.2 Données générées automatiquement par le Service
- **Historique de retouches** (`history`) : URL de la photo originale, catégorie/sous-catégorie, score initial, variantes générées, score final, explications IA et métadonnées de score (sous-scores quantiques par critère). Les photos originales téléversées et les images générées référencées par l'historique sont stockées dans Supabase Storage ; les entrées d'historique sont stockées dans la base de données Supabase.
- **Identifiant de session navigateur** (browser fingerprint) : un hash dérivé d'éléments de votre navigateur (canvas, user-agent, résolution écran, fuseau horaire) pour limiter les abus du free-tier. Cet identifiant est non-cookie mais traçant — son chargement est conditionné à votre consentement (cf. article 8).
- **Adresse IP** : capturée par les Edge Functions Supabase pour des raisons de sécurité (anti-abus, protection contre attaques) et journalisée temporairement.
- **Logs techniques** (Sentry) : traces d'erreur incluant chemin de la requête et user-agent (sans corps de requête sensible — scrubbing PII activé).
- **Contrôles de sécurité automatisés** : chaque photo téléversée peut être analysée automatiquement avant traitement afin de vérifier sa conformité à nos conditions d'utilisation — notamment la détection d'images paraissant représenter des personnes mineures (moins de 18 ans), qui sont bloquées avant tout traitement. Cette analyse produit une estimation catégorielle (tranche d'âge apparente) ; elle ne crée aucun gabarit biométrique, n'identifie personne de manière unique et ne constitue pas une identification biométrique.

<a id="character-lock"></a>
### 2.3 Données biométriques agrégées et personnages multiples (Character Lock — opt-in uniquement)

Si vous activez la fonctionnalité **Character Lock**, vous pouvez créer jusqu'à **5 personnages distincts** (par exemple : « Moi », « Marie », « Papa »). Chaque personnage est un profil biométrique indépendant, géré séparément et consenti séparément.

#### Marqueurs biométriques agrégés (par personnage, table `characters`)

**Tous catégoriels — ZÉRO embedding ni gabarit biométrique réversible.**

- Catégorie de teinte de peau (`detected_skin_tone` : « light », « medium », « dark »)
- Genre détecté (`detected_gender`)
- Tranche d'âge détectée (`detected_age_group`)
- Score moyen d'identité (`avg_identity_score`)
- Score de confiance (`confidence_score`) reflétant la maturité du profil
- Historique glissant des 5 dernières détections (`recent_detections`) pour l'algorithme de mode majoritaire

**À partir de la version 1.3 (Persona Sovereignty V32.8), un profil phénotypique catégoriel détaillé est persisté par personnage** (colonne `markers_jsonb`), promouvoir l'arsenal biométrique forensique déjà calculé par le système :

- **Phénotype facial (12 dimensions)** : forme du visage (oval / round / square / oblong / heart / diamond / triangular), front (hauteur + largeur), sourcils (forme + densité), yeux (forme + couleur hex), nez (forme + largeur + pointe), lèvres (épaisseur + forme), pommettes (low / medium / high), menton (forme), mâchoire (defined / soft / square / rounded), peau (Fitzpatrick I-VI + ITA + undertone warm/cool/neutral), cheveux (couleur hex + classe Walker 1A-4C + ligne frontale), pilosité faciale (densité + style)
- **Anthropométrie céphalométrique (6-8 indices catégoriels)** : tiers faciaux, indice bigonial, IPD relative, canthal tilt, indice nasal, plan mandibulaire — toujours en valeurs catégorielles (jamais coordonnées pixel)
- **Marques distinctives (max 10 entrées)** : grains de beauté, taches de rousseur, cicatrices, taches de naissance, vitiligo, tatouages, piercings — chacune décrite par type + position relative (région du visage : front, joue gauche/droite, nez, menton, mâchoire, cou + précision top/center/bottom) + taille small/medium/large
- **Morphologie corporelle** : somatotype Sheldon (ratio ectomorphe/mésomorphe/endomorphe 1-7 par dimension), ratio épaules/hanches, build général

> Ces données sont entièrement **catégorielles, pseudo-anonymisées** (jamais de coordonnées pixel ni d'embedding 512D). Elles permettent au moteur de génération de respecter votre identité de manière forensique sans jamais permettre une reconnaissance biométrique automatique.

#### Soft-cap data minimization (RGPD Art. 5(1)(c))

**Garantie procédurale spécifique V32.8** : le système **arrête automatiquement de collecter de nouvelles données** dès que votre personnage atteint **20 photos analysées** (`SATURATION_PHOTOS = 20`). À ce stade :
- ❌ Aucun nouveau marqueur catégoriel n'est persisté
- ❌ Aucune nouvelle photo n'est uploadée vers le Storage
- ❌ Le compteur `total_photos_analyzed` est figé à 20
- ✅ Le personnage continue d'être utilisé pour la génération (les données existantes sont consultées normalement)

Cette mesure honore strictement le principe de **minimisation des données** de l'article 5(1)(c) du RGPD : nous ne collectons que ce qui est strictement nécessaire pour atteindre la finalité (fidélité maximale du personnage), et nous nous arrêtons quand cette finalité est atteinte.

#### Empreinte esthétique per-character (Style Matrix — non-biométrique)

**Nouveau en v1.3** : chaque personnage peut être doté d'une **empreinte esthétique modulaire** optionnelle (colonne `style_matrix`), distincte de son identité biométrique. Elle exprime votre préférence stylistique pour ce personnage et **n'est en aucun cas une donnée biométrique** :

- Aesthetic général (URL de référence + prompt textuel)
- Style artistique (peinture Renaissance, manga, photo argentique...)
- Vêtements préférés (« costume 3-pièces », « armure de viking »...)
- Architecture / Décor / Maquillage — chacun en prompt libre
- **Anchors positifs** (max 10 tags, éléments requis)
- **Anchors négatifs** (max 10 tags, éléments interdits — ex : « lunettes » pour ne jamais en générer)

> ⚠️ **Gating creative-only** : ces préférences stylistiques sont injectées **strictement et uniquement** dans le mode « Magic Transform » (Creative). Le mode « Studio Restore » (Faithful) reste hermétique à ces réglages — votre photo originale n'est jamais altérée par les styles. Ce gating est garanti par un test automatisé de conformité (`personaEngine_test.ts`).

#### Duplication de personnage (variantes stylistiques)

À partir de v1.3, vous pouvez **dupliquer un personnage en un clic** depuis le Manager : la nouvelle variante hérite de votre identité biométrique (markers + photos) mais repart avec une empreinte esthétique vierge. Idéal pour gérer plusieurs « personas » : « Moi pro », « Moi weekend », « Moi viking », etc., tous fondés sur votre identité réelle.

#### Photo de référence (1 par personnage, optionnelle)

À partir de la version 1.2, **une photo de référence par personnage** est stockée dans le Storage chiffré (Supabase) lorsque vous activez la fonctionnalité **« Génération depuis un personnage »** (Magic Transform sans upload d'image source). Cette photo permet à l'IA de générer de nouvelles images fidèles à votre visage sans avoir à re-uploader à chaque fois.

- La photo est **désignée automatiquement** parmi vos meilleures retouches précédentes (celle ayant le meilleur score de fidélité d'identité), avec **possibilité explicite de la modifier** via l'action « Définir comme photo de référence » dans le carousel de variantes.
- Elle est stockée dans le bucket privé Supabase, accessible uniquement via une URL signée valide 1 heure.
- Elle est **automatiquement supprimée** lors de la suppression du personnage ou du compte.

#### Ce que nous ne stockons toujours PAS
- ❌ Aucun **embedding facial** (vecteur biométrique 512D) n'est créé ni stocké — vous ne serez jamais reconnu·e par un système biométrique algorithmique
- ❌ Aucun **gabarit biométrique** permettant la reconnaissance faciale automatique
- ❌ Aucune photo des autres personnes éventuellement présentes sur vos uploads

> ⚠️ **Information importante (Art. 9 RGPD + Lei n.º 58/2019 Art. 9)** : la catégorie de teinte de peau peut, selon la **Comissão Nacional de Proteção de Dados (CNPD)** et les autorités européennes, être considérée comme révélant l'origine ethnique. La photo de référence constitue également une **donnée biométrique** au sens strict. L'ensemble est donc traité comme **donnée sensible** au sens de l'article 9 du RGPD. Leur traitement n'est possible qu'avec votre **consentement explicite et spécifique**, recueilli via le dialogue d'introduction (`CharacterLockIntroDialog`) avant activation de Character Lock pour ce personnage.

#### Vos droits sur chaque personnage
- **Renommer / Réinitialiser / Supprimer** : depuis `Paramètres > Personnages`, chaque personnage est gérable individuellement (action immédiate)
- **Suppression d'un personnage** : purge la photo de référence du Storage + tous les marqueurs + détections — **suppression déclenchée immédiatement au niveau applicatif**, conforme RGPD Art. 17, sous réserve des règles de cycle de vie du stockage et des sauvegardes Supabase (cf. section 5)
- **Retrait global du consentement** : désactivation de Character Lock → tous les personnages restent en lecture seule sans nouveau traitement, et peuvent être supprimés à tout moment

### 2.4 Données de paiement (Stripe — paiement web sécurisé)

Les paiements et abonnements sont traités via **Stripe** (Stripe Payments Europe, Ltd), dans le cadre du programme **Stripe Managed Payments** : Stripe agit en qualité de **Merchant of Record** (marchand officiel) et les achats apparaissent comme « Sold through Link » (le relevé bancaire indique LINK.COM*). Stripe traite les données bancaires, la facturation, la TVA (calcul, collecte et reversement), les remboursements, les rétrofacturations et la sécurité des paiements conformément à ses propres conditions et politique de confidentialité. GlowRate ne collecte ni ne stocke directement vos coordonnées bancaires complètes.

GlowRate peut recevoir et stocker des métadonnées d'abonnement et de transaction transmises par Stripe via webhook, notamment : identifiants de commande et d'abonnement, plan/variante souscrit, cycle de facturation, statut d'abonnement, montant, devise, date — conservées jusqu'à **10 ans** pour les obligations comptables portugaises (Código IRC + Decreto Regulamentar). Pour le traitement des paiements effectué en qualité de Merchant of Record, Stripe agit comme responsable de traitement indépendant. Vous pouvez gérer vos commandes, abonnements et moyens de paiement à tout moment via link.com. Politique de confidentialité Stripe : https://stripe.com/privacy

---

## 3. Finalités du traitement

| Finalité | Base légale (Art. 6 RGPD) |
|----------|----------------------------|
| Création et gestion de compte | Exécution du contrat (Art. 6.1.b) |
| Amélioration de photos par IA | Exécution du contrat (Art. 6.1.b) |
| Stockage de l'historique de retouches | Exécution du contrat (Art. 6.1.b) |
| Character Lock — markers biométriques | Consentement explicite (Art. 6.1.a + Art. 9.2.a + Lei 58/2019 Art. 9) |
| Sécurité, anti-abus, fingerprint | Intérêt légitime (Art. 6.1.f) — limitation des fraudes free-tier |
| Filtrage sécurité des contenus (détection d'images de mineurs, blocage avant traitement) | Intérêt légitime (Art. 6.1.f — protection des mineurs) + exécution du contrat (Art. 6.1.b — application des CGU) |
| Paiement (Stripe) | Exécution du contrat (Art. 6.1.b) |
| Statistiques d'usage (Analytics) | Consentement (Art. 6.1.a) — désactivable via bandeau cookies |
| Logs et débogage (Sentry) | Intérêt légitime (Art. 6.1.f) |
| Obligations comptables | Obligation légale (Art. 6.1.c) — Código IRC + Lei 58/2019 |

---

## 4. Destinataires & sous-traitants (Art. 28 RGPD)

Vos données sont transmises aux destinataires suivants, encadrés par des accords de traitement (DPA) ou agissant en qualité de responsable de traitement indépendant (cas de Stripe pour le paiement en tant que Merchant of Record) :

| Sous-traitant | Rôle | Localisation | Données concernées | Garanties |
|---------------|------|--------------|-------------------|-----------|
| **Supabase** | Hébergement DB + Storage + Auth + Edge Functions | UE (Frankfurt par défaut) | Toutes données | DPA Supabase + EU hosting |
| **Google Gemini** (Google LLC / Google Cloud) | Analyse vision IA + scoring + génération de prompts | États-Unis + UE (Vertex selon région) | Photos téléversées + métadonnées techniques | DPA Google Cloud + Clauses Contractuelles Types (CCT 2021/914) |
| **Replicate Inc.** | Génération d'images via modèles Nano Banana, FLUX 2 Max, FLUX Fill | États-Unis | Photos téléversées + prompts générés | DPA Replicate (https://replicate.com/legal/dpa) + CCT |
| **FAL Inc. (fal.ai)** | Génération d'images en fallback (Nano Banana, Flux, Kontext) | États-Unis | Photos téléversées (via URL signée temporaire) + prompts de génération | Traité pour l'inférence IA ; conservation côté fournisseur soumise aux conditions/DPA de FAL et aux garanties applicables. |
| **Stripe** (Stripe Payments Europe, Ltd — Irlande / Stripe, Inc. — États-Unis) | Paiement web, abonnements, facturation, TVA, remboursements (Merchant of Record — achats « Sold through Link ») | Irlande + États-Unis | Métadonnées d'abonnement/commande transmises par webhook | Politique de confidentialité Stripe + CCT + EU-US DPF + PCI-DSS compliance |
| **Sentry (Functional Software, Inc.)** | Journalisation d'erreurs | États-Unis (option EU possible) | Stack traces + métadonnées techniques (PII scrubbing actif) | DPA Sentry + CCT |
| **GitHub** (Microsoft Corp.) | Webhooks de versioning (admin uniquement) | États-Unis | Pas de PII utilisateur | DPA Microsoft + CCT |

### Transferts hors UE
Les transferts vers les États-Unis (Google, Replicate, FAL, Stripe, Sentry, GitHub) sont encadrés par les **Clauses Contractuelles Types** (Décision de la Commission UE 2021/914) et, le cas échéant, par le cadre **EU-US Data Privacy Framework** (https://www.dataprivacyframework.gov/) lorsque le sous-traitant y est inscrit.

---

## 5. Durée de conservation

| Donnée | Durée |
|--------|-------|
| Compte (`auth.users` + `profiles`) | Tant que le compte est actif. Anonymisation après une période d'inactivité prolongée, conformément au principe de minimisation (Art. 5.1.e RGPD) — recommandation EDPB ≈ 24-36 mois. |
| Photos originales (Storage) | Maximum 90 jours après dernière utilisation, sauf conservation explicite par l'utilisateur. |
| Photos améliorées (Storage) | 365 jours maximum, sauf si exportées par l'utilisateur. La suppression est appliquée par des contrôles techniques de rétention, pouvant inclure des opérations de nettoyage contrôlées manuellement et journalisées à des fins de conformité. |
| Historique de retouches (`history`) | Tant que le compte est actif, avec nettoyages automatiques anticipés : sessions sans résultat sélectionné supprimées après 30 jours ; historique des comptes gratuits/inactifs supprimé après 180 jours d'inactivité ; ou plus tôt selon votre préférence de suppression automatique si vous l'avez configurée. Purge en cascade lors de la suppression du compte, dans la mesure techniquement possible. |
| Markers biométriques (`characters`, par personnage) | Tant que Character Lock est activé pour ce personnage. Suppression immédiate sur retrait du consentement, suppression du personnage ou suppression du compte. |
| **Photo de référence personnage** (Storage Supabase, 1 par personnage) | Tant que le personnage existe. Suppression cascade immédiate lors de la suppression du personnage ou du compte. Vous pouvez la remplacer ou la retirer à tout moment depuis `Paramètres > Personnages`. |
| **Crédits utilisables** (validité d'usage) | **24 mois** à compter de l'achat (cf. CGU article 3.5). |
| **Enregistrements de transactions financières** (`credit_transactions` : montant, date, identifiants de commande/abonnement Stripe) | **10 ans** — obligation comptable portugaise (Código IRC + Decreto Regulamentar). Lors de la suppression de votre compte, ces enregistrements sont **anonymisés** (lien à votre identifiant utilisateur retiré) et conservés sous forme pseudonymisée pour respecter cette obligation légale. |
| Logs techniques Sentry | 30 à 90 jours selon la rétention Sentry. |
| Browser fingerprint (côté client) | 13 mois maximum (recommandation EDPB harmonisée). |
| Journaux internes de suppression et de rétention (audit des purges) | 24 mois — utilisés à des fins de conformité, de sécurité et de redevabilité ; ils peuvent contenir votre identifiant utilisateur. |

> **Stockage Supabase et cycle de vie des données** : Les photos téléversées, images générées, métadonnées de score et entrées d'historique peuvent être stockées dans Supabase (base de données et Storage) afin de fournir le service, afficher l'historique utilisateur, permettre les téléchargements et gérer les fonctionnalités du compte. Les données sont supprimées selon les durées de conservation et déclencheurs de suppression décrits dans ce tableau. Certaines suppressions peuvent dépendre des règles de cycle de vie du stockage, des sauvegardes automatiques ou des durées de conservation propres aux fournisseurs externes, indépendamment du déclencheur applicatif.

> **Exceptions de conservation** : certaines données peuvent être conservées au-delà des durées indiquées lorsque cela est nécessaire à la prévention de la fraude, à la sécurité du Service, à la gestion de litiges, ou au respect d'obligations légales (notamment comptables — cf. lignes correspondantes du tableau).

> **Images de référence Character Lock** : Les images de référence Character Lock sont conservées uniquement tant que le personnage/profil reste actif et que le consentement utilisateur demeure valide. La suppression du personnage, le retrait du consentement ou la suppression du compte déclenche la suppression au niveau applicatif selon les règles applicables de stockage et de base de données. Les politiques de sauvegarde et de cycle de vie du stockage de Supabase peuvent régir de manière indépendante la durée de persistance des données au niveau infrastructure après la suppression applicative.

---

## 6. Sécurité (Art. 32 RGPD)

- **Chiffrement** : TLS 1.3 pour tous les transits ; chiffrement at-rest géré par Supabase.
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

## 8. Cookies & traceurs (ePrivacy + Lei n.º 41/2004)

GlowRate utilise les types de traceurs suivants :

| Type | Exemples | Consentement requis ? |
|------|----------|------------------------|
| **Strictement nécessaires** | Session, préférences linguistiques, panier de crédits | Non (exempté ePrivacy + Art. 5.3 Lei 41/2004) |
| **Mesure d'audience** | Analytics (Google Analytics 4 / GA4) | **Oui** |
| **Identifiant traçant non-cookie** | Browser fingerprint (canvas + UA + écran + fuseau, hashé) | **Oui** |
| **Tiers paiement** | Cookies Stripe (Checkout / Link) sur la page de paiement hébergée | **Oui** (intégré au consentement paiement) |

Le cadre applicable est le **RGPD** combiné à la **Lei n.º 41/2004** (transposition portugaise de la directive ePrivacy) et aux **Orientações da CNPD** + **Guidelines EDPB 03/2022** sur le consentement valide pour les cookies.

Vous pouvez à tout moment :
- Accepter ou refuser tout ou partie des traceurs via le **bandeau cookies** présenté dès votre première visite
- Modifier votre choix depuis le lien « Gérer les cookies » dans le pied de page

Consentement enregistré dans le LocalStorage de votre navigateur (clé `glowrate_cookie_consent`).

---

## 9. Vos droits (Art. 15 à 22 RGPD + Lei 58/2019)

À tout moment, depuis votre compte ou par email à `privacy@glowrate.io`, vous pouvez :

| Droit | Comment l'exercer |
|-------|-------------------|
| **Accès** (Art. 15) | Profil + Historique visibles directement dans l'application |
| **Rectification** (Art. 16) | Modifier votre profil dans `Paramètres` |
| **Effacement / droit à l'oubli** (Art. 17) | Bouton « Supprimer mon compte et mes données » dans `Profil` → suppression immédiate de : compte, profil, photos Storage, marqueurs biométriques, historique. Les **enregistrements de transactions financières** sont **anonymisés** (lien identifiant retiré) puis conservés 10 ans pour obligation comptable portugaise (Código IRC) — conforme RGPD Art. 17.3.b (obligation légale). La suppression d'une entrée d'historique individuelle supprime également, dans la mesure techniquement possible, les images stockées associées. |
| **Limitation** (Art. 18) | Sur demande à `privacy@glowrate.io` |
| **Portabilité** (Art. 20) | Export ZIP (photos) + JSON (données) sur demande à `privacy@glowrate.io` ou via fonctionnalité d'export à venir |
| **Opposition** (Art. 21) | Désactivation des analytics via bandeau cookies + désactivation de Character Lock dans `Paramètres` |
| **Retrait du consentement** (Art. 7.3) | Bandeau cookies + Character Lock disable + suppression du compte |
| **Réclamation à l'autorité de contrôle** | **CNPD** — Comissão Nacional de Proteção de Dados — https://www.cnpd.pt/ — vous pouvez introduire une réclamation à tout moment. Les résidents d'autres États membres UE peuvent également saisir leur autorité nationale (mécanisme one-stop-shop, Art. 56 RGPD) — la CNPD reste l'autorité chef-de-file. |

**Délai de réponse** : 1 mois maximum (Art. 12.3 RGPD), généralement immédiat pour la suppression de compte.

---

## 10. Mineurs

Le Service est interdit aux moins de 16 ans (Art. 8 RGPD + Lei 58/2019 Art. 16). Si nous découvrons qu'un compte appartient à un mineur de moins de 16 ans sans consentement parental, le compte sera suspendu et les données supprimées (transactions financières anonymisées conformément à l'article 5).

---

## 11. Transparence sur l'IA générative (IA Act 2024)

GlowRate utilise des modèles d'intelligence artificielle générative (Google Gemini, modèles via Replicate, FAL Inc.). Conformément à l'article 50 du Règlement (UE) 2024/1689 (« IA Act ») :
- Les images générées par GlowRate sont **du contenu IA généré** et peuvent contenir un marquage technique (watermark / metadata SynthID) lorsque le modèle source en génère.
- L'IA peut produire des résultats inattendus ou imparfaits (« hallucinations »). GlowRate ne peut être tenu responsable d'un résultat IA jugé non satisfaisant — voir Conditions Générales d'Utilisation.

---

## 12. Délégué à la Protection des Données (DPO)

Le Délégué à la Protection des Données (DPO) sera désigné dès que les seuils prévus par l'**Article 37 du RGPD** et la **Lei n.º 58/2019** seront atteints (notamment en cas de traitement biométrique systématique à grande échelle). En attendant, toute demande relative à la protection des données peut être adressée à `privacy@glowrate.io`.

---

## 13. Utilisateurs internationaux

GlowRate est édité depuis le Portugal et conforme au **RGPD (UE)** et à la **Lei n.º 58/2019**. Le Service est néanmoins accessible mondialement.

- **Résidents UE** : vos données bénéficient pleinement des garanties RGPD. L'**autorité chef-de-file est la CNPD (Portugal)** au titre du mécanisme « one-stop-shop » (Art. 56 RGPD). Vous pouvez aussi saisir l'autorité nationale de votre pays de résidence — elle transférera votre dossier à la CNPD.
- **Résidents Royaume-Uni** : vos données sont protégées équivalemment par le **UK GDPR**. Vous pouvez exercer vos droits via l'**Information Commissioner's Office (ICO)** — https://ico.org.uk/. Le cadre d'adéquation UE-UK garantit la libre circulation des données.
- **Résidents Californie (USA)** : vous bénéficiez des droits additionnels prévus par le **California Consumer Privacy Act (CCPA)** — droit d'accès, droit de suppression, droit de refuser la « vente » de données (que GlowRate ne pratique pas). Pour exercer vos droits CCPA, contactez `privacy@glowrate.io` avec la mention « CCPA Request ».
- **Autres résidents (US hors Californie, Canada, Brésil, Asie, etc.)** : vos données sont traitées selon les standards RGPD à titre de protection volontaire. Vos droits d'accès, de rectification, de suppression et de portabilité s'exercent via `privacy@glowrate.io`.

Le RGPD s'applique de plein droit (Art. 3.2) à tout utilisateur dont les données sont traitées par un éditeur établi dans l'Union européenne, indépendamment du lieu de résidence.

---

## 14. Modifications de la présente politique

Toute modification matérielle sera notifiée par email aux utilisateurs actifs au moins 30 jours avant entrée en vigueur. La version courante est toujours accessible depuis le pied de page du Service.

---

## 15. Contact

- **Email confidentialité / RGPD** : `privacy@glowrate.io`
- **Support** : `support@glowrate.io`
- **Autorité de contrôle compétente** : **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/ — **Notification de violation de données** : https://www.cnpd.pt/comunicar-violacao/

# Conditions Générales d'Utilisation — GlowRate

**Dernière mise à jour : 7 juillet 2026**
**Version : 1.4 — Migration du paiement web vers Stripe Managed Payments (Stripe = Merchant of Record, ventes « Sold through Link »)**

---

## 1. Identité de l'éditeur (Decreto-Lei n.º 7/2004, art. 4)

Conformément au **Decreto-Lei n.º 7/2004** (commerce électronique au Portugal), l'éditeur du Service est :

- **Opérateur du Service** : Antoni D'Acampora (personne physique)
- **Établissement** : Portugal
- **Email contact** : `support@glowrate.io`
- **Email confidentialité** : `privacy@glowrate.io`

---

## 2. Objet

Les présentes Conditions Générales d'Utilisation (ci-après « **CGU** ») régissent l'accès et l'utilisation du service **GlowRate** (ci-après « **le Service** »), édité par Antoni D'Acampora. Le Service permet l'amélioration esthétique de photographies par intelligence artificielle.

L'utilisation du Service implique l'acceptation pleine et entière des présentes CGU et de la [Politique de Confidentialité](./PRIVACY_POLICY.md).

---

## 3. Accès au Service

### 3.1 Conditions d'âge
Le Service est réservé aux personnes âgées d'au moins **16 ans** (RGPD Art. 8 + Lei 58/2019 Art. 16). Tout utilisateur en deçà doit obtenir l'accord explicite de ses représentants légaux.

### 3.2 Création de compte
La création d'un compte requiert une adresse email valide et un mot de passe d'au moins 8 caractères. L'utilisateur garantit l'exactitude des informations fournies et s'engage à maintenir la confidentialité de son mot de passe.

### 3.3 Free-tier et abus
GlowRate offre un nombre limité de crédits gratuits à l'inscription. Tout abus avéré (multi-comptes, contournement de fingerprint, scripts automatisés) entraîne suspension immédiate du compte sans remboursement.

---

## 4. Système de crédits

### 4.1 Nature juridique
Les crédits GlowRate sont des **unités de service prépayées**, non monétaires, non remboursables hors cas légaux (cf. article 7).

### 4.2 Acquisition des crédits
Les crédits peuvent être obtenus :
- **Gratuitement** : 12 crédits de démarrage à l'inscription (allocation unique)
- **Par cartes-cadeaux (gift cards)** : codes valables jusqu'à expiration indiquée
- **Par codes promotionnels** : réduction sur achats de crédits
- **Par Stripe** (paiement web sécurisé — Stripe Managed Payments) : abonnements et achats de crédits boost

Pour les achats web, Stripe agit en qualité de **Merchant of Record** : les achats apparaissent comme « Sold through Link » sur le reçu et le relevé bancaire (LINK.COM*). Stripe encaisse le paiement, émet le reçu et la facture, calcule, collecte et reverse la TVA applicable, et traite les remboursements et rétrofacturations liés au paiement. GlowRate demeure le fournisseur du Service et votre interlocuteur pour son exécution. Vous pouvez gérer vos commandes, abonnements et moyens de paiement via le portail client du Service ou via link.com.

### 4.3 Consommation
Chaque opération consomme un nombre de crédits affiché avant validation. Les opérations confirmées sont **définitives** sous réserve des cas de remboursement automatique listés ci-dessous.

### 4.4 Politique de restauration de crédits et de remboursement
Les crédits sont consommés lorsqu'une demande de génération est traitée avec succès.

**Restauration automatique de crédits** (échecs techniques uniquement) :
| Cas | Plafond | Référence technique |
|-----|---------|---------------------|
| Génération initiale n'ayant livré aucune variante utilisable (échec technique) | Jusqu'à 20 crédits | `refund_credits_sse_failure` |
| Raffinement payant sans résultat livré | Montant exactement débité, jusqu'à 80 crédits | `refund_credits_refinement` |
| Auto-Pilot : économies déclenchées par le système | Jusqu'à 15 crédits | `refund_credits_autopilot` |

Les résultats générés sont produits par IA et peuvent varier. L'insatisfaction liée au style, à la qualité, à la ressemblance ou au résultat subjectif ne constitue **pas** un cas de restauration automatique de crédits ou de remboursement.

Les opérations non consommatrices de crédits, ainsi que les comptes de test ou d'administration, ne donnent lieu à aucune restauration automatique de crédits.

Les remboursements en espèces, les remboursements d'abonnement et les litiges de facturation exceptionnels sont examinés au cas par cas. Contactez support@glowrate.io pour ouvrir une demande.

### 4.5 Validité des crédits
Les crédits se répartissent en trois catégories distinctes, avec des règles de validité propres à chacune :

- **Crédits de démarrage** : les 12 crédits accordés aux nouveaux comptes gratuits à l'inscription sont une allocation unique. Ils ne se renouvellent pas automatiquement de manière hebdomadaire ou mensuelle.
- **Crédits d'abonnement** : les crédits inclus dans un abonnement actif sont liés à l'entitlement de l'abonnement. Ils peuvent être réinitialisés, expirer ou devenir indisponibles lorsque l'abonnement prend fin, est résilié ou expire.
- **Crédits boost** : les crédits achetés séparément (packs boost) sont distincts des crédits de démarrage et d'abonnement. Ils peuvent rester disponibles après la fin d'un abonnement, sous réserve des conditions affichées au moment de l'achat et des limites techniques indiquées dans l'application.

Les enregistrements de transactions financières correspondants sont conservés **10 ans** (obligation comptable portugaise — Código IRC) — voir [Politique de Confidentialité](./PRIVACY_POLICY.md) article 5.

### 4.6 Résiliation d'abonnement et remboursements

Les abonnements peuvent être résiliés via le parcours de résiliation proposé dans le Service ou par le prestataire de paiement (checkout / portail client). La résiliation met fin aux renouvellements futurs mais ne donne pas automatiquement lieu au remboursement de la période de facturation déjà entamée, sauf si la loi applicable l'exige ou si cela est expressément indiqué au moment du paiement.

Lorsque cela est techniquement pris en charge, les avantages de l'abonnement restent disponibles jusqu'à la fin de la période de facturation payée après la résiliation, sauf suspension du compte pour violation des présentes CGU. Les crédits d'abonnement sont liés à l'entitlement de l'abonnement actif et peuvent être réinitialisés, expirer ou devenir indisponibles lorsque l'abonnement prend fin, est résilié, expire, est remboursé ou est clôturé (cf. article 4.5).

Le temps d'abonnement non utilisé, les crédits d'abonnement non utilisés, la non-utilisation du Service ou l'insatisfaction à l'égard des résultats générés par IA n'ouvrent pas automatiquement droit à un remboursement en espèces au prorata.

Les doubles facturations, facturations erronées, paiements échoués capturés à tort ou autres erreurs de facturation peuvent être corrigés ou remboursés après examen par le support. Les demandes exceptionnelles de remboursement d'abonnement — y compris en cas d'indisponibilité prolongée du Service affectant matériellement un abonnement payant (cf. article 9) — sont examinées au cas par cas.

Si un compte est suspendu ou clôturé pour violation des présentes CGU, contenu interdit, abus, fraude, abus de rétrofacturation ou contournement des limites techniques, aucun remboursement n'est dû, sauf disposition légale impérative contraire.

Les remboursements, lorsqu'ils sont approuvés, sont traités via le moyen de paiement initial / le prestataire de paiement, lorsque cela est techniquement possible.

Rien dans le présent article ne limite les droits impératifs du consommateur, notamment le droit de rétractation décrit à l'article 7.

---

## 5. Propriété intellectuelle

### 5.1 Photos originales
L'utilisateur **conserve l'intégralité des droits** sur les photos qu'il téléverse. En téléversant, il déclare détenir tous les droits requis (auteur, sujets photographiés, marques visibles).

### 5.2 Photos améliorées
**Les images générées par le Service appartiennent intégralement à l'utilisateur.** GlowRate concède à l'utilisateur une licence mondiale, perpétuelle, transférable et exclusive sur le résultat de la retouche pour tout usage personnel ou commercial.

### 5.3 Réutilisation par GlowRate
GlowRate **ne réutilise jamais** les photos pour entraîner ses modèles. Aucune photo n'est rendue publique sauf si l'utilisateur soumet explicitement son contenu à la file de modération communautaire (`moderation_queue`).

### 5.4 Marque GlowRate
Le nom « GlowRate », le logo, l'identité visuelle et les éléments graphiques associés restent la propriété exclusive de l'éditeur. Toute reproduction non autorisée est interdite.

---

## 6. Engagements de l'utilisateur

L'utilisateur s'engage à ne pas :
- Téléverser de contenu illicite, diffamatoire, pornographique, pédopornographique, ou violant les droits de tiers
- Utiliser le Service pour créer des deepfakes nuisibles ou tromper l'identité de tiers (cf. article 12)
- Tenter de contourner les limites techniques du Service (rate limits, fingerprint, RLS)
- Revendre ou redistribuer les crédits ou les fonctionnalités du Service
- Effectuer du reverse engineering ou de l'extraction massive de données

Tout manquement entraîne **suspension immédiate** sans préavis.

---

## 7. Droit de rétractation (consommateurs UE — Decreto-Lei n.º 24/2014)

### 7.1 Principe (Direito de Livre Resolução)
Conformément à l'**article 10 du Decreto-Lei n.º 24/2014, du 14 février** (transposition portugaise de la directive 2011/83/UE), le consommateur dispose d'un **délai de 14 jours consécutifs** pour exercer son droit de libre résolution (rétractation) à compter de la date de conclusion du contrat (achat de crédits, packs boost ou souscription d'un plan d'abonnement éligible), sans avoir à motiver sa décision.

### 7.2 Exception (article 17 du DL 24/2014)
Toutefois, ce droit **ne s'applique pas, ou peut être réduit proportionnellement**, dans la mesure où des crédits, crédits boost, avantages d'abonnement ou services numériques ont déjà été **fournis, utilisés ou consommés** pendant le délai de rétractation, lorsque l'utilisateur a donné son **accord exprès préalable** sur support durable à l'exécution immédiate du Service et reconnu qu'il perdrait son droit de rétractation à concurrence de la prestation effectivement fournie.

À l'achat, une case à cocher distincte sera proposée :
> ☐ Je demande l'exécution immédiate du Service et je reconnais que je perds mon droit de rétractation pour les crédits effectivement consommés (article 17 DL 24/2014).

### 7.3 Exercice
Pour exercer son droit, le consommateur peut envoyer un email à `support@glowrate.io` ou utiliser le formulaire dédié dans `Paramètres > Aide`. Le remboursement intervient sous 14 jours suivant la réception de la demande, par le moyen de paiement initialement utilisé (article 12 DL 24/2014).

---

## 8. Responsabilité — IA & Hallucinations

### 8.1 Nature non-déterministe
GlowRate s'appuie sur des modèles d'intelligence artificielle générative (Google Gemini, modèles via Replicate). Ces modèles produisent des résultats **non-déterministes** : la même image source peut générer des résultats différents à chaque exécution.

### 8.2 Limites de l'IA
Malgré nos efforts (Quantum Scoring, Biometric Locks, Identity Pass), l'IA peut :
- Produire des artefacts visuels inattendus (« hallucinations »)
- Ne pas comprendre certaines instructions complexes
- Échouer sur des photos très dégradées (bruit, flou extrême, sur-exposition)
- Modifier marginalement la fidélité d'identité (catégorie « stylistic tolerance » en mode Creative)

### 8.3 Exonération
GlowRate **ne saurait être tenu responsable** d'un résultat IA jugé non satisfaisant. Les remboursements automatiques (cf. article 4.4) couvrent les cas d'**échec technique** (panne, erreur API). Une simple insatisfaction esthétique n'ouvre pas droit à remboursement, sauf appréciation discrétionnaire de notre support.

### 8.4 Responsabilité de l'utilisateur
L'utilisateur reste **seul responsable** de :
- L'usage qu'il fait des images générées
- Le respect des droits des tiers (modèles, marques visibles, etc.)
- La conformité du contenu aux lois applicables (notamment en matière de deepfakes)

---

## 9. Disponibilité du Service

GlowRate s'efforce d'assurer une disponibilité 24/7 mais ne garantit pas une absence totale d'interruption (maintenance, panne tiers Gemini/Replicate, attaque DDoS). En cas d'indisponibilité prolongée (> 24h), les crédits consommés pendant cette période sont remboursés sur demande.

---

## 10. Données personnelles

Le traitement des données personnelles est régi par la [Politique de Confidentialité](./PRIVACY_POLICY.md), elle-même conforme au **RGPD** et à la **Lei n.º 58/2019**. En particulier :
- L'utilisateur peut **supprimer son compte à tout moment** depuis `Profil > Supprimer mon compte` (effet immédiat sur le compte, le profil, les photos Storage — y compris les images associées à l'historique, dans la mesure techniquement possible — et les marqueurs biométriques).
- Pour les comptes gratuits ou inactifs, l'historique de retouches peut être automatiquement supprimé après **180 jours d'inactivité**, et les sessions sans résultat sélectionné après **30 jours** — voir [Politique de Confidentialité](./PRIVACY_POLICY.md) article 5.
- Les **enregistrements de transactions financières** sont **anonymisés** (lien identifiant utilisateur retiré) et conservés 10 ans pour respecter l'obligation comptable portugaise (Código IRC).
- Le traitement des marqueurs biométriques (« Character Lock ») est **strictement opt-in** et révocable à tout moment.

---

## 11. Modifications des CGU

GlowRate se réserve le droit de modifier les présentes CGU. Toute modification matérielle est notifiée par email avec un préavis de **30 jours**. L'utilisateur dispose alors du droit de résilier son compte sans frais s'il refuse les nouvelles conditions.

---

## 12. Contenu IA & deepfakes (Art. 50 IA Act 2024)

Conformément au Règlement (UE) 2024/1689 (« IA Act ») :
- Les images générées par GlowRate constituent du **contenu généré par intelligence artificielle**
- Lorsque le modèle source applique un marquage (watermark, SynthID Google), GlowRate préserve ce marquage
- L'utilisateur s'interdit d'utiliser le Service pour créer des images trompeuses représentant des personnes réelles sans leur consentement

---

## 12.1 Politique de modération du contenu

### Contenus strictement interdits

GlowRate interdit catégoriquement :

**Mineurs (personnes de moins de 18 ans)**
- Téléverser ou générer des images de mineurs à des fins d'amélioration esthétique ou de modification
- Utiliser le Service pour traiter tout contenu impliquant une personne dont l'âge estimé est inférieur à 18 ans
- En cas de détection d'un visage mineur, la génération est automatiquement refusée
- Cette vérification repose sur une analyse automatisée de l'image avant traitement (estimation d'une tranche d'âge apparente — aucune identification biométrique, aucune identification unique de la personne) ; lorsqu'une image est bloquée avant traitement dans le flux normal, aucun crédit n'est débité

**Personnalités publiques et célébrités**
- Créer des images non consenties de personnalités publiques, politiciens, artistes ou célébrités
- Générer des deepfakes à des fins d'usurpation d'identité, de diffamation ou de manipulation politique
- Utiliser des images de tiers sans leur consentement explicite

**Contenu intime non consenti (NCII)**
- Créer des images intimes ou sexualisées non consenties de personnes réelles (art. 226-1 C. Pén. / Loi Tugendhat 2024)
- Modifier des photos pour représenter des personnes dans des situations sexuelles sans leur consentement

### Signalement

Pour signaler un contenu inapproprié :
- **In-app** : bouton 🚩 disponible depuis les résultats de génération
- **Email** : `support@glowrate.io` — délai de traitement : 48h ouvrées
- **Urgence** (CSAM) : signalement immédiat aux autorités compétentes (CNCPO en Italie, INHOPE réseau international)

GlowRate se réserve le droit de suspendre immédiatement tout compte en violation, sans préavis ni remboursement.

---

## 13. Loi applicable & juridiction

Les présentes CGU sont régies par le **droit portugais** (Direito português). Tout litige est soumis au **Tribunal Judicial da Comarca de Lisboa** (Portugal), sous réserve des dispositions impératives applicables aux consommateurs (qui peuvent saisir les juridictions de leur domicile, conformément au Règlement Bruxelles I bis 1215/2012).

### 13.1 Médiation et arbitrage de la consommation
Avant tout contentieux, les parties s'engagent à rechercher une solution amiable. Le consommateur peut également recourir à un mécanisme alternatif de résolution des litiges (article 18 DL 24/2014 + Lei n.º 144/2015) :

- **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo : https://www.ciab.pt/
- **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo : https://www.cniacc.pt/
- **Plateforme européenne de résolution des litiges en ligne** (RLL) : https://ec.europa.eu/consumers/odr/

---

## 14. Contact

- **Support** : `support@glowrate.io`
- **Confidentialité / RGPD** : `privacy@glowrate.io`
- **Mention légale & identité éditeur** : pied de page de l'application + section 1 ci-dessus

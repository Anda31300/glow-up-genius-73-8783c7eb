# Conditions Générales d'Utilisation — GlowRate

**Dernière mise à jour : 26 avril 2026**
**Version : 1.0**

---

## 1. Objet

Les présentes Conditions Générales d'Utilisation (ci-après « **CGU** ») régissent l'accès et l'utilisation du service **GlowRate** (ci-après « **le Service** »), proposé par l'équipe Glow Up Genius. Le Service permet l'amélioration esthétique de photographies par intelligence artificielle.

L'utilisation du Service implique l'acceptation pleine et entière des présentes CGU et de la [Politique de Confidentialité](./PRIVACY_POLICY.md).

---

## 2. Accès au Service

### 2.1 Conditions d'âge
Le Service est réservé aux personnes âgées d'au moins **16 ans**. Tout utilisateur en deçà doit obtenir l'accord explicite de ses représentants légaux.

### 2.2 Création de compte
La création d'un compte requiert une adresse email valide et un mot de passe d'au moins 8 caractères. L'utilisateur garantit l'exactitude des informations fournies et s'engage à maintenir la confidentialité de son mot de passe.

### 2.3 Free-tier et abus
GlowRate offre un nombre limité de crédits gratuits à l'inscription. Tout abus avéré (multi-comptes, contournement de fingerprint, scripts automatisés) entraîne suspension immédiate du compte sans remboursement.

---

## 3. Système de crédits

### 3.1 Nature juridique
Les crédits GlowRate sont des **unités de service prépayées**, non monétaires, non remboursables hors cas légaux (cf. article 6).

### 3.2 Acquisition des crédits
Les crédits peuvent être obtenus :
- **Gratuitement** : 50 crédits à l'inscription, plus offres ponctuelles
- **Par cartes-cadeaux (gift cards)** : codes valables jusqu'à expiration indiquée
- **Par codes promotionnels** : réduction sur achats de crédits
- **Par achat via Stripe** (lorsque cette fonctionnalité est activée) : carte bancaire, paiement immédiat

### 3.3 Consommation
Chaque opération consomme un nombre de crédits affiché avant validation. Les opérations confirmées sont **définitives** sous réserve des cas de remboursement automatique listés ci-dessous.

### 3.4 Remboursement automatique
Conformément à notre logique technique (« Industrial Shield »), GlowRate **rembourse automatiquement** les crédits dans les cas suivants :
| Cas | Plafond | Référence technique |
|-----|---------|---------------------|
| Échec du flux SSE avant la première variante | Jusqu'à 20 crédits | `refund_credits_sse_failure` |
| Auto-Pilot : économies déclenchées par le système | Jusqu'à 15 crédits | `refund_credits_autopilot` |
| Refund administratif (qualité défaillante) | Variable, sur examen | `refund_credits_atomic` |

### 3.5 Validité des crédits
Les crédits achetés sont valables **24 mois** à compter de la date d'achat. Au-delà, ils sont expirés sans remboursement.

---

## 4. Propriété intellectuelle

### 4.1 Photos originales
L'utilisateur **conserve l'intégralité des droits** sur les photos qu'il téléverse. En téléversant, il déclare détenir tous les droits requis (auteur, sujets photographiés, marques visibles).

### 4.2 Photos améliorées
**Les images générées par le Service appartiennent intégralement à l'utilisateur.** GlowRate concède à l'utilisateur une licence mondiale, perpétuelle, transférable et exclusive sur le résultat de la retouche pour tout usage personnel ou commercial.

### 4.3 Réutilisation par GlowRate
GlowRate **ne réutilise jamais** les photos pour entraîner ses modèles. Aucune photo n'est rendue publique sauf si l'utilisateur soumet explicitement son contenu à la file de modération communautaire (`moderation_queue`).

### 4.4 Marque GlowRate
Le nom « GlowRate », le logo, l'identité visuelle et les éléments graphiques associés restent la propriété exclusive de l'éditeur. Toute reproduction non autorisée est interdite.

---

## 5. Engagements de l'utilisateur

L'utilisateur s'engage à ne pas :
- Téléverser de contenu illicite, diffamatoire, pornographique, pédopornographique, ou violant les droits de tiers
- Utiliser le Service pour créer des deepfakes nuisibles ou tromper l'identité de tiers (cf. article 11)
- Tenter de contourner les limites techniques du Service (rate limits, fingerprint, RLS)
- Revendre ou redistribuer les crédits ou les fonctionnalités du Service
- Effectuer du reverse engineering ou de l'extraction massive de données

Tout manquement entraîne **suspension immédiate** sans préavis.

---

## 6. Droit de rétractation (consommateurs UE)

### 6.1 Principe
Conformément aux articles L221-18 et suivants du Code de la consommation français, le consommateur dispose d'un **délai de 14 jours** pour se rétracter d'un achat de crédits, sans avoir à motiver sa décision.

### 6.2 Exception (Art. L221-28)
Toutefois, ce droit **ne s'applique pas** lorsque les crédits ont été **partiellement ou totalement consommés** dans les 14 jours, l'utilisateur ayant donné son **accord exprès préalable** à l'exécution immédiate du Service et reconnu la perte de son droit de rétractation.

À l'achat, une case à cocher distincte sera proposée :
> ☐ Je demande l'exécution immédiate du Service et je reconnais que je perds mon droit de rétractation pour les crédits consommés.

### 6.3 Exercice
Pour exercer son droit, le consommateur peut envoyer un email à `support@glowrate.app` ou utiliser le formulaire dédié dans `Paramètres > Aide`.

---

## 7. Responsabilité — IA & Hallucinations

### 7.1 Nature non-déterministe
GlowRate s'appuie sur des modèles d'intelligence artificielle générative (Google Gemini, modèles via Replicate). Ces modèles produisent des résultats **non-déterministes** : la même image source peut générer des résultats différents à chaque exécution.

### 7.2 Limites de l'IA
Malgré nos efforts (Quantum Scoring, Biometric Locks, Identity Pass), l'IA peut :
- Produire des artefacts visuels inattendus (« hallucinations »)
- Ne pas comprendre certaines instructions complexes
- Échouer sur des photos très dégradées (bruit, flou extrême, sur-exposition)
- Modifier marginalement la fidélité d'identité (catégorie « stylistic tolerance » en mode Creative)

### 7.3 Exonération
GlowRate **ne saurait être tenu responsable** d'un résultat IA jugé non satisfaisant. Les remboursements automatiques (cf. article 3.4) couvrent les cas d'**échec technique** (panne, erreur API). Une simple insatisfaction esthétique n'ouvre pas droit à remboursement, sauf appréciation discrétionnaire de notre support.

### 7.4 Responsabilité de l'utilisateur
L'utilisateur reste **seul responsable** de :
- L'usage qu'il fait des images générées
- Le respect des droits des tiers (modèles, marques visibles, etc.)
- La conformité du contenu aux lois applicables (notamment en matière de deepfakes)

---

## 8. Disponibilité du Service

GlowRate s'efforce d'assurer une disponibilité 24/7 mais ne garantit pas une absence totale d'interruption (maintenance, panne tiers Gemini/Replicate, attaque DDoS). En cas d'indisponibilité prolongée (> 24h), les crédits consommés pendant cette période sont remboursés sur demande.

---

## 9. Données personnelles

Le traitement des données personnelles est régi par la [Politique de Confidentialité](./PRIVACY_POLICY.md). En particulier :
- L'utilisateur peut **supprimer son compte à tout moment** depuis `Profil > Supprimer mon compte` (effet immédiat sur DB et Storage, sous réserve d'obligations légales de conservation)
- Le traitement des marqueurs biométriques (« Character Lock ») est **strictement opt-in** et révocable

---

## 10. Modifications des CGU

GlowRate se réserve le droit de modifier les présentes CGU. Toute modification matérielle est notifiée par email avec un préavis de **30 jours**. L'utilisateur dispose alors du droit de résilier son compte sans frais s'il refuse les nouvelles conditions.

---

## 11. Contenu IA & deepfakes (Art. 50 IA Act 2024)

Conformément au Règlement (UE) 2024/1689 (« IA Act ») :
- Les images générées par GlowRate constituent du **contenu généré par intelligence artificielle**
- Lorsque le modèle source applique un marquage (watermark, SynthID Google), GlowRate préserve ce marquage
- L'utilisateur s'interdit d'utiliser le Service pour créer des images trompeuses représentant des personnes réelles sans leur consentement

---

## 12. Loi applicable & juridiction

Les présentes CGU sont régies par le **droit français**. Tout litige est soumis aux **tribunaux de Paris**, sous réserve des dispositions impératives applicables aux consommateurs (qui peuvent saisir les juridictions de leur domicile).

Avant tout contentieux, les parties s'engagent à rechercher une solution amiable. Le consommateur peut également recourir à la médiation de la consommation : https://www.economie.gouv.fr/mediation-conso

---

## 13. Contact

- **Support** : `support@glowrate.app`
- **Confidentialité** : `privacy@glowrate.app`
- **Mention légale** : pied de page de l'application

# 🚀 CHECKLIST LANCEMENT APP STORE + GOOGLE PLAY
## Glow Up Genius — Guide complet post-compte développeur

---

## TABLE DES MATIÈRES
1. [Apple Developer Account — Setup initial](#apple-setup)
2. [App Store Connect — Configuration app](#app-store-connect)
3. [IAP Apple — Abonnements + Boosts](#iap-apple)
4. [RevenueCat — Lier Apple + configurer Offerings](#revenuecat)
5. [Code — Câbler les prix dynamiques](#code)
6. [Soumission App Store — Checklist review](#soumission-apple)
7. [Google Play Developer — Setup initial](#google-setup)
8. [Google Play Console — Configuration app](#google-play-console)
9. [IAP Google — Abonnements + Boosts](#iap-google)
10. [RevenueCat — Lier Google](#revenuecat-google)
11. [Soumission Google Play — Checklist review](#soumission-google)
12. [Ordre recommandé](#ordre)

---

## 1. Apple Developer Account — Setup initial {#apple-setup}

### Compte (si pas encore fait)
- Aller sur developer.apple.com → Enroll
- Choisir **Individual** (99$/an) ou **Organization** (99$/an + D-U-N-S number si société)
- Attendre validation Apple (24h-48h)

### Après validation
- [ ] Accepter les accords Apple Developer + Paid Applications Agreement sur App Store Connect
- [ ] **Paid Applications Agreement OBLIGATOIRE** pour vendre des IAP — sans ça, aucun IAP n'est possible
- [ ] Renseigner les infos bancaires (RIB) et fiscales (formulaire W-8BEN si hors USA)
- [ ] Attendre validation bancaire (2-5 jours)

---

## 2. App Store Connect — Configuration app {#app-store-connect}

### Créer la fiche app
- [ ] Aller sur appstoreconnect.apple.com
- [ ] Nouvelle App → iOS → Bundle ID (créer sur developer.apple.com d'abord)
  - Bundle ID : ex. `com.glowupgenius.app` (DÉFINITIF, ne peut pas changer)
- [ ] Nom de l'app : **Glow Up Genius** (vérifier disponibilité — 30 chars max)
- [ ] SKU : ex. `glow-up-genius-001`
- [ ] Primary language : French ou English selon la cible principale

### Métadonnées (à préparer avant)
- [ ] **Description courte** (170 chars) — accroche en anglais + langues cibles
- [ ] **Description longue** (4000 chars) — features, quantum scoring, character lock, etc.
- [ ] **Keywords** (100 chars) — "glow up, photo enhancer, AI beauty, face retouch, portrait AI"
- [ ] **Screenshots** obligatoires :
  - iPhone 6.9" (iPhone 16 Pro Max) — 1290×2796px — **OBLIGATOIRE**
  - iPhone 6.5" (iPhone 14 Plus) — 1284×2778px — obligatoire
  - iPad Pro 12.9" — si tu veux iPad (optionnel)
  - Minimum 3 screenshots, maximum 10 par taille
- [ ] **App Preview video** (optionnel mais +40% conversion) — 15-30 secondes, même résolution
- [ ] **Icône** 1024×1024px — PNG sans transparence, sans arrondi (Apple l'ajoute)
- [ ] **URL Privacy Policy** — obligatoire pour apps avec données personnelles + IAP
- [ ] **URL Support** — obligatoire
- [ ] **Age rating** — remplir le questionnaire (contenu généré par IA → probablement 12+)
- [ ] **Category** : Photo & Video (primary), Health & Fitness (secondary)

### Informations sensibles spécifiques à déclarer
- [ ] **Face data / biometric** : déclarer que l'app analyse des visages → coche "Collect Face Data" dans App Privacy
- [ ] **Photos** : accès galerie photo → justifier l'usage
- [ ] **Tracking** : device fingerprint → déclarer ou retirer (voir item backlog #13)

---

## 3. IAP Apple — Abonnements + Boosts {#iap-apple}

### Groupe d'abonnements
- [ ] App Store Connect → Fonctionnalités → Abonnements intégrés
- [ ] Créer un **groupe d'abonnements** : "Glow Up Genius Premium"
- [ ] Créer les 3 abonnements dans le groupe :

| Product ID | Nom | Prix | Durée |
|-----------|-----|------|-------|
| `com.glowupgenius.essential.monthly` | Essential Monthly | 9,99€ | 1 mois |
| `com.glowupgenius.essential.yearly` | Essential Yearly | 99,99€ | 1 an |
| `com.glowupgenius.pro.monthly` | Pro Monthly | 15,99€ | 1 mois |
| `com.glowupgenius.pro.yearly` | Pro Yearly | 159,99€ | 1 an |
| `com.glowupgenius.elite.monthly` | Elite Monthly | 27,99€ | 1 mois |
| `com.glowupgenius.elite.yearly` | Elite Yearly | 269,99€ | 1 an |

- [ ] Pour chaque abonnement : ajouter localisations (FR, EN, DE, ES, IT, PT)
- [ ] Configurer la **free trial** pour Essential : 3 jours ou 7 jours
- [ ] Configurer les **prix par pays** (Apple propose automatiquement, vérifier EU)

### Boosts (achats ponctuels = Non-Renewing)
- [ ] Créer dans **Achats intégrés** (pas abonnements) → type "Consommable"

| Product ID | Nom | Prix | Crédits |
|-----------|-----|------|---------|
| `com.glowupgenius.boost.s` | Boost S — 80 crédits | 0,99€ | 80 |
| `com.glowupgenius.boost.m` | Boost M — 200 crédits | 1,99€ | 200 |
| `com.glowupgenius.boost.l` | Boost L — 400 crédits | 3,99€ | 400 |
| `com.glowupgenius.boost.xl` | Boost XL — 650 crédits | 5,99€ | 650 |
| `com.glowupgenius.boost.xxl` | Boost XXL — 1250 crédits | 9,99€ | 1250 |

> ⚠️ Les Product IDs doivent correspondre exactement à ceux configurés dans RevenueCat et reconnus par `productUtils.ts` (`boost_s|m|l|xl|xxl`)

---

## 4. RevenueCat — Lier Apple + configurer Offerings {#revenuecat}

### Lier App Store
- [ ] RevenueCat Dashboard → ton projet → Apple App Store
- [ ] Renseigner **Bundle ID** + **Shared Secret** (App Store Connect → Mon app → Informations → Shared Secret)
- [ ] Activer **App Store Server Notifications** : App Store Connect → Mon App → Notifications App Store → coller l'URL RevenueCat webhook

### Créer les Entitlements
- [ ] RevenueCat → Entitlements → "premium" (couvre essential + pro + elite)
- [ ] RevenueCat → Entitlements → "boost_credits" (pour les consommables)

### Créer les Products
- [ ] Importer les 11 Product IDs Apple dans RevenueCat (bouton "Import from App Store")

### Créer les Offerings
- [ ] RevenueCat → Offerings → "default" :
  - Package monthly : les 3 abonnements mensuels
  - Package yearly : les 3 abonnements annuels
- [ ] RevenueCat → Offerings → "boosts" :
  - Les 5 boosts consommables

### Vérifier le webhook vers Supabase
- [ ] RevenueCat → Project Settings → Webhooks → ajouter l'URL de `rc-webhook` Edge Function
- [ ] Header secret : `rc-webhook-secret` (valeur dans les variables d'env Supabase)
- [ ] Tester avec "Send test event" → vérifier que `rc-webhook/index.ts` répond 200

---

## 5. Code — Câbler les prix dynamiques {#code}

### Plans.tsx (TODO déjà marqué ligne 79)
```typescript
// Remplacer les prix hardcodés par :
const { currentOffering } = await Purchases.getOfferings();
const essentialMonthly = currentOffering?.monthly?.product;
price = essentialMonthly?.priceString ?? "9,99€"; // fallback hardcodé
```

### BillingPage.tsx — bouton d'achat
```typescript
// Actuellement : pas d'achat réel
// À ajouter : Purchases.purchasePackage(package)
const handlePurchase = async (pkg: PurchasesPackage) => {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  // rc-webhook prend le relais automatiquement
};
```

### BoostsPage ou BillingPage — section boosts
- Afficher les 5 boosts avec prix dynamique RevenueCat
- `Purchases.purchasePackage(boostPackage)` → RC webhook → `NON_RENEWING_PURCHASE` → crédits attribués (déjà géré côté backend)

### Restore Purchases
- Déjà implémenté (`BillingPage.tsx:270-292`) — vérifier que ça appelle `Purchases.restorePurchases()` ou l'endpoint `recover-purchase`

---

## 6. Soumission App Store — Checklist review {#soumission-apple}

### Avant de soumettre
- [ ] Build Xcode/React Native/Expo avec version correcte (CFBundleVersion incrémenté)
- [ ] Tester en **Sandbox** avec un compte test Apple (App Store Connect → Utilisateurs Sandbox)
- [ ] Tester le flux complet : signup → enhance → paywall → achat sandbox → crédits reçus
- [ ] Tester Restore Purchases en sandbox
- [ ] Tester les abonnements sandbox (renouvellement accéléré en sandbox)

### Checklist anti-rejet Apple
- [ ] Privacy Policy accessible publiquement (URL valide)
- [ ] Pas de mentions d'autres stores (Google Play, etc.) dans l'app
- [ ] Pas de liens vers site web pour acheter (Apple doit prendre sa commission)
- [ ] Toutes les features mentionnées dans les screenshots fonctionnent
- [ ] Pas de contenu placeholder ou "Coming soon"
- [ ] App ne crash pas sur iPhone 16 + iOS 17
- [ ] Face ID / Touch ID si utilisé → déclaré dans Info.plist
- [ ] Accès caméra/galerie → NSPhotoLibraryUsageDescription dans Info.plist (message en clair)
- [ ] Consentement biométrique visible avant Character Lock (RGPD + Apple guideline 5.1.1)

### Notes de review (champ obligatoire)
Expliquer à l'équipe Apple :
- Ce que fait l'app (AI portrait enhancement)
- Comment tester (compte test + crédits offerts)
- Pourquoi l'app analyse des visages (amélioration photo, pas identification)
- Préciser que les données ne quittent pas l'infrastructure (Supabase EU)

### Délais
- Première soumission : **2-7 jours** de review
- Mises à jour suivantes : **24-48h** en général
- Rejection → correction → nouvelle review : reprend le délai

---

## 7. Google Play Developer — Setup initial {#google-setup}

### Compte (25$ une seule fois, pas d'abonnement annuel)
- [ ] play.google.com/console → créer compte développeur
- [ ] Payer les 25$ (carte bancaire)
- [ ] Vérifier identité (photo ID parfois demandée depuis 2023)
- [ ] Remplir profil développeur complet

### Accord de distribution
- [ ] Accepter Distribution Agreement
- [ ] Configurer **compte marchand** Google Payments (RIB + infos fiscales)
- [ ] Si EU : déclarer TVA ou numéro OSS

---

## 8. Google Play Console — Configuration app {#google-play-console}

### Créer l'app
- [ ] Play Console → Créer une application
- [ ] Nom : **Glow Up Genius**
- [ ] Type : Application (pas jeu)
- [ ] Gratuite ou Payante : **Gratuite** (avec IAP)
- [ ] Déclarations : accepter les politiques

### Métadonnées
- [ ] **Description courte** (80 chars)
- [ ] **Description longue** (4000 chars)
- [ ] **Screenshots** :
  - Téléphone : min 2, max 8 — 1080×1920px recommandé
  - Tablette 7" et 10" (optionnel)
- [ ] **Icône** 512×512px PNG
- [ ] **Feature graphic** 1024×500px (bannière en haut du listing)
- [ ] **Vidéo promo** YouTube (optionnel)
- [ ] **Catégorie** : Photo & Vidéo
- [ ] **Tag** : Photography, AI

### Politique de confidentialité
- [ ] URL Privacy Policy (même que Apple)
- [ ] Formulaire **Data Safety** (obligatoire depuis 2022) :
  - Collecter des données : OUI (photo, email, données biométriques)
  - Partager avec des tiers : OUI (Gemini/Google, Replicate)
  - Chiffrement en transit : OUI
  - Suppression possible par l'utilisateur : OUI (Privacy page)

### Classement par âge
- [ ] Remplir questionnaire IARC (5 minutes)
- [ ] Résultat probable : **PEGI 3** ou **PEGI 12** selon les réponses sur contenu IA

---

## 9. IAP Google — Abonnements + Boosts {#iap-google}

### Abonnements
- [ ] Play Console → Monétisation → Produits → Abonnements
- [ ] Créer les mêmes 6 abonnements qu'Apple (Product IDs peuvent être identiques ou différents)

| Product ID | Prix mensuel suggéré |
|-----------|---------------------|
| `essential_monthly` | 9,99€ |
| `essential_yearly` | 99,99€ |
| `pro_monthly` | 15,99€ |
| `pro_yearly` | 159,99€ |
| `elite_monthly` | 27,99€ |
| `elite_yearly` | 269,99€ |

- [ ] Configurer les **offres d'introduction** (trial gratuit) pour Essential
- [ ] Prix locaux : Google propose automatiquement, ajuster EU si besoin

### Boosts (produits gérés = consommables)
- [ ] Play Console → Monétisation → Produits → Produits intégrés (Gérés)
- [ ] Créer les 5 boosts (même logique qu'Apple)

---

## 10. RevenueCat — Lier Google {#revenuecat-google}

- [ ] RevenueCat → ton projet → Google Play Store
- [ ] Renseigner **Package name** (ex. `com.glowupgenius.app`)
- [ ] Lier le compte de service Google (télécharger JSON depuis Google Cloud Console)
  - Google Cloud Console → IAM → Compte de service → créer + télécharger JSON
  - Donner les permissions Play Android Developer API
- [ ] Activer **Real-time Developer Notifications** (RTDN) :
  - Google Cloud Console → Pub/Sub → créer un topic
  - Play Console → Monétisation → configurer le topic Pub/Sub
  - RevenueCat → coller l'URL Pub/Sub
- [ ] Importer les Product IDs Google dans RevenueCat
- [ ] Vérifier que le même webhook Supabase reçoit les events Google (RevenueCat unifie Apple + Google → même webhook)

---

## 11. Soumission Google Play — Checklist review {#soumission-google}

### Tracks de publication
Google Play a un système de **tracks** progressifs — utiliser dans cet ordre :
1. **Internal testing** (jusqu'à 100 testeurs) → valider le flux IAP
2. **Closed testing (Alpha)** → groupe élargi
3. **Open testing (Beta)** → public limité
4. **Production** → rollout progressif (10% → 50% → 100%)

### Checklist anti-rejet Google
- [ ] Privacy Policy accessible
- [ ] Data Safety form complété honnêtement
- [ ] Pas de permissions non justifiées
- [ ] Contenu respecte les politiques (pas de nudité, contenu explicite)
- [ ] App fonctionne sur Android 8+ (minSdkVersion 26 recommandé)
- [ ] 64-bit obligatoire
- [ ] Consentement explicite pour données biométriques (RGPD + Google policy)
- [ ] Bouton "Supprimer mon compte" accessible (Play Policy depuis 2023 — **OBLIGATOIRE**)
  > ⚠️ Google exige un moyen de supprimer le compte depuis l'app depuis janvier 2024. La Privacy Page avec "Vider mon historique" + le futur "Supprimer mon compte" couvre ça.

### Délais
- Première soumission : **3-7 jours**
- Mises à jour : **quelques heures à 24h**
- Google rejette moins souvent qu'Apple mais les policies changent fréquemment

---

## 12. Ordre recommandé {#ordre}

```
SEMAINE 1 — Comptes & Setup
  ✓ Ouvrir Apple Developer Account
  ✓ Accepter Paid Applications Agreement + RIB
  ✓ Ouvrir Google Play Developer Account
  ✓ Configurer comptes marchands (Apple + Google)

SEMAINE 2 — IAP & RevenueCat
  ✓ Créer les 11 Product IDs Apple (6 abonnements + 5 boosts)
  ✓ Créer les produits Google Play
  ✓ Configurer RevenueCat : lier Apple + Google
  ✓ Configurer Offerings + webhook vers Supabase
  ✓ Tester webhook avec "Send test event"

SEMAINE 3 — Code & Tests
  ✓ Plans.tsx : remplacer prix hardcodés par priceString RC
  ✓ Ajouter Purchases.purchasePackage() dans BillingPage
  ✓ Tester en Sandbox Apple (flux complet)
  ✓ Tester en Internal Testing Google
  ✓ Vérifier crédits attribués après achat

SEMAINE 4 — Soumission
  ✓ Screenshots + metadata App Store Connect
  ✓ Screenshots + metadata Google Play Console
  ✓ Data Safety form Google + App Privacy Apple
  ✓ Soumettre Apple (Internal → TestFlight → Production)
  ✓ Soumettre Google (Internal → Alpha → Beta → Production 10%)
```

---

## ⚠️ Points critiques spécifiques à Glow Up Genius

| Risque | Mitigation |
|--------|-----------|
| **Analyse de visages** | Déclarer explicitement dans App Privacy (Apple) et Data Safety (Google). Préciser que c'est pour amélioration photo, pas identification. |
| **Character Lock biométrique** | Consentement RGPD existant dans le code — s'assurer qu'il est bien demandé AVANT l'activation |
| **Contenu IA généré** | Apple guideline 4.7 : apps avec génération de contenu IA doivent avoir une modération. Mentionner dans les notes de review. |
| **Achats hors store** | NE JAMAIS mentionner un site web pour acheter dans l'app. Tous les achats via IAP uniquement. |
| **Suppression compte (Google)** | Obligatoire depuis jan. 2024 — la Privacy Page "Vider mon historique" + futur bouton "Supprimer mon compte" couvrent ça |

---

*Document créé le 2026-05-06 — à mettre à jour après chaque soumission*

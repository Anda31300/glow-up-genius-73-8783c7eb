# TODO — Actions Humaines (non-code)
> Mis à jour le 2026-05-02. Ces items ne peuvent pas être faits par Claude — ils nécessitent tes comptes, ta carte bancaire ou tes contacts.

---

## 🔴 URGENT — Faire AUJOURD'HUI (bloquent la timeline)

### P0-7 — Créer compte Apple Developer
- [ ] Aller sur **developer.apple.com** → "Enroll"
- [ ] Payer **99$/an** (carte bancaire requise)
- [ ] Choisir : Individual ou Organization
- [ ] **Processing Apple : 1-3 jours** — chaque jour de retard = 1 jour de retard au launch iOS
- [ ] ⚠️ Après activation : candidater immédiatement au **Apple Small Business Program** (P0-10) → commission 15% au lieu de 30% potentiellement dès le 1er abonné

### P0-8 — Créer compte Google Play Console
- [ ] Aller sur **play.google.com/console**
- [ ] Payer **25$ one-time**
- [ ] Activation quasi-immédiate (quelques heures)
- [ ] ⚠️ Si compte PERSONNEL (pas organisation) : lancer le **closed testing** dès le 1er build stable — 12 testeurs opt-in × 14 jours continus requis avant production

### P0-11 — Recruter 12+ testeurs Google Play (si compte personnel)
- [ ] Trouver 12 contacts (amis, famille, communauté) prêts à tester l'app Android
- [ ] Les faire opt-in dans Play Console → closed testing track
- [ ] Les 14 jours doivent commencer dès J2 — attendre = retarder Android

---

## 🟠 CETTE SEMAINE — Avant soumission App Store

### P0-1 complémentaire — Créer l'image OG
- [ ] Créer une image **1200×630px** aux couleurs GlowRate (logo + tagline)
- [ ] La placer dans `/public/og-image.png`
- [ ] Tester via : **opengraph.xyz** en entrant l'URL du site

### P0-13 — Family Sharing = NON (à faire quand App Store Connect est actif)
- [ ] Dans **App Store Connect** → App → In-App Purchases
- [ ] Pour CHAQUE produit IAP créé (13 produits) : décocher "Family Sharing"
- [ ] ⚠️ C'est **irrévocable** une fois activé — ne pas cocher par erreur
- [ ] Par défaut Apple propose Family Sharing OFF → vérifier quand même

### P1-1 — Setup RevenueCat + IAP Products (dépend de P0-7 + P0-8)
- [ ] Créer un compte sur **app.revenuecat.com** (gratuit jusqu'à 2 500$/mois)
- [ ] Connecter App Store Connect et Google Play Console à RevenueCat
- [ ] Créer les **13 produits IAP** dans App Store Connect ET Google Play Console :

| SKU | Type | Prix |
|---|---|---|
| `gug_essential_yearly` | Auto-renewable subscription | **€109.99/an** (≈€9.16/mois effectif — vérifie tier Apple) |
| `gug_pro_yearly` | Auto-renewable subscription | **€175.99/an** (≈€14.66/mois effectif — vérifie tier Apple, sinon €179.99) |
| `gug_elite_yearly` | Auto-renewable subscription | **€307.99/an** (≈€25.66/mois effectif — vérifie tier Apple, sinon €309.99) |
| `gug_essential_monthly` | Auto-renewable subscription | 9,99€/mois |
| `gug_pro_monthly` | Auto-renewable subscription | 15,99€/mois |
| `gug_elite_monthly` | Auto-renewable subscription | 27,99€/mois |
| `gug_boost_s` | Consumable | 3,99€ |
| `gug_boost_m` | Consumable | 9,99€ |
| `gug_boost_xl` | Consumable | 22,99€ |

- [ ] Configurer les **7j free trial** sur les 3 plans yearly UNIQUEMENT (`gug_essential_yearly`)
- [ ] ⚠️ **Après avoir configuré les prix IAP** : mettre à jour `Plans.tsx:78/99/120` si Apple impose des tiers différents (ex: €179.99 au lieu de €175.99). Le calcul dynamique `yearlyPrice/12` et `Save €X/yr` s'adaptent automatiquement.
- [ ] Dans RevenueCat : créer 3 Offerings (Essential, Pro, Elite) + 1 Offering packs

### P1-2 — Intégrer RevenueCat SDK + brancher les boutons d'achat (CRITIQUE)

> **État actuel** : tous les boutons "Choose Plan" et boost "Buy" font `toast.info('paymentComingSoon')` — aucun achat réel n'est possible. C'est le bloc le plus important avant le launch.

**Étape 1 — Choisir le wrapper natif de l'app web**

L'app est une PWA React/Vite. Pour utiliser les IAP Apple/Google, il faut l'embarquer dans une coque native. 2 options :

| Option | Effort | Avantage |
|---|---|---|
| **Capacitor (recommandé)** | ~2h setup | Ajoute iOS/Android à ton projet Vite existant |
| React Native | Réécriture partielle | Trop lourd pour ce stade |

```bash
# Setup Capacitor
npm install @capacitor/core @capacitor/cli
npx cap init GlowRate app.glowrate.glowrate
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

**Étape 2 — Installer le plugin RevenueCat pour Capacitor**

```bash
npm install @revenuecat/purchases-capacitor
npx cap sync
```

**Étape 3 — Initialiser RevenueCat au démarrage de l'app** (`src/main.tsx` ou `src/App.tsx`)

```typescript
import { Purchases } from '@revenuecat/purchases-capacitor';
import { Capacitor } from '@capacitor/core';

if (Capacitor.isNativePlatform()) {
  await Purchases.configure({
    apiKey: import.meta.env.VITE_REVENUECAT_API_KEY, // iOS key ou Android key selon la plateforme
    appUserID: user?.id ?? null, // UUID Supabase = RevenueCat user ID
  });
}
```

- Clé iOS : RevenueCat Dashboard → Apps → iOS App → Public SDK Key
- Clé Android : RevenueCat Dashboard → Apps → Android App → Public SDK Key
- Ajouter `VITE_REVENUECAT_API_KEY` dans `.env` (et dans Cloudflare Workers env vars)

**Étape 4 — Remplacer les `toast.info('paymentComingSoon')` dans Plans.tsx**

Dans `src/pages/Plans.tsx`, les boutons "Choose Plan" (`ligne ~331`) et boost "Buy" (`ligne ~388`) font actuellement un toast. À remplacer par :

```typescript
const handlePurchase = async (productId: string) => {
  if (!Capacitor.isNativePlatform()) {
    toast.info('Available on iOS and Android app');
    return;
  }
  try {
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.availablePackages.find(
      p => p.product.identifier === productId
    );
    if (!pkg) { toast.error('Product not found'); return; }
    await Purchases.purchasePackage({ aPackage: pkg });
    // Webhook RevenueCat → Supabase rc-webhook → crédits mis à jour automatiquement
    toast.success('Subscription active!');
  } catch (e) {
    if ((e as any).code !== 'PURCHASE_CANCELLED') toast.error('Purchase failed');
  }
};
```

Mapping productId à utiliser :
- Essential Monthly → `gug_essential_monthly`
- Essential Yearly → `gug_essential_yearly`
- Pro Monthly → `gug_pro_monthly`
- Pro Yearly → `gug_pro_yearly`
- Elite Monthly → `gug_elite_monthly`
- Elite Yearly → `gug_elite_yearly`
- Boost S → `gug_boost_s` (etc.)

**Étape 5 — Restore Purchases (Settings.tsx)**

Remplacer le fallback web actuel (`Settings.tsx:125`) par :

```typescript
if (Capacitor.isNativePlatform()) {
  await Purchases.restorePurchases();
  // RevenueCat renvoie RENEWAL webhook → rc-webhook → crédits restaurés
} else {
  // fallback actuel (appel edge function recover-purchase)
}
```

**Étape 6 — Configurer le webhook RevenueCat**

Dans **RevenueCat Dashboard → Project → Integrations → Webhooks** :
- URL : `https://edokwhbnurvgirjtzmyf.supabase.co/functions/v1/rc-webhook`
- Secret : générer un secret → copier dans Supabase Secrets comme `REVENUECAT_WEBHOOK_SECRET`
- Events à activer : INITIAL_PURCHASE, RENEWAL, CANCELLATION, EXPIRATION, BILLING_ISSUE, PRODUCT_CHANGE, NON_RENEWING_PURCHASE

**Étape 7 — Tester le flow complet en Sandbox**

1. App Store Connect → Users & Access → Sandbox Testers → créer un email de test
2. Sur iPhone (TestFlight ou device dev), se connecter avec le compte Sandbox
3. Acheter un plan → vérifier dans Supabase Dashboard → Table `profiles` → `subscription_status` changé
4. Vérifier que les crédits sont bien crédités

### P1-11 complémentaire — Email de retry paiement échoué
- [ ] Configurer l'envoi d'email via Resend / Postmark / SendGrid
- [ ] Ajouter la variable d'env `RESEND_API_KEY` (ou équivalent) dans Supabase Dashboard
- [ ] URL du lien de retry dans l'email = profil Settings

---

## 🟡 SEMAINE 2 — Avant soumission

### J12-J14 — TestFlight iOS (beta technique obligatoire)
- [ ] Build l'app iOS (une fois RevenueCat intégré)
- [ ] Upload sur **TestFlight** via Xcode ou `xcrun altool`
- [ ] Inviter **10-20 testeurs** (amis, beta testeurs)
- [ ] Laisser tourner 48h minimum — corriger les bugs avant App Store review

### J12-J14 — Notes for Review Apple
Préparer un document pour l'équipe de review Apple :
- [ ] **Compte de test** : email + mot de passe d'un compte avec crédits prêts
- [ ] **Crédits de test** : le compte test doit avoir des crédits (le créditer manuellement en DB)
- [ ] **Comment déclencher le paywall** : générer une image en mode freemium
- [ ] **Comment tester IAP** : utiliser un compte Sandbox créé dans App Store Connect
- [ ] **Mention IA** : préciser que l'app utilise Gemini et Replicate pour la génération d'images
- [ ] **Modération** : décrire le mécanisme de signalement (bouton 🚩 dans les résultats)
- [ ] **Contenu adultes** : préciser que des vérifications de consentement âge 18+ sont en place

### Screenshots App Store (obligatoires pour submission)
- [ ] **6.5" iPhone** : 3-5 screenshots (Upload, résultats, plans)
- [ ] **5.5" iPhone** : mêmes screenshots adaptés
- [ ] **iPad** (si app universelle) : adapter
- [ ] Outil suggéré : **screenshots.so** ou Figma

---

## 🟢 SEMAINE 3 — Soumission & Launch

### J15 — Soumettre sur App Store Connect
- [ ] App Store Connect → "New Version" → remplir toutes les métadonnées
- [ ] Catégorie : **Photo & Video**
- [ ] Description : mentionner "AI-powered", "photo enhancement", "scoring"
- [ ] Keywords : photo, enhancement, AI, beauty, portrait, rating, glow, retouch
- [ ] Age rating : 12+ (contenu IA, pas de violence/sexe)
- [ ] Privacy URL : lien vers la Privacy Policy (à créer — P2-1)
- [ ] Soumettre → **review 1-7 jours**

### J15 — Soumettre sur Google Play Console
- [ ] Play Console → "Create new release" → Production track
- [ ] Remplir la fiche store (description, screenshots, catégorie)
- [ ] Data safety section : déclarer les données collectées (images, emails)
- [ ] Soumettre → **review 1-3 jours**

### J21 — Shadow launch (48h avant marketing)
- [ ] App live mais pas de communication publique
- [ ] Tester avec 5-10 proches : webhooks RevenueCat, crédits, génération
- [ ] Vérifier le dashboard admin : coûts API, signalements
- [ ] Si tout OK → J23 : lancer la communication marketing

---

## 📋 Variables d'environnement à configurer (Supabase Dashboard)

Dans **Supabase Dashboard → Edge Functions → Secrets** :

| Variable | Description | Valeur |
|---|---|---|
| `REVENUECAT_WEBHOOK_SECRET` | Pour valider les webhooks RevenueCat | Disponible dans RC Dashboard → Webhooks |
| `APP_URL` | URL canonique de l'app | `https://glowrate.io` |
| `WATERMARK_LOGO_URL` | URL du logo watermark | URL Supabase Storage du logo GlowRate |
| `RESEND_API_KEY` | Pour les emails de retry paiement | Depuis resend.com |

---

## 💳 Récap des coûts à prévoir

| Item | Coût | Quand |
|---|---|---|
| Apple Developer Program | 99$/an | Aujourd'hui |
| Google Play Console | 25$ one-time | Aujourd'hui |
| RevenueCat | Gratuit jusqu'à 2 500$/mois revenue | Dès signup |
| Resend (emails) | Gratuit jusqu'à 3 000 emails/mois | Avant J15 |
| Domain glowrate.io (canonique) | ~30-40€/an | Renouvellement — glowrate.app à garder en simple redirection 301 |

---

*Document généré le 2026-05-02 — Session de développement launch GlowRate*

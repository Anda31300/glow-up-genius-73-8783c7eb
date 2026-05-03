# GlowRate — Sprint Execution Report
## Rapport d'exécution vivant — P0 / P1 / P2

**Projet :** GlowRate (glowrate.app)  
**Protocole :** MASTER MISSION PROTOCOL v16.5  
**Auteur :** Claude Sonnet 4.6 (Lead Architect & CTO)  
**Initialisation :** 2026-05-03  

> Ce document est la **source unique de vérité** pour le suivi d'exécution du plan de lancement.  
> Il est mis à jour à chaque sprint complété. Chaque item documente : ce qui existait avant, ce qui a été fait, pourquoi, et la preuve dans le code.

---

## Pricing v10 — Référence

| Plan | Prix mensuel | Prix annuel | Crédits/mois | Trial |
|---|---|---|---|---|
| **Essential** | €9.99/mo | €119.99/an (= ×12) | 400 cr | 120cr · 7j · Yearly only |
| **Pro** | €15.99/mo | €191.99/an (= ×12) | 650 cr | — |
| **Elite** | €27.99/mo | €335.99/an (= ×12) | 1 250 cr | — |
| Freemium | €0 | — | 20 cr one-time | — |

**Logique miroir :** les plans copient exactement les boosts L/XL/XXL au même prix — ratio cr/€ cohérent, marges identiques (53%/52%/47%).  
**Boosts :** S €2.99/80cr · M €5.99/200cr · L €9.99/400cr · XL €15.99/650cr · XXL €27.99/1250cr

### 5 Invariants non-négociables
1. `credits` ne peut jamais descendre sous 0
2. `boost_credits` n'est jamais modifié par un événement de facturation (RENEWAL, BILLING_ISSUE, EXPIRATION, etc.)
3. Aucun crédit plan ni bonus n'est distribué sans `has_successful_charge = true`
4. Tous les événements RevenueCat doivent être idempotents
5. Un downgrade ne détruit jamais les crédits de la période en cours

---

---

# SPRINT P0 — AVANT SOUMISSION APP STORE

**Objectif :** rendre l'app soumissable à l'App Store et au Google Play, sans risque de rejection, sans incohérence de pricing, sans risque financier au lancement.  
**Date d'exécution :** 2026-05-03  
**Résultat :** 7/7 items dev ✅ · 0 erreur TypeScript · 10/10 vérifications de régression PASS

---

## ✅ P0-9 — rc-webhook : crédits v10 (Essential 400 / Pro 650 / Elite 1250)

### Avant
```
creditsForTier('essential') = 400  ✅
creditsForTier('pro')       = 600  ❌ (devait être 650)
creditsForTier('elite')     = 1200 ❌ (devait être 1250 — avait été "corrigé" à 1000 par erreur)
```

### Après
```
creditsForTier('essential') = 400   ✅
creditsForTier('pro')       = 650   ✅
creditsForTier('elite')     = 1250  ✅
```

### Pourquoi ces valeurs
La logique **miroir boost ↔ plan** : le Boost XL coûte €15.99 et donne 650cr → le plan Pro coûte €15.99/mois et donne 650cr. Cohérence parfaite : acheter un boost = "un mois de plan à la carte". Les 600 et 1000 étaient des approximations qui cassaient cette cohérence.

### Fichiers modifiés
- `supabase/functions/rc-webhook/index.ts` lignes 31–37 : fonction `creditsForTier()`

### Migration associée
- `supabase/migrations/20260503_p0_yearly_bonus_system.sql` : backfill de tous les profils existants (Pro 600→650, Elite 1200→1250)

---

## ✅ P0-8 — rc-webhook : FREE_TRIAL handler + système de bonus J+8/J+15

### Avant
Le rc-webhook ne gérait pas le FREE_TRIAL. L'événement `INITIAL_PURCHASE` traitait tous les achats de la même manière : il donnait les crédits du plan et c'est tout. Résultat : si un utilisateur démarrait un trial, il recevait 400cr (Essential) alors que le design prévu était 120cr Nano-only pendant 7 jours.

Il n'existait aucun mécanisme de bonus J+8/J+15 (crédits offerts 8 et 15 jours après la souscription annuelle pour récompenser la fidélité).

### Après
Deux nouvelles fonctions helpers :
```typescript
isYearlyEssentialTrial(productId, periodType)
// Retourne true UNIQUEMENT si :
//   - period_type = 'TRIAL' (RevenueCat)
//   - product_id contient 'essential' ET ('yearly'|'annual'|'_yr')
// Le trial n'est disponible que sur Essential Yearly — pas Pro, pas Elite

grossYearlyBonus(tier)
// Essential → 100cr · Pro → 200cr · Elite → 300cr
// Montants bruts distribués à J+8 et J+15 (sans déduction trial)
```

Nouveau comportement `INITIAL_PURCHASE` :

**Cas 1 — Trial (Essential Yearly uniquement) :**
```
subscription_status  = 'trialing'
credits              = 120         ← trial credits (Nano only — enforce dans enhance-image)
has_successful_charge = false       ← pas encore payé
yearly_bonus_j8_pending  = 100     ← sera distribué à J+8 si paiement confirmé
yearly_bonus_j15_pending = 100     ← sera distribué à J+15
credits_period_start_at  = NOW()
```

**Cas 2 — Achat direct (sans trial, ou Pro/Elite) :**
```
subscription_status  = tier (essential/pro/elite)
credits              = 400/650/1250
has_successful_charge = true
yearly_bonus_j8_pending  = 100/200/300 (si yearly, sinon 0)
yearly_bonus_j15_pending = 100/200/300 (si yearly, sinon 0)
credits_period_start_at  = NOW()
```

Les bonus J+8 et J+15 sont **distribués automatiquement par un cron SQL** (`distribute_yearly_bonuses()`) qui tourne à 09:00 UTC chaque jour. Le cron vérifie :
- `yearly_bonus_j8_pending > 0`
- `has_successful_charge = true`
- `billing_grace_period_until IS NULL` (pas en billing issue)
- `credits_period_start_at + 8 jours <= NOW()` (pour J+8)

**Wording EU affiché :** *"7-day free trial · 120 credits included · no charge until day 8 · cancel anytime before day 7"*

### Fichiers modifiés
- `supabase/functions/rc-webhook/index.ts` : helpers + INITIAL_PURCHASE + RENEWAL + REFUND + EXPIRATION + PRODUCT_CHANGE

### Migrations créées
- `supabase/migrations/20260503_p0_yearly_bonus_system.sql` : nouvelles colonnes DB + fonction cron

**Nouvelles colonnes ajoutées à `profiles` :**

| Colonne | Type | Valeur défaut | Description |
|---|---|---|---|
| `boost_credits` | INTEGER | 0 | Crédits achetés via boost IAP — jamais reset |
| `yearly_bonus_j8_pending` | INTEGER | 0 | Bonus en attente de distribution à J+8 |
| `yearly_bonus_j15_pending` | INTEGER | 0 | Bonus en attente de distribution à J+15 |
| `has_successful_charge` | BOOLEAN | false | Paiement réel confirmé — requis pour distribuer les bonus |
| `credits_period_start_at` | TIMESTAMPTZ | NULL | Début de la période IAP en cours (reset à chaque RENEWAL) |

---

## ✅ P0-9 inclus aussi : tous les handlers rc-webhook mis à niveau

En même temps que P0-8, tous les handlers ont été réécrits pour être cohérents avec le nouveau modèle :

| Handler | Nouveau comportement |
|---|---|
| **RENEWAL** | Hard reset `credits = creditsForTier(tier)` · `has_successful_charge = true` · `credits_period_start_at = NOW()` · recréation bonuses pending (BRUT, sans déduction trial) · efface le statut `trialing` |
| **BILLING_ISSUE** | Grace period 3j inchangée · credits existants non touchés · pending bonuses gelés automatiquement (le cron ignore les users avec billing_grace actif) |
| **EXPIRATION** | Vérification grace period active (fix bug FM9 préexistant) · puis freemium · `credits = 0` · `yearly_bonus_j8_pending = 0` · `yearly_bonus_j15_pending = 0` · `boost_credits` inchangé |
| **CANCELLATION** | Si `is_refund = true` → freemium, credits = 0, pending = 0, boost_credits inchangé. Si normal → aucun changement (EXPIRATION s'en occupera) |
| **PRODUCT_CHANGE** | Upgrade = additif `credits_actuels + (nouveau_plan - ancien_plan)` · Downgrade = credits inchangés jusqu'au RENEWAL · Pending recalculés au nouveau tier |

---

## ✅ P0-5 — Force Light Mode

### Avant
`VariantCarousel.tsx` et `History.tsx` avaient 0 classes `dark:`. L'Apple reviewer utilise le dark mode par défaut. Résultat : cartes blanches sur fond noir, textes illisibles → **rejection garantie Guideline 2.1**.

Implémenter un dark mode complet aurait pris 3+ jours et risqué des régressions. Décision : **Force Light Mode** pour le lancement, Dark Mode V1.1 en P2 post-approval.

### Après — 3 couches de protection

**Couche 1 — WebView HTML (`index.html:28`) :**
```html
<meta name="color-scheme" content="light" />
```
Force le WebView (navigateur intégré Capacitor) à toujours rendre en mode clair, même si le système est en dark mode. C'est le signal le plus fort que comprend le navigateur.

**Couche 2 — Status bar Apple (`src/components/ThemeColorManager.tsx:41`) :**
```typescript
// Avant : metaAppleStatusBar.setAttribute('content', isDark ? 'black-translucent' : 'default');
// Après :
metaAppleStatusBar.setAttribute('content', 'default'); // toujours light jusqu'à Dark Mode V1.1
```
La meta `apple-mobile-web-app-status-bar-style` contrôle la couleur de la barre de statut iOS. `'default'` = fond clair. Avant, elle basculait sur `'black-translucent'` en dark mode — ce qui est incohérent si on force light.

**Couche 3 — Plugin Capacitor (`capacitor.config.json`) :**
```json
"StatusBar": {
  "style": "Light",
  "backgroundColor": "#ffffff"
}
```
Configure le plugin Capacitor StatusBar pour qu'il initialise toujours en mode clair dès le démarrage natif, avant même que la WebView se charge.

**Note humaine requise :** quand `npx cap add ios` est lancé, ajouter dans `ios/App/App/Info.plist` :
```xml
<key>UIUserInterfaceStyle</key>
<string>Light</string>
```
Le `capacitor.config.json` est déjà prêt. Cette ligne Info.plist est la dernière étape.

### Fichiers modifiés
- `index.html` ligne 28
- `src/components/ThemeColorManager.tsx` ligne 41
- `capacitor.config.json` (créé)

---

## ✅ P0-6 — Daily budget guard + table daily_usage_counters

### Avant
Le flag `max_daily_spend_eur = '30'` existait dans la table `system_flags` (ajouté lors d'un sprint précédent) **mais n'était jamais lu en runtime**. C'est-à-dire que la protection était déclarée mais pas branchée : un spike viral de 600 utilisateurs actifs pouvait générer $360 de frais Replicate en 48h sans aucune alerte ni blocage.

### Après

**Nouveau flow dans `enhance-image/index.ts` avant toute déduction de crédits :**

```
1. Fetch system_flags.max_daily_spend_eur  → ex: "30" (€30/jour)
2. Fetch daily_usage_counters WHERE date = aujourd'hui → ex: €18.40
3. Si €18.40 >= €30 → retourner HTTP 503 "Service temporarily unavailable"
4. Sinon → continuer normalement (déduction crédits + appel IA)
5. Après déduction réussie → increment daily_usage_counters (fire-and-forget)
```

**Pourquoi fire-and-forget pour l'increment ?** L'increment n'est pas critique pour la requête en cours. Si il échoue (rare), la prochaine requête lira juste un compteur légèrement sous-estimé — pas de conséquence grave. Bloquer la génération pour un compteur est plus risqué que de le laisser passer.

**Coût par génération = `creditCost × €0.008`** (safety factor €0.008/cr).

**Nouvelle table `daily_usage_counters` :**
```sql
CREATE TABLE daily_usage_counters (
  date             DATE PRIMARY KEY DEFAULT CURRENT_DATE,
  total_cost_eur   NUMERIC(10,4) NOT NULL DEFAULT 0,
  generation_count INTEGER NOT NULL DEFAULT 0
);
```

### Fichiers modifiés
- `supabase/functions/enhance-image/index.ts` lignes 500–522 (guard) et ~559 (increment)
- `supabase/migrations/20260503_p0_daily_usage_counters.sql` (créé)

---

## ✅ P0-7 — Gemini NSFW guard (réponse UNSAFE → 422)

### Avant
Quand Gemini refusait d'analyser une image (contenu sensible), il levait une erreur avec le message `"Gemini blocked content: SAFETY"`. Cette erreur remontait jusqu'au catch global et retournait un **HTTP 500** avec le message générique "Analysis failed. Please try again."

Problème 1 : un 500 déclenche Sentry + auto-report Telegram + `user_feedback` automatique → bruit dans les logs pour un cas qui est normal et attendu.  
Problème 2 : Apple peut rejeter une app si elle génère des crashs inexpliqués lors de la review.  
Problème 3 : sans mention dans les "Notes for Review" Apple, un account ban est possible si Apple voit l'app traiter du contenu NSFW sans protection visible.

### Après
Dans le catch block des deux fonctions, **avant** le traitement générique des erreurs :

```typescript
if (errMsg.includes('blocked content') || errMsg.includes('blockReason') || errMsg.includes('SAFETY')) {
  console.warn(`[NSFW] Gemini safety block`);
  return new Response(
    JSON.stringify({
      ok: false,
      code: 'CONTENT_MODERATED',
      message: 'This image could not be analyzed. Please try with a different photo.'
    }),
    { status: 422 } // 422 Unprocessable Entity — contenu refusé, pas une erreur serveur
  );
}
// → continue vers le traitement d'erreur générique (Sentry, auto-report)
```

**Pourquoi 422 et pas 400 ou 403 ?** Le 422 (Unprocessable Entity) est la réponse HTTP standard pour "la requête est bien formée mais le contenu ne peut pas être traité". C'est sémantiquement correct : la photo est reçue, mais son contenu est problématique.

**Note humaine associée (P0-7) :** mentionner dans les "Notes for Review" Apple que l'app utilise Gemini pour filtrer le contenu NSFW. Cela évite le bannissement de compte dev si l'Apple reviewer soumet une image sensible.

### Fichiers modifiés
- `supabase/functions/analyze-image/index.ts` ligne 2106 (dans catch)
- `supabase/functions/enhance-image/index.ts` ligne 3879 (dans catch)

---

## ✅ P0-10 — Plans.tsx sync v10 + 6 fichiers i18n

### Avant
`src/pages/Plans.tsx` affichait :
- **Basic** à €9.99 avec "500 crédits/mois"
- **Standard** à €19.99 avec "850 crédits/mois"
- **Pro** à €49.99 avec "1200 crédits/mois"

Ces noms, prix et crédits ne correspondaient à rien dans le backend. Un utilisateur souscrivant "Pro" dans l'UI voyait en réalité le plan `essential` (400cr) dans la DB. Divergence garantissant des reviews 1★ dès J+1.

Il n'existait aucun toggle mensuel/annuel. La distinction yearly n'était pas visible.

### Après

**3 plans réels avec toggle billing :**

```typescript
const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
// Défaut = yearly pour mettre en valeur les bonus credits

const plans = [
  { tier: 'essential', monthlyPrice: '€9.99', yearlyPrice: '€119.99', hasTrial: billingCycle === 'yearly' },
  { tier: 'pro',       monthlyPrice: '€15.99', yearlyPrice: '€191.99', hasTrial: false },
  { tier: 'elite',     monthlyPrice: '€27.99', yearlyPrice: '€335.99', hasTrial: false },
]
```

**currentPlan matching :** `subscription_status = 'trialing'` → affiché comme Essential (l'user est bien sur Essential, juste en période trial).

**Badge trial** visible uniquement sur Essential en vue Yearly :
```tsx
{plan.hasTrial && (
  <div className="...bg-green-500/10 border-green-500/20...">
    <Gift /> "7-day free trial · 120 credits · no charge until day 8"
  </div>
)}
```

**Badge bonus yearly** visible sur tous les plans payants en vue Yearly :
```tsx
{billingCycle === 'yearly' && plan.tier !== 'freemium' && (
  <Sparkles /> "+ Bonus credits at J+8 and J+15"
)}
```

**6 fichiers i18n mis à jour** (en / fr / de / es / it / pt) — nouvelles clés ajoutées :
- `essentialFeature1-5` / `essentialLimits`
- `proFeature1-5` / `proLimits` (redéfinies — ancienne valeur était Standard)
- `eliteFeature1-5` / `eliteLimits` (nouvelles)
- `periodYearly` · `monthlyBilling` · `yearlyBilling`
- `trialBadge` · `yearlyBonusHint` · `yearlyBonusCredits`

Les anciennes clés (`basicFeature*`, `standardFeature*`) ont été conservées avec les nouvelles valeurs pour compatibilité.

### Fichiers modifiés
- `src/pages/Plans.tsx` (réécrit)
- `src/lib/translations/en.ts` · `fr.ts` · `de.ts` · `es.ts` · `it.ts` · `pt.ts`

---

## ✅ P1-2 inclus — rc-webhook RENEWAL yearly bonus

Inclus dans la même session P0-8 car logiquement lié au même module.

### Avant
`RENEWAL` faisait `GREATEST(profile.credits, creditsForTier(tier))` — donc les crédits ne descendaient jamais. Si un user avait 1200cr accumulés, le reset mensuel ne les réduisait pas. Contraire au SSOT "credits reset à 0 chaque période IAP".

### Après
`RENEWAL` fait un **hard reset** : `credits = creditsForTier(tier)` (400/650/1250). C'est le moment RevenueCat qui définit la nouvelle période — pas un cron calendaire.

En plus du reset, si le plan est yearly, les pending bonuses sont recréés en montants BRUTS (100/200/300 — sans déduction trial, car le trial était la 1ère année uniquement) :
```typescript
yearly_bonus_j8_pending  = isYearly ? grossYearlyBonus(tier) : 0
yearly_bonus_j15_pending = isYearly ? grossYearlyBonus(tier) : 0
credits_period_start_at  = NOW()
has_successful_charge    = true
```

Le cron `distribute_yearly_bonuses()` distribuera ces bonuses 8j et 15j plus tard.

---

## ✅ Bonus session — CLAUDE.md fix

`CLAUDE.md` référençait `instructions.txt` comme fichier de directives de mission. Ce fichier n'existait pas / n'était pas le bon fichier. Corrigé :

```
Avant : 1. READ `instructions.txt` for current mission directives
Après : 1. READ `MASTER_MISSION_PROTOCOL.md` for current mission directives
```

---

## ✅ Bonus session — HTML pricing + premortem mis à jour

- `docs/audits/pricing-2026-05-03.html` : nouveau document HTML complet avec pricing v10, logique miroir boost, SSOT billing, invariants, infra serverless
- `docs/audits/premortem-report-2026-05-02.html` : scorecard AXE 11 corrigé (400/650/1250), yearly prices corrigées, checklist mise à jour

---

## Vérification post-résolution (agents parallèles)

### Audit-Source (7/7 DONE)

| Item | Preuve code | Résultat |
|---|---|---|
| P0-9 crédits v10 | `rc-webhook/index.ts:31-37` creditsForTier() → 400/650/1250 | ✅ DONE |
| P0-8 FREE_TRIAL | `rc-webhook/index.ts:51` isYearlyEssentialTrial() · `index.ts:165` INITIAL_PURCHASE split · trial 120cr/trialing/pending 100 | ✅ DONE |
| P0-5 Force Light | `index.html:28` color-scheme:light · `ThemeColorManager.tsx:41` 'default' · `capacitor.config.json:6` StatusBar Light | ✅ DONE |
| P0-6 Daily budget | `enhance-image/index.ts:500-522` guard avant déduction · `index.ts:559` increment · migration SQL existe | ✅ DONE |
| P0-7 NSFW guard | `analyze-image/index.ts:2106` 422 catch · `enhance-image/index.ts:3879` idem | ✅ DONE |
| P0-10 Plans.tsx | `Plans.tsx:20` billingCycle · tiers essential/pro/elite · €119.99/€191.99/€335.99 · hasTrial Essential only · `en.ts` essentialFeature1 ✓ | ✅ DONE |
| Migration yearly | 5 colonnes · distribute_yearly_bonuses() · cron '0 9 * * *' | ✅ DONE |

### Regression check (10/10 PASS)

| Vérification | Preuve | Résultat |
|---|---|---|
| RENEWAL set credits + has_successful_charge + credits_period_start_at | `rc-webhook:210-220` | ✅ PASS |
| EXPIRATION cancels yearly_bonus_j8/j15_pending | `rc-webhook:319-329` → `= 0` | ✅ PASS |
| BILLING_ISSUE billing_grace_period_until 3 jours | `rc-webhook:259-264` | ✅ PASS |
| CANCELLATION normal = update_at only (pas de downgrade) | `rc-webhook:241-243` else branch | ✅ PASS |
| Profile SELECT inclut les 5 nouvelles colonnes | `rc-webhook:149` — toutes présentes | ✅ PASS |
| Guard daily budget AVANT deduct_credits_atomic | Guard lignes 500-522 · deduction ligne 536 | ✅ PASS |
| Plans.tsx essentialFeature1-5 keys dans en.ts | `en.ts:1283-1299` | ✅ PASS |
| Plans.tsx eliteFeature1-5 keys dans en.ts | `en.ts:1295-1299` | ✅ PASS |
| ThemeColorManager theme-color toujours mis à jour | `ThemeColorManager.tsx:31` setAttribute(themeColor) | ✅ PASS |
| Status bar locked à 'default' | `ThemeColorManager.tsx:41` | ✅ PASS |

**TypeScript :** `node_modules/.bin/tsc --noEmit` → **0 erreurs**

---

---

# P0 HUMAIN — Actions requises (non-code)

> Ces actions ne peuvent être effectuées que par un humain avec accès aux portails Apple/Google/Replicate. Elles sont **bloquantes** pour la soumission App Store.

---

## ⚠️ P0-1 — Apple Developer Program (Individuel)

**Pourquoi bloquant :** Sans compte Apple Developer, impossible de soumettre l'app sur l'App Store, impossible de configurer RevenueCat pour iOS, impossible de tester les IAP en sandbox.

**Détail critique :** Choisir le compte **Individuel** (€99/an), **pas Organisation**. Le compte Organisation nécessite un numéro DUNS (14 jours de traitement minimum). Le compte Individuel est validé en 1–3 jours.

**Action :** Aller sur `developer.apple.com` → "Enroll" → "Individual" → payer €99/an.

**Signal d'alerte :** Si J+2 sans email de confirmation Apple → délai de traitement anormal, contacter le support Apple immédiatement.

---

## ⚠️ P0-2 — Google Play Console + closed testing J0

**Pourquoi bloquant :** Google Play impose un **14-day wall** : l'app ne peut pas passer en production tant que 12 testeurs n'ont pas utilisé la version closed testing pendant au moins 14 jours consécutifs. Chaque jour de retard sur ce démarrage = 1 jour de retard sur Android en production.

**Action :**
1. Créer compte Google Play Console ($25 one-time)
2. Créer l'app, uploader un premier APK de test
3. Démarrer le closed testing track
4. Recruter 12 testeurs via la landing page (P0-12) et les faire opt-in

**Calcul :** Si closed testing démarre J0 (jour du lancement iOS), Android sera dispo en production au minimum J+16.

---

## ⚠️ P0-3 — Family Sharing → OFF sur les 12 IAPs

**Pourquoi critique :** Si Family Sharing est activé sur les IAPs, chaque membre d'une famille de 6 peut utiliser l'abonnement acheté par une seule personne. Coût ×6 pour nous, revenu ×1. Décision irréversible une fois l'app soumise.

**Les 12 IAPs à configurer :**
- Essential Monthly · Essential Yearly
- Pro Monthly · Pro Yearly
- Elite Monthly · Elite Yearly
- Boost S · Boost M · Boost L · Boost XL · Boost XXL
- (+ 1 IAP freemium si nécessaire)

**Action :** App Store Connect → chaque IAP → "Family Sharing" → OFF.

**⛔ TRIPLE-CHECK OBLIGATOIRE avant soumission.** Irréversible.

---

## ⚠️ P0-4 — Privacy Nutrition Label App Store

**Pourquoi bloquant :** Apple refuse automatiquement les apps dont le privacy label est vide ou incomplet. GlowRate stocke des données biométriques (`face_descriptions`, `detected_skin_tone`, `bigonial_width`) qui doivent être déclarées explicitement.

**Ce qu'il faut déclarer :**
- **Face data** (biometric identifier) — utilisé pour analyse IA, non partagé
- **Photos or videos** — uploadées par l'utilisateur pour traitement
- **Usage data** — analytics GA4 (consent-gated)
- **Identifiers** — user ID Supabase

**Action :** App Store Connect → l'app → "Privacy" → remplir chaque catégorie.

---

## ⚠️ P0-5 (iOS) — Info.plist UIUserInterfaceStyle=Light

**Quand :** Après avoir lancé `npx cap add ios` (initialisation du projet Capacitor iOS).

**Pourquoi :** Le `capacitor.config.json` et la meta `color-scheme:light` gèrent la WebView, mais iOS lui-même peut forcer le dark mode sur la barre native. `UIUserInterfaceStyle=Light` dans Info.plist est le verrou natif définitif.

**Action :**
```
Xcode → ios/App/App/Info.plist → Ajouter :
<key>UIUserInterfaceStyle</key>
<string>Light</string>
```

Ou via éditeur texte directement dans `ios/App/App/Info.plist`.

---

## ⚠️ P0-7 (Notes for Review) — Mention Gemini NSFW dans la soumission

**Pourquoi :** Apple peut bannir le compte developer si l'app est utilisée pour générer/traiter du contenu NSFW sans protection visible. Même si Gemini bloque le contenu (P0-7 implémenté), Apple doit voir qu'il y a un mécanisme.

**Action :** Lors de la soumission App Review, dans le champ "Notes for Review" :
> *"This app uses Google Gemini AI to analyze and enhance photos. Gemini's built-in safety filters automatically block inappropriate or harmful content (NSFW images return HTTP 422 CONTENT_MODERATED). The app does not generate or store explicit content."*

---

## ⚠️ P0-11 — ASO Keywords + Screenshots

**Pourquoi critique :** Une nouvelle app sans ASO optimisé = position 50+ dans les résultats de recherche. Remini, Lensa AI, FaceApp occupent les 5 premières positions sur "AI photo enhancement". Sans screenshots de qualité, même si l'app est approuvée, le taux de conversion store → téléchargement sera très faible.

**Différenciateur vs Remini/Lensa :** le Quantum Score visible — l'utilisateur voit un score chiffré sur son image, pas juste un filtre. C'est ça le hook.

**Action :**
- AppMockup.com ou Shot.so pour les screenshots
- Mettre en avant : le Quantum Score, la carte "Before/After", le badge "AI Analysis"
- Localiser FR + EN minimum
- Keywords à cibler : "AI photo enhancement", "glow up", "photo score AI", "beauty AI", "face analysis"

---

## ⚠️ P0-12 — Landing minimaliste + recrutement 12 testeurs Android

**Pourquoi :** Deux objectifs liés :
1. Landing page = waitlist email pour avoir des vrais utilisateurs J1 (pas de lancement dans le vide)
2. 12 testeurs Android opt-in pour lever le 14-day wall Google Play

**Action minimale :**
- Page simple sur `glowrate.app` avec un seul CTA : "Je veux tester l'app en avant-première" → Google Form ou Tally
- Partager le lien dans : réseaux perso, groupes Discord/Reddit beauté/IA, forums
- Objectif : 12 opt-ins pour Android + 200+ emails pour le lancement

---

---

# SPRINT P1 — COMPLÉTÉ (2026-05-03)

**Résultat :** 6/6 items dev ✅ · 0 erreur TypeScript · Commit : `feat(launch-p1)`

## ✅ P1-4 — TrialActiveBanner

**Avant :** Quand un user en `trialing` épuisait ses 120cr d'essai, l'UI ne lui disait rien. Il voyait juste "0 crédits" avec aucune explication — perçu comme un bug ou une arnaque.

**Après :** Nouveau composant `TrialActiveBanner.tsx` injecté dans `Upload.tsx` juste au-dessus du contenu principal. S'affiche dès que `isTrial === true` (peu importe le solde). Montre :
- Si credits > 20 : "X crédits d'essai restants · plan démarre le [date J+8]"
- Si credits ≤ 0 : "Vos Xcr de plan démarrent le [date J+8] (dans N jours)"
- CTA "Start full plan now" → `/plans`

La date J+8 est calculée depuis `credits_period_start_at + 8 jours` (toujours exact car basé sur l'IAP, pas le calendrier).

**Fichiers :** `src/components/TrialActiveBanner.tsx` (créé) · `src/pages/Upload.tsx:581-589`

## ✅ P1-5 — Plan & Credits card dans Settings

**Avant :** Settings n'affichait aucune information sur le plan actuel ni sur le cycle de crédits. Les users ne savaient pas quand leurs crédits se rechargent, ce qui générait des questions support du type "pourquoi j'ai moins de crédits ?".

**Après :** Nouvelle Card "Plan & Credits" insérée avant la carte "Restore Purchases". Affiche :
- Plan actif (Essential/Pro/Elite/Trial) + solde actuel
- Crédits inclus par période
- Date de début de période IAP (`credits_period_start_at`)
- Note explicite : *"Credits reset on each RevenueCat renewal event — not on the 1st of the month"*

**Fichiers :** `src/pages/Settings.tsx:406-454` · `src/hooks/useCredits.tsx` (creditsPeriodStartAt + creditsIncludedPerMonth)

## ✅ P1-3 — CreditsReceipt (receipt inline post-génération)

**Avant :** Après une génération, l'utilisateur ne voyait nulle part combien de crédits venaient d'être déduites, ni son solde restant. Résultat : "l'app m'a volé mes crédits" même si tout était correct.

**Après :** Nouveau composant `CreditsReceipt.tsx` affiché dans `CombisTab.tsx` juste avant le VariantCarousel, une fois la génération terminée (`!enhancing`). Format compact :
```
✓ 4 variants generated · Nano model           ⚡ 347 cr left
```
Le modèle est lu depuis `sseRequestBody.bananaModel` (déjà présent dans le contexte). Le solde est récupéré via `useCredits()` (synchro realtime).

**Fichiers :** `src/components/CreditsReceipt.tsx` (créé) · `src/components/enhancement/CombisTab.tsx:8,72-77`

## ✅ P1-6 — History pagination loadMore

**Avant :** `History.tsx:69` hardcodait `.limit(50)`. Les power users (3-4 sessions/semaine) atteignaient ce mur à la semaine 4-6 et ne pouvaient plus accéder à leurs anciennes images.

**Après :** Pagination cursor-based non-destructive :
- `useQuery` initial garde exactement la même logique (React Query cache intact)
- `extraHistory` state accumule les pages suivantes
- `loadMore()` fetche `.lt('created_at', cursor).limit(50)` à partir du dernier item
- `hasMore` est `true` si la dernière page retournait exactement 50 items
- Bouton "Load more" / "Voir plus" en bas de liste, avec spinner

La mise en cache initiale reste identique (fast-reload sur retour à la page), seul le Load More utilise une requête fraîche.

**Fichiers :** `src/pages/History.tsx:54-104` (pagination) · `:514-532` (bouton)

## ✅ P0-12 / P1-1 — WaitlistForm + migration waitlist_emails

**Avant :** Aucun moyen de capturer des emails pre-launch sur la landing page. Impossible de recruter les 12 testeurs Android pour le closed testing Google Play.

**Après :**
- `WaitlistForm.tsx` : formulaire email → insert dans `waitlist_emails`. Gère le cas duplicate (23505 unique_violation) silencieusement. Message de succès "You're on the list! 🚀".
- Injecté dans `HeroSection.tsx` avec animation stagger (delay 750ms)
- `source` prop : `'landing'` par défaut, `'android_tester'` pour le formulaire de recrutement testeurs

**Migration :** `supabase/migrations/20260503_p1_waitlist.sql`
- Table `waitlist_emails` (id, email UNIQUE, language, source, created_at)
- RLS : INSERT public (pas besoin d'auth pour rejoindre la waitlist) · SELECT service_role uniquement

**Fichiers :** `src/components/WaitlistForm.tsx` (créé) · `src/components/HeroSection.tsx:7,62-67` · migration SQL

## ✅ useCredits refactor (prerequis commun à P1-4 et P1-5)

`SubscriptionStatus` type mis à jour : `'freemium' | 'trialing' | 'essential' | 'pro' | 'elite' | 'basic' | 'standard'`

Nouvelles propriétés retournées :
| Prop | Type | Description |
|---|---|---|
| `isTrial` | boolean | true si subscription_status = 'trialing' |
| `creditsPeriodStartAt` | string\|null | Date de début période IAP |
| `creditsIncludedPerMonth` | number | Plan allocation (400/650/1250) |

`isPremium` étendu : inclut maintenant `'essential'`, `'trialing'`, `'elite'`.
Admin remapping : `'pro'` → `'elite'` (admin a accès Elite).

**Fichier :** `src/hooks/useCredits.tsx`

---

---

## Vérification post-résolution P1 (agents parallèles — 2026-05-03)

**TypeScript :** `node_modules/.bin/tsc --noEmit` → **0 erreurs** (avant et après fixes)

### Audit-Source (6/6 DONE)

| Item | Preuve code | Résultat |
|---|---|---|
| useCredits refactor | `useCredits.tsx:10-13` type · `:31` SELECT · `:50` isPremium · `:52` isTrial | ✅ DONE |
| TrialActiveBanner | `TrialActiveBanner.tsx` existe · `Upload.tsx:577-583` isTrial guard | ✅ DONE |
| Settings plan card | `Settings.tsx:21` import · `:31` destructure · `:409` guard non-freemium · `:447` date IAP | ✅ DONE |
| CreditsReceipt | `CreditsReceipt.tsx` existe · `CombisTab.tsx:75` !enhancing guard | ✅ DONE |
| History loadMore | `History.tsx:59` PAGE_SIZE · `:86-103` cursor loadMore · `:516-521` bouton | ✅ DONE |
| WaitlistForm | `WaitlistForm.tsx` existe · `HeroSection.tsx:67` injection · migration SQL | ✅ DONE |

### Regression check (5/5 PASS)

| Vérification | Résultat |
|---|---|
| useCredits backward compat (tous les anciens champs présents) | ✅ PASS |
| History.tsx queryKey + initial query inchangés | ✅ PASS |
| Upload.tsx position banner (avant MainContent error boundary) | ✅ PASS |
| CombisTab.tsx !enhancing guard + props VariantCarousel intacts | ✅ PASS |
| HeroSection.tsx layout CTA + TrustBadge préservés | ✅ PASS |

### 🐛 Bugs détectés et corrigés immédiatement

| Sévérité | Bug | Fichier:Ligne | Fix |
|---|---|---|---|
| 🔴 **CRITIQUE** | `setHistory` ReferenceError — crash runtime sur `loadVariants()`. `setHistory` supprimé par la migration useQuery mais pas mis à jour. | `History.tsx:180` | `queryClient.setQueryData + setExtraHistory(prev => prev.map(patcher))` |
| 🟠 **IMPORTANT** | FLUX access bloqué pour `elite`/`trialing`/`essential` — allowlist `['standard', 'pro', 'admin']` avec `'admin'` mort | `BananaModelSelector.tsx:27` | `['pro', 'elite', 'standard']` |
| 🟠 **IMPORTANT** | Pro modes bloqués pour tous les tiers v10 — même allowlist obsolète | `EnhancementModeDialog.tsx:41` | Utilise `isPremium` de `useCredits` directement |
| ⚪ mineur | `'standard'` manquait dans SubscriptionStatus type (mais présent dans isPremium array) | `useCredits.tsx:10` | Ajouté + `'ultra'` pour compat legacy complète |

**Commit correctif :** `fix(p1-post-verification)` — 4 fichiers, 0 erreur TypeScript

---

## Items P1 HUMAINS — EN ATTENTE

| Item | Action | Status |
|---|---|---|
| Alerte Replicate $50/jour | Replicate Dashboard → Billing → Alerts | ⏳ |
| Age rating 12+ vs 17+ | App Store Connect — vérifier avec Apple guidelines | ⏳ |

---

# SPRINT P2 — COMPLÉTÉ (2026-05-03)

**Résultat :** 6/6 items ✅ · 0 erreur TypeScript · Commits : `feat(launch-p2)` + `fix(p2-post-verification)`

## ✅ SEC — enhance-image : trialing watermark + Nano lock + rate limit

**Avant :** `trialing` absent de `PAID_SUBSCRIPTIONS` → utilisateurs en trial recevaient le watermark freemium alors qu'ils avaient payé (carte enregistrée). `TIERED_LIMITS` n'avait pas de clé `trialing` → tombait sur le fallback `?? 3` (freemium rate limit au lieu de 10). Aucune restriction Nano pendant le trial → un user pouvait envoyer `bananaModel: 'banana-pro'` via l'API et utiliser FLUX gratuitement pendant 7 jours.

**Après — 3 fixes en un bloc :**
1. `PAID_SUBSCRIPTIONS` : `'trialing'` ajouté (ligne 468) — no watermark
2. Bloc `TrialLock` (lignes 479-487) : si `subscriptionStatus === 'trialing'` et `bananaModel === 'banana-pro'` → forcer `bananaModel = 'banana'` avec log `[TrialLock]`
3. `TIERED_LIMITS` : `trialing: 10` ajouté (ligne 497)

**Fichier :** `supabase/functions/enhance-image/index.ts:468,479-487,497`

## ✅ P2-2 — trial_credits colonne + tracking rc-webhook

**Avant :** Les 120cr de trial étaient stockés dans la même colonne `credits` que les credits normaux. Impossible de mesurer analytiquement combien de trial credits ont été utilisés vs crédits de plan. Le taux de conversion "a utilisé tous ses trial credits" était invisible.

**Après :**
- Nouvelle colonne `trial_credits INTEGER DEFAULT 0` sur `profiles`
- `rc-webhook` FREE_TRIAL handler ajoute `trial_credits: 120` dans le même update
- Backfill des users `trialing` existants (approximation : `LEAST(credits, 120)`)
- Usage : la colonne est un compteur cumulatif — jamais reset. Elle représente le total de trial credits distribués à ce user.

**Fichiers :** `supabase/migrations/20260503_p2_trial_credits.sql` · `rc-webhook/index.ts:176`

## ✅ P2-1 — Dashboard Daily Economics (Admin)

**Avant :** L'admin n'avait aucune visibilité sur l'économie quotidienne. Pour savoir si GlowRate était rentable, il fallait croiser manuellement Supabase (users) + Replicate (coûts) + RevenueCat (revenus). Impossible d'agir rapidement sur un spike de coût.

**Après :** Nouveau composant `DailyEconomics.tsx` accessible depuis l'onglet "Economics" (défaut de l'admin) :
- **4 KPIs** : MRR estimé net Apple 15% / AI cost aujourd'hui / AI cost 30j / Gross margin estimé
- **Tableau subscribers** par tier (trialing/essential/pro/elite/freemium) avec revenus estimés
- **Tableau 30 jours** : date · générations · coût AI (€) · coût/génération — lignes colorées si coût > seuil
- Formule MRR : `subs × (monthly_price × 0.85)` pour chaque tier
- Formule marge : `(MRR - AI_cost_30j) / MRR × 100`
- Note footer : "Ne comprend pas les coûts Supabase/Vercel (~€50/mois)"

**Fichiers :** `src/components/admin/DailyEconomics.tsx` (créé) · `src/pages/Admin.tsx:18,228-262`

## ✅ P2-9 — History search + sort

**Avant :** History.tsx avait 0 fonctionnalité de recherche ou tri. Avec 50+ items (et maintenant Load More), retrouver une session spécifique était impossible.

**Après :**
- **Barre de recherche** avec icône loupe et bouton clear (×) — filtre sur `category` et `sub_category` (client-side)
- **Select de tri** : Plus récent / Plus ancien / Meilleur score / Score le plus bas
- `filteredHistory` computed depuis `allHistory` (préserve le Load More)
- **Empty state distinct** : si `searchQuery` actif → "Aucun résultat pour 'X'" avec icône Search. Si pas de recherche → message générique "no history" existant.

**Fichiers :** `src/pages/History.tsx:60-62,90-109,263-296`

## ✅ P2-7 — Email re-engagement D+7 / D+30 (Resend + pg_cron)

**Avant :** Aucun mécanisme de re-engagement. Les utilisateurs qui arrêtaient d'utiliser GlowRate ne recevaient rien.

**Après :**
- **`get_inactive_users(p_inactive_days)`** : fonction SQL qui retourne les users payants inactifs depuis exactement N jours (fenêtre de 3 jours pour éviter les doublons)
- **`send-reengagement/index.ts`** : edge function qui appelle Resend pour chaque user du cohort. Emails traduits FR/EN/PT. Lien CTA direct vers `/upload`.
- **2 crons pg_cron** : `d7` à 10:00 UTC, `d30` à 10:05 UTC (quotidien)
- Cohort `d7` : "Ça fait 7 jours..." → encouragement doux
- Cohort `d30` : "Ça fait un mois..." → rappel crédits + valeur

**Fichiers :** `supabase/functions/send-reengagement/index.ts` (créé) · `supabase/migrations/20260503_p2_email_reengagement.sql`

## ✅ P2-3 — Referral loop (20cr si partage résultat)

**Avant :** Aucun mécanisme de croissance virale. Les utilisateurs ne pouvaient pas recommander GlowRate et être récompensés.

**Après — système complet end-to-end :**

**DB (migration) :**
- `referral_code TEXT UNIQUE` — code 8 caractères alphanumérique par user
- `referred_by UUID` — FK vers le referrer
- `referral_rewarded BOOLEAN DEFAULT false` — idempotency guard
- `get_or_create_referral_code(user_id)` : génère et stocke un code unique (loop anti-collision)
- `reward_referrer(new_user_id)` : donne 20cr au referrer quand le nouveau user complète sa première génération. Idempotent (guard `referral_rewarded`).

**Frontend :**
- `ReferralShare.tsx` : composant avec 2 modes (normal / compact). Appelle `get_or_create_referral_code` RPC au premier clic. Génère `glowrate.app/?ref=CODE`. Boutons Share (Web Share API native) + Copy.
- Injecté dans `OverviewTab.tsx` en mode compact — visible quand un résultat est sélectionné et la génération terminée.

**Manquant (TODO follow-up) :**
- `Auth.tsx` : capturer `?ref=CODE` à l'inscription → setter `referred_by` sur le profil
- `enhance-image` : appeler `reward_referrer()` après la première génération

**Fichiers :** `supabase/migrations/20260503_p2_referral.sql` · `src/components/ReferralShare.tsx` (créé) · `src/components/enhancement/OverviewTab.tsx:11,145`

---

## Vérification post-résolution P2 (agent parallèle — 2026-05-03)

**TypeScript :** `node_modules/.bin/tsc --noEmit` → **0 erreurs**

### Audit-Source (6/6 DONE)

| Item | Preuve code | Résultat |
|---|---|---|
| SEC trialing | `enhance-image:468` PAID_SUBS · `:483-486` TrialLock · `:497` rate limit | ✅ DONE |
| P2-2 trial_credits | migration `:10` colonne · `rc-webhook:176` set 120 | ✅ DONE |
| P2-1 Economics | `DailyEconomics.tsx` queries daily_usage_counters+profiles · `Admin.tsx:228` defaultValue=economics | ✅ DONE |
| P2-9 search/sort | `History.tsx:60,62,90,263,310,373` search+sort+filteredHistory | ✅ DONE |
| P2-7 re-engagement | `send-reengagement/index.ts` Resend · migration get_inactive_users + 2 crons | ✅ DONE |
| P2-3 referral | migration 3 colonnes + 2 fonctions · `ReferralShare.tsx` · `OverviewTab:145` | ✅ DONE |

### Regression check (4/4 PASS + 1 NOTE corrigé)

| Vérification | Résultat |
|---|---|
| freemium watermark intact (pas dans PAID_SUBSCRIPTIONS) | ✅ PASS |
| Admin.tsx : exactement 7 TabsTrigger (grid-cols-7) | ✅ PASS |
| OverviewTab : selectedImage + enhancing destructurés | ✅ PASS |
| rc-webhook trial_credits snake_case cohérent | ✅ PASS |
| History empty-state search vs no-history | ✅ NOTE → corrigé (icône + message distincts) |

### TODOs détectés post-P2 (non bloquants au lancement)

| # | TODO | Priorité | Effort | Statut |
|---|---|---|---|---|
| T1 | `Auth.tsx` : capturer `?ref=CODE` à l'inscription → `referred_by` sur profile | 🟡 | 30min | ✅ Terminé |
| T2 | `enhance-image` : appeler `reward_referrer()` après 1ère génération | 🟡 | 30min | ✅ Terminé |
| T3 | `Plans.tsx` : section Boosts IAP (achat one-time) | 🟡 | 2h | ✅ Terminé |

#### Détail T1 — Auth.tsx Referral Capture
- `useSearchParams()` capture `?ref=CODE`
- Après `signUp` : lookup `profiles.referral_code` → `profiles.update({ referred_by })` si code valide et non auto-référence

#### Détail T2 — enhance-image reward_referrer
- Appel fire-and-forget `supabase.rpc('reward_referrer', { new_user_id })` après génération complète de toutes les variantes
- `reward_referrer()` est idempotente via flag `referral_rewarded` (SQL)

#### Détail T3 — Plans.tsx Boosts IAP Section
- Section affichée uniquement si `currentPlan !== 'freemium'`
- 5 cartes en grille : S €2.99/80cr · M €5.99/200cr · L €9.99/400cr · XL €15.99/650cr · XXL €27.99/1250cr
- Labels miroir des plans subscription (Essential/Pro/Elite pour L/XL/XXL)
- CTA → `toast.info(t('plans.paymentComingSoon'))` en attendant RevenueCat IAP
- Traductions ajoutées dans les 6 langues (en/fr/de/es/it/pt)

# SPRINT P2 — À FAIRE (intentionnellement différé)

| # | Item | Effort est. | Impact |
|---|---|---|---|
| **P2-1** | Dashboard Daily Economics (revenus / coûts IA / marge brute / Nano vs FLUX) | 3-4h | Ops monitoring |
| **P2-2** | Champ `trial_credits` séparé pour analytics conversion trial | 1h | Analytics |
| **P2-3** | Referral loop "20cr si partage résultat sur réseaux" | 4h | Growth viral |
| **P2-4** | Dark Mode V1.1 complet (VariantCarousel, History, BeforeAfterSlider, tous composants) | 3j | Premium UX |
| **P2-5** | Sightengine NSFW async post-génération (modération asynchrone) | 1j | Modération |
| **P2-6** | Push notifications re-engagement (RevenueCat SDK) | 5h | Rétention |
| **P2-7** | Email re-engagement D+7, D+30 via Resend | 3h | Rétention |
| **P2-8** | TrustBadge avec vrais chiffres reviews App Store | 30min | Conversion |
| **P2-9** | History search/sort (recherche + filtres) | 4h | UX power users |

---

---

# Checklist Pre-Soumission App Store

```
[ ] P0-1  Apple Developer Program Individuel — email de confirmation reçu
[ ] P0-2  Google Play Console créé + closed testing track démarré J0
[ ] P0-3  Family Sharing = OFF sur les 12 IAPs (irréversible — TRIPLE-CHECK)
[ ] P0-4  Privacy nutrition label App Store : face data + photos + identifiers déclarés
[ ] P0-5  npx cap add ios lancé + UIUserInterfaceStyle=Light ajouté à Info.plist
[ ] P0-6  Migration 20260503_p0_yearly_bonus_system.sql déployée sur Supabase prod
[ ] P0-6  Migration 20260503_p0_daily_usage_counters.sql déployée sur Supabase prod
[ ] P0-7  Notes for Review Apple : mention Gemini NSFW guard + HTTP 422
[ ] P0-8  rc-webhook edge function déployée (supabase functions deploy rc-webhook)
[ ] P0-9  Vérifier les 3 tiers en sandbox RevenueCat : essential=400 / pro=650 / elite=1250
[ ] P0-10 Plans.tsx visible en prod avec Essential/Pro/Elite et les bons prix
[ ] P0-11 Screenshots ASO créés (FR + EN) — Quantum Score en avant-plan
[ ] P0-12 12 testeurs Android recrutés + opt-in closed testing confirmé
[ ] —    Subscription group unique configuré dans App Store Connect (1 trial/Apple ID)
[x] P0-C  TrustBadge.tsx : "Be among the first" / "Sois parmi les premiers" — DÉJÀ ✅
[x] P0-W  rc-webhook EXPIRATION : grace period check — DÉJÀ ✅ (fix 2026-05-02)
```

---

# Score d'avancement

| Phase | Dev | Humain | Score global |
|---|---|---|---|
| **P0** | 7/7 ✅ (100%) | 0/7 ⚠️ (0%) | **50%** |
| **P1** | 6/6 ✅ (100%) | 0/2 ⚠️ (0%) | **75%** |
| **P2** | 6/9 ✅ (67%) | — | **67%** |
| **TODOs P2** | 3 items identifiés (T1/T2/T3 — 3h total) | — | — |

### Prochaine action critique
**Lancer simultanément P0-1 + P0-2 + P0-3 aujourd'hui** — ces 3 actions humaines sont le vrai critical path du lancement iOS + Android. Chaque jour de retard = 1 jour de retard lancement.

### État des sprints (2026-05-03 fin de session)
- **P0 dev** : 100% — rc-webhook, migrations, daily budget, NSFW, Force Light Mode, Plans.tsx
- **P1 dev** : 100% — trial banner, credits receipt, settings plan card, history pagination, waitlist
- **À faire humain** : P0-1 Apple Dev · P0-2 Google Play · P0-3 Family Sharing · P0-4 Privacy label · P0-5 Info.plist · P0-11 ASO · P1-7 Replicate alert · P1-8 Age rating

---

*Rapport initialisé le 2026-05-03 · Mis à jour à chaque sprint terminé*  
*Format : un bloc par sprint (P0 complet → P1 en cours → P2 backlog)*

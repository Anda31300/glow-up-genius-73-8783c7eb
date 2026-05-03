# GlowRate — Sprint Execution Report
## Rapport d'exécution P0 / P1 / P2 — Source continue de vérité

**Projet :** GlowRate (glowrate.app)  
**Protocole :** MASTER MISSION PROTOCOL v16.5  
**Pricing de référence :** v10 (logique miroir boost ↔ plan)  
**Rapport initialisé :** 2026-05-03  

---

## Pricing v10 — Source unique de vérité

| Plan | Mensuel | Annuel (×12) | Crédits/mois | Trial |
|---|---|---|---|---|
| **Essential** | €9.99 | €119.99 | 400 cr | 120cr · 7j · Yearly only |
| **Pro** | €15.99 | €191.99 | 650 cr | — |
| **Elite** | €27.99 | €335.99 | 1 250 cr | — |
| Freemium | €0 | — | 20 cr one-time | — |

**Boosts :** S €2.99/80cr · M €5.99/200cr · L €9.99/400cr · XL €15.99/650cr · XXL €27.99/1250cr  
**Invariant :** boost_credits jamais modifiés par billing · credits jamais < 0 · has_successful_charge requis pour bonus

---

## Vérification post-résolution (2026-05-03)

**TypeScript :** `node_modules/.bin/tsc --noEmit` → **0 erreurs**  
**Audit-Source :** 7/7 items P0 DONE (agents parallèles — voir détails ci-dessous)  
**Regression check :** 10/10 checks PASS  

---

## P0 — AVANT SOUMISSION APP STORE

### Items DEV ✅ COMPLÉTÉS

| # | Item | Fichiers modifiés | Vérification |
|---|---|---|---|
| **P0-5** | Force Light Mode | `index.html:28` · `ThemeColorManager.tsx:41` · `capacitor.config.json` | `color-scheme:light` ✅ · StatusBar Light ✅ · always 'default' ✅ |
| **P0-6** | Daily budget guard + migration | `enhance-image/index.ts:500-522` · `migrations/20260503_p0_daily_usage_counters.sql` | Guard avant déduction ✅ · 503 si limit ✅ · increment fire-and-forget ✅ |
| **P0-7** | Gemini NSFW guard (422) | `analyze-image/index.ts:2106` · `enhance-image/index.ts:3879` | 422 CONTENT_MODERATED ✅ · skip Sentry ✅ |
| **P0-8** | rc-webhook FREE_TRIAL + pending J+8/J+15 | `rc-webhook/index.ts:51,165` | isYearlyEssentialTrial() ✅ · 120cr trial ✅ · pending 100cr ✅ |
| **P0-9** | rc-webhook crédits v10 | `rc-webhook/index.ts:31-37` | 400/650/1250 ✅ · Pro 600→650 ✅ · Elite 1200→1250 ✅ |
| **P0-10** | Plans.tsx sync + 6 i18n | `Plans.tsx` · `en/fr/de/es/it/pt.ts` | Toggle monthly/yearly ✅ · €119.99/€191.99/€335.99 ✅ · trial badge Essential Yearly ✅ |
| **P1-2** | rc-webhook RENEWAL + bonus yearly | `rc-webhook/index.ts:210-220` | Hard reset credits ✅ · has_successful_charge ✅ · pending BRUT recréé ✅ |

**Inclus dans la même migration :**

| Migration | Contenu | Status |
|---|---|---|
| `20260503_p0_yearly_bonus_system.sql` | Colonnes boost_credits · yearly_bonus_j8/j15_pending · has_successful_charge · credits_period_start_at · distribute_yearly_bonuses() · cron daily 09:00 UTC | ✅ |
| `20260503_p0_daily_usage_counters.sql` | Table daily_usage_counters · increment_daily_usage() atomic · RLS service_role | ✅ |
| `20260503_p0_yearly_bonus_system.sql` (backfill) | Pro 650cr · Elite 1250cr (tous les profils existants) | ✅ |

**Également complété dans cette session :**

| Item | Détail | Status |
|---|---|---|
| `CLAUDE.md` fix | `instructions.txt` → `MASTER_MISSION_PROTOCOL.md` | ✅ |
| HTML premortem | Scores v10 · AXE 11 corrigé · sprint plan complet | ✅ |
| HTML pricing | Nouveau `pricing-2026-05-03.html` — v10 complet avec logique miroir | ✅ |
| Migration backfill legacy | `sync_monthly_credits` backfill Pro/Elite aligné sur v10 | ✅ |

---

### Items HUMAINS ⚠️ EN ATTENTE (bloquants soumission)

> Ces actions **ne peuvent pas** être effectuées par le code — elles requièrent un accès humain aux portails Apple/Google.

| # | Item | Priorité | Action | Portail | Notes |
|---|---|---|---|---|---|
| **P0-1** | Apple Developer Program | 🔴 BLOQUANT | Créer compte **Individuel** (pas Organisation — évite délai DUNS 14j) | developer.apple.com | Processing Apple : 1–3 jours. Chaque jour de retard = 1 jour de retard lancement iOS. |
| **P0-2** | Google Play Console + closed testing | 🔴 BLOQUANT | Créer console + démarrer closed testing J0 | play.google.com/console | 14-day wall : Android prod = J+16 minimum depuis opt-in premier testeur. |
| **P0-3** | Family Sharing → OFF | 🔴 IRRÉVERSIBLE | Désactiver sur les **12 IAPs** avant toute soumission | App Store Connect | Décision irréversible. Triple-check obligatoire. Sinon coût ×6 par famille. |
| **P0-4** | Privacy nutrition label | 🔴 REJECTION si absent | Déclarer : face data · biometric info · usage data | App Store Connect | Sans ça = rejection automatique à la soumission. |
| **P0-5 (iOS)** | Info.plist Light Mode | 🔴 Requis après `npx cap add ios` | Ajouter `<key>UIUserInterfaceStyle</key><string>Light</string>` | Xcode → Info.plist | Le `capacitor.config.json` est prêt. Info.plist = dernière étape quand iOS est initialisé. |
| **P0-11** | ASO screenshots | 🔴 REQUIS soumission | Créer screenshots avec AppMockup ou Shot.so · mettre Quantum Scores en avant | App Store Connect + Play Console | Différenciateur vs Remini/Lensa : score visible, pas juste le filtre. |
| **P0-12** | Landing minimaliste + 12 testeurs Android | 🔴 Android wall | Page glowrate.app simple + Google Form waitlist + recruter 12 opt-ins closed test | glowrate.app + Google Play Console | Démarrer le recrutement maintenant — les 14 jours commencent à l'opt-in du premier testeur. |
| — | Alerte Replicate $50/jour | 🟠 P1 | Replicate Dashboard → Billing → Alerts → $50/day | replicate.com | 30min de setup, protection permanente contre spikes viraux. |
| — | Age rating validation | 🟠 P1 | Vérifier 12+ vs 17+ (IA génération visages réalistes) | App Store Connect | Apple 2026 tend vers 17+ pour ce type d'app. |

---

## P1 — AVANT J+7 POST-LANCEMENT

### Items DEV — EN COURS / À FAIRE

| # | Item | Effort | Impact | Fichier | Status |
|---|---|---|---|---|---|
| **P1-1** | Landing complète + email waitlist → `waitlist_emails` | 2-3h | 🟠 Acquisition | Nouvelle page + edge function | ⏳ À FAIRE |
| **P1-3** | Credits receipt UX post-génération | 2h | 🟠 1-star risk | Nouveau composant React | ⏳ À FAIRE |
| **P1-4** | Banner "Trial vide mais actif" | 1h | 🟠 Churn trial | `Upload.tsx` ou Dashboard | ⏳ À FAIRE |
| **P1-5** | Texte reset mensuel clair dans Settings | 1h | 🟠 Confusion | `Settings.tsx` | ⏳ À FAIRE |
| **P1-6** | History pagination loadMore | 2h | 🟠 Rétention | `History.tsx:69` | ⏳ À FAIRE |
| **P1-8** | Boost_credits column + boost IAP handler | 2h | 🟠 Monétisation | Migration + rc-webhook | ⏳ À FAIRE |

### Items HUMAINS P1

| Item | Action | Status |
|---|---|---|
| Alerte Replicate $50/jour | Dashboard → Billing → Alerts | ⏳ |
| Age rating 12+ vs 17+ validation | App Store Connect | ⏳ |

---

## P2 — PREMIER MOIS POST-LANCEMENT

| # | Item | Effort | Impact |
|---|---|---|---|
| **P2-1** | Dashboard Daily Economics (revenus / coûts IA / marge brute) | 3-4h | 🟡 Ops |
| **P2-2** | `trial_credits` champ séparé (analytics conversion trial) | 1h | 🟡 Analytics |
| **P2-3** | Referral loop "20cr si partage résultat" | 4h | 🟡 Growth |
| **P2-4** | Dark Mode V1.1 complet (VariantCarousel, History, tous composants) | 3j | 🟡 Premium UX |
| **P2-5** | Sightengine NSFW async post-génération | 1j | 🟡 Modération |
| **P2-6** | Push notifications re-engagement (RevenueCat SDK) | 5h | 🟡 Rétention |
| **P2-7** | Email re-engagement D+7, D+30 (Resend) | 3h | 🟡 Rétention |
| **P2-8** | TrustBadge avec vrais chiffres (post App Store reviews) | 30min | 🟡 Conversion |
| **P2-9** | History search/sort | 4h | 🟡 UX |

---

## Score d'avancement

| Phase | Dev | Humain | Score global |
|---|---|---|---|
| **P0** | 7/7 ✅ (100%) | 0/7 ⚠️ (0%) | **50%** |
| **P1** | 0/6 ⏳ | 0/2 ⏳ | **0%** |
| **P2** | 0/9 ⏳ | — | **0%** |

> **Prochaine action critique :** Lancer P0-1 (Apple Developer) + P0-2 (Google Play) + P0-3 (Family Sharing OFF) simultanément — ces 3 actions humaines sont le vrai critical path du lancement.

---

## Checklist Pre-Soumission App Store

```
[ ] P0-1  Apple Developer Program Individuel — email confirmation reçu
[ ] P0-2  Google Play Console créé + closed testing démarré
[ ] P0-3  Family Sharing = OFF sur les 12 IAPs (triple-check, irréversible)
[ ] P0-4  Privacy nutrition label App Store configuré
[ ] P0-5  Info.plist UIUserInterfaceStyle=Light (après npx cap add ios)
[ ] P0-6  daily_usage_counters migration déployée en prod Supabase
[ ] P0-7  Gemini NSFW mentionné dans Notes for Review Apple
[ ] P0-8  rc-webhook trial=120cr Essential Yearly (déployé Supabase Edge)
[ ] P0-9  rc-webhook Pro 650cr / Elite 1250cr (déployé)
[ ] P0-10 Plans.tsx Essential/Pro/Elite v10 (visible en prod)
[ ] P0-11 ASO screenshots créés (FR + EN minimum)
[ ] P0-12 12 testeurs Android recrutés + closed testing opt-in confirmé
[x] P0-C  TrustBadge.tsx "Be among the first" — DÉJÀ CORRIGÉ ✅
[x] P0-W  rc-webhook EXPIRATION grace period check — DÉJÀ CORRIGÉ ✅
```

---

## Log des commits de session

| Commit | Message | Fichiers |
|---|---|---|
| `783037c` | fix(auth): language not defined handleSignUp | auth |
| `4b5676e` | fix(characters): import UNLOCK_GENERATION_PHOTOS | characters |
| `2ddfabd` | fix(auth): email confirmation redirect | auth |
| `eb685a0` | fix(upload): TDZ crash selectedCharacterIds | upload |
| `b725e08` | Update complet Backend + Frontend | multiple |
| *(session 2026-05-03)* | feat(launch-p0): pricing v10 + trial + daily budget + NSFW + Force Light Mode | 18 fichiers |

---

## Notes d'architecture importantes

- **Yearly bonus distribution** : cron SQL `distribute_yearly_bonuses()` tourne à 09:00 UTC quotidien. Les bonuses sont gelés si `billing_grace_period_until` est actif.
- **Trial** : uniquement Essential Yearly. `subscription_status = 'trialing'` pendant la période — enhance-image doit forcer `model = 'nano_banana'` si `subscription_status === 'trialing'` (TODO P1).
- **boost_credits** : colonnes ajoutées en DB, mais le flow IAP boost (achat depuis l'app) et le handler rc-webhook boost n'ont pas encore été implémentés (P1-8).
- **Info.plist** : le projet iOS n'est pas encore initialisé (`npx cap add ios` requis). `capacitor.config.json` est prêt.

---

*Rapport initialisé le 2026-05-03 · Mis à jour à chaque sprint complété*

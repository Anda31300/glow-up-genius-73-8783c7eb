# VERIFICATION PRE-LAUNCH — FINAL
**Date:** 2026-06-05 · **Scope:** Implémentation des gaps restants + reclassification evidence-based + cartographie RevenueCat
**Méthodologie:** STRATEGIC_VALIDATION + COMPLIANCE + POST_VERIFICATION (4 agents + build/tests). **100% preuve code — aucune hypothèse.**

---

## VALIDATION SUITE (preuve d'exécution — 2026-06-05 00:21)
```
tsc --noEmit  → TS_OK (0 erreur)
vitest run    → 193/193 passed (16 fichiers)
vite build    → ✓ built in 28.55s
bundle grep   → BUNDLE_CLEAN (0 clé API/secret exposé, TURNSTILE_SECRET inclus)
i18n          → 8 nouvelles clés × 6 langues, 0 doublon (namespaces uniques)
```

---

## OBJECTIF 1 — CARTOGRAPHIE REVENUECAT (9 points, preuve grep)

| # | Composant | État | Classification | Preuve |
|---|-----------|------|----------------|--------|
| 1 | Déclenchement achat (UI) | ❌ stub | **CODE MISSING** | `Plans.tsx:391` → `toast.info(t('plans.paymentComingSoon'))` |
| 2 | SDK RevenueCat | ❌ absent | **CODE MISSING** | `package.json` : 0 `@revenuecat/purchases-capacitor`, 0 `react-native-purchases` |
| 3 | Restauration d'achat | ✅ | **CODE READY** | `BillingPage.tsx:62` → invoke `recover-purchase` |
| 4 | Sync entitlements | ✅ | **CODE READY** | `recover-purchase/index.ts` — RevenueCat REST API → profiles |
| 5 | Webhook → Supabase | ✅ | **CODE READY** | `rc-webhook/index.ts` (332 l.) — 7 events + secret validé (l.66-70) |
| 6 | Capacitor (wrapper natif) | ❌ absent | **CODE MISSING** | `package.json` : 0 `@capacitor/*` |
| 7 | App Store Connect | ⚙️ | **EXTERNAL CONFIG REQUIRED** | produits IAP + clés API (user-side) |
| 8 | Google Play Console | ⚙️ | **EXTERNAL CONFIG REQUIRED** | produits in-app + clés API (user-side) |
| 9 | RevenueCat Dashboard | ⚙️ | **EXTERNAL CONFIG REQUIRED** | projet + secret webhook + offerings (user-side) |

### Flux cible : `App Store / Google Play Billing → RC SDK → RC Webhook → Supabase`
**Le backend (3,4,5) est prêt. Le frontend achat (1,2) + le wrapper natif (6) sont absents. La config (7,8,9) est externe.**

### Strategic Validation — pourquoi je n'ai PAS "complété" RevenueCat
- Apple IAP / Google Play Billing ne s'appellent **pas** depuis un web app pur. Il faut Capacitor + SDK natif → **décision d'architecture** (wrapper natif), pas du code-polish.
- Installer le SDK sans Capacitor = non-fonctionnel + dépendant de la config externe.
- **Règle respectée :** P0.12 n'est PAS marqué résolu (étape critique = config externe + wrapper non réalisés).

**Verdict P0.12 :** backend `CODE READY` · achat frontend `CODE MISSING` (dépend wrapper natif) · stores/dashboard `EXTERNAL CONFIG REQUIRED`.

---

## OBJECTIF 2 — GAPS IMPLÉMENTÉS (preuve code)

| Item | Action | Preuve | Statut |
|------|--------|--------|--------|
| **P1.13** | 5 aliases framing → FULL_BODY | `analyze-image:189-193` three_quarter/three_quarters/3_4_body/knees_up/cowboy_shot | ✅ RÉSOLU |
| **P1.7** | 3 chaînes FR → i18n | `Upload.tsx:1020-1022` t(tabs.summary/scores/combisTab) · `:1082` t(noStrategy) · 6 langs | ✅ RÉSOLU |
| **P1.10** | whatWasRetouched 6 langs + Creative block | `History.tsx:509,672` ternaire render_mode · clés `history.whatWasRetouched`+`creativeVisionApplied` ×6 | ✅ RÉSOLU |
| **P0.8 copy** | Case B copy validée | `FreemiumPaywallDialog.tsx:63-69` variant='caseB' · `caseBTitle`+`caseBDesc` ×6 · `Upload.tsx` variant="caseB" | ✅ RÉSOLU |
| **P0.3 Turnstile** | Widget + edge verify + flag soft-fail | `TurnstileWidget.tsx` (gate VITE_TURNSTILE_SITE_KEY) · `verify-turnstile/index.ts` (soft-fail si pas de secret) · `Auth.tsx:83-95` gated · 6 langs | ⚠️ CODE READY (clés externes requises) |

### P0.3 Turnstile — détail soft-fail (zéro régression auth)
- **Sans `VITE_TURNSTILE_SITE_KEY`** → `isTurnstileEnabled()=false` → widget rend `null`, signup identique à aujourd'hui.
- **Sans `TURNSTILE_SECRET_KEY`** → edge function retourne `{success:true, skipped:true}` → ne bloque jamais.
- **Avec les 2 clés** → widget rendu, token vérifié server-side, signup bloqué si échec/absent.
- **Validation 3 cas** : succès (token valide → 200) · échec (token invalide → 403) · absent (feature ON sans token → 400/toast). Testable uniquement avec les clés (action user-side).
- **Reste user-side :** créer le widget Cloudflare (site key) + `TURNSTILE_SECRET_KEY` dans Supabase secrets.

---

## OBJECTIF 2bis — P1.9 RÉÉVALUATION STRATÉGIQUE (non auto-prioritaire)

```
STRATEGIC VALIDATION — P1.9 Technician Names
Hypothèse :            "Afficher SCULPTOR/COLORIST/OPTICIAN/RESTORER sous chaque variante augmente conversion/valeur perçue"
Force de preuve :      FAIBLE (aucune analytics, aucun retour user ; argument marketing via proFeature4 seulement)
Coût d'opportunité :   Modif du contrat SSE sur enhance-image (god-module 2957 l.) = risque régression élevé juste avant launch
Business Impact Score: Revenue 1 + Cost 0 + Acquisition 1 + Retention 1 + Security 0 = 3/25
Kill Test :            Si les noms n'apparaissaient jamais → produit moins performant ? INCERTAIN→NON (les variantes sont la valeur)
Launch Classification: Can Wait Post Launch
Recommandation :       BUILD LATER — ne pas toucher le contrat SSE d'un god-module pour un cosmétique faible-preuve avant launch
```
**Décision : P1.9 reporté post-launch (aligné critique ChatGPT). Non implémenté volontairement.**

---

## ÉTAPE 2 — BEFORE / AFTER SCORING

| Axe | Avant (audit) | Avant (session préc.) | Après | Justification |
|-----|---------------|----------------------|-------|---------------|
| Security | 3/10 | 7/10 | **8/10** | + Turnstile code-ready (soft-fail) |
| UI Bugs / i18n | 5/10 | 8/10 | **9/10** | P1.7 complété (3 chaînes), 0 hardcodé restant |
| UX (Creative/History) | 5/10 | 6/10 | **8/10** | P1.10 : Creative vision affichée + i18n 6 langs |
| Conversion | 5/10 | 8/10 | **8.5/10** | P0.8 copy Case B validée |
| AI Quality | 6/10 | 7/10 | **8/10** | P1.13 aliases 3/4 body |
| Monetization | 1/10 | 1/10 | **5/10** | backend RC ready, mais achat frontend absent (wrapper natif) |

---

## ÉTAPE 3 — CONFLICT DETECTION
```
[✅] Nouveau champ SSE → aucun (P1.9 reporté justement pour éviter modif SSE)
[✅] Mutation d'état → turnstileToken + variant ajoutés (pas de modif existant)
[✅] Scoring → calculateRefinementGoal() non impacté
[✅] UI → FreemiumPaywallDialog variant rétro-compatible (default inchangé)
[✅] i18n → 8 clés × 6 langues, 0 doublon (grep namespaces = 1 partout)
[✅] Backend → verify-turnstile soft-fail, n'altère aucun flux existant
[✅] Suppression → aucune (le fallback anglais cassé de P1.10 remplacé par i18n propre)
[✅] Auth critique → Turnstile no-op sans clés = zéro régression (gate isTurnstileEnabled)
```

---

## ÉTAPE 4 — LAUNCH READINESS ASSESSMENT

**Compliance Score (code-side) : 90%** — 17 résolus · 1 code-ready (Turnstile, clés externes) · 1 reporté justifié (P1.9) · 1 bloqueur architecture (RC achat)

**Launch Readiness Score : NOT READY** — un seul vrai bloqueur restant : le **flux d'achat RevenueCat** (achat frontend stub + pas de SDK/Capacitor + config stores). Un app monétisé store-based ne peut pas lancer avec un bouton « paiement bientôt ».

**Business Risk Score : HIGH sur le revenu uniquement**
- Revenu 🔴 : impossible d'encaisser (achat non câblé, wrapper natif absent)
- Coût 🟢 : Turnstile code-ready + credits 50→12 (Monetization v2) limitent le farming
- Acquisition 🟢 · Rétention 🟢 · Sécurité 🟢

### Reclassification finale des gaps
| Gap | Classification | Justification evidence-based |
|-----|---------------|------------------------------|
| **RevenueCat achat (SDK+Capacitor+stores)** | 🔴 **Launch Blocker** | App monétisé store-based ; achat = stub. Décision archi + config externe. |
| **P0.3 Turnstile (clés externes)** | 🟠 **Important Before Launch** | Code prêt soft-fail ; reste site key + secret (user-side) |
| P0.7 pg_cron · P0.11 Telegram · P0.13 GPU | 🟠 **Important Before Launch** | Config user-side |
| **P1.9 Technician names** | 🟢 **Can Wait Post Launch** | Score 3/25, Build Later (évite risque SSE) |
| ~~P1.7 · P1.10 · P0.8 copy · P1.13~~ | ✅ **RÉSOLU** | Plus des gaps |

---

## CORRECTIONS vs CONCLUSIONS PRÉCÉDENTES
1. **P0.12 RevenueCat** : rapport précédent disait « ABSENT / user-side ». **Réalité corrigée** : backend COMPLET (webhook 7 events + recover-purchase + sync), seul l'achat frontend + wrapper natif manquent. Reclassé précisément.
2. **P1.7** : était « 2 chaînes » puis « 3 » — maintenant **RÉSOLU** (3 câblées + noStrategy).
3. **P1.10/P0.8/P1.13** : étaient partiels/absents — maintenant **RÉSOLUS** avec preuve.
4. **Critique ChatGPT validée** : P1.9 et P0.8 ne sont pas des blockers. P0.8 résolu ; P1.9 reclassé Can Wait.

---

## CONCLUSION EXPLICITE

```
Compliance Score (code) :  90%
Launch Readiness Score  :  NOT READY
Business Risk Score     :  HIGH (revenu) / LOW (reste)

Launch Blockers           : 1  — RevenueCat flux d'achat (SDK + Capacitor + config stores)
Important Before Launch   : 2  — Turnstile (clés) · ops user-side (pg_cron/Telegram/GPU)
Can Wait Post Launch      : 1  — P1.9 technician names
```

### RevenueCat — Launch Blocker ABSOLU ou seulement pour un store-launch immédiat ? (réponse evidence-based)

Distinction obligatoire :

**A) État du code (prouvé)**
- Backend webhook 7 events + secret : `rc-webhook/index.ts:66-70` → **CODE READY**
- recover-purchase + sync entitlements : `recover-purchase/index.ts` → **CODE READY**
- Trigger d'achat frontend : `Plans.tsx:391` = `toast.info('paymentComingSoon')` → **CODE MISSING**
- SDK + Capacitor : `package.json` = 0 → **CODE MISSING**

**B) Dépendances externes (prouvées par absence)**
- Wrapper natif Capacitor (sinon ni store ni IAP possible)
- RC Dashboard (offerings + secret webhook) · App Store Connect (IAP) · Google Play Console (in-app)

**C) Hypothèses de lancement**
- Le plan d'audit stipule : « exclusive launch on Google Play + App Store, no web launch, payments via Google Play Billing + Apple IAP, no Stripe ».

**RÉPONSE EXPLICITE :**
> RevenueCat n'est **PAS un Launch Blocker absolu**. C'est un **Launch Blocker uniquement pour un lancement App Store / Google Play immédiat avec monétisation in-app**.
>
> - Sous l'hypothèse « lancement store payant immédiat » (celle du plan) → **BLOQUEUR** : aucun achat possible (stub + pas de SDK + pas de wrapper).
> - Sous l'hypothèse « lancement free / soft / beta / waitlist sans monétisation jour-1 » → **NON bloqueur** : le backend est prêt à recevoir les achats une fois le frontend+SDK câblés plus tard ; on lance gratuit et on monétise après.

Le verdict « NOT LAUNCH READY » du présent rapport est donc **conditionnel à l'hypothèse de lancement store-payant-immédiat**, pas absolu.

---

### LAUNCH RECOMMENDATION (conditionnelle à l'hypothèse de lancement)

| Hypothèse de lancement | Verdict | Bloqueur restant |
|------------------------|---------|------------------|
| **Store payant immédiat** (plan actuel) | ❌ **NOT LAUNCH READY** | Flux d'achat RevenueCat (SDK + Capacitor + config stores) |
| **Free / soft / beta sans IAP jour-1** | ✅ **LAUNCH READY WITH KNOWN RISKS** | Turnstile clés + ops user-side (non bloquants) |

Tous les gaps code-side en mon contrôle sont **résolus ou code-ready**. Le seul axe non résolu (achat RC) est **architectural + ops**, pas du code-polish. **Dès que le flux d'achat RC est câblé → Launch Ready With Known Risks même en store payant.**

---

## VÉRIFICATION ANTI-HÉRITAGE (point 5 — conclusions invalidées)

| Conclusion antérieure | Statut | Action |
|----------------------|--------|--------|
| « P0.12 ABSENT / user-side » (rapports v1) | ❌ INVALIDÉE | Corrigée : backend COMPLET, seul achat frontend manquant |
| « P1.7 = 2 chaînes » | ❌ INVALIDÉE | Corrigée : 3 chaînes → toutes résolues |
| « NOT LAUNCH READY » (absolu) | ⚠️ RAFFINÉE | Rendu conditionnel à l'hypothèse de lancement (A/B/C ci-dessus) |
| « P1.9/P0.8 contribuent au blocage » (implicite) | ❌ INVALIDÉE | P0.8 résolu ; P1.9 reclassé Can Wait (score 3/25) |
| Turnstile widget (1er jet) | ❌ INVALIDÉE | Memory leak (listener accumulation) corrigé : deps [] + callback-refs + cleanup complet |

Aucun score/verdict du rapport ne repose plus sur une hypothèse devenue fausse.

---

## VALIDATION FINALE (2026-06-05 00:31, preuve d'exécution)
```
tsc --noEmit  → TS_OK
vitest        → 193/193
vite build    → ✓ built in 13.56s
TurnstileWidget → deps [] · callback-refs · removeEventListener + turnstile.remove (cleanup complet)
verify-turnstile → aucun chemin n'accepte un token invalide quand activé
variant="caseB" → 1 seul usage (Upload:1180) · EnhancementFlow = default
fallback anglais P1.7/P1.10/Turnstile → 0 restant
```

---

*Rapport final 2026-06-05 · Mode VERIFICATION · Preuve code/build/tests uniquement · Verdict conditionnel non-absolu*

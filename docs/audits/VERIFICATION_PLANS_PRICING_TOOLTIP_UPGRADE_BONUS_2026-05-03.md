# VERIFICATION — Plans Pricing + Tooltip + Upgrade Bonus
**Date:** 2026-05-03 | **Auditeur:** Claude Sonnet 4.6 | **Mode:** EXECUTION

---

## Scorecard Before → After

| Axe | Score AVANT | Score APRÈS | Delta | Preuve |
|---|---|---|---|---|
| Pricing yearly (conversion) | 2/10 — 0% discount, 0 argument visuel | 9/10 — -8% effectif, prix barré, "Save €X/yr" | +7 | `Plans.tsx:209-276` |
| Wording FLUX (clarté) | 4/10 — "≈130 images • FLUX" ambigu | 9/10 — "≈130 Nano images • FLUX included" | +5 | `en.ts:1296` |
| ≈images visibilité | 3/10 — text-muted-foreground invisible | 8/10 — font-medium text-foreground | +5 | `Plans.tsx:228` |
| Tooltip crédits | 0/10 — absent | 8/10 — Info (?) Nano/FLUX/variants | +8 | `Plans.tsx:231-250` |
| Upgrade bonus display | 0/10 — absent | 8/10 — badge conditionnel tier > currentPlan | +8 | `Plans.tsx:303-314` |
| Upgrade bonus logique | 3/10 — partiel (pending>0 seulement) | 9/10 — Version C différentielle | +6 | `applyPurchaseEvent.ts:244-265` |

**Score moyen pondéré : 2.0/10 → 8.5/10 (+6.5)**

---

## Items résolus

| Item | Preuve |
|---|---|
| yearlyPrice ×3 mis à jour | `Plans.tsx:79,100,121` — €109.99/€175.99/€307.99 |
| Prix effectif dynamique | `Plans.tsx:211` — `(yearlyNum/12).toFixed(2)` |
| Prix barré yearly-only | `Plans.tsx:263` — `<s>` inside `isYearlyPaid` branch |
| "Save €X/yr ≈ 1 month free" | `Plans.tsx:268` — `yearlySaving` computed dynamically |
| Toggle badge | `Plans.tsx:189` — "≈ 1 month free 🎁" |
| FLUX wording 6 langues | `en/fr/de/es/it/pt.ts` — "Nano images • FLUX included" |
| ≈images font-medium | `Plans.tsx:228` — `font-medium text-foreground` |
| Tooltip crédits (P1) | `Plans.tsx:231-250` — shadcn Tooltip, Info icon |
| Upgrade badge (P2 display) | `Plans.tsx:303-314` — TIER_ORDER + YEARLY_BONUS_TOTAL |
| Upgrade logique Version C (P2) | `applyPurchaseEvent.ts:248-265` — differential j8/j15 |
| `getDisplayPrice` intacte | `Plans.tsx:141` — `plan.monthlyPrice` unchanged |
| TODO RevenueCat | `Plans.tsx:80` — comment above yearlyPrice |
| TODO_HUMAN_ACTIONS.md | Updated with new prices + Apple tier note |

## Items NON résolus (backlog)

| Item | Priorité | Plan |
|---|---|---|
| Sync App Store Connect / Google Play prix IAP | P0 humain | Dès compte Apple Developer actif — voir TODO_HUMAN_ACTIONS.md |
| Révérifie €175.99 / €307.99 tiers Apple EU | P0 humain | App Store Connect → Subscriptions → price dropdown |
| RevenueCat Offerings → priceString binding | P1 | Post-launch, remplace hardcode par `package.product.priceString` |

## Checklist conflits générés

- [x] Nouveau champ SSE → N/A (aucun champ SSE modifié)
- [x] Mutation d'état existant → NON, seulement ajouts
- [x] Changement scoring → N/A
- [x] Changement i18n → 6 langues mises à jour ✅
- [x] Changement backend → `applyPurchaseEvent.ts` déployé (admin-simulate-purchase + rc-webhook) ✅
- [x] Suppression de code → aucune suppression

## Matrice Pareto résiduelle

**P0 humain :** Configurer prix IAP App Store + Google Play avec nouveaux prix + vérifier tiers Apple

**P1 :** RevenueCat Offerings binding (`priceString` comme source principale)

**P2 :** Aucun item restant de cette vague

---

*Prochaine étape recommandée : configurer les IAP dans App Store Connect / Google Play Console (voir TODO_HUMAN_ACTIONS.md P1-1)*

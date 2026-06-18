// supabase/functions/_shared/creditAmounts.ts
// ⚠️ SOURCE UNIQUE DE VÉRITÉ — Pricing v10 — 2026-05-03
// Importer depuis : rc-webhook, recover-purchase, admin-simulate-purchase
// NE PAS dupliquer ces valeurs ailleurs.

export const SUBSCRIPTION_CREDITS = {
  essential: 400,   // = Boost L
  pro:       650,   // = Boost XL
  elite:     1250,  // = Boost XXL
} as const;

export const BOOST_CREDITS = {
  S:   80,
  M:   200,
  L:   400,
  XL:  650,
  XXL: 1250,
} as const;

// 7 days · Nano only · Essential Yearly only
export const TRIAL_CREDITS = 120 as const;

// Bonus de bienvenue (one-time, premier mois payé uniquement)
// J8 = distribué ~8 jours après credits_period_start_at
// J15 = 0 — bonus distribué en une seule tranche (J8 seulement)
// IMPORTANT: le bonus n'est PAS renouvelé chaque année — besoin de welcome_bonus_granted (follow-up)
export const YEARLY_BONUS_GROSS = {
  essential: { j8: 100, j15: 0 },   // 100 cr total
  pro:       { j8: 200, j15: 0 },   // 200 cr total
  elite:     { j8: 400, j15: 0 },   // 400 cr total
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_CREDITS;
export type BoostSize = keyof typeof BOOST_CREDITS;

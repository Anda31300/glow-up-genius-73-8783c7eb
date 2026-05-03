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

// Bonus annuels (gross, distribués par distribute_yearly_bonuses())
// J8 = distribué 8 jours après credits_period_start_at
// J15 = distribué 15 jours après credits_period_start_at
export const YEARLY_BONUS_GROSS = {
  essential: { j8: 100, j15: 100 },  // 200 cr/an
  pro:       { j8: 200, j15: 200 },  // 400 cr/an
  elite:     { j8: 300, j15: 300 },  // 600 cr/an
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_CREDITS;
export type BoostSize = keyof typeof BOOST_CREDITS;

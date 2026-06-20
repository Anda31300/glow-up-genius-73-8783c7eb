// supabase/functions/_shared/creditAmounts.ts
// ⚠️ SOURCE UNIQUE DE VÉRITÉ — Pricing v11 — 2026-06-20 (Plan A yearly bonus split)
// Importer depuis : rc-webhook, recover-purchase, admin-simulate-purchase, applyPurchaseEvent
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

// Plan A — Yearly welcome bonus (one-time, first paid yearly subscription only)
// immediate = credited at activation; scheduled = credited by cron at J+7
// NEVER renewed annually; gate: welcome_bonus_credits_granted > 0 → skip
// j15 is DEPRECATED — never set; always 0 going forward
export const YEARLY_BONUS = {
  essential: { immediate: 50,  scheduled: 50,  scheduledDelayDays: 7 },  // 100 cr total
  pro:       { immediate: 100, scheduled: 100, scheduledDelayDays: 7 },  // 200 cr total
  elite:     { immediate: 200, scheduled: 200, scheduledDelayDays: 7 },  // 400 cr total
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_CREDITS;
export type BoostSize = keyof typeof BOOST_CREDITS;
export type YearlyBonusTier = keyof typeof YEARLY_BONUS;

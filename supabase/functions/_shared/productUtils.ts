// _shared/productUtils.ts
// Product ID classification — used by rc-webhook, admin-simulate-purchase.
// ⚠️ Order matters: longer substrings (boost_xxl) MUST be tested before shorter ones (boost_xl).

import type { SubscriptionTier, BoostSize } from './creditAmounts.ts';

export type ProductClassification =
  | { type: 'subscription'; tier: SubscriptionTier; isYearly: boolean; isTrial: boolean }
  | { type: 'boost'; boostSize: BoostSize }
  | { type: 'unknown' };

export function classifyProductId(
  productId: string,
  periodType?: string,
): ProductClassification {
  const pid = productId.toLowerCase();
  const isYearly = pid.includes('yearly') || pid.includes('annual') || pid.includes('_yr');
  const isTrial = periodType === 'TRIAL';

  // Subscriptions
  if (pid.includes('elite'))     return { type: 'subscription', tier: 'elite', isYearly, isTrial };
  if (pid.includes('pro'))       return { type: 'subscription', tier: 'pro',   isYearly, isTrial };
  if (pid.includes('essential')) return { type: 'subscription', tier: 'essential', isYearly, isTrial };

  // Boosts — xxl BEFORE xl (substring collision: 'boost_xxl'.includes('boost_xl') === true)
  if (pid.includes('boost_xxl')) return { type: 'boost', boostSize: 'XXL' };
  if (pid.includes('boost_xl'))  return { type: 'boost', boostSize: 'XL' };
  if (pid.includes('boost_l'))   return { type: 'boost', boostSize: 'L' };
  if (pid.includes('boost_m'))   return { type: 'boost', boostSize: 'M' };
  if (pid.includes('boost_s'))   return { type: 'boost', boostSize: 'S' };

  return { type: 'unknown' };
}

// Trial eligibility: only Essential Yearly qualifies
export function isYearlyEssentialTrial(productId: string, periodType: string | undefined): boolean {
  const result = classifyProductId(productId, periodType);
  return result.type === 'subscription'
    && result.tier === 'essential'
    && result.isYearly
    && result.isTrial;
}

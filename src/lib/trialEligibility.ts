/**
 * P0-12 — Trial eligibility check (RevenueCat)
 *
 * Prevents users from getting a second free trial on the same Apple ID / Google account.
 * Apple and Google enforce this at the store level, but this utility provides an
 * app-level gate to hide the trial CTA when the user is already ineligible.
 *
 * TODO P1-1: Replace stub with real RevenueCat call once SDK is installed:
 *   import Purchases from '@revenuecat/purchases-capacitor'; // or react-native
 *   const eligibility = await Purchases.checkTrialOrIntroDiscountEligibility({
 *     productIdentifiers: ['gug_essential_yearly']
 *   });
 *   return eligibility['gug_essential_yearly']?.status === INTRO_ELIGIBILITY_STATUS.ELIGIBLE;
 */

export type TrialEligibilityStatus = 'eligible' | 'ineligible' | 'unknown';

/**
 * Returns whether the current user/device is eligible for the Essential yearly free trial.
 * Returns 'unknown' until RevenueCat SDK is installed (P1-1).
 * UI should show the trial CTA for 'eligible' and 'unknown', hide it for 'ineligible'.
 */
export async function checkTrialEligibility(): Promise<TrialEligibilityStatus> {
  // P1-1: Replace this stub with Purchases.checkTrialOrIntroDiscountEligibility()
  return 'unknown';
}

/**
 * Should the trial CTA be shown to the user?
 * Hides it only when we have confirmed ineligibility — defaults to showing.
 */
export function shouldShowTrialCTA(status: TrialEligibilityStatus): boolean {
  return status !== 'ineligible';
}

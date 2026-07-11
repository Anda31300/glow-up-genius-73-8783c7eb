// _shared/applyPurchaseEvent.ts
// ⚠️ SOURCE UNIQUE DE VÉRITÉ — logique métier abonnements + boosts
// Appelé par : rc-webhook (réel), admin-simulate-purchase (simulation)
// MIRROR NOTE: tout changement ici remplace la logique inline de rc-webhook.

import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  SUBSCRIPTION_CREDITS, BOOST_CREDITS, TRIAL_CREDITS, YEARLY_BONUS,
  type BoostSize,
} from './creditAmounts.ts';
import { classifyProductId, isYearlyEssentialTrial } from './productUtils.ts';
import {
  buildWelcomeEmail, buildBoostEmail, buildBillingIssueEmail,
  sendTransactionalEmail,
} from './emailTemplates.ts';

export type PurchaseEventType =
  | 'INITIAL_PURCHASE'
  | 'RENEWAL'
  | 'CANCELLATION'
  | 'UNCANCELLATION'
  | 'BILLING_ISSUE'
  | 'PRODUCT_CHANGE'
  | 'EXPIRATION'
  | 'BOOST_PURCHASE';

export interface ApplyPurchaseEventParams {
  supabase: SupabaseClient;
  userId: string;
  eventType: PurchaseEventType;
  productId: string;           // e.g. 'gug_essential_yearly' | 'gug_boost_xl'
  periodType?: string;         // 'TRIAL' | 'NORMAL' — from RC payload
  isRefund?: boolean;
  /** dry_run=true → compute diff, NO DB mutations, NO emails sent */
  dryRun?: boolean;
  /** Override billing cycle detection for admin simulate */
  forceYearly?: boolean;
}

export interface ApplyPurchaseEventResult {
  success: boolean;
  dryRun: boolean;
  dbUpdated: boolean;
  eventType: PurchaseEventType;
  userId: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  emailPreview?: { subject: string; html: string; to: string };
  emailSent: boolean;
  error?: string;
}

// ─── Profile fields we track ──────────────────────────────────────────────────
type ProfileSnapshot = {
  subscription_status: string;
  credits: number;
  boost_credits: number;
  credits_included_per_month: number;
  has_successful_charge: boolean;
  yearly_bonus_j8_pending: number;
  yearly_bonus_j15_pending: number;
  billing_grace_period_until: string | null;
  credits_period_start_at: string | null;
  welcome_bonus_credits_granted: number;
  welcome_bonus_granted_at: string | null;
  first_paid_subscription_at: string | null;
  // trial_credits omitted — no migration adds this column, select would crash
};

// Only columns guaranteed to exist (added in p0 migration or earlier)
const PROFILE_FIELDS =
  'id, email, language, subscription_status, credits, boost_credits, ' +
  'credits_included_per_month, has_successful_charge, yearly_bonus_j8_pending, ' +
  'yearly_bonus_j15_pending, billing_grace_period_until, credits_period_start_at, ' +
  'welcome_bonus_credits_granted, welcome_bonus_granted_at, first_paid_subscription_at, is_test_account';

// ─── Main function ────────────────────────────────────────────────────────────

export async function applyPurchaseEvent(
  params: ApplyPurchaseEventParams,
): Promise<ApplyPurchaseEventResult> {
  const {
    supabase, userId, eventType, productId,
    periodType, isRefund = false, dryRun = false, forceYearly = false,
  } = params;

  // Fetch current profile
  let { data: profile, error: fetchErr } = await supabase
    .from('profiles')
    .select(PROFILE_FIELDS)
    .eq('id', userId)
    .single();

  // Orphan-profile hardening (P0 2026-07-11): a paid user whose auth account
  // exists but whose profiles row is missing (deleted out-of-band) must never
  // lose entitlement. Bootstrap the same minimal row as handle_new_user, then
  // re-fetch and continue through the normal grant engine — no grant logic is
  // duplicated, idempotency is untouched, and all event types (subscription,
  // renewal, boost) pass through this single fetch point.
  if ((fetchErr?.code === 'PGRST116' || (!profile && !fetchErr)) && !dryRun) {
    const { data: authData } = await supabase.auth.admin.getUserById(userId);
    const authUser = authData?.user;
    if (authUser) {
      console.error('[applyPurchaseEvent] ⚠️ ORPHAN PROFILE BOOTSTRAPPED for', userId, '(auth user exists, profiles row missing)');
      const meta = (authUser.user_metadata ?? {}) as Record<string, string | undefined>;
      const { error: bootErr } = await supabase.from('profiles').insert({
        id: userId,
        email: authUser.email ?? null,
        username: meta.username ?? (authUser.email ?? '').split('@')[0] ?? null,
        birth_date: meta.birth_date ?? null,
        country: meta.country ?? null,
        language: meta.language ?? 'en',
      });
      // 23505 = another request bootstrapped concurrently — re-fetch either way
      if (bootErr && bootErr.code !== '23505') {
        console.error('[applyPurchaseEvent] orphan bootstrap insert failed:', bootErr.message);
      } else {
        const retry = await supabase.from('profiles').select(PROFILE_FIELDS).eq('id', userId).single();
        profile = retry.data;
        fetchErr = retry.error;
      }
    }
  }

  if (fetchErr || !profile) {
    // Most common cause: a column in PROFILE_FIELDS doesn't exist yet in the DB.
    // Apply migration 20260503_p0_yearly_bonus_system.sql to fix.
    console.error('[applyPurchaseEvent] profile fetch failed for', userId, ':', fetchErr?.message ?? 'not found');
    return { success: false, dryRun, dbUpdated: false, eventType, userId, before: {}, after: {}, emailSent: false,
      error: `PROFILE_FETCH_FAILED: ${fetchErr?.message ?? 'row not found'}` };
  }

  const before: Record<string, unknown> = {
    subscription_status:       profile.subscription_status,
    credits:                   profile.credits,
    boost_credits:             profile.boost_credits,
    credits_included_per_month: profile.credits_included_per_month,
    has_successful_charge:     profile.has_successful_charge,
    yearly_bonus_j8_pending:   profile.yearly_bonus_j8_pending,
    yearly_bonus_j15_pending:      profile.yearly_bonus_j15_pending,
    billing_grace_period_until:    profile.billing_grace_period_until,
    welcome_bonus_credits_granted: profile.welcome_bonus_credits_granted ?? 0,
    welcome_bonus_granted_at:      profile.welcome_bonus_granted_at ?? null,
    first_paid_subscription_at:    profile.first_paid_subscription_at ?? null,
  };

  const now = new Date().toISOString();
  const pid = productId.toLowerCase();
  const classified = classifyProductId(productId, periodType);

  let updates: Partial<ProfileSnapshot & { updated_at: string }> = { updated_at: now };
  let emailPreview: { subject: string; html: string; to: string } | undefined;
  const lang = (profile.language as string) || 'en';
  // profiles.email is often NULL — auth.users is the source of truth
  const profileEmail = profile.email as string | undefined;
  let email: string | undefined = profileEmail;
  if (!email) {
    const { data: authData, error: authErr } = await supabase.auth.admin.getUserById(userId);
    email = authData?.user?.email ?? undefined;
    if (authErr) console.warn('[applyPurchaseEvent] auth.admin.getUserById error:', authErr.message);
  }
  console.log('[applyPurchaseEvent] email resolved:', email ?? 'NULL — no email will be sent');

  // ─── Event handlers ────────────────────────────────────────────────────────

  switch (eventType) {

    case 'INITIAL_PURCHASE': {
      if (classified.type !== 'subscription') {
        return { success: false, dryRun, dbUpdated: false, eventType, userId, before, after: before, emailSent: false, error: 'PRODUCT_NOT_A_SUBSCRIPTION' };
      }
      const tier = classified.tier;
      const isYearly = classified.isYearly || forceYearly;
      const isTrial  = isYearlyEssentialTrial(productId, periodType);

      if (isTrial) {
        // TRIAL: no welcome bonus — Plan A grants bonus only on first paid (non-trial) activation
        updates = {
          ...updates,
          subscription_status:         'trialing',
          credits_included_per_month:  SUBSCRIPTION_CREDITS.essential,
          credits:                     TRIAL_CREDITS,
          has_successful_charge:       false,
          yearly_bonus_j8_pending:     0,   // no trial bonus
          yearly_bonus_j15_pending:    0,   // deprecated — always 0
          credits_period_start_at:     now,
          billing_grace_period_until:  null,
          // welcome_bonus_credits_granted: NOT set for trial — granted on INITIAL_PURCHASE (paid)
        };
        if (email) {
          const tpl = buildWelcomeEmail(lang, 'essential', true);
          emailPreview = { ...tpl, to: email };
        }
      } else {
        // Plan A: grant immediate half now, schedule the rest at J+7 via cron
        const planCredits = SUBSCRIPTION_CREDITS[tier];
        const alreadyGranted = profile.welcome_bonus_credits_granted ?? 0;

        // Idempotence: if already granted (e.g. admin replay), skip bonus — plan credits only
        let creditToSet = planCredits;
        let j8Pending = 0;
        const bonusUpdates: Partial<ProfileSnapshot> = {};

        if (isYearly && alreadyGranted === 0) {
          const immediate = YEARLY_BONUS[tier].immediate;
          const scheduled = YEARLY_BONUS[tier].scheduled;
          creditToSet = planCredits + immediate;
          j8Pending   = scheduled;
          bonusUpdates.welcome_bonus_credits_granted = immediate + scheduled;
          bonusUpdates.welcome_bonus_granted_at      = now;
        }

        updates = {
          ...updates,
          subscription_status:         tier,
          credits_included_per_month:  planCredits,
          credits:                     creditToSet,
          has_successful_charge:       true,
          yearly_bonus_j8_pending:     j8Pending,
          yearly_bonus_j15_pending:    0,   // deprecated — always 0
          credits_period_start_at:     now,
          billing_grace_period_until:  null,
          ...bonusUpdates,
        };
        updates.first_paid_subscription_at = profile.first_paid_subscription_at ?? now;
        if (email) {
          const tpl = buildWelcomeEmail(lang, tier, false);
          emailPreview = { ...tpl, to: email };
        }
      }
      break;
    }

    case 'RENEWAL': {
      if (classified.type !== 'subscription') {
        return { success: false, dryRun, dbUpdated: false, eventType, userId, before, after: before, emailSent: false, error: 'PRODUCT_NOT_A_SUBSCRIPTION' };
      }
      const tier    = classified.tier;
      const credits  = SUBSCRIPTION_CREDITS[tier];
      updates = {
        ...updates,
        subscription_status:         tier,
        credits_included_per_month:  credits,
        credits,
        has_successful_charge:       true,
        yearly_bonus_j8_pending:     0,
        yearly_bonus_j15_pending:    0,
        credits_period_start_at:     now,
        billing_grace_period_until:  null,
      };
      if (!profile.first_paid_subscription_at) {
        updates.first_paid_subscription_at = now;
      }
      break;
    }

    case 'CANCELLATION': {
      if (isRefund) {
        updates = {
          ...updates,
          subscription_status:         'freemium',
          credits_included_per_month:  0,
          credits:                     0,
          yearly_bonus_j8_pending:     0,
          yearly_bonus_j15_pending:    0,
          has_successful_charge:       false,
          billing_grace_period_until:  null,
          // boost_credits intentionally NOT modified
        };
      }
      // Normal cancellation: access until EXPIRATION, no credit change
      break;
    }

    case 'UNCANCELLATION': {
      updates = { ...updates, billing_grace_period_until: null };
      break;
    }

    case 'BILLING_ISSUE': {
      const graceUntil = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      updates = { ...updates, billing_grace_period_until: graceUntil };
      if (email) {
        const tpl = buildBillingIssueEmail(lang);
        emailPreview = { ...tpl, to: email };
      }
      break;
    }

    case 'PRODUCT_CHANGE': {
      if (classified.type !== 'subscription') {
        return { success: false, dryRun, dbUpdated: false, eventType, userId, before, after: before, emailSent: false, error: 'PRODUCT_NOT_A_SUBSCRIPTION' };
      }
      const newTier   = classified.tier;
      const newCredits = SUBSCRIPTION_CREDITS[newTier];
      const oldCredits = profile.credits_included_per_month ?? 0;
      const currentBalance = profile.credits ?? 0;
      const updatedCredits = newCredits > oldCredits
        ? currentBalance + (newCredits - oldCredits)
        : currentBalance;
      // Gate: bonus only in first paid subscription month (≤31 days after first payment)
      const firstPaidAt = profile.first_paid_subscription_at ?? null;
      const msSinceFirstPaid = firstPaidAt
        ? new Date(now).getTime() - new Date(firstPaidAt).getTime()
        : Infinity; // NULL → cannot prove first month → no bonus (safe conservative)
      const isInFirstPaidMonth = msSinceFirstPaid <= 31 * 24 * 60 * 60 * 1000;

      const alreadyGrantedPC = profile.welcome_bonus_credits_granted ?? 0;
      const alreadyDistributedPC = Math.max(0, alreadyGrantedPC - (profile.yearly_bonus_j8_pending ?? 0));
      // Plan A: target = scheduled portion only (immediate was already granted at original activation)
      const targetBonusPC = (isInFirstPaidMonth && (classified.isYearly || forceYearly))
        ? YEARLY_BONUS[newTier].scheduled
        : 0;
      const newJ8Pending = Math.max(0, targetBonusPC - alreadyDistributedPC);
      const newGrantedPC = Math.max(alreadyGrantedPC, targetBonusPC);

      updates = {
        ...updates,
        subscription_status:         newTier,
        credits_included_per_month:  newCredits,
        credits:                     updatedCredits,
        yearly_bonus_j8_pending:     newJ8Pending,
        yearly_bonus_j15_pending:    0,
      };
      if (newGrantedPC > alreadyGrantedPC) {
        updates.welcome_bonus_credits_granted = newGrantedPC;
        updates.welcome_bonus_granted_at = profile.welcome_bonus_granted_at ?? now;
      }
      break;
    }

    case 'EXPIRATION': {
      // Skip if grace period still active
      const graceActive = profile.billing_grace_period_until
        && new Date(profile.billing_grace_period_until) > new Date();
      if (graceActive) {
        const after = { ...before };
        return { success: true, dryRun, dbUpdated: false, eventType, userId, before, after, emailSent: false };
      }
      updates = {
        ...updates,
        subscription_status:         'freemium',
        credits_included_per_month:  0,
        credits:                     0,
        yearly_bonus_j8_pending:     0,
        yearly_bonus_j15_pending:    0,
        has_successful_charge:       false,
        billing_grace_period_until:  null,
        // boost_credits intentionally NOT modified
      };
      break;
    }

    case 'BOOST_PURCHASE': {
      if (classified.type !== 'boost') {
        return { success: false, dryRun, dbUpdated: false, eventType, userId, before, after: before, emailSent: false, error: 'PRODUCT_NOT_A_BOOST' };
      }
      const boostSize  = classified.boostSize as BoostSize;
      const boostAdded = BOOST_CREDITS[boostSize];
      const newBoost   = (profile.boost_credits ?? 0) + boostAdded;
      updates = {
        ...updates,
        boost_credits: newBoost,
        // subscription_status intentionally NOT modified — boost never changes tier
      };
      if (email) {
        const tpl = buildBoostEmail(lang, boostSize);
        emailPreview = { ...tpl, to: email };
      }
      break;
    }

    default:
      return { success: false, dryRun, dbUpdated: false, eventType, userId, before, after: before, emailSent: false, error: `UNKNOWN_EVENT_TYPE: ${eventType}` };
  }

  // Build after snapshot for audit log
  const after: Record<string, unknown> = { ...before, ...updates };
  delete after.updated_at;

  // ─── Apply (unless dry run) ───────────────────────────────────────────────
  let emailSent = false;

  if (!dryRun) {
    const { error: updateErr } = await supabase.from('profiles').update(updates).eq('id', userId);
    if (updateErr) {
      console.error('[applyPurchaseEvent] UPDATE failed for', userId, ':', updateErr.message);
      return { success: false, dryRun, dbUpdated: false, eventType, userId, before, after, emailSent: false,
        error: `UPDATE_FAILED: ${updateErr.message}` };
    }

    if (emailPreview) {
      try {
        await sendTransactionalEmail(emailPreview.to, emailPreview);
        emailSent = true;
      } catch (e) {
        console.warn('[applyPurchaseEvent] Email send failed:', e);
        // emailSent stays false — caller knows email didn't go out
      }
    }
  }

  return { success: true, dryRun, dbUpdated: !dryRun, eventType, userId, before, after, emailPreview, emailSent };
}

// _shared/emailTemplates.ts
// Centralized transactional email templates + sender.
// From: noreply@glowrate.app (transactional)
// Marketing / re-engagement keep hello@glowrate.app (send-reengagement/index.ts)

import type { SubscriptionTier, BoostSize } from './creditAmounts.ts';
import { SUBSCRIPTION_CREDITS, BOOST_CREDITS } from './creditAmounts.ts';

const FROM = Deno.env.get('RESEND_FROM') ?? 'GlowRate <noreply@glowrate.app>';

// Guards: never send real emails to store reviewer accounts
const BLOCKED_EMAIL_DOMAINS = ['@apple.com', '@privaterelay.appleid.com', '@google.com'];
export function isBlockedEmailDomain(email: string): boolean {
  const lower = email.toLowerCase();
  return BLOCKED_EMAIL_DOMAINS.some((d) => lower.endsWith(d));
}

// ─── Template builders ────────────────────────────────────────────────────────

export function buildWelcomeEmail(
  _lang: string,
  tier: SubscriptionTier,
  isTrial: boolean,
): { subject: string; html: string } {
  const tierLabel = tier.charAt(0).toUpperCase() + tier.slice(1);
  const credits = SUBSCRIPTION_CREDITS[tier];

  if (isTrial) {
    return {
      subject: `Welcome to GlowRate — your ${tierLabel} trial starts now!`,
      html: `<p>Hello,</p>
         <p>Your <strong>GlowRate ${tierLabel}</strong> trial is now active.</p>
         <p>You have <strong>120 credits</strong> to explore GlowRate for 7 days.</p>
         <p><a href="https://glowrate.app/upload">Start now →</a></p>
         <p>The GlowRate team</p>`,
    };
  }

  return {
    subject: `Welcome to GlowRate ${tierLabel}!`,
    html: `<p>Hello,</p>
       <p>Your <strong>GlowRate ${tierLabel}</strong> subscription is active.</p>
       <p>You have <strong>${credits} credits</strong> available this month.</p>
       <p><a href="https://glowrate.app/upload">Start now →</a></p>
       <p>The GlowRate team</p>`,
  };
}

export function buildBoostEmail(
  _lang: string,
  boostSize: BoostSize,
): { subject: string; html: string } {
  const credits = BOOST_CREDITS[boostSize];
  return {
    subject: `GlowRate — ${credits} credits added to your account`,
    html: `<p>Hello,</p>
       <p>Your <strong>${boostSize} boost (${credits} credits)</strong> has been applied to your account.</p>
       <p>These credits are available immediately and are not affected by subscription renewals.</p>
       <p><a href="https://glowrate.app/upload">Use my credits →</a></p>
       <p>The GlowRate team</p>`,
  };
}

export function buildBillingIssueEmail(_lang: string): { subject: string; html: string } {
  return {
    subject: 'GlowRate — Payment issue detected',
    html: `<p>Hello,</p>
       <p>We encountered an issue renewing your GlowRate subscription.</p>
       <p>Your access remains active for <strong>3 days</strong>. Please update your payment method to avoid any interruption.</p>
       <p><a href="https://glowrate.app/settings">Update my payment</a></p>
       <p>The GlowRate team</p>`,
  };
}

// ─── Sender ───────────────────────────────────────────────────────────────────

export async function sendTransactionalEmail(
  to: string,
  template: { subject: string; html: string },
): Promise<void> {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  if (!resendKey) {
    console.warn('[emailTemplates] RESEND_API_KEY not set — skipping email to', to);
    return;
  }
  if (isBlockedEmailDomain(to)) {
    console.warn('[emailTemplates] Blocked domain — skipping email to', to);
    return;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject: template.subject, html: template.html }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.warn('[emailTemplates] Resend error', res.status, body);
    throw new Error(`Resend ${res.status}: ${body}`);
  }
}

/**
 * admin-simulate-purchase — Admin-only purchase simulation
 *
 * Simulates any subscription or boost purchase event without going through RevenueCat.
 * Calls applyPurchaseEvent() — same logic as rc-webhook, zero drift.
 *
 * Security:
 *   - Requires admin JWT (assertAdmin)
 *   - SELF_SIMULATION_FORBIDDEN
 *   - Destructive events (CANCELLATION+refund, EXPIRATION) blocked on non-test accounts
 *   - @apple.com / @google.com emails never receive real emails
 *
 * Modes:
 *   dry_run=true  (default) → returns diff + email preview, NO DB changes
 *   dry_run=false           → applies changes, optionally sends email
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { assertAdmin } from '../_shared/assertAdmin.ts';
import { applyPurchaseEvent, type PurchaseEventType } from '../_shared/applyPurchaseEvent.ts';
import { corsHeaders } from '../_shared/corsHeaders.ts';

const DESTRUCTIVE_EVENTS: PurchaseEventType[] = ['CANCELLATION', 'EXPIRATION'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  // ─── Admin auth ───────────────────────────────────────────────────────────
  let adminUserId: string;
  try {
    const admin = await assertAdmin(req);
    adminUserId = admin.userId;
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    return new Response(e.message ?? 'Unauthorized', {
      status: e.status ?? 401, headers: corsHeaders,
    });
  }

  // ─── Parse payload ────────────────────────────────────────────────────────
  let payload: {
    action?: 'lookup_user' | 'simulate';
    email?: string;
    target_user_id: string;
    event_type: PurchaseEventType;
    product_id: string;
    period_type?: string;
    is_refund?: boolean;
    dry_run?: boolean;
    force_yearly?: boolean;
    idempotency_key?: string;
    send_real_email?: boolean;
  };

  try {
    payload = await req.json();
  } catch {
    return new Response('Invalid JSON', { status: 400, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // ─── Action: lookup_user by email (service role bypasses RLS) ────────────
  if (payload.action === 'lookup_user') {
    const email = payload.email?.trim().toLowerCase();
    if (!email) {
      return new Response(JSON.stringify({ error: 'MISSING_EMAIL' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    // Search profiles by email (service role sees all rows)
    const { data: byProfile } = await supabase
      .from('profiles')
      .select('id, email, is_test_account, subscription_status')
      .ilike('email', email)
      .maybeSingle();

    if (byProfile) {
      return new Response(JSON.stringify({ user: byProfile }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fallback: search auth.users (handles cases where profiles.email is null)
    const { data: { users }, error: authErr } = await supabase.auth.admin.listUsers({ perPage: 1000 });
    if (!authErr && users) {
      const match = users.find((u) => u.email?.toLowerCase() === email);
      if (match) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, email, is_test_account, subscription_status')
          .eq('id', match.id)
          .maybeSingle();
        return new Response(JSON.stringify({ user: profile ?? { id: match.id, email: match.email, is_test_account: false, subscription_status: 'freemium' } }), {
          status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ error: 'USER_NOT_FOUND' }), {
      status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const {
    target_user_id,
    event_type,
    product_id,
    period_type,
    is_refund = false,
    dry_run = true,
    force_yearly = false,
    idempotency_key,
    send_real_email = false,
  } = payload;

  if (!target_user_id || !event_type || !product_id) {
    return new Response('Missing required fields: target_user_id, event_type, product_id', {
      status: 400, headers: corsHeaders,
    });
  }

  // ─── Guard: self-simulation ───────────────────────────────────────────────
  if (adminUserId === target_user_id) {
    return new Response(JSON.stringify({ error: 'SELF_SIMULATION_FORBIDDEN' }), {
      status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // ─── Fetch target user + guard: destructive on non-test accounts ──────────
  const { data: targetProfile } = await supabase
    .from('profiles')
    .select('email, is_test_account, subscription_status')
    .eq('id', target_user_id)
    .single();

  if (!targetProfile) {
    return new Response(JSON.stringify({ error: 'TARGET_USER_NOT_FOUND' }), {
      status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const isTestAccount = targetProfile.is_test_account ?? false;
  if (!isTestAccount && DESTRUCTIVE_EVENTS.includes(event_type) && (event_type !== 'CANCELLATION' || is_refund)) {
    return new Response(JSON.stringify({
      error: 'DESTRUCTIVE_SIMULATION_ON_REAL_ACCOUNT_FORBIDDEN',
      hint: 'Set is_test_account=true on this profile to allow destructive simulations.',
    }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  // ─── Idempotency check ────────────────────────────────────────────────────
  if (idempotency_key && !dry_run) {
    const { data: existing } = await supabase
      .from('admin_simulation_log')
      .select('id')
      .eq('source', 'admin_simulation')
      .eq('idempotency_key', idempotency_key)
      .maybeSingle();
    if (existing) {
      return new Response(JSON.stringify({ error: 'ALREADY_APPLIED', idempotency_key }), {
        status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  }

  // ─── Apply (or dry-run) ───────────────────────────────────────────────────
  // dry_run from payload overrides; if send_real_email=false, treat as dry_run for email
  const effectiveDryRun = dry_run || !send_real_email;
  const result = await applyPurchaseEvent({
    supabase,
    userId: target_user_id,
    eventType: event_type,
    productId: product_id,
    periodType: period_type,
    isRefund: is_refund,
    dryRun: effectiveDryRun,
    forceYearly: force_yearly,
  });

  if (!result.success) {
    return new Response(JSON.stringify({ error: result.error }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // If not dry_run, also apply DB and send email
  if (!dry_run) {
    // Re-run without dry_run to apply DB changes
    const applied = await applyPurchaseEvent({
      supabase,
      userId: target_user_id,
      eventType: event_type,
      productId: product_id,
      periodType: period_type,
      isRefund: is_refund,
      dryRun: false,
      forceYearly: force_yearly,
    });

    // Write audit log
    await supabase.from('admin_simulation_log').insert({
      admin_user_id:    adminUserId,
      target_user_id,
      source:           'admin_simulation',
      idempotency_key:  idempotency_key ?? null,
      simulation_type:  event_type === 'BOOST_PURCHASE' ? 'boost' : 'subscription',
      product_simulated: product_id,
      event_type,
      changes_before:   applied.before,
      changes_after:    applied.after,
      email_sent:       applied.emailSent,
      dry_run:          false,
    }).catch((e: unknown) => console.warn('[admin-simulate] Audit log insert failed:', e));

    return new Response(JSON.stringify({
      success: true,
      dry_run: false,
      diff: { before: applied.before, after: applied.after },
      email_sent: applied.emailSent,
      email_preview: applied.emailPreview,
    }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  // Dry-run: return preview only
  return new Response(JSON.stringify({
    success: true,
    dry_run: true,
    diff: { before: result.before, after: result.after },
    email_preview: result.emailPreview,
  }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});

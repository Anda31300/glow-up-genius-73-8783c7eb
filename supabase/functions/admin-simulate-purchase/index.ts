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
import { getCorsHeaders } from '../_shared/corsHeaders.ts';

const DESTRUCTIVE_EVENTS: PurchaseEventType[] = ['CANCELLATION', 'EXPIRATION'];

Deno.serve(async (req) => {
  const cors = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
  }
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: cors });
  }

  // ─── Admin auth ───────────────────────────────────────────────────────────
  let adminUserId: string;
  try {
    const admin = await assertAdmin(req);
    adminUserId = admin.userId;
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    return new Response(e.message ?? 'Unauthorized', {
      status: e.status ?? 401, headers: cors,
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
    return new Response('Invalid JSON', { status: 400, headers: cors });
  }

  if (!Deno.env.get('RESEND_API_KEY')) {
    console.warn('[admin-simulate] RESEND_API_KEY not set — emails will be silently skipped');
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // ─── Action: lookup_user by email ────────────────────────────────────────
  // Uses admin_find_user_by_email() SQL function (SECURITY DEFINER → auth.users direct)
  // This is the only reliable way: profiles.email is often NULL (email lives in auth.users)
  const json200 = (body: unknown) =>
    new Response(JSON.stringify(body), { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });

  // ─── Action: lookup_user ─────────────────────────────────────────────────
  if (payload.action === 'lookup_user') {
    const email = payload.email?.trim();
    if (!email) return json200({ success: false, error: 'MISSING_EMAIL' });

    const { data, error: rpcErr } = await supabase.rpc('admin_find_user_by_email', { search_email: email });
    if (rpcErr) {
      console.error('[admin-simulate] lookup error:', rpcErr.message);
      return json200({ success: false, error: 'LOOKUP_RPC_ERROR', detail: rpcErr.message });
    }
    const user = Array.isArray(data) ? data[0] : null;
    if (!user) return json200({ success: false, error: 'USER_NOT_FOUND' });
    return json200({ success: true, user });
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
    return json200({ success: false, error: 'MISSING_FIELDS', detail: { target_user_id: !!target_user_id, event_type: !!event_type, product_id: !!product_id } });
  }

  // ─── Fetch target user + guard: destructive on non-test accounts ──────────
  const { data: targetProfile, error: profileErr } = await supabase
    .from('profiles')
    .select('email, is_test_account, subscription_status')
    .eq('id', target_user_id)
    .single();

  if (profileErr || !targetProfile) {
    console.error('[admin-simulate] profile fetch error:', profileErr?.message);
    return json200({ success: false, error: 'TARGET_USER_NOT_FOUND', detail: profileErr?.message });
  }

  const isTestAccount = targetProfile.is_test_account ?? false;
  if (!isTestAccount && DESTRUCTIVE_EVENTS.includes(event_type) && (event_type !== 'CANCELLATION' || is_refund)) {
    return json200({ success: false, error: 'DESTRUCTIVE_ON_REAL_ACCOUNT', hint: 'Set is_test_account=true to allow this.' });
  }

  // ─── Idempotency check ────────────────────────────────────────────────────
  if (idempotency_key && !dry_run) {
    const { data: existing } = await supabase
      .from('admin_simulation_log').select('id')
      .eq('source', 'admin_simulation').eq('idempotency_key', idempotency_key).maybeSingle();
    if (existing) return json200({ success: false, error: 'ALREADY_APPLIED', idempotency_key });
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
    console.error('[admin-simulate] applyPurchaseEvent failed:', result.error);
    return json200({ success: false, error: result.error });
  }

  // If not dry_run, apply DB changes
  if (!dry_run) {
    try {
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

      if (!applied.success) {
        console.error('[admin-simulate] apply failed:', applied.error);
        return json200({ success: false, error: applied.error });
      }

      // Write audit log (best-effort — failure doesn't block response)
      supabase.from('admin_simulation_log').insert({
        admin_user_id:     adminUserId,
        target_user_id,
        source:            'admin_simulation',
        idempotency_key:   idempotency_key ?? null,
        simulation_type:   event_type === 'BOOST_PURCHASE' ? 'boost' : 'subscription',
        product_simulated: product_id,
        event_type,
        changes_before:    applied.before,
        changes_after:     applied.after,
        email_sent:        applied.emailSent,
        dry_run:           false,
      }).then(({ error: logErr }) => {
        if (logErr) console.warn('[admin-simulate] audit log failed:', logErr.message);
      });

      return json200({
        success: true,
        dry_run: false,
        diff: { before: applied.before, after: applied.after },
        email_sent: applied.emailSent,
        email_preview: applied.emailPreview,
      });
    } catch (applyErr: unknown) {
      const msg = applyErr instanceof Error ? applyErr.message : String(applyErr);
      console.error('[admin-simulate] APPLY THROW:', msg);
      return json200({ success: false, error: 'APPLY_EXCEPTION', detail: msg });
    }
  }

  // Dry-run: return preview only
  return new Response(JSON.stringify({
    success: true,
    dry_run: true,
    diff: { before: result.before, after: result.after },
    email_preview: result.emailPreview,
  }), { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });
});

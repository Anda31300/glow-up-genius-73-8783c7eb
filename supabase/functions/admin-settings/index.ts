/**
 * admin-settings — Admin-only feature flag management
 *
 * Actions:
 *   get  → Return current value + audit fields for a flag (or all flags)
 *   set  → Update a flag value, expiry, and reason; writes audit event
 *
 * Security:
 *   - Requires admin JWT (assertAdmin)
 *   - Service role used for all DB ops after authorization
 *   - Non-admin receives 403
 *   - Unknown config keys rejected with 400
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { assertAdmin } from '../_shared/assertAdmin.ts';
import { getCorsHeaders } from '../_shared/corsHeaders.ts';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Allowlist of keys this endpoint may read or write.
// Unknown keys are rejected at the application layer before any DB op.
const KNOWN_KEYS = ['freemium_watermark_enabled', 'freemium_blur_enabled'] as const;
type KnownKey = typeof KNOWN_KEYS[number];

function isKnownKey(k: unknown): k is KnownKey {
  return typeof k === 'string' && (KNOWN_KEYS as readonly string[]).includes(k);
}

interface GetPayload {
  action: 'get';
  key?: string; // omit to get all flags
}

interface SetPayload {
  action: 'set';
  key: string;
  value: boolean;
  expires_at?: string | null;
  reason?: string | null;
}

type Payload = GetPayload | SetPayload;

Deno.serve(async (req) => {
  const cors = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: cors });
  }

  // ── Admin gate (must be first) ───────────────────────────────────────────
  let adminUserId: string;
  try {
    const { userId } = await assertAdmin(req);
    adminUserId = userId;
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    return new Response(JSON.stringify({ error: e.message ?? 'UNAUTHORIZED' }), {
      status: e.status ?? 401,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  let payload: Payload;
  try {
    payload = await req.json() as Payload;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }

  try {
    // ── GET ─────────────────────────────────────────────────────────────────
    if (payload.action === 'get') {
      const p = payload as GetPayload;

      if (p.key !== undefined && !isKnownKey(p.key)) {
        return new Response(JSON.stringify({ error: `Unknown config key: ${p.key}` }), {
          status: 400,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      let query = supabase
        .from('admin_feature_flags')
        .select('key, value, description, updated_by, updated_at, expires_at, reason');

      if (p.key) {
        const { data, error } = await (query.eq('key', p.key).maybeSingle());
        if (error) throw error;
        return Response.json({ flag: data }, { headers: cors });
      }

      const { data, error } = await query.order('key');
      if (error) throw error;
      return Response.json({ flags: data }, { headers: cors });
    }

    // ── SET ─────────────────────────────────────────────────────────────────
    if (payload.action === 'set') {
      const p = payload as SetPayload;

      if (!isKnownKey(p.key)) {
        return new Response(JSON.stringify({ error: `Unknown config key: ${p.key}` }), {
          status: 400,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      if (typeof p.value !== 'boolean') {
        return new Response(JSON.stringify({ error: 'value must be a boolean' }), {
          status: 400,
          headers: { ...cors, 'Content-Type': 'application/json' },
        });
      }

      // Fetch old value for audit log
      const { data: currentRow } = await supabase
        .from('admin_feature_flags')
        .select('value')
        .eq('key', p.key)
        .maybeSingle();

      const oldValue: boolean | null = currentRow?.value ?? null;

      // Update the flag
      const { data: updated, error: updateErr } = await supabase
        .from('admin_feature_flags')
        .upsert({
          key: p.key,
          value: p.value,
          expires_at: p.expires_at ?? null,
          reason: p.reason ?? null,
          updated_by: adminUserId,
        })
        .select()
        .single();

      if (updateErr) throw updateErr;

      // Insert audit event
      await supabase.from('admin_feature_flag_events').insert({
        key: p.key,
        old_value: oldValue,
        new_value: p.value,
        expires_at: p.expires_at ?? null,
        reason: p.reason ?? null,
        changed_by: adminUserId,
      });

      console.log(`[admin-settings] SET key=${p.key}, value=${p.value}, expires_at=${p.expires_at ?? 'never'}, by=${adminUserId.substring(0, 6)}...`);

      return Response.json({ flag: updated }, { headers: cors });
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${(payload as { action: string }).action}` }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });

  } catch (err: unknown) {
    const e = err as { message?: string; code?: string };
    console.error('[admin-settings] error:', e);
    return new Response(JSON.stringify({ error: e.message ?? 'Internal error', code: e.code }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }
});

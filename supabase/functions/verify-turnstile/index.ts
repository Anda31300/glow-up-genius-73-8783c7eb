// P0.3 — Cloudflare Turnstile server-side verification.
// Soft-fail: if TURNSTILE_SECRET_KEY is not set, returns { success: true, skipped: true }
// so signup is never blocked by a missing config (matches audit R11 soft-fail rule).
import { getCorsHeaders } from '../_shared/corsHeaders.ts';

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const SECRET = Deno.env.get('TURNSTILE_SECRET_KEY');

  // Feature flag OFF (no secret) → soft-fail, never block signup
  if (!SECRET) {
    return new Response(JSON.stringify({ success: true, skipped: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const { token } = await req.json();

    // Token absent while feature is ON → reject
    if (!token || typeof token !== 'string') {
      return new Response(JSON.stringify({ success: false, error: 'MISSING_TOKEN' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const form = new URLSearchParams();
    form.append('secret', SECRET);
    form.append('response', token);
    const ip = req.headers.get('CF-Connecting-IP');
    if (ip) form.append('remoteip', ip);

    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    });
    const outcome = await verify.json();

    return new Response(JSON.stringify({ success: outcome.success === true }), {
      status: outcome.success === true ? 200 : 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (_err) {
    return new Response(JSON.stringify({ success: false, error: 'VERIFY_FAILED' }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

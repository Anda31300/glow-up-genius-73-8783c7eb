/**
 * P2-7: send-reengagement — Email re-engagement via Resend
 * Called by pg_cron daily for D+7 and D+30 inactive user cohorts.
 *
 * Cohort "d7" : users who haven't generated in 7 days (new inactives)
 * Cohort "d30": users who haven't generated in 30 days (at-risk churners)
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-requested-with, content-type',
};

interface ReengagementUser {
  user_id: string;
  email: string;
  language: string;
  last_gen_at: string;
}

function buildEmail(user: ReengagementUser, cohort: 'd7' | 'd30'): { subject: string; html: string } {
  const isFr = user.language === 'fr';
  const isPt = user.language === 'pt';

  if (cohort === 'd7') {
    return {
      subject: isFr
        ? 'GlowRate — Comment s\'est passée ta session ?'
        : isPt ? 'GlowRate — Como foi sua sessão?'
        : 'GlowRate — How was your last session?',
      html: isFr
        ? `<p>Bonjour,</p>
           <p>Ça fait 7 jours que tu n'as pas utilisé GlowRate. Tes prochains crédits t'attendent !</p>
           <p><a href="https://glowrate.app/upload" style="background:#6366f1;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600">Reprendre mon glow-up →</a></p>
           <p style="font-size:12px;color:#64748b">Tu reçois cet email car tu as un abonnement GlowRate actif. <a href="https://glowrate.app/settings">Se désabonner</a></p>`
        : `<p>Hey,</p>
           <p>It's been 7 days since your last GlowRate session. Your credits are waiting!</p>
           <p><a href="https://glowrate.app/upload" style="background:#6366f1;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600">Continue my glow-up →</a></p>
           <p style="font-size:12px;color:#64748b">You're receiving this because you have an active GlowRate subscription. <a href="https://glowrate.app/settings">Unsubscribe</a></p>`,
    };
  }

  // d30
  return {
    subject: isFr
      ? 'GlowRate — Tes crédits du mois t\'attendent'
      : isPt ? 'GlowRate — Seus créditos do mês estão esperando'
      : 'GlowRate — Your monthly credits are waiting',
    html: isFr
      ? `<p>Bonjour,</p>
         <p>Ça fait un mois que tu n'as pas lancé de glow-up. Tes crédits se rechargent chaque cycle de facturation — utilise-les !</p>
         <p><a href="https://glowrate.app/upload" style="background:#6366f1;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600">Lancer un glow-up →</a></p>
         <p style="font-size:12px;color:#64748b">Tu reçois cet email car tu as un abonnement GlowRate actif. <a href="https://glowrate.app/settings">Se désabonner</a></p>`
      : `<p>Hey,</p>
         <p>It's been a month since your last glow-up. Your credits refresh each billing cycle — don't let them go to waste!</p>
         <p><a href="https://glowrate.app/upload" style="background:#6366f1;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600">Start a glow-up →</a></p>
         <p style="font-size:12px;color:#64748b">You're receiving this because you have an active GlowRate subscription. <a href="https://glowrate.app/settings">Unsubscribe</a></p>`,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  const resendKey = Deno.env.get('RESEND_API_KEY');
  if (!resendKey) {
    console.warn('[send-reengagement] RESEND_API_KEY not set — skipping');
    return new Response(JSON.stringify({ ok: false, reason: 'no_resend_key' }), { status: 200, headers: corsHeaders });
  }

  let body: { cohort?: string };
  try { body = await req.json(); } catch { body = {}; }
  const cohort = (body.cohort === 'd30' ? 'd30' : 'd7') as 'd7' | 'd30';
  const inactiveDays = cohort === 'd30' ? 30 : 7;

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: users, error } = await supabase.rpc('get_inactive_users', { p_inactive_days: inactiveDays });
  if (error) {
    console.error('[send-reengagement] DB error:', error);
    return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500, headers: corsHeaders });
  }

  const targets = (users ?? []) as ReengagementUser[];
  console.log(`[send-reengagement] cohort=${cohort} — ${targets.length} users to email`);

  let sent = 0;
  let failed = 0;
  for (const user of targets) {
    const { subject, html } = buildEmail(user, cohort);
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'GlowRate <hello@glowrate.app>',
          to: [user.email],
          subject,
          html,
        }),
      });
      if (res.ok) { sent++; } else { failed++; }
    } catch (e) {
      console.warn(`[send-reengagement] send failed for ${user.user_id}:`, e);
      failed++;
    }
  }

  console.log(`[send-reengagement] Done: ${sent} sent, ${failed} failed`);
  return new Response(JSON.stringify({ ok: true, cohort, sent, failed }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});

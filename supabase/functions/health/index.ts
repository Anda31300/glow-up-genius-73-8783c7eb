import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

interface HealthCheck {
  name: string;
  status: 'ok' | 'error';
  latencyMs: number;
  error?: string;
}

async function checkGemini(): Promise<HealthCheck> {
  const start = Date.now();
  try {
    const key = Deno.env.get('GEMINI_API_KEY');
    if (!key) return { name: 'gemini', status: 'error', latencyMs: 0, error: 'No API key' };

    const res = await Promise.race([
      fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000)),
    ]);
    return { name: 'gemini', status: res.ok ? 'ok' : 'error', latencyMs: Date.now() - start };
  } catch (err) {
    return { name: 'gemini', status: 'error', latencyMs: Date.now() - start, error: err instanceof Error ? err.message : 'unknown' };
  }
}

async function checkReplicate(): Promise<HealthCheck> {
  const start = Date.now();
  try {
    const token = Deno.env.get('REPLICATE_API_TOKEN');
    if (!token) return { name: 'replicate', status: 'error', latencyMs: 0, error: 'No API token' };

    const res = await Promise.race([
      fetch('https://api.replicate.com/v1/models', {
        headers: { 'Authorization': `Bearer ${token}` },
      }),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000)),
    ]);
    return { name: 'replicate', status: res.ok ? 'ok' : 'error', latencyMs: Date.now() - start };
  } catch (err) {
    return { name: 'replicate', status: 'error', latencyMs: Date.now() - start, error: err instanceof Error ? err.message : 'unknown' };
  }
}

async function checkSupabase(): Promise<HealthCheck> {
  const start = Date.now();
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return { name: 'supabase', status: 'error', latencyMs: 0, error: 'Missing config' };

    const res = await Promise.race([
      fetch(`${url}/rest/v1/`, {
        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` },
      }),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000)),
    ]);
    return { name: 'supabase', status: res.ok ? 'ok' : 'error', latencyMs: Date.now() - start };
  } catch (err) {
    return { name: 'supabase', status: 'error', latencyMs: Date.now() - start, error: err instanceof Error ? err.message : 'unknown' };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  const checks = await Promise.all([checkGemini(), checkReplicate(), checkSupabase()]);

  const allOk = checks.every(c => c.status === 'ok');
  const anyOk = checks.some(c => c.status === 'ok');
  const status = allOk ? 'healthy' : anyOk ? 'degraded' : 'unhealthy';

  return new Response(
    JSON.stringify({ status, checks, timestamp: new Date().toISOString() }),
    { status: allOk ? 200 : anyOk ? 207 : 503, headers: CORS_HEADERS }
  );
});

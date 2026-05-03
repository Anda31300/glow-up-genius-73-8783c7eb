// _shared/assertAdmin.ts
// Centralized admin auth check for all admin edge functions.
// Throws on non-admin. Returns { userId, email } on success.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export async function assertAdmin(req: Request): Promise<{ userId: string; email: string }> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw Object.assign(new Error('UNAUTHORIZED'), { status: 401 });
  }

  const token = authHeader.replace('Bearer ', '');
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) {
    throw Object.assign(new Error('UNAUTHORIZED'), { status: 401 });
  }

  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .maybeSingle();

  if (!roleData) {
    throw Object.assign(new Error('FORBIDDEN_ADMIN_ONLY'), { status: 403 });
  }

  return { userId: user.id, email: user.email ?? '' };
}

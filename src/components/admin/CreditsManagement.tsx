import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Loader2, RefreshCw, Plus, Minus, Ban } from "lucide-react";

// Phase B: admin-only RPCs are not in the generated Database types yet.
// Mirror the repo's untyped-access pattern (cf. AdminOracle untypedFrom).
const untypedRpc = (fn: string, args: Record<string, unknown>) =>
  (supabase as unknown as { rpc: (f: string, a: Record<string, unknown>) => Promise<{ error: unknown }> }).rpc(fn, args);

interface UserCreditRow {
  id: string;
  email: string;
  credits: number;
  subscription_status: string;
  credits_included_per_month: number;
  billing_grace_period_until: string | null;
  is_blocked: boolean;
  total_credits_consumed: number;
  total_generations: number;
}

export default function CreditsManagement() {
  const [users, setUsers] = useState<UserCreditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [adjustments, setAdjustments] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      // Fetch profiles
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, email, credits, subscription_status, credits_included_per_month, billing_grace_period_until, is_blocked')
        .order('credits', { ascending: false })
        .limit(100);

      if (error) throw error;

      // Fetch aggregated consumption from audit_generations (admin view)
      const { data: audits } = await supabase
        .from('audit_generations')
        .select('user_id, credits_consumed')
        .gte('generated_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      // Aggregate by user
      const consumptionMap: Record<string, { credits: number; count: number }> = {};
      for (const row of audits ?? []) {
        if (!row.user_id) continue;
        if (!consumptionMap[row.user_id]) consumptionMap[row.user_id] = { credits: 0, count: 0 };
        consumptionMap[row.user_id].credits += row.credits_consumed ?? 0;
        consumptionMap[row.user_id].count += 1;
      }

      const enriched: UserCreditRow[] = (profiles ?? []).map((p) => ({
        id: p.id,
        email: p.email ?? '—',
        credits: p.credits ?? 0,
        subscription_status: p.subscription_status ?? 'freemium',
        credits_included_per_month: (p as Record<string, unknown>).credits_included_per_month as number ?? 0,
        billing_grace_period_until: (p as Record<string, unknown>).billing_grace_period_until as string | null ?? null,
        is_blocked: (p as Record<string, unknown>).is_blocked as boolean ?? false,
        total_credits_consumed: consumptionMap[p.id]?.credits ?? 0,
        total_generations: consumptionMap[p.id]?.count ?? 0,
      }));

      setUsers(enriched);
    } catch (err) {
      console.error(err);
      toast.error("Error loading credits data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const applyAdjustment = async (userId: string, delta: number) => {
    setSaving(userId);
    try {
      const user = users.find(u => u.id === userId);
      if (!user) return;
      const newCredits = Math.max(0, user.credits + delta);
      const { error } = await untypedRpc('admin_set_credits', { p_user_id: userId, p_credits: newCredits });
      if (error) throw error;
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, credits: newCredits } : u));
      setAdjustments(prev => ({ ...prev, [userId]: '' }));
      toast.success(`Credits updated: ${user.credits} → ${newCredits}`);
    } catch (err) {
      toast.error("Failed to update credits");
    } finally {
      setSaving(null);
    }
  };

  const toggleBlock = async (userId: string, currentlyBlocked: boolean) => {
    setSaving(userId);
    try {
      const { error } = await untypedRpc('admin_set_blocked', { p_user_id: userId, p_blocked: !currentlyBlocked });
      if (error) throw error;
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_blocked: !currentlyBlocked } : u));
      toast.success(currentlyBlocked ? 'User unblocked' : 'User blocked');
    } catch {
      toast.error("Failed to update block status");
    } finally {
      setSaving(null);
    }
  };

  const tierColor = (tier: string) => {
    switch (tier) {
      case 'elite': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'pro': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'essential': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <Card className="p-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Credits Dashboard</h3>
          <p className="text-sm text-muted-foreground">{users.length} users · last 30d consumption</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadUsers}>
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 text-left">
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Tier</th>
              <th className="px-4 py-3 font-medium text-right">Balance</th>
              <th className="px-4 py-3 font-medium text-right">30d consumed</th>
              <th className="px-4 py-3 font-medium text-right">30d gens</th>
              <th className="px-4 py-3 font-medium">Adjust</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => {
              const adj = adjustments[user.id] || '';
              const adjNum = parseInt(adj) || 0;
              return (
                <tr key={user.id} className={`hover:bg-muted/30 ${user.is_blocked ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs text-muted-foreground">{user.email}</div>
                    {user.billing_grace_period_until && (
                      <span className="text-xs text-orange-500">⚠ grace until {new Date(user.billing_grace_period_until).toLocaleDateString()}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${tierColor(user.subscription_status)}`}>
                      {user.subscription_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {user.credits}
                    {user.credits_included_per_month > 0 && (
                      <span className="text-xs text-muted-foreground ml-1">/{user.credits_included_per_month}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-orange-600">
                    {user.total_credits_consumed > 0 ? `-${user.total_credits_consumed}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">
                    {user.total_generations || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        placeholder="±cr"
                        value={adj}
                        onChange={(e) => setAdjustments(prev => ({ ...prev, [user.id]: e.target.value }))}
                        className="w-20 h-7 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2"
                        disabled={!adjNum || saving === user.id}
                        onClick={() => applyAdjustment(user.id, adjNum)}
                      >
                        {saving === user.id ? <Loader2 className="w-3 h-3 animate-spin" /> : adjNum > 0 ? <Plus className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                      </Button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      size="sm"
                      variant={user.is_blocked ? "default" : "destructive"}
                      className="h-7 px-2 text-xs"
                      disabled={saving === user.id}
                      onClick={() => toggleBlock(user.id, user.is_blocked)}
                    >
                      <Ban className="w-3 h-3 mr-1" />
                      {user.is_blocked ? 'Unblock' : 'Block'}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

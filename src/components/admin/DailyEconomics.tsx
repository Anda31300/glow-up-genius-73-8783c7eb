/**
 * P2-1: Daily Economics Dashboard
 * Reads daily_usage_counters (cost tracking) + profiles aggregate (subscription revenue).
 * Shows: estimated revenue / AI costs / gross margin / Nano vs FLUX breakdown.
 */
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, TrendingDown, Zap, RefreshCw } from "lucide-react";

interface DailyRow {
  date: string;
  total_cost_eur: number;
  generation_count: number;
}

interface SubscriberCounts {
  trialing: number;
  essential: number;
  pro: number;
  elite: number;
  freemium: number;
  total_paid: number;
}

// Pricing v10 — monthly revenue per tier (Apple 15% SBP)
const MONTHLY_REVENUE: Record<string, number> = {
  essential: 9.99 * 0.85,
  pro:       15.99 * 0.85,
  elite:     27.99 * 0.85,
};

const DailyEconomics = () => {
  const [days, setDays] = useState<DailyRow[]>([]);
  const [subs, setSubs] = useState<SubscriberCounts | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [{ data: usage }, { data: profiles }] = await Promise.all([
      supabase
        .from('daily_usage_counters')
        .select('date, total_cost_eur, generation_count')
        .order('date', { ascending: false })
        .limit(30),
      supabase
        .from('profiles')
        .select('subscription_status'),
    ]);

    setDays((usage ?? []) as DailyRow[]);

    if (profiles) {
      const counts: SubscriberCounts = { trialing: 0, essential: 0, pro: 0, elite: 0, freemium: 0, total_paid: 0 };
      for (const p of profiles) {
        const s = (p.subscription_status || 'freemium').toLowerCase();
        if (s === 'trialing') counts.trialing++;
        else if (s === 'essential' || s === 'basic') counts.essential++;
        else if (s === 'pro' || s === 'standard') counts.pro++;
        else if (s === 'elite' || s === 'ultra') counts.elite++;
        else counts.freemium++;
      }
      counts.total_paid = counts.essential + counts.pro + counts.elite;
      setSubs(counts);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const estimatedMRR = subs
    ? subs.essential * MONTHLY_REVENUE.essential
      + subs.pro * MONTHLY_REVENUE.pro
      + subs.elite * MONTHLY_REVENUE.elite
    : 0;

  const todayCost = days[0]?.total_cost_eur ?? 0;
  const todayGens = days[0]?.generation_count ?? 0;
  const last7Cost = days.slice(0, 7).reduce((s, d) => s + Number(d.total_cost_eur), 0);
  const last30Cost = days.reduce((s, d) => s + Number(d.total_cost_eur), 0);
  const avgCostPerGen = todayGens > 0 ? todayCost / todayGens : 0;

  // Estimated monthly AI cost (30-day rolling)
  const estimatedMonthlyAICost = last30Cost;
  const grossMargin = estimatedMRR > 0
    ? ((estimatedMRR - estimatedMonthlyAICost) / estimatedMRR) * 100
    : 0;

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Daily Economics</h2>
        <Button variant="outline" size="sm" onClick={load}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Est. MRR (net Apple)</p>
          <p className="text-2xl font-bold text-green-600">€{estimatedMRR.toFixed(0)}</p>
          <p className="text-xs text-muted-foreground mt-1">{subs?.total_paid ?? 0} paid · {subs?.trialing ?? 0} trialing</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">AI Cost today</p>
          <p className="text-2xl font-bold text-orange-500">€{Number(todayCost).toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">{todayGens} generations · €{avgCostPerGen.toFixed(3)}/gen</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">AI Cost 30d</p>
          <p className="text-2xl font-bold text-orange-600">€{last30Cost.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground mt-1">7d: €{last7Cost.toFixed(2)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground mb-1">Est. Gross Margin</p>
          <div className="flex items-center gap-2">
            <p className={`text-2xl font-bold ${grossMargin >= 40 ? 'text-green-600' : 'text-red-500'}`}>
              {grossMargin.toFixed(0)}%
            </p>
            {grossMargin >= 40
              ? <TrendingUp className="w-5 h-5 text-green-500" />
              : <TrendingDown className="w-5 h-5 text-red-500" />}
          </div>
          <p className="text-xs text-muted-foreground mt-1">MRR − AI costs / MRR</p>
        </Card>
      </div>

      {/* Subscriber breakdown */}
      {subs && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" /> Subscribers
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3 text-center">
            {[
              { label: 'Trialing', count: subs.trialing, color: 'text-cyan-500' },
              { label: 'Essential', count: subs.essential, color: 'text-teal-500', rev: (subs.essential * MONTHLY_REVENUE.essential).toFixed(0) },
              { label: 'Pro', count: subs.pro, color: 'text-primary', rev: (subs.pro * MONTHLY_REVENUE.pro).toFixed(0) },
              { label: 'Elite', count: subs.elite, color: 'text-yellow-500', rev: (subs.elite * MONTHLY_REVENUE.elite).toFixed(0) },
              { label: 'Freemium', count: subs.freemium, color: 'text-muted-foreground' },
            ].map(({ label, count, color, rev }) => (
              <div key={label} className="bg-muted/40 rounded-lg p-3">
                <p className={`text-xl font-bold ${color}`}>{count}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
                {rev && <p className="text-xs font-medium text-green-600 mt-0.5">€{rev}/mo</p>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Daily cost table — last 30 days */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold mb-4">AI Costs — Last 30 Days</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="text-left py-2 pr-4">Date</th>
                <th className="text-right py-2 pr-4">Generations</th>
                <th className="text-right py-2 pr-4">AI Cost (€)</th>
                <th className="text-right py-2">Cost/gen (€)</th>
              </tr>
            </thead>
            <tbody>
              {days.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-muted-foreground text-xs">No data yet — costs tracked from first generation</td></tr>
              ) : (
                days.map(d => {
                  const cost = Number(d.total_cost_eur);
                  const cpg = d.generation_count > 0 ? cost / d.generation_count : 0;
                  return (
                    <tr key={d.date} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-2 pr-4 font-mono text-xs">{d.date}</td>
                      <td className="py-2 pr-4 text-right tabular-nums">{d.generation_count}</td>
                      <td className={`py-2 pr-4 text-right tabular-nums font-medium ${cost > 20 ? 'text-orange-500' : cost > 10 ? 'text-yellow-500' : 'text-foreground'}`}>
                        {cost.toFixed(4)}
                      </td>
                      <td className="py-2 text-right tabular-nums text-muted-foreground text-xs">{cpg.toFixed(4)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground mt-3">Cost = credits_used × €0.008/cr safety factor. MRR is estimated (net Apple 15% SBP). Does not include Supabase/Vercel fixed costs (~€50/mo).</p>
      </Card>
    </div>
  );
};

export default DailyEconomics;

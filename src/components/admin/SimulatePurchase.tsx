import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, FlaskConical, Mail, AlertTriangle, CheckCircle2 } from "lucide-react";

// ─── Scenario presets ────────────────────────────────────────────────────────
const PRESETS = [
  { label: "Essential Yearly — Trial start",   event: "INITIAL_PURCHASE", product: "gug_essential_yearly", period: "TRIAL",  yearly: true },
  { label: "Essential Yearly — Direct",        event: "INITIAL_PURCHASE", product: "gug_essential_yearly", period: "NORMAL", yearly: true },
  { label: "Pro Monthly — Direct",             event: "INITIAL_PURCHASE", product: "gug_pro_monthly",      period: "NORMAL", yearly: false },
  { label: "Elite Yearly — Direct",            event: "INITIAL_PURCHASE", product: "gug_elite_yearly",     period: "NORMAL", yearly: true },
  { label: "Renewal — Essential",              event: "RENEWAL",          product: "gug_essential_monthly",period: "NORMAL", yearly: false },
  { label: "Renewal — Pro Yearly",             event: "RENEWAL",          product: "gug_pro_yearly",       period: "NORMAL", yearly: true },
  { label: "Billing Issue",                    event: "BILLING_ISSUE",    product: "gug_pro_monthly",      period: "NORMAL", yearly: false },
  { label: "Cancellation (refund)",            event: "CANCELLATION",     product: "gug_essential_monthly",period: "NORMAL", yearly: false, isRefund: true },
  { label: "Expiration",                       event: "EXPIRATION",       product: "gug_essential_monthly",period: "NORMAL", yearly: false },
  { label: "Boost S (+80 cr)",                 event: "BOOST_PURCHASE",   product: "gug_boost_s",          period: "NORMAL", yearly: false },
  { label: "Boost XL (+650 cr)",               event: "BOOST_PURCHASE",   product: "gug_boost_xl",         period: "NORMAL", yearly: false },
  { label: "Boost XXL (+1250 cr)",             event: "BOOST_PURCHASE",   product: "gug_boost_xxl",        period: "NORMAL", yearly: false },
] as const;

type PresetKey = (typeof PRESETS)[number]['label'];

// ─── Diff display ────────────────────────────────────────────────────────────
const TRACKED_FIELDS = [
  "subscription_status", "credits", "boost_credits",
  "credits_included_per_month", "has_successful_charge",
  "yearly_bonus_j8_pending", "yearly_bonus_j15_pending",
  "billing_grace_period_until", "trial_credits",
];

type Diff = { before: Record<string, unknown>; after: Record<string, unknown> };

function DiffTable({ diff }: { diff: Diff }) {
  return (
    <table className="w-full text-xs mt-2">
      <thead>
        <tr className="text-left text-muted-foreground border-b">
          <th className="pb-1 pr-4">Field</th>
          <th className="pb-1 pr-4">Before</th>
          <th className="pb-1">After</th>
        </tr>
      </thead>
      <tbody>
        {TRACKED_FIELDS.map((field) => {
          const before = String(diff.before[field] ?? "—");
          const after  = String(diff.after[field] ?? "—");
          const changed = before !== after;
          return (
            <tr key={field} className={changed ? "bg-yellow-50 dark:bg-yellow-900/10" : ""}>
              <td className="py-0.5 pr-4 font-mono text-[10px] text-muted-foreground">{field}</td>
              <td className="py-0.5 pr-4">{before}</td>
              <td className={`py-0.5 font-semibold ${changed ? "text-green-600 dark:text-green-400" : ""}`}>{after}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function SimulatePurchase() {
  const queryClient = useQueryClient();
  const [targetEmail, setTargetEmail] = useState("");
  const [targetUserId, setTargetUserId] = useState<string | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isTestAccount, setIsTestAccount] = useState(false);

  const [selectedPreset, setSelectedPreset] = useState<number>(0);
  const [productId, setProductId] = useState(PRESETS[0].product as string);
  const [eventType, setEventType] = useState(PRESETS[0].event as string);
  const [periodType, setPeriodType] = useState(PRESETS[0].period as string);
  const [forceYearly, setForceYearly] = useState(PRESETS[0].yearly as boolean);
  const [isRefund, setIsRefund] = useState(false);
  const [sendRealEmail, setSendRealEmail] = useState(false);

  const [loading, setLoading] = useState(false);
  const [diff, setDiff] = useState<Diff | null>(null);
  const [emailPreview, setEmailPreview] = useState<{ subject: string; html: string; to: string } | null>(null);
  const [applied, setApplied] = useState(false);

  // Search user by email or UUID — uses backend (service role bypasses RLS)
  const searchUser = async () => {
    const query = targetEmail.trim();
    if (!query) return;
    setSearchLoading(true);
    setTargetUserId(null);
    setDiff(null);
    setEmailPreview(null);
    setApplied(false);
    try {
      // UUID direct — no lookup needed
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(query);
      if (isUuid) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, is_test_account, subscription_status")
          .eq("id", query)
          .maybeSingle();
        if (error || !data) { toast.error("User not found"); return; }
        setTargetUserId(data.id);
        setIsTestAccount(data.is_test_account ?? false);
        toast.success(`User found (${data.subscription_status})`);
        return;
      }

      // Email — use backend service role to bypass RLS
      const { data, error } = await supabase.functions.invoke("admin-simulate-purchase", {
        body: { action: "lookup_user", email: query },
      });
      console.log("[SimulatePurchase] lookup result:", { data, error });
      if (error || data?.success === false) {
        toast.error(data?.detail ?? data?.error ?? error?.message ?? "Lookup failed");
        return;
      }
      if (!data?.user) {
        toast.error(`Not found`);
        return;
      }
      setTargetUserId(data.user.id);
      setIsTestAccount(data.user.is_test_account ?? false);
      toast.success(`User found: ${data.user.id.slice(0, 8)}… (${data.user.subscription_status})`);
    } finally {
      setSearchLoading(false);
    }
  };

  // Apply preset
  const applyPreset = (idx: number) => {
    const p = PRESETS[idx];
    setSelectedPreset(idx);
    setProductId(p.product as string);
    setEventType(p.event as string);
    setPeriodType(p.period as string);
    setForceYearly(p.yearly as boolean);
    setIsRefund("isRefund" in p ? Boolean(p.isRefund) : false);
    setDiff(null);
    setEmailPreview(null);
    setApplied(false);
  };

  // Call edge function
  const callSimulate = async (dryRun: boolean) => {
    if (!targetUserId) { toast.error("Select a target user first"); return; }
    setLoading(true);
    try {
      const { data: json, error } = await supabase.functions.invoke("admin-simulate-purchase", {
        body: {
          target_user_id:  targetUserId,
          event_type:      eventType,
          product_id:      productId,
          period_type:     periodType,
          is_refund:       isRefund,
          force_yearly:    forceYearly,
          dry_run:         dryRun,
          send_real_email: sendRealEmail && !dryRun,
          idempotency_key: dryRun ? undefined : `${targetUserId}-${eventType}-${productId}-${Date.now()}`,
        },
      });
      if (error || !json?.success) { toast.error(json?.error ?? error?.message ?? "Simulation failed"); return; }

      setDiff(json.diff ?? null);
      setEmailPreview(json.email_preview ?? null);
      if (!dryRun) {
        setApplied(true);
        // Invalidate credits cache so the UI reflects the new subscription/credits immediately
        queryClient.invalidateQueries({ queryKey: ['credits'] });
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        toast.success(`Simulation applied ✅${json.email_sent ? ' · Email sent' : ' · No email (check RESEND_API_KEY or profiles.email)'}`);
      } else {
        toast.info("Dry-run preview ready");
      }
    } catch (err) {
      toast.error(String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <FlaskConical className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-bold">Purchase Simulation</h2>
        <span className="text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-full">Admin only</span>
      </div>

      {/* Step 1 — Select target user */}
      <Card className="p-4 space-y-3">
        <h3 className="text-sm font-semibold">1 · Target user</h3>
        <div className="flex gap-2">
          <Input
            placeholder="user@example.com or UUID"
            value={targetEmail}
            onChange={(e) => setTargetEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && searchUser()}
            className="flex-1"
          />
          <Button onClick={searchUser} disabled={searchLoading} size="sm">
            {searchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
          </Button>
        </div>
        {targetUserId && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
            <span>ID: <code>{targetUserId}</code></span>
            {isTestAccount
              ? <span className="text-green-600 font-semibold">✓ Test account — all simulations allowed</span>
              : <span className="text-orange-600">⚠ Real account — destructive events blocked</span>}
          </div>
        )}
      </Card>

      {/* Step 2 — Scenario */}
      <Card className="p-4 space-y-3">
        <h3 className="text-sm font-semibold">2 · Scenario</h3>
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((p, i) => (
            <button
              key={i}
              onClick={() => applyPreset(i)}
              className={`text-left text-xs px-2 py-1.5 rounded border transition-colors ${
                selectedPreset === i
                  ? "border-primary bg-primary/10 text-primary font-semibold"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
          <div>
            <Label className="text-[10px] uppercase tracking-wide text-muted-foreground">Event</Label>
            <Input value={eventType} onChange={(e) => setEventType(e.target.value)} className="h-7 text-xs mt-1" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wide text-muted-foreground">Product ID</Label>
            <Input value={productId} onChange={(e) => setProductId(e.target.value)} className="h-7 text-xs mt-1" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wide text-muted-foreground">Period type</Label>
            <Input value={periodType} onChange={(e) => setPeriodType(e.target.value)} className="h-7 text-xs mt-1" />
          </div>
        </div>
        <div className="flex gap-4 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={isRefund} onChange={(e) => setIsRefund(e.target.checked)} />
            is_refund
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={forceYearly} onChange={(e) => setForceYearly(e.target.checked)} />
            force_yearly
          </label>
          {!isTestAccount && (
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={sendRealEmail} onChange={(e) => setSendRealEmail(e.target.checked)} />
              Send real email
            </label>
          )}
        </div>
      </Card>

      {/* Step 3 — Preview + Apply */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => callSimulate(true)}
          disabled={loading || !targetUserId}
          className="flex-1"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FlaskConical className="w-4 h-4 mr-2" />}
          Dry-run preview
        </Button>
        <Button
          onClick={() => callSimulate(false)}
          disabled={loading || !targetUserId || applied}
          className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <AlertTriangle className="w-4 h-4 mr-2" />}
          {applied ? "Applied ✓" : "Apply simulation"}
        </Button>
      </div>

      {/* Diff */}
      {diff && (
        <Card className="p-4">
          <h3 className="text-sm font-semibold mb-2">Before → After</h3>
          <DiffTable diff={diff} />
        </Card>
      )}

      {/* Email preview */}
      {emailPreview && (
        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Email preview</h3>
            {!sendRealEmail && <span className="text-xs text-muted-foreground">(preview only — check "Send real email" to send)</span>}
          </div>
          <p className="text-xs text-muted-foreground">To: <code>{emailPreview.to}</code></p>
          <p className="text-xs font-semibold">Subject: {emailPreview.subject}</p>
          <div
            className="text-xs border rounded p-3 bg-muted/30 max-h-48 overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: emailPreview.html }}
          />
        </Card>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { Droplets, EyeOff, AlertTriangle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface FeatureFlag {
  key: string;
  value: boolean;
  description: string | null;
  updated_by: string | null;
  updated_at: string | null;
  expires_at: string | null;
  reason: string | null;
}

async function fetchFlag(key: string): Promise<FeatureFlag | null> {
  const { data, error } = await supabase.functions.invoke('admin-settings', {
    body: { action: 'get', key },
  });
  if (error) throw error;
  return data?.flag ?? null;
}

async function setFlag(key: string, payload: {
  value: boolean;
  expires_at?: string | null;
  reason?: string | null;
}): Promise<FeatureFlag> {
  const { data, error } = await supabase.functions.invoke('admin-settings', {
    body: { action: 'set', key, ...payload },
  });
  if (error) throw error;
  return data.flag;
}

function expiresInMs(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function isExpired(expires_at: string | null): boolean {
  if (!expires_at) return false;
  return new Date(expires_at).getTime() < Date.now();
}

interface FlagCardProps {
  flagKey: string;
  title: string;
  /** Short noun used inside toasts/warnings, e.g. "watermark" / "blur" */
  noun: string;
  Icon: LucideIcon;
  description: string;
}

/**
 * One admin runtime toggle card (watermark / blur — independent flags, same UX).
 * Fail-safe everywhere: missing row or expired override = protection ON.
 * Paid users and admins are never affected by these flags (enforced server-side
 * in enhance-image — the flags only ever DISABLE protection for freemium).
 */
const FeatureFlagCard = ({ flagKey, title, noun, Icon, description }: FlagCardProps) => {
  const qc = useQueryClient();
  const [reason, setReason] = useState('');
  const [showConfirm, setShowConfirm] = useState<'indefinite' | null>(null);

  const { data: flag, isLoading, error } = useQuery<FeatureFlag | null>({
    queryKey: ['admin-feature-flag', flagKey],
    queryFn: () => fetchFlag(flagKey),
    staleTime: 30_000,
    retry: 1,
  });

  const mutation = useMutation({
    mutationFn: (payload: { value: boolean; expires_at?: string | null; reason?: string | null }) =>
      setFlag(flagKey, payload),
    onSuccess: (updated) => {
      qc.setQueryData(['admin-feature-flag', flagKey], updated);
      toast.success(updated.value ? `${title} re-enabled` : `${title} disabled`);
      setShowConfirm(null);
      setReason('');
    },
    onError: () => {
      toast.error(`Failed to update ${noun} setting`);
    },
  });

  const handleDisable = (preset: '1h' | '24h' | 'indefinite') => {
    if (!reason.trim() && preset === 'indefinite') {
      toast.warning('Please enter a reason before disabling indefinitely.');
      return;
    }
    const expires_at =
      preset === '1h' ? expiresInMs(1) :
      preset === '24h' ? expiresInMs(24) :
      null;
    mutation.mutate({ value: false, expires_at, reason: reason.trim() || null });
  };

  const handleReEnable = () => {
    mutation.mutate({ value: true, expires_at: null, reason: reason.trim() || null });
  };

  // No DB row yet (flag never toggled) = protection ON by fail-safe default.
  const effectivelyEnabled = flag
    ? flag.value === true || isExpired(flag.expires_at)
    : true;

  if (isLoading) {
    return (
      <Card className="p-6 flex items-center justify-center text-muted-foreground">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" />
        Loading {noun} setting…
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6 border-destructive/30">
        <p className="text-destructive text-sm">
          Failed to load the {noun} flag. Check Edge Function logs.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
          effectivelyEnabled ? 'bg-green-500/10' : 'bg-amber-500/10'
        }`}>
          <Icon className={`w-5 h-5 ${effectivelyEnabled ? 'text-green-500' : 'text-amber-500'}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{title}</span>
            {effectivelyEnabled ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/10 text-green-700 text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3" /> ON
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 text-[11px] font-bold">
                <AlertTriangle className="w-3 h-3" /> OFF
              </span>
            )}
            {flag?.expires_at && !isExpired(flag.expires_at) && (
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                expires {formatDate(flag.expires_at)}
              </span>
            )}
            {flag && isExpired(flag.expires_at) && flag.value === false && (
              <span className="text-[11px] text-green-600 font-medium">(override expired — {noun} ON)</span>
            )}
          </div>
          <p className="text-[12px] text-muted-foreground mt-0.5 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* Audit info */}
      {flag && (
        <div className="text-[11px] text-muted-foreground space-y-0.5 pl-[52px]">
          {flag.updated_at && <div>Last updated: {formatDate(flag.updated_at)}</div>}
          {flag.reason && <div>Reason: <span className="italic">{flag.reason}</span></div>}
        </div>
      )}

      {/* Warning banner when protection is OFF */}
      {!effectivelyEnabled && (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-[12px] text-amber-800">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {title} protection is currently <strong>disabled</strong> for freemium users.
            Freemium generations are delivered without {noun}.
            Paid users and admins are unaffected.
          </span>
        </div>
      )}

      {/* Warning block for disabling */}
      {effectivelyEnabled && (
        <div className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2.5 text-[12px] text-muted-foreground">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
          <span>
            Turning this OFF disables the {noun} for all freemium generations until it
            expires or is re-enabled. Paid users and admins are <strong>unaffected</strong>.
          </span>
        </div>
      )}

      {/* Reason input */}
      <div className="space-y-1.5">
        <label className="text-[12px] font-medium text-foreground">
          Reason {!effectivelyEnabled ? '(optional for re-enable)' : '(required for indefinite disable)'}
        </label>
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder='e.g. "A/B test", "Promo July 4th", "QA review"'
          className="w-full text-sm border border-input rounded-md px-3 py-1.5 bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Actions */}
      {effectivelyEnabled ? (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={mutation.isPending} onClick={() => handleDisable('1h')}>
            Disable — 1 hour
          </Button>
          <Button size="sm" variant="outline" disabled={mutation.isPending} onClick={() => handleDisable('24h')}>
            Disable — 24 hours
          </Button>
          <Button
            size="sm"
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => {
              if (!reason.trim()) {
                toast.warning('Enter a reason before disabling indefinitely.');
                return;
              }
              setShowConfirm('indefinite');
            }}
          >
            Disable indefinitely
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          className="bg-green-600 hover:bg-green-700 text-white"
          disabled={mutation.isPending}
          onClick={handleReEnable}
        >
          <CheckCircle2 className="w-4 h-4 mr-1.5" />
          Re-enable {noun} now
        </Button>
      )}

      {/* Indefinite confirm step */}
      {showConfirm === 'indefinite' && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 space-y-2">
          <p className="text-[12px] font-semibold text-destructive">
            Confirm: disable {noun} indefinitely?
          </p>
          <p className="text-[12px] text-muted-foreground">
            Reason: <span className="italic">{reason}</span>
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="destructive" disabled={mutation.isPending} onClick={() => handleDisable('indefinite')}>
              Confirm disable
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowConfirm(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

const WatermarkSettings = () => (
  <div className="space-y-6 max-w-2xl">
    <div>
      <h2 className="text-xl font-bold mb-1">Admin Controls</h2>
      <p className="text-sm text-muted-foreground">
        Independent runtime toggles for freemium protection. Paid users and admins are never affected.
      </p>
    </div>

    <FeatureFlagCard
      flagKey="freemium_watermark_enabled"
      title="Freemium Watermark"
      noun="watermark"
      Icon={Droplets}
      description="Logo watermark applied to freemium generated images. Paid users and admins are never watermarked regardless of this flag."
    />

    <FeatureFlagCard
      flagKey="freemium_blur_enabled"
      title="Freemium Blur"
      noun="blur"
      Icon={EyeOff}
      description="Blur protection applied to freemium generated images. Paid users and admins are never blurred regardless of this flag."
    />
  </div>
);

export default WatermarkSettings;

/**
 * P2-3: Referral Share — "Share result & earn 20 credits"
 * Generates a unique referral link per user and copies/shares it.
 * Reward (20cr) is triggered server-side when the referred user
 * completes their first generation (reward_referrer() SQL function).
 */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Share2, Copy, CheckCircle2, Loader2, Zap } from "lucide-react";
import { toast } from "sonner";

interface ReferralShareProps {
  imageUrl?: string;   // optional: share specific result image
  compact?: boolean;
}

const BASE_URL = 'https://glowrate.app';

const ReferralShare = ({ imageUrl, compact = false }: ReferralShareProps) => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const isFr = language === 'fr';

  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const getLink = async () => {
    if (!user) return null;
    if (referralCode) return `${BASE_URL}/?ref=${referralCode}`;
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_or_create_referral_code', { p_user_id: user.id });
      if (error) throw error;
      setReferralCode(data as string);
      return `${BASE_URL}/?ref=${data}`;
    } catch (e) {
      console.error('[ReferralShare] code fetch failed:', e);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const link = await getLink();
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success(isFr ? 'Lien copié ! Partage-le pour gagner 20 crédits.' : 'Link copied! Share it to earn 20 credits.');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = async () => {
    const link = await getLink();
    if (!link) return;
    const text = isFr
      ? `J'utilise GlowRate pour transformer mes photos avec l'IA ! Essaie gratuitement :`
      : `I use GlowRate to transform my photos with AI! Try it for free:`;
    if (navigator.share) {
      await navigator.share({ title: 'GlowRate', text, url: link }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  if (!user) return null;

  if (compact) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 text-xs"
        onClick={handleShare}
        disabled={loading}
      >
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Share2 className="w-3 h-3" />}
        {isFr ? 'Partager (+20cr)' : 'Share (+20 cr)'}
      </Button>
    );
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Zap className="w-4 h-4 text-primary shrink-0" />
        <p className="text-sm font-semibold">
          {isFr ? 'Partage et gagne 20 crédits' : 'Share & earn 20 credits'}
        </p>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        {isFr
          ? 'Invite un ami avec ton lien. Quand il génère son premier glow-up, tu reçois 20 crédits automatiquement.'
          : 'Invite a friend with your link. When they complete their first glow-up, you automatically get 20 credits.'}
      </p>
      <div className="flex gap-2">
        <Button
          size="sm"
          className="flex-1 gradient-hero text-white btn-glow"
          onClick={handleShare}
          disabled={loading}
        >
          {loading
            ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            : <Share2 className="w-3.5 h-3.5 mr-1.5" />}
          {isFr ? 'Partager' : 'Share'}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleCopy}
          disabled={loading}
          className="shrink-0"
        >
          {copied
            ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
            : <Copy className="w-3.5 h-3.5" />}
        </Button>
      </div>
    </div>
  );
};

export default ReferralShare;

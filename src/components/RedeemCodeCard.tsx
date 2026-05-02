import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gift, Tag, Loader2, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";

// v18: Rate limiting — max 5 attempts per 5 minutes
const PROMO_RATE_LIMIT = { maxAttempts: 5, windowMs: 5 * 60 * 1000 };

function checkPromoRateLimit(): boolean {
  const key = 'promo_attempts';
  const now = Date.now();
  try {
    const raw = localStorage.getItem(key);
    const attempts: number[] = raw ? JSON.parse(raw) : [];
    const recent = attempts.filter((ts) => now - ts < PROMO_RATE_LIMIT.windowMs);
    if (recent.length >= PROMO_RATE_LIMIT.maxAttempts) return false;
    recent.push(now);
    localStorage.setItem(key, JSON.stringify(recent));
    return true;
  } catch {
    return true; // fail-open
  }
}

export const RedeemCodeCard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [giftCode, setGiftCode] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [loadingGift, setLoadingGift] = useState(false);
  const [loadingPromo, setLoadingPromo] = useState(false);

  // Gift card format: GIFT-XXXX-XXXX
  const GIFT_CARD_PATTERN = /^GIFT-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  const PROMO_CODE_PATTERN = /^[A-Z0-9]{4,20}$/;

  const handleRedeemGift = async () => {
    const trimmedCode = giftCode.trim().toUpperCase();
    
    if (!trimmedCode) {
      toast.error(t('redeemCode.errors.emptyGift'));
      return;
    }

    if (!GIFT_CARD_PATTERN.test(trimmedCode)) {
      toast.error(t('redeemCode.errors.invalidGiftFormat'));
      return;
    }

    setLoadingGift(true);
    try {
      // Live auth check — avoids stale user!.id if session expired between render and click
      const { data: { user: liveUser } } = await supabase.auth.getUser();
      if (!liveUser) {
        toast.error(t('redeemCode.errors.notAuthenticated') || 'Please sign in first');
        return;
      }
      // v16.4: Atomic gift card redemption — single RPC call with row-level locking
      const { data: result, error: rpcError } = await supabase.rpc('redeem_gift_card_v2', {
        p_user_id: liveUser.id,
        p_code: trimmedCode,
      });

      if (rpcError) throw rpcError;

      const row = Array.isArray(result) ? result[0] : result;
      if (!row?.success) {
        const errorMap: Record<string, string> = {
          'CARD_NOT_FOUND': t('redeemCode.errors.invalidGift'),
          'ALREADY_USED': t('redeemCode.errors.alreadyUsed'),
          'EXPIRED': t('redeemCode.errors.expired'),
          'USER_NOT_FOUND': t('redeemCode.errors.validationError'),
        };
        toast.error(errorMap[row?.error_code] || t('redeemCode.errors.validationError'));
        return;
      }

      toast.success(t('redeemCode.success.creditsAdded').replace('{credits}', String(row.credits_added)));
      setGiftCode("");
    } catch (error: unknown) {
      console.error('Error redeeming gift card:', error);
      toast.error(t('redeemCode.errors.validationError'));
    } finally {
      setLoadingGift(false);
    }
  };

  const handleRedeemPromo = async () => {
    const trimmedCode = promoCode.trim().toUpperCase();

    if (!trimmedCode) {
      toast.error(t('redeemCode.errors.emptyPromo'));
      return;
    }

    if (!PROMO_CODE_PATTERN.test(trimmedCode)) {
      toast.error(t('redeemCode.errors.invalidPromoFormat'));
      return;
    }

    // v18: Rate limiting — prevent brute-force promo code attempts
    if (!checkPromoRateLimit()) {
      toast.error(t('errors.rateLimitExceeded'));
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error(t('redeemCode.errors.notAuthenticated') || 'Please sign in first');
      return;
    }

    setLoadingPromo(true);
    try {
      // P0-4: Atomic redemption — increments current_uses + prevents double-use per user
      const { data: result, error } = await supabase.rpc('redeem_promo_code_atomic', {
        p_code: trimmedCode,
        p_user_id: user.id,
      });

      if (error || !result) {
        toast.error(t('redeemCode.errors.promoValidationError'));
        return;
      }

      const res = result as { success: boolean; error_code?: string; discount_percent?: number; credits_granted?: number };

      if (!res.success) {
        const msgMap: Record<string, string> = {
          CODE_NOT_FOUND: t('redeemCode.errors.invalidPromo'),
          CODE_EXPIRED:   t('redeemCode.errors.promoExpired'),
          CODE_MAX_USES:  t('redeemCode.errors.promoMaxUses'),
          ALREADY_USED:   t('redeemCode.errors.alreadyUsed') || 'You have already used this code',
        };
        toast.error(msgMap[res.error_code ?? ''] || t('redeemCode.errors.invalidPromo'));
        return;
      }

      // Store for payment flow (discount applied at checkout via RevenueCat)
      localStorage.setItem('pending_promo_code', JSON.stringify({
        code: trimmedCode,
        discount_percent: res.discount_percent ?? 0,
      }));

      toast.success(t('redeemCode.success.promoApplied').replace('{discount}', String(res.discount_percent ?? 0)));
      setPromoCode("");
    } catch (error: unknown) {
      console.error('Error redeeming promo code:', error);
      toast.error(t('redeemCode.errors.promoValidationError'));
    } finally {
      setLoadingPromo(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Gift Card Section */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Gift className="w-5 h-5 text-purple-500" />
          <h3 className="font-semibold text-lg">{t('redeemCode.giftCardTitle')}</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          {t('redeemCode.giftCardDescription')}
        </p>
        <div className="space-y-2">
          <Label htmlFor="giftCode">{t('redeemCode.giftCardLabel')}</Label>
          <div className="flex gap-2">
            <Input
              id="giftCode"
              value={giftCode}
              onChange={(e) => setGiftCode(e.target.value.toUpperCase())}
              placeholder="GIFT-XXXX-XXXX"
              className="uppercase"
              maxLength={20}
            />
            <Button
              onClick={handleRedeemGift}
              disabled={loadingGift || !giftCode.trim()}
              className="shrink-0"
            >
              {loadingGift ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* Promo Code Section */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Tag className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-lg">{t('redeemCode.promoTitle')}</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          {t('redeemCode.promoDescription')}
        </p>
        <div className="space-y-2">
          <Label htmlFor="promoCode">{t('redeemCode.promoLabel')}</Label>
          <div className="flex gap-2">
            <Input
              id="promoCode"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              placeholder="PROMO-XXXX"
              className="uppercase"
              maxLength={20}
            />
            <Button
              onClick={handleRedeemPromo}
              disabled={loadingPromo || !promoCode.trim()}
              className="shrink-0"
              variant="outline"
            >
              {loadingPromo ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

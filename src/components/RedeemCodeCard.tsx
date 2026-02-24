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
      // Find the gift card
      const { data: giftCard, error: findError } = await supabase
        .from('gift_cards')
        .select('*')
        .eq('code', trimmedCode)
        .single();

      if (findError || !giftCard) {
        toast.error(t('redeemCode.errors.invalidGift'));
        return;
      }

      // Check if already used
      if (giftCard.used_by) {
        toast.error(t('redeemCode.errors.alreadyUsed'));
        return;
      }

      // Check if expired
      if (giftCard.expires_at && new Date(giftCard.expires_at) < new Date()) {
        toast.error(t('redeemCode.errors.expired'));
        return;
      }

      // Mark as used and get current credits
      const { data: profile } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', user!.id)
        .single();

      // Update gift card
      const { error: updateGiftError } = await supabase
        .from('gift_cards')
        .update({
          used_by: user!.id,
          used_at: new Date().toISOString()
        })
        .eq('id', giftCard.id);

      if (updateGiftError) throw updateGiftError;

      // Add credits to user
      const { error: updateProfileError } = await supabase
        .from('profiles')
        .update({
          credits: (profile?.credits || 0) + giftCard.credits
        })
        .eq('id', user!.id);

      if (updateProfileError) throw updateProfileError;

      toast.success(t('redeemCode.success.creditsAdded').replace('{credits}', String(giftCard.credits)));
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

    setLoadingPromo(true);
    try {
      const { data: promo, error: findError } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', trimmedCode)
        .single();

      if (findError || !promo) {
        toast.error(t('redeemCode.errors.invalidPromo'));
        return;
      }

      // Check if expired
      if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
        toast.error(t('redeemCode.errors.promoExpired'));
        return;
      }

      // Check max uses
      if (promo.max_uses && promo.current_uses >= promo.max_uses) {
        toast.error(t('redeemCode.errors.promoMaxUses'));
        return;
      }

      // Store promo code for later use during payment
      localStorage.setItem('pending_promo_code', JSON.stringify({
        code: promo.code,
        discount_percent: promo.discount_percent
      }));

      toast.success(t('redeemCode.success.promoApplied').replace('{discount}', String(promo.discount_percent)));
      setPromoCode("");
    } catch (error: unknown) {
      console.error('Error validating promo code:', error);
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

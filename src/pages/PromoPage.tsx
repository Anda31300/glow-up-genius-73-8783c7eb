import { useEffect } from "react";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { RedeemCodeCard } from "@/components/RedeemCodeCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";

export default function PromoPage() {
  const { t } = useLanguage();
  const { trackPageView } = useAnalytics();

  useEffect(() => {
    trackPageView('/promos');
  }, [trackPageView]);

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.promos')}>
        <RedeemCodeCard />
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

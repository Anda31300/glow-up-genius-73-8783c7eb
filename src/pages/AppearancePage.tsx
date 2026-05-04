import { useEffect } from "react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";

export default function AppearancePage() {
  const { t } = useLanguage();
  const { trackPageView } = useAnalytics();

  useEffect(() => {
    trackPageView('/appearance');
  }, [trackPageView]);

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.appearance')}>
        <ThemeSelector />
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

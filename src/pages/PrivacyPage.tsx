import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, FileText, Cookie, ScrollText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";

export default function PrivacyPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { trackPageView } = useAnalytics();

  useEffect(() => {
    trackPageView('/privacy');
  }, [trackPageView]);

  const items = [
    { icon: Shield,     label: t('settings.privacy') || 'Privacy Policy',        path: '/legal/privacy'   },
    { icon: FileText,   label: t('settings.terms')   || 'Terms of Service',       path: '/legal/terms'     },
    { icon: Cookie,     label: t('settings.cookies')  || 'Cookies & trackers',    path: '/legal/cookies'   },
    { icon: ScrollText, label: t('settings.registre') || 'GDPR Register (Art. 30)', path: '/legal/registre' },
  ];

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.privacy')}>
        <Card className="glass-card divide-y divide-border">
          {items.map(({ icon: Icon, label, path }) => (
            <Button
              key={path}
              variant="ghost"
              className="w-full justify-between h-auto py-4 px-4 rounded-none first:rounded-t-xl last:rounded-b-xl"
              onClick={() => navigate(path)}
            >
              <span className="flex items-center gap-3 text-sm">
                <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                {label}
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </Button>
          ))}
        </Card>
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

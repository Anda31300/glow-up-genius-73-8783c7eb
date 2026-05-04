import { useEffect } from "react";
import { Flag, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";

export default function SupportPage() {
  const { t, language } = useLanguage();
  const { trackPageView } = useAnalytics();
  const isFr = language === 'fr';

  useEffect(() => {
    trackPageView('/support');
  }, [trackPageView]);

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.support')}>
        <Card className="p-6 glass-card space-y-4">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-heading font-semibold">
              {isFr ? 'Support & Signalement' : 'Support & Reporting'}
            </h2>
          </div>

          <p className="text-sm text-muted-foreground">
            {isFr
              ? 'Pour signaler du contenu inapproprié ou contacter le support, utilisez le bouton 🚩 sur les résultats ou écrivez-nous.'
              : 'To report inappropriate content or contact support, use the 🚩 button on results or write to us.'}
          </p>

          <a
            href="mailto:support@glowrate.app"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            support@glowrate.app
          </a>

          <p className="text-xs text-muted-foreground leading-relaxed pt-3 border-t border-border">
            {isFr
              ? 'Contenu interdit : mineurs, deepfakes non consentis, images de célébrités sans autorisation. Délai de réponse : 48h ouvrées.'
              : 'Prohibited content: minors, non-consensual deepfakes, celebrity images without authorization. Response time: 48 business hours.'}
          </p>
        </Card>
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import CharactersManager from "@/components/CharactersManager";
import MobileNav from "@/components/MobileNav";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";
import { supabase } from "@/integrations/supabase/client";

export default function CharactersPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { trackPageView } = useAnalytics();

  const [loading, setLoading] = useState(true);
  const [gdprConsent, setGdprConsent] = useState(false);
  const [lockEnabled, setLockEnabled] = useState(false);

  useEffect(() => {
    trackPageView('/characters');
  }, [trackPageView]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('user_identity_profile')
      .select('character_lock_enabled, gdpr_consent_given')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setGdprConsent(!!data.gdpr_consent_given);
          setLockEnabled(!!data.character_lock_enabled);
        }
        setLoading(false);
      });
  }, [user]);

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.characters')}>
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-muted/40" />
            ))}
          </div>
        ) : !gdprConsent ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold">GDPR Consent Required</p>
              <p className="text-sm text-muted-foreground max-w-xs">
                You need to accept biometric data consent before managing characters.
              </p>
            </div>
            <Button onClick={() => navigate('/settings')}>
              Enable in Settings
            </Button>
          </div>
        ) : !lockEnabled ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Lock className="w-7 h-7 text-primary" />
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-base">{t('settings.characterLock.label')}</p>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
                {t('settings.characterLock.description')}
              </p>
            </div>
            <Button onClick={() => navigate('/settings')} className="mt-1">
              {t('settings.characterLock.label')} →
            </Button>
          </div>
        ) : (
          <CharactersManager />
        )}
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

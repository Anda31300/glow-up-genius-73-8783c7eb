import { useEffect, useState } from "react";
import { Shield, ChevronDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import CharactersManager from "@/components/CharactersManager";
import GdprConsentDialog from "@/components/GdprConsentDialog";
import DeactivationConfirmDialog from "@/components/DeactivationConfirmDialog";
import MobileNav from "@/components/MobileNav";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useCredits } from "@/hooks/useCredits";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { SkeletonProfile } from "@/components/ui/skeleton-card";

export default function CharactersPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { trackPageView } = useAnalytics();
  const { subscriptionStatus, loading: creditsLoading } = useCredits();
  const navigate = useNavigate();

  // Direct admin check — bypasses React Query cache entirely
  const [adminChecked, setAdminChecked] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .then(({ data }) => {
        setIsAdminUser(data?.some(r => r.role === 'admin') ?? false);
        setAdminChecked(true);
      });
  }, [user]);

  // P0.10: Gate Characters to Pro plan minimum
  useEffect(() => {
    if (!adminChecked) return;
    if (isAdminUser) return;
    if (creditsLoading) return;
    if (subscriptionStatus === 'freemium' || subscriptionStatus === 'essential') {
      toast.info(t('characters.proRequired') || 'Character training requires a Pro plan or higher.');
      navigate('/plans');
    }
  }, [adminChecked, isAdminUser, subscriptionStatus, creditsLoading, navigate, t]);

  const [characterLockEnabled, setCharacterLockEnabled] = useState(false);
  const [clConfidence, setClConfidence] = useState(0);
  const [clPhotosAnalyzed, setClPhotosAnalyzed] = useState(0);
  const [showProtections, setShowProtections] = useState(false);
  const [showGdprDialog, setShowGdprDialog] = useState(false);
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    trackPageView('/characters');
  }, [trackPageView]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    supabase
      .from('user_identity_profile')
      .select('character_lock_enabled, gdpr_consent_given, confidence_score, total_photos_analyzed')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (cancelled) return;
        if (data) {
          setCharacterLockEnabled(!!data.character_lock_enabled && !!data.gdpr_consent_given);
          if (data.confidence_score) setClConfidence(Number(data.confidence_score));
          if (data.total_photos_analyzed) setClPhotosAnalyzed(Number(data.total_photos_analyzed));
        }
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [user]);

  const handleCharacterLockToggle = (enabled: boolean) => {
    if (enabled) {
      setShowGdprDialog(true);
    } else {
      setShowDeactivateDialog(true);
    }
  };

  const handleGdprAccept = async () => {
    try {
      const { error } = await supabase
        .from('user_identity_profile')
        .upsert({
          user_id: user!.id,
          character_lock_enabled: true,
          gdpr_consent_given: true,
          gdpr_consent_date: new Date().toISOString(),
        }, { onConflict: 'user_id' });
      if (error) throw error;
      setCharacterLockEnabled(true);
      setShowGdprDialog(false);
      toast.success('Character Lock enabled');
    } catch {
      toast.error('Failed to enable Character Lock');
      setShowGdprDialog(false);
    }
  };

  const handleGdprDecline = () => setShowGdprDialog(false);

  const handleDeactivateConfirm = async () => {
    if (!user) return;
    setDeactivating(true);
    try {
      const { data: characters, error: listErr } = await supabase
        .from('characters')
        .select('id')
        .eq('user_id', user.id);
      if (listErr) { toast.error(t('deactivationDialog.toastError')); return; }
      for (const ch of (characters ?? [])) {
        await supabase.functions.invoke('manage-character', {
          body: { action: 'deactivate_and_purge', characterId: ch.id },
        });
      }
      await supabase
        .from('user_identity_profile')
        .update({ character_lock_enabled: false })
        .eq('user_id', user.id);
      setCharacterLockEnabled(false);
      setShowDeactivateDialog(false);
      toast.success(t('deactivationDialog.toastSuccess'));
    } catch {
      toast.error(t('deactivationDialog.toastError'));
    } finally {
      setDeactivating(false);
    }
  };

  if (loading) {
    return (
      <>
        <SettingsPageLayout title={t('character.pageTitle')} subtitle={t('character.pageSubtitle')}>
          <SkeletonProfile />
        </SettingsPageLayout>
        <MobileNav />
      </>
    );
  }

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.characters')}>
        <div className="space-y-4">

          {/* Character Lock card */}
          <Card className="p-5 glass-card space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1 flex-1 mr-4">
                <Label className="flex items-center gap-2 text-sm font-semibold">
                  <Shield className="w-4 h-4" />
                  {t('settings.characterLock.label')}
                </Label>
                <p className="text-xs text-muted-foreground">
                  {t('settings.characterLock.description')}
                </p>
                {characterLockEnabled && clPhotosAnalyzed > 0 && (
                  <p className="text-xs text-primary font-medium">
                    {t('settings.characterLock.confidence')} {Math.round(clConfidence * 100)}% · {clPhotosAnalyzed} {t('settings.characterLock.photos')}
                  </p>
                )}
              </div>
              <Switch
                checked={characterLockEnabled}
                onCheckedChange={handleCharacterLockToggle}
                disabled={loading}
              />
            </div>

            {/* Collapsible protections */}
            <button
              type="button"
              onClick={() => setShowProtections(v => !v)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronDown className={`w-3 h-3 transition-transform ${showProtections ? 'rotate-180' : ''}`} />
              {t('settings.characterLock.protectionsToggle')}
            </button>

            {showProtections && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {(['osseous', 'iris', 'skin', 'marks', 'body', 'antidrift'] as const).map((key) => (
                  <span key={key} className="flex items-start gap-1 text-xs text-muted-foreground leading-tight">
                    <Shield className="w-2.5 h-2.5 shrink-0 mt-0.5 text-primary/60" aria-hidden="true" />
                    {t(`settings.characterLock.protections.${key}`)}
                  </span>
                ))}
              </div>
            )}
          </Card>

          {/* Characters list — visible only when Character Lock is enabled */}
          {!loading && characterLockEnabled && (
            <div className="space-y-2">
              <p className="text-sm font-semibold px-1">{t('settings.charactersManagerTitle') || 'My characters'}</p>
              <p className="text-xs text-muted-foreground px-1">{t('settings.charactersManagerSubtitle') || 'Rename, reset learning, set a reference photo or delete a character.'}</p>
              <CharactersManager />
            </div>
          )}

          {/* Info when lock is off */}
          {!loading && !characterLockEnabled && (
            <p className="text-xs text-muted-foreground text-center py-4">
              {t('settings.characterLock.disabled')}
            </p>
          )}

        </div>
      </SettingsPageLayout>

      <MobileNav />

      <GdprConsentDialog
        open={showGdprDialog}
        onAccept={handleGdprAccept}
        onDecline={handleGdprDecline}
      />
      <DeactivationConfirmDialog
        open={showDeactivateDialog}
        characterName={null}
        onConfirm={handleDeactivateConfirm}
        onCancel={() => !deactivating && setShowDeactivateDialog(false)}
      />
    </>
  );
}

import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function usePrivacyActions() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const clearAllHistory = async (): Promise<boolean> => {
    if (!user) return false;
    const { error } = await supabase
      .from('history')
      .delete()
      .eq('user_id', user.id);
    if (error) {
      toast.error(t('dataControl.clearHistoryError'));
      return false;
    }
    toast.success(t('dataControl.clearHistorySuccess'));
    return true;
  };

  const exportMyData = async (): Promise<boolean> => {
    if (!user) return false;
    try {
      const [{ data: history }, { data: profile }, { data: identity }, { data: auditRows }] =
        await Promise.all([
          supabase.from('history').select('*').eq('user_id', user.id),
          supabase.from('profiles').select('*').eq('id', user.id).single(),
          supabase.from('user_identity_profile').select('*').eq('user_id', user.id).maybeSingle(),
          supabase.from('audit_generations').select('*').eq('user_id', user.id),
        ]);

      const payload = {
        exported_at: new Date().toISOString(),
        profile,
        identity_profile: identity,
        history: history ?? [],
        audit_generations: auditRows ?? [],
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `glow-up-genius-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(t('dataControl.exportDataSuccess'));
      return true;
    } catch {
      toast.error(t('dataControl.exportDataError'));
      return false;
    }
  };

  const resetCharacterLock = async (): Promise<boolean> => {
    if (!user) return false;
    const { error } = await supabase
      .from('user_identity_profile')
      .update({
        character_lock_enabled: false,
        detected_skin_tone: null,
        detected_gender: null,
        detected_age_group: null,
        avg_identity_score: 0,
        confidence_score: 0,
        total_photos_analyzed: 0,
        gdpr_consent_given: false,
        gdpr_consent_date: null,
      })
      .eq('user_id', user.id);
    if (error) {
      toast.error(t('dataControl.resetCharacterLockError'));
      return false;
    }
    toast.success(t('dataControl.resetCharacterLockSuccess'));
    return true;
  };

  const saveAutoDeletePref = async (days: number | null): Promise<boolean> => {
    if (!user) return false;
    const { error } = await supabase
      .from('profiles')
      .update({ auto_delete_days: days })
      .eq('id', user.id);
    if (error) {
      toast.error(t('dataControl.autoDeleteError'));
      return false;
    }
    toast.success(t('dataControl.autoDeleteSaved'));
    return true;
  };

  return { clearAllHistory, exportMyData, resetCharacterLock, saveAutoDeletePref };
}

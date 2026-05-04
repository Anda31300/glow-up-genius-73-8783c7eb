import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Language } from "@/lib/translations";

export function useProfileSettings() {
  const { user } = useAuth();
  const { t, setLanguage } = useLanguage();

  const updateBasicProfile = async (data: { username: string; country: string }) => {
    if (!user) return false;
    const { error } = await supabase
      .from('profiles')
      .update({ username: data.username, country: data.country })
      .eq('id', user.id);
    if (error) {
      toast.error(t('settings.error'));
      return false;
    }
    toast.success(t('settings.success'));
    return true;
  };

  const updateLanguage = async (lang: Language) => {
    if (!user) return false;
    const { error } = await supabase
      .from('profiles')
      .update({ language: lang })
      .eq('id', user.id);
    if (error) {
      toast.error(t('settings.error'));
      return false;
    }
    setLanguage(lang);
    return true;
  };

  return { updateBasicProfile, updateLanguage };
}

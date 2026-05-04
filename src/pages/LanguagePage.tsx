import { useEffect, useRef, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useProfileSettings } from "@/hooks/useProfileSettings";
import { useAnalytics } from "@/hooks/useAnalytics";
import { LANGUAGE_LABELS } from "@/lib/languageLabels";
import { toast } from "sonner";
import type { Language } from "@/lib/translations";

export default function LanguagePage() {
  const { t, language } = useLanguage();
  const { updateLanguage } = useProfileSettings();
  const { trackPageView } = useAnalytics();

  // Hydrate from context once — never auto-save on mount (P18)
  const initialRef = useRef<Language>(language as Language);
  const [selected, setSelected] = useState<Language>(language as Language);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    trackPageView('/language');
  }, [trackPageView]);

  const handleChange = async (newLang: Language) => {
    // Guard: no save if same value (P18 — idempotent)
    if (newLang === selected || isSaving) return;
    const prev = selected;
    setSelected(newLang);
    setIsSaving(true);
    const ok = await updateLanguage(newLang);
    setIsSaving(false);
    if (!ok) {
      setSelected(prev);
      return;
    }
    toast.success(t('settings.success'), {
      action: {
        label: 'Undo',
        onClick: () => handleChange(prev),
      },
    });
  };

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.language')}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {LANGUAGE_LABELS[selected]} — {t('settings.language')}
          </p>
          <Select
            value={selected}
            onValueChange={(v) => handleChange(v as Language)}
            disabled={isSaving}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(LANGUAGE_LABELS) as [Language, string][]).map(([code, label]) => (
                <SelectItem key={code} value={code}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RedeemCodeCard } from "@/components/RedeemCodeCard";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import GdprConsentDialog from "@/components/GdprConsentDialog";
import { ArrowLeft, Save, Loader2, Sun, Moon, Sparkles, Palette, Heart, Shield } from "lucide-react";
import type { Language } from "@/lib/translations";

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [characterLockEnabled, setCharacterLockEnabled] = useState(false);
  const [showGdprDialog, setShowGdprDialog] = useState(false);
  // v14.5 D.7: Style Reference
  const [styleReferenceUrl, setStyleReferenceUrl] = useState("");
  const [styleReferencePrompt, setStyleReferencePrompt] = useState("");
  const [profile, setProfile] = useState({
    username: "",
    language: "en" as Language,
    country: ""
  });

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user!.id)
        .single();

      if (error) throw error;

      setProfile({
        username: data.username || "",
        language: (data.language as Language) || "en",
        country: data.country || ""
      });

      // Load Character Lock state + Style Reference (D.7)
      const { data: idProfile } = await supabase
        .from('user_identity_profile')
        .select('character_lock_enabled, gdpr_consent_given, style_reference_url, style_reference_prompt')
        .eq('user_id', user!.id)
        .single();

      if (idProfile) {
        setCharacterLockEnabled(idProfile.character_lock_enabled && idProfile.gdpr_consent_given);
        // v14.5 D.7: Load style reference
        if (idProfile.style_reference_url) setStyleReferenceUrl(idProfile.style_reference_url);
        if (idProfile.style_reference_prompt) setStyleReferencePrompt(idProfile.style_reference_prompt);
      }
    } catch (error: unknown) {
      console.error('Error loading profile:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update(profile)
        .eq('id', user!.id);

      if (error) throw error;

      // v14.5 D.7: Save style reference if Character Lock is enabled
      if (characterLockEnabled && (styleReferenceUrl || styleReferencePrompt)) {
        await supabase
          .from('user_identity_profile')
          .update({
            style_reference_url: styleReferenceUrl || null,
            style_reference_prompt: styleReferencePrompt || null,
            style_reference_updated_at: new Date().toISOString()
          })
          .eq('user_id', user!.id);
      }

      setLanguage(profile.language);
      toast.success(t('settings.success'));
    } catch (error: unknown) {
      console.error('Error saving settings:', error);
      toast.error(t('settings.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleCharacterLockToggle = async (enabled: boolean) => {
    if (enabled) {
      // Need GDPR consent first
      setShowGdprDialog(true);
    } else {
      // Disable Character Lock
      try {
        await supabase
          .from('user_identity_profile')
          .update({ character_lock_enabled: false })
          .eq('user_id', user!.id);
        setCharacterLockEnabled(false);
        toast.success('Character Lock disabled');
      } catch {
        toast.error('Failed to update Character Lock');
      }
    }
  };

  const handleGdprAccept = async () => {
    try {
      // Upsert: create profile if doesn't exist, update if it does
      const { error } = await supabase
        .from('user_identity_profile')
        .upsert({
          user_id: user!.id,
          character_lock_enabled: true,
          gdpr_consent_given: true,
          gdpr_consent_date: new Date().toISOString()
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

  const handleGdprDecline = () => {
    setShowGdprDialog(false);
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>
      
      <main className="container py-8 max-w-2xl">
        <h1 className="text-3xl font-bold mb-6">{t('settings.title')}</h1>
        
        <Card className="p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">{t('settings.username')}</Label>
            <Input
              id="username"
              value={profile.username}
              onChange={(e) => setProfile({ ...profile, username: e.target.value })}
              placeholder={t('settings.usernamePlaceholder')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="language">{t('settings.language')}</Label>
            <Select
              value={profile.language}
              onValueChange={(value) => setProfile({ ...profile, language: value as Language })}
            >
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">🇬🇧 English</SelectItem>
                <SelectItem value="fr">🇫🇷 Français</SelectItem>
                <SelectItem value="es">🇪🇸 Español</SelectItem>
                <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                <SelectItem value="pt">🇵🇹 Português</SelectItem>
                <SelectItem value="it">🇮🇹 Italiano</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">{t('settings.country')}</Label>
            <Input
              id="country"
              value={profile.country}
              onChange={(e) => setProfile({ ...profile, country: e.target.value })}
              placeholder={t('settings.countryPlaceholder')}
            />
          </div>

          <div className="space-y-3 pt-4 border-t">
            <Label>Appearance</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={theme === 'coral-light' ? 'default' : 'outline'}
                onClick={() => setTheme('coral-light')}
                className={theme === 'coral-light' ? 'gradient-hero text-white' : ''}
              >
                <Heart className="w-4 h-4 mr-2" />
                GlowRate Coral Light
              </Button>
              <Button
                variant={theme === 'coral-dark' ? 'default' : 'outline'}
                onClick={() => setTheme('coral-dark')}
                className={theme === 'coral-dark' ? 'gradient-hero text-white' : ''}
              >
                <Heart className="w-4 h-4 mr-2" />
                GlowRate Coral Dark
              </Button>
              <Button
                variant={theme === 'pastel-light' ? 'default' : 'outline'}
                onClick={() => setTheme('pastel-light')}
                className={theme === 'pastel-light' ? 'gradient-hero text-white' : ''}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Pastel Light
              </Button>
              <Button
                variant={theme === 'pastel-dark' ? 'default' : 'outline'}
                onClick={() => setTheme('pastel-dark')}
                className={theme === 'pastel-dark' ? 'gradient-hero text-white' : ''}
              >
                <Palette className="w-4 h-4 mr-2" />
                Pastel Dark
              </Button>
              <Button
                variant={theme === 'blue-light' ? 'default' : 'outline'}
                onClick={() => setTheme('blue-light')}
                className={theme === 'blue-light' ? 'gradient-hero text-white' : ''}
              >
                <Sun className="w-4 h-4 mr-2" />
                Blue Light
              </Button>
              <Button
                variant={theme === 'blue-dark' ? 'default' : 'outline'}
                onClick={() => setTheme('blue-dark')}
                className={theme === 'blue-dark' ? 'gradient-hero text-white' : ''}
              >
                <Moon className="w-4 h-4 mr-2" />
                Blue Dark
              </Button>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Character Lock
                </Label>
                <p className="text-sm text-muted-foreground">
                  Preserve your identity across enhancement sessions. Prevents AI from changing your skin tone, gender, or age group.
                </p>
              </div>
              <Switch
                checked={characterLockEnabled}
                onCheckedChange={handleCharacterLockToggle}
              />
            </div>
          </div>

          {/* v14.5 D.7: Style Reference */}
          {characterLockEnabled && (
            <div className="space-y-3 pt-4 border-t">
              <Label className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Style Reference
              </Label>
              <p className="text-sm text-muted-foreground">
                Define your preferred aesthetic style. The AI will match this reference during enhancements.
              </p>
              <div className="space-y-2">
                <Input
                  value={styleReferenceUrl}
                  onChange={(e) => setStyleReferenceUrl(e.target.value)}
                  placeholder="Reference image URL (optional)"
                />
                <Input
                  value={styleReferencePrompt}
                  onChange={(e) => setStyleReferencePrompt(e.target.value)}
                  placeholder="Describe your preferred style (e.g., warm tones, soft lighting)"
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleSave}
            disabled={loading}
            className="w-full gradient-hero text-white"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            {t('settings.saveButton')}
          </Button>
        </Card>

        {user && (
          <div className="mt-6">
            <h2 className="text-2xl font-bold mb-4">Codes & Promos</h2>
            <RedeemCodeCard />
          </div>
        )}
      </main>
      
      <MobileNav />
      <GdprConsentDialog
        open={showGdprDialog}
        onAccept={handleGdprAccept}
        onDecline={handleGdprDecline}
      />
    </div>
  );
};

export default Settings;

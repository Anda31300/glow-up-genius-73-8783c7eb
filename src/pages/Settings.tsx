import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RedeemCodeCard } from "@/components/RedeemCodeCard";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
// useTheme is now handled by ThemeSelector component
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import GdprConsentDialog from "@/components/GdprConsentDialog";
import CharactersManager from "@/components/CharactersManager";
import DeactivationConfirmDialog from "@/components/DeactivationConfirmDialog";
import { ArrowLeft, Save, Loader2, Shield, ChevronRight, ChevronDown, Flag, Mail, Globe } from "lucide-react";
import type { Language } from "@/lib/translations";
import { LANGUAGE_LABELS } from "@/lib/languageLabels";

const Settings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t, setLanguage, language } = useLanguage();
  // Theme is managed by ThemeSelector component
  const [loading, setLoading] = useState(false);
  const [characterLockEnabled, setCharacterLockEnabled] = useState(false);
  const [showGdprDialog, setShowGdprDialog] = useState(false);
  // A2: Character Lock confidence indicator
  const [clConfidence, setClConfidence] = useState(0);
  const [clPhotosAnalyzed, setClPhotosAnalyzed] = useState(0);
  // V32.8 wire-up — Deactivation cascade dialog state
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  // P1.2 — collapsible protections list in Character Lock section
  const [showProtections, setShowProtections] = useState(false);
  // v14.5 D.7: Style Reference
  const [styleReferenceUrl, setStyleReferenceUrl] = useState("");
  const [styleReferencePrompt, setStyleReferencePrompt] = useState("");
  const [profile, setProfile] = useState({
    username: "",
    language: "en" as Language,
    country: ""
  });

  // V32.8 wire-up — auto-scroll to anchored section (e.g. /settings#characters-manager
  // from CharacterSelector empty/create-new CTAs).
  // The target section is conditionally rendered after async data load
  // (characterLockEnabled depends on loadProfile). We retry up to 2s in case
  // the element isn't mounted yet at first paint.
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace(/^#/, "");
    let attempts = 0;
    let cancelled = false;
    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      attempts++;
      if (attempts < 20) {
        setTimeout(tryScroll, 100); // up to ~2s of retries
      }
    };
    requestAnimationFrame(tryScroll);
    return () => { cancelled = true; };
  }, [location.hash, characterLockEnabled]);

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
        .select('character_lock_enabled, gdpr_consent_given, confidence_score, total_photos_analyzed, style_reference_url, style_reference_prompt')
        .eq('user_id', user!.id)
        .single();

      if (idProfile) {
        setCharacterLockEnabled(idProfile.character_lock_enabled && idProfile.gdpr_consent_given);
        // A2: Load confidence data
        if (idProfile.confidence_score) setClConfidence(Number(idProfile.confidence_score));
        if (idProfile.total_photos_analyzed) setClPhotosAnalyzed(Number(idProfile.total_photos_analyzed));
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
      // Partial update: language is managed exclusively by /language page (SSOT)
      const { error } = await supabase
        .from('profiles')
        .update({
          username: profile.username?.trim() || null,
          country: profile.country?.trim() || null,
        })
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
      // V32.8 wire-up — Disabling triggers cascade RGPD Art. 17 popup
      // Don't disable directly — show DeactivationConfirmDialog first.
      setShowDeactivateDialog(true);
    }
  };

  // V32.8 wire-up — global Character Lock OFF cascade (RGPD Art. 17)
  // Iterates all characters of the user and calls manage-character action
  // `deactivate_and_purge` on each (Storage cascade + nullification fields).
  // Then disables the legacy user_identity_profile flag.
  const handleDeactivateConfirm = async () => {
    if (!user) return;
    setDeactivating(true);
    try {
      const { data: characters, error: listErr } = await supabase
        .from('characters')
        .select('id')
        .eq('user_id', user.id);
      if (listErr) {
        toast.error(t('deactivationDialog.toastError'));
        return;
      }
      // Cascade purge on every character.
      for (const ch of (characters ?? [])) {
        await supabase.functions.invoke('manage-character', {
          body: { action: 'deactivate_and_purge', characterId: ch.id },
        });
      }
      // Disable legacy flag (backward compat fallback path).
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
    <div className="min-h-dvh pb-20">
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
        <h1 className="text-3xl font-heading font-bold tracking-tight mb-6">{t('settings.title')}</h1>
        
        <Card className="p-6 space-y-6 glass-card">
          <div className="space-y-2">
            <Label htmlFor="username">{t('settings.username')}</Label>
            <Input
              id="username"
              value={profile.username}
              onChange={(e) => setProfile({ ...profile, username: e.target.value })}
              placeholder={t('settings.usernamePlaceholder')}
            />
          </div>

          {/* Language managed by /language page — SSOT */}
          <button
            type="button"
            onClick={() => navigate('/language')}
            className="w-full flex items-center justify-between py-2.5 border-b border-border/50 hover:opacity-70 transition-opacity"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <Label className="pointer-events-none text-sm">{t('settings.language')}</Label>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>{LANGUAGE_LABELS[language as Language] ?? language}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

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
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Character Lock
                </Label>
                <p className="text-sm text-muted-foreground">
                  {t('settings.characterLock.description')}
                </p>
              </div>
              <Switch
                checked={characterLockEnabled}
                onCheckedChange={handleCharacterLockToggle}
              />
            </div>
            {/* P1.2 — Collapsible "Ce qui est protégé ▾" */}
            <button
              type="button"
              onClick={() => setShowProtections(v => !v)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronDown className={`w-3 h-3 transition-transform ${showProtections ? 'rotate-180' : ''}`} />
              {t('settings.characterLock.protectionsToggle')}
            </button>
            {showProtections && (
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5">
                {(['osseous', 'iris', 'skin', 'marks', 'body', 'antidrift'] as const).map((key) => (
                  <span key={key} className="flex items-start gap-1 text-[11px] text-muted-foreground leading-tight">
                    <Shield className="w-2.5 h-2.5 shrink-0 mt-0.5 text-primary/60" aria-hidden="true" />
                    {t(`settings.characterLock.protections.${key}`)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* C6 LOT 5: Multi-character manager (rename, reset, delete, set reference photo) */}
          {characterLockEnabled && (
            <div id="characters-manager" className="space-y-3 pt-4 border-t scroll-mt-24">
              <Label className="text-base font-semibold">
                {t('settings.charactersManagerTitle') || 'My characters'}
              </Label>
              <p className="text-xs text-muted-foreground">
                {t('settings.charactersManagerSubtitle') || 'Rename, reset learning, set a reference photo or delete a character.'}
              </p>
              <CharactersManager />
            </div>
          )}

          {/* V32.8 Persona Sovereignty: Style Reference relocated per-character.
              The global Settings block is removed — each character now has its own
              empreinte (aesthetic + art + clothes + architecture + decor + makeup +
              positive/negative anchors) editable in CharactersManager below. */}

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

        {/* Plan & Credits → /billing | Appearance → /appearance | Privacy & Legal → /privacy (Micro-Phase 5B) */}

        {/* P1-16: Support & Content Moderation card — visible to Apple reviewers */}
        <Card className="mt-6 p-6 glass-card space-y-3">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-heading font-semibold tracking-tight">
              {profile?.language === 'fr' ? 'Support & Signalement' : 'Support & Reporting'}
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            {profile?.language === 'fr'
              ? 'Pour signaler du contenu inapproprié ou contacter le support, utilisez le bouton 🚩 sur les résultats ou écrivez-nous.'
              : 'To report inappropriate content or contact support, use the 🚩 button on results or write to us.'}
          </p>
          <a
            href="mailto:support@glowrate.app"
            className="flex items-center gap-2 text-sm text-primary hover:underline pt-1"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            support@glowrate.app
          </a>
          <p className="text-[11px] text-muted-foreground/70 pt-2 border-t">
            {profile?.language === 'fr'
              ? 'Contenu interdit : mineurs, deepfakes non consentis, images de célébrités sans autorisation. Délai de réponse : 48h ouvrées.'
              : 'Prohibited content: minors, non-consensual deepfakes, celebrity images without authorization. Response time: 48 business hours.'}
          </p>
        </Card>
      </main>
      
      <MobileNav />
      <GdprConsentDialog
        open={showGdprDialog}
        onAccept={handleGdprAccept}
        onDecline={handleGdprDecline}
      />
      {/* V32.8 wire-up — Cascade RGPD Art. 17 deactivation popup */}
      <DeactivationConfirmDialog
        open={showDeactivateDialog}
        characterName={null}
        onConfirm={handleDeactivateConfirm}
        onCancel={() => !deactivating && setShowDeactivateDialog(false)}
      />
    </div>
  );
};

export default Settings;

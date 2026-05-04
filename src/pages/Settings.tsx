import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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
// useTheme is now handled by ThemeSelector component
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import GdprConsentDialog from "@/components/GdprConsentDialog";
import CharactersManager from "@/components/CharactersManager";
import DeactivationConfirmDialog from "@/components/DeactivationConfirmDialog";
import { ArrowLeft, Save, Loader2, Shield, Palette, FileText, Cookie, ScrollText, ChevronRight, ChevronDown, RefreshCw, Flag, Mail, Zap, ExternalLink } from "lucide-react";
import { useCredits } from "@/hooks/useCredits";
import { ThemeSelector } from "@/components/ThemeSelector";
import type { Language } from "@/lib/translations";

const Settings = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t, setLanguage } = useLanguage();
  const { credits, subscriptionStatus, isTrial, creditsPeriodStartAt, creditsIncludedPerMonth } = useCredits();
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

  // V40.0 — Platform detection for store buttons (iPadOS 13+ reports as MacIntel)
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(navigator.userAgent);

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

  // P1-17+P1-18: Restore Purchases — calls recover-purchase edge function (web fallback)
  // TODO P1-1: On native app, replace with Purchases.restorePurchases() first, then call this as fallback
  const [restoringPurchases, setRestoringPurchases] = useState(false);
  const handleRestorePurchases = async () => {
    setRestoringPurchases(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await supabase.functions.invoke('recover-purchase', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.error) throw res.error;

      const result = res.data as { recovered: boolean; tier?: string; credits?: number; message?: string; error?: string };
      if (result.recovered) {
        toast.success(
          profile.language === 'fr'
            ? `Abonnement restauré : plan ${result.tier} — ${result.credits} crédits disponibles.`
            : `Subscription restored: ${result.tier} plan — ${result.credits} credits available.`,
          { duration: 6000 }
        );
      } else {
        toast.info(
          profile.language === 'fr'
            ? 'Aucun abonnement actif trouvé. Si vous avez récemment souscrit, attendez quelques minutes et réessayez.'
            : 'No active subscription found. If you subscribed recently, wait a few minutes and try again.',
          { duration: 7000 }
        );
      }
    } catch {
      toast.error(profile.language === 'fr' ? 'Erreur lors de la restauration. Contactez support@glowrate.app.' : 'Restore failed. Contact support@glowrate.app.');
    } finally {
      setRestoringPurchases(false);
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
            <Label>{t('settings.appearance') || 'Appearance'}</Label>
            <ThemeSelector />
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

        {/* Plan & Credits card */}
        {user && subscriptionStatus !== 'freemium' && (
          <Card className="mt-6 p-6 glass-card">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <Zap className="h-4.5 w-4.5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm capitalize">
                  {isTrial
                    ? (profile.language === 'fr' ? 'Essai gratuit actif' : 'Free trial active')
                    : `${subscriptionStatus.charAt(0).toUpperCase() + subscriptionStatus.slice(1)} plan`}
                </p>
                <p className="text-xs text-muted-foreground">GlowRate</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xl font-bold tabular-nums">{(credits ?? 0).toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">
                  {isTrial
                    ? (profile.language === 'fr' ? 'crédits d\'essai' : 'trial credits')
                    : (profile.language === 'fr' ? 'crédits restants' : 'credits left')}
                </p>
              </div>
            </div>

            <div className="space-y-0 text-xs text-muted-foreground">
              {/* ── Grace period warning (billing issue) ── */}
              {profile.billing_grace_period_until && new Date(profile.billing_grace_period_until) > new Date() && (
                <div className="flex items-start gap-2 py-2 px-3 mb-2 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <span className="text-destructive font-medium">
                    {profile.language === 'fr'
                      ? `⚠️ Problème de paiement — accès maintenu jusqu'au ${new Date(profile.billing_grace_period_until).toLocaleDateString(profile.language === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long' })}`
                      : `⚠️ Payment issue — access maintained until ${new Date(profile.billing_grace_period_until).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}`}
                  </span>
                </div>
              )}

              {/* ── Trial state ── */}
              {isTrial && creditsPeriodStartAt && (() => {
                const trialEnd = new Date(new Date(creditsPeriodStartAt).getTime() + 7 * 24 * 60 * 60 * 1000);
                const now = new Date();
                const locale = profile.language === 'fr' ? 'fr-FR' : 'en-US';
                const dateStr = trialEnd.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
                const nextRefill = new Date(trialEnd.getTime() + 1000); // day after trial = first paid renewal
                const nextRefillStr = nextRefill.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
                return (
                  <>
                    <div className="flex items-center justify-between py-1.5 border-t border-border">
                      <span>{profile.language === 'fr' ? 'Aucun paiement avant le' : 'No payment before'}</span>
                      <span className="font-medium text-foreground">
                        {trialEnd > now ? dateStr : (profile.language === 'fr' ? 'Essai en cours de finalisation' : 'Trial being finalized')}
                      </span>
                    </div>
                    {trialEnd > now && (
                      <div className="flex items-center justify-between py-1.5 border-t border-border">
                        <span>{profile.language === 'fr' ? 'Fin de l\'essai gratuit (7j)' : 'Free trial ends (7 days)'}</span>
                        <span className="font-medium text-foreground">{dateStr}</span>
                      </div>
                    )}
                    {creditsIncludedPerMonth > 0 && (
                      <div className="flex items-center justify-between py-1.5 border-t border-border">
                        <span>{profile.language === 'fr' ? 'Après l\'essai' : 'After your trial'}</span>
                        <span className="font-medium text-foreground">
                          {creditsIncludedPerMonth.toLocaleString()} {profile.language === 'fr' ? `crédits le ${nextRefillStr}` : `credits on ${nextRefillStr}`}
                        </span>
                      </div>
                    )}
                  </>
                );
              })()}

              {/* ── Active subscription ── */}
              {!isTrial && (
                <>
                  {creditsIncludedPerMonth > 0 && (
                    <div className="flex items-center justify-between py-1.5 border-t border-border">
                      <span>{profile.language === 'fr' ? 'Crédits par renouvellement' : 'Credits per renewal'}</span>
                      <span className="font-medium text-foreground">{creditsIncludedPerMonth.toLocaleString()} cr</span>
                    </div>
                  )}
                  {creditsPeriodStartAt && (
                    <div className="flex items-center justify-between py-1.5 border-t border-border">
                      <span>{profile.language === 'fr' ? 'Prochaine recharge (estimée)' : 'Next refill (estimated)'}</span>
                      <span className="font-medium text-foreground">
                        {(() => { const d = new Date(creditsPeriodStartAt); d.setMonth(d.getMonth() + 1); return d.toLocaleDateString(profile.language === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }); })()}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between py-1.5 border-t border-border">
                    <span>{profile.language === 'fr' ? 'Renouvellement' : 'Renewal'}</span>
                    <span className="font-medium text-foreground">
                      {isIOS ? 'App Store' : isAndroid ? 'Google Play' : 'App Store / Google Play'}
                    </span>
                  </div>
                </>
              )}

              {/* Annual Welcome Bonus pending */}
              {creditsPeriodStartAt && ((profile.yearly_bonus_j8_pending ?? 0) > 0 || (profile.yearly_bonus_j15_pending ?? 0) > 0) && (() => {
                const locale = profile.language === 'fr' ? 'fr-FR' : 'en-US';
                const start = new Date(creditsPeriodStartAt);
                const j8Date = new Date(start.getTime() + 8  * 24 * 60 * 60 * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
                const j15Date = new Date(start.getTime() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
                return (
                  <div className="mt-2 pt-2 border-t border-border space-y-1">
                    <p className="text-[11px] font-medium text-primary">
                      {profile.language === 'fr' ? '🎁 Annual Welcome Bonus à venir' : '🎁 Annual Welcome Bonus incoming'}
                    </p>
                    {(profile.yearly_bonus_j8_pending ?? 0) > 0 && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span>{profile.language === 'fr' ? `+${profile.yearly_bonus_j8_pending} crédits bonus le` : `+${profile.yearly_bonus_j8_pending} bonus credits on`}</span>
                        <span className="font-medium text-foreground">{j8Date}</span>
                      </div>
                    )}
                    {(profile.yearly_bonus_j15_pending ?? 0) > 0 && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span>{profile.language === 'fr' ? `+${profile.yearly_bonus_j15_pending} crédits bonus le` : `+${profile.yearly_bonus_j15_pending} bonus credits on`}</span>
                        <span className="font-medium text-foreground">{j15Date}</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              <p className="pt-2 text-[11px] leading-relaxed border-t border-border mt-1">
                {profile.language === 'fr'
                  ? 'Les crédits se rechargent à chaque renouvellement de votre abonnement.'
                  : 'Credits renew at each billing cycle of your subscription.'}
              </p>
            </div>

            {/* V40.0 — Platform-conditional store buttons */}
            <div className="flex gap-2 mt-4 pt-4 border-t border-border">
              {(isIOS || (!isIOS && !isAndroid)) && (
                <a
                  href="https://apps.apple.com/account/subscriptions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" size="sm" className="w-full text-xs truncate">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                    {profile.language === 'fr' ? 'Gérer (App Store)' : 'Manage (App Store)'}
                  </Button>
                </a>
              )}
              {(isAndroid || (!isIOS && !isAndroid)) && (
                <a
                  href="https://play.google.com/store/account/subscriptions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" size="sm" className="w-full text-xs truncate">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                    {profile.language === 'fr' ? 'Gérer (Google Play)' : 'Manage (Google Play)'}
                  </Button>
                </a>
              )}
            </div>
          </Card>
        )}

        {/* Freemium + boost_credits card */}
        {user && subscriptionStatus === 'freemium' && (profile.boost_credits ?? 0) > 0 && (
          <Card className="mt-6 p-6 glass-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <Zap className="h-4.5 w-4.5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">
                  {profile.language === 'fr' ? 'Compte gratuit' : 'Free account'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {profile.language === 'fr'
                    ? `${(profile.boost_credits ?? 0).toLocaleString()} crédits boost restants (achats antérieurs)`
                    : `${(profile.boost_credits ?? 0).toLocaleString()} boost credits remaining (past purchases)`}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* P1-17: Restore Purchases — Apple §3.1.1 mandatory */}
        {user && (
          <Card className="mt-6 p-6 glass-card">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-semibold text-sm">
                  {profile.language === 'fr' ? 'Restaurer les achats' : 'Restore Purchases'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {profile.language === 'fr'
                    ? 'Si vous avez souscrit un abonnement et qu\'il n\'est pas actif, restaurez-le ici.'
                    : 'If you subscribed and your plan is not active, restore it here.'}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRestorePurchases}
                disabled={restoringPurchases}
                className="shrink-0 ml-4"
              >
                {restoringPurchases
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <RefreshCw className="w-4 h-4 mr-1.5" />}
                {!restoringPurchases && (profile.language === 'fr' ? 'Restaurer' : 'Restore')}
              </Button>
            </div>
          </Card>
        )}

        {(() => {
          const isFr = profile.language === 'fr';
          const labels = isFr ? {
            heading: "Confidentialité & Légal",
            intro: "Tous nos documents légaux et le contrôle de vos données personnelles sont accessibles ci-dessous (RGPD Art. 13-22).",
            privacy: "Politique de confidentialité",
            terms: "Conditions Générales d'Utilisation",
            cookies: "Cookies & traceurs",
            registre: "Registre RGPD (Art. 30)",
            erasureBefore: "Pour exercer votre droit à l'oubli (Art. 17 RGPD), rendez-vous dans ",
            erasureLink: "Profil",
            erasureAfter: " et utilisez le bouton « Supprimer mon compte ».",
          } : {
            heading: "Privacy & Legal",
            intro: "All our legal documents and personal-data controls are below (GDPR Art. 13-22).",
            privacy: "Privacy Policy",
            terms: "Terms of Service",
            cookies: "Cookies & trackers",
            registre: "GDPR Register (Art. 30)",
            erasureBefore: "To exercise your right to erasure (GDPR Art. 17), go to ",
            erasureLink: "Profile",
            erasureAfter: " and use the \"Delete my account\" button.",
          };
          return (
            <Card className="mt-6 p-6 glass-card space-y-3">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="text-lg font-heading font-semibold tracking-tight">{labels.heading}</h2>
              </div>
              <p className="text-xs text-muted-foreground">{labels.intro}</p>
              <div className="space-y-1.5 pt-1">
                <Button variant="ghost" className="w-full justify-between h-auto py-3" onClick={() => navigate("/legal/privacy")}>
                  <span className="flex items-center gap-2 text-sm">
                    <Shield className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    {labels.privacy}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                </Button>
                <Button variant="ghost" className="w-full justify-between h-auto py-3" onClick={() => navigate("/legal/terms")}>
                  <span className="flex items-center gap-2 text-sm">
                    <FileText className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    {labels.terms}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                </Button>
                <Button variant="ghost" className="w-full justify-between h-auto py-3" onClick={() => navigate("/legal/cookies")}>
                  <span className="flex items-center gap-2 text-sm">
                    <Cookie className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    {labels.cookies}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                </Button>
                <Button variant="ghost" className="w-full justify-between h-auto py-3" onClick={() => navigate("/legal/registre")}>
                  <span className="flex items-center gap-2 text-sm">
                    <ScrollText className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    {labels.registre}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground/80 pt-2 border-t">
                {labels.erasureBefore}
                <button onClick={() => navigate("/profile")} className="underline hover:text-foreground">{labels.erasureLink}</button>
                {labels.erasureAfter}
              </p>
            </Card>
          );
        })()}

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

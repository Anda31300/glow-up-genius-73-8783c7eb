import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { User, CreditCard, LogIn, LogOut, Crown, Shield, ArrowLeft, Trash2, Loader2, CheckCircle2, Save, Lock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { OnboardingChecklist } from "@/components/OnboardingChecklist";
import { useOnboardingChecklist } from "@/hooks/useOnboardingChecklist";
import { useProfileSettings } from "@/hooks/useProfileSettings";
import { LANGUAGE_LABELS } from "@/lib/languageLabels";
import { ThemeSelector } from "@/components/ThemeSelector";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Language } from "@/lib/translations";

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const { t, language } = useLanguage();
  const { updateBasicProfile, updateLanguage } = useProfileSettings();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [selectedLang, setSelectedLang] = useState<Language>(language as Language);
  const [savingLang, setSavingLang] = useState(false);
  // Email change
  const [showEmailEdit, setShowEmailEdit] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  // Password change
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const { isComplete: onboardingComplete } = useOnboardingChecklist();
  const PAID_STATUSES = new Set(['essential', 'elite', 'basic', 'standard', 'pro', 'ultra']);
  const isPaidUser = PAID_STATUSES.has(profile?.subscription_status as string);
  const [portalLoading, setPortalLoading] = useState(false);

  const handleManageSubscription = async () => {
    if (portalLoading) return;
    setPortalLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-portal-session', { body: {} });
      if (error) throw error;
      if (data?.portal_url) {
        window.location.href = data.portal_url as string;
      } else {
        throw new Error('No portal URL returned');
      }
    } catch {
      // Mobile-origin subscribers have no Stripe billing account — route them to Plans
      toast.info(t('profile.manageSubscriptionUnavailable'));
      setPortalLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    
    // Load profile and roles
    const [profileResult, rolesResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single(),
      supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
    ]);

    if (profileResult.error) {
      console.error('Error loading profile:', profileResult.error);
      return;
    }

    // Combine profile with roles
    const profileWithRoles = {
      ...profileResult.data,
      roles: rolesResult.data?.map(r => r.role) || [],
      role: rolesResult.data?.[0]?.role || 'user' // For compatibility
    };

    setProfile(profileWithRoles);
    setEditUsername((profileResult.data?.username as string) || '');
    setEditCountry((profileResult.data?.country as string) || '');
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    await updateBasicProfile({ username: editUsername, country: editCountry });
    setSaving(false);
  };

  const handleEmailChange = async () => {
    if (!newEmail.trim() || !newEmail.includes('@')) return;
    setSavingEmail(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
    setSavingEmail(false);
    if (error) {
      toast.error(error.message);
    } else {
      const msg = t('profile.emailConfirmationSent').replace('{email}', newEmail.trim());
      toast.success(msg);
      setShowEmailEdit(false);
      setNewEmail('');
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 8) { toast.error(t('profile.passwordTooShort')); return; }
    if (newPassword !== confirmPassword) { toast.error(t('profile.passwordMismatch')); return; }
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (error) {
      const msg = error.message.toLowerCase().includes('same') ? t('profile.passwordSame') : error.message;
      toast.error(msg);
    } else {
      toast.success(t('profile.passwordUpdated'));
      setShowPasswordDialog(false);
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  const handleLanguageChange = async (newLang: Language) => {
    if (newLang === selectedLang || savingLang) return;
    const prev = selectedLang;
    setSelectedLang(newLang);
    setSavingLang(true);
    const ok = await updateLanguage(newLang);
    setSavingLang(false);
    if (!ok) { setSelectedLang(prev); return; }
    toast.success(t('settings.success'), {
      action: { label: t('common.undo'), onClick: () => handleLanguageChange(prev) },
    });
  };

  const handleSignOut = async () => {
    if (window.confirm(t('profile.logoutConfirm'))) {
      await signOut();
      toast.success(t('profile.logout'));
      navigate("/");
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-account-data', {
        method: 'POST',
        body: {},
      });
      if (error) throw error;
      if (data && data.success === false) {
        throw new Error(data.error || 'Deletion failed');
      }
      toast.success(t('profile.delete.successToast'));
      await signOut();
      navigate("/");
    } catch (err) {
      console.error('[Profile] Account deletion failed:', err);
      const msg = err instanceof Error ? err.message : t('profile.delete.errorFallback');
      toast.error(`${t('profile.delete.errorToastPrefix')}${msg}`);
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-dvh pb-20">
        <div className="container py-8 space-y-6">
          <Skeleton className="h-9 w-32 rounded-xl" />
          <Card className="p-8 space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-20 h-20 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-7 w-40 rounded-lg" />
                <Skeleton className="h-4 w-56 rounded-lg" />
                <Skeleton className="h-4 w-24 rounded-lg" />
              </div>
            </div>
          </Card>
          <Card className="p-5 space-y-3">
            <Skeleton className="h-4 w-24 rounded-lg" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-11 w-full rounded-2xl" />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-20 lg:pb-8 lg:pr-14">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" aria-label="Go back" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>
      
      <main className="container py-8 space-y-6 lg:max-w-2xl">
        <h1 className="text-3xl font-heading font-bold tracking-tight">{t('profile.title')}</h1>
        
        {!user ? (
          <Card className="p-8 text-center space-y-4">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <User className="w-10 h-10 text-primary" />
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-2">{t('auth.welcomeMessage')}</h2>
              <p className="text-muted-foreground">
                {t('auth.signInToAccess')}
              </p>
            </div>

            <Button
              className="gradient-hero text-white font-semibold"
              onClick={() => navigate("/auth")}
            >
              <LogIn className="w-4 h-4 mr-2" />
              {t('auth.signInSignUp')}
            </Button>
          </Card>
        ) : (
          <>
            <Card className="p-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{profile?.username || t('nav.profile')}</h2>
                  <p className="text-muted-foreground">{user.email}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <Crown className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium capitalize">
                      {(profile?.subscription_status as string) || 'freemium'}
                    </span>
                    {((profile?.role === 'admin') || (profile?.roles as string[])?.includes('admin')) && (
                      <span className="text-xs font-semibold bg-primary/15 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">{t('profile.credits')}</p>
                  <p className="text-2xl font-bold text-primary">{profile?.credits || 0}</p>
                  <p className="text-xs text-muted-foreground">{t('profile.creditsRemaining')}</p>
                </div>
                <div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate("/plans")}
                  >
                    {t('profile.buyCredits')}
                  </Button>
                  {isPaidUser && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full mt-2"
                      onClick={handleManageSubscription}
                      disabled={portalLoading}
                    >
                      <CreditCard className="w-4 h-4 mr-1" />
                      {t('profile.manageSubscription')}
                    </Button>
                  )}
                </div>
              </div>
            </Card>

            {/* Getting Started — paid users only; freemium excluded at UI + SQL layers */}
            {isPaidUser && (
              onboardingComplete ? (
                <Card className="p-4 border-primary/20 bg-primary/5 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-primary">{t('onboarding.title')}</p>
                    <p className="text-xs text-muted-foreground">{t('onboarding.complete')}</p>
                  </div>
                </Card>
              ) : (
                <Card className="p-4">
                  <OnboardingChecklist />
                </Card>
              )
            )}

            {/* Edit profile form */}
            <Card className="p-5 glass-card space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">{t('settings.username')}</Label>
                <Input
                  id="username"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder={t('settings.usernamePlaceholder')}
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label>{t('profile.email')}</Label>
                <div className="flex items-center gap-2">
                  <Input value={user?.email || ''} readOnly className="bg-muted/40 text-muted-foreground flex-1" />
                  <Button type="button" variant="outline" size="sm" onClick={() => { setShowEmailEdit(v => !v); setNewEmail(''); }}>
                    {t('profile.changeEmail')}
                  </Button>
                </div>
                {showEmailEdit && (
                  <div className="flex gap-2 mt-1">
                    <Input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="nouvelle@adresse.com"
                      className="flex-1"
                      onKeyDown={(e) => e.key === 'Enter' && handleEmailChange()}
                    />
                    <Button type="button" size="sm" onClick={handleEmailChange} disabled={savingEmail || !newEmail.includes('@')}>
                      {savingEmail ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                    </Button>
                  </div>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label>{t('profile.password')}</Label>
                <div className="flex items-center gap-2">
                  <Input value="••••••••" readOnly className="bg-muted/40 text-muted-foreground flex-1 tracking-widest" />
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowPasswordDialog(true)}>
                    {t('profile.changePassword')}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">{t('settings.country')}</Label>
                <Input
                  id="country"
                  value={editCountry}
                  onChange={(e) => setEditCountry(e.target.value)}
                  placeholder={t('settings.countryPlaceholder')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">{t('settings.language')}</Label>
                <Select
                  value={selectedLang}
                  onValueChange={(v) => handleLanguageChange(v as Language)}
                  disabled={savingLang}
                >
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(LANGUAGE_LABELS) as [Language, string][]).map(([code, label]) => (
                      <SelectItem key={code} value={code}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleSaveProfile}
                disabled={saving}
                className="w-full gradient-hero text-white"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {t('settings.saveButton')}
              </Button>
            </Card>

            {/* Appearance — ThemeSelector */}
            <Card className="p-5 glass-card space-y-3">
              <Label className="text-sm font-semibold">{t('settings.appearance')}</Label>
              <ThemeSelector />
            </Card>

            <div className="space-y-3">
              {profile?.role === 'admin' && (
                <Button 
                  variant="outline" 
                  className="w-full justify-start border-primary text-primary hover:bg-primary/10"
                  onClick={() => navigate("/admin")}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  {t('profile.adminPanel')}
                </Button>
              )}

              <Button
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive"
                onClick={handleSignOut}
              >
                <LogOut className="w-4 h-4 mr-2" />
                {t('profile.logout')}
              </Button>
            </div>

            <Card className="p-5 border-destructive/30 bg-destructive/5 space-y-3">
              <div className="flex items-start gap-3">
                <Trash2 className="w-5 h-5 text-destructive mt-0.5 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">{t('profile.delete.cardTitle')}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {t('profile.delete.cardBody')}
                  </p>
                </div>
              </div>
              <Button
                variant="destructive"
                size="sm"
                className="w-full"
                onClick={() => setDeleteOpen(true)}
                disabled={deleting}
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                )}
                {t('profile.delete.cardCta')}
              </Button>
            </Card>

            {/* Password change dialog */}
            <Dialog open={showPasswordDialog} onOpenChange={(open) => { if (!savingPassword) { setShowPasswordDialog(open); if (!open) { setNewPassword(''); setConfirmPassword(''); } } }}>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    {t('profile.changePassword')}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-3 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="new-pwd">{t('profile.newPassword')}</Label>
                    <Input
                      id="new-pwd"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="confirm-pwd">{t('profile.confirmPassword')}</Label>
                    <Input
                      id="confirm-pwd"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      onKeyDown={(e) => e.key === 'Enter' && handlePasswordChange()}
                    />
                  </div>
                  <Button
                    className="w-full gradient-hero text-white"
                    onClick={handlePasswordChange}
                    disabled={savingPassword || newPassword.length < 8 || newPassword !== confirmPassword}
                  >
                    {savingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    {t('settings.saveButton')}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <AlertDialog open={deleteOpen} onOpenChange={(open) => !deleting && setDeleteOpen(open)}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('profile.delete.dialogTitle')}</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-2">
                    <span className="block">{t('profile.delete.dialogIntro')}</span>
                    <span className="block pl-4">
                      {[t('profile.delete.dialogList.item1'), t('profile.delete.dialogList.item2'), t('profile.delete.dialogList.item3'), t('profile.delete.dialogList.item4')].map((item, i) => (
                        <span key={i} className="block">• {item}</span>
                      ))}
                    </span>
                    <span className="block">{t('profile.delete.dialogKeep')}</span>
                    <span className="block font-medium">{t('profile.delete.dialogIrr')}</span>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={deleting}>{t('profile.delete.cancel')}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                        {t('profile.delete.deleting')}
                      </>
                    ) : (
                      t('profile.delete.confirm')
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </main>

      <MobileNav />
    </div>
  );
};

export default Profile;

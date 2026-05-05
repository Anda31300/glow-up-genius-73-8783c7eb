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
import { User, CreditCard, LogIn, LogOut, Crown, Shield, ArrowLeft, Trash2, Loader2, CheckCircle2, Save } from "lucide-react";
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
  const { isComplete: onboardingComplete } = useOnboardingChecklist();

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
    const isFr = (profile?.language as string | undefined) === 'fr';
    try {
      const { data, error } = await supabase.functions.invoke('delete-account-data', {
        method: 'POST',
        body: {},
      });
      if (error) throw error;
      if (data && data.success === false) {
        throw new Error(data.error || 'Deletion failed');
      }
      toast.success(isFr ? "Votre compte et vos données ont été supprimés." : "Your account and data have been deleted.");
      await signOut();
      navigate("/");
    } catch (err) {
      console.error('[Profile] Account deletion failed:', err);
      const msg = err instanceof Error ? err.message : (isFr ? 'Suppression échouée' : 'Deletion failed');
      toast.error(isFr ? `Échec de la suppression : ${msg}` : `Deletion failed: ${msg}`);
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const profileLanguage = (profile?.language as string | undefined) ?? 'en';
  const isFrProfile = profileLanguage === 'fr';
  const deleteLabels = isFrProfile ? {
    cardTitle: "Supprimer mon compte et mes données",
    cardBody: "Conformément à l'article 17 du RGPD (droit à l'oubli), vous pouvez supprimer immédiatement votre compte, vos photos, votre profil biométrique et votre historique. Cette action est définitive et irréversible.",
    cardCta: "Supprimer mon compte",
    deleting: "Suppression...",
    dialogTitle: "Confirmer la suppression définitive",
    dialogIntro: "Cette action supprime immédiatement et définitivement :",
    dialogList: ["Votre compte et votre email", "L'ensemble de vos photos (originales et améliorées)", "Votre profil biométrique Character Lock", "Votre historique de retouches et préférences"],
    dialogKeep: "Les transactions financières (achats Stripe, gift cards) sont conservées 6 ans pour des raisons légales comptables (Code de commerce L123-22).",
    dialogIrr: "Cette action est irréversible.",
    cancel: "Annuler",
    confirm: "Oui, supprimer définitivement",
  } : {
    cardTitle: "Delete my account and my data",
    cardBody: "Under GDPR Article 17 (right to erasure), you can immediately delete your account, photos, biometric profile and history. This action is final and irreversible.",
    cardCta: "Delete my account",
    deleting: "Deleting...",
    dialogTitle: "Confirm permanent deletion",
    dialogIntro: "This action immediately and permanently deletes:",
    dialogList: ["Your account and email", "All your photos (originals and enhanced)", "Your Character Lock biometric profile", "Your enhancement history and preferences"],
    dialogKeep: "Financial transactions (Stripe purchases, gift cards) are kept for 6 years for legal accounting reasons (French Code of Commerce L123-22).",
    dialogIrr: "This action is irreversible.",
    cancel: "Cancel",
    confirm: "Yes, delete permanently",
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
    <div className="min-h-dvh pb-20">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" aria-label="Go back" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>
      
      <main className="container py-8 space-y-6">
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
                  <div className="flex items-center gap-2 mt-2">
                    <Crown className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium capitalize">
                      {profile?.role === 'admin' ? 'Premium' : (profile?.subscription_status || 'freemium')}
                    </span>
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
                </div>
              </div>
            </Card>

            {/* Getting Started — shown after user card, before action buttons */}
            {onboardingComplete ? (
              <Card className="p-4 border-primary/20 bg-primary/5 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-primary">{t('onboarding.title')}</p>
                  <p className="text-xs text-muted-foreground">{t('onboarding.reward')}</p>
                </div>
              </Card>
            ) : (
              <Card className="p-4">
                <OnboardingChecklist />
              </Card>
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
              <Label className="text-sm font-semibold">{t('settings.appearance') || 'Appearance'}</Label>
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
                  <h3 className="text-sm font-semibold">{deleteLabels.cardTitle}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {deleteLabels.cardBody}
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
                {deleteLabels.cardCta}
              </Button>
            </Card>

            <AlertDialog open={deleteOpen} onOpenChange={(open) => !deleting && setDeleteOpen(open)}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{deleteLabels.dialogTitle}</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-2">
                    <span className="block">{deleteLabels.dialogIntro}</span>
                    <span className="block pl-4">
                      {deleteLabels.dialogList.map((item, i) => (
                        <span key={i} className="block">• {item}</span>
                      ))}
                    </span>
                    <span className="block">{deleteLabels.dialogKeep}</span>
                    <span className="block font-medium">{deleteLabels.dialogIrr}</span>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={deleting}>{deleteLabels.cancel}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                        {deleteLabels.deleting}
                      </>
                    ) : (
                      deleteLabels.confirm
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

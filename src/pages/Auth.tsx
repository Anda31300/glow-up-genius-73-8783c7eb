import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import Logo from "@/components/Logo";
import { LogIn, UserPlus, Mail, Lock, User, Calendar, Globe } from "lucide-react";
import { z } from "zod";
import { isDisposableEmail } from "@/lib/disposableEmailGuard";
import { TurnstileWidget, isTurnstileEnabled } from "@/components/TurnstileWidget";

const LegalConsentMention = () => {
  const { t } = useLanguage();
  return (
    <p className="text-xs text-muted-foreground leading-relaxed text-center px-1">
      {t('auth.termsPrefix')}
      <Link to="/legal/terms" className="underline hover:text-foreground">{t('auth.termsLink')}</Link>
      {t('auth.termsAnd')}
      <Link to="/legal/privacy" className="underline hover:text-foreground">{t('auth.privacyLink')}</Link>.
    </p>
  );
};

const signUpSchema = z.object({
  email: z.string().email("Invalid email address"),
  username: z.string().min(3, "Username must be at least 3 characters").max(30),
  password: z.string().min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  birthDate: z.string().min(1, "Birth date is required").refine((val) => {
    if (!val) return false;
    const birth = new Date(val + 'T00:00:00Z');
    const today = new Date();
    const age = today.getUTCFullYear() - birth.getUTCFullYear();
    const m = today.getUTCMonth() - birth.getUTCMonth();
    const d = today.getUTCDate() - birth.getUTCDate();
    const hasHadBirthday = m > 0 || (m === 0 && d >= 0);
    return (hasHadBirthday ? age : age - 1) >= 16;
  }, { message: "You must be at least 16 years old to create an account." }),
  country: z.string().min(1, "Country is required"),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(
    searchParams.get('tab') === 'signup' ? 'signup' : 'login'
  );
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'signup' || tab === 'login') setActiveTab(tab);
  }, [searchParams]);
  // P2-3: capture referral code from ?ref=CODE
  const referralCode = searchParams.get('ref');
  
  // Sign up state
  const [signUpData, setSignUpData] = useState({
    email: "",
    username: "",
    password: "",
    birthDate: "",
    country: "",
    termsAccepted: false,
    marketingConsent: false,
  });
  
  // P0.3: Turnstile token (only used when feature flag enabled via VITE_TURNSTILE_SITE_KEY)
  const [turnstileToken, setTurnstileToken] = useState<string>("");

  // Login state
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // Email confirmation resend state
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string>("");

  // Forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const validated = signUpSchema.parse(signUpData);

      // P0-12: Block disposable/throwaway email domains
      if (isDisposableEmail(validated.email)) {
        toast.error(t('auth.disposableEmailToast'));
        return;
      }

      // Sprint 1: Mandatory legal consent check
      if (!signUpData.termsAccepted) {
        toast.error(t('auth.termsCheckboxRequired'));
        return;
      }

      // P0.3: Turnstile anti-bot (only when feature flag enabled — soft-fail otherwise)
      if (isTurnstileEnabled()) {
        if (!turnstileToken) {
          toast.error(t('auth.turnstileRequired'));
          return;
        }
        const { data: tsResult } = await supabase.functions.invoke('verify-turnstile', {
          body: { token: turnstileToken },
        });
        if (!tsResult?.success) {
          toast.error(t('auth.turnstileFailed'));
          setTurnstileToken("");
          return;
        }
      }

      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: validated.email,
        password: validated.password,
        options: {
          data: {
            username: validated.username,
            birth_date: validated.birthDate,
            country: validated.country,
            language: navigator.language.split('-')[0] || 'en',
            terms_accepted_at: new Date().toISOString(),
            privacy_accepted_at: new Date().toISOString(),
            marketing_consent: signUpData.marketingConsent,
            marketing_consent_at: signUpData.marketingConsent ? new Date().toISOString() : null,
          },
          emailRedirectTo: `${window.location.origin}/upload`,
        },
      });

      if (error) throw error;

      // Supabase silently returns a user with empty identities when email already exists
      if (data.user && data.user.identities?.length === 0) {
        toast.error(t('auth.emailAlreadyExistsToast'));
        setLoading(false);
        return;
      }

      // P2-3: if user arrived via referral link, store the referrer's ID
      if (referralCode && data.user) {
        const { data: referrer } = await supabase
          .from('profiles')
          .select('id')
          .eq('referral_code', referralCode.toUpperCase())
          .single();
        if (referrer?.id && referrer.id !== data.user.id) {
          await supabase
            .from('profiles')
            .update({ referred_by: referrer.id })
            .eq('id', data.user.id);
        }
      }

      // When Supabase email confirmation is enabled, session is null until the
      // user clicks the confirmation link. We must NOT navigate immediately.
      if (data.session) {
        // Confirmed immediately (e.g. email confirmation disabled in Supabase)
        toast.success(t('auth.accountCreatedToast'));
        navigate("/upload");
      } else if (data.user) {
        // Email confirmation required — show persistent resend UI
        setPendingConfirmEmail(validated.email);
        toast.success(t('auth.accountCreatedConfirmToast'), { duration: 8000 });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else if (error instanceof Error) {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const validated = loginSchema.parse(loginData);
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: validated.email,
        password: validated.password,
      });

      if (error) throw error;

      if (data.user) {
        toast.success("Welcome back to GlowRate!");
        navigate("/upload");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else if (error instanceof Error) {
        if (error.message.toLowerCase().includes('not confirmed')) {
          setPendingConfirmEmail(loginData.email);
          toast.error(t('auth.emailNotConfirmedError'), { duration: 8000 });
        } else {
          toast.error(error.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      });

      if (error) throw error;
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      }
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!pendingConfirmEmail) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: pendingConfirmEmail,
        options: { emailRedirectTo: `${window.location.origin}/upload` },
      });
      if (error) throw error;
      toast.success(t('auth.resendConfirmationSent'), { duration: 6000 });
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.toLowerCase().includes('rate') || err.message.toLowerCase().includes('limit')) {
          toast.error(t('auth.tooManyRequests'));
        } else {
          toast.error(t('auth.resendConfirmationFailed'));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setForgotSent(true);
      toast.success(t('auth.resetEmailSent'), { duration: 8000 });
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.toLowerCase().includes('rate') || err.message.toLowerCase().includes('limit')) {
          toast.error(t('auth.tooManyRequests'));
        } else {
          toast.error(t('auth.resetEmailFailed'));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="p-4 lg:hidden">
        <Logo />
      </header>
      
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-8 gradient-card shadow-elegant">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-heading font-bold tracking-tight mb-2">{t('auth.signIn')}</h1>
            <p className="text-muted-foreground">{t('hero.subtitle')}</p>
          </div>

          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as 'login' | 'signup'); setShowForgotPassword(false); setForgotSent(false); setPendingConfirmEmail(""); }} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">
                <LogIn className="w-4 h-4 mr-2" />
                {t('auth.signIn')}
              </TabsTrigger>
              <TabsTrigger value="signup">
                <UserPlus className="w-4 h-4 mr-2" />
                {t('auth.signUp')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              {showForgotPassword ? (
                <div className="space-y-4">
                  {forgotSent ? (
                    <div className="text-center space-y-3">
                      <p className="text-sm text-muted-foreground">{t('auth.resetEmailSent')}</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => { setShowForgotPassword(false); setForgotSent(false); setForgotEmail(""); }}
                      >
                        {t('auth.backToLogin')}
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{t('auth.forgotPasswordTitle')}</p>
                        <p className="text-xs text-muted-foreground">{t('auth.forgotPasswordSubtitle')}</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="forgot-email">
                          <Mail className="w-4 h-4 inline mr-2" />
                          {t('auth.email')}
                        </Label>
                        <Input
                          id="forgot-email"
                          type="email"
                          placeholder={t('auth.email').toLowerCase()}
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          required
                          autoFocus
                        />
                      </div>
                      <Button
                        type="submit"
                        className="w-full gradient-hero text-white font-semibold"
                        disabled={loading}
                      >
                        {loading ? '...' : t('auth.forgotPassword')}
                      </Button>
                      <button
                        type="button"
                        className="w-full text-xs text-muted-foreground hover:text-foreground hover:underline"
                        onClick={() => { setShowForgotPassword(false); setForgotEmail(""); }}
                      >
                        {t('auth.backToLogin')}
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">
                      <Mail className="w-4 h-4 inline mr-2" />
                      {t('auth.email')}
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder={t('auth.email').toLowerCase()}
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="login-password">
                        <Lock className="w-4 h-4 inline mr-2" />
                        {t('auth.password')}
                      </Label>
                      <button
                        type="button"
                        className="text-xs text-muted-foreground hover:text-foreground hover:underline"
                        onClick={() => { setShowForgotPassword(true); setForgotEmail(loginData.email); }}
                      >
                        {t('auth.forgotPassword')}
                      </button>
                    </div>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full gradient-hero text-white font-semibold"
                    disabled={loading}
                  >
                    {loading ? `${t('auth.signInButton')}...` : t('auth.signInButton')}
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">{t('auth.orContinueWith')}</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </Button>
                </form>
              )}
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-email">
                    <Mail className="w-4 h-4 inline mr-2" />
                    {t('auth.email')}
                  </Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder={t('auth.email').toLowerCase()}
                    value={signUpData.email}
                    onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-username">
                    <User className="w-4 h-4 inline mr-2" />
                    {t('settings.username')}
                  </Label>
                  <Input
                    id="signup-username"
                    type="text"
                    placeholder={t('settings.usernamePlaceholder')}
                    value={signUpData.username}
                    onChange={(e) => setSignUpData({ ...signUpData, username: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">
                    <Lock className="w-4 h-4 inline mr-2" />
                    {t('auth.password')}
                  </Label>
                  <Input
                    id="signup-password"
                    type="password"
                    placeholder="••••••••"
                    value={signUpData.password}
                    onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('auth.passwordRequirements')}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-birthdate">
                    <Calendar className="w-4 h-4 inline mr-2" />
                    {t('auth.birthDate')}
                  </Label>
                  <Input
                    id="signup-birthdate"
                    type="date"
                    value={signUpData.birthDate}
                    onChange={(e) => setSignUpData({ ...signUpData, birthDate: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-country">
                    <Globe className="w-4 h-4 inline mr-2" />
                    {t('settings.country')}
                  </Label>
                  <Input
                    id="signup-country"
                    type="text"
                    placeholder={t('settings.countryPlaceholder')}
                    value={signUpData.country}
                    onChange={(e) => setSignUpData({ ...signUpData, country: e.target.value })}
                    required
                  />
                </div>

                {/* Legal consent — mandatory */}
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="terms-consent"
                    checked={signUpData.termsAccepted}
                    onChange={(e) => setSignUpData({ ...signUpData, termsAccepted: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 cursor-pointer accent-primary"
                  />
                  <label htmlFor="terms-consent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                    {t('auth.termsCheckboxPrefix')}
                    <Link to="/legal/terms" className="underline hover:text-foreground">{t('auth.termsLink')}</Link>
                    {t('auth.termsCheckboxJoin')}
                    <Link to="/legal/privacy" className="underline hover:text-foreground">{t('auth.privacyLink')}</Link>.
                  </label>
                </div>

                {/* Marketing opt-in — optional */}
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="marketing-consent"
                    checked={signUpData.marketingConsent}
                    onChange={(e) => setSignUpData({ ...signUpData, marketingConsent: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 cursor-pointer accent-primary"
                  />
                  <label htmlFor="marketing-consent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
                    {t('auth.marketingCheckbox')}
                  </label>
                </div>

                {/* P0.3: Turnstile widget — renders only when feature flag enabled */}
                <TurnstileWidget onToken={setTurnstileToken} onExpire={() => setTurnstileToken("")} />

                <Button
                  type="submit"
                  className="w-full gradient-hero text-white font-semibold"
                  disabled={loading}
                >
                  {loading ? `${t('auth.signUpButton')}...` : t('auth.signUpButton')}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">{t('auth.orContinueWith')}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          {pendingConfirmEmail && (
            <div className="mt-4 p-3 bg-muted/40 rounded-lg text-center space-y-2">
              <p className="text-sm text-muted-foreground">{t('auth.resendConfirmationHint')}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResendConfirmation}
                disabled={loading}
              >
                {t('auth.resendConfirmationButton')}
              </Button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-border/50 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <Link to="/legal/privacy" className="hover:text-foreground hover:underline">Confidentialité</Link>
            <span aria-hidden="true">·</span>
            <Link to="/legal/terms" className="hover:text-foreground hover:underline">CGU</Link>
            <span aria-hidden="true">·</span>
            <Link to="/legal/cookies" className="hover:text-foreground hover:underline">Cookies</Link>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Auth;

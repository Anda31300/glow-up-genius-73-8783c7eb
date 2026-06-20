import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import Logo from "@/components/Logo";
import { Lock } from "lucide-react";

type Status = 'waiting' | 'ready' | 'invalid' | 'success';

const ResetPassword = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [status, setStatus] = useState<Status>('waiting');
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setStatus((prev) => (prev === 'waiting' ? 'invalid' : prev));
    }, 3000);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setStatus('ready');
      }
    });

    return () => {
      subscription.unsubscribe();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const validatePassword = (pw: string): string | null => {
    if (pw.length < 8) return 'Minimum 8 characters.';
    if (!/[A-Z]/.test(pw)) return 'At least one uppercase letter required.';
    if (!/[0-9]/.test(pw)) return 'At least one number required.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validatePassword(newPassword);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t('auth.passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setStatus('success');
      toast.success(t('auth.passwordUpdated'), { duration: 6000 });
      setTimeout(() => navigate('/upload'), 1500);
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      <main className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>
        <Card className="w-full p-8 gradient-card shadow-elegant">
          {status === 'waiting' && (
            <div className="text-center text-muted-foreground text-sm py-6">
              ...
            </div>
          )}

          {status === 'invalid' && (
            <div className="text-center space-y-4 py-4">
              <p className="text-sm font-medium text-destructive">
                {t('auth.invalidResetLink')}
              </p>
              <Link
                to="/auth"
                className="text-sm text-muted-foreground hover:text-foreground hover:underline"
              >
                {t('auth.backToLogin')}
              </Link>
            </div>
          )}

          {status === 'ready' && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1 mb-2">
                <h1 className="text-lg font-semibold">{t('auth.resetPasswordTitle')}</h1>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">
                  <Lock className="w-4 h-4 inline mr-2" />
                  {t('auth.newPassword')}
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">
                  <Lock className="w-4 h-4 inline mr-2" />
                  {t('auth.confirmNewPassword')}
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full gradient-hero text-white font-semibold"
                disabled={loading}
              >
                {loading ? '...' : t('auth.resetPasswordTitle')}
              </Button>
            </form>
          )}

          {status === 'success' && (
            <div className="text-center space-y-3 py-4">
              <p className="text-sm font-medium text-green-600">
                {t('auth.passwordUpdated')}
              </p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default ResetPassword;

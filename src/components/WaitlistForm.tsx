import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";

interface WaitlistFormProps {
  source?: 'landing' | 'android_tester';
  compact?: boolean;
}

/**
 * P0-12 / P1-1: Email capture for waitlist + Android closed testing recruitment.
 * Inserts into waitlist_emails table (public INSERT allowed, RLS).
 */
const WaitlistForm = ({ source = 'landing', compact = false }: WaitlistFormProps) => {
  const { t, language } = useLanguage();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(t('waitlist.errorInvalidEmail'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { error: dbErr } = await supabase
        .from('waitlist_emails')
        .insert({ email: trimmed, language, source });
      if (dbErr && dbErr.code !== '23505') { // 23505 = unique_violation (already registered)
        throw dbErr;
      }
      setDone(true);
    } catch (err) {
      console.error('[Waitlist] insert error:', err);
      setError(t('waitlist.errorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className={`flex items-center gap-3 ${compact ? 'py-2' : 'py-4'} text-sm`}>
        <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
        <span className="text-green-600 font-medium">{t('waitlist.successMessage')}</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-2 ${compact ? '' : 'max-w-sm'}`}>
      <div className="flex gap-2">
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('waitlist.placeholder')}
          className="flex-1 min-w-0"
          disabled={loading}
          autoComplete="email"
        />
        <Button
          type="submit"
          disabled={loading || !email.trim()}
          className="shrink-0 gradient-hero text-white btn-glow"
        >
          {loading
            ? <Loader2 className="h-4 w-4 animate-spin" />
            : <><Sparkles className="h-3.5 w-3.5 mr-1.5" />{t('waitlist.joinButton')}</>
          }
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <p className="text-[11px] text-muted-foreground">
        {t('waitlist.noSpam')}
      </p>
    </form>
  );
};

export default WaitlistForm;

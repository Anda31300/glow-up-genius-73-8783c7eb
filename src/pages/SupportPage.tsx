import { useEffect, useState } from "react";
import { BookOpen, Flag, Mail, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAnalytics } from "@/hooks/useAnalytics";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const MAX_LENGTH = 1000;

export default function SupportPage() {
  const { t } = useLanguage();
  const { trackPageView } = useAnalytics();

  const [feedbackType, setFeedbackType] = useState<'bug_report' | 'suggestion' | 'other'>('bug_report');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    trackPageView('/support');
  }, [trackPageView]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: fb, error } = await supabase.from('user_feedback').insert({
        feedback_type: feedbackType === 'bug_report' ? 'bug' : feedbackType,
        description: message.trim(),
        auto_flagged: false,
        status: 'pending',
        ...(user ? { user_id: user.id } : {}),
      }).select('id').single();

      if (error) throw error;

      if (fb?.id) {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        if (supabaseUrl && supabaseKey) {
          await fetch(`${supabaseUrl}/functions/v1/telegram-handler`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${supabaseKey}` },
            body: JSON.stringify({ action: 'notify', feedbackId: fb.id, feedbackType }),
          }).catch(() => {});
        }
      }

      toast.success(t('support.sent'));
      setMessage('');
    } catch {
      toast.error('Error sending message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.support')}>
        {/* Bloc 1 — Feedback form */}
        <Card className="p-6 glass-card space-y-4">
          <h2 className="text-base font-heading font-semibold">
            {t('support.feedbackTitle')}
          </h2>

          <div className="space-y-2">
            <Label>{t('support.typeLabel')}</Label>
            <Select value={feedbackType} onValueChange={(v) => setFeedbackType(v as typeof feedbackType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bug_report">{t('support.typeBug')}</SelectItem>
                <SelectItem value="suggestion">{t('support.typeSuggestion')}</SelectItem>
                <SelectItem value="other">{t('support.typeOther')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="feedback-message">{t('support.messagePlaceholder').split('...')[0]}</Label>
              <span className="text-xs text-muted-foreground">{message.length}/{MAX_LENGTH}</span>
            </div>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, MAX_LENGTH))}
              placeholder={t('support.messagePlaceholder')}
              rows={4}
              disabled={sending}
              className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground disabled:opacity-60"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={sending || !message.trim()}
            className="w-full gradient-hero text-white"
          >
            <Send className="w-4 h-4 mr-2" />
            {t('support.send')}
          </Button>

          <p className="text-xs text-muted-foreground leading-relaxed">
            {t('support.formNote')}
          </p>
        </Card>

        {/* Bloc 2 — Support & Reporting */}
        <Card className="p-6 glass-card space-y-4">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-base font-heading font-semibold">
              {t('support.reportingTitle')}
            </h2>
          </div>

          <p className="text-sm text-muted-foreground">
            {t('support.reportingDesc')}
          </p>

          <a
            href="mailto:support@glowrate.io"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            support@glowrate.io
          </a>

          <a
            href="https://www.livroreclamacoes.pt/Inicio/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            {t('support.complaintsBook')}
          </a>

          <p className="text-xs text-muted-foreground leading-relaxed pt-3 border-t border-border">
            {t('support.prohibited')}
          </p>
        </Card>
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}

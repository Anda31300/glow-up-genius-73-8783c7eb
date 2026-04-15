import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface FeedbackSubmission {
  historyId: string;
  variantIndex: number;
  feedbackType: 'bug' | 'suggestion';
  bugCategory?: 'blur' | 'color' | 'identity_loss' | 'aesthetic' | 'other';
  description?: string;
  sseRequestBody: Record<string, unknown>;
  variantScores?: Record<string, unknown>;
  imageUrl?: string;
  originalImageUrl?: string;
  autoFlagged?: boolean;
}

export function useFeedback() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { language } = useLanguage();

  const submitFeedback = useCallback(async (submission: FeedbackSubmission) => {
    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error(language === 'fr' ? 'Connexion requise' : 'Login required');
        return false;
      }

      // V14.6 BUG FIX: Use .select('id').single() to get the REAL feedback row ID
      const { data: insertedRow, error } = await (supabase as unknown as {
        from: (table: string) => {
          insert: (data: Record<string, unknown>) => {
            select: (columns: string) => {
              single: () => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
            };
          };
        };
      }).from('user_feedback').insert({
        user_id: session.user.id,
        history_id: submission.historyId,
        variant_index: submission.variantIndex,
        feedback_type: submission.feedbackType,
        bug_category: submission.bugCategory || null,
        description: submission.description || null,
        sse_request_body: submission.sseRequestBody,
        variant_scores: submission.variantScores || null,
        image_url: submission.imageUrl || null,
        original_image_url: submission.originalImageUrl || null,
        auto_flagged: submission.autoFlagged || false,
      }).select('id').single();

      if (error) {
        const msg = (error as { message?: string }).message || '';
        console.error('[useFeedback] Insert error:', msg, error);
        toast.error(
          language === 'fr'
            ? `Erreur: ${msg || 'Erreur lors de l\'envoi du feedback'}`
            : `Error: ${msg || 'Error submitting feedback'}`
        );
        return false;
      }

      const realFeedbackId = insertedRow?.id;
      if (import.meta.env.DEV) console.log('[useFeedback] Inserted feedback row ID:', realFeedbackId);

      // Notify webhooks after successful insert (non-blocking)
      const notifyBody = {
        feedbackType: submission.feedbackType,
        bugCategory: submission.bugCategory,
        description: submission.description,
        imageUrl: submission.imageUrl,
        originalImageUrl: submission.originalImageUrl,
        variantScores: submission.variantScores,
        sseRequestBody: submission.sseRequestBody,
      };

      // Discord webhook
      supabase.functions.invoke('notify-webhook', { body: notifyBody })
        .catch((err: unknown) => console.warn('[useFeedback] Discord webhook failed:', err));

      // Telegram bot (includes Oracle auto-consultation for bugs)
      // V14.6: Use REAL feedback row ID instead of historyId
      supabase.functions.invoke('telegram-handler', {
        body: {
          action: 'notify',
          feedbackId: realFeedbackId,
          ...notifyBody,
        },
      }).catch((err: unknown) => console.warn('[useFeedback] Telegram notification failed:', err));

      toast.success(
        language === 'fr'
          ? (submission.feedbackType === 'bug' ? 'Bug signalé avec succès' : 'Suggestion envoyée avec succès')
          : (submission.feedbackType === 'bug' ? 'Bug reported successfully' : 'Suggestion submitted successfully')
      );
      return true;
    } catch (err) {
      console.error('[useFeedback] Error:', err);
      toast.error(language === 'fr' ? 'Erreur inattendue' : 'Unexpected error');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [language]);

  return { submitFeedback, isSubmitting };
}

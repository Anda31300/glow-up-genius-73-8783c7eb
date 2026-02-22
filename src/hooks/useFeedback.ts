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

      const { error } = await (supabase as unknown as {
        from: (table: string) => {
          insert: (data: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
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
      });

      if (error) {
        console.error('[useFeedback] Insert error:', error);
        toast.error(language === 'fr' ? 'Erreur lors de l\'envoi' : 'Error submitting feedback');
        return false;
      }

      // Notify webhook after successful insert
      try {
        await supabase.functions.invoke('notify-webhook', {
          body: {
            feedbackType: submission.feedbackType,
            bugCategory: submission.bugCategory,
            description: submission.description,
            imageUrl: submission.imageUrl,
            originalImageUrl: submission.originalImageUrl,
            variantScores: submission.variantScores,
          }
        });
      } catch (webhookErr) {
        // Non-blocking: webhook failure shouldn't affect user experience
        console.warn('[useFeedback] Webhook notification failed:', webhookErr);
      }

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

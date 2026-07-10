import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessageSquare, Bug, Lightbulb } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useFeedback } from "@/hooks/useFeedback";

interface FeedbackDialogProps {
  historyId: string;
  variantIndex: number;
  sseRequestBody: Record<string, unknown>;
  variantScores?: Record<string, unknown>;
  imageUrl?: string;
  originalImageUrl?: string;
  disabled?: boolean;
}

type BugCategory = 'blur' | 'color' | 'identity_loss' | 'aesthetic' | 'other';

export function FeedbackDialog({
  historyId,
  variantIndex,
  sseRequestBody,
  variantScores,
  imageUrl,
  originalImageUrl,
  disabled = false,
}: FeedbackDialogProps) {
  const [open, setOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<'bug' | 'suggestion' | null>(null);
  const [bugCategory, setBugCategory] = useState<BugCategory | ''>('');
  const [description, setDescription] = useState('');
  const { t } = useLanguage();
  const { submitFeedback, isSubmitting } = useFeedback();

  const resetForm = () => {
    setFeedbackType(null);
    setBugCategory('');
    setDescription('');
  };

  const handleSubmit = async () => {
    if (!feedbackType) return;

    const success = await submitFeedback({
      historyId,
      variantIndex,
      feedbackType,
      bugCategory: feedbackType === 'bug' && bugCategory ? bugCategory : undefined,
      description: description.trim() || undefined,
      sseRequestBody,
      variantScores,
      imageUrl,
      originalImageUrl,
    });

    if (success) {
      resetForm();
      setOpen(false);
    }
  };

  const bugCategories: { value: BugCategory; label: string }[] = [
    { value: 'blur', label: t('feedback.bugCategories.blur') },
    { value: 'color', label: t('feedback.bugCategories.color') },
    { value: 'identity_loss', label: t('feedback.bugCategories.identity') },
    { value: 'aesthetic', label: t('feedback.bugCategories.aesthetic') },
    { value: 'other', label: t('feedback.bugCategories.other') },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          disabled={disabled}
          className="flex-shrink-0"
          aria-label={t('feedback.title')}
        >
          <MessageSquare className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" draggableGlass>
        <DialogHeader>
          <DialogTitle>{t('feedback.title')}</DialogTitle>
        </DialogHeader>

        {!feedbackType ? (
          <div className="flex flex-col gap-3 py-4">
            <Button
              variant="outline"
              className="flex items-center gap-3 h-16 justify-start px-4"
              onClick={() => setFeedbackType('bug')}
            >
              <Bug className="w-5 h-5 text-red-500" />
              <div className="text-left">
                <p className="font-medium">{t('feedback.reportBug')}</p>
                <p className="text-xs text-muted-foreground">
                  {t('feedback.bugDescription')}
                </p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-3 h-16 justify-start px-4"
              onClick={() => setFeedbackType('suggestion')}
            >
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <div className="text-left">
                <p className="font-medium">{t('feedback.suggestImprovement')}</p>
                <p className="text-xs text-muted-foreground">
                  {t('feedback.suggestionDescription')}
                </p>
              </div>
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {feedbackType === 'bug' && (
              <div className="space-y-2">
                <Label>{t('feedback.issueCategory')}</Label>
                <Select value={bugCategory} onValueChange={(v) => setBugCategory(v as BugCategory)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('feedback.selectCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    {bugCategories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>
                {feedbackType === 'bug'
                  ? t('feedback.describeIssue')
                  : t('feedback.yourSuggestion')
                }
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  feedbackType === 'bug'
                    ? t('feedback.bugPlaceholder')
                    : t('feedback.suggestionPlaceholder')
                }
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setFeedbackType(null)} disabled={isSubmitting}>
                {t('feedback.back')}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || (feedbackType === 'bug' && !bugCategory)}
              >
                {isSubmitting
                  ? t('feedback.sending')
                  : t('feedback.submit')
                }
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

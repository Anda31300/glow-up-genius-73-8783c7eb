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
  const { language } = useLanguage();
  const { submitFeedback, isSubmitting } = useFeedback();

  const fr = language === 'fr';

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
    { value: 'blur', label: fr ? 'Image floue' : 'Blurry image' },
    { value: 'color', label: fr ? 'Problème de couleurs' : 'Color issue' },
    { value: 'identity_loss', label: fr ? 'Perte d\'identité' : 'Identity loss' },
    { value: 'aesthetic', label: fr ? 'Défaut esthétique' : 'Aesthetic defect' },
    { value: 'other', label: fr ? 'Autre' : 'Other' },
  ];

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          disabled={disabled}
          className="flex-shrink-0"
          aria-label={fr ? 'Feedback' : 'Feedback'}
        >
          <MessageSquare className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{fr ? 'Feedback & Suggestions' : 'Feedback & Suggestions'}</DialogTitle>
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
                <p className="font-medium">{fr ? 'Signaler un Bug' : 'Report a Bug'}</p>
                <p className="text-xs text-muted-foreground">
                  {fr ? 'Image floue, couleurs incorrectes, perte d\'identité...' : 'Blurry image, wrong colors, identity loss...'}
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
                <p className="font-medium">{fr ? 'Proposer une Suggestion' : 'Suggest an Improvement'}</p>
                <p className="text-xs text-muted-foreground">
                  {fr ? 'Idée d\'amélioration, nouvelle fonctionnalité...' : 'Improvement idea, new feature...'}
                </p>
              </div>
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {feedbackType === 'bug' && (
              <div className="space-y-2">
                <Label>{fr ? 'Catégorie du problème' : 'Issue category'}</Label>
                <Select value={bugCategory} onValueChange={(v) => setBugCategory(v as BugCategory)}>
                  <SelectTrigger>
                    <SelectValue placeholder={fr ? 'Sélectionner...' : 'Select...'} />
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
                  ? (fr ? 'Décrivez le problème (optionnel)' : 'Describe the issue (optional)')
                  : (fr ? 'Votre suggestion' : 'Your suggestion')
                }
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  feedbackType === 'bug'
                    ? (fr ? 'Ex: Les yeux ont changé de couleur...' : 'Ex: Eyes changed color...')
                    : (fr ? 'Ex: Ajouter un mode portrait amélioré...' : 'Ex: Add an enhanced portrait mode...')
                }
                rows={3}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setFeedbackType(null)} disabled={isSubmitting}>
                {fr ? 'Retour' : 'Back'}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || (feedbackType === 'bug' && !bugCategory)}
              >
                {isSubmitting
                  ? (fr ? 'Envoi...' : 'Sending...')
                  : (fr ? 'Envoyer' : 'Submit')
                }
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

import { CheckCircle2, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import CharacterLockProgress from "@/components/CharacterLockProgress";
import { useLanguage } from "@/contexts/LanguageContext";

interface CharacterTrainingResultProps {
  characterId: string;
  onTrainMore: () => void;
  onDone: () => void;
}

const CharacterTrainingResult = ({ characterId, onTrainMore, onDone }: CharacterTrainingResultProps) => {
  const { t } = useLanguage();

  return (
    <div className="max-w-md mx-auto space-y-6 animate-fade-in">
      {/* Success header */}
      <div className="flex flex-col items-center gap-3 text-center py-2">
        <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 text-emerald-500" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">
            {t('upload.source.characterTraining.result.title')}
          </h2>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            {t('upload.source.characterTraining.result.subtitle')}
          </p>
        </div>
      </div>

      {/* Per-character progress — full gauges + heatmap + recommendations */}
      <div className="rounded-xl border border-border bg-card p-4">
        <CharacterLockProgress characterId={characterId} showHint compact={false} />
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <Button onClick={onTrainMore} className="w-full" size="lg">
          <RefreshCw className="w-4 h-4 mr-2" />
          {t('upload.source.characterTraining.result.trainMore')}
        </Button>
        <Button onClick={onDone} variant="outline" className="w-full" size="lg">
          <Home className="w-4 h-4 mr-2" />
          {t('upload.source.characterTraining.result.done')}
        </Button>
      </div>
    </div>
  );
};

export default CharacterTrainingResult;

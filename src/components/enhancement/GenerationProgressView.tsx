/**
 * v15.4 V3.1: GenerationProgressView — auto-start generation progress with goals + analysis preview.
 * Extracted from EnhancementFlow inline JSX. Receives `autoStart` as single prop.
 */
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useEnhancement } from "@/contexts/EnhancementContext";

interface GenerationProgressViewProps {
  autoStart: boolean;
}

export const GenerationProgressView = ({ autoStart }: GenerationProgressViewProps) => {
  const {
    enhancedImages, currentIterationFocus, enhancing,
    generationProgress, generationMessage, analysisPreview, t,
  } = useEnhancement();

  if (!autoStart || enhancedImages.length > 0) return null;

  return (
    <div className="space-y-4">
      {currentIterationFocus && currentIterationFocus.length > 0 && (enhancing || generationProgress) && (
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <h4 className="font-semibold mb-4 text-center">🎯 {t('enhancement.targetImprovements')}</h4>
          <ul className="space-y-3">
            {currentIterationFocus.map(goal => (
              <li key={goal.factor} className="flex items-start gap-3 p-3 bg-background/50 rounded-lg">
                <span className={goal.priority === 'critical' ? 'text-red-500' : 'text-yellow-500'}>
                  {goal.priority === 'critical' ? '🚨' : '⚡'}
                </span>
                <div className="flex-1">
                  <div className="font-semibold">{goal.label}</div>
                  <div className="text-sm text-muted-foreground">{goal.current.toFixed(1)} → {goal.goal.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground italic mt-1">{goal.description}</div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {(enhancing || generationProgress) && (
        <Card className="p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t('enhancement.generating')}</span>
          </div>
          {generationProgress && (
            <div className="space-y-2 mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{generationMessage || t('enhancement.generatingProgress')}</span>
                <span className="font-semibold text-primary">{generationProgress.current}/{generationProgress.total}</span>
              </div>
              <Progress value={(generationProgress.current / generationProgress.total) * 100} className="h-2" />
              {generationProgress.current === 0 && generationMessage && (
                <p className="text-xs text-center text-muted-foreground italic">{generationMessage}</p>
              )}
              {/* v14.5 C.5: Analysis preview during generation */}
              {analysisPreview && (
                <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted/20 rounded">
                  <span className="font-medium">AI Analysis: </span>
                  {analysisPreview.skin_tone && <span>Skin: {String(analysisPreview.skin_tone)}</span>}
                  {analysisPreview.lighting_type && <span> &bull; Light: {String(analysisPreview.lighting_type)}</span>}
                  {analysisPreview.environment_type && <span> &bull; Env: {String(analysisPreview.environment_type)}</span>}
                </div>
              )}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

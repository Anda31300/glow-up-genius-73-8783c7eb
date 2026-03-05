/**
 * v16.2: GenerationProgressView — "Scanner d'Expert" progress with stage labels.
 * A7: Perceived speed — stage labels, dynamic percentage
 * A8: Accessibility — aria-live, role=progressbar, aria-busy
 */
import { memo } from "react";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useEnhancement } from "@/contexts/EnhancementContext";

interface GenerationProgressViewProps {
  autoStart: boolean;
}

/** Map backend stage keywords to icons for the "Scanner d'Expert" UI */
const STAGE_ICONS: Record<string, string> = {
  'initializ': '🔬',
  'analyse': '🔬',
  'analysis': '🔬',
  'biom': '🔬',
  'canevas': '📐',
  'canvas': '📐',
  'padding': '📐',
  'smart': '📐',
  'comput': '📐',
  'calcul': '📐',
  'génération': '🎨',
  'generation': '🎨',
  'sublim': '🎨',
  'upscal': '📐',
  'hd': '📐',
  'scoring': '📊',
  'évaluation': '📊',
  'notation': '📊',
  'quantum': '📊',
  'complet': '✅',
  'finalis': '✅',
};

function getStageLabelIcon(label: string): string {
  const lower = label.toLowerCase();
  for (const [keyword, icon] of Object.entries(STAGE_ICONS)) {
    if (lower.includes(keyword)) return icon;
  }
  return '⚙️';
}

export const GenerationProgressView = memo(({ autoStart }: GenerationProgressViewProps) => {
  const {
    enhancedImages, currentIterationFocus, enhancing,
    generationProgress, generationMessage, stageLabel, analysisPreview, t,
  } = useEnhancement();

  if (!autoStart || enhancedImages.length > 0) return null;

  const progressValue = generationProgress
    ? Math.round((generationProgress.current / generationProgress.total) * 100)
    : 0;

  const stageLabelIcon = stageLabel ? getStageLabelIcon(stageLabel) : '';

  return (
    <div className="space-y-4" aria-busy={enhancing} role="region" aria-label={t('enhancement.generating')}>
      {currentIterationFocus && currentIterationFocus.length > 0 && (enhancing || generationProgress) && (
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <h4 className="font-semibold mb-4 text-center">🎯 {t('enhancement.targetImprovements')}</h4>
          <ol className="space-y-3" aria-label={t('enhancement.targetImprovements')}>
            {currentIterationFocus.map(goal => (
              <li key={goal.factor} className="flex items-start gap-3 p-3 bg-background/50 rounded-lg">
                <span className={goal.priority === 'critical' ? 'text-error' : 'text-warning'} aria-hidden="true">
                  {goal.priority === 'critical' ? '🚨' : '⚡'}
                </span>
                <div className="flex-1">
                  <div className="font-semibold">{goal.label}</div>
                  <div className="text-sm text-muted-foreground">{goal.current.toFixed(1)} → {goal.goal.toFixed(1)}</div>
                  <div className="text-xs text-muted-foreground italic mt-1">{goal.description}</div>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {(enhancing || generationProgress) && (
        <Card className="p-6 text-center space-y-4">
          {/* v16.2: Scanner d'Expert — stage label with dynamic icon */}
          {stageLabel ? (
            <div className="flex items-center justify-center gap-2" aria-live="polite">
              <span className="text-xl" aria-hidden="true">{stageLabelIcon}</span>
              <span className="font-bold text-foreground">{stageLabel}</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2" aria-live="polite">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t('enhancement.generating')}</span>
            </div>
          )}
          {generationProgress && (
            <div className="space-y-2 mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground" aria-live="polite">{generationMessage || t('enhancement.generatingProgress')}</span>
                <span className="font-semibold text-primary">{generationProgress.current}/{generationProgress.total}</span>
              </div>
              <Progress
                value={progressValue}
                className="h-2"
                aria-label={t('enhancement.generating')}
                aria-valuenow={progressValue}
                aria-valuemin={0}
                aria-valuemax={100}
              />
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
});

GenerationProgressView.displayName = 'GenerationProgressView';

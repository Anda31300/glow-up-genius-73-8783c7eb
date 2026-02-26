/**
 * v15.4 V3.1: ModeBanner — displays applied enhancement mode.
 * Extracted from EnhancementFlow inline JSX.
 */
import { Card } from "@/components/ui/card";
import { useEnhancement } from "@/contexts/EnhancementContext";

export const ModeBanner = () => {
  const { enhancementMode, autoModeInfo, language } = useEnhancement();

  // v15.4: Only show banner for actual mode display, not just expertReasoning storage
  const hasAutoMode = autoModeInfo && autoModeInfo.chosenMode;

  if (!enhancementMode && !hasAutoMode) return null;

  return (
    <Card className="p-4 bg-primary/5 border-primary/20">
      <div className="flex items-center gap-2 text-sm">
        <span className="font-semibold">
          {language === 'fr' ? 'Mode appliqué' : 'Applied Mode'}:
        </span>
        {hasAutoMode ? (
          <div className="flex flex-col gap-1">
            <span className="font-medium text-primary">
              AUTO → {(autoModeInfo.chosenMode as string)?.toUpperCase()}
            </span>
            {autoModeInfo.reasoning && (
              <span className="text-xs text-muted-foreground">{String(autoModeInfo.reasoning)}</span>
            )}
          </div>
        ) : (
          <span className="font-medium text-primary">{enhancementMode?.toUpperCase()}</span>
        )}
      </div>
    </Card>
  );
};

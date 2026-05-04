import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { SplitSquareHorizontal } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  trigger?: React.ReactNode;
  isFullscreen?: boolean;
}

export const BeforeAfterSlider = ({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  trigger,
  isFullscreen,
}: BeforeAfterSliderProps) => {
  const { t } = useLanguage();
  const [sliderValue, setSliderValue] = useState([50]);
  const resolvedBeforeAlt = beforeAlt || "Original";
  const resolvedAfterAlt = afterAlt || t('compare.enhanced');

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <button
            className="absolute top-2 right-12 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors z-10"
            title={t('compare.compareTitle')}
            aria-label={t('compare.compareTitle')}
          >
            <SplitSquareHorizontal className="w-5 h-5 text-white" />
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-black/95">
        <VisuallyHidden>
          <DialogTitle>{t('compare.dialogTitle')}</DialogTitle>
        </VisuallyHidden>

        <div className="relative w-full h-full flex flex-col items-center justify-center p-4 gap-4">
          {/* Container de comparaison */}
          <div className="relative w-full max-w-4xl aspect-square overflow-hidden rounded-lg">
            {/* Image AFTER (arrière-plan complet) */}
            <img
              src={afterSrc}
              alt={resolvedAfterAlt}
              decoding="async"
              className="absolute inset-0 w-full h-full object-contain"
            />

            {/* Image BEFORE (clip-path dynamique) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                clipPath: `inset(0 ${100 - sliderValue[0]}% 0 0)`
              }}
            >
              <img
                src={beforeSrc}
                alt={resolvedBeforeAlt}
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Ligne de séparation verticale */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg z-10"
              style={{ left: `${sliderValue[0]}%` }}
            >
              {/* Handle central */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 bg-background ring-2 ring-border rounded-full shadow-lg flex items-center justify-center">
                <div className="flex gap-0.5">
                  <div className="w-0.5 h-4 bg-white/30 rounded-full" />
                  <div className="w-0.5 h-4 bg-white/30 rounded-full" />
                </div>
              </div>
            </div>

            {/* Labels */}
            <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1.5 rounded-full text-sm font-medium">
              {t('compare.before')}
            </div>
            <div className="absolute top-4 right-4 bg-primary/90 text-white px-3 py-1.5 rounded-full text-sm font-medium">
              {t('compare.after')}
            </div>
          </div>

          {/* Slider control */}
          <div className="w-full max-w-4xl px-4">
            <Slider
              value={sliderValue}
              onValueChange={setSliderValue}
              max={100}
              min={0}
              step={1}
              className="w-full"
              aria-label="Photo comparison slider"
            />
            <p className="text-center text-white/60 text-sm mt-2">
              {t('compare.slideToCompare')}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

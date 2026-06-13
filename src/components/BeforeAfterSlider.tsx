import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { SplitSquareHorizontal } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useImageNaturalRatio } from "@/hooks/useImageNaturalRatio";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  trigger?: React.ReactNode;
  isFullscreen?: boolean;
  inline?: boolean;
}

const ComparisonUI = ({
  beforeSrc,
  afterSrc,
  resolvedBeforeAlt,
  resolvedAfterAlt,
  sliderValue,
  setSliderValue,
  t,
  dark,
}: {
  beforeSrc: string;
  afterSrc: string;
  resolvedBeforeAlt: string;
  resolvedAfterAlt: string;
  sliderValue: number[];
  setSliderValue: (v: number[]) => void;
  t: (k: string) => string;
  dark?: boolean;
}) => {
  // Container uses the BEFORE image's ratio: beforeSrc is a permanent Supabase
  // Storage URL (never expires). afterSrc can be a temporary provider URL
  // (Replicate/FAL) — using it caused null fallback when expired → square crop.
  const afterRatio = useImageNaturalRatio(beforeSrc);
  return (
  <div className={`flex flex-col items-center gap-4 ${dark ? 'p-4' : 'w-full'}`}>
    <div
      className={`relative w-full ${dark ? 'max-w-4xl' : ''} mx-auto overflow-hidden rounded-lg`}
      style={{
        aspectRatio: afterRatio ?? 1,
        ...(afterRatio && afterRatio < 1 ? { maxWidth: `calc(70vh * ${afterRatio})` } : {}),
      }}
    >
      <img
        src={afterSrc}
        alt={resolvedAfterAlt}
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderValue[0]}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={resolvedBeforeAlt}
          decoding="async"
          className="w-full h-full object-cover"
        />
      </div>
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg z-10"
        style={{ left: `${sliderValue[0]}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 bg-background ring-2 ring-border rounded-full shadow-lg flex items-center justify-center">
          <div className="flex gap-0.5">
            <div className="w-0.5 h-4 bg-foreground/30 rounded-full" />
            <div className="w-0.5 h-4 bg-foreground/30 rounded-full" />
          </div>
        </div>
      </div>
      <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-sm font-medium ${dark ? 'bg-black/70 text-white' : 'bg-black/60 text-white'}`}>
        {t('compare.before')}
      </div>
      <div className="absolute top-4 right-4 bg-primary/90 text-white px-3 py-1.5 rounded-full text-sm font-medium">
        {t('compare.after')}
      </div>
    </div>
    <div className={`w-full ${dark ? 'max-w-4xl px-4' : ''}`}>
      <Slider
        value={sliderValue}
        onValueChange={setSliderValue}
        max={100}
        min={0}
        step={1}
        className="w-full"
        aria-label="Photo comparison slider"
      />
      <p className={`text-center text-sm mt-2 ${dark ? 'text-white/60' : 'text-muted-foreground'}`}>
        {t('compare.slideToCompare')}
      </p>
    </div>
  </div>
  );
};

export const BeforeAfterSlider = ({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  trigger,
  inline,
}: BeforeAfterSliderProps) => {
  const { t } = useLanguage();
  const [sliderValue, setSliderValue] = useState([50]);
  const resolvedBeforeAlt = beforeAlt || "Original";
  const resolvedAfterAlt = afterAlt || t('compare.enhanced');

  if (inline) {
    return (
      <ComparisonUI
        beforeSrc={beforeSrc}
        afterSrc={afterSrc}
        resolvedBeforeAlt={resolvedBeforeAlt}
        resolvedAfterAlt={resolvedAfterAlt}
        sliderValue={sliderValue}
        setSliderValue={setSliderValue}
        t={t}
        dark={false}
      />
    );
  }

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
          <ComparisonUI
            beforeSrc={beforeSrc}
            afterSrc={afterSrc}
            resolvedBeforeAlt={resolvedBeforeAlt}
            resolvedAfterAlt={resolvedAfterAlt}
            sliderValue={sliderValue}
            setSliderValue={setSliderValue}
            t={t}
            dark={true}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

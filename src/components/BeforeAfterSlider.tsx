import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { SplitSquareHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useState, useRef, useCallback } from "react";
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
  t,
  dark,
}: {
  beforeSrc: string;
  afterSrc: string;
  resolvedBeforeAlt: string;
  resolvedAfterAlt: string;
  t: (k: string) => string;
  dark?: boolean;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const [split, setSplit] = useState(50);

  // After image is the geometric ground truth: container shaped to after's natural
  // BEFORE is the permanent Supabase Storage URL (never expires) — ground truth for
  // container ratio. AFTER is a temporary provider URL (Replicate/FAL) that may
  // return null before load or after expiry; used only as fallback.
  const afterRatio = useImageNaturalRatio(afterSrc);
  const beforeRatio = useImageNaturalRatio(beforeSrc);
  // Use the most-portrait ratio as container so both images always fill the container
  // height exactly — no vertical overflow on either side → objectPosition: top aligns
  // both images at the same y-anchor regardless of subtle ratio differences.
  const imageRatio = beforeRatio !== null && afterRatio !== null
    ? Math.min(beforeRatio, afterRatio)
    : (beforeRatio ?? afterRatio);

  const computeSplit = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setSplit(Math.min(Math.max(((clientX - rect.left) / rect.width) * 100, 5), 95));
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    isDragging.current = true;
    containerRef.current?.setPointerCapture(e.pointerId);
    computeSplit(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    computeSplit(e.clientX);
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${dark ? 'max-w-4xl' : ''} mx-auto overflow-hidden rounded-lg select-none cursor-col-resize`}
      style={{
        aspectRatio: imageRatio ?? 1,
        ...(imageRatio && imageRatio < 1 ? { maxWidth: `calc(70vh * ${imageRatio})` } : {}),
        touchAction: 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      role="slider"
      aria-label="Before/after comparison"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(split)}
    >
      {/* ALIGNMENT INVARIANT: objectPosition MUST be identical on Before and After.
          Any mismatch shifts the two layers at the split line.
          Only clipPath may differ between the two images. */}

      {/* Before — full background */}
      <img
        src={beforeSrc}
        alt={resolvedBeforeAlt}
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectPosition: 'center top' }}
        draggable={false}
      />

      {/* After — clipped to right of split */}
      <img
        src={afterSrc}
        alt={resolvedAfterAlt}
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          objectPosition: 'center top',
          clipPath: `inset(0 0 0 ${split}%)`,
        }}
        draggable={false}
      />

      {/* Split line */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg z-10 pointer-events-none"
        style={{ left: `${split}%`, transform: 'translateX(-50%)' }}
      />

      {/* Handle */}
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 pointer-events-none"
        style={{ left: `${split}%` }}
      >
        <div className="w-11 h-11 bg-background ring-2 ring-border rounded-full shadow-lg flex items-center justify-center gap-0.5">
          <ChevronLeft className="w-3.5 h-3.5 text-foreground/70" strokeWidth={2.5} />
          <ChevronRight className="w-3.5 h-3.5 text-foreground/70" strokeWidth={2.5} />
        </div>
      </div>

      {/* Labels */}
      <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-sm font-medium pointer-events-none ${dark ? 'bg-black/70 text-white' : 'bg-black/60 text-white'}`}>
        {t('compare.before')}
      </div>
      <div className="absolute top-4 right-4 bg-primary/90 text-white px-3 py-1.5 rounded-full text-sm font-medium pointer-events-none">
        {t('compare.after')}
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
  const resolvedBeforeAlt = beforeAlt || "Original";
  const resolvedAfterAlt = afterAlt || t('compare.enhanced');

  if (inline) {
    return (
      <ComparisonUI
        beforeSrc={beforeSrc}
        afterSrc={afterSrc}
        resolvedBeforeAlt={resolvedBeforeAlt}
        resolvedAfterAlt={resolvedAfterAlt}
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
        <div className="relative w-full h-full flex items-center justify-center p-4">
          <ComparisonUI
            beforeSrc={beforeSrc}
            afterSrc={afterSrc}
            resolvedBeforeAlt={resolvedBeforeAlt}
            resolvedAfterAlt={resolvedAfterAlt}
            t={t}
            dark={true}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

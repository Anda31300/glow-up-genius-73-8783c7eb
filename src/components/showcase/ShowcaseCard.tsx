import { useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ShowcaseExample } from '@/lib/heroShowcaseData';
import { useImageNaturalRatio } from '@/hooks/useImageNaturalRatio';
import { useLiquidGlass } from '@/hooks/useLiquidGlass';
import ShowcaseCriteriaRow from './ShowcaseCriteriaRow';

const TECHNICIAN_DISPLAY: Record<string, string> = {
  'Le Sculpteur': 'Sculptor',
  'Le Coloriste': 'Colorist',
  "L'Opticien": 'Optician',
  'Le Restaurateur': 'Restorer',
};

function normalizeModelLabel(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const s = raw.replace(/\s*\([^)]*\)/g, '').trim();    // strip "(replicate)" etc.
  const clean = s.split('/').pop()?.trim() ?? s;          // strip "google/" "fal/" etc.
  if (/banana[-.\s]?pro|banana[-.\s]?2/i.test(clean)) return 'Nano Banana 2';
  if (/nano[-.\s]?banana|banana/i.test(clean))         return 'Nano Banana';
  if (/flux/i.test(clean))                              return 'Flux';
  return clean;
}

const ScoreBadge = ({
  score,
  label,
  variant,
}: {
  score: number;
  label: string;
  variant: 'before' | 'after';
}) => (
  <div
    className={`flex flex-col items-center justify-center w-[52px] h-[52px] rounded-xl shadow-md ${
      variant === 'after'
        ? 'bg-primary shadow-[0_2px_18px_hsl(var(--primary)/0.55)]'
        : 'bg-[#1c1c1e]/85 backdrop-blur-sm'
    }`}
  >
    <div className="flex items-end leading-none" style={{ gap: '4px', marginLeft: '-3px' }}>
      <span className="text-[17px] font-extrabold text-white leading-none tracking-tight">
        {typeof score === 'number' && !Number.isInteger(score) ? score.toFixed(1) : score}
      </span>
      <span className="text-[7px] font-semibold text-white/50 leading-none" style={{ marginBottom: '2px', marginLeft: '1px' }}>
        /10
      </span>
    </div>
    <span className="text-[7.5px] font-bold tracking-[0.14em] text-white/55 mt-1 uppercase">
      {label}
    </span>
  </div>
);

const ShowcaseCard = ({ example, isAnimating = false }: { example: ShowcaseExample; isAnimating?: boolean }) => {
  const [split, setSplit] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging   = useRef(false);

  // TRUE Liquid Glass on the criteria panel (desktop pointer-fine only; hook
  // self-gates). The fold moves it via transform = position-only, zero filter
  // cost. Base look + Safari/Firefox fallback = .showcase-criteria-glass.
  const criteriaGlassRef = useRef<HTMLDivElement>(null);
  // showcaseWow: this panel sits over the photo — the best surface to show
  // the reference-style curved refraction + prism rim.
  useLiquidGlass(criteriaGlassRef, 'showcaseWow');

  // Aligned shared crop (marketing surface — no letterbox): the outer 3/4 frame
  // is the RWD ground truth (dvh-clamp sizing depends on it — do NOT make it
  // dynamic again, see 7fd7c72f). When before/after natural ratios differ
  // (master-canvas / outpainted afters), a direct per-image object-cover would
  // drift the two layers — so both render inside ONE inner box at the
  // most-portrait of the two ratios (both fill it exactly, 'center 15%' anchors
  // identically → aligned), and that shared box COVERS the frame: overflow is
  // cropped, never letterboxed. A small honest crop beats a black void here.
  // Same-ratio pairs (all curated examples) keep the exact full-frame render.
  const beforeRatio = useImageNaturalRatio(example.beforeImage);
  const afterRatio  = useImageNaturalRatio(example.afterImage);
  const ratiosDiffer =
    beforeRatio !== null && afterRatio !== null &&
    Math.abs(beforeRatio - afterRatio) / Math.min(beforeRatio, afterRatio) > 0.02;
  const pairRatio = ratiosDiffer ? Math.min(beforeRatio, afterRatio) : null;
  const FRAME_RATIO = 3 / 4;
  // Cover placement: wider-than-frame pair → fill height, center horizontally;
  // taller-than-frame pair → fill width, bias crop toward the top (faces),
  // matching the fold animation's 'center 15%' anchor.
  const innerCoverStyle: React.CSSProperties | undefined =
    pairRatio === null ? undefined :
    pairRatio >= FRAME_RATIO
      ? { aspectRatio: pairRatio, height: '100%', left: '50%', transform: 'translateX(-50%)' }
      : { aspectRatio: pairRatio, width: '100%', top: '15%', transform: 'translateY(-15%)' };

  const computeSplit = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setSplit(Math.min(Math.max(((clientX - rect.left) / rect.width) * 100, 5), 95));
  }, []);

  const onPointerDown  = (e: React.PointerEvent) => {
    e.preventDefault();
    isDragging.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    computeSplit(e.clientX);
  };
  const onPointerMove  = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    e.preventDefault();
    computeSplit(e.clientX);
  };
  const onPointerUp    = () => { isDragging.current = false; };

  return (
    /* No backing sheets here — they live in HeroShowcaseCarousel */
    <div
      className="relative z-10 bg-white rounded-2xl shadow-[0_12px_48px_rgba(0,0,0,0.13)] overflow-hidden"
      data-showcase-card
    >
      {/* Before/after image area — outer 3/4 frame (RWD ground truth) */}
      <div
        className="relative w-full overflow-hidden select-none cursor-col-resize"
        style={{ aspectRatio: '3/4', touchAction: 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* Inner comparison box — full frame when ratios match (curated pairs);
            when they differ, the shared most-portrait box COVERS the frame
            (overflow cropped identically for both layers → aligned, no bars). */}
        <div
          ref={containerRef}
          className={pairRatio === null ? 'absolute inset-0' : 'absolute overflow-hidden'}
          style={innerCoverStyle}
        >
          {/* Before — objectPosition MUST be identical to After: any difference
              shifts the two layers against each other at the slider line */}
          <img
            src={example.beforeImage}
            alt="Before enhancement"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: 'center 15%' }}
            draggable={false}
          />

          {/* After — clipped to right of split (clip-path = no zoom, same box) */}
          <img
            src={example.afterImage}
            alt="After enhancement"
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              objectPosition: 'center 15%',
              clipPath: `inset(0 0 0 ${split}%)`,
            }}
            draggable={false}
          />

          {/* Split line */}
          <div
            className="absolute top-0 bottom-0 w-[1.5px] bg-white/75 pointer-events-none"
            style={{ left: `${split}%`, transform: 'translateX(-50%)' }}
          />

          {/* Handle */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none"
            style={{ left: `${split}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-white shadow-[0_2px_14px_rgba(0,0,0,0.20)] flex items-center justify-center">
              <ChevronLeft  className="w-3 h-3 text-foreground/50" strokeWidth={2.5} />
              <ChevronRight className="w-3 h-3 text-foreground/50" strokeWidth={2.5} />
            </div>
          </div>
        </div>

        {/* Score badges */}
        <div className="absolute top-3 left-3 pointer-events-none">
          <ScoreBadge score={example.beforeScore} label="BEFORE" variant="before" />
        </div>
        <div className="absolute top-3 right-3 pointer-events-none">
          <ScoreBadge score={example.afterScore} label="AFTER" variant="after" />
        </div>

        {/* Mode / model overlay — centered top, stacked pills */}
        {(example.renderMode || example.modelDisplayName || example.model) && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center gap-[3px]">
            {example.renderMode && (
              <span className={`px-2 py-[2px] rounded-full text-[7px] font-bold tracking-[0.08em] uppercase whitespace-nowrap ${
                example.renderMode === 'faithful'
                  ? 'bg-blue-500/80 text-white'
                  : 'bg-primary/80 text-white'
              }`}>
                {example.renderMode === 'faithful'
                  ? `Pro Retouch${example.technicianName ? ` | ${TECHNICIAN_DISPLAY[example.technicianName] ?? example.technicianName}` : ''}`
                  : 'Magic Transform'}
              </span>
            )}
            {(example.modelDisplayName || example.model) && (
              <span className="px-2 py-[2px] rounded-full bg-[#1c1c1e]/75 text-white/85 text-[7px] font-semibold tracking-[0.08em] whitespace-nowrap">
                {normalizeModelLabel(example.modelDisplayName ?? example.model)}
              </span>
            )}
          </div>
        )}

        {/* Criteria glass overlay — flush to image bottom edge.
            TRUE Liquid Glass: useLiquidGlass injects the SVG refraction via
            inline backdrop-filter (wins over the class base). Do NOT put
            backdrop-filter back in this style prop — React re-renders would
            overwrite the vendor's filter on every split drag / fold. */}
        <div
          ref={criteriaGlassRef}
          className="showcase-criteria-glass absolute left-0 right-0 pointer-events-none w-full"
          data-criteria-overlay
          style={{
            bottom:              '-2px',
            transform:           isAnimating ? 'translateY(110%)' : 'translateY(0)',
            transition:          'transform 400ms cubic-bezier(0.4, 0, 0.2, 1)',
            willChange:          'transform',
          }}
        >
          <ShowcaseCriteriaRow criteria={example.criteria} />
        </div>
      </div>
    </div>
  );
};

export default ShowcaseCard;

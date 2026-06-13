import { useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ShowcaseExample } from '@/lib/heroShowcaseData';
import ShowcaseCriteriaRow from './ShowcaseCriteriaRow';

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
        ? 'bg-primary shadow-[0_2px_16px_hsl(var(--primary)/0.50)]'
        : 'bg-[#1a1a1a]'
    }`}
  >
    <span className="text-[22px] font-extrabold text-white leading-none tracking-tight">
      {score}
    </span>
    <span className="text-[8px] font-bold tracking-[0.12em] text-white/60 mt-0.5 uppercase">
      {label}
    </span>
  </div>
);

const ShowcaseCard = ({ example }: { example: ShowcaseExample }) => {
  const [split, setSplit] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const computeSplit = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.min(Math.max(((clientX - rect.left) / rect.width) * 100, 5), 95);
    setSplit(pct);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    computeSplit(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (isDragging.current) computeSplit(e.clientX);
  };
  const onPointerUp = () => { isDragging.current = false; };

  return (
    <div className="relative">
      {/* Backing card 2 — deeper, bottom-right */}
      <div
        className="absolute inset-0 rounded-2xl"
        style={{
          transform: 'translateX(18px) translateY(10px) rotate(6deg)',
          zIndex: 0,
          background: 'rgba(255, 155, 140, 0.55)',
        }}
      />
      {/* Backing card 1 — lighter, top-right */}
      <div
        className="absolute inset-0 rounded-2xl"
        style={{
          transform: 'translateX(10px) translateY(-5px) rotate(3deg)',
          zIndex: 1,
          background: 'rgba(255, 110, 97, 0.35)',
        }}
      />

      {/* Main card */}
      <div className="relative z-10 bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.14)] overflow-hidden">

        {/* Image area — landscape crop of portrait photo */}
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden select-none cursor-col-resize"
          style={{ height: '220px' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* Before */}
          <img
            src={example.beforeImage}
            alt="Before"
            className="absolute inset-0 w-full h-full object-cover object-top"
            draggable={false}
          />
          {/* After — clipped from the right */}
          <img
            src={example.afterImage}
            alt="After"
            className="absolute inset-0 w-full h-full object-cover object-top"
            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
            draggable={false}
          />

          {/* Vertical divider line */}
          <div
            className="absolute top-0 bottom-0 w-px bg-white/80"
            style={{ left: `${split}%`, transform: 'translateX(-50%)' }}
          />

          {/* Slider handle */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
            style={{ left: `${split}%` }}
          >
            <div className="w-9 h-9 rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.22)] flex items-center justify-center gap-px pointer-events-none">
              <ChevronLeft className="w-3.5 h-3.5 text-foreground/50" strokeWidth={2.5} />
              <ChevronRight className="w-3.5 h-3.5 text-foreground/50" strokeWidth={2.5} />
            </div>
          </div>

          {/* Score badges */}
          <div className="absolute top-3 left-3 pointer-events-none">
            <ScoreBadge score={example.beforeScore} label="BEFORE" variant="before" />
          </div>
          <div className="absolute top-3 right-3 pointer-events-none">
            <ScoreBadge score={example.afterScore} label="AFTER" variant="after" />
          </div>
        </div>

        {/* Criteria row */}
        <div className="border-t border-black/[0.06]">
          <ShowcaseCriteriaRow criteria={example.criteria} />
        </div>
      </div>
    </div>
  );
};

export default ShowcaseCard;

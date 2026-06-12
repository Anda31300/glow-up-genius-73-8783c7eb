import { Scan, Sun, Sparkles, Crosshair, Palette, Image, User, Zap, Layout, Monitor } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ShowcaseCriterion } from '@/lib/heroShowcaseData';

const ICONS: Record<string, LucideIcon> = {
  Sparkles, Crosshair, Sun, Scan, Palette, Image, User, Zap, Layout, Monitor,
};

const ShowcaseCriteriaRow = ({ criteria }: { criteria: ShowcaseCriterion[] }) => (
  <div className="grid grid-cols-2 w-full">
    {criteria.slice(0, 4).map((c, i) => {
      const Icon   = ICONS[c.icon] ?? Sparkles;
      const pts    = typeof c.gainPts === 'number' ? c.gainPts.toFixed(1).replace('.0', '') : '—';
      const suffix = c.gainPts === 1.0 ? 'pt' : 'pts';
      const border = [
        i === 1 && 'border-l border-black/[0.08]',
        i === 2 && 'border-t border-black/[0.08]',
        i === 3 && 'border-t border-l border-black/[0.08]',
      ].filter(Boolean).join(' ');

      return (
        <div key={c.key} className={`flex items-center gap-2 px-3 py-2.5 min-w-0 ${border}`}>
          <Icon className="w-3.5 h-3.5 shrink-0 text-foreground/35" strokeWidth={1.6} />
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="text-[9.5px] font-semibold text-foreground/50 leading-none truncate uppercase tracking-[0.06em]">
              {c.label}
            </div>
            <div className="text-[12px] font-bold text-primary leading-none mt-[3px]">
              +{pts}&thinsp;{suffix}
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

export default ShowcaseCriteriaRow;

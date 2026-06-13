import { Scan, Sun, Sparkles, Crosshair, Palette, Layers, Heart, Activity, Eye, Camera } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ShowcaseCriterion } from '@/lib/heroShowcaseData';

const ICONS: Record<string, LucideIcon> = {
  osteological: Scan,
  lighting:     Sun,
  visual_pop:   Sparkles,
  sharpness:    Crosshair,
  color_harmony: Palette,
  depth:        Layers,
  mood:         Heart,
  exposure:     Activity,
  composition:  Eye,
  color_grade:  Palette,
  identity:     Camera,
};

const ShowcaseCriteriaRow = ({ criteria }: { criteria: ShowcaseCriterion[] }) => (
  <div className="flex items-stretch divide-x divide-black/[0.06] bg-white">
    {criteria.map((c) => {
      const Icon = ICONS[c.key] ?? Sparkles;
      const pts = c.gainPts === 1.0 ? '1' : c.gainPts.toFixed(1);
      const suffix = c.gainPts === 1.0 ? 'pt' : 'pts';
      return (
        <div key={c.key} className="flex flex-1 items-center gap-2 px-2.5 py-2.5">
          <Icon className="w-4 h-4 shrink-0 text-foreground/40" strokeWidth={1.6} />
          <div className="min-w-0">
            <div className="text-[10px] font-medium text-foreground/55 leading-tight truncate">
              {c.label}
            </div>
            <div className="text-[12px] font-bold text-primary leading-tight">
              +{pts} {suffix}
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

export default ShowcaseCriteriaRow;

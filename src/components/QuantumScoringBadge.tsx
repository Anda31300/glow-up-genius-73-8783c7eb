/**
 * QuantumScoringBadge — v18.0
 * Animated trust badge displayed when 16-criteria quantum scoring is active.
 * All colors via CSS vars — no hardcoded hex/rgba.
 */

interface QuantumScoringBadgeProps {
  /** Show the badge only when quantum scoring was used */
  isQuantum?: boolean;
}

export const QuantumScoringBadge = ({ isQuantum }: QuantumScoringBadgeProps) => {
  if (!isQuantum) return null;

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-[10px] font-semibold tracking-wide select-none">
      {/* Pulsing dot */}
      <span className="relative flex h-1.5 w-1.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
      </span>
      ✦ Quantum 16
    </div>
  );
};

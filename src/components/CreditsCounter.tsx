import React from 'react';
import { Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCredits } from '@/hooks/useCredits';
import { cn } from '@/lib/utils';

interface CreditsCounterProps {
  className?: string;
}

const CreditsCounter = React.memo(({ className }: CreditsCounterProps) => {
  const { credits, isAdmin, loading } = useCredits();
  const navigate = useNavigate();

  if (loading || credits === null) {
    return null;
  }

  return (
    <button
      onClick={() => navigate('/plans')}
      className={cn(
        "flex items-center gap-2 px-3 py-1.5 rounded-full",
        "bg-primary/10 border border-primary/20",
        "hover:bg-primary/20 transition-all duration-200",
        "animate-fade-in",
        className
      )}
    >
      <Zap className="w-4 h-4 text-primary" />
      <span className="text-sm font-semibold text-primary">
        {isAdmin ? '∞' : credits}
      </span>
    </button>
  );
});

CreditsCounter.displayName = 'CreditsCounter';

export default CreditsCounter;

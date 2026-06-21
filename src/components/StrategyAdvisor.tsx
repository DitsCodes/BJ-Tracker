import type { StrategyResult } from '../logic/handCalculator';

interface StrategyAdvisorProps {
  recommendation: StrategyResult | null;
  trueCount: number;
  label?: string;
  compact?: boolean;
  highlighted?: boolean;
}

export function StrategyAdvisor({
  recommendation,
  trueCount,
  label,
  compact = false,
  highlighted = false,
}: StrategyAdvisorProps) {
  if (!recommendation) return null;

  return (
    <div
      className={`strategy-advisor ${compact ? 'compact' : ''} ${highlighted ? 'highlighted' : ''}`}
    >
      {label && <div className="advice-hand-label">{label}</div>}
      <div className="advice-label">Recommended Play</div>
      <div className={`advice-action ${recommendation.isDeviation ? 'deviation' : ''}`}>
        {recommendation.displayAction}
      </div>
      {recommendation.isDeviation ? (
        <div className="advice-reason">
          TC Deviation: {recommendation.deviationDescription}
        </div>
      ) : (
        <div className="advice-reason">
          Basic Strategy &middot; TC: {trueCount >= 0 ? '+' : ''}{trueCount}
        </div>
      )}
    </div>
  );
}

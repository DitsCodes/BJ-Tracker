import type { StrategyResult } from '../logic/handCalculator';

interface StrategyAdvisorProps {
  recommendation: StrategyResult | null;
  trueCount: number;
}

export function StrategyAdvisor({ recommendation, trueCount }: StrategyAdvisorProps) {
  if (!recommendation) return null;

  return (
    <div className="strategy-advisor">
      <div className="advice-label">Recommended Play</div>
      <div className={`advice-action ${recommendation.isDeviation ? 'deviation' : ''}`}>
        {recommendation.displayAction}
      </div>
      {recommendation.isDeviation && (
        <div className="advice-reason">
          TC Deviation: {recommendation.deviationDescription}
        </div>
      )}
      {!recommendation.isDeviation && (
        <div className="advice-reason">
          Basic Strategy &middot; TC: {trueCount >= 0 ? '+' : ''}{trueCount}
        </div>
      )}
    </div>
  );
}

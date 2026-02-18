interface CountDisplayProps {
  runningCount: number;
  trueCount: number;
}

export function CountDisplay({ runningCount, trueCount }: CountDisplayProps) {
  const rcClass = runningCount > 0 ? 'positive' : runningCount < 0 ? 'negative' : '';
  const tcClass = trueCount > 0 ? 'positive' : trueCount < 0 ? 'negative' : '';

  return (
    <div className="count-display">
      <div className="count-badge">
        <span className="label">RC</span>
        <span className={`value ${rcClass}`}>
          {runningCount >= 0 ? '+' : ''}{runningCount}
        </span>
      </div>
      <div className="count-badge">
        <span className="label">TC</span>
        <span className={`value ${tcClass}`}>
          {trueCount >= 0 ? '+' : ''}{trueCount}
        </span>
      </div>
    </div>
  );
}

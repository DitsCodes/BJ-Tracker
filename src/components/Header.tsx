import { CountDisplay } from './CountDisplay';

function formatBet(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  return rounded % 1 === 0 ? rounded.toFixed(0) : rounded.toFixed(2);
}

interface HeaderProps {
  runningCount: number;
  trueCount: number;
  deckCount: number;
  unitBet: number;
  recommendedBet: number;
  shoePenetration: number;
  onNewShoe: () => void;
  onNewSession: () => void;
  onToggleHistory: () => void;
  handsPlayed: number;
}

export function Header({
  runningCount,
  trueCount,
  deckCount,
  unitBet,
  recommendedBet,
  shoePenetration,
  onNewShoe,
  onNewSession,
  onToggleHistory,
  handsPlayed,
}: HeaderProps) {
  const penetrationPct = Math.round(shoePenetration * 100);

  return (
    <header className="app-header">
      <div className="logo">BJ Tracker</div>
      <div className="header-controls">
        <CountDisplay runningCount={runningCount} trueCount={trueCount} />

        {/* Recommended bet badge */}
        {unitBet > 0 && (
          <div className="count-badge rec-badge">
            <span className="label">Bet</span>
            <span className="value">${formatBet(recommendedBet > 0 ? recommendedBet : unitBet)}</span>
          </div>
        )}

        {/* Deck count + penetration badge */}
        <div className={`count-badge ${shoePenetration >= 0.75 ? 'shoe-warning' : ''}`}>
          <span className="label">{deckCount}D Shoe</span>
          <span className="value">{penetrationPct}%</span>
        </div>

        <button className="btn btn-sm btn-outline" onClick={onNewShoe}>
          New Shoe
        </button>
        <button className="btn btn-sm btn-outline" onClick={onNewSession}>
          New Session
        </button>
        <button className="btn btn-sm btn-red" onClick={onToggleHistory}>
          History {handsPlayed > 0 ? `(${handsPlayed})` : ''}
        </button>
      </div>
    </header>
  );
}

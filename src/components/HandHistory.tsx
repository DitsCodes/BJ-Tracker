import type { Hand } from '../types';
import { getCardName } from '../utils/cardUtils';
import { calculateStats, groupIntoRounds } from '../utils/stats';

interface HandHistoryProps {
  hands: Hand[];
  onClose: () => void;
  onClear: () => void;
}

function escapeCsvField(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function exportHandsToCsv(hands: Hand[]) {
  const headers = ['#', 'Date', 'Time', 'Dealer', 'Player', 'Bet', 'Doubled', 'Split', 'Outcome', 'P/L', 'Running Count', 'True Count', 'Advice'];
  const rows = hands.map((hand, idx) => {
    const date = new Date(hand.timestamp);
    return [
      String(idx + 1),
      date.toLocaleDateString(),
      date.toLocaleTimeString(),
      escapeCsvField(hand.dealerCards.map(getCardName).join(' ')),
      escapeCsvField(hand.playerCards.map(getCardName).join(' ')),
      hand.betAmount.toFixed(2),
      hand.wasDoubled ? 'Yes' : 'No',
      hand.wasSplit ? 'Yes' : 'No',
      hand.outcome === 'blackjack' ? 'BJ' : hand.outcome,
      (hand.profitLoss >= 0 ? '+' : '') + hand.profitLoss.toFixed(2),
      (hand.runningCount >= 0 ? '+' : '') + hand.runningCount,
      (hand.trueCount >= 0 ? '+' : '') + hand.trueCount,
      escapeCsvField(hand.recommendedAction),
    ].join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bj-tracker-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function ProfitChart({ profitHistory }: { profitHistory: number[] }) {
  if (profitHistory.length < 2) return null;

  const padding = 10;
  const width = 700;
  const height = 140;
  const min = Math.min(0, ...profitHistory);
  const max = Math.max(0, ...profitHistory);
  const range = max - min || 1;

  const points = profitHistory.map((val, i) => {
    const x = padding + (i / (profitHistory.length - 1)) * (width - padding * 2);
    const y = height - padding - ((val - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });

  const zeroY = height - padding - ((0 - min) / range) * (height - padding * 2);

  return (
    <div className="profit-chart">
      <div className="chart-title">Profit / Loss Over Time</div>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {/* Zero line */}
        <line
          x1={padding}
          y1={zeroY}
          x2={width - padding}
          y2={zeroY}
          stroke="#333"
          strokeWidth="1"
          strokeDasharray="4,4"
        />
        {/* P/L line */}
        <polyline
          fill="none"
          stroke={profitHistory[profitHistory.length - 1] >= 0 ? '#22c55e' : '#dc143c'}
          strokeWidth="2"
          points={points.join(' ')}
        />
        {/* Fill area */}
        <polygon
          fill={profitHistory[profitHistory.length - 1] >= 0 ? 'rgba(34,197,94,0.1)' : 'rgba(220,20,60,0.1)'}
          points={`${padding},${zeroY} ${points.join(' ')} ${width - padding},${zeroY}`}
        />
      </svg>
    </div>
  );
}

export function HandHistory({ hands, onClose, onClear }: HandHistoryProps) {
  const stats = calculateStats(hands);
  const rounds = groupIntoRounds(hands);
  const reversedRounds = [...rounds].reverse();

  return (
    <div className="history-overlay">
      <div className="history-header">
        <h2>Hand History</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          {hands.length > 0 && (
            <>
              <button className="btn btn-sm btn-outline" onClick={() => exportHandsToCsv(hands)}>
                Export CSV
              </button>
              <button className="btn btn-sm btn-outline" onClick={onClear}>
                Clear All
              </button>
            </>
          )}
          <button className="btn btn-sm btn-red" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      {hands.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">&#9824;</div>
          <p>No hands played yet. Start playing to see your history.</p>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className={`stat-value ${stats.netProfitLoss >= 0 ? 'profit' : 'loss-val'}`}>
                {stats.netProfitLoss >= 0 ? '+' : ''}${stats.netProfitLoss.toFixed(2)}
              </div>
              <div className="stat-label">Net P/L</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.totalRounds}</div>
              <div className="stat-label">Rounds Played</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.totalHands}</div>
              <div className="stat-label">Hands (incl. splits)</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.winRate.toFixed(1)}%</div>
              <div className="stat-label">Win Rate</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">
                {stats.wins}W / {stats.losses}L / {stats.pushes}P
              </div>
              <div className="stat-label">Record</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">${stats.averageBet.toFixed(2)}</div>
              <div className="stat-label">Avg Bet</div>
            </div>
            <div className="stat-card">
              <div className="stat-value profit">+${stats.biggestWin.toFixed(2)}</div>
              <div className="stat-label">Biggest Win</div>
            </div>
            <div className="stat-card">
              <div className="stat-value loss-val">${stats.biggestLoss.toFixed(2)}</div>
              <div className="stat-label">Biggest Loss</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">
                {stats.currentStreak.count > 0
                  ? `${stats.currentStreak.count} ${stats.currentStreak.type.toUpperCase()}`
                  : '-'}
              </div>
              <div className="stat-label">Current Streak</div>
            </div>
            {(stats.doubles > 0 || stats.splits > 0) && (
              <div className="stat-card">
                <div className="stat-value">
                  {stats.doubles}D / {stats.splits}S
                </div>
                <div className="stat-label">Doubles / Splits</div>
              </div>
            )}
          </div>

          {/* Profit Chart */}
          <ProfitChart profitHistory={stats.profitHistory} />

          {/* Hand Log Table */}
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Dealer</th>
                  <th>Player</th>
                  <th>Bet</th>
                  <th>Outcome</th>
                  <th>P/L</th>
                  <th>RC</th>
                  <th>TC</th>
                  <th>Advice</th>
                </tr>
              </thead>
              <tbody>
                {reversedRounds.map((round, roundIdx) =>
                  round.hands.map((hand, handIdx) => {
                    const rowNum = rounds.length - roundIdx;
                    const isSplitGroup = round.hands.length > 1;
                    const isFirstInGroup = handIdx === 0;
                    const isLastInGroup = handIdx === round.hands.length - 1;
                    return (
                      <tr
                        key={hand.id}
                        className={
                          isSplitGroup
                            ? `split-group-row ${isFirstInGroup ? 'split-group-start' : ''} ${isLastInGroup ? 'split-group-end' : ''}`
                            : undefined
                        }
                      >
                        <td>
                          {isFirstInGroup ? rowNum : ''}
                          {isSplitGroup && isFirstInGroup && (
                            <span className="hand-badge split">SP</span>
                          )}
                        </td>
                        <td>{hand.dealerCards.map(getCardName).join(', ')}</td>
                        <td>{hand.playerCards.map(getCardName).join(', ')}</td>
                        <td>
                          ${hand.betAmount.toFixed(2)}
                          {hand.wasDoubled && <span className="hand-badge doubled">2x</span>}
                        </td>
                        <td>
                          <span className={`outcome-cell ${hand.outcome}`}>
                            {hand.outcome === 'blackjack' ? 'BJ' : hand.outcome}
                          </span>
                        </td>
                        <td>
                          <span className={`pl-cell ${hand.profitLoss >= 0 ? 'positive' : 'negative'}`}>
                            {hand.profitLoss >= 0 ? '+' : ''}${hand.profitLoss.toFixed(2)}
                          </span>
                          {isLastInGroup && isSplitGroup && (
                            <div className="split-net-pl">
                              Net: {round.netProfitLoss >= 0 ? '+' : ''}${round.netProfitLoss.toFixed(2)}
                            </div>
                          )}
                        </td>
                        <td>{hand.runningCount >= 0 ? '+' : ''}{hand.runningCount}</td>
                        <td>{hand.trueCount >= 0 ? '+' : ''}{hand.trueCount}</td>
                        <td>{hand.recommendedAction}</td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

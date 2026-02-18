import { useState, useEffect } from 'react';
import { roundMoney } from '../utils/cardUtils';

interface BetInputProps {
  lastBet: number;
  recommendedBet: number;
  unitBet: number;
  trueCount: number;
  onSubmit: (bet: number) => void;
}

export function BetInput({ lastBet, recommendedBet, unitBet, trueCount, onSubmit }: BetInputProps) {
  // Pre-fill with recommended bet, or last bet if no recommendation
  const initialBet = recommendedBet > 0 ? recommendedBet : lastBet > 0 ? lastBet : 0;
  const [bet, setBet] = useState(initialBet > 0 ? initialBet.toString() : '');

  // Update when recommended bet changes (e.g. after TC shifts between hands)
  useEffect(() => {
    if (recommendedBet > 0) {
      setBet(roundMoney(recommendedBet).toString());
    }
  }, [recommendedBet]);

  const handleSubmit = () => {
    const amount = parseFloat(bet);
    if (amount > 0) {
      onSubmit(amount);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  const spread = recommendedBet > 0 && unitBet > 0
    ? Math.round(recommendedBet / unitBet)
    : 0;

  return (
    <div className="bet-section">
      {/* Recommended bet display */}
      {recommendedBet > 0 && (
        <div className="recommended-bet">
          <div className="rec-label">Recommended Bet</div>
          <div className="rec-value">${recommendedBet.toFixed(2)}</div>
          <div className="rec-detail">
            {spread} unit{spread !== 1 ? 's' : ''} &middot; TC {trueCount >= 0 ? '+' : ''}{trueCount}
          </div>
        </div>
      )}

      <div className="bet-row">
        <div className="bet-input-wrapper">
          <span className="currency">$</span>
          <input
            type="number"
            className="bet-input"
            value={bet}
            onChange={(e) => setBet(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="0.00"
            min="0"
            step="any"
            autoFocus
          />
        </div>
        <button className="btn btn-red" onClick={handleSubmit} style={{ padding: '12px 24px', fontSize: '15px' }}>
          Deal
        </button>
      </div>

      {/* Quick multiplier bets based on unit size */}
      {unitBet > 0 && (
        <div className="quick-bets">
          {[1, 2, 3, 5, 8].map((mult) => {
            const amount = roundMoney(unitBet * mult);
            return (
              <button
                key={mult}
                className={`btn btn-sm ${mult === spread ? 'btn-red' : 'btn-outline'}`}
                onClick={() => setBet(amount.toString())}
              >
                {mult}u (${amount})
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

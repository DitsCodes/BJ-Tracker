import { useState } from 'react';

interface SessionSetupProps {
  lastUnitBet: number;
  deckCount: number;
  onStart: (unitBet: number, deckCount: number) => void;
}

export function SessionSetup({ lastUnitBet, deckCount: initialDeckCount, onStart }: SessionSetupProps) {
  const [unitBet, setUnitBet] = useState(lastUnitBet > 0 ? lastUnitBet.toString() : '');
  const [deckCount, setDeckCount] = useState(initialDeckCount);

  const handleStart = () => {
    const amount = parseFloat(unitBet);
    if (amount > 0) {
      onStart(amount, deckCount);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleStart();
  };

  return (
    <div className="session-setup">
      <div className="setup-title">New Session</div>
      <p className="setup-desc">
        Set your <strong>unit bet</strong> — the base wager that gets multiplied by the true count to size your bets optimally.
      </p>

      <div className="setup-fields">
        <div className="setup-field">
          <label>Unit Bet Size</label>
          <div className="bet-input-wrapper">
            <span className="currency">$</span>
            <input
              type="number"
              className="bet-input"
              value={unitBet}
              onChange={(e) => setUnitBet(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. 10"
              min="0"
              step="any"
              autoFocus
            />
          </div>
        </div>

        <div className="setup-field">
          <label>Decks in Shoe</label>
          <div className="select-wrapper">
            <select
              value={deckCount}
              onChange={(e) => setDeckCount(Number(e.target.value))}
            >
              <option value={1}>1 Deck</option>
              <option value={2}>2 Decks</option>
              <option value={4}>4 Decks</option>
              <option value={6}>6 Decks</option>
              <option value={8}>8 Decks</option>
            </select>
          </div>
        </div>
      </div>

      <button className="btn btn-red setup-start-btn" onClick={handleStart}>
        Start Session
      </button>
    </div>
  );
}

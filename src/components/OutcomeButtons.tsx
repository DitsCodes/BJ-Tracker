import { useState } from 'react';
import type { Outcome } from '../types';
import { roundMoney } from '../utils/cardUtils';

interface OutcomeButtonsProps {
  betAmount: number;
  isSplitMode: boolean;
  onOutcome: (outcome: Outcome, options?: { wasDoubled?: boolean }) => void;
  onSplitOutcome: (outcomes: Array<{ outcome: Outcome; wasDoubled: boolean }>, baseBetPerHand?: number) => void;
  onEnterSplit: () => void;
  onExitSplit: () => void;
}

type SplitHandState = {
  outcome: Outcome | null;
  wasDoubled: boolean;
};

function formatAmt(val: number): string {
  const r = roundMoney(val);
  return r % 1 === 0 ? r.toFixed(0) : r.toFixed(2);
}

function calcPL(outcome: Outcome | null, baseBet: number, wasDoubled: boolean): number {
  if (!outcome) return 0;
  const effectiveBet = roundMoney(wasDoubled ? baseBet * 2 : baseBet);
  switch (outcome) {
    case 'win': return effectiveBet;
    case 'blackjack': return roundMoney(baseBet * 1.5);
    case 'loss': return -effectiveBet;
    case 'push': return 0;
  }
}

export function OutcomeButtons({ betAmount, isSplitMode, onOutcome, onSplitOutcome, onEnterSplit, onExitSplit }: OutcomeButtonsProps) {
  const [isDoubled, setIsDoubled] = useState(false);
  // When entering split from a doubled state, remember the doubled base bet
  const [splitBaseBet, setSplitBaseBet] = useState(0);
  const [splitHands, setSplitHands] = useState<[SplitHandState, SplitHandState]>([
    { outcome: null, wasDoubled: false },
    { outcome: null, wasDoubled: false },
  ]);

  const effectiveBet = roundMoney(isDoubled ? betAmount * 2 : betAmount);

  const resetModifiers = () => {
    setIsDoubled(false);
    setSplitBaseBet(0);
    setSplitHands([
      { outcome: null, wasDoubled: false },
      { outcome: null, wasDoubled: false },
    ]);
  };

  const handleOutcome = (outcome: Outcome) => {
    onOutcome(outcome, { wasDoubled: isDoubled });
    resetModifiers();
  };

  const handleSplitOutcomeSelect = (handIndex: 0 | 1, outcome: Outcome) => {
    setSplitHands(prev => {
      const next = [...prev] as [SplitHandState, SplitHandState];
      if (next[handIndex].outcome === outcome) {
        next[handIndex] = { ...next[handIndex], outcome: null };
      } else {
        next[handIndex] = { ...next[handIndex], outcome };
      }
      return next;
    });
  };

  const handleSplitDoubleToggle = (handIndex: 0 | 1) => {
    setSplitHands(prev => {
      const next = [...prev] as [SplitHandState, SplitHandState];
      next[handIndex] = { ...next[handIndex], wasDoubled: !next[handIndex].wasDoubled };
      return next;
    });
  };

  const handleRecordSplit = () => {
    if (splitHands[0].outcome && splitHands[1].outcome) {
      const base = splitBaseBet > 0 ? splitBaseBet : betAmount;
      onSplitOutcome(
        [
          { outcome: splitHands[0].outcome, wasDoubled: splitHands[0].wasDoubled },
          { outcome: splitHands[1].outcome, wasDoubled: splitHands[1].wasDoubled },
        ],
        base,
      );
      resetModifiers();
    }
  };

  const handleExitSplit = () => {
    onExitSplit();
    resetModifiers();
  };

  const handleEnterSplit = () => {
    // Preserve doubled state: if doubled, each split hand base = 2x bet
    if (isDoubled) {
      setSplitBaseBet(roundMoney(betAmount * 2));
    } else {
      setSplitBaseBet(0);
    }
    onEnterSplit();
    setIsDoubled(false);
  };

  // Split mode UI
  if (isSplitMode) {
    const base = splitBaseBet > 0 ? splitBaseBet : betAmount;
    const bothSelected = splitHands[0].outcome !== null && splitHands[1].outcome !== null;
    const totalPL = calcPL(splitHands[0].outcome, base, splitHands[0].wasDoubled)
                  + calcPL(splitHands[1].outcome, base, splitHands[1].wasDoubled);

    return (
      <div className="outcome-section-wrapper">
        <div className="modifier-toggles">
          <button className="modifier-btn active" onClick={handleExitSplit}>
            Split &times;
          </button>
          <span className="split-bet-info">${formatAmt(base)} per hand</span>
        </div>

        <div className="split-outcomes-grid">
          {([0, 1] as const).map((idx) => {
            const hand = splitHands[idx];
            const eBet = roundMoney(hand.wasDoubled ? base * 2 : base);
            return (
              <div key={idx} className="split-hand-section">
                <div className="split-hand-header">
                  <span className="split-hand-label">Hand {idx + 1}</span>
                  <button
                    className={`modifier-btn small ${hand.wasDoubled ? 'active' : ''}`}
                    onClick={() => handleSplitDoubleToggle(idx)}
                  >
                    {hand.wasDoubled ? '2x \u2713' : '2x'}
                  </button>
                </div>
                <div className="split-outcome-row">
                  <button
                    className={`split-outcome-btn win ${hand.outcome === 'win' ? 'selected' : ''}`}
                    onClick={() => handleSplitOutcomeSelect(idx, 'win')}
                  >
                    WIN
                    <span className="split-amount">+${formatAmt(eBet)}</span>
                  </button>
                  <button
                    className={`split-outcome-btn loss ${hand.outcome === 'loss' ? 'selected' : ''}`}
                    onClick={() => handleSplitOutcomeSelect(idx, 'loss')}
                  >
                    LOSS
                    <span className="split-amount">-${formatAmt(eBet)}</span>
                  </button>
                  <button
                    className={`split-outcome-btn push ${hand.outcome === 'push' ? 'selected' : ''}`}
                    onClick={() => handleSplitOutcomeSelect(idx, 'push')}
                  >
                    PUSH
                    <span className="split-amount">$0</span>
                  </button>
                  {!hand.wasDoubled && (
                    <button
                      className={`split-outcome-btn bj ${hand.outcome === 'blackjack' ? 'selected' : ''}`}
                      onClick={() => handleSplitOutcomeSelect(idx, 'blackjack')}
                    >
                      BJ
                      <span className="split-amount">+${formatAmt(roundMoney(base * 1.5))}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {bothSelected && (
          <button className="btn btn-red record-split-btn" onClick={handleRecordSplit}>
            Record Split: {totalPL >= 0 ? '+' : ''}${roundMoney(totalPL).toFixed(2)} net
          </button>
        )}
      </div>
    );
  }

  // Normal / Doubled mode
  return (
    <div className="outcome-section-wrapper">
      <div className="modifier-toggles">
        <button
          className={`modifier-btn ${isDoubled ? 'active' : ''}`}
          onClick={() => setIsDoubled(!isDoubled)}
        >
          {isDoubled ? 'Doubled \u2713' : 'Double'}
        </button>
        <button className="modifier-btn" onClick={handleEnterSplit}>
          Split
        </button>
      </div>

      <div className="outcome-section">
        <button className="outcome-btn win" onClick={() => handleOutcome('win')}>
          <span className="outcome-label">WIN</span>
          <span className="outcome-amount">+${effectiveBet.toFixed(2)}</span>
        </button>
        <button className="outcome-btn loss" onClick={() => handleOutcome('loss')}>
          <span className="outcome-label">LOSS</span>
          <span className="outcome-amount">-${effectiveBet.toFixed(2)}</span>
        </button>
        <button className="outcome-btn push" onClick={() => handleOutcome('push')}>
          <span className="outcome-label">PUSH</span>
          <span className="outcome-amount">$0.00</span>
        </button>
        {!isDoubled && (
          <button className="outcome-btn blackjack" onClick={() => handleOutcome('blackjack')}>
            <span className="outcome-label">BJ!</span>
            <span className="outcome-amount">+${roundMoney(betAmount * 1.5).toFixed(2)}</span>
          </button>
        )}
      </div>
    </div>
  );
}

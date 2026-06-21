import type { Outcome } from '../types';
import type { SplitHandState } from '../game/types';
import { calcProfitLoss, calcEffectiveBet } from '../game/profitLoss';
import { roundMoney } from '../utils/cardUtils';

interface OutcomeButtonsProps {
  betAmount: number;
  isSplitMode: boolean;
  canSplitHand: boolean;
  isDoubled: boolean;
  splitHands: [SplitHandState, SplitHandState] | null;
  bothSplitOutcomesSelected: boolean;
  onOutcome: (outcome: Outcome, options?: { wasDoubled?: boolean }) => void;
  onRecordSplit: () => void;
  onEnterSplit: () => void;
  onExitSplit: () => void;
  onSetDoubled: (doubled: boolean) => void;
  onToggleSplitOutcome: (handIndex: 0 | 1, outcome: Outcome) => void;
  onToggleSplitDoubled: (handIndex: 0 | 1) => void;
}

function formatAmt(val: number): string {
  const r = roundMoney(val);
  return r % 1 === 0 ? r.toFixed(0) : r.toFixed(2);
}

export function OutcomeButtons({
  betAmount,
  isSplitMode,
  canSplitHand,
  isDoubled,
  splitHands,
  bothSplitOutcomesSelected,
  onOutcome,
  onRecordSplit,
  onEnterSplit,
  onExitSplit,
  onSetDoubled,
  onToggleSplitOutcome,
  onToggleSplitDoubled,
}: OutcomeButtonsProps) {
  const effectiveBet = calcEffectiveBet(betAmount, isDoubled);

  if (isSplitMode && splitHands) {
    const totalPL =
      calcProfitLoss({
        outcome: splitHands[0].outcome ?? 'push',
        baseBet: betAmount,
        wasDoubled: splitHands[0].wasDoubled,
      }) +
      calcProfitLoss({
        outcome: splitHands[1].outcome ?? 'push',
        baseBet: betAmount,
        wasDoubled: splitHands[1].wasDoubled,
      });

    const displayTotal =
      splitHands[0].outcome && splitHands[1].outcome ? totalPL : 0;

    return (
      <div className="outcome-section-wrapper">
        <div className="modifier-toggles">
          <button className="modifier-btn active" onClick={onExitSplit}>
            Split &times;
          </button>
          <span className="split-bet-info">${formatAmt(betAmount)} per hand</span>
        </div>

        <div className="split-outcomes-grid">
          {([0, 1] as const).map((idx) => {
            const hand = splitHands[idx];
            const eBet = calcEffectiveBet(betAmount, hand.wasDoubled);
            return (
              <div key={idx} className="split-hand-section">
                <div className="split-hand-header">
                  <span className="split-hand-label">Hand {idx + 1}</span>
                  <button
                    className={`modifier-btn small ${hand.wasDoubled ? 'active' : ''}`}
                    onClick={() => onToggleSplitDoubled(idx)}
                    aria-pressed={hand.wasDoubled}
                  >
                    {hand.wasDoubled ? '2x \u2713' : '2x'}
                  </button>
                </div>
                <div className="split-outcome-row">
                  <button
                    className={`split-outcome-btn win ${hand.outcome === 'win' ? 'selected' : ''}`}
                    onClick={() => onToggleSplitOutcome(idx, 'win')}
                    aria-pressed={hand.outcome === 'win'}
                  >
                    WIN
                    <span className="split-amount">+${formatAmt(eBet)}</span>
                  </button>
                  <button
                    className={`split-outcome-btn loss ${hand.outcome === 'loss' ? 'selected' : ''}`}
                    onClick={() => onToggleSplitOutcome(idx, 'loss')}
                    aria-pressed={hand.outcome === 'loss'}
                  >
                    LOSS
                    <span className="split-amount">-${formatAmt(eBet)}</span>
                  </button>
                  <button
                    className={`split-outcome-btn push ${hand.outcome === 'push' ? 'selected' : ''}`}
                    onClick={() => onToggleSplitOutcome(idx, 'push')}
                    aria-pressed={hand.outcome === 'push'}
                  >
                    PUSH
                    <span className="split-amount">$0</span>
                  </button>
                  {!hand.wasDoubled && (
                    <button
                      className={`split-outcome-btn bj ${hand.outcome === 'blackjack' ? 'selected' : ''}`}
                      onClick={() => onToggleSplitOutcome(idx, 'blackjack')}
                      aria-pressed={hand.outcome === 'blackjack'}
                    >
                      BJ
                      <span className="split-amount">+${formatAmt(roundMoney(betAmount * 1.5))}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {bothSplitOutcomesSelected && (
          <button className="btn btn-red record-split-btn" onClick={onRecordSplit}>
            Record Split: {displayTotal >= 0 ? '+' : ''}${roundMoney(displayTotal).toFixed(2)} net
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="outcome-section-wrapper">
      <div className="modifier-toggles">
        <button
          className={`modifier-btn ${isDoubled ? 'active' : ''}`}
          onClick={() => onSetDoubled(!isDoubled)}
          aria-pressed={isDoubled}
        >
          {isDoubled ? 'Doubled \u2713' : 'Double'}
        </button>
        <button
          className="modifier-btn"
          onClick={onEnterSplit}
          disabled={!canSplitHand}
          title={!canSplitHand ? 'Split requires a pair with no double' : undefined}
        >
          Split
        </button>
      </div>

      <div className="outcome-section">
        <button className="outcome-btn win" onClick={() => onOutcome('win', { wasDoubled: isDoubled })}>
          <span className="outcome-label">WIN</span>
          <span className="outcome-amount">+${effectiveBet.toFixed(2)}</span>
        </button>
        <button className="outcome-btn loss" onClick={() => onOutcome('loss', { wasDoubled: isDoubled })}>
          <span className="outcome-label">LOSS</span>
          <span className="outcome-amount">-${effectiveBet.toFixed(2)}</span>
        </button>
        <button className="outcome-btn push" onClick={() => onOutcome('push', { wasDoubled: isDoubled })}>
          <span className="outcome-label">PUSH</span>
          <span className="outcome-amount">$0.00</span>
        </button>
        {!isDoubled && (
          <button className="outcome-btn blackjack" onClick={() => onOutcome('blackjack')}>
            <span className="outcome-label">BJ!</span>
            <span className="outcome-amount">+${roundMoney(betAmount * 1.5).toFixed(2)}</span>
          </button>
        )}
      </div>
    </div>
  );
}

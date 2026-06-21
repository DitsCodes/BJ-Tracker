import type { CardValue } from '../types';
import { getCardName } from '../utils/cardUtils';
import type { HandTotal } from '../utils/cardUtils';

interface PlayerAreaProps {
  cards: CardValue[];
  handTotal: HandTotal | null;
  isTarget?: boolean;
  onClickArea?: () => void;
  label?: string;
}

export function PlayerArea({ cards, handTotal, isTarget, onClickArea, label }: PlayerAreaProps) {
  const totalClass = handTotal
    ? handTotal.isBust
      ? 'hand-total bust'
      : handTotal.isBlackjack
      ? 'hand-total blackjack'
      : 'hand-total'
    : 'hand-total';

  const totalLabel = handTotal
    ? handTotal.isBust
      ? `${handTotal.total} BUST`
      : handTotal.isBlackjack
      ? '21 BJ!'
      : handTotal.isSoft
      ? `Soft ${handTotal.total}`
      : `${handTotal.total}`
    : '';

  return (
    <div
      className={`hand-display ${isTarget ? 'target-active' : ''} ${onClickArea ? 'clickable' : ''}`}
      onClick={onClickArea}
    >
      <div className="hand-label">
        {label || 'Your Hand'}
        {isTarget && <span className="target-badge">Adding Cards</span>}
      </div>
      <div className="hand-cards">
        {cards.length === 0 ? (
          <span className="hand-placeholder">No cards yet</span>
        ) : (
          <>
            {cards.map((card, i) => (
              <div key={`${i}-${card}`} className="dealt-card">
                {getCardName(card)}
              </div>
            ))}
            <span className={totalClass}>{totalLabel}</span>
          </>
        )}
      </div>
    </div>
  );
}

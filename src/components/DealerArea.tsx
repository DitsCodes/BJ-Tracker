import type { CardValue } from '../types';
import { getCardName, calculateHandTotal } from '../utils/cardUtils';

interface DealerAreaProps {
  cards: CardValue[];
  isTarget?: boolean;
  onClickArea?: () => void;
}

export function DealerArea({ cards, isTarget, onClickArea }: DealerAreaProps) {
  const total = cards.length > 0 ? calculateHandTotal(cards) : null;
  const totalLabel = total
    ? total.isSoft
      ? `Soft ${total.total}`
      : `${total.total}`
    : '';

  return (
    <div
      className={`hand-display ${isTarget ? 'target-active' : ''} ${onClickArea ? 'clickable' : ''}`}
      onClick={onClickArea}
    >
      <div className="hand-label">
        Dealer
        {isTarget && <span className="target-badge">Adding Cards</span>}
      </div>
      <div className="hand-cards">
        {cards.length === 0 ? (
          <span className="hand-placeholder">No card yet</span>
        ) : (
          <>
            {cards.map((card, i) => (
              <div key={i} className="dealt-card">
                {getCardName(card)}
              </div>
            ))}
            <span className="hand-total">{totalLabel}</span>
          </>
        )}
      </div>
    </div>
  );
}

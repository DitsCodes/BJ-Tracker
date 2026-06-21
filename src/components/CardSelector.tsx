import type { CardValue, GamePhase } from '../types';
import type { CardTarget } from '../game/types';
import { ALL_CARD_VALUES, getCardName } from '../utils/cardUtils';

interface CardSelectorProps {
  gamePhase: GamePhase;
  onCardClick: (card: CardValue) => void;
  cardTarget: CardTarget;
  onSetTarget: (target: CardTarget) => void;
  isSplitMode: boolean;
  canHit: boolean;
}

function getPhaseLabel(phase: GamePhase, target: CardTarget, isSplitMode: boolean): string {
  switch (phase) {
    case 'dealer_card':
      return "Select Dealer's Up Card";
    case 'player_card_1':
      return 'Select Your 1st Card';
    case 'player_card_2':
      return 'Select Your 2nd Card';
    case 'playing':
      if (target === 'dealer') return "Add Card to Dealer's Hand";
      if (isSplitMode && target === 'hand1') return 'Select Next Card for Hand 1';
      if (isSplitMode && target === 'hand2') return 'Select Next Card for Hand 2';
      return 'Select Next Card (Hit)';
    default:
      return '';
  }
}

export function CardSelector({
  gamePhase,
  onCardClick,
  cardTarget,
  onSetTarget,
  isSplitMode,
  canHit,
}: CardSelectorProps) {
  const isActive = ['dealer_card', 'player_card_1', 'player_card_2', 'playing'].includes(gamePhase);

  if (!isActive) return null;

  const showToggle = gamePhase === 'playing';
  const isDealerTarget = cardTarget === 'dealer';

  return (
    <div className="card-selector">
      <div className="card-selector-header">
        <div className="section-label">{getPhaseLabel(gamePhase, cardTarget, isSplitMode)}</div>
        {showToggle && (
          <div className="target-toggle" role="group" aria-label="Card target">
            {isSplitMode ? (
              <>
                <button
                  className={`toggle-btn ${cardTarget === 'hand1' ? 'active' : ''}`}
                  onClick={() => onSetTarget('hand1')}
                  aria-pressed={cardTarget === 'hand1'}
                >
                  Hand 1
                </button>
                <button
                  className={`toggle-btn ${cardTarget === 'hand2' ? 'active' : ''}`}
                  onClick={() => onSetTarget('hand2')}
                  aria-pressed={cardTarget === 'hand2'}
                >
                  Hand 2
                </button>
              </>
            ) : (
              <button
                className={`toggle-btn ${cardTarget === 'hand1' ? 'active' : ''}`}
                onClick={() => onSetTarget('hand1')}
                aria-pressed={cardTarget === 'hand1'}
              >
                Player
              </button>
            )}
            <button
              className={`toggle-btn ${cardTarget === 'dealer' ? 'active' : ''}`}
              onClick={() => onSetTarget('dealer')}
              aria-pressed={cardTarget === 'dealer'}
            >
              Dealer
            </button>
          </div>
        )}
      </div>
      {!canHit && isSplitMode && gamePhase === 'playing' && cardTarget !== 'dealer' && (
        <div className="ace-split-banner">This hand already has its one ace-split card</div>
      )}
      <div className="card-grid">
        {ALL_CARD_VALUES.map((card) => (
          <button
            key={card}
            className={`card-btn ${showToggle && isDealerTarget ? 'dealer-target' : ''}`}
            onClick={() => onCardClick(card)}
            disabled={!canHit && gamePhase === 'playing' && cardTarget !== 'dealer'}
            aria-label={`Deal ${getCardName(card)} to ${
              cardTarget === 'dealer'
                ? 'dealer'
                : cardTarget === 'hand2'
                  ? 'Hand 2'
                  : isSplitMode
                    ? 'Hand 1'
                    : 'player'
            }`}
          >
            {getCardName(card)}
          </button>
        ))}
      </div>
    </div>
  );
}

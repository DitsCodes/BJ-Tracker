import type { CardValue, GamePhase } from '../types';
import { ALL_CARD_VALUES, getCardName } from '../utils/cardUtils';

interface CardSelectorProps {
  gamePhase: GamePhase;
  onCardClick: (card: CardValue) => void;
  cardTarget: 'player' | 'dealer';
  onToggleTarget: () => void;
}

function getPhaseLabel(phase: GamePhase, target: 'player' | 'dealer'): string {
  switch (phase) {
    case 'dealer_card':
      return "Select Dealer's Up Card";
    case 'player_card_1':
      return 'Select Your 1st Card';
    case 'player_card_2':
      return 'Select Your 2nd Card';
    case 'playing':
      return target === 'dealer'
        ? "Add Card to Dealer's Hand"
        : 'Select Next Card (Hit)';
    default:
      return '';
  }
}

export function CardSelector({ gamePhase, onCardClick, cardTarget, onToggleTarget }: CardSelectorProps) {
  const isActive = ['dealer_card', 'player_card_1', 'player_card_2', 'playing'].includes(gamePhase);

  if (!isActive) return null;

  const showToggle = gamePhase === 'playing';

  return (
    <div className="card-selector">
      <div className="card-selector-header">
        <div className="section-label">{getPhaseLabel(gamePhase, cardTarget)}</div>
        {showToggle && (
          <div className="target-toggle">
            <button
              className={`toggle-btn ${cardTarget === 'player' ? 'active' : ''}`}
              onClick={() => cardTarget !== 'player' && onToggleTarget()}
            >
              Player
            </button>
            <button
              className={`toggle-btn ${cardTarget === 'dealer' ? 'active' : ''}`}
              onClick={() => cardTarget !== 'dealer' && onToggleTarget()}
            >
              Dealer
            </button>
          </div>
        )}
      </div>
      <div className="card-grid">
        {ALL_CARD_VALUES.map((card) => (
          <button
            key={card}
            className={`card-btn ${showToggle && cardTarget === 'dealer' ? 'dealer-target' : ''}`}
            onClick={() => onCardClick(card)}
          >
            {getCardName(card)}
          </button>
        ))}
      </div>
    </div>
  );
}

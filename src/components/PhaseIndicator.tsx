import type { CardTarget } from '../game/types';

interface PhaseIndicatorProps {
  phase: string;
  canUndo: boolean;
  onUndo: () => void;
  onCancel: () => void;
  cardTarget: CardTarget;
  isSplitMode: boolean;
  activeSplitHand: 0 | 1;
  isAceSplit: boolean;
}

export function PhaseIndicator({
  phase,
  canUndo,
  onUndo,
  onCancel,
  cardTarget,
  isSplitMode,
  activeSplitHand,
  isAceSplit,
}: PhaseIndicatorProps) {
  let message = '';
  switch (phase) {
    case 'session_setup':
      message = 'Set up your session';
      break;
    case 'enter_bet':
      message = 'Enter your bet amount to start';
      break;
    case 'dealer_card':
      message = "Click the dealer's up card";
      break;
    case 'player_card_1':
      message = 'Click your first card';
      break;
    case 'player_card_2':
      message = 'Click your second card';
      break;
    case 'playing':
      if (isSplitMode) {
        if (cardTarget === 'dealer') {
          message = "Adding cards to dealer's hand for count";
        } else {
          message = `Adding cards to Hand ${activeSplitHand + 1} — click a hand or use the toggle below`;
        }
      } else {
        message =
          cardTarget === 'dealer'
            ? "Adding cards to dealer's hand for count"
            : 'Click a card to hit, or record the outcome';
      }
      break;
    default:
      message = '';
  }

  return (
    <div className="phase-indicator">
      <span className="highlight">{message}</span>
      {isAceSplit && phase === 'playing' && (
        <div className="ace-split-banner">Ace split: one card per hand</div>
      )}
      {phase !== 'enter_bet' && phase !== 'session_setup' && (
        <div style={{ marginTop: '8px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
          {canUndo && (
            <button className="btn btn-sm btn-outline" onClick={onUndo}>
              Undo Last Card
            </button>
          )}
          <button className="btn btn-sm btn-outline" onClick={onCancel}>
            Cancel Hand
          </button>
        </div>
      )}
    </div>
  );
}

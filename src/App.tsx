import { useState } from 'react';
import { Header } from './components/Header';
import { CardSelector } from './components/CardSelector';
import { DealerArea } from './components/DealerArea';
import { PlayerArea } from './components/PlayerArea';
import { BetInput } from './components/BetInput';
import { StrategyAdvisor } from './components/StrategyAdvisor';
import { OutcomeButtons } from './components/OutcomeButtons';
import { HandHistory } from './components/HandHistory';
import { SessionSetup } from './components/SessionSetup';
import { ConfirmModal } from './components/ConfirmModal';
import { useSession } from './hooks/useSession';
import './index.css';

function PhaseIndicator({ phase, canUndo, onUndo, onCancel, cardTarget, isSplitMode, activeSplitHand }: {
  phase: string;
  canUndo: boolean;
  onUndo: () => void;
  onCancel: () => void;
  cardTarget: 'player' | 'dealer';
  isSplitMode: boolean;
  activeSplitHand: 0 | 1;
}) {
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
        message = cardTarget === 'dealer'
          ? "Adding cards to dealer's hand for count"
          : `Adding cards to Hand ${activeSplitHand + 1} \u2014 click a hand to switch`;
      } else {
        message = cardTarget === 'dealer'
          ? "Adding cards to dealer's hand for count"
          : 'Click a card to hit, or record the outcome';
      }
      break;
    case 'hand_over':
      message = 'Record the hand result';
      break;
    default:
      message = '';
  }

  return (
    <div className="phase-indicator">
      <span className="highlight">{message}</span>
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

export default function App() {
  const {
    session,
    gamePhase,
    currentBet,
    currentDealerCards,
    currentPlayerCards,
    showHistory,
    runningCount,
    trueCount,
    recommendation,
    playerTotal,
    allHands,
    cardTarget,
    recommendedBet,
    shoePenetration,
    shouldResetShoe,

    isSplitMode,
    splitHandCards,
    splitHandTotals,
    activeSplitHand,

    startSession,
    submitBet,
    onCardClick,
    recordOutcome,
    recordSplitOutcome,
    enterSplitMode,
    exitSplitMode,
    setActiveSplitHand,
    newShoe,
    newSession,
    setShowHistory,
    undoLastCard,
    cancelHand,
    clearHistory,
    setCardTarget,
  } = useSession();

  // Confirmation modal state
  const [confirmAction, setConfirmAction] = useState<'newShoe' | 'newSession' | null>(null);

  const handleConfirm = () => {
    if (confirmAction === 'newShoe') newShoe();
    if (confirmAction === 'newSession') newSession();
    setConfirmAction(null);
  };

  const canUndo = (() => {
    if (isSplitMode && gamePhase === 'playing') {
      if (cardTarget === 'dealer') return currentDealerCards.length > 1;
      return splitHandCards[activeSplitHand].length > 1;
    }
    return (
      (gamePhase === 'playing' && currentPlayerCards.length > 0) ||
      gamePhase === 'player_card_2' ||
      gamePhase === 'player_card_1'
    );
  })();

  const showShoeWarning = shouldResetShoe && gamePhase === 'enter_bet';

  return (
    <div className="app">
      <Header
        runningCount={runningCount}
        trueCount={trueCount}
        deckCount={session.deckCount}
        unitBet={session.unitBet}
        recommendedBet={recommendedBet}
        shoePenetration={shoePenetration}
        onNewShoe={() => setConfirmAction('newShoe')}
        onNewSession={() => setConfirmAction('newSession')}
        onToggleHistory={() => setShowHistory(true)}
        handsPlayed={allHands.length}
      />

      <main className="app-main">
        <div className="game-area">
          {/* Shoe reset notification */}
          {showShoeWarning && (
            <div className="shoe-reset-banner">
              <div className="shoe-reset-text">
                <span className="shoe-reset-icon">&#9888;</span>
                <span>
                  Shoe is <strong>{Math.round(shoePenetration * 100)}%</strong> dealt &mdash; time to reshuffle
                </span>
              </div>
              <button className="btn btn-sm btn-red" onClick={() => setConfirmAction('newShoe')}>
                New Shoe
              </button>
            </div>
          )}

          {/* Phase indicator */}
          {gamePhase !== 'session_setup' && (
            <PhaseIndicator
              phase={gamePhase}
              canUndo={canUndo}
              onUndo={undoLastCard}
              onCancel={cancelHand}
              cardTarget={cardTarget}
              isSplitMode={isSplitMode}
              activeSplitHand={activeSplitHand}
            />
          )}

          {/* Session setup */}
          {gamePhase === 'session_setup' && (
            <SessionSetup
              lastUnitBet={session.unitBet}
              deckCount={session.deckCount}
              onStart={startSession}
            />
          )}

          {/* Bet input */}
          {gamePhase === 'enter_bet' && (
            <BetInput
              lastBet={currentBet}
              recommendedBet={recommendedBet}
              unitBet={session.unitBet}
              trueCount={trueCount}
              onSubmit={submitBet}
            />
          )}

          {/* Dealer area */}
          {gamePhase !== 'enter_bet' && gamePhase !== 'session_setup' && (
            <DealerArea
              cards={currentDealerCards}
              isTarget={gamePhase === 'playing' && cardTarget === 'dealer'}
              onClickArea={gamePhase === 'playing' ? () => setCardTarget('dealer') : undefined}
            />
          )}

          {/* Player area: normal mode */}
          {!isSplitMode && gamePhase !== 'enter_bet' && gamePhase !== 'session_setup' && gamePhase !== 'dealer_card' && (
            <PlayerArea
              cards={currentPlayerCards}
              handTotal={playerTotal}
              isTarget={gamePhase === 'playing' && cardTarget === 'player'}
              onClickArea={gamePhase === 'playing' ? () => setCardTarget('player') : undefined}
            />
          )}

          {/* Player area: split mode - two hands side by side */}
          {isSplitMode && gamePhase === 'playing' && (
            <div className="split-hands-row">
              <PlayerArea
                cards={splitHandCards[0]}
                handTotal={splitHandTotals[0]}
                isTarget={cardTarget === 'player' && activeSplitHand === 0}
                onClickArea={() => { setCardTarget('player'); setActiveSplitHand(0); }}
                label="Hand 1"
              />
              <PlayerArea
                cards={splitHandCards[1]}
                handTotal={splitHandTotals[1]}
                isTarget={cardTarget === 'player' && activeSplitHand === 1}
                onClickArea={() => { setCardTarget('player'); setActiveSplitHand(1); }}
                label="Hand 2"
              />
            </div>
          )}

          {/* Strategy advisor */}
          {recommendation && !isSplitMode && (gamePhase === 'playing' || gamePhase === 'hand_over') && (
            <StrategyAdvisor recommendation={recommendation} trueCount={trueCount} />
          )}

          {/* Card selector */}
          <CardSelector
            gamePhase={gamePhase}
            onCardClick={onCardClick}
            cardTarget={cardTarget}
            onToggleTarget={() => setCardTarget(prev => prev === 'player' ? 'dealer' : 'player')}
          />

          {/* Outcome buttons */}
          {(gamePhase === 'playing' || gamePhase === 'hand_over') && (
            <OutcomeButtons
              betAmount={currentBet}
              isSplitMode={isSplitMode}
              onOutcome={recordOutcome}
              onSplitOutcome={recordSplitOutcome}
              onEnterSplit={enterSplitMode}
              onExitSplit={exitSplitMode}
            />
          )}
        </div>
      </main>

      {/* History overlay */}
      {showHistory && (
        <HandHistory
          hands={allHands}
          onClose={() => setShowHistory(false)}
          onClear={clearHistory}
        />
      )}

      {/* Confirmation modal */}
      {confirmAction && (
        <ConfirmModal
          title={confirmAction === 'newShoe' ? 'New Shoe' : 'New Session'}
          message={
            confirmAction === 'newShoe'
              ? 'Start a new shoe? This will reset the running count.'
              : 'Start a new session? This will reset the count and take you back to setup.'
          }
          confirmLabel={confirmAction === 'newShoe' ? 'New Shoe' : 'New Session'}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
}

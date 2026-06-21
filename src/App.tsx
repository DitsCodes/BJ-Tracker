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
import { PhaseIndicator } from './components/PhaseIndicator';
import { useGameSession } from './hooks/useGameSession';
import './index.css';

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
    splitRecommendations,
    playerTotal,
    allHands,
    cardTarget,
    recommendedBet,
    shoePenetration,
    shouldResetShoe,
    isDoubled,
    isSplitMode,
    isAceSplit,
    canSplitHand,
    splitHandCards,
    splitHandTotals,
    activeSplitHand,
    splitHands,
    bothSplitOutcomesSelected,
    canUndo,
    canHit,
    startSession,
    submitBet,
    onCardClick,
    recordOutcome,
    recordSplitOutcome,
    enterSplitMode,
    exitSplitMode,
    setActiveSplitHand,
    setCardTarget,
    setDoubled,
    toggleSplitOutcome,
    toggleSplitDoubled,
    newShoe,
    newSession,
    setShowHistory,
    undoLastCard,
    cancelHand,
    clearHistory,
  } = useGameSession();

  const [confirmAction, setConfirmAction] = useState<'newShoe' | 'newSession' | null>(null);

  const handleConfirm = () => {
    if (confirmAction === 'newShoe') newShoe();
    if (confirmAction === 'newSession') newSession();
    setConfirmAction(null);
  };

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

          {gamePhase !== 'session_setup' && (
            <PhaseIndicator
              phase={gamePhase}
              canUndo={canUndo}
              onUndo={undoLastCard}
              onCancel={cancelHand}
              cardTarget={cardTarget}
              isSplitMode={isSplitMode}
              activeSplitHand={activeSplitHand}
              isAceSplit={isAceSplit}
            />
          )}

          {gamePhase === 'session_setup' && (
            <SessionSetup
              lastUnitBet={session.unitBet}
              deckCount={session.deckCount}
              onStart={startSession}
            />
          )}

          {gamePhase === 'enter_bet' && (
            <BetInput
              key={`bet-${recommendedBet}`}
              lastBet={currentBet}
              recommendedBet={recommendedBet}
              unitBet={session.unitBet}
              trueCount={trueCount}
              onSubmit={submitBet}
            />
          )}

          {gamePhase !== 'enter_bet' && gamePhase !== 'session_setup' && (
            <DealerArea
              cards={currentDealerCards}
              isTarget={gamePhase === 'playing' && cardTarget === 'dealer'}
              onClickArea={gamePhase === 'playing' ? () => setCardTarget('dealer') : undefined}
            />
          )}

          {!isSplitMode &&
            gamePhase !== 'enter_bet' &&
            gamePhase !== 'session_setup' &&
            gamePhase !== 'dealer_card' && (
              <PlayerArea
                cards={currentPlayerCards}
                handTotal={playerTotal}
                isTarget={gamePhase === 'playing' && cardTarget === 'hand1'}
                onClickArea={gamePhase === 'playing' ? () => setCardTarget('hand1') : undefined}
              />
            )}

          {isSplitMode && gamePhase === 'playing' && (
            <div className="split-hands-row">
              <PlayerArea
                cards={splitHandCards[0]}
                handTotal={splitHandTotals[0]}
                isTarget={cardTarget === 'hand1'}
                onClickArea={() => {
                  setCardTarget('hand1');
                  setActiveSplitHand(0);
                }}
                label="Hand 1"
              />
              <PlayerArea
                cards={splitHandCards[1]}
                handTotal={splitHandTotals[1]}
                isTarget={cardTarget === 'hand2'}
                onClickArea={() => {
                  setCardTarget('hand2');
                  setActiveSplitHand(1);
                }}
                label="Hand 2"
              />
            </div>
          )}

          {isSplitMode && gamePhase === 'playing' && (
            <div className="split-strategy-row">
              {splitRecommendations[0] && (
                <StrategyAdvisor
                  recommendation={splitRecommendations[0]}
                  trueCount={trueCount}
                  label="Hand 1"
                  compact
                  highlighted={activeSplitHand === 0}
                />
              )}
              {splitRecommendations[1] && (
                <StrategyAdvisor
                  recommendation={splitRecommendations[1]}
                  trueCount={trueCount}
                  label="Hand 2"
                  compact
                  highlighted={activeSplitHand === 1}
                />
              )}
            </div>
          )}

          {!isSplitMode && recommendation && gamePhase === 'playing' && (
            <StrategyAdvisor recommendation={recommendation} trueCount={trueCount} />
          )}

          <CardSelector
            gamePhase={gamePhase}
            onCardClick={onCardClick}
            cardTarget={cardTarget}
            onSetTarget={setCardTarget}
            isSplitMode={isSplitMode}
            canHit={canHit}
          />

          {gamePhase === 'playing' && (
            <OutcomeButtons
              betAmount={currentBet}
              isSplitMode={isSplitMode}
              canSplitHand={canSplitHand}
              isDoubled={isDoubled}
              splitHands={splitHands}
              bothSplitOutcomesSelected={bothSplitOutcomesSelected}
              onOutcome={recordOutcome}
              onRecordSplit={recordSplitOutcome}
              onEnterSplit={enterSplitMode}
              onExitSplit={exitSplitMode}
              onSetDoubled={setDoubled}
              onToggleSplitOutcome={toggleSplitOutcome}
              onToggleSplitDoubled={toggleSplitDoubled}
            />
          )}
        </div>
      </main>

      {showHistory && (
        <HandHistory
          hands={allHands}
          onClose={() => setShowHistory(false)}
          onClear={clearHistory}
        />
      )}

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

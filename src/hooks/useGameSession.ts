import { useReducer, useCallback, useMemo, useState } from 'react';
import type { Hand, Outcome, Session, Settings } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { getHiLoValue, calculateTrueCount } from '../logic/counting';
import { generateId, roundMoney } from '../utils/cardUtils';
import { roundReducer, getAllRoundCards, getExtraSplitCards, getUndoCard } from '../game/roundReducer';
import { INITIAL_ROUND } from '../game/types';
import type { CardTarget } from '../game/types';
import {
  canSplit,
  isSplitMode,
  isAceSplit,
  canHitActiveHand,
  getPlayerCards,
  getSplitHandCards,
  getActiveHandIndex,
  getHandTotal,
  getSplitHandTotals,
  getSingleRecommendation,
  getSplitRecommendations,
  bothSplitOutcomesSelected,
  getSplitOutcomes,
  canUndo as canUndoRound,
  getRecommendationForHand,
} from '../game/roundSelectors';
import { calcProfitLoss } from '../game/profitLoss';

const DEFAULT_SETTINGS: Settings = { deckCount: 6 };

function createSession(deckCount: number, unitBet: number = 0): Session {
  return {
    id: generateId(),
    deckCount,
    unitBet,
    hands: [],
    runningCount: 0,
    cardsDealt: [],
  };
}

function applyTrack(session: Session, card: import('../types').CardValue): Session {
  return {
    ...session,
    runningCount: session.runningCount + getHiLoValue(card),
    cardsDealt: [...session.cardsDealt, card],
  };
}

function applyUntrack(session: Session, card: import('../types').CardValue): Session {
  const newCardsDealt = [...session.cardsDealt];
  const idx = newCardsDealt.lastIndexOf(card);
  if (idx !== -1) newCardsDealt.splice(idx, 1);
  return {
    ...session,
    runningCount: session.runningCount - getHiLoValue(card),
    cardsDealt: newCardsDealt,
  };
}

function applyUntrackAll(session: Session, cards: import('../types').CardValue[]): Session {
  let s = session;
  for (const card of cards) {
    s = applyUntrack(s, card);
  }
  return s;
}

export function useGameSession() {
  const [settings, setSettings] = useLocalStorage<Settings>('bj-tracker-settings', DEFAULT_SETTINGS);
  const [session, setSession] = useLocalStorage<Session>(
    'bj-tracker-current-session',
    createSession(DEFAULT_SETTINGS.deckCount),
  );
  const [allSessions, setAllSessions] = useLocalStorage<Session[]>('bj-tracker-sessions', []);

  const [round, dispatch] = useReducer(roundReducer, {
    ...INITIAL_ROUND,
    phase: session.unitBet > 0 ? 'enter_bet' : 'session_setup',
  });
  const [showHistory, setShowHistory] = useState(false);

  const countState = useMemo(
    () => ({
      runningCount: session.runningCount,
      cardsDealtCount: session.cardsDealt.length,
      deckCount: session.deckCount,
    }),
    [session.runningCount, session.cardsDealt.length, session.deckCount],
  );

  const trueCount = calculateTrueCount(
    session.runningCount,
    session.cardsDealt.length,
    session.deckCount,
  );

  const recommendedBet = useMemo(() => {
    if (session.unitBet <= 0) return 0;
    const spread = Math.max(1, Math.floor(trueCount) - 1);
    return roundMoney(session.unitBet * spread);
  }, [session.unitBet, trueCount]);

  const totalCardsInShoe = session.deckCount * 52;
  const shoePenetration = totalCardsInShoe > 0 ? session.cardsDealt.length / totalCardsInShoe : 0;
  const shouldResetShoe = shoePenetration >= 0.75;

  const recommendation = getSingleRecommendation(round, countState);
  const splitRecommendations = getSplitRecommendations(round, countState);

  const startSession = useCallback(
    (unitBet: number, deckCount: number) => {
      setSession((prev) => ({ ...prev, unitBet, deckCount }));
      setSettings((prev) => ({ ...prev, deckCount }));
      dispatch({ type: 'SET_PHASE', phase: 'enter_bet' });
    },
    [setSession, setSettings],
  );

  const submitBet = useCallback((bet: number) => {
    dispatch({ type: 'SUBMIT_BET', bet });
  }, []);

  const onCardClick = useCallback(
    (card: import('../types').CardValue) => {
      if (!canHitActiveHand(round)) return;
      setSession((prev) => applyTrack(prev, card));
      dispatch({ type: 'DEAL_CARD', card });
    },
    [round, setSession],
  );

  const undoLastCard = useCallback(() => {
    const card = getUndoCard(round);
    if (!card) return;
    setSession((prev) => applyUntrack(prev, card));
    dispatch({ type: 'UNDO' });
  }, [round, setSession]);

  const enterSplitMode = useCallback(() => {
    if (!canSplit(round, round.isDoubled)) return;
    dispatch({ type: 'ENTER_SPLIT' });
  }, [round]);

  const exitSplitMode = useCallback(() => {
    const extra = getExtraSplitCards(round);
    setSession((prev) => applyUntrackAll(prev, extra));
    dispatch({ type: 'EXIT_SPLIT' });
  }, [round, setSession]);

  const cancelHand = useCallback(() => {
    const cards = getAllRoundCards(round);
    setSession((prev) => applyUntrackAll(prev, cards));
    dispatch({ type: 'CANCEL' });
  }, [round, setSession]);

  const recordOutcome = useCallback(
    (outcome: Outcome, options?: { wasDoubled?: boolean }) => {
      const wasDoubled = options?.wasDoubled ?? round.isDoubled;
      const baseBet = round.bet;
      const playerCards = getPlayerCards(round);
      const rec = getRecommendationForHand(playerCards, round.dealerCards[0], countState);

      const hand: Hand = {
        id: generateId(),
        timestamp: Date.now(),
        dealerCards: [...round.dealerCards],
        playerCards: [...playerCards],
        betAmount: roundMoney(wasDoubled ? baseBet * 2 : baseBet),
        outcome,
        profitLoss: calcProfitLoss({ outcome, baseBet, wasDoubled }),
        runningCount: session.runningCount,
        trueCount,
        recommendedAction: rec?.displayAction ?? '',
        wasDoubled,
      };

      setSession((prev) => ({ ...prev, hands: [...prev.hands, hand] }));
      dispatch({ type: 'RESET_ROUND' });
    },
    [round, session.runningCount, trueCount, countState, setSession],
  );

  const recordSplitOutcome = useCallback(() => {
    const outcomes = getSplitOutcomes(round);
    if (!outcomes) return;

    const splitGroupId = generateId();
    const baseBet = round.bet;
    const recs = getSplitRecommendations(round, countState);

    const hands: Hand[] = outcomes.map((o, idx) => {
      const cards = getSplitHandCards(round)[idx];
      return {
        id: generateId(),
        timestamp: Date.now(),
        dealerCards: [...round.dealerCards],
        playerCards: [...cards],
        betAmount: roundMoney(o.wasDoubled ? baseBet * 2 : baseBet),
        outcome: o.outcome,
        profitLoss: calcProfitLoss({ outcome: o.outcome, baseBet, wasDoubled: o.wasDoubled }),
        runningCount: session.runningCount,
        trueCount,
        recommendedAction: recs[idx]?.displayAction ?? '',
        wasDoubled: o.wasDoubled,
        wasSplit: true,
        splitGroupId,
      };
    });

    setSession((prev) => ({ ...prev, hands: [...prev.hands, ...hands] }));
    dispatch({ type: 'RESET_ROUND' });
  }, [round, session.runningCount, trueCount, countState, setSession]);

  const setCardTarget = useCallback((target: CardTarget | ((prev: CardTarget) => CardTarget)) => {
    const next = typeof target === 'function' ? target(round.cardTarget) : target;
    dispatch({ type: 'SET_CARD_TARGET', target: next });
  }, [round.cardTarget]);

  const setActiveSplitHand = useCallback((index: 0 | 1) => {
    dispatch({ type: 'SET_ACTIVE_HAND', index });
  }, []);

  const setDoubled = useCallback((doubled: boolean) => {
    dispatch({ type: 'SET_DOUBLED', doubled });
  }, []);

  const toggleSplitOutcome = useCallback((handIndex: 0 | 1, outcome: Outcome) => {
    dispatch({ type: 'TOGGLE_SPLIT_OUTCOME', handIndex, outcome });
  }, []);

  const toggleSplitDoubled = useCallback((handIndex: 0 | 1) => {
    if (round.activeRound.mode !== 'split') return;
    const current = round.activeRound.hands[handIndex].wasDoubled;
    dispatch({ type: 'SET_SPLIT_DOUBLED', handIndex, doubled: !current });
  }, [round]);

  const newShoe = useCallback(() => {
    if (session.hands.length > 0) {
      setAllSessions((prev) => [...prev, session]);
    }
    setSession(createSession(settings.deckCount, session.unitBet));
    dispatch({ type: 'RESET_ROUND' });
  }, [session, settings.deckCount, setSession, setAllSessions]);

  const newSession = useCallback(() => {
    if (session.hands.length > 0) {
      setAllSessions((prev) => [...prev, session]);
    }
    setSession(createSession(settings.deckCount, 0));
    dispatch({ type: 'CANCEL' });
    dispatch({ type: 'SET_PHASE', phase: 'session_setup' });
  }, [session, settings.deckCount, setSession, setAllSessions]);

  const clearHistory = useCallback(() => {
    setAllSessions([]);
    setSession((prev) => ({ ...prev, hands: [] }));
  }, [setAllSessions, setSession]);

  const allHands = useMemo(() => {
    const archived = allSessions.flatMap((s) => s.hands);
    return [...archived, ...session.hands];
  }, [allSessions, session.hands]);

  const splitHandCards = getSplitHandCards(round);
  const splitHandTotals = getSplitHandTotals(round);
  const playerCards = getPlayerCards(round);
  const playerTotal = getHandTotal(playerCards);

  return {
    settings,
    session,
    gamePhase: round.phase,
    currentBet: round.bet,
    currentDealerCards: round.dealerCards,
    currentPlayerCards: playerCards,
    showHistory,
    runningCount: session.runningCount,
    trueCount,
    recommendation,
    splitRecommendations,
    playerTotal,
    allHands,
    cardTarget: round.cardTarget,
    recommendedBet,
    shoePenetration,
    shouldResetShoe,
    isDoubled: round.isDoubled,

    isSplitMode: isSplitMode(round),
    isAceSplit: isAceSplit(round),
    canSplitHand: canSplit(round, round.isDoubled),
    splitHandCards,
    splitHandTotals,
    activeSplitHand: getActiveHandIndex(round),
    splitHands: round.activeRound.mode === 'split' ? round.activeRound.hands : null,
    bothSplitOutcomesSelected: bothSplitOutcomesSelected(round),
    canUndo: canUndoRound(round),
    canHit: canHitActiveHand(round),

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
  };
}

// Re-export as useSession for backward compatibility during migration
export { useGameSession as useSession };

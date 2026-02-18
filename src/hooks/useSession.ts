import { useState, useCallback, useMemo } from 'react';
import type { CardValue, GamePhase, Hand, Outcome, Session, Settings } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { getHiLoValue, calculateTrueCount } from '../logic/counting';
import { generateId, calculateHandTotal, roundMoney } from '../utils/cardUtils';
import { getRecommendation } from '../logic/handCalculator';
import type { StrategyResult } from '../logic/handCalculator';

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

export function useSession() {
  const [settings, setSettings] = useLocalStorage<Settings>('bj-tracker-settings', DEFAULT_SETTINGS);
  const [session, setSession] = useLocalStorage<Session>('bj-tracker-current-session', createSession(DEFAULT_SETTINGS.deckCount));
  const [allSessions, setAllSessions] = useLocalStorage<Session[]>('bj-tracker-sessions', []);

  const [gamePhase, setGamePhase] = useState<GamePhase>(
    session.unitBet > 0 ? 'enter_bet' : 'session_setup'
  );
  const [currentBet, setCurrentBet] = useState<number>(0);
  const [currentDealerCards, setCurrentDealerCards] = useState<CardValue[]>([]);
  const [currentPlayerCards, setCurrentPlayerCards] = useState<CardValue[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [cardTarget, setCardTarget] = useState<'player' | 'dealer'>('player');

  // Split mode state
  const [isSplitMode, setIsSplitMode] = useState(false);
  const [splitHandCards, setSplitHandCards] = useState<[CardValue[], CardValue[]]>([[], []]);
  const [activeSplitHand, setActiveSplitHand] = useState<0 | 1>(0);

  // Calculate counts
  const runningCount = session.runningCount;
  const trueCount = calculateTrueCount(
    session.runningCount,
    session.cardsDealt.length,
    session.deckCount
  );

  // Current strategy recommendation
  const recommendation: StrategyResult | null = useMemo(() => {
    if (currentPlayerCards.length < 2 || currentDealerCards.length < 1) return null;
    return getRecommendation(
      currentPlayerCards,
      currentDealerCards[0],
      session.runningCount,
      session.cardsDealt.length,
      session.deckCount
    );
  }, [currentPlayerCards, currentDealerCards, session.runningCount, session.cardsDealt.length, session.deckCount]);

  // Current hand total (normal mode)
  const playerTotal = useMemo(() => {
    if (currentPlayerCards.length === 0) return null;
    return calculateHandTotal(currentPlayerCards);
  }, [currentPlayerCards]);

  // Split hand totals
  const splitHandTotals = useMemo(() => {
    if (!isSplitMode) return [null, null] as const;
    return [
      splitHandCards[0].length > 0 ? calculateHandTotal(splitHandCards[0]) : null,
      splitHandCards[1].length > 0 ? calculateHandTotal(splitHandCards[1]) : null,
    ] as const;
  }, [isSplitMode, splitHandCards]);

  // Recommended bet based on true count: unitBet * max(1, TC - 1)
  const recommendedBet = useMemo(() => {
    if (session.unitBet <= 0) return 0;
    const spread = Math.max(1, Math.floor(trueCount) - 1);
    return roundMoney(session.unitBet * spread);
  }, [session.unitBet, trueCount]);

  // Shoe penetration tracking
  const totalCardsInShoe = session.deckCount * 52;
  const shoePenetration = totalCardsInShoe > 0 ? session.cardsDealt.length / totalCardsInShoe : 0;
  const shouldResetShoe = shoePenetration >= 0.75;

  // Start session with unit bet
  const startSession = useCallback((unitBet: number, deckCount: number) => {
    setSession(prev => ({ ...prev, unitBet, deckCount }));
    setSettings(prev => ({ ...prev, deckCount }));
    setGamePhase('enter_bet');
  }, [setSession, setSettings]);

  // Add a card to the count
  const trackCard = useCallback((card: CardValue) => {
    setSession(prev => ({
      ...prev,
      runningCount: prev.runningCount + getHiLoValue(card),
      cardsDealt: [...prev.cardsDealt, card],
    }));
  }, [setSession]);

  // Remove a card from the count
  const untrackCard = useCallback((card: CardValue) => {
    setSession(prev => {
      const newCardsDealt = [...prev.cardsDealt];
      const idx = newCardsDealt.lastIndexOf(card);
      if (idx !== -1) newCardsDealt.splice(idx, 1);
      return {
        ...prev,
        runningCount: prev.runningCount - getHiLoValue(card),
        cardsDealt: newCardsDealt,
      };
    });
  }, [setSession]);

  // Handle card click based on game phase
  const onCardClick = useCallback((card: CardValue) => {
    trackCard(card);

    switch (gamePhase) {
      case 'dealer_card':
        setCurrentDealerCards([card]);
        setGamePhase('player_card_1');
        break;
      case 'player_card_1':
        setCurrentPlayerCards([card]);
        setGamePhase('player_card_2');
        break;
      case 'player_card_2':
        setCurrentPlayerCards(prev => [...prev, card]);
        setGamePhase('playing');
        break;
      case 'playing':
        if (isSplitMode && cardTarget === 'player') {
          setSplitHandCards(prev => {
            const next = [...prev] as [CardValue[], CardValue[]];
            next[activeSplitHand] = [...next[activeSplitHand], card];
            return next;
          });
        } else if (cardTarget === 'dealer') {
          setCurrentDealerCards(prev => [...prev, card]);
        } else {
          setCurrentPlayerCards(prev => [...prev, card]);
        }
        break;
      default:
        break;
    }
  }, [gamePhase, trackCard, cardTarget, isSplitMode, activeSplitHand]);

  // Submit bet and move to dealing phase
  const submitBet = useCallback((bet: number) => {
    setCurrentBet(bet);
    setGamePhase('dealer_card');
  }, []);

  // Enter split mode: split the two player cards into separate hands
  const enterSplitMode = useCallback(() => {
    if (currentPlayerCards.length >= 2) {
      setSplitHandCards([
        [currentPlayerCards[0]],
        [currentPlayerCards[1]],
      ]);
      setIsSplitMode(true);
      setActiveSplitHand(0);
      setCardTarget('player');
    }
  }, [currentPlayerCards]);

  // Exit split mode without recording: untrack extra cards dealt to split hands
  const exitSplitMode = useCallback(() => {
    if (!isSplitMode) return;
    const extraCards = [
      ...splitHandCards[0].slice(1),
      ...splitHandCards[1].slice(1),
    ];
    for (const card of extraCards) {
      untrackCard(card);
    }
    setIsSplitMode(false);
    setSplitHandCards([[], []]);
    setActiveSplitHand(0);
    setCardTarget('player');
  }, [isSplitMode, splitHandCards, untrackCard]);

  // Record hand outcome (normal / doubled)
  const recordOutcome = useCallback((outcome: Outcome, options?: { wasDoubled?: boolean }) => {
    const wasDoubled = options?.wasDoubled || false;
    const effectiveBet = roundMoney(wasDoubled ? currentBet * 2 : currentBet);
    let profitLoss = 0;
    switch (outcome) {
      case 'win':
        profitLoss = effectiveBet;
        break;
      case 'blackjack':
        profitLoss = roundMoney(currentBet * 1.5);
        break;
      case 'loss':
        profitLoss = -effectiveBet;
        break;
      case 'push':
        profitLoss = 0;
        break;
    }

    const hand: Hand = {
      id: generateId(),
      timestamp: Date.now(),
      dealerCards: [...currentDealerCards],
      playerCards: [...currentPlayerCards],
      betAmount: effectiveBet,
      outcome,
      profitLoss,
      runningCount: session.runningCount,
      trueCount,
      recommendedAction: recommendation?.displayAction || '',
      wasDoubled,
    };

    setSession(prev => ({
      ...prev,
      hands: [...prev.hands, hand],
    }));

    // Reset for next hand
    setCurrentDealerCards([]);
    setCurrentPlayerCards([]);
    setCardTarget('player');
    setGamePhase('enter_bet');
  }, [currentBet, currentDealerCards, currentPlayerCards, session.runningCount, trueCount, recommendation, setSession]);

  // Record split hand outcomes with individual hand cards
  // baseBetPerHand allows the caller to pass in a doubled base bet when splitting from a doubled hand
  const recordSplitOutcome = useCallback((
    outcomes: Array<{ outcome: Outcome; wasDoubled: boolean }>,
    baseBetPerHand?: number,
  ) => {
    const base = baseBetPerHand ?? currentBet;
    const hands: Hand[] = outcomes.map((o, idx) => {
      const effectiveBet = roundMoney(o.wasDoubled ? base * 2 : base);
      let profitLoss = 0;
      switch (o.outcome) {
        case 'win':
          profitLoss = effectiveBet;
          break;
        case 'blackjack':
          profitLoss = roundMoney(base * 1.5);
          break;
        case 'loss':
          profitLoss = -effectiveBet;
          break;
        case 'push':
          profitLoss = 0;
          break;
      }
      return {
        id: generateId(),
        timestamp: Date.now(),
        dealerCards: [...currentDealerCards],
        playerCards: [...splitHandCards[idx]],
        betAmount: effectiveBet,
        outcome: o.outcome,
        profitLoss,
        runningCount: session.runningCount,
        trueCount,
        recommendedAction: recommendation?.displayAction || '',
        wasDoubled: o.wasDoubled,
        wasSplit: true,
      };
    });

    setSession(prev => ({
      ...prev,
      hands: [...prev.hands, ...hands],
    }));

    // Reset everything
    setCurrentDealerCards([]);
    setCurrentPlayerCards([]);
    setIsSplitMode(false);
    setSplitHandCards([[], []]);
    setActiveSplitHand(0);
    setCardTarget('player');
    setGamePhase('enter_bet');
  }, [currentBet, currentDealerCards, splitHandCards, session.runningCount, trueCount, recommendation, setSession]);

  // New shoe (reset count, keep settings)
  const newShoe = useCallback(() => {
    if (session.hands.length > 0) {
      setAllSessions(prev => [...prev, session]);
    }
    setSession(createSession(settings.deckCount, session.unitBet));
    setCurrentDealerCards([]);
    setCurrentPlayerCards([]);
    setCurrentBet(0);
    setIsSplitMode(false);
    setSplitHandCards([[], []]);
    setActiveSplitHand(0);
    setCardTarget('player');
    setGamePhase('enter_bet');
  }, [session, settings.deckCount, setSession, setAllSessions]);

  // New session (go back to setup screen to change unit bet / deck count)
  const newSession = useCallback(() => {
    if (session.hands.length > 0) {
      setAllSessions(prev => [...prev, session]);
    }
    setSession(createSession(settings.deckCount, 0));
    setCurrentDealerCards([]);
    setCurrentPlayerCards([]);
    setCurrentBet(0);
    setIsSplitMode(false);
    setSplitHandCards([[], []]);
    setActiveSplitHand(0);
    setCardTarget('player');
    setGamePhase('session_setup');
  }, [session, settings.deckCount, setSession, setAllSessions]);

  // Get all hands for history (current session + archived)
  const allHands = useMemo(() => {
    const archived = allSessions.flatMap(s => s.hands);
    return [...archived, ...session.hands];
  }, [allSessions, session.hands]);

  // Undo last card in current hand
  const undoLastCard = useCallback(() => {
    // Split mode undo: remove last card from active split hand
    if (isSplitMode && gamePhase === 'playing' && cardTarget === 'player') {
      const activeHand = splitHandCards[activeSplitHand];
      if (activeHand.length > 1) {
        const lastCard = activeHand[activeHand.length - 1];
        setSplitHandCards(prev => {
          const next = [...prev] as [CardValue[], CardValue[]];
          next[activeSplitHand] = next[activeSplitHand].slice(0, -1);
          return next;
        });
        untrackCard(lastCard);
      }
      return;
    }

    // Split mode undo: if targeting dealer, undo from dealer
    if (isSplitMode && gamePhase === 'playing' && cardTarget === 'dealer' && currentDealerCards.length > 1) {
      const lastCard = currentDealerCards[currentDealerCards.length - 1];
      setCurrentDealerCards(prev => prev.slice(0, -1));
      untrackCard(lastCard);
      return;
    }

    // Normal mode undo
    if (gamePhase === 'playing' && cardTarget === 'dealer' && currentDealerCards.length > 1) {
      const lastCard = currentDealerCards[currentDealerCards.length - 1];
      setCurrentDealerCards(prev => prev.slice(0, -1));
      untrackCard(lastCard);
    } else if (gamePhase === 'playing' && currentPlayerCards.length > 2) {
      const lastCard = currentPlayerCards[currentPlayerCards.length - 1];
      setCurrentPlayerCards(prev => prev.slice(0, -1));
      untrackCard(lastCard);
    } else if (gamePhase === 'playing' && currentPlayerCards.length === 2) {
      const lastCard = currentPlayerCards[1];
      setCurrentPlayerCards(prev => prev.slice(0, 1));
      setGamePhase('player_card_2');
      untrackCard(lastCard);
    } else if (gamePhase === 'player_card_2') {
      const lastCard = currentPlayerCards[0];
      setCurrentPlayerCards([]);
      setGamePhase('player_card_1');
      untrackCard(lastCard);
    } else if (gamePhase === 'player_card_1') {
      const lastCard = currentDealerCards[0];
      setCurrentDealerCards([]);
      setGamePhase('dealer_card');
      if (lastCard) {
        untrackCard(lastCard);
      }
    }
  }, [gamePhase, currentPlayerCards, currentDealerCards, cardTarget, isSplitMode, splitHandCards, activeSplitHand, untrackCard]);

  // Cancel current hand (don't record)
  const cancelHand = useCallback(() => {
    // Collect all cards to untrack
    let allCurrentCards = [...currentDealerCards, ...currentPlayerCards];

    if (isSplitMode) {
      // The original 2 player cards are already in currentPlayerCards.
      // Extra cards dealt to split hands need to be untracked too.
      const extraSplitCards = [
        ...splitHandCards[0].slice(1),
        ...splitHandCards[1].slice(1),
      ];
      allCurrentCards = [...allCurrentCards, ...extraSplitCards];
    }

    setSession(prev => {
      let newRunningCount = prev.runningCount;
      const newCardsDealt = [...prev.cardsDealt];
      for (const card of allCurrentCards) {
        newRunningCount -= getHiLoValue(card);
        const idx = newCardsDealt.lastIndexOf(card);
        if (idx !== -1) newCardsDealt.splice(idx, 1);
      }
      return {
        ...prev,
        runningCount: newRunningCount,
        cardsDealt: newCardsDealt,
      };
    });
    setCurrentDealerCards([]);
    setCurrentPlayerCards([]);
    setCurrentBet(0);
    setIsSplitMode(false);
    setSplitHandCards([[], []]);
    setActiveSplitHand(0);
    setCardTarget('player');
    setGamePhase('enter_bet');
  }, [currentDealerCards, currentPlayerCards, isSplitMode, splitHandCards, setSession]);

  // Clear all history
  const clearHistory = useCallback(() => {
    setAllSessions([]);
    setSession(prev => ({ ...prev, hands: [] }));
  }, [setAllSessions, setSession]);

  return {
    // State
    settings,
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

    // Split state
    isSplitMode,
    splitHandCards,
    splitHandTotals,
    activeSplitHand,

    // Actions
    setCurrentBet,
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
  };
}

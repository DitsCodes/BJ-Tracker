import type { CardValue } from '../types';
import { getRecommendation } from '../logic/handCalculator';
import type { StrategyResult } from '../logic/handCalculator';
import { calculateHandTotal, hasPair } from '../utils/cardUtils';
import type { HandTotal } from '../utils/cardUtils';
import { getUndoCard } from './roundReducer';
import type { ActiveRound, RoundState } from './types';

export interface CountState {
  runningCount: number;
  cardsDealtCount: number;
  deckCount: number;
}

export function canSplit(state: RoundState, isDoubled: boolean): boolean {
  if (state.phase !== 'playing') return false;
  if (isDoubled) return false;
  if (state.activeRound.mode !== 'single') return false;
  return hasPair(state.activeRound.playerCards);
}

export function isSplitMode(state: RoundState): boolean {
  return state.activeRound.mode === 'split';
}

export function isAceSplit(state: RoundState): boolean {
  return state.activeRound.mode === 'split' && state.activeRound.splitFromAces;
}

export function canHitActiveHand(state: RoundState): boolean {
  if (state.activeRound.mode !== 'split') return true;
  const idx = state.cardTarget === 'hand1' ? 0 : state.cardTarget === 'hand2' ? 1 : -1;
  if (idx === -1) return true;
  const hand = state.activeRound.hands[idx];
  if (state.activeRound.splitFromAces && hand.cards.length >= 2) return false;
  return true;
}

export function getPlayerCards(state: RoundState): CardValue[] {
  if (state.activeRound.mode === 'single') return state.activeRound.playerCards;
  return [];
}

export function getSplitHandCards(state: RoundState): [CardValue[], CardValue[]] {
  if (state.activeRound.mode !== 'split') return [[], []];
  return [state.activeRound.hands[0].cards, state.activeRound.hands[1].cards];
}

export function getActiveHandIndex(state: RoundState): 0 | 1 {
  if (state.activeRound.mode === 'split') return state.activeRound.activeHandIndex;
  return 0;
}

export function getHandTotal(cards: CardValue[]): HandTotal | null {
  if (cards.length === 0) return null;
  return calculateHandTotal(cards);
}

export function getSplitHandTotals(state: RoundState): [HandTotal | null, HandTotal | null] {
  if (state.activeRound.mode !== 'split') return [null, null];
  return [
    getHandTotal(state.activeRound.hands[0].cards),
    getHandTotal(state.activeRound.hands[1].cards),
  ];
}

export function getRecommendationForHand(
  cards: CardValue[],
  dealerUpcard: CardValue | undefined,
  count: CountState,
): StrategyResult | null {
  if (cards.length < 2 || dealerUpcard === undefined) return null;
  return getRecommendation(
    cards,
    dealerUpcard,
    count.runningCount,
    count.cardsDealtCount,
    count.deckCount,
  );
}

export function getSingleRecommendation(state: RoundState, count: CountState): StrategyResult | null {
  if (state.activeRound.mode !== 'single') return null;
  return getRecommendationForHand(state.activeRound.playerCards, state.dealerCards[0], count);
}

export function getSplitRecommendations(
  state: RoundState,
  count: CountState,
): [StrategyResult | null, StrategyResult | null] {
  if (state.activeRound.mode !== 'split') return [null, null];
  const upcard = state.dealerCards[0];
  return [
    getRecommendationForHand(state.activeRound.hands[0].cards, upcard, count),
    getRecommendationForHand(state.activeRound.hands[1].cards, upcard, count),
  ];
}

export function getActiveSplitRecommendation(state: RoundState, count: CountState): StrategyResult | null {
  if (state.activeRound.mode !== 'split') return null;
  const idx = state.activeRound.activeHandIndex;
  const recs = getSplitRecommendations(state, count);
  return recs[idx];
}

export function bothSplitOutcomesSelected(state: RoundState): boolean {
  if (state.activeRound.mode !== 'split') return false;
  return (
    state.activeRound.hands[0].outcome !== null &&
    state.activeRound.hands[1].outcome !== null
  );
}

export function getSplitOutcomes(state: RoundState): Array<{ outcome: import('../types').Outcome; wasDoubled: boolean }> | null {
  if (state.activeRound.mode !== 'split') return null;
  const [h0, h1] = state.activeRound.hands;
  if (h0.outcome === null || h1.outcome === null) return null;
  return [
    { outcome: h0.outcome, wasDoubled: h0.wasDoubled },
    { outcome: h1.outcome, wasDoubled: h1.wasDoubled },
  ];
}

export function canUndo(state: RoundState): boolean {
  return getUndoCard(state) !== null;
}

export function getPlayerCardsForDisplay(state: RoundState): CardValue[] {
  if (state.activeRound.mode === 'single') return state.activeRound.playerCards;
  return [];
}

export function getActiveRound(state: RoundState): ActiveRound {
  return state.activeRound;
}

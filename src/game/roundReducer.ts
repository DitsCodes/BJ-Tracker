import type { CardValue } from '../types';
import type { ActiveRound, RoundAction, RoundState, SplitHandState } from './types';
import { INITIAL_ROUND } from './types';

function canHitSplitHand(round: Extract<ActiveRound, { mode: 'split' }>, handIndex: 0 | 1): boolean {
  const hand = round.hands[handIndex];
  if (round.splitFromAces && hand.cards.length >= 2) return false;
  return true;
}

export function getAllRoundCards(state: RoundState): CardValue[] {
  const cards = [...state.dealerCards];
  if (state.activeRound.mode === 'single') {
    cards.push(...state.activeRound.playerCards);
  } else {
    cards.push(...state.activeRound.hands[0].cards, ...state.activeRound.hands[1].cards);
  }
  return cards;
}

/** Returns the card removed by undo, or null if nothing to undo. */
export function getUndoCard(state: RoundState): CardValue | null {
  const { phase, dealerCards, activeRound, cardTarget } = state;

  if (phase === 'playing') {
    if (activeRound.mode === 'split') {
      if (cardTarget === 'dealer') {
        if (dealerCards.length > 1) return dealerCards[dealerCards.length - 1];
        return null;
      }
      const idx = cardTarget === 'hand1' ? 0 : 1;
      const hand = activeRound.hands[idx];
      if (hand.cards.length > 1) return hand.cards[hand.cards.length - 1];
      return null;
    }
    if (cardTarget === 'dealer') {
      if (dealerCards.length > 1) return dealerCards[dealerCards.length - 1];
      return null;
    }
    if (activeRound.playerCards.length > 2) {
      return activeRound.playerCards[activeRound.playerCards.length - 1];
    }
    if (activeRound.playerCards.length === 2) return activeRound.playerCards[1];
    return null;
  }

  if (phase === 'player_card_2' && activeRound.mode === 'single') {
    if (activeRound.playerCards.length >= 1) return activeRound.playerCards[activeRound.playerCards.length - 1];
  }
  if (phase === 'player_card_1' && activeRound.mode === 'single') {
    if (activeRound.playerCards.length >= 1) return activeRound.playerCards[0];
  }
  if (phase === 'player_card_1' && dealerCards.length >= 1) {
    return dealerCards[0];
  }
  return null;
}

/** Extra split cards beyond the initial pair (for exit split untrack). */
export function getExtraSplitCards(state: RoundState): CardValue[] {
  if (state.activeRound.mode !== 'split') return [];
  return [
    ...state.activeRound.hands[0].cards.slice(1),
    ...state.activeRound.hands[1].cards.slice(1),
  ];
}

export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  switch (action.type) {
    case 'SUBMIT_BET':
      return {
        ...INITIAL_ROUND,
        phase: 'dealer_card',
        bet: action.bet,
      };

    case 'DEAL_CARD': {
      const { card } = action;
      switch (state.phase) {
        case 'dealer_card':
          return {
            ...state,
            dealerCards: [card],
            phase: 'player_card_1',
          };
        case 'player_card_1':
          return {
            ...state,
            activeRound: { mode: 'single', playerCards: [card] },
            phase: 'player_card_2',
          };
        case 'player_card_2':
          return {
            ...state,
            activeRound: {
              mode: 'single',
              playerCards: [...(state.activeRound.mode === 'single' ? state.activeRound.playerCards : []), card],
            },
            phase: 'playing',
          };
        case 'playing': {
          if (state.cardTarget === 'dealer') {
            return { ...state, dealerCards: [...state.dealerCards, card] };
          }
          if (state.activeRound.mode === 'split') {
            const idx = state.cardTarget === 'hand1' ? 0 : 1;
            if (!canHitSplitHand(state.activeRound, idx)) return state;
            const hands = [...state.activeRound.hands] as [SplitHandState, SplitHandState];
            hands[idx] = { ...hands[idx], cards: [...hands[idx].cards, card] };
            return {
              ...state,
              activeRound: { ...state.activeRound, hands },
            };
          }
          return {
            ...state,
            activeRound: {
              mode: 'single',
              playerCards: [...state.activeRound.playerCards, card],
            },
          };
        }
        default:
          return state;
      }
    }

    case 'UNDO': {
      const { phase, dealerCards, activeRound, cardTarget } = state;

      if (phase === 'playing') {
        if (activeRound.mode === 'split') {
          if (cardTarget === 'dealer' && dealerCards.length > 1) {
            return { ...state, dealerCards: dealerCards.slice(0, -1) };
          }
          const idx = cardTarget === 'hand1' ? 0 : 1;
          const hand = activeRound.hands[idx];
          if (hand.cards.length > 1) {
            const hands = [...activeRound.hands] as [SplitHandState, SplitHandState];
            hands[idx] = { ...hands[idx], cards: hand.cards.slice(0, -1) };
            return { ...state, activeRound: { ...activeRound, hands } };
          }
          return state;
        }
        if (cardTarget === 'dealer' && dealerCards.length > 1) {
          return { ...state, dealerCards: dealerCards.slice(0, -1) };
        }
        if (activeRound.playerCards.length > 2) {
          return {
            ...state,
            activeRound: {
              mode: 'single',
              playerCards: activeRound.playerCards.slice(0, -1),
            },
          };
        }
        if (activeRound.playerCards.length === 2) {
          return {
            ...state,
            activeRound: { mode: 'single', playerCards: [activeRound.playerCards[0]] },
            phase: 'player_card_2',
          };
        }
        return state;
      }

      if (phase === 'player_card_2' && activeRound.mode === 'single' && activeRound.playerCards.length >= 1) {
        return {
          ...state,
          activeRound: { mode: 'single', playerCards: [] },
          phase: 'player_card_1',
        };
      }
      if (phase === 'player_card_1' && activeRound.mode === 'single') {
        return {
          ...state,
          dealerCards: [],
          activeRound: { mode: 'single', playerCards: [] },
          phase: 'dealer_card',
        };
      }
      return state;
    }

    case 'ENTER_SPLIT': {
      if (state.phase !== 'playing' || state.activeRound.mode !== 'single') return state;
      const { playerCards } = state.activeRound;
      if (playerCards.length !== 2) return state;
      const splitFromAces = playerCards[0] === 1 && playerCards[1] === 1;
      return {
        ...state,
        activeRound: {
          mode: 'split',
          hands: [
            { cards: [playerCards[0]], outcome: null, wasDoubled: false },
            { cards: [playerCards[1]], outcome: null, wasDoubled: false },
          ],
          activeHandIndex: 0,
          splitFromAces,
        },
        cardTarget: 'hand1',
        isDoubled: false,
      };
    }

    case 'EXIT_SPLIT': {
      if (state.activeRound.mode !== 'split') return state;
      const [c0, c1] = state.activeRound.hands;
      return {
        ...state,
        activeRound: { mode: 'single', playerCards: [c0.cards[0], c1.cards[0]] },
        cardTarget: 'hand1',
      };
    }

    case 'SET_CARD_TARGET':
      return { ...state, cardTarget: action.target };

    case 'SET_ACTIVE_HAND':
      if (state.activeRound.mode !== 'split') return state;
      return {
        ...state,
        activeRound: { ...state.activeRound, activeHandIndex: action.index },
        cardTarget: action.index === 0 ? 'hand1' : 'hand2',
      };

    case 'SET_DOUBLED':
      if (state.activeRound.mode === 'split') return state;
      return { ...state, isDoubled: action.doubled };

    case 'SET_SPLIT_OUTCOME': {
      if (state.activeRound.mode !== 'split') return state;
      const hands = [...state.activeRound.hands] as [SplitHandState, SplitHandState];
      hands[action.handIndex] = { ...hands[action.handIndex], outcome: action.outcome };
      return { ...state, activeRound: { ...state.activeRound, hands } };
    }

    case 'TOGGLE_SPLIT_OUTCOME': {
      if (state.activeRound.mode !== 'split') return state;
      const hands = [...state.activeRound.hands] as [SplitHandState, SplitHandState];
      const current = hands[action.handIndex];
      hands[action.handIndex] = {
        ...current,
        outcome: current.outcome === action.outcome ? null : action.outcome,
      };
      return { ...state, activeRound: { ...state.activeRound, hands } };
    }

    case 'SET_SPLIT_DOUBLED': {
      if (state.activeRound.mode !== 'split') return state;
      const hands = [...state.activeRound.hands] as [SplitHandState, SplitHandState];
      hands[action.handIndex] = { ...hands[action.handIndex], wasDoubled: action.doubled };
      return { ...state, activeRound: { ...state.activeRound, hands } };
    }

    case 'CANCEL':
    case 'RESET_ROUND':
      return { ...INITIAL_ROUND, phase: 'enter_bet' };

    case 'SET_PHASE':
      return { ...state, phase: action.phase };

    default:
      return state;
  }
}

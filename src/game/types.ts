import type { CardValue, GamePhase, Outcome } from '../types';

export type CardTarget = 'hand1' | 'hand2' | 'dealer';

export interface SplitHandState {
  cards: CardValue[];
  outcome: Outcome | null;
  wasDoubled: boolean;
}

export type ActiveRound =
  | { mode: 'single'; playerCards: CardValue[] }
  | {
      mode: 'split';
      hands: [SplitHandState, SplitHandState];
      activeHandIndex: 0 | 1;
      splitFromAces: boolean;
    };

export interface RoundState {
  phase: GamePhase;
  bet: number;
  dealerCards: CardValue[];
  activeRound: ActiveRound;
  cardTarget: CardTarget;
  isDoubled: boolean;
}

export const INITIAL_ROUND: RoundState = {
  phase: 'enter_bet',
  bet: 0,
  dealerCards: [],
  activeRound: { mode: 'single', playerCards: [] },
  cardTarget: 'hand1',
  isDoubled: false,
};

export type RoundAction =
  | { type: 'SUBMIT_BET'; bet: number }
  | { type: 'DEAL_CARD'; card: CardValue }
  | { type: 'UNDO' }
  | { type: 'ENTER_SPLIT' }
  | { type: 'EXIT_SPLIT' }
  | { type: 'SET_CARD_TARGET'; target: CardTarget }
  | { type: 'SET_ACTIVE_HAND'; index: 0 | 1 }
  | { type: 'SET_DOUBLED'; doubled: boolean }
  | { type: 'SET_SPLIT_OUTCOME'; handIndex: 0 | 1; outcome: Outcome }
  | { type: 'TOGGLE_SPLIT_OUTCOME'; handIndex: 0 | 1; outcome: Outcome }
  | { type: 'SET_SPLIT_DOUBLED'; handIndex: 0 | 1; doubled: boolean }
  | { type: 'CANCEL' }
  | { type: 'RESET_ROUND' }
  | { type: 'SET_PHASE'; phase: GamePhase };

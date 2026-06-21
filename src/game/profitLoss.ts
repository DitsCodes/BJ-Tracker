import type { Outcome } from '../types';
import { roundMoney } from '../utils/cardUtils';

export interface ProfitLossInput {
  outcome: Outcome;
  baseBet: number;
  wasDoubled?: boolean;
}

/** Single source of truth for hand profit/loss calculation. */
export function calcProfitLoss({ outcome, baseBet, wasDoubled = false }: ProfitLossInput): number {
  const effectiveBet = roundMoney(wasDoubled ? baseBet * 2 : baseBet);
  switch (outcome) {
    case 'win':
      return effectiveBet;
    case 'blackjack':
      return roundMoney(baseBet * 1.5);
    case 'loss':
      return -effectiveBet;
    case 'push':
      return 0;
  }
}

export function calcEffectiveBet(baseBet: number, wasDoubled = false): number {
  return roundMoney(wasDoubled ? baseBet * 2 : baseBet);
}

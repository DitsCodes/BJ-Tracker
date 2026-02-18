import type { StrategyAction } from '../types';

/**
 * Basic Strategy Tables
 * Dealer upcard index: 2=0, 3=1, 4=2, 5=3, 6=4, 7=5, 8=6, 9=7, 10=8, A(11)=9
 */

function dealerIdx(dealerVal: number): number {
  if (dealerVal === 11) return 9; // Ace
  return dealerVal - 2;
}

// Hard totals: rows = player total 5-21, cols = dealer 2-A
// H=Hit, S=Stand, D=Double(hit if can't), Rh=Surrender(hit if can't)
const HARD_TABLE: Record<number, StrategyAction[]> = {
  //                2     3     4     5     6     7     8     9    10     A
  5:             ['H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H'],
  6:             ['H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H'],
  7:             ['H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H'],
  8:             ['H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H',  'H'],
  9:             ['H',  'D',  'D',  'D',  'D',  'H',  'H',  'H',  'H',  'H'],
  10:            ['D',  'D',  'D',  'D',  'D',  'D',  'D',  'D',  'H',  'H'],
  11:            ['D',  'D',  'D',  'D',  'D',  'D',  'D',  'D',  'D',  'D'],
  12:            ['H',  'H',  'S',  'S',  'S',  'H',  'H',  'H',  'H',  'H'],
  13:            ['S',  'S',  'S',  'S',  'S',  'H',  'H',  'H',  'H',  'H'],
  14:            ['S',  'S',  'S',  'S',  'S',  'H',  'H',  'H',  'H',  'H'],
  15:            ['S',  'S',  'S',  'S',  'S',  'H',  'H',  'H', 'Rh',  'H'],
  16:            ['S',  'S',  'S',  'S',  'S',  'H',  'H', 'Rh', 'Rh', 'Rh'],
  17:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S', 'Rs'],
  18:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
  19:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
  20:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
  21:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
};

// Soft totals: rows = soft total (A+X), cols = dealer 2-A
const SOFT_TABLE: Record<number, StrategyAction[]> = {
  //                2     3     4     5     6     7     8     9    10     A
  13:            ['H',  'H',  'H',  'D',  'D',  'H',  'H',  'H',  'H',  'H'],
  14:            ['H',  'H',  'H',  'D',  'D',  'H',  'H',  'H',  'H',  'H'],
  15:            ['H',  'H',  'D',  'D',  'D',  'H',  'H',  'H',  'H',  'H'],
  16:            ['H',  'H',  'D',  'D',  'D',  'H',  'H',  'H',  'H',  'H'],
  17:            ['H',  'D',  'D',  'D',  'D',  'H',  'H',  'H',  'H',  'H'],
  18:            ['D',  'D',  'D',  'D',  'D',  'S',  'S',  'H',  'H',  'H'],
  19:            ['S',  'S',  'S',  'S',  'D',  'S',  'S',  'S',  'S',  'S'],
  20:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
  21:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
};

// Pair splitting: rows = pair value (2-2 through A-A), cols = dealer 2-A
// P=Split, H=Hit, S=Stand, D=Double, Rp=Surrender/Split
const PAIR_TABLE: Record<number, StrategyAction[]> = {
  //                2     3     4     5     6     7     8     9    10     A
  2:             ['P',  'P',  'P',  'P',  'P',  'P',  'H',  'H',  'H',  'H'],
  3:             ['P',  'P',  'P',  'P',  'P',  'P',  'H',  'H',  'H',  'H'],
  4:             ['H',  'H',  'H',  'P',  'P',  'H',  'H',  'H',  'H',  'H'],
  5:             ['D',  'D',  'D',  'D',  'D',  'D',  'D',  'D',  'H',  'H'],
  6:             ['P',  'P',  'P',  'P',  'P',  'H',  'H',  'H',  'H',  'H'],
  7:             ['P',  'P',  'P',  'P',  'P',  'P',  'H',  'H',  'H',  'H'],
  8:             ['P',  'P',  'P',  'P',  'P',  'P',  'P',  'P',  'P', 'Rp'],
  9:             ['P',  'P',  'P',  'P',  'P',  'S',  'P',  'P',  'S',  'S'],
  10:            ['S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S',  'S'],
  11:            ['P',  'P',  'P',  'P',  'P',  'P',  'P',  'P',  'P',  'P'], // Aces
};

export function getBasicStrategy(
  playerTotal: number,
  isSoft: boolean,
  isPair: boolean,
  pairValue: number,
  dealerUpcard: number // 2-11 where 11=Ace
): StrategyAction {
  const di = dealerIdx(dealerUpcard);

  // Check pairs first
  if (isPair && PAIR_TABLE[pairValue]) {
    return PAIR_TABLE[pairValue][di];
  }

  // Soft totals
  if (isSoft && SOFT_TABLE[playerTotal]) {
    return SOFT_TABLE[playerTotal][di];
  }

  // Hard totals
  if (HARD_TABLE[playerTotal]) {
    return HARD_TABLE[playerTotal][di];
  }

  // Default: if total <= 4, hit; if total > 21, stand (bust)
  if (playerTotal <= 4) return 'H';
  return 'S';
}

export function formatAction(action: StrategyAction): string {
  const map: Record<StrategyAction, string> = {
    H: 'HIT',
    S: 'STAND',
    D: 'DOUBLE DOWN',
    P: 'SPLIT',
    Rh: 'SURRENDER (or Hit)',
    Rs: 'SURRENDER (or Stand)',
    Rp: 'SURRENDER (or Split)',
  };
  return map[action] || action;
}

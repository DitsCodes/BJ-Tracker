import type { StrategyAction } from '../types';

/**
 * Illustrious 18 - True Count Deviations
 * These override basic strategy when the true count meets the threshold.
 *
 * Each deviation specifies:
 * - playerTotal: the player's hand total
 * - isSoft: whether it's a soft hand
 * - isPair: whether it's a pair
 * - pairValue: the pair value (if isPair)
 * - dealerUpcard: dealer's upcard value (2-11, 11=Ace)
 * - trueCountThreshold: minimum TC to apply deviation
 * - deviationAction: the action to take when TC meets threshold
 * - direction: 'gte' = apply when TC >= threshold, 'lte' = apply when TC <= threshold
 */
interface Deviation {
  playerTotal: number;
  isSoft: boolean;
  isPair: boolean;
  pairValue?: number;
  dealerUpcard: number;
  trueCountThreshold: number;
  deviationAction: StrategyAction;
  direction: 'gte' | 'lte';
  description: string;
}

const ILLUSTRIOUS_18: Deviation[] = [
  // 1. 16 vs 10: Stand at TC >= 0 (basic says Hit)
  { playerTotal: 16, isSoft: false, isPair: false, dealerUpcard: 10, trueCountThreshold: 0, deviationAction: 'S', direction: 'gte', description: '16 vs 10: Stand (TC >= 0)' },
  // 2. 15 vs 10: Stand at TC >= +4
  { playerTotal: 15, isSoft: false, isPair: false, dealerUpcard: 10, trueCountThreshold: 4, deviationAction: 'S', direction: 'gte', description: '15 vs 10: Stand (TC >= +4)' },
  // 3. 10 vs 10: Double at TC >= +4
  { playerTotal: 10, isSoft: false, isPair: false, dealerUpcard: 10, trueCountThreshold: 4, deviationAction: 'D', direction: 'gte', description: '10 vs 10: Double (TC >= +4)' },
  // 4. 12 vs 3: Stand at TC >= +2
  { playerTotal: 12, isSoft: false, isPair: false, dealerUpcard: 3, trueCountThreshold: 2, deviationAction: 'S', direction: 'gte', description: '12 vs 3: Stand (TC >= +2)' },
  // 5. 12 vs 2: Stand at TC >= +3
  { playerTotal: 12, isSoft: false, isPair: false, dealerUpcard: 2, trueCountThreshold: 3, deviationAction: 'S', direction: 'gte', description: '12 vs 2: Stand (TC >= +3)' },
  // 6. 11 vs A: Double at TC >= +1
  { playerTotal: 11, isSoft: false, isPair: false, dealerUpcard: 11, trueCountThreshold: 1, deviationAction: 'D', direction: 'gte', description: '11 vs A: Double (TC >= +1)' },
  // 7. 9 vs 2: Double at TC >= +1
  { playerTotal: 9, isSoft: false, isPair: false, dealerUpcard: 2, trueCountThreshold: 1, deviationAction: 'D', direction: 'gte', description: '9 vs 2: Double (TC >= +1)' },
  // 8. 10 vs A: Double at TC >= +4
  { playerTotal: 10, isSoft: false, isPair: false, dealerUpcard: 11, trueCountThreshold: 4, deviationAction: 'D', direction: 'gte', description: '10 vs A: Double (TC >= +4)' },
  // 9. 9 vs 7: Double at TC >= +3
  { playerTotal: 9, isSoft: false, isPair: false, dealerUpcard: 7, trueCountThreshold: 3, deviationAction: 'D', direction: 'gte', description: '9 vs 7: Double (TC >= +3)' },
  // 10. 16 vs 9: Stand at TC >= +5
  { playerTotal: 16, isSoft: false, isPair: false, dealerUpcard: 9, trueCountThreshold: 5, deviationAction: 'S', direction: 'gte', description: '16 vs 9: Stand (TC >= +5)' },
  // 11. 13 vs 2: Hit at TC <= -1
  { playerTotal: 13, isSoft: false, isPair: false, dealerUpcard: 2, trueCountThreshold: -1, deviationAction: 'H', direction: 'lte', description: '13 vs 2: Hit (TC <= -1)' },
  // 12. 12 vs 4: Hit at TC <= 0
  { playerTotal: 12, isSoft: false, isPair: false, dealerUpcard: 4, trueCountThreshold: 0, deviationAction: 'H', direction: 'lte', description: '12 vs 4: Hit (TC <= 0)' },
  // 13. 12 vs 5: Hit at TC <= -2
  { playerTotal: 12, isSoft: false, isPair: false, dealerUpcard: 5, trueCountThreshold: -2, deviationAction: 'H', direction: 'lte', description: '12 vs 5: Hit (TC <= -2)' },
  // 14. 12 vs 6: Hit at TC <= -1
  { playerTotal: 12, isSoft: false, isPair: false, dealerUpcard: 6, trueCountThreshold: -1, deviationAction: 'H', direction: 'lte', description: '12 vs 6: Hit (TC <= -1)' },
  // 15. 13 vs 3: Hit at TC <= -2
  { playerTotal: 13, isSoft: false, isPair: false, dealerUpcard: 3, trueCountThreshold: -2, deviationAction: 'H', direction: 'lte', description: '13 vs 3: Hit (TC <= -2)' },
  // 16. 10-10 (pair of 10s) vs 5: Split at TC >= +5
  { playerTotal: 20, isSoft: false, isPair: true, pairValue: 10, dealerUpcard: 5, trueCountThreshold: 5, deviationAction: 'P', direction: 'gte', description: '10,10 vs 5: Split (TC >= +5)' },
  // 17. 10-10 vs 6: Split at TC >= +4
  { playerTotal: 20, isSoft: false, isPair: true, pairValue: 10, dealerUpcard: 6, trueCountThreshold: 4, deviationAction: 'P', direction: 'gte', description: '10,10 vs 6: Split (TC >= +4)' },
  // 18. 10 vs 10 (double): already covered at index 2
  // Insurance deviation (handled separately)
];

// Insurance: take insurance at TC >= +3
export const INSURANCE_TC_THRESHOLD = 3;

export function getDeviation(
  playerTotal: number,
  isSoft: boolean,
  isPair: boolean,
  pairValue: number,
  dealerUpcard: number,
  trueCount: number
): { action: StrategyAction; description: string } | null {
  for (const dev of ILLUSTRIOUS_18) {
    const matchTotal = dev.playerTotal === playerTotal;
    const matchSoft = dev.isSoft === isSoft;
    const matchPair = dev.isPair === isPair && (!dev.isPair || dev.pairValue === pairValue);
    const matchDealer = dev.dealerUpcard === dealerUpcard;

    if (matchTotal && matchSoft && matchPair && matchDealer) {
      const applies =
        dev.direction === 'gte'
          ? trueCount >= dev.trueCountThreshold
          : trueCount <= dev.trueCountThreshold;

      if (applies) {
        return { action: dev.deviationAction, description: dev.description };
      }
    }
  }

  return null;
}

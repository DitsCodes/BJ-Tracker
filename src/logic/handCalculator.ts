import type { CardValue, StrategyAction } from '../types';
import { calculateHandTotal, hasPair, getPairValue, getDealerValue } from '../utils/cardUtils';
import { getBasicStrategy, formatAction } from './strategy';
import { getDeviation } from './deviations';
import { calculateTrueCount } from './counting';

export interface StrategyResult {
  action: StrategyAction;
  displayAction: string;
  isDeviation: boolean;
  deviationDescription: string;
  playerTotal: number;
  isSoft: boolean;
  isPair: boolean;
}

export function getRecommendation(
  playerCards: CardValue[],
  dealerUpcard: CardValue,
  runningCount: number,
  cardsDealtCount: number,
  totalDecks: number
): StrategyResult | null {
  if (playerCards.length < 2) return null;

  const handTotal = calculateHandTotal(playerCards);
  if (handTotal.isBust) return null;
  if (handTotal.isBlackjack) return null;

  const dealerVal = getDealerValue(dealerUpcard);
  const isPair = hasPair(playerCards);
  const pairValue = isPair ? getPairValue(playerCards) : 0;

  // Calculate true count
  const trueCount = calculateTrueCount(runningCount, cardsDealtCount, totalDecks);

  // Check for deviation first
  const deviation = getDeviation(
    handTotal.total,
    handTotal.isSoft,
    isPair,
    pairValue,
    dealerVal,
    trueCount
  );

  if (deviation) {
    return {
      action: deviation.action,
      displayAction: formatAction(deviation.action),
      isDeviation: true,
      deviationDescription: deviation.description,
      playerTotal: handTotal.total,
      isSoft: handTotal.isSoft,
      isPair,
    };
  }

  // Fall back to basic strategy
  const basicAction = getBasicStrategy(
    handTotal.total,
    handTotal.isSoft,
    isPair,
    pairValue,
    dealerVal
  );

  return {
    action: basicAction,
    displayAction: formatAction(basicAction),
    isDeviation: false,
    deviationDescription: '',
    playerTotal: handTotal.total,
    isSoft: handTotal.isSoft,
    isPair,
  };
}

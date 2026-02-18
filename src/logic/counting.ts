import type { CardValue } from '../types';

/**
 * Hi-Lo card counting system
 * 2-6: +1
 * 7-9: 0
 * 10, J, Q, K, A: -1
 */
export function getHiLoValue(card: CardValue): number {
  if (card >= 2 && card <= 6) return 1;
  if (card >= 7 && card <= 9) return 0;
  // 10, J(11), Q(12), K(13), A(1)
  return -1;
}

/** Calculate running count from a list of dealt cards */
export function calculateRunningCount(cardsDealt: CardValue[]): number {
  let count = 0;
  for (const card of cardsDealt) {
    count += getHiLoValue(card);
  }
  return count;
}

/** Calculate true count = running count / decks remaining */
export function calculateTrueCount(
  runningCount: number,
  cardsDealt: number,
  totalDecks: number
): number {
  const totalCards = totalDecks * 52;
  const cardsRemaining = totalCards - cardsDealt;
  const decksRemaining = cardsRemaining / 52;
  if (decksRemaining <= 0) return runningCount; // edge case
  return Math.round((runningCount / decksRemaining) * 10) / 10; // 1 decimal
}

/** Get decks remaining */
export function getDecksRemaining(cardsDealt: number, totalDecks: number): number {
  const totalCards = totalDecks * 52;
  const remaining = totalCards - cardsDealt;
  return Math.round((remaining / 52) * 10) / 10;
}

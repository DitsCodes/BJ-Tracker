import type { CardValue } from '../types';

const CARD_NAMES: Record<CardValue, string> = {
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
};

export const ALL_CARD_VALUES: CardValue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

export function getCardName(card: CardValue): string {
  return CARD_NAMES[card];
}

/** Get the blackjack numeric value of a card (J/Q/K = 10, A = 11 or 1) */
export function getCardPoints(card: CardValue): number {
  if (card >= 11) return 10; // J, Q, K
  if (card === 1) return 11; // Ace (handled as 11, reduced later)
  return card;
}

/** Get the dealer upcard value for strategy lookups (2-11, where 11=Ace) */
export function getDealerValue(card: CardValue): number {
  if (card === 1) return 11; // Ace
  if (card >= 11) return 10; // Face cards
  return card;
}

export interface HandTotal {
  total: number;
  isSoft: boolean;
  isBust: boolean;
  isBlackjack: boolean;
}

/** Calculate the best total for a hand */
export function calculateHandTotal(cards: CardValue[]): HandTotal {
  let total = 0;
  let aceCount = 0;

  for (const card of cards) {
    total += getCardPoints(card);
    if (card === 1) aceCount++;
  }

  // Reduce aces from 11 to 1 as needed
  let soft = aceCount > 0;
  while (total > 21 && aceCount > 0) {
    total -= 10;
    aceCount--;
  }

  // Soft only if at least one ace is still counted as 11
  soft = aceCount > 0 && total <= 21;

  const isBlackjack = cards.length === 2 && total === 21;

  return {
    total,
    isSoft: soft,
    isBust: total > 21,
    isBlackjack,
  };
}

/** Check if player has a pair (first two cards same BJ value) */
export function hasPair(cards: CardValue[]): boolean {
  if (cards.length !== 2) return false;
  const v1 = cards[0] >= 11 ? 10 : cards[0];
  const v2 = cards[1] >= 11 ? 10 : cards[1];
  return v1 === v2;
}

/** Get the pair value for strategy lookup */
export function getPairValue(cards: CardValue[]): number {
  const v = cards[0] >= 11 ? 10 : cards[0] === 1 ? 11 : cards[0];
  return v;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Round a monetary value to 2 decimal places to avoid floating point drift */
export function roundMoney(val: number): number {
  return Math.round(val * 100) / 100;
}

import { describe, it, expect } from 'vitest';
import { calculateStats, groupIntoRounds } from '../utils/stats';
import type { Hand } from '../types';

function makeHand(overrides: Partial<Hand> = {}): Hand {
  return {
    id: '1',
    timestamp: Date.now(),
    dealerCards: [6],
    playerCards: [8, 8],
    betAmount: 10,
    outcome: 'win',
    profitLoss: 10,
    runningCount: 0,
    trueCount: 0,
    recommendedAction: 'SPLIT',
    ...overrides,
  };
}

describe('groupIntoRounds', () => {
  it('groups split hands with same splitGroupId', () => {
    const hands = [
      makeHand({ id: '1', splitGroupId: 'g1', profitLoss: 10 }),
      makeHand({ id: '2', splitGroupId: 'g1', outcome: 'loss', profitLoss: -10 }),
    ];
    const rounds = groupIntoRounds(hands);
    expect(rounds).toHaveLength(1);
    expect(rounds[0].hands).toHaveLength(2);
    expect(rounds[0].netProfitLoss).toBe(0);
  });

  it('keeps non-split hands as individual rounds', () => {
    const hands = [makeHand({ id: '1' }), makeHand({ id: '2', profitLoss: -10, outcome: 'loss' })];
    expect(groupIntoRounds(hands)).toHaveLength(2);
  });
});

describe('calculateStats streak on rounds', () => {
  it('treats split round as one streak step', () => {
    const hands = [
      makeHand({ id: '1', profitLoss: 10 }),
      makeHand({ id: '2', splitGroupId: 'g1', profitLoss: 10 }),
      makeHand({ id: '3', splitGroupId: 'g1', outcome: 'loss', profitLoss: -10 }),
    ];
    const stats = calculateStats(hands);
    expect(stats.totalRounds).toBe(2);
    expect(stats.profitHistory).toEqual([10, 10]);
    expect(stats.currentStreak.type).toBe('push');
    expect(stats.currentStreak.count).toBe(1);
  });

  it('continues win streak across rounds', () => {
    const hands = [
      makeHand({ id: '1', profitLoss: 10 }),
      makeHand({ id: '2', profitLoss: 15, outcome: 'blackjack' }),
    ];
    const stats = calculateStats(hands);
    expect(stats.currentStreak.type).toBe('win');
    expect(stats.currentStreak.count).toBe(2);
  });
});

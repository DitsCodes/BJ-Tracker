import { describe, it, expect } from 'vitest';
import { calcProfitLoss, calcEffectiveBet } from '../game/profitLoss';

describe('calcProfitLoss', () => {
  it('calculates win at 1:1', () => {
    expect(calcProfitLoss({ outcome: 'win', baseBet: 10 })).toBe(10);
  });

  it('calculates doubled win', () => {
    expect(calcProfitLoss({ outcome: 'win', baseBet: 10, wasDoubled: true })).toBe(20);
  });

  it('calculates blackjack at 3:2', () => {
    expect(calcProfitLoss({ outcome: 'blackjack', baseBet: 10 })).toBe(15);
  });

  it('calculates loss', () => {
    expect(calcProfitLoss({ outcome: 'loss', baseBet: 10 })).toBe(-10);
  });

  it('calculates doubled loss', () => {
    expect(calcProfitLoss({ outcome: 'loss', baseBet: 10, wasDoubled: true })).toBe(-20);
  });

  it('calculates push as zero', () => {
    expect(calcProfitLoss({ outcome: 'push', baseBet: 10 })).toBe(0);
  });
});

describe('calcEffectiveBet', () => {
  it('returns base bet when not doubled', () => {
    expect(calcEffectiveBet(10)).toBe(10);
  });

  it('returns doubled bet', () => {
    expect(calcEffectiveBet(10, true)).toBe(20);
  });
});

import { describe, it, expect } from 'vitest';
import { roundReducer, getAllRoundCards, getExtraSplitCards } from '../game/roundReducer';
import { INITIAL_ROUND } from '../game/types';
import { canSplit, isAceSplit, getSplitHandCards } from '../game/roundSelectors';

function dealPair() {
  let state = roundReducer(INITIAL_ROUND, { type: 'SUBMIT_BET', bet: 10 });
  state = roundReducer(state, { type: 'DEAL_CARD', card: 6 }); // dealer 6
  state = roundReducer(state, { type: 'DEAL_CARD', card: 8 }); // player 8
  state = roundReducer(state, { type: 'DEAL_CARD', card: 8 }); // player 8 pair
  return state;
}

describe('roundReducer split flow', () => {
  it('deals a pair and enters split mode', () => {
    const state = dealPair();
    expect(state.phase).toBe('playing');
    expect(canSplit(state, false)).toBe(true);

    const split = roundReducer(state, { type: 'ENTER_SPLIT' });
    expect(split.activeRound.mode).toBe('split');
    expect(getSplitHandCards(split)).toEqual([[8], [8]]);
  });

  it('rejects split on non-pair via canSplit', () => {
    let state = roundReducer(INITIAL_ROUND, { type: 'SUBMIT_BET', bet: 10 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 6 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 8 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 3 });
    expect(canSplit(state, false)).toBe(false);
  });

  it('rejects split when doubled', () => {
    const state = { ...dealPair(), isDoubled: true };
    expect(canSplit(state, true)).toBe(false);
  });

  it('hits each split hand independently', () => {
    let state = roundReducer(dealPair(), { type: 'ENTER_SPLIT' });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 5 }); // hit hand 1
    expect(getSplitHandCards(state)[0]).toEqual([8, 5]);

    state = roundReducer(state, { type: 'SET_ACTIVE_HAND', index: 1 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 2 }); // hit hand 2
    expect(getSplitHandCards(state)[1]).toEqual([8, 2]);
  });

  it('cancel clears all round cards', () => {
    let state = roundReducer(dealPair(), { type: 'ENTER_SPLIT' });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 5 });
    const cardsBefore = getAllRoundCards(state);
    expect(cardsBefore.length).toBe(4); // dealer + 2 split hands + 1 hit

    state = roundReducer(state, { type: 'CANCEL' });
    expect(state.phase).toBe('enter_bet');
    expect(getAllRoundCards(state).length).toBe(0);
  });

  it('exit split restores single hand with original pair', () => {
    let state = roundReducer(dealPair(), { type: 'ENTER_SPLIT' });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 5 });
    const extra = getExtraSplitCards(state);
    expect(extra).toEqual([5]);

    state = roundReducer(state, { type: 'EXIT_SPLIT' });
    expect(state.activeRound.mode).toBe('single');
    if (state.activeRound.mode === 'single') {
      expect(state.activeRound.playerCards).toEqual([8, 8]);
    }
  });

  it('ace split limits to one card per hand', () => {
    let state = roundReducer(INITIAL_ROUND, { type: 'SUBMIT_BET', bet: 10 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 6 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 1 }); // Ace
    state = roundReducer(state, { type: 'DEAL_CARD', card: 1 }); // Ace
    state = roundReducer(state, { type: 'ENTER_SPLIT' });
    expect(isAceSplit(state)).toBe(true);

    state = roundReducer(state, { type: 'DEAL_CARD', card: 10 }); // one card to hand 1
    expect(getSplitHandCards(state)[0]).toEqual([1, 10]);

    // second hit on hand 1 should be rejected
    state = roundReducer(state, { type: 'DEAL_CARD', card: 5 });
    expect(getSplitHandCards(state)[0]).toEqual([1, 10]);
  });

  it('undo removes last card from active split hand', () => {
    let state = roundReducer(dealPair(), { type: 'ENTER_SPLIT' });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 5 });
    state = roundReducer(state, { type: 'UNDO' });
    expect(getSplitHandCards(state)[0]).toEqual([8]);
  });
});

describe('canSplit', () => {
  it('allows pair of 10s (J-J)', () => {
    let state = roundReducer(INITIAL_ROUND, { type: 'SUBMIT_BET', bet: 10 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 6 });
    state = roundReducer(state, { type: 'DEAL_CARD', card: 11 }); // Jack
    state = roundReducer(state, { type: 'DEAL_CARD', card: 13 }); // King
    expect(canSplit(state, false)).toBe(true);
  });
});

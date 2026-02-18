import type { Hand } from '../types';

export interface SessionStats {
  totalHands: number;
  wins: number;
  losses: number;
  pushes: number;
  blackjacks: number;
  doubles: number;
  splits: number;
  winRate: number;
  netProfitLoss: number;
  averageBet: number;
  biggestWin: number;
  biggestLoss: number;
  currentStreak: { type: 'win' | 'loss' | 'push' | 'none'; count: number };
  profitHistory: number[]; // running P/L after each hand
}

export function calculateStats(hands: Hand[]): SessionStats {
  if (hands.length === 0) {
    return {
      totalHands: 0,
      wins: 0,
      losses: 0,
      pushes: 0,
      blackjacks: 0,
      doubles: 0,
      splits: 0,
      winRate: 0,
      netProfitLoss: 0,
      averageBet: 0,
      biggestWin: 0,
      biggestLoss: 0,
      currentStreak: { type: 'none', count: 0 },
      profitHistory: [],
    };
  }

  let wins = 0;
  let losses = 0;
  let pushes = 0;
  let blackjacks = 0;
  let doubles = 0;
  let splits = 0;
  let netProfitLoss = 0;
  let totalBet = 0;
  let biggestWin = 0;
  let biggestLoss = 0;
  const profitHistory: number[] = [];

  for (const hand of hands) {
    totalBet += hand.betAmount;
    netProfitLoss += hand.profitLoss;
    profitHistory.push(netProfitLoss);

    if (hand.profitLoss > biggestWin) biggestWin = hand.profitLoss;
    if (hand.profitLoss < biggestLoss) biggestLoss = hand.profitLoss;

    if (hand.wasDoubled) doubles++;
    if (hand.wasSplit) splits++;

    switch (hand.outcome) {
      case 'win':
        wins++;
        break;
      case 'blackjack':
        blackjacks++;
        wins++;
        break;
      case 'loss':
        losses++;
        break;
      case 'push':
        pushes++;
        break;
    }
  }

  // Calculate current streak
  let streakType: 'win' | 'loss' | 'push' | 'none' = 'none';
  let streakCount = 0;
  for (let i = hands.length - 1; i >= 0; i--) {
    const outcome: 'win' | 'loss' | 'push' = hands[i].outcome === 'blackjack' ? 'win' : hands[i].outcome as 'win' | 'loss' | 'push';
    if (streakType === 'none') {
      streakType = outcome;
      streakCount = 1;
    } else if (outcome === streakType) {
      streakCount++;
    } else {
      break;
    }
  }

  const decisiveHands = wins + losses; // exclude pushes from win rate
  const winRate = decisiveHands > 0 ? (wins / decisiveHands) * 100 : 0;

  return {
    totalHands: hands.length,
    wins,
    losses,
    pushes,
    blackjacks,
    doubles,
    splits,
    winRate,
    netProfitLoss,
    averageBet: totalBet / hands.length,
    biggestWin,
    biggestLoss,
    currentStreak: { type: streakType, count: streakCount },
    profitHistory,
  };
}

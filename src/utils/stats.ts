import type { Hand } from '../types';

export interface SessionStats {
  totalHands: number;
  totalRounds: number;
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
  profitHistory: number[];
}

export interface RoundGroup {
  hands: Hand[];
  netProfitLoss: number;
  splitGroupId?: string;
}

/** Group consecutive hands; split pairs share a splitGroupId. */
export function groupIntoRounds(hands: Hand[]): RoundGroup[] {
  const rounds: RoundGroup[] = [];
  let i = 0;
  while (i < hands.length) {
    const hand = hands[i];
    if (
      hand.splitGroupId &&
      i + 1 < hands.length &&
      hands[i + 1].splitGroupId === hand.splitGroupId
    ) {
      const group = [hand, hands[i + 1]];
      rounds.push({
        hands: group,
        netProfitLoss: group.reduce((sum, h) => sum + h.profitLoss, 0),
        splitGroupId: hand.splitGroupId,
      });
      i += 2;
    } else {
      rounds.push({
        hands: [hand],
        netProfitLoss: hand.profitLoss,
        splitGroupId: hand.splitGroupId,
      });
      i += 1;
    }
  }
  return rounds;
}

function roundOutcome(netPL: number): 'win' | 'loss' | 'push' {
  if (netPL > 0) return 'win';
  if (netPL < 0) return 'loss';
  return 'push';
}

export function calculateStats(hands: Hand[]): SessionStats {
  if (hands.length === 0) {
    return {
      totalHands: 0,
      totalRounds: 0,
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

  const rounds = groupIntoRounds(hands);
  let runningPL = 0;
  for (const round of rounds) {
    runningPL += round.netProfitLoss;
    profitHistory.push(runningPL);
  }

  let streakType: 'win' | 'loss' | 'push' | 'none' = 'none';
  let streakCount = 0;
  for (let i = rounds.length - 1; i >= 0; i--) {
    const outcome = roundOutcome(rounds[i].netProfitLoss);
    if (streakType === 'none') {
      streakType = outcome;
      streakCount = 1;
    } else if (outcome === streakType) {
      streakCount++;
    } else {
      break;
    }
  }

  const decisiveHands = wins + losses;
  const winRate = decisiveHands > 0 ? (wins / decisiveHands) * 100 : 0;

  return {
    totalHands: hands.length,
    totalRounds: rounds.length,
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

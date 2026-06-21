// Card value: 1=Ace, 2-10=number cards, 11=Jack, 12=Queen, 13=King
export type CardValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export type Outcome = 'win' | 'loss' | 'push' | 'blackjack';

export type GamePhase =
  | 'session_setup'
  | 'enter_bet'
  | 'dealer_card'
  | 'player_card_1'
  | 'player_card_2'
  | 'playing';

export type StrategyAction = 'H' | 'S' | 'D' | 'P' | 'Rh' | 'Rs' | 'Rp';
// H=Hit, S=Stand, D=Double, P=Split, Rh=Surrender/Hit, Rs=Surrender/Stand, Rp=Surrender/Split

export interface Hand {
  id: string;
  timestamp: number;
  dealerCards: CardValue[];
  playerCards: CardValue[];
  betAmount: number;
  outcome: Outcome;
  profitLoss: number;
  runningCount: number;
  trueCount: number;
  recommendedAction: string;
  wasDoubled?: boolean;
  wasSplit?: boolean;
  splitGroupId?: string;
}

export interface Session {
  id: string;
  deckCount: number;
  unitBet: number;
  hands: Hand[];
  runningCount: number;
  cardsDealt: CardValue[];
}

export interface Settings {
  deckCount: number;
}

export interface AppState {
  session: Session;
  settings: Settings;
  gamePhase: GamePhase;
  currentDealerCards: CardValue[];
  currentPlayerCards: CardValue[];
  currentBet: number;
  showHistory: boolean;
}

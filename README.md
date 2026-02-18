# BJ Tracker

A blackjack hand tracker with card counting and basic strategy recommendations, built for online/crypto casino players.

## Features

- **Card Counting (Hi-Lo)** - Tracks running count and true count across hands with configurable deck count (1/2/4/6/8)
- **Basic Strategy Engine** - Recommends the optimal play based on standard basic strategy charts
- **True Count Deviations (Illustrious 18)** - Automatically adjusts recommendations when the true count warrants a deviation from basic strategy
- **Hand History & Statistics** - Tracks all hands played with profit/loss, win rate, streaks, and a P/L chart over time
- **Persistent Storage** - All data saved to localStorage (survives page refreshes)
- **Simple Click Interface** - Just click cards, enter bets, and record outcomes

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## How to Use

1. **Select deck count** (top right) to match your game
2. **Enter your bet amount** and click Deal
3. **Click the dealer's up card** from the card grid
4. **Click your two cards** from the card grid
5. **View the recommended play** (highlighted in red, or yellow for TC deviations)
6. **Click additional cards** if you hit
7. **Record the outcome** - Win, Loss, Push, or Blackjack
8. **Repeat** - the card counter persists across hands
9. Click **New Shoe** when the dealer reshuffles
10. Click **History** to view all stats and hand history

## Tech Stack

- React 18 + TypeScript
- Vite
- CSS (custom, no UI framework)
- localStorage for persistence

## Build

```bash
npm run build
```

Output goes to `dist/`.

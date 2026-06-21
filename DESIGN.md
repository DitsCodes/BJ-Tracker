# BJ Tracker Design System

Dark casino theme for a single-page blackjack hand tracker. Optimized for one-handed use at a live table.

## Color Tokens (`:root` in `src/index.css`)

| Token | Value | Use |
|-------|-------|-----|
| `--bg-primary` | `#0a0a0a` | Page background |
| `--bg-secondary` | `#141414` | Panels, header |
| `--bg-card` | `#1a1a1a` | Cards, inputs |
| `--red-bright` | `#dc143c` | Primary accent, recommended play |
| `--green` | `#22c55e` | Win states, positive count |
| `--yellow` | `#eab308` | TC deviations, ace-split banner |

## Layout Hierarchy

### Normal hand (playing phase)
1. Phase indicator + undo/cancel
2. Dealer area
3. Player area
4. Strategy advisor (single, centered)
5. Card target toggle (Player / Dealer)
6. Card grid
7. Double / Split + outcome buttons

### Split hand (playing phase)
1. Phase indicator (shows active hand number)
2. Ace-split banner when applicable
3. Dealer area
4. Two player areas side-by-side (active hand highlighted)
5. Two compact strategy advisors (active hand highlighted)
6. Card target toggle (Hand 1 / Hand 2 / Dealer)
7. Card grid (disabled when ace-split hand is full)
8. Per-hand outcome grid + record split button

## Touch Targets

Minimum **44px** height on:
- `.card-btn` (56px desktop, 48px mobile)
- `.split-outcome-btn` (44px min)
- `.outcome-btn` (14px padding + content)

## Split History

Split rounds share a `splitGroupId`. History table groups rows with a purple border and shows net P/L on the last row of the group.

## Component Conventions

- **Active target**: red border + glow (`target-active`, `highlighted`)
- **Disabled actions**: 40% opacity, `cursor: not-allowed`
- **Strategy deviation**: yellow action text vs red for basic strategy
- **Badges**: `2x` for doubled, `SP` for split groups

## Responsive Breakpoints

- `600px`: split hands stack vertically; split strategy advisors stack
- `500px`: split outcome hand sections stack

# Solution Viewer and Color Entry UX

## Goal

Make the trainer understandable without mentally decoding slot names, orientation numbers, or a second cube color scheme.

## Root causes

1. `SolutionCard` receives exact solver states but ignores them.
2. The third-party viewer reconstructs a full cube from the inverse solution and uses its own visual conventions.
3. Every solution opens at the final step, so the initial position is hidden.
4. The phase boundary is only a thin divider inside one algorithm row.
5. A placed piece exposes `slot · ↻orientation`, which does not explain where each sticker points.

## Design

### Shared cube renderer

Extract the existing white-background cube into a reusable scene. Input mode remains clickable. Solution mode is read-only and accepts:

- the five target-piece placements;
- center colors by face from the exact solver state;
- a compact orientation legend.

The solution viewer uses `solution.states[step]` directly. It starts at step `0`, so the first thing shown is the position the user entered.

### Color inspection during input

For the selected placed piece, show every sticker as:

`color → face name (notation)`

For example: `белый → низ (D)`, `зелёный → слева (L)`.

Keep orientation and removal controls next to this explanation. Replace raw orientation notation in the piece list with a human-readable placed-state label.

### Solution reading

Show one selected method at a time instead of two cramped viewers. Provide:

- method tabs for `Square + Pair` and `Line + Line`;
- numbered alternative solutions;
- a large current-state cube;
- current move and progress;
- two explicit phase groups with their own move buttons;
- previous, play, next, start, and end controls.

Phase names are Russian-first:

- `Квадрат` then `Пара`;
- `E-линия` then `D-линия`.

### Verification

- Unit-test state-to-placement conversion and center mapping.
- Component-test initial step, phase grouping, move navigation, and color-face explanation.
- Run Rust tests, frontend tests, production build, and manual browser checks.

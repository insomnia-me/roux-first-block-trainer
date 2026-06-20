# Solution Viewer UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the confusing third-party solution reconstruction with an exact, color-consistent step viewer and make entered piece orientation readable.

**Architecture:** Convert serialized solver states into the existing placement model, then render both input and solution states through one shared cube scene. Keep presentation logic in focused components and expose human-readable sticker-to-face mappings from cube geometry.

**Tech Stack:** React, TypeScript, React Three Fiber, Vitest, Rust/WASM solver.

---

### Task 1: Solver state adapter

**Files:**
- Create: `web/src/solver/stateAdapter.ts`
- Test: `web/src/solver/stateAdapter.test.ts`
- Modify: `web/src/solver/types.ts`

- [ ] Define typed serialized edge, corner, center, and first-block states.
- [ ] Write failing tests for converting a solver state into placements and center colors.
- [ ] Run `npm --prefix web test -- stateAdapter.test.ts` and confirm the missing adapter failure.
- [ ] Implement the adapter with fixed solver piece and center order.
- [ ] Re-run the focused test and confirm it passes.

### Task 2: Shared cube scene

**Files:**
- Create: `web/src/components/CubeScene.tsx`
- Modify: `web/src/components/CubeInput.tsx`
- Test: `web/src/domain/cubeGeometry.test.ts`

- [ ] Add a failing geometry test for human-readable sticker-to-face mappings.
- [ ] Extract rendering primitives and configurable centers into `CubeScene`.
- [ ] Keep click and hover behavior only in input mode.
- [ ] Verify existing cube geometry and input tests pass.

### Task 3: Readable piece orientation

**Files:**
- Modify: `web/src/components/PieceTray.tsx`
- Modify: `web/src/components/PieceTray.test.tsx`
- Modify: `web/src/styles.css`

- [ ] Add a failing component test for color-to-face explanations.
- [ ] Render the selected piece inspector with all sticker mappings.
- [ ] Keep rotate and remove actions inside the inspector.
- [ ] Replace raw `↻orientation` row text with a readable placed label.
- [ ] Run focused tests.

### Task 4: Exact step-by-step solution viewer

**Files:**
- Modify: `web/src/components/SolutionCard.tsx`
- Modify: `web/src/components/SolutionCard.test.tsx`
- Modify: `web/src/styles.css`

- [ ] Add failing tests proving the initial step is zero and phases are separate.
- [ ] Replace `TwistyPlayer` with `CubeScene` fed by `solution.states[step]`.
- [ ] Render explicit phase groups and current move guidance.
- [ ] Keep transport controls and update play behavior.
- [ ] Run focused tests.

### Task 5: Single-method results layout

**Files:**
- Create: `web/src/components/SolutionsPanel.tsx`
- Create: `web/src/components/SolutionsPanel.test.tsx`
- Modify: `web/src/App.tsx`
- Modify: `web/src/App.test.tsx`
- Modify: `web/src/styles.css`

- [ ] Add a failing test for method switching and variant selection.
- [ ] Implement one roomy viewer with method and variant tabs.
- [ ] Replace the two-column method result layout in `App`.
- [ ] Run focused tests.

### Task 6: Full verification and publication

**Files:**
- Modify only if verification reveals a regression.

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run `git diff --check`.
- [ ] Inspect input and solution flows in a browser.
- [ ] Commit, push `main`, wait for CI and Pages, then verify the public bundle.

# Roux First Block Trainer — Design

## Product

An offline-first PWA for entering the five movable pieces of the green Roux
first block on a 3D cube and studying two independently optimized solution
families: square + pair and line + line.

The fixed orientation is D=white, U=yellow, L=green, R=blue, F=red,
B=orange. The user selects one target piece, clicks its slot on the cube and
cycles its orientation. Only valid edge/corner slots can be selected.

## Solver

The Rust core tracks three edges, two corners and all six centers. It supports
outer, slice and wide turns in STM. Whole-cube rotations are excluded.

Each method is a constrained two-stage optimal search. Square + pair uses a
front or back square; line + line uses E-line. The intermediate structure must
be reached before the final move for non-solved input and remain solved during
phase two. Influencing is naturally supported because phase-one moves may
improve the remaining pieces.

## Interface

The main screen contains a large rotatable cube and one narrow piece panel.
Results use two cards with up to three tied variants, phase labels, notation,
step controls and a 3D animation. The visual system is dark, quiet and
content-first; color is reserved for stickers, completion and the primary
action.

## Delivery

The solver is compiled to WASM and runs in a Web Worker. Vite builds an
installable offline PWA. GitHub Actions runs Rust and web tests, builds the
artifact and deploys `web/dist` to GitHub Pages.


# Roux First Block Trainer Implementation Plan

> **For agentic workers:** Use test-driven development and verify each layer
> before integrating the next one.

**Goal:** Build a minimal offline PWA that accepts a physical green FB state
and returns independently optimal square + pair and line + line solutions.

**Architecture:** Rust owns cubie transformations, validation and constrained
optimal search. It is compiled to WASM and called from a Web Worker. React owns
the 3D input, result presentation and PWA shell.

**Tech Stack:** Rust, wasm-bindgen, React, TypeScript, React Three Fiber,
cubing.js, Vite, Vitest.

## Tasks

- [x] Define and test the five-piece cubie model and Roux STM move set.
- [x] Implement method-constrained optimal search with admissible pattern
  heuristics and explicit phase boundaries.
- [x] Export stable JSON validation and solve APIs through WASM.
- [x] Build the 3D placement editor and minimal responsive interface.
- [x] Add tied variants, notation, stepping and animated 3D solutions.
- [x] Add offline PWA output, GitHub Actions, Pages deployment and MIT license.
- [x] Run final complete tests, production build and desktop/mobile browser QA.

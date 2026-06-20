/// <reference lib="webworker" />

import init, {
  solve_first_block_json,
} from "../wasm/pkg/roux_fb_solver.js";
import type { ApiEnvelope, SolveResult } from "./types";

let initialized: Promise<unknown> | null = null;

self.onmessage = async (
  event: MessageEvent<{ id: number; request: unknown }>,
) => {
  initialized ??= init();
  await initialized;
  const response = JSON.parse(
    solve_first_block_json(JSON.stringify(event.data.request)),
  ) as ApiEnvelope<SolveResult>;
  self.postMessage({ id: event.data.id, response });
};


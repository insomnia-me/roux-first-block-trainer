import type { Placement } from "../domain/placements";
import type { ApiEnvelope, SolveResult } from "./types";

type Pending = {
  resolve: (result: SolveResult) => void;
  reject: (error: Error) => void;
};

let worker: Worker | null = null;
let requestId = 0;
const pending = new Map<number, Pending>();

function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./solver.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = (
    event: MessageEvent<{ id: number; response: ApiEnvelope<SolveResult> }>,
  ) => {
    const request = pending.get(event.data.id);
    if (!request) return;
    pending.delete(event.data.id);
    if (event.data.response.ok && event.data.response.data) {
      request.resolve(event.data.response.data);
    } else {
      request.reject(new Error(event.data.response.error ?? "Не удалось найти решение"));
    }
  };
  worker.onerror = (event) => {
    const error = new Error(event.message || "Solver worker stopped");
    for (const request of pending.values()) request.reject(error);
    pending.clear();
    worker?.terminate();
    worker = null;
  };
  return worker;
}

export function solvePosition(pieces: Placement[]): Promise<SolveResult> {
  const id = ++requestId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({
      id,
      request: {
        pieces,
        options: { maxDepth: 11, maxSolutionsPerMethod: 3 },
      },
    });
  });
}


export type Method = "squarePair" | "lineLine";
export type Intermediate = "frontSquare" | "backSquare" | "eLine";

export interface Solution {
  method: Method;
  moves: string[];
  moveCount: number;
  phaseBoundary: number;
  intermediate: Intermediate;
  states: unknown[];
}

export interface SolveResult {
  squarePair: Solution[];
  lineLine: Solution[];
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data?: T;
  error?: string;
}


import type { ColorName, Face } from "../domain/cubeGeometry";
import type { CornerSlot, EdgeSlot } from "../domain/placements";

export type Method = "squarePair" | "lineLine";
export type Intermediate = "frontSquare" | "backSquare" | "eLine";

export interface FirstBlockState {
  edges: Array<{ slot: EdgeSlot; orientation: number }>;
  corners: Array<{ slot: CornerSlot; orientation: number }>;
  centers: Face[];
}

export type CenterColors = Record<Face, ColorName>;

export interface Solution {
  method: Method;
  moves: string[];
  moveCount: number;
  phaseBoundary: number;
  intermediate: Intermediate;
  states: FirstBlockState[];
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

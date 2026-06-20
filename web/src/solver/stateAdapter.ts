import type { ColorName, Face } from "../domain/cubeGeometry";
import {
  type CornerPiece,
  type EdgePiece,
  type Placements,
} from "../domain/placements";
import type { CenterColors, FirstBlockState } from "./types";

const EDGE_PIECES: readonly EdgePiece[] = [
  "WhiteGreen",
  "GreenRed",
  "GreenOrange",
];

const CORNER_PIECES: readonly CornerPiece[] = [
  "WhiteGreenRed",
  "WhiteGreenOrange",
];

const CENTER_COLORS: readonly ColorName[] = [
  "white",
  "yellow",
  "green",
  "blue",
  "red",
  "orange",
];

export function placementsFromState(state: FirstBlockState): Placements {
  const edges = Object.fromEntries(
    EDGE_PIECES.map((piece, index) => [
      piece,
      {
        kind: "edge" as const,
        piece,
        slot: state.edges[index].slot,
        orientation: state.edges[index].orientation,
      },
    ]),
  );
  const corners = Object.fromEntries(
    CORNER_PIECES.map((piece, index) => [
      piece,
      {
        kind: "corner" as const,
        piece,
        slot: state.corners[index].slot,
        orientation: state.corners[index].orientation,
      },
    ]),
  );
  return { ...edges, ...corners } as Placements;
}

export function centerColorsFromState(state: FirstBlockState): CenterColors {
  return Object.fromEntries(
    state.centers.map((face, index) => [
      face,
      CENTER_COLORS[index],
    ]),
  ) as Record<Face, ColorName>;
}

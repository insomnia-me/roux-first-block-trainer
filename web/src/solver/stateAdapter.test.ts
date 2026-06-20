import { SOLVED_PLACEMENTS } from "../domain/placements";
import {
  centerColorsFromState,
  placementsFromState,
} from "./stateAdapter";
import type { FirstBlockState } from "./types";

export const SOLVED_STATE: FirstBlockState = {
  edges: [
    { slot: "DL", orientation: 0 },
    { slot: "BL", orientation: 0 },
    { slot: "FL", orientation: 0 },
  ],
  corners: [
    { slot: "DBL", orientation: 0 },
    { slot: "DFL", orientation: 0 },
  ],
  centers: ["D", "U", "L", "R", "B", "F"],
};

describe("solver state adapter", () => {
  it("converts ordered solver pieces into named placements", () => {
    expect(placementsFromState(SOLVED_STATE)).toEqual(SOLVED_PLACEMENTS);
  });

  it("maps moving centers back to the faces where their colors are visible", () => {
    expect(centerColorsFromState(SOLVED_STATE)).toEqual({
      U: "yellow",
      D: "white",
      L: "green",
      R: "blue",
      F: "orange",
      B: "red",
    });
  });
});

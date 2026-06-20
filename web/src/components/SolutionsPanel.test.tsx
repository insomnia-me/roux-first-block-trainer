import { fireEvent, render, screen } from "@testing-library/react";
import type { FirstBlockState, SolveResult } from "../solver/types";
import { SolutionsPanel } from "./SolutionsPanel";

vi.mock("./SolutionCard", () => ({
  SolutionCard: ({ title }: { title: string }) => (
    <div data-testid="solution-card">{title} viewer</div>
  ),
}));

const SOLVED_STATE: FirstBlockState = {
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

const solution = {
  moves: ["U"],
  moveCount: 1,
  phaseBoundary: 0,
  intermediate: "frontSquare" as const,
  states: [SOLVED_STATE, SOLVED_STATE],
};

const result: SolveResult = {
  squarePair: [{ ...solution, method: "squarePair" }],
  lineLine: [
    {
      ...solution,
      method: "lineLine",
      intermediate: "eLine",
    },
  ],
};

describe("SolutionsPanel", () => {
  it("shows one roomy method at a time and lets the user switch methods", () => {
    render(<SolutionsPanel result={result} />);

    expect(screen.getByTestId("solution-card")).toHaveTextContent(
      "Square + Pair viewer",
    );

    fireEvent.click(screen.getByRole("tab", { name: "Line + Line" }));
    expect(screen.getByTestId("solution-card")).toHaveTextContent(
      "Line + Line viewer",
    );
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { SolutionCard } from "./SolutionCard";
import type { Solution } from "../solver/types";

const solution: Solution = {
  method: "squarePair",
  moves: ["U", "R", "F2"],
  moveCount: 3,
  phaseBoundary: 2,
  intermediate: "frontSquare",
  states: [],
};

describe("SolutionCard", () => {
  it("separates the method into two visible phases", () => {
    render(<SolutionCard title="Square + Pair" solution={solution} />);

    expect(screen.getByText("Square")).toBeVisible();
    expect(screen.getByText("Pair")).toBeVisible();
    expect(screen.getByText("Front square")).toBeVisible();
    expect(screen.getByText("3 STM")).toBeVisible();
  });

  it("lets the user inspect an individual move", () => {
    render(<SolutionCard title="Square + Pair" solution={solution} />);

    fireEvent.click(screen.getByRole("button", { name: "Ход 2: R" }));
    expect(screen.getByText("Шаг 2 / 3")).toBeVisible();
  });

  it("provides a dedicated play control without third-party chrome", () => {
    render(<SolutionCard title="Square + Pair" solution={solution} />);

    expect(screen.getByRole("button", { name: "Проиграть решение" })).toBeEnabled();
  });
});

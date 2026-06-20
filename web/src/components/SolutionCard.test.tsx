import { fireEvent, render, screen } from "@testing-library/react";
import { SolutionCard } from "./SolutionCard";
import type { FirstBlockState, Solution } from "../solver/types";

vi.mock("./CubeScene", () => ({
  CubeScene: ({ label }: { label: string }) => <div aria-label={label} />,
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

const solution: Solution = {
  method: "squarePair",
  moves: ["U", "R", "F2"],
  moveCount: 3,
  phaseBoundary: 2,
  intermediate: "frontSquare",
  states: [SOLVED_STATE, SOLVED_STATE, SOLVED_STATE, SOLVED_STATE],
};

describe("SolutionCard", () => {
  it("opens on the entered position and separates both phases", () => {
    render(<SolutionCard title="Square + Pair" solution={solution} />);

    expect(screen.getByText("Исходная позиция")).toBeVisible();
    expect(screen.getByText("Шаг 0 / 3")).toBeVisible();
    expect(screen.getByRole("group", { name: "Фаза 1: Квадрат" })).toBeVisible();
    expect(screen.getByRole("group", { name: "Фаза 2: Пара" })).toBeVisible();
    expect(screen.getByText("Передний квадрат")).toBeVisible();
    expect(screen.getByText("3 STM")).toBeVisible();
  });

  it("lets the user inspect an individual move", () => {
    render(<SolutionCard title="Square + Pair" solution={solution} />);

    fireEvent.click(screen.getByRole("button", { name: "Ход 2: R" }));
    expect(screen.getByText("Шаг 2 / 3")).toBeVisible();
    expect(
      screen.getByText("Следующий ход: F2 — передняя грань на 180°"),
    ).toBeVisible();
    expect(
      screen.getByText("Тяни куб — можно осмотреть все стороны"),
    ).toBeVisible();
  });

  it("provides a dedicated play control without third-party chrome", () => {
    render(<SolutionCard title="Square + Pair" solution={solution} />);

    expect(screen.getByRole("button", { name: "Проиграть решение" })).toBeEnabled();
  });

  it("explains when a phase needs no additional moves", () => {
    render(
      <SolutionCard
        title="Square + Pair"
        solution={{ ...solution, moves: ["L'"], moveCount: 1, phaseBoundary: 1 }}
      />,
    );

    expect(
      screen.getByRole("group", { name: "Фаза 2: Пара" }),
    ).toHaveTextContent("0 ходов — уже готово");
  });
});

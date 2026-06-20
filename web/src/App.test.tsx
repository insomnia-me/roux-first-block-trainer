import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("./components/CubeInput", () => ({
  CubeInput: () => <div data-testid="cube-input" />,
}));

vi.mock("./components/SolutionCard", () => ({
  SolutionCard: () => <div data-testid="solution-card" />,
}));

import App from "./App";

describe("minimal application shell", () => {
  it("opens directly on the trainer without a branded header or hero", () => {
    render(<App />);

    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(screen.queryByText("roux trainer")).not.toBeInTheDocument();
    expect(screen.queryByText("Покажи, где лежат пять деталей.")).not.toBeInTheDocument();
    expect(screen.getByTestId("cube-input")).toBeVisible();
    expect(screen.getByLabelText("Детали первого блока")).toBeVisible();
  });

  it("selects target pieces with number hotkeys", () => {
    render(<App />);

    fireEvent.keyDown(window, { key: "4" });

    expect(
      screen.getByRole("button", { name: "4 · Угол · Бело-зелёно-красный угол" }),
    ).toHaveAttribute("aria-pressed", "true");

    fireEvent.keyDown(window, { key: "2" });
    expect(
      screen.getByRole("button", { name: "2 · Ребро · Зелёно-красное ребро" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});

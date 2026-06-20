import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("./components/CubeInput", () => ({
  CubeInput: ({
    onPlace,
  }: {
    onPlace: (slot: "UF") => void;
  }) => (
    <button data-testid="cube-input" onClick={() => onPlace("UF")}>
      Поставить выбранную деталь
    </button>
  ),
}));

vi.mock("./components/SolutionsPanel", () => ({
  SolutionsPanel: () => <div data-testid="solutions-panel" />,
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

  it("keeps a placed piece selected so its colors can be checked", () => {
    render(<App />);

    fireEvent.click(screen.getByTestId("cube-input"));

    expect(
      screen.getByRole("button", {
        name: "1 · Ребро · Бело-зелёное ребро",
      }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Куда смотрят цвета")).toBeVisible();
  });
});

import { render, screen } from "@testing-library/react";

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
});

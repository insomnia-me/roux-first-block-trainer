import { fireEvent, render, screen } from "@testing-library/react";
import { EMPTY_PLACEMENTS, placePiece } from "../domain/placements";
import { PieceTray } from "./PieceTray";

describe("PieceTray", () => {
  it("shows all target pieces and changes the active piece", () => {
    const onSelect = vi.fn();
    render(
      <PieceTray
        placements={EMPTY_PLACEMENTS}
        selected="WhiteGreen"
        onSelect={onSelect}
        onRotate={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("button", { name: /Ребро|Угол/ })).toHaveLength(5);
    expect(screen.getByText("1–3 — рёбра · 4–5 — углы")).toBeVisible();
    expect(screen.getAllByText("Ребро")).toHaveLength(3);
    expect(screen.getAllByText("Угол")).toHaveLength(2);
    fireEvent.click(
      screen.getByRole("button", {
        name: "2 · Ребро · Зелёно-красное ребро",
      }),
    );
    expect(onSelect).toHaveBeenCalledWith("GreenRed");
  });

  it("offers orientation and remove controls for a placed piece", () => {
    const placements = placePiece(EMPTY_PLACEMENTS, "WhiteGreen", "UF").placements;
    render(
      <PieceTray
        placements={placements}
        selected="WhiteGreen"
        onSelect={vi.fn()}
        onRotate={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Повернуть деталь" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Убрать деталь" })).toBeVisible();
    expect(screen.getByText("Куда смотрят цвета")).toBeVisible();
    expect(screen.getByText("белый → вверх (U)")).toBeVisible();
    expect(screen.getByText("зелёный → спереди (F)")).toBeVisible();
  });
});

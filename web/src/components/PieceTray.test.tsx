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

    expect(screen.getAllByRole("button", { name: /ребро|угол/i })).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: /зелёно-красное ребро/i }));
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
  });
});


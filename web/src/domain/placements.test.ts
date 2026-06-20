import {
  EMPTY_PLACEMENTS,
  SOLVED_PLACEMENTS,
  L_TURN_PLACEMENTS,
  isComplete,
  placePiece,
  rotatePiece,
} from "./placements";

describe("first-block placement editor", () => {
  it("places an edge in an empty slot", () => {
    const result = placePiece(EMPTY_PLACEMENTS, "WhiteGreen", "UF");

    expect(result.error).toBeNull();
    expect(result.placements.WhiteGreen).toEqual({
      piece: "WhiteGreen",
      kind: "edge",
      slot: "UF",
      orientation: 0,
    });
  });

  it("does not allow two target pieces in one slot", () => {
    const first = placePiece(EMPTY_PLACEMENTS, "WhiteGreen", "UF");
    const second = placePiece(first.placements, "GreenRed", "UF");

    expect(second.error).toBe("Эта позиция уже занята");
    expect(second.placements.GreenRed).toBeNull();
  });

  it("cycles edge and corner orientations", () => {
    const withEdge = placePiece(EMPTY_PLACEMENTS, "WhiteGreen", "UF").placements;
    expect(rotatePiece(withEdge, "WhiteGreen").WhiteGreen?.orientation).toBe(1);
    expect(
      rotatePiece(rotatePiece(withEdge, "WhiteGreen"), "WhiteGreen").WhiteGreen
        ?.orientation,
    ).toBe(0);

    const withCorner = placePiece(EMPTY_PLACEMENTS, "WhiteGreenRed", "UFR").placements;
    const once = rotatePiece(withCorner, "WhiteGreenRed");
    const twice = rotatePiece(once, "WhiteGreenRed");
    const thrice = rotatePiece(twice, "WhiteGreenRed");
    expect(once.WhiteGreenRed?.orientation).toBe(1);
    expect(twice.WhiteGreenRed?.orientation).toBe(2);
    expect(thrice.WhiteGreenRed?.orientation).toBe(0);
  });

  it("is complete only when all five pieces are placed", () => {
    let placements = EMPTY_PLACEMENTS;
    placements = placePiece(placements, "WhiteGreen", "DL").placements;
    placements = placePiece(placements, "GreenRed", "BL").placements;
    placements = placePiece(placements, "GreenOrange", "FL").placements;
    placements = placePiece(placements, "WhiteGreenRed", "DBL").placements;
    expect(isComplete(placements)).toBe(false);
    placements = placePiece(placements, "WhiteGreenOrange", "DFL").placements;
    expect(isComplete(placements)).toBe(true);
  });

  it("ships a physically solved demo position for integration checks", () => {
    expect(isComplete(SOLVED_PLACEMENTS)).toBe(true);
    expect(SOLVED_PLACEMENTS.WhiteGreen?.slot).toBe("DL");
    expect(SOLVED_PLACEMENTS.WhiteGreenOrange?.slot).toBe("DFL");
  });

  it("ships a one-turn demo position", () => {
    expect(L_TURN_PLACEMENTS.WhiteGreen?.slot).toBe("BL");
    expect(L_TURN_PLACEMENTS.WhiteGreenOrange?.orientation).toBe(1);
  });
});

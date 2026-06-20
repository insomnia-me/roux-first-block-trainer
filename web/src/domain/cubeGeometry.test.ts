import {
  faceColorsForPlacement,
  slotFromPosition,
  stickerFaceAssignments,
} from "./cubeGeometry";

describe("3D cube geometry", () => {
  it("maps selectable cubie coordinates to standard slots", () => {
    expect(slotFromPosition([0, 1, 1])).toBe("UF");
    expect(slotFromPosition([-1, -1, 0])).toBe("DL");
    expect(slotFromPosition([1, 1, 1])).toBe("UFR");
    expect(slotFromPosition([-1, -1, -1])).toBe("DBL");
    expect(slotFromPosition([0, 0, 0])).toBeNull();
  });

  it("renders solved piece stickers on their canonical faces", () => {
    expect(
      faceColorsForPlacement({
        kind: "edge",
        piece: "GreenOrange",
        slot: "FL",
        orientation: 0,
      }),
    ).toEqual({ F: "orange", L: "green" });

    expect(
      faceColorsForPlacement({
        kind: "corner",
        piece: "WhiteGreenOrange",
        slot: "DFL",
        orientation: 0,
      }),
    ).toEqual({ D: "white", F: "orange", L: "green" });
  });

  it("rotates visible stickers with the orientation value", () => {
    expect(
      faceColorsForPlacement({
        kind: "edge",
        piece: "WhiteGreen",
        slot: "UF",
        orientation: 1,
      }),
    ).toEqual({ U: "green", F: "white" });
  });

  it("explains every sticker using readable face names", () => {
    expect(
      stickerFaceAssignments({
        kind: "corner",
        piece: "WhiteGreenOrange",
        slot: "DFL",
        orientation: 0,
      }),
    ).toEqual([
      { color: "white", face: "D", faceLabel: "низ" },
      { color: "orange", face: "F", faceLabel: "спереди" },
      { color: "green", face: "L", faceLabel: "слева" },
    ]);
  });
});

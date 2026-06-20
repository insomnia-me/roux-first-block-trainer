import { describeMove, inverseAlgorithm } from "./notation";

describe("cube notation", () => {
  it("builds the inverse setup algorithm", () => {
    expect(inverseAlgorithm(["U", "r", "M'", "F2"])).toBe("F2 M r' U'");
  });

  it("explains standard, wide and slice moves in Russian", () => {
    expect(describeMove("L'")).toBe(
      "L' — левая грань против часовой стрелки",
    );
    expect(describeMove("r")).toBe(
      "r — две правые грани по часовой стрелке",
    );
    expect(describeMove("M2")).toBe("M2 — средний вертикальный слой на 180°");
  });
});

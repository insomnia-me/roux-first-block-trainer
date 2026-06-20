import { inverseAlgorithm } from "./notation";

describe("cube notation", () => {
  it("builds the inverse setup algorithm", () => {
    expect(inverseAlgorithm(["U", "r", "M'", "F2"])).toBe("F2 M r' U'");
  });
});

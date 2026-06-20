import { CUBE_RENDER_CONFIG, ORBIT_CONFIG } from "./cubeControls";

describe("cube interaction performance", () => {
  it("renders on demand at a single device pixel ratio", () => {
    expect(CUBE_RENDER_CONFIG).toEqual({
      dpr: 1,
      frameloop: "demand",
      antialias: false,
    });
  });

  it("rotates quickly and stops immediately when released", () => {
    expect(ORBIT_CONFIG.enableDamping).toBe(false);
    expect(ORBIT_CONFIG.rotateSpeed).toBeGreaterThanOrEqual(1.4);
    expect(ORBIT_CONFIG.enableZoom).toBe(false);
  });
});

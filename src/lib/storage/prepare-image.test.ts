import { describe, expect, it } from "vitest";
import { fitWithin, MAX_EDGE_PX } from "./prepare-image";

describe("fitWithin", () => {
  it("shrinks the long edge and keeps the shape, either way up", () => {
    expect(fitWithin(4000, 3000, 2560)).toEqual({ width: 2560, height: 1920 });
    expect(fitWithin(3000, 4000, 2560)).toEqual({ width: 1920, height: 2560 });
  });

  it("never enlarges a small picture", () => {
    expect(fitWithin(800, 600, MAX_EDGE_PX)).toEqual({ width: 800, height: 600 });
  });

  it("never rounds a sliver down to nothing", () => {
    expect(fitWithin(10_000, 1, 100)).toEqual({ width: 100, height: 1 });
  });
});

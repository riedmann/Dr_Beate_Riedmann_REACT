import { describe, expect, it } from "vitest";
import { fitWithin } from "./image";

describe("fitWithin", () => {
  it("scales landscape photos to the longest edge", () => {
    expect(fitWithin(3000, 2002, 2560)).toEqual({ width: 2560, height: 1708 });
  });

  it("scales portrait photos to the longest edge", () => {
    expect(fitWithin(2000, 4000, 1200)).toEqual({ width: 600, height: 1200 });
  });

  it("never enlarges small images", () => {
    expect(fitWithin(500, 333, 1200)).toEqual({ width: 500, height: 333 });
  });
});

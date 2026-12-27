import { describe, expect, it } from "vitest";
import { buildPageItems } from "./pagination";

describe("buildPageItems", () => {
  it("lists every page when there are few", () => {
    expect(buildPageItems(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it("shortens long lists around the current page", () => {
    expect(buildPageItems(1, 20)).toEqual([1, 2, 3, "gap", 19, 20]);
    expect(buildPageItems(10, 20)).toEqual([1, "gap", 9, 10, 11, "gap", 20]);
    expect(buildPageItems(20, 20)).toEqual([1, 2, "gap", 18, 19, 20]);
  });
});

import { describe, expect, it } from "vitest";
import en from "./en.json";
import hy from "./hy.json";

const placeholdersIn = (value: string) =>
  (value.match(/\{\w+\}/g) ?? []).sort();

const problemsBetween = (
  english: unknown,
  armenian: unknown,
  path = "",
): string[] => {
  if (typeof english === "string" && typeof armenian === "string") {
    const same =
      placeholdersIn(english).join() === placeholdersIn(armenian).join();
    return same ? [] : [path];
  }

  if (Array.isArray(english) && Array.isArray(armenian)) {
    return english.length === armenian.length ? [] : [path];
  }

  const left = english as Record<string, unknown>;
  const right = armenian as Record<string, unknown>;

  return Object.keys(left).flatMap((key) =>
    problemsBetween(left[key], right[key], `${path}/${key}`),
  );
};

describe("dictionaries", () => {
  it("use the same placeholders and list lengths, clock and date order aside", () => {
    const { format: englishFormat, ...english } = en;
    const { format: armenianFormat, ...armenian } = hy;

    expect(problemsBetween(english, armenian)).toEqual([]);
    expect(armenianFormat.months).toHaveLength(englishFormat.months.length);
    expect(armenianFormat.monthsShort).toHaveLength(
      englishFormat.monthsShort.length,
    );
    expect(armenianFormat.weekdaysShort).toHaveLength(
      englishFormat.weekdaysShort.length,
    );
  });
});

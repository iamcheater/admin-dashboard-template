import { describe, expect, it } from "vitest";
import {
  buildTranslatedTextPatch,
  toTranslatedTextFormValue,
  validateTranslatedText,
} from "./translated-text";

describe("buildTranslatedTextPatch", () => {
  it("sends only the changed languages, trimmed", () => {
    expect(
      buildTranslatedTextPatch(
        { en: "Title", ru: "Заголовок" },
        { en: "Title ", hy: " Վերնագիր ", ru: "" },
      ),
    ).toEqual({ hy: "Վերնագիր", ru: "" });
  });

  it("is undefined when nothing changed", () => {
    const saved = { en: "Title" };

    expect(
      buildTranslatedTextPatch(saved, toTranslatedTextFormValue(saved)),
    ).toBeUndefined();
  });
});

describe("validateTranslatedText", () => {
  const validate = validateTranslatedText({ required: true, maxLength: 5 });

  it("requires only the default language", () => {
    expect(validate({ en: "Title" })).toBe(true);
    expect(validate({ hy: "Մեկ" })).not.toBe(true);
  });

  it("limits the length of every language", () => {
    expect(validate({ en: "Title", ru: "Заголовок" })).not.toBe(true);
  });
});

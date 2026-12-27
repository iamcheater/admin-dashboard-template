import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearSession, getToken, setSession } from "../auth/session";
import { ApiError, request, toQueryString } from "./client";

const answer = (status: number, body?: unknown) =>
  vi.mocked(fetch).mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );

const failureOf = (promise: Promise<unknown>) =>
  promise.then(
    () => {
      throw new Error("The request was expected to fail");
    },
    (error: unknown) => error as ApiError,
  );

describe("request", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    setSession("token");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearSession();
  });

  it("unwraps the backend's success body", async () => {
    answer(200, { success: true, data: { id: 1 } });

    await expect(request("/admin/me")).resolves.toEqual({ id: 1 });
  });

  it("returns nothing for a success without data", async () => {
    answer(200, { success: true });

    await expect(request("/admin/1")).resolves.toBeUndefined();
  });

  it("sends the token and the interface language", async () => {
    answer(200, { success: true, data: null });

    await request("/admin/me");

    expect(vi.mocked(fetch).mock.calls[0][1]?.headers).toEqual({
      Authorization: "Bearer token",
      "x-language": "en",
    });
  });

  it("shows each invalid field's message", async () => {
    answer(400, {
      success: false,
      message: "Validation failed",
      errors: [
        { field: "email", message: "Enter an email." },
        { field: "name", message: "Enter a name." },
      ],
    });

    const error = await failureOf(request("/admin"));

    expect(error.message).toBe("Enter an email. Enter a name.");
    expect(error.endsSession).toBe(false);
  });

  it("ends the session on a 401", async () => {
    answer(401, { success: false, message: "Unauthorized" });

    const error = await failureOf(request("/admin/me"));

    expect(error.endsSession).toBe(true);
    expect(getToken()).toBeNull();
  });

  it("keeps the session when an anonymous request gets a 401", async () => {
    answer(401, { success: false, message: "Wrong password" });

    const error = await failureOf(request("/admin/login", { anonymous: true }));

    expect(error).toMatchObject({
      message: "Wrong password",
      endsSession: false,
    });
    expect(getToken()).toBe("token");
  });
});

describe("toQueryString", () => {
  it("leaves out empty values", () => {
    expect(
      toQueryString({ page: 2, search: "", order: undefined, tag: ["a", "b"] }),
    ).toBe("?page=2&tag=a&tag=b");
    expect(toQueryString({})).toBe("");
  });
});

import { afterEach, describe, expect, it } from "vitest";
import {
  clearSession,
  decodeToken,
  getToken,
  isSuperAdmin,
  restoreClaims,
  setSession,
} from "./session";

const tokenWith = (payload: object) =>
  `header.${btoa(JSON.stringify(payload))}.signature`;

const secondsFromNow = (seconds: number) =>
  Math.floor(Date.now() / 1000) + seconds;

describe("session", () => {
  afterEach(clearSession);

  it("reads the backend's claims", () => {
    const claims = decodeToken(
      tokenWith({ sub: 7, role: "super_admin", type: "admin", exp: 100 }),
    );

    expect(claims).toEqual({ sub: 7, role: "super_admin", exp: 100 });
    expect(isSuperAdmin(claims)).toBe(true);
  });

  it("rejects an unknown role, a missing id, and garbage", () => {
    expect(decodeToken(tokenWith({ sub: 7, role: "owner" }))).toBeNull();
    expect(decodeToken(tokenWith({ role: "admin" }))).toBeNull();
    expect(decodeToken("garbage")).toBeNull();
  });

  it("restores a live token", () => {
    setSession(
      tokenWith({ sub: 7, role: "admin", exp: secondsFromNow(60) }),
    );

    const claims = restoreClaims();

    expect(claims?.sub).toBe(7);
    expect(isSuperAdmin(claims)).toBe(false);
  });

  it("drops an expired token", () => {
    setSession(
      tokenWith({ sub: 7, role: "admin", exp: secondsFromNow(-1) }),
    );

    expect(restoreClaims()).toBeNull();
    expect(getToken()).toBeNull();
  });
});

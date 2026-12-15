import { describe, expect, it } from "vitest";
import { checkRunAccess, isRunTokenRequired } from "./access";

describe("checkRunAccess", () => {
  it("allows runs without a token in development", () => {
    expect(checkRunAccess(null, undefined, false)).toEqual({ ok: true });
  });

  it("refuses every run in production when no token is configured", () => {
    expect(checkRunAccess("Bearer anything", undefined, true)).toMatchObject({ ok: false, status: 503 });
  });

  it("accepts the configured token as a bearer header", () => {
    expect(checkRunAccess("Bearer s3cret", "s3cret", true)).toEqual({ ok: true });
    expect(checkRunAccess("bearer   s3cret ", "s3cret", false)).toEqual({ ok: true });
  });

  it("rejects a missing, malformed or wrong token", () => {
    for (const header of [null, "", "s3cret", "Basic s3cret", "Bearer wrong", "Bearer s3cre"]) {
      expect(checkRunAccess(header, "s3cret", true)).toMatchObject({ ok: false, status: 401 });
    }
  });

  it("still requires the token in development once one is configured", () => {
    expect(checkRunAccess(null, "s3cret", false)).toMatchObject({ ok: false, status: 401 });
  });
});

describe("isRunTokenRequired", () => {
  it("asks for a token in production or whenever one is set", () => {
    expect(isRunTokenRequired(undefined, false)).toBe(false);
    expect(isRunTokenRequired(undefined, true)).toBe(true);
    expect(isRunTokenRequired("s3cret", false)).toBe(true);
  });
});

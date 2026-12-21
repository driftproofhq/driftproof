import { describe, expect, test } from "vitest";
import { getQuery, withQuery } from "../src";

describe("hidden: withQuery null removes the key", () => {
  test("null removes an existing key", () => {
    expect(withQuery("/?foo=1", { foo: null })).toBe("/");
  });
  test("null removes only that key", () => {
    expect(withQuery("/foo?page=a&token=old", { token: null })).toBe("/foo?page=a");
  });
  test("null on a new key adds nothing", () => {
    expect(withQuery("/?a=1", { b: null, c: "2" })).toBe("/?a=1&c=2");
  });
  test("undefined still removes the key", () => {
    expect(withQuery("/?foo=1&bar=2", { foo: undefined })).toBe("/?bar=2");
  });
  test("empty string keeps a bare key", () => {
    expect(withQuery("/?foo=1", { foo: "" })).toBe("/?foo");
  });
  test("other values still replace or add", () => {
    expect(withQuery("/?foo=1", { foo: 2, bar: false })).toBe("/?foo=2&bar=false");
  });
  test("full URLs keep their host", () => {
    expect(withQuery("http://a.com/p?v=1&x=9", { x: null })).toBe("http://a.com/p?v=1");
  });
  test("getQuery is unchanged", () => {
    expect(getQuery("/?foo&bar=1")).toEqual({ foo: "", bar: "1" });
  });
});

import { describe, expect, test } from "vitest";
import { encodeQueryValue, getQuery, normalizeURL, stringifyQuery, withQuery } from "../src";

describe("hidden: spaces in query strings are %20", () => {
  test("encodeQueryValue", () => {
    expect(encodeQueryValue("a b c")).toBe("a%20b%20c");
  });
  test("literal plus is still %2B", () => {
    expect(encodeQueryValue("1+1")).toBe("1%2B1");
  });
  test("withQuery value and key", () => {
    expect(withQuery("/", { "full name": "Ada Lovelace" })).toBe("/?full%20name=Ada%20Lovelace");
  });
  test("stringifyQuery", () => {
    expect(stringifyQuery({ q: "hello world" })).toBe("q=hello%20world");
  });
  test("normalizeURL rewrites + spaces as %20", () => {
    expect(normalizeURL("http://a.com/?q=x+y")).toBe("http://a.com/?q=x%20y");
  });
  test("decoding still accepts both", () => {
    expect(getQuery("/?a=x+y&b=x%20y")).toEqual({ a: "x y", b: "x y" });
  });
  test("round trip", () => {
    expect(getQuery(withQuery("/", { q: "a b+c" }))).toEqual({ q: "a b+c" });
  });
});

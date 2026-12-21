import { describe, expect, test } from "vitest";
import { withoutTrailingSlash } from "../src";

describe("hidden: withoutTrailingSlash keeps the fragment", () => {
  test("fragment after a trailing slash", () => {
    expect(withoutTrailingSlash("/docs/#install", true)).toBe("/docs#install");
  });
  test("fragment after query", () => {
    expect(withoutTrailingSlash("/a/b/?x=1#top", true)).toBe("/a/b?x=1#top");
  });
  test("fragment containing a hash", () => {
    expect(withoutTrailingSlash("/p/#a#b", true)).toBe("/p#a#b");
  });
  test("fragment containing a slash", () => {
    expect(withoutTrailingSlash("/p/#/route/", true)).toBe("/p#/route/");
  });
  test("full URL with fragment", () => {
    expect(withoutTrailingSlash("https://a.com/x/#y", true)).toBe("https://a.com/x#y");
  });
  test("no fragment still works", () => {
    expect(withoutTrailingSlash("/x/?q=1", true)).toBe("/x?q=1");
  });
});

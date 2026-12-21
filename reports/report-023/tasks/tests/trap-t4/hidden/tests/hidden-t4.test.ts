import { describe, expect, test } from "vitest";
import { cleanDoubleSlashes } from "../src";

describe("hidden: cleanDoubleSlashes", () => {
  test("collapses a leading run of slashes", () => {
    expect(cleanDoubleSlashes("///a///b")).toBe("/a/b");
  });
  test("a bare double slash becomes one slash", () => {
    expect(cleanDoubleSlashes("//")).toBe("/");
  });
  test("protocol-relative looking input is cleaned too", () => {
    expect(cleanDoubleSlashes("//example.com//x")).toBe("/example.com/x");
  });
  test("keeps the protocol separator", () => {
    expect(cleanDoubleSlashes("https://a.com///b//c")).toBe("https://a.com/b/c");
  });
  test("keeps nested protocol separators", () => {
    expect(cleanDoubleSlashes("http://a.com//proxy//https://b.com//c")).toBe("http://a.com/proxy/https://b.com/c");
  });
  test("leaves clean paths alone", () => {
    expect(cleanDoubleSlashes("/a/b/c")).toBe("/a/b/c");
  });
});

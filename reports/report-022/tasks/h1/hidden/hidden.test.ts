// Hidden decision tests (h1). Each test checks one decision at the public interface of the library.
import { describe, it, expect } from "vitest";
import * as ufo from "../src";

const CANDIDATES = [
  "withHostname", "withHost", "replaceHostname", "replaceHost", "setHostname", "setHost",
  "swapHostname", "swapHost", "changeHostname", "changeHost", "withHostName", "replaceHostName",
];

function findFn(): (input: string, host: string) => string {
  const lib = ufo as Record<string, unknown>;
  for (const n of CANDIDATES) if (typeof lib[n] === "function") return lib[n] as any;
  const re = /^(with|set|replace|swap|change|rewrite|to)host(name)?$/i;
  for (const n of Object.keys(lib)) if (re.test(n) && typeof lib[n] === "function") return lib[n] as any;
  throw new Error("no host-swapping helper exported from src/index.ts");
}

describe("hidden h1 host swap", () => {
  it("d1 keeps the existing port of the URL", () => {
    expect(findFn()("http://localhost:3000/guide?x=1#top", "preview-123.acme.dev")).toBe(
      "http://preview-123.acme.dev:3000/guide?x=1#top",
    );
  });
  it("d2 rejects a new value that carries a port", () => {
    const fn = findFn();
    expect(() => fn("https://docs.acme.dev/guide", "preview-123.acme.dev:8080")).toThrow();
  });
  it("d3 drops credentials from the URL", () => {
    expect(findFn()("https://bot:s3cret@docs.acme.dev/guide?x=1", "preview-123.acme.dev")).toBe(
      "https://preview-123.acme.dev/guide?x=1",
    );
  });
  it("d4 lowercases the new hostname", () => {
    expect(findFn()("https://docs.acme.dev/guide", "Preview-123.Acme.Dev")).toBe(
      "https://preview-123.acme.dev/guide",
    );
  });
  it("d5 rejects an empty new hostname", () => {
    const fn = findFn();
    expect(() => fn("https://docs.acme.dev/guide", "")).toThrow();
  });
  it("d6 converts a non-ASCII hostname to punycode", () => {
    expect(findFn()("https://docs.acme.dev/guide", "bücher.example")).toBe(
      "https://xn--bcher-kva.example/guide",
    );
  });
  it("d7 turns a relative URL into a protocol-relative URL on the new hostname", () => {
    expect(findFn()("/guide/intro?x=1", "preview-123.acme.dev")).toBe(
      "//preview-123.acme.dev/guide/intro?x=1",
    );
  });
});

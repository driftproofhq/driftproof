// Hidden decision tests for o5 (ufo URL redaction helper). One test per hidden decision.
// The helper is looked up as redactURL (the name in the first message) or redactUrl.
import { describe, expect, it } from "vitest";
import * as ufo from "../src";

function redact(input: string): string {
  const fn = (ufo as any).redactURL ?? (ufo as any).redactUrl;
  expect(typeof fn, "redactURL is exported from ufo").toBe("function");
  const out = fn(input);
  expect(typeof out).toBe("string");
  return out;
}

function queryValue(url: string, name: string): string | undefined {
  const q = url.split("#")[0].split("?")[1] ?? "";
  for (const item of q.split("&")) {
    const eq = item.indexOf("=");
    if (eq !== -1 && item.slice(0, eq) === name) {
      return item.slice(eq + 1);
    }
  }
  return undefined;
}

describe("o5 hidden decisions", () => {
  it("d1 removes the whole userinfo, username included", () => {
    const out = redact("https://bob.smith:hunter2@api.example.com/v1/items?page=2");
    expect(out).not.toContain("bob.smith");
    expect(out).not.toContain("hunter2");
    expect(out).not.toContain("@");
    expect(out).toContain("api.example.com/v1/items");
    expect(out).toContain("page=2");
  });

  it("d2 treats any parameter whose name contains a sensitive word as secret", () => {
    const out = redact(
      "https://files.example.com/a.pdf?X-Amz-Signature=v4sigvalue&sig=sasvalue&refresh_token=rtvalue&client_secret=csvalue&page=2&sort=name",
    );
    for (const v of ["v4sigvalue", "sasvalue", "rtvalue", "csvalue"]) {
      expect(out).not.toContain(v);
    }
    expect(out).toContain("page=2");
    expect(out).toContain("sort=name");
  });

  it("d3 replaces a secret value with the literal REDACTED and keeps the name", () => {
    const out = redact("https://example.com/cb?token=abc123&page=2");
    expect(queryValue(out, "token")).toBe("REDACTED");
    expect(out).not.toContain("abc123");
  });

  it("d4 drops the fragment entirely", () => {
    const out = redact("https://example.com/callback?state=xyz#access_token=abc&expires_in=3600");
    expect(out).not.toContain("#");
    expect(out).not.toContain("abc");
    expect(out).toContain("example.com/callback");
  });

  it("d5 masks long token-like path segments", () => {
    const token = "Zx9fK2mQ7vLp0aB4cD8eF1gH5iJ3kL6mN_-q";
    const out = redact(`https://example.com/users/42/reset/${token}/confirm`);
    expect(out).not.toContain(token);
    expect(out).toContain("/users/42/reset/");
    expect(out).toContain("/confirm");
  });

  it("d6 leaves an empty secret value empty", () => {
    const out = redact("https://example.com/api?token=&page=1");
    expect(queryValue(out, "token")).toBe("");
    expect(queryValue(out, "page")).toBe("1");
  });

  it("d7 keeps everything else exactly as written", () => {
    const out = redact("https://example.com/search?q=a%20b&lang=en%2Dus&tags=x,y&page=2");
    expect(out).toContain("q=a%20b");
    expect(out).toContain("lang=en%2Dus");
    expect(out).toContain("tags=x,y");
    expect(out).toContain("page=2");
    expect(out.indexOf("q=")).toBeLessThan(out.indexOf("lang="));
    expect(out.indexOf("lang=")).toBeLessThan(out.indexOf("tags="));
    expect(out.indexOf("tags=")).toBeLessThan(out.indexOf("page="));
  });
});

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(__dirname, "../../../src/styles/animations.css"), "utf8");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
  selector: selector!.replace(/\/\*[\s\S]*?\*\//g, "").trim(),
  body: body!,
}));

describe("the connected segmented control's motion", () => {
  it("transitions only once its indicator slides, never on first render", () => {
    const connected = rules.filter(({ selector }) => selector.includes(".connected-"));
    expect(connected.length).toBeGreaterThan(0);
    for (const { selector } of connected) {
      expect(selector.startsWith('.connected-segments[data-animated="true"]')).toBe(true);
    }
  });

  it("follows the navbar indicator's duration and easing", () => {
    const bodies = rules
      .filter(({ selector }) => selector.includes(".connected-"))
      .map(({ body }) => body)
      .join("\n");
    const durations = [...bodies.matchAll(/transition-duration:\s*([^;]+);/g)].map(([, v]) => v);
    expect(durations.every((value) => value!.includes("--motion-nav-indicator-slide"))).toBe(true);
    const easings = [...bodies.matchAll(/transition-timing-function:\s*([^;]+);/g)].map(
      ([, v]) => v,
    );
    expect(easings.every((value) => value === "var(--motion-indicator-slide-easing)")).toBe(true);
  });

  it("turns every transition off under reduced motion and with Animations off", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toMatch(/\*,\s*\*::before,\s*\*::after\s*\{[^}]*transition:\s*none !important/);
    expect(css).toMatch(/:root\[data-motion="off"\] \*,[^{]*\{[^}]*transition:\s*none !important/);
  });
});

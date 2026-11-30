// @vitest-environment jsdom
import { SegmentedControl } from "@/components/SegmentedControl";
import { CONNECTED_SEGMENTS_CLASSES as C } from "@/components/SegmentedControl/SegmentedControl.constant";
import { ESegmentedVariant } from "@/enums";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const OPTIONS = [
  { value: "a", label: "Alpha", icon: <svg />, description: "The first one." },
  { value: "b", label: "Beta", icon: <svg />, description: "The second, a longer one." },
  { value: "c", label: "Gamma", icon: <svg />, description: "The third." },
] as const;
type TValue = (typeof OPTIONS)[number]["value"];

const SEGMENT_WIDTH = 120;
const SEGMENT_HEIGHT = 44;

beforeEach(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const index = OPTIONS.findIndex(({ value }) => value === this.dataset["option"]);
    const left = index < 0 ? 0 : index * SEGMENT_WIDTH;
    const width = index < 0 ? SEGMENT_WIDTH * OPTIONS.length : SEGMENT_WIDTH;
    return DOMRect.fromRect({ x: left, y: 0, width, height: SEGMENT_HEIGHT });
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderControl(value: TValue) {
  const view = render(
    <SegmentedControl
      label="Kind"
      options={OPTIONS}
      value={value}
      onChange={() => {}}
      variant={ESegmentedVariant.CONNECTED}
    />,
  );
  const rerender = (next: TValue) =>
    view.rerender(
      <SegmentedControl
        label="Kind"
        options={OPTIONS}
        value={next}
        onChange={() => {}}
        variant={ESegmentedVariant.CONNECTED}
      />,
    );
  return { ...view, rerender };
}

const indicators = (container: HTMLElement) =>
  container.querySelectorAll<HTMLElement>("[data-sliding-indicator]");
const root = (container: HTMLElement) => container.firstElementChild as HTMLElement;

describe("SegmentedControl, connected", () => {
  it("draws one indicator, inside the group, on the selected segment", async () => {
    const { container } = renderControl("b");
    await act(() => Promise.resolve());
    const [indicator, ...others] = indicators(container);
    expect(others).toHaveLength(0);
    expect(screen.getByRole("radiogroup").contains(indicator!)).toBe(true);
    expect(indicator!.style.transform).toBe(`translate(${SEGMENT_WIDTH}px, 0px)`);
    expect(indicator!.style.width).toBe(`${SEGMENT_WIDTH}px`);
    expect(indicator!.style.height).toBe(`${SEGMENT_HEIGHT}px`);
  });

  it("moves the indicator to the newly selected segment", async () => {
    const { container, rerender } = renderControl("a");
    await act(() => Promise.resolve());
    rerender("c");
    const indicator = indicators(container)[0]!;
    expect(indicator.style.transform).toBe(`translate(${SEGMENT_WIDTH * 2}px, 0px)`);
  });

  it("places everything without motion on first render, a preselected value included, and animates a change", async () => {
    const { container, rerender } = renderControl("a");
    await act(() => Promise.resolve());
    expect(root(container).dataset["animated"]).toBe("false");
    expect(indicators(container)[0]!.className).not.toContain(C.INDICATOR_MOTION);
    rerender("b");
    expect(root(container).dataset["animated"]).toBe("true");
    expect(indicators(container)[0]!.className).toContain(C.INDICATOR_MOTION);
  });

  it("keeps the segments transparent once the indicator draws the highlight", async () => {
    renderControl("a");
    await act(() => Promise.resolve());
    expect(screen.getByRole("radio", { name: "Alpha" }).className).not.toContain(C.SELECTED_STATIC);
  });

  it("stacks every description in one cell, so switching never changes its height", () => {
    const { container, rerender } = renderControl("a");
    const box = container.querySelector("[data-descriptions]")!;
    const shown = () =>
      [...box.children].map((child) => child.getAttribute("data-shown") === "true");
    expect([...box.children].map((child) => child.textContent)).toEqual(
      OPTIONS.map(({ description }) => description),
    );
    expect(shown()).toEqual([true, false, false]);
    rerender("c");
    expect(box.children).toHaveLength(OPTIONS.length);
    expect(shown()).toEqual([false, false, true]);
    expect(
      [...box.children].filter((child) => child.getAttribute("aria-hidden") === "false"),
    ).toHaveLength(1);
  });
});

describe("SegmentedControl, connected, icons", () => {
  it("keeps each option's own icon on the selected segment too", () => {
    renderControl("b");
    expect(
      screen.getAllByRole("radio").map((radio) => radio.querySelectorAll("svg").length),
    ).toEqual([1, 1, 1]);
  });
});

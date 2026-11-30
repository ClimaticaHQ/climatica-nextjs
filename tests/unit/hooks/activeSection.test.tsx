// @vitest-environment jsdom
import { useActiveSection } from "@/hooks/ui/useActiveSection";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

const IDS = ["find", "read"];
const SECTION_TOPS: Record<string, number> = { find: 0, read: 1000 };
const VIEW = { clientHeight: 500, scrollHeight: 3000 };

function Spy() {
  const { activeId } = useActiveSection(IDS);
  return <output>{activeId}</output>;
}

function addSection(main: HTMLElement, id: string) {
  const section = document.createElement("section");
  section.id = id;
  section.getBoundingClientRect = () =>
    DOMRect.fromRect({ y: (SECTION_TOPS[id] ?? 0) - main.scrollTop });
  main.append(section);
  return section;
}

function renderInMain() {
  const main = document.createElement("main");
  Object.defineProperties(main, {
    clientHeight: { value: VIEW.clientHeight },
    scrollHeight: { value: VIEW.scrollHeight },
  });
  main.getBoundingClientRect = () => DOMRect.fromRect({ y: 0 });
  document.body.append(main);
  render(<Spy />, { container: main.appendChild(document.createElement("div")) });
  return main;
}

function scrollTo(main: HTMLElement, top: number) {
  act(() => {
    main.scrollTop = top;
    main.dispatchEvent(new Event("scroll"));
  });
}

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

describe("useActiveSection", () => {
  it("follows the scroll once sections render after it mounts", async () => {
    const main = renderInMain();
    await act(async () => IDS.forEach((id) => addSection(main, id)));
    scrollTo(main, 900);
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("read"));
    scrollTo(main, 0);
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("find"));
  });

  it("measures a section rendered again, not the node it replaced", async () => {
    const main = renderInMain();
    await act(async () => IDS.forEach((id) => addSection(main, id)));
    act(() => document.getElementById("read")?.remove());
    addSection(main, "read");
    scrollTo(main, 900);
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("read"));
  });
});

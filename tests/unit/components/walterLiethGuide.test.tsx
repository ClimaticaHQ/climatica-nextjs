// @vitest-environment jsdom
import { WalterLiethGuide } from "@/components/WalterLiethChart";
import { INFO_SECTION_IDS, ROUTES } from "@/constants";
import messages from "@/i18n/locales/en.json";
import { getInfoSectionHref } from "@/utils/info.util";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const renderGuide = () =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <WalterLiethGuide />
    </NextIntlClientProvider>,
  );

describe("the Walter-Lieth guide's link to the diagram's explanation", () => {
  it("ends the popover with a link to the User guide's Walter-Lieth section", () => {
    renderGuide();
    fireEvent.click(screen.getByRole("button", { name: messages.chart.wlGuideButton }));
    const link = screen.getByRole("link", { name: messages.chart.wlGuideLearnMore });
    expect(link.getAttribute("href")).toBe(
      `${ROUTES.ABOUT_GUIDE}#${INFO_SECTION_IDS.WALTER_LIETH}`,
    );
  });

  it("closes the popover when the link is pressed", () => {
    renderGuide();
    fireEvent.click(screen.getByRole("button", { name: messages.chart.wlGuideButton }));
    const panel = screen.getByRole("dialog", { name: messages.chart.wlGuideButton });
    const link = screen.getByRole("link", { name: messages.chart.wlGuideLearnMore });
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(panel.hidden).toBe(true);
  });
});

describe("an Info section's href", () => {
  it.each([
    [INFO_SECTION_IDS.WALTER_LIETH, ROUTES.ABOUT_GUIDE],
    [INFO_SECTION_IDS.RESOLUTIONS, ROUTES.ABOUT_DATA],
    [INFO_SECTION_IDS.PRIVACY, ROUTES.ABOUT],
  ])("%s is on its own page", (sectionId, route) => {
    expect(getInfoSectionHref(sectionId)).toBe(`${route}#${sectionId}`);
  });
});

import { expect, test, type Page, type Request } from "@playwright/test";

const FORM_URL = "/about/feedback";
const MESSAGE = "The chart stays empty after I choose a city.";
const PARIS_URL = "/climate-statistics?lat=48.8566&lng=2.3522&city=Paris";
const SLIDE_SETTLE_MS = 600;
const PHONE = { width: 390, height: 844 };

const typeGroup = (page: Page) =>
  page.getByRole("radiogroup", { name: "What would you like to send?" });
const typeButton = (page: Page, name: string) => typeGroup(page).getByRole("radio", { name });
const sendButton = (page: Page) => page.getByRole("button", { name: "Send", exact: true });
const detail = (page: Page, key: string) => page.locator(`[data-detail="${key}"]`);
const detailsRegion = (page: Page) =>
  page.locator("[data-collapsible]:has([data-technical-details])");
const expectDetailsShut = async (page: Page) => {
  await expect(detailsRegion(page)).toHaveAttribute("inert", "");
  await expect
    .poll(async () => (await detailsRegion(page).boundingBox())!.height)
    .toBeLessThanOrEqual(1);
};

async function answerFeedback(page: Page, status = 200) {
  const requests: Request[] = [];
  await page.route("**/api/feedback", async (route) => {
    requests.push(route.request());
    await route.fulfill({ status, json: status === 200 ? { ok: true } : { error: "x" } });
  });
  return requests;
}

test.describe("the feedback form", () => {
  for (const [name, type] of [
    ["Feedback", "feedback"],
    ["Suggestion", "suggestion"],
    ["Bug report", "bug"],
  ] as const) {
    test(`sends a ${type} and says so`, async ({ page }) => {
      const requests = await answerFeedback(page);
      await page.goto(FORM_URL);
      await typeButton(page, name).click();
      await expect(typeButton(page, name)).toHaveAttribute("aria-checked", "true");
      await page.getByLabel("Message", { exact: true }).fill(MESSAGE);
      await page.getByLabel(/^Email/).fill("reader@example.org");
      await sendButton(page).click();
      await expect(page.getByRole("status")).toContainText("Thanks, your message was sent");
      const body = requests[0]?.postDataJSON();
      expect(body).toMatchObject({
        type,
        message: MESSAGE,
        email: "reader@example.org",
        locale: "en",
        website: "",
      });
      expect(Object.hasOwn(body, "details")).toBe(type === "bug");
      await page.getByRole("button", { name: "Send another" }).click();
      await expect(page.getByLabel("Message", { exact: true })).toHaveValue("");
    });
  }

  test("prefills a bug report from ?type=bug&from=, without the query unless asked", async ({
    page,
  }) => {
    const requests = await answerFeedback(page);
    await page.goto(`${FORM_URL}?type=bug&from=${encodeURIComponent("/compare-cities?a=1")}`);
    await expect(typeButton(page, "Bug report")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByLabel("Message", { exact: true })).toHaveAttribute(
      "placeholder",
      /What happened/,
    );
    await expect(page.getByRole("checkbox", { name: "Attach technical details" })).toBeChecked();
    await page.getByRole("button", { name: "Show what's sent" }).click();
    await expect(detail(page, "path")).toHaveText("/compare-cities");
    await expect(detail(page, "language")).toHaveText("en");
    await expect(detail(page, "viewport")).toHaveText(/^\d+×\d+$/);
    await page.getByText("Include the full page address").click();
    await expect(detail(page, "path")).toHaveText("/compare-cities?a=1");
    await page.getByLabel("Message", { exact: true }).fill(MESSAGE);
    await sendButton(page).click();
    await expect(page.getByRole("status")).toContainText("Thanks");
    expect(requests[0]?.postDataJSON().details).toMatchObject({ path: "/compare-cities?a=1" });
  });

  test("ignores a from that isn't a relative path", async ({ page }) => {
    await page.goto(`${FORM_URL}?type=bug&from=${encodeURIComponent("https://evil.test/x")}`);
    await expect(page.locator("[data-technical-details]")).toBeAttached();
    await expect(detail(page, "path")).toHaveCount(0);
  });

  test("checks the fields before sending, and keeps the text when sending fails", async ({
    page,
  }) => {
    const requests = await answerFeedback(page, 502);
    await page.goto(FORM_URL);
    await page.getByLabel("Message", { exact: true }).fill("short");
    await page.getByLabel(/^Email/).fill("nope");
    await sendButton(page).click();
    await expect(page.getByText("Write at least 10 characters.")).toBeVisible();
    await expect(page.getByText("Enter a valid email address")).toBeVisible();
    expect(requests).toHaveLength(0);
    await page.getByLabel("Message", { exact: true }).fill(MESSAGE);
    await page.getByLabel(/^Email/).fill("");
    await sendButton(page).click();
    await expect(page.locator("main").getByRole("alert")).toHaveText(
      "Your message couldn't be sent. Please try again.",
    );
    await expect(page.getByLabel("Message", { exact: true })).toHaveValue(MESSAGE);
    await expect(page.getByRole("button", { name: "Try again" })).toBeEnabled();
  });

  test("on a phone: one column, no sideways scroll", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`${FORM_URL}?type=bug`);
    const message = await page.getByLabel("Message", { exact: true }).boundingBox();
    const group = await typeGroup(page).boundingBox();
    expect(message!.width).toBeGreaterThan(PHONE.width - 48);
    expect(group!.x + group!.width).toBeLessThanOrEqual(PHONE.width);
    expect(
      await page.locator("main").evaluate((main) => main.scrollWidth <= main.clientWidth),
    ).toBe(true);
  });
});

test.describe("the type and the technical details", () => {
  test("a connected group: the selected segment keeps its icon, in its label's colour, and its description shows under it", async ({
    page,
  }) => {
    await page.goto(FORM_URL);
    await expect(typeGroup(page).getByRole("radio")).toHaveCount(3);
    await expect(typeButton(page, "Feedback")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByText("What you think of it.")).toBeVisible();
    await typeButton(page, "Suggestion").click();
    await expect(typeButton(page, "Suggestion").locator("svg")).toHaveCount(1);
    await page.waitForTimeout(SLIDE_SETTLE_MS);
    const colours = await typeButton(page, "Suggestion").evaluate((segment) => ({
      label: getComputedStyle(segment.lastElementChild!).color,
      icon: getComputedStyle(segment.querySelector("svg")!).color,
    }));
    expect(colours.icon).toBe(colours.label);
    await expect(page.getByText("An idea or a missing feature.")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(typeButton(page, "Bug report")).toHaveAttribute("aria-checked", "true");
    await expect(typeButton(page, "Bug report")).toBeFocused();
    await expect(page.getByText("Something doesn't work.")).toBeVisible();
  });

  test("the details stay shut until Show what's sent, then Hide shuts them", async ({ page }) => {
    await page.goto(`${FORM_URL}?type=bug`);
    const show = page.getByRole("button", { name: "Show what's sent" });
    await expect(show).toHaveAttribute("aria-expanded", "false");
    await expectDetailsShut(page);
    await expect(detail(page, "path")).toHaveCount(0);
    await show.click();
    await expect(detailsRegion(page)).not.toHaveAttribute("inert");
    await expect
      .poll(async () => (await detailsRegion(page).boundingBox())!.height)
      .toBeGreaterThan(100);
    await expect(detail(page, "browserAndOs")).toHaveText(/, /);
    const hide = page.getByRole("button", { name: "Hide" });
    await expect(hide).toHaveAttribute("aria-expanded", "true");
    await hide.click();
    await expectDetailsShut(page);
    await page.getByText("Attach technical details").click();
    await expect(page.getByRole("button", { name: "Show what's sent" })).toHaveCount(0);
  });
});

const SAMPLE_MS = 450;
const indicatorOf = (page: Page) => typeGroup(page).locator("[data-sliding-indicator]");

async function textareaTops(page: Page) {
  return page.getByLabel("Message", { exact: true }).evaluate(
    (textarea, duration) =>
      new Promise<number[]>((resolve) => {
        const tops: number[] = [];
        const start = performance.now();
        const sample = () => {
          tops.push(textarea.getBoundingClientRect().top);
          if (performance.now() - start < duration) requestAnimationFrame(sample);
          else resolve(tops);
        };
        sample();
      }),
    SAMPLE_MS,
  );
}

test.describe("the type selector's sliding indicator", () => {
  for (const viewport of [{ width: 1280, height: 900 }, PHONE]) {
    test(`at ${viewport.width} px it slides onto the chosen segment and the form below stays put`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(FORM_URL);
      await expect(indicatorOf(page)).toHaveCount(1);
      const before = (await page.getByLabel("Message", { exact: true }).boundingBox())!.y;
      for (const name of ["Suggestion", "Bug report", "Feedback"]) {
        const [tops] = await Promise.all([textareaTops(page), typeButton(page, name).click()]);
        expect(tops.every((top) => Math.abs(top - tops[0]!) < 0.5)).toBe(true);
        await page.waitForTimeout(SLIDE_SETTLE_MS);
        const segment = (await typeButton(page, name).boundingBox())!;
        const indicator = (await indicatorOf(page).boundingBox())!;
        for (const side of ["x", "y", "width", "height"] as const) {
          expect(Math.abs(indicator[side] - segment[side])).toBeLessThanOrEqual(1);
        }
      }
      expect((await page.getByLabel("Message", { exact: true }).boundingBox())!.y).toBeCloseTo(
        before,
        0,
      );
    });
  }

  test("the keyboard slides it too; the focus ring stays on the segment", async ({ page }) => {
    await page.goto(FORM_URL);
    await typeButton(page, "Feedback").focus();
    await page.keyboard.press("End");
    await expect(typeButton(page, "Bug report")).toBeFocused();
    await expect(indicatorOf(page)).toHaveClass(/nav-indicator/);
    const outline = await typeButton(page, "Bug report").evaluate((segment) => {
      const style = getComputedStyle(segment);
      return { width: style.outlineWidth, offset: style.outlineOffset, z: style.zIndex };
    });
    expect(outline).toEqual({ width: "2px", offset: "-2px", z: "10" });
  });

  test("no motion on first render, a prefilled type included", async ({ page }) => {
    await page.goto(`${FORM_URL}?type=suggestion`);
    await expect(indicatorOf(page)).toHaveCount(1);
    await expect(indicatorOf(page)).not.toHaveClass(/nav-indicator/);
    const segment = (await typeButton(page, "Suggestion").boundingBox())!;
    const indicator = (await indicatorOf(page).boundingBox())!;
    expect(Math.abs(indicator.x - segment.x)).toBeLessThanOrEqual(1);
  });

  test("with reduced motion it jumps: no transition anywhere", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(FORM_URL);
    await expect(indicatorOf(page)).toHaveCount(1);
    await typeButton(page, "Bug report").click();
    const durations = await typeGroup(page)
      .locator("..")
      .evaluate((root) =>
        [...root.querySelectorAll("*")].map(
          (element) => getComputedStyle(element).transitionDuration,
        ),
      );
    expect(durations.every((duration) => duration.split(", ").every((part) => part === "0s"))).toBe(
      true,
    );
    const segment = (await typeButton(page, "Bug report").boundingBox())!;
    const indicator = (await indicatorOf(page).boundingBox())!;
    expect(Math.abs(indicator.x - segment.x)).toBeLessThanOrEqual(1);
  });
});

test.describe("links to the feedback form", () => {
  test("from the footer", async ({ page }) => {
    await page.goto("/about");
    await page.getByRole("contentinfo").getByRole("link", { name: "Send feedback" }).click();
    await expect(page).toHaveURL(/\/about\/feedback$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Feedback");
  });

  test("from the end of the questions", async ({ page }) => {
    await page.goto("/about/guide#questions");
    await page.getByRole("link", { name: "Send us a message" }).click();
    await expect(page).toHaveURL(/\/about\/feedback$/);
  });

  test("from Settings, the last row", async ({ page }) => {
    await page.goto("/settings");
    const groups = page.locator("main section");
    await expect(groups.last().getByRole("heading")).toHaveText("Feedback");
    await groups.last().getByRole("link", { name: "Open the form" }).click();
    await expect(page).toHaveURL(/\/about\/feedback$/);
  });

  test("from the Info navigation, after Data & Methods", async ({ page }) => {
    await page.goto("/about");
    const pages = page.getByRole("navigation", { name: "Info pages" }).locator("ul").first();
    await expect(pages.locator(":scope > li > a")).toHaveText([
      "About",
      "User Guide",
      "Data & Methods",
      "Feedback",
    ]);
  });

  test("from a failed data load, as a bug report from that page", async ({ page }) => {
    await page.route("**/api/worldclim/pixelvaluesofapoint**", (route) =>
      route.fulfill({ status: 502, json: { error: "WorldClim API request failed" } }),
    );
    await page.goto(PARIS_URL);
    const link = page.locator("main").getByRole("link", { name: "Report a problem" });
    await expect(link).toBeVisible({ timeout: 30_000 });
    await link.click();
    await expect(page).toHaveURL(/\/about\/feedback\?type=bug&from=%2Fclimate-statistics%3F/);
    await expect(typeButton(page, "Bug report")).toHaveAttribute("aria-checked", "true");
    await expect(detail(page, "path")).toHaveText("/climate-statistics");
  });
});

const DESKTOP = { width: 1280, height: 900 };
const footer = (page: Page) => page.getByRole("contentinfo");
const footerParts = async (page: Page) => {
  await expect(footer(page).getByRole("link", { name: "Send feedback" })).toBeVisible();
  const links = await footer(page).locator(":scope > div").boundingBox();
  const copyright = await footer(page).locator("p").boundingBox();
  return { links: links!, copyright: copyright! };
};

test.describe("the feedback page in the About layout", () => {
  test("at 1280 px the form fills the content column, centred under the title, segments in one row", async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(FORM_URL);
    const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    const form = (await page.locator("main form").boundingBox())!;
    const row = (await footer(page).boundingBox())!;
    expect(Math.abs(form.x - row.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(form.x + form.width - (row.x + row.width))).toBeLessThanOrEqual(2);
    expect(Math.abs(form.x + form.width / 2 - (title.x + title.width / 2))).toBeLessThanOrEqual(3);
    const group = (await typeGroup(page).boundingBox())!;
    expect(Math.abs(group.width - form.width)).toBeLessThanOrEqual(1);
    const segments = await typeGroup(page).getByRole("radio").all();
    const boxes = await Promise.all(
      segments.map(async (segment) => (await segment.boundingBox())!),
    );
    expect(boxes).toHaveLength(3);
    expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(1);
    expect(
      Math.max(...boxes.map((b) => b.width)) - Math.min(...boxes.map((b) => b.width)),
    ).toBeLessThanOrEqual(1);
    const send = (await sendButton(page).boundingBox())!;
    expect(Math.abs(send.width - form.width)).toBeLessThanOrEqual(1);
  });

  test("at 390 px the segments stay in one row without overflow and Send is full width", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(FORM_URL);
    const form = (await page.locator("main form").boundingBox())!;
    const segments = typeGroup(page).getByRole("radio");
    const boxes = await Promise.all(
      (await segments.all()).map(async (segment) => (await segment.boundingBox())!),
    );
    expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(1);
    expect(boxes.at(-1)!.x + boxes.at(-1)!.width).toBeLessThanOrEqual(form.x + form.width + 1);
    expect(
      await segments.evaluateAll((all) =>
        all.every((segment) => segment.scrollWidth <= segment.clientWidth),
      ),
    ).toBe(true);
    const send = (await sendButton(page).boundingBox())!;
    expect(Math.abs(send.width - form.width)).toBeLessThanOrEqual(1);
  });

  test("the note sits under Send, with the GitHub link only for a bug report", async ({ page }) => {
    await page.goto(FORM_URL);
    const note = page.locator("[data-feedback-note]");
    await expect(note).toContainText("Sent to the Climatica team by email");
    await expect(note.getByRole("link", { name: "Privacy" })).toBeVisible();
    await expect(note.getByRole("link", { name: /GitHub/ })).toHaveCount(0);
    const send = (await sendButton(page).boundingBox())!;
    expect((await note.boundingBox())!.y).toBeGreaterThanOrEqual(send.y + send.height);
    await typeButton(page, "Bug report").click();
    await expect(note.getByRole("link", { name: "Open an issue on GitHub" })).toBeVisible();
  });

  test("the note is as large as the intro under the title", async ({ page }) => {
    for (const viewport of [DESKTOP, PHONE]) {
      await page.setViewportSize(viewport);
      await page.goto(FORM_URL);
      const size = (selector: string) =>
        page.locator(selector).evaluate((element) => getComputedStyle(element).fontSize);
      expect(await size("[data-feedback-note]")).toBe(await size("main header p"));
    }
  });

  test("a short page keeps its footer at the bottom of the content area", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1400 });
    await page.goto(FORM_URL);
    await expect(footer(page)).toBeVisible();
    const gap = await page.evaluate(() => {
      const main = document.querySelector("main")!;
      const wrapper = document
        .querySelector("footer[role=contentinfo]")!
        .closest("main > div > div")!;
      const padding = parseFloat(getComputedStyle(wrapper).paddingBottom);
      const contentBottom = wrapper.getBoundingClientRect().bottom - padding;
      return {
        footer:
          document.querySelector("footer[role=contentinfo]")!.getBoundingClientRect().bottom -
          contentBottom,
        wrapper: main.getBoundingClientRect().bottom - wrapper.getBoundingClientRect().bottom,
        scrolls: main.scrollHeight > main.clientHeight,
      };
    });
    expect(Math.abs(gap.footer)).toBeLessThanOrEqual(1);
    expect(Math.abs(gap.wrapper)).toBeLessThanOrEqual(1);
    expect(gap.scrolls).toBe(false);
  });

  test("a long page keeps its footer after the content", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/about/data");
    const lastSection = await page.locator("main section").last().boundingBox();
    const footerBox = await footer(page).boundingBox();
    expect(footerBox!.y).toBeGreaterThan(lastSection!.y + lastSection!.height);
    expect(
      await page.locator("main").evaluate((main) => main.scrollHeight > main.clientHeight),
    ).toBe(true);
  });

  test("at 1280 px the footer is one row: copyright left, links right", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto(FORM_URL);
    const { links, copyright } = await footerParts(page);
    const row = (await footer(page).boundingBox())!;
    expect(Math.abs(copyright.x - row.x)).toBeLessThanOrEqual(1);
    expect(links.x).toBeGreaterThan(copyright.x + copyright.width);
    expect(Math.abs(links.x + links.width - (row.x + row.width))).toBeLessThanOrEqual(1);
    expect(
      Math.abs(links.y + links.height / 2 - (copyright.y + copyright.height / 2)),
    ).toBeLessThan(2);
  });

  test("at 390 px the links come before the copyright, both centred", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(FORM_URL);
    const { links, copyright } = await footerParts(page);
    const row = (await footer(page).boundingBox())!;
    const centre = row.x + row.width / 2;
    expect(links.y + links.height).toBeLessThanOrEqual(copyright.y);
    expect(Math.abs(links.x + links.width / 2 - centre)).toBeLessThanOrEqual(2);
    expect(Math.abs(copyright.x + copyright.width / 2 - centre)).toBeLessThanOrEqual(2);
  });
});

const MIN_FILL_MS = 3000;
const USER_PAUSE_MS = 4000;

async function waitForHydration(page: Page) {
  await typeButton(page, "Suggestion").click();
  await expect(typeButton(page, "Suggestion")).toHaveAttribute("aria-checked", "true");
  await typeButton(page, "Feedback").click();
}

async function answerLikeTheServer(page: Page) {
  const fillTimes: number[] = [];
  await page.route("**/api/feedback", async (route) => {
    const { fillTimeMs } = route.request().postDataJSON();
    fillTimes.push(fillTimeMs);
    await route.fulfill(
      fillTimeMs < MIN_FILL_MS
        ? { status: 400, json: { error: "Sent too fast" } }
        : { status: 200, json: { ok: true } },
    );
  });
  return fillTimes;
}

test.describe("sending several messages", () => {
  test("five in a row, with Send another between them, all succeed", async ({ page }) => {
    await page.clock.install();
    const fillTimes = await answerLikeTheServer(page);
    await page.goto(FORM_URL);
    await waitForHydration(page);
    for (const index of [1, 2, 3, 4, 5]) {
      await page.clock.fastForward(USER_PAUSE_MS);
      await page.getByLabel("Message", { exact: true }).fill(`Message number ${index}, pasted.`);
      await sendButton(page).click();
      await expect(page.getByRole("status")).toContainText("Thanks, your message was sent");
      await page.getByRole("button", { name: "Send another" }).click();
    }
    expect(fillTimes).toHaveLength(5);
    expect(fillTimes.every((time) => time >= MIN_FILL_MS)).toBe(true);
  });

  test("sent too fast: says to wait, keeps the text, and a retry goes through", async ({
    page,
  }) => {
    await page.clock.install();
    await answerLikeTheServer(page);
    await page.goto(FORM_URL);
    await waitForHydration(page);
    await page.getByLabel("Message", { exact: true }).fill(MESSAGE);
    await sendButton(page).click();
    await expect(page.locator("main").getByRole("alert")).toHaveText(
      "Please wait a moment and try again.",
    );
    await expect(page.getByLabel("Message", { exact: true })).toHaveValue(MESSAGE);
    await page.clock.fastForward(USER_PAUSE_MS);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("status")).toContainText("Thanks, your message was sent");
  });

  test("rate limited: says when to try again, keeps the text", async ({ page }) => {
    await page.route("**/api/feedback", (route) =>
      route.fulfill({
        status: 429,
        headers: { "Retry-After": "1800" },
        json: { error: "Too many requests. Please slow down." },
      }),
    );
    await page.goto(FORM_URL);
    await page.getByLabel("Message", { exact: true }).fill(MESSAGE);
    await sendButton(page).click();
    await expect(page.locator("main").getByRole("alert")).toHaveText(
      "Too many messages. Try again in 30 minutes.",
    );
    await expect(page.getByLabel("Message", { exact: true })).toHaveValue(MESSAGE);
  });
});

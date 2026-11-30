import { EFeedbackType } from "@/enums";
import {
  buildFeedbackRequest,
  describeUserAgent,
  getFeedbackFieldErrors,
  getFeedbackHref,
  getTechnicalDetailRows,
  parseFeedbackFrom,
  parseFeedbackType,
  stripQuery,
} from "@/utils/feedback.util";
import { describe, expect, it } from "vitest";

describe("the from parameter", () => {
  it.each(["/compare-cities", "/climate-statistics?city=Soria&lat=41.7&lng=-2.5", "/"])(
    "keeps the relative path %s",
    (from) => expect(parseFeedbackFrom(from)).toBe(from),
  );

  it.each([
    ["no value", null],
    ["an empty value", ""],
    ["a path without a leading slash", "compare-cities"],
    ["a protocol-relative host", "//evil.test/x"],
    ["an absolute URL", "https://evil.test/x"],
    ["a javascript: URL", "javascript:alert(1)"],
    ["a backslash host", "/\\evil.test"],
    ["a line break", "/a\r\nSet-Cookie: x"],
    ["a path over 200 characters", `/${"a".repeat(200)}`],
  ])("ignores %s", (_, from) => expect(parseFeedbackFrom(from)).toBeNull());

  it("drops the query unless the full address is wanted", () => {
    expect(stripQuery("/climate-statistics?city=Soria#top")).toBe("/climate-statistics");
  });
});

describe("the type parameter", () => {
  it.each(["feedback", "suggestion", "bug"])("accepts %s", (type) =>
    expect(parseFeedbackType(type)).toBe(type),
  );

  it.each([null, "", "BUG", "praise"])("ignores %s", (type) =>
    expect(parseFeedbackType(type)).toBeNull(),
  );
});

describe("links to the form", () => {
  it("opens the plain form", () => expect(getFeedbackHref()).toBe("/about/feedback"));

  it("prefills a bug report from a page with its query", () =>
    expect(getFeedbackHref({ type: EFeedbackType.BUG, from: "/compare-cities?a=1&b=2" })).toBe(
      "/about/feedback?type=bug&from=%2Fcompare-cities%3Fa%3D1%26b%3D2",
    ));
});

describe("the browser and OS from the user agent", () => {
  it.each([
    [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      { browser: "Chrome 131", os: "macOS" },
    ],
    [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86",
      { browser: "Edge 131", os: "Windows" },
    ],
    [
      "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
      { browser: "Firefox 140", os: "Linux" },
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
      { browser: "Safari 18", os: "iOS" },
    ],
    [
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
      { browser: "Chrome 131", os: "Android" },
    ],
    ["curl/8.4.0", { browser: "Unknown", os: "Unknown" }],
  ])("%s", (userAgent, expected) => expect(describeUserAgent(userAgent)).toEqual(expected));
});

describe("the form's fields", () => {
  it("asks for 10–5000 characters and a valid email only when one is typed", () => {
    expect(getFeedbackFieldErrors({ message: "   short   ", email: "" })).toEqual({
      message: "tooShort",
    });
    expect(getFeedbackFieldErrors({ message: "x".repeat(5001), email: "nope" })).toEqual({
      message: "tooLong",
      email: "invalid",
    });
    expect(getFeedbackFieldErrors({ message: "Long enough message", email: " a@b.org " })).toEqual(
      {},
    );
  });

  it("sends the email and the details only when given", () => {
    const base = {
      type: EFeedbackType.BUG,
      message: "  Long enough message  ",
      email: " ",
      details: null,
      locale: "en" as const,
      fillTimeMs: 1,
      honeypot: "",
    };
    expect(buildFeedbackRequest(base)).toEqual({
      type: "bug",
      message: "Long enough message",
      locale: "en",
      fillTimeMs: 1,
      website: "",
    });
    expect(buildFeedbackRequest({ ...base, email: " a@b.org " })).toMatchObject({
      email: "a@b.org",
    });
  });
});

describe("getTechnicalDetailRows", () => {
  const details = {
    path: "/compare-cities",
    appVersion: "2.0.0",
    language: "en",
    browser: "Firefox 140",
    os: "Linux",
    viewport: "390×844",
  } as const;

  it("lists the details, browser and OS in one row", () => {
    expect(getTechnicalDetailRows(details)).toEqual([
      { key: "path", value: "/compare-cities" },
      { key: "appVersion", value: "2.0.0" },
      { key: "language", value: "en" },
      { key: "browserAndOs", value: "Firefox 140, Linux" },
      { key: "viewport", value: "390×844" },
    ]);
  });

  it("leaves out what has no value", () => {
    const rows = getTechnicalDetailRows({ ...details, path: null, browser: "Unknown" });
    expect(rows.map(({ key }) => key)).toEqual([
      "appVersion",
      "language",
      "browserAndOs",
      "viewport",
    ]);
    expect(rows.find(({ key }) => key === "browserAndOs")?.value).toBe("Linux");
    expect(
      getTechnicalDetailRows({ ...details, browser: "Unknown", os: "Unknown" }).map(
        ({ key }) => key,
      ),
    ).not.toContain("browserAndOs");
  });

  it("is empty before the details are known", () => {
    expect(getTechnicalDetailRows(null)).toEqual([]);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

const env = vi.hoisted(() => ({
  SMTP_HOST: "mail.example.test" as string | undefined,
  SMTP_PORT: 25,
  SMTP_SECURE: false,
  SMTP_USER: undefined as string | undefined,
  SMTP_PASS: undefined as string | undefined,
  FEEDBACK_FROM: "climatica@gsic.uva.es",
  FEEDBACK_TO: "team@gsic.uva.es",
  FEEDBACK_RATE_LIMIT: 5,
}));
const sendMail = vi.hoisted(() => vi.fn());
const checkRateLimit = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("@/libs/Logger", () => ({ logger: { info: vi.fn(), error: vi.fn() } }));
vi.mock("@/libs/Env", () => ({ env }));
vi.mock("nodemailer", () => ({ createTransport: vi.fn(() => ({ sendMail })) }));
vi.mock("@/libs/redis", async () => ({
  checkRateLimit,
  hashClientIp: (
    await vi.importActual<typeof import("@/libs/redis/clientKey")>("@/libs/redis/clientKey")
  ).hashClientIp,
}));

import { POST } from "@/app/api/feedback/route";
import { logger } from "@/libs/Logger";
import { NextRequest } from "next/server";
import { createTransport } from "nodemailer";

const IP = "203.0.113.7";
const SLOW = 60_000;
const DETAILS = {
  path: "/compare-cities",
  appVersion: "2.0.0",
  language: "en",
  browser: "Firefox 140",
  os: "Linux",
  viewport: "1280×800",
};
const VALID = {
  type: "bug",
  message: "The chart stays empty after\r\nchoosing a city.",
  locale: "en",
  fillTimeMs: SLOW,
  website: "",
};

const post = (body: unknown) =>
  POST(
    new NextRequest("http://localhost:3000/api/feedback", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
      headers: { "content-type": "application/json", "x-forwarded-for": `${IP}, 10.0.0.1` },
    }),
  );

const sent = () => sendMail.mock.calls[0]?.[0];

beforeEach(() => {
  vi.clearAllMocks();
  env.SMTP_HOST = "mail.example.test";
  env.SMTP_USER = undefined;
  env.SMTP_PASS = undefined;
  env.FEEDBACK_RATE_LIMIT = 5;
  sendMail.mockResolvedValue({ messageId: "<m1@test>", accepted: [env.FEEDBACK_TO], rejected: [] });
  checkRateLimit.mockResolvedValue({ allowed: true, limit: 5, remaining: 4, resetInSeconds: 3600 });
});

describe("POST /api/feedback: validation", () => {
  it("sends a valid message", async () => {
    const response = await post(VALID);
    expect(response.status).toBe(200);
    expect(sendMail).toHaveBeenCalledOnce();
  });

  it.each([
    ["a short message", { ...VALID, message: "too short" }],
    ["a message over 5000 characters", { ...VALID, message: "x".repeat(5001) }],
    ["an unknown type", { ...VALID, type: "praise" }],
    ["an invalid email", { ...VALID, email: "not-an-email" }],
    ["an unknown locale", { ...VALID, locale: "xx" }],
    ["an unknown field", { ...VALID, to: "attacker@example.com" }],
    ["an unknown detail", { ...VALID, details: { ...DETAILS, cookie: "x" } }],
    ["a detail path with a host", { ...VALID, details: { ...DETAILS, path: "//evil.test/x" } }],
    ["no JSON at all", "not json"],
  ])("rejects %s with 400 and sends nothing", async (_, body) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });
});

describe("POST /api/feedback: spam protection", () => {
  it("answers a filled honeypot as sent, without mailing", async () => {
    const response = await post({ ...VALID, website: "https://spam.test" });
    expect(response.status).toBe(200);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("rejects a form sent under 3 s after it was shown, with its own error", async () => {
    const response = await post({ ...VALID, fillTimeMs: 1000 });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Sent too fast" });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("takes the hourly limit from FEEDBACK_RATE_LIMIT", async () => {
    env.FEEDBACK_RATE_LIMIT = 100;
    await post(VALID);
    expect(checkRateLimit.mock.calls[0]?.[2]).toBe(100);
  });

  it("limits each client to 5 an hour, keyed by a hash of the proxy's client IP", async () => {
    checkRateLimit.mockResolvedValue({
      allowed: false,
      limit: 5,
      remaining: 0,
      resetInSeconds: 60,
    });
    const response = await post(VALID);
    expect(response.status).toBe(429);
    expect(sendMail).not.toHaveBeenCalled();
    const [key, endpoint, max, windowSeconds] = checkRateLimit.mock.calls[0] ?? [];
    expect([endpoint, max, windowSeconds]).toEqual(["feedback", 5, 3600]);
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(key).not.toContain(IP);
  });
});

describe("POST /api/feedback: the mail", () => {
  it("strips line breaks from the subject and keeps ~60 characters", async () => {
    await post({ ...VALID, message: `First line\r\nsecond\tline ${"y".repeat(100)}` });
    const { subject } = sent();
    expect(subject).toMatch(/^\[Climatica\] Bug report: First line second line y+…$/);
    expect(subject).not.toMatch(/[\r\n\t]/);
    expect(subject.length).toBeLessThanOrEqual("[Climatica] Bug report: ".length + 61);
  });

  it.each([
    ["feedback", "Feedback"],
    ["suggestion", "Suggestion"],
  ])("names a %s in the subject", async (type, label) => {
    await post({ ...VALID, type });
    expect(sent().subject).toBe(
      `[Climatica] ${label}: The chart stays empty after choosing a city.`,
    );
  });

  it("sends to the env recipient, from the env sender, whatever the request says", async () => {
    await post(VALID);
    expect(sent()).toMatchObject({ from: env.FEEDBACK_FROM, to: env.FEEDBACK_TO });
    expect(sent()).not.toHaveProperty("cc");
    expect(sent()).not.toHaveProperty("bcc");
  });

  it("sets Reply-To only when an email is given", async () => {
    await post(VALID);
    expect(sent()).not.toHaveProperty("replyTo");
    expect(sent().text).toContain("Email: not provided");
    sendMail.mockClear();
    await post({ ...VALID, email: "reader@example.org" });
    expect(sent().replyTo).toBe("reader@example.org");
    expect(sent().text).toContain("Email: reader@example.org");
  });

  it("adds the technical details only when attached", async () => {
    await post(VALID);
    expect(sent().text).not.toContain("Technical details");
    sendMail.mockClear();
    await post({ ...VALID, details: DETAILS });
    expect(sent().text).toContain(
      "Technical details:\nPage: /compare-cities\nApp version: 2.0.0\nInterface language: en\nBrowser: Firefox 140\nOS: Linux\nViewport: 1280×800",
    );
  });

  it("writes type, locale and message in plain text", async () => {
    await post({ ...VALID, locale: "uk" });
    expect(sent().text).toContain("Type: Bug report\nLocale: uk\n");
    expect(sent().text).toContain("Message:\nThe chart stays empty after\r\nchoosing a city.");
  });

  it("connects without auth unless both user and password are set, and never turns verification off", async () => {
    await post(VALID);
    const options = vi.mocked(createTransport).mock.calls[0]?.[0];
    expect(options).toEqual({ host: env.SMTP_HOST, port: 25, secure: false });
    env.SMTP_USER = "user";
    env.SMTP_PASS = "pass";
    await post(VALID);
    expect(vi.mocked(createTransport).mock.calls[1]?.[0]).toMatchObject({
      auth: { user: "user", pass: "pass" },
    });
  });
});

describe("POST /api/feedback: failures", () => {
  it("answers 503 when SMTP_HOST is unset", async () => {
    env.SMTP_HOST = undefined;
    const response = await post(VALID);
    expect(response.status).toBe(503);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it("logs a mail server error without the message and answers a generic 502", async () => {
    sendMail.mockRejectedValue(Object.assign(new Error("Connection refused"), { code: "ESOCKET" }));
    const response = await post(VALID);
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "The message could not be sent" });
    const logged = vi.mocked(logger.error).mock.calls.join(" ");
    expect(logged).toContain("ESOCKET: Connection refused");
    expect(logged).not.toContain("chart stays empty");
  });

  it("names a certificate failure plainly in the log", async () => {
    sendMail.mockRejectedValue(
      Object.assign(new Error("certificate has expired"), { code: "CERT_HAS_EXPIRED" }),
    );
    await post(VALID);
    expect(vi.mocked(logger.error).mock.calls.join(" ")).toContain(
      "the mail server's TLS certificate failed verification",
    );
  });
});

describe("POST /api/feedback: every outcome, one log line each", () => {
  const logged = (): string[] =>
    [...vi.mocked(logger.info).mock.calls, ...vi.mocked(logger.error).mock.calls].map(([line]) =>
      String(line),
    );

  it.each([
    ["sent", VALID, () => {}, 200],
    ["honeypot", { ...VALID, website: "x" }, () => {}, 200],
    ["too fast", { ...VALID, fillTimeMs: 10 }, () => {}, 400],
    ["invalid", { ...VALID, message: "short" }, () => {}, 400],
    [
      "rate limited",
      VALID,
      () =>
        checkRateLimit.mockResolvedValue({
          allowed: false,
          limit: 5,
          remaining: 0,
          resetInSeconds: 60,
        }),
      429,
    ],
    [
      "transport error",
      VALID,
      () => sendMail.mockRejectedValue(new Error("Connection refused")),
      502,
    ],
    [
      "unavailable",
      VALID,
      () => {
        env.SMTP_HOST = undefined;
      },
      503,
    ],
  ] as const)("%s → %i", async (outcome, body, arrange, status) => {
    arrange();
    const response = await post({ ...body, email: "reader@example.org" });
    expect(response.status).toBe(status);
    const lines = logged();
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(new RegExp(`^\\[Feedback\\] ${outcome}( |$)`));
    expect(lines[0]).not.toMatch(/chart stays empty|reader@example\.org|203\.0\.113\.7/);
  });

  it("logs the message id when sent", async () => {
    await post(VALID);
    expect(logged()).toEqual(["[Feedback] sent id=<m1@test>"]);
  });

  it("answers success only when sent or for the honeypot", async () => {
    const statuses = await Promise.all(
      [
        { ...VALID, fillTimeMs: 0 },
        { ...VALID, type: "x" },
      ].map(async (body) => (await post(body)).status),
    );
    expect(statuses.every((status) => status >= 400)).toBe(true);
  });

  it("names the invalid fields", async () => {
    const response = await post({ ...VALID, message: "short", email: "nope" });
    expect(await response.json()).toEqual({
      error: "Invalid feedback",
      fields: ["message", "email"],
    });
  });

  it("treats recipients the server rejected as not sent", async () => {
    sendMail.mockResolvedValue({
      messageId: "<m2@test>",
      accepted: [],
      rejected: [env.FEEDBACK_TO],
    });
    const response = await post(VALID);
    expect(response.status).toBe(502);
    expect(logged()[0]).toContain("transport error the mail server rejected 1 recipient(s)");
  });
});

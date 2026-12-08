import assert from "node:assert/strict";
import { describe, it } from "vitest";
import {
  buildFeedbackPayload,
  feedbackSchema,
  GITHUB_ISSUES_URL,
  SUPPORT_EMAIL,
} from "../feedback";

describe("feedbackSchema", () => {
  it("rejects feedback shorter than 5 characters", () => {
    const res = feedbackSchema.safeParse({
      topic: "bug",
      message: "hi",
      includeContext: true,
    });
    assert.equal(res.success, false);
  });

  it("accepts valid feedback with optional sentiment", () => {
    const res = feedbackSchema.safeParse({
      topic: "idea",
      sentiment: "love",
      message: "Would love recurring category defaults!",
      includeContext: false,
    });
    assert.equal(res.success, true);
  });
});

describe("buildFeedbackPayload", () => {
  it("generates pre-filled GitHub Issue and mailto URLs with route context when enabled", () => {
    const payload = buildFeedbackPayload({
      topic: "bug",
      sentiment: "frustrated",
      message: "Budget progress bar clips on small screens.",
      includeContext: true,
      pathname: "/dashboard/budgets",
      viewport: "375×812",
    });

    assert.equal(payload.title, "[Bug] Budget progress bar clips on small screens.");
    assert.equal(payload.githubUrl.startsWith(GITHUB_ISSUES_URL), true);
    assert.equal(payload.githubUrl.includes("labels=bug"), true);
    assert.equal(payload.githubUrl.includes("%2Fdashboard%2Fbudgets"), true);
    assert.equal(payload.mailtoUrl.startsWith(`mailto:${SUPPORT_EMAIL}?`), true);
    assert.equal(payload.plainText.includes("Page: /dashboard/budgets"), true);
    assert.equal(payload.plainText.includes("(No financial data included)"), true);
  });

  it("omits page context when includeContext is false", () => {
    const payload = buildFeedbackPayload({
      topic: "ux",
      message: "Typography looks great!",
      includeContext: false,
      pathname: "/dashboard/transactions",
      viewport: "1440×900",
    });

    assert.equal(payload.markdownBody.includes("App Context"), false);
    assert.equal(payload.plainText.includes("/dashboard/transactions"), false);
  });
});

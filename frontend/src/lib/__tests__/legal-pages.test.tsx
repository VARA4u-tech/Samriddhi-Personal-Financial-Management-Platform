import assert from "node:assert/strict";
import { afterEach, describe, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsAndConditions from "@/pages/TermsAndConditions";
import {
  clearConsentRecord,
  hasValidConsent,
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  LEGAL_POLICY_VERSION,
  saveConsentAcceptance,
} from "@/lib/consent";

function renderPolicies(path = "/privacy-policy") {
  render(
    <MemoryRouter
      initialEntries={[{ pathname: path, state: { from: "/dashboard/budgets" } }]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  clearConsentRecord();
});

describe("Legal pages", () => {
  it.each([
    ["/privacy-policy", "Privacy Policy", "Optional push notifications"],
    ["/terms-and-conditions", "Terms & Conditions", "Offline use and keeping a copy"],
  ])("shows the current agreement and reading controls on %s", (path, title, section) => {
    renderPolicies(path);
    const article = within(screen.getByRole("article", { name: title }));
    assert.ok(article.getByRole("heading", { level: 1, name: title }));
    assert.ok(article.getByRole("heading", { level: 2, name: section }));
    assert.ok(article.getByText("Updated " + LEGAL_LAST_UPDATED));
    assert.ok(article.getByText("Version " + LEGAL_POLICY_VERSION));
    assert.equal(
      article.getByRole("link", { name: LEGAL_CONTACT_EMAIL }).getAttribute("href"),
      "mailto:" + LEGAL_CONTACT_EMAIL,
    );
    const toggle = article.getByRole("button", { name: "Left align", pressed: false });
    fireEvent.click(toggle);
    assert.equal(toggle.getAttribute("aria-pressed"), "true");
    fireEvent.click(toggle);
    assert.equal(toggle.getAttribute("aria-pressed"), "false");
    assert.equal(hasValidConsent(), false);
  });

  it("preserves the original return route without accepting revised terms for a visitor", () => {
    saveConsentAcceptance(undefined, "2026-12");
    renderPolicies();
    fireEvent.click(screen.getByRole("link", { name: "Read Terms & Conditions" }));
    fireEvent.click(screen.getByRole("link", { name: "Read Privacy Policy" }));
    const nav = within(screen.getByRole("navigation", { name: "Legal pages" }));
    assert.equal(
      nav.getByRole("link", { name: "Back to Consent Prompt" }).getAttribute("href"),
      "/dashboard/budgets",
    );
    assert.equal(hasValidConsent(), false);
  });
});

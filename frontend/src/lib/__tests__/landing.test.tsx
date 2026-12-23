import assert from "node:assert/strict";
import { afterAll, afterEach, describe, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Index from "@/pages/Index";
import { OPEN_INSTALL_GUIDE_EVENT } from "@/hooks/usePwa";

const profile = vi.hoisted(() => ({ is_onboarded: false }));
vi.mock("@/hooks/useFinanceData", () => ({ useProfile: () => profile }));

vi.hoisted(() => {
  // ScrollTrigger reads matchMedia on import. Use reduced motion for interaction tests.
  vi.stubGlobal("matchMedia", (media: string) => ({
    media,
    matches: media.includes("prefers-reduced-motion"),
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

function renderLanding() {
  render(
    <MemoryRouter>
      <Index />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  profile.is_onboarded = false;
});

describe("Landing page", () => {
  it("provides section destinations and sends new visitors to onboarding", () => {
    renderLanding();
    const nav = within(screen.getByRole("navigation"));
    assert.equal(
      nav.getByRole("link", { name: "Get Started" }).getAttribute("href"),
      "/onboarding",
    );
    assert.ok(screen.getByRole("heading", { level: 1, name: /Organize.*finances.*privately/ }));
    assert.equal(
      screen.getByRole("link", { name: "Explore features" }).getAttribute("href"),
      "#features",
    );
    const menu = nav.getByRole("button", { name: "Open navigation menu" });
    fireEvent.click(menu);
    assert.equal(menu.getAttribute("aria-expanded"), "true");
    for (const anchor of document.querySelectorAll('a[href^="#"]')) {
      assert.ok(document.getElementById(anchor.getAttribute("href")!.slice(1)));
    }
    assert.ok(screen.getByRole("textbox", { name: "Email address for newsletter" }));
    fireEvent.keyDown(menu, { key: "Escape" });
    assert.equal(menu.getAttribute("aria-expanded"), "false");
  });

  it("keeps the dashboard shortcut for returning visitors and opens installation help", () => {
    profile.is_onboarded = true;
    renderLanding();
    const nav = within(screen.getByRole("navigation"));
    assert.equal(nav.getByRole("link", { name: "Dashboard" }).getAttribute("href"), "/dashboard");
    const onInstall = vi.fn();
    window.addEventListener(OPEN_INSTALL_GUIDE_EVENT, onInstall, { once: true });
    fireEvent.click(screen.getByRole("button", { name: "Install App" }));
    assert.equal(onInstall.mock.calls.length, 1);
  });

  it("switches between sample reports and the overview from the keyboard", async () => {
    renderLanding();
    const overview = screen.getByRole("tab", { name: /Overview/ });
    fireEvent.keyDown(overview, { key: "End" });
    const reports = screen.getByRole("tab", { name: /Reports/ });
    assert.ok(document.activeElement === reports, "End should focus Reports");
    assert.equal(reports.getAttribute("aria-selected"), "true");
    await screen.findByText("Spending by Category");
    fireEvent.keyDown(reports, { key: "ArrowRight" });
    assert.ok(document.activeElement === overview, "Right arrow should wrap focus to Overview");
    assert.equal(overview.getAttribute("aria-selected"), "true");
    await screen.findByText("Recent Activity");
  });
});

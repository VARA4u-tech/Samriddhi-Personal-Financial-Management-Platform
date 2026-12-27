import assert from "node:assert/strict";
import { afterAll, afterEach, describe, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Index from "@/pages/Index";
import { SAMRIDDHI_GITHUB_URL } from "@/components/OpenSourceBadge";
import { OPEN_INSTALL_GUIDE_EVENT } from "@/hooks/usePwa";

const profile = vi.hoisted(() => ({ is_onboarded: false }));
vi.mock("@/hooks/useFinanceData", () => ({ useProfile: () => profile }));

const layout = vi.hoisted(() => {
  const viewport = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", (media: string) =>
    media.includes("pointer: coarse")
      ? viewport
      : {
          media,
          matches: media.includes("prefers-reduced-motion"),
          addListener() {},
          removeListener() {},
          addEventListener() {},
          removeEventListener() {},
        },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  return viewport;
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
  layout.matches = false;
});

describe("Landing page", () => {
  it("puts the interactive sample first on phones and keeps every section link reachable", () => {
    layout.matches = true;
    renderLanding();
    const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
    assert.equal(hero.nextElementSibling?.id, "preview");
    assert.equal(
      within(hero).getByRole("link", { name: "Preview" }).getAttribute("href"),
      "#preview",
    );
    assert.equal(
      screen.getByRole("main").closest(".landing-page")?.getAttribute("data-motion"),
      "light",
    );
    assert.equal(document.querySelector(".flux-marquee"), null);
    assert.equal(screen.queryByText("Search transactions..."), null);
    const features = within(document.getElementById("features")!);
    assert.equal(features.getAllByRole("link").length, 7);
    assert.equal(
      features.getByRole("link", { name: /Transactions/ }).getAttribute("href"),
      "/dashboard/transactions",
    );
    fireEvent.click(screen.getByRole("button", { name: "Open navigation menu" }));
    for (const anchor of document.querySelectorAll('a[href^="#"]')) {
      assert.ok(document.getElementById(anchor.getAttribute("href")!.slice(1)));
    }
  });

backup/landing-optimization
  it("collapses footer links on mobile and preserves the signup draft across layouts", () => {
    layout.matches = true;
    renderLanding();
    const footer = within(document.getElementById("contact")!);
    assert.ok(footer.getByRole("button", { name: "Get Started Free" }));
    assert.equal(footer.getByRole("link", { name: "Back to top" }).getAttribute("href"), "#top");

    for (const [group, link, href] of [
      ["Explore", "Preview", "#preview"],
      ["Community", "Report Issue", `${SAMRIDDHI_GITHUB_URL}/issues`],
      ["Help & legal", "Privacy Policy", "/privacy-policy"],
    ] as const) {
      const summary = footer.getByText(group);
      const details = summary.closest("details")!;
      assert.equal(details.open, false);
      fireEvent.click(summary);
      assert.equal(details.open, true);
      assert.equal(within(details).getByRole("link", { name: link }).getAttribute("href"), href);
      fireEvent.click(summary);
      assert.equal(details.open, false);
    }

    const email = () =>
      footer.getByRole<HTMLInputElement>("textbox", { name: "Email address for newsletter" });
    fireEvent.change(email(), { target: { value: "reader@example.com" } });
    act(() => {
      layout.matches = false;
      layout.dispatchEvent(new Event("change"));
    });
    assert.equal(email().value, "reader@example.com");
    assert.equal(footer.getByRole("link", { name: "Preview" }).closest("details"), null);
  });

 it("keeps the preview tab selected across layout changes", async () => {
    layout.matches = true;
    renderLanding();
    const activity = screen.getByText("Recent Activity");
    const details = activity.closest("details")!;
    assert.equal(details.open, false);
    fireEvent.click(activity);
    assert.equal(details.open, true);
    fireEvent.click(screen.getByRole("tab", { name: "Budgets" }));
    await screen.findByText("Monthly Budgets");
    act(() => {
      layout.matches = false;
      layout.dispatchEvent(new Event("change"));
    });
    assert.ok(screen.getByText("Platform Modules"));
    assert.equal(
      screen.getByRole("tab", { name: /Budgets/ }).getAttribute("aria-selected"),
      "true",
    );
    assert.ok(screen.getByRole("tabpanel", { name: /Budgets/ }));
  });

  it("shows a single mobile install action and opens the manual guide when needed", () => {
    layout.matches = true;
    renderLanding();
    const install = within(document.getElementById("install-app")!);
    assert.equal(install.getAllByRole("button").length, 1);
    const onInstall = vi.fn();
    window.addEventListener(OPEN_INSTALL_GUIDE_EVENT, onInstall, { once: true });
    fireEvent.click(install.getByRole("button", { name: "How to Install" }));
    assert.equal(onInstall.mock.calls.length, 1);
    assert.ok(!document.querySelector('img[src="/logo.png"], img[src="/menu-logo.png"]'));
  });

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

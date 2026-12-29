import assert from "node:assert/strict";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeAll, beforeEach, describe, it, vi } from "vitest";
import App from "@/App";
import { saveConsentAcceptance } from "@/lib/consent";
import { store } from "@/lib/store";

vi.mock("@/lib/firebase", () => ({ auth: null, logOut: vi.fn() }));
vi.mock("@/components/PwaManager", () => ({ PwaManager: () => null }));

const touch = Object.assign(new EventTarget(), { matches: true });
const timeout = { timeout: 10000 };

// Load the route modules before timing interactions on a cold Vite module cache.
beforeAll(async () => {
  await Promise.all([
    import("@/components/AppLayout"),
    import("@/pages/app/Reports"),
    import("@/pages/app/SavingsGoals"),
    import("@/pages/app/Transactions"),
  ]);
}, 30000);

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  touch.matches = true;
  vi.stubGlobal("matchMedia", (query: string) =>
    query.includes("pointer: coarse")
      ? touch
      : { matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} },
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 350, 210),
  );
  // Floating UI checks :modal. jsdom's selector engine recursively asks itself
  // about this native state. These Radix portals are ordinary divs.
  const matches = Element.prototype.matches;
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector) {
    return selector === ":modal" ? false : matches.call(this, selector);
  });
  vi.stubGlobal("PointerEvent", MouseEvent);
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  store.resetAll();
  saveConsentAcceptance();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  store.resetAll();
  localStorage.clear();
});

describe("Dashboard navigation", () => {
  it("keeps the dock and header mounted between Reports and Savings Goals", async () => {
    store.addTransaction({
      merchant: "Groceries",
      transaction_type: "expense",
      amount: 150,
      transaction_date: "2026-07-15",
      category_id: "cat-1",
      notes: null,
    });
    for (const name of ["Holiday", "Bicycle"]) {
      store.addSavingsGoal({
        name,
        current_amount: 250,
        target_amount: 1000,
        color: "#ff7b00",
        target_date: null,
      });
    }
    open("/dashboard/reports");
    await screen.findByText("Groceries", {}, timeout);
    const dock = screen.getByRole("navigation", { name: "Mobile navigation" });
    const header = screen.getByRole("heading", { level: 1 }).closest("header")!;
    const more = within(dock).getByRole("button", { name: "More" });
    const reports = within(dock).getByRole("link", { name: "Reports" });
    const scroll = document.querySelector<HTMLElement>(".workspace-scroll")!;
    assert.equal(dock.closest(".workspace-shell")?.getAttribute("data-motion"), "light");

    for (let i = 0; i < 10; i++) {
      scroll.scrollTop = 200;
      fireEvent.pointerDown(more, { button: 0, pointerType: "touch" });
      const menu = await screen.findByRole("menu");
      assert.ok(menu.classList.contains("workspace-popup"));
      fireEvent.click(within(menu).getByText("Savings Goals"));
      await screen.findByText("Bicycle", {}, timeout);
      assert.equal(header.querySelector("h1")?.textContent, "Savings Goals");
      assert.equal(scroll.scrollTop, 0);
      assert.equal(more.getAttribute("aria-expanded"), "false");
      assert.equal(screen.getAllByText("25%").length, 2);
      assert.ok(dock.isConnected && header.isConnected && scroll.isConnected);
      fireEvent.click(reports);
      await screen.findByText("Groceries", {}, timeout);
      assert.equal(header.querySelector("h1")?.textContent, "Reports");
      assert.equal(reports.getAttribute("aria-current"), "page");
      assert.ok(dock.isConnected && header.isConnected && scroll.isConnected);
    }
  }, 30000);

  it("closes dashboard popups and updates the motion setting without remounting", async () => {
    touch.matches = false;
    store.addNotification({ title: "Budget reminder", description: "Review your budget" });
    open("/dashboard/savings");
    const header = (await screen.findByRole("heading", { level: 1 }, timeout)).closest("header")!;
    const shell = header.closest(".workspace-shell")!;
    assert.equal(shell.getAttribute("data-motion"), "full");
    act(() => {
      touch.matches = true;
      touch.dispatchEvent(new Event("change"));
    });
    assert.equal(shell.getAttribute("data-motion"), "light");
    const bell = screen.getByRole("button", { name: "Notifications" });
    const profile = screen.getByRole("button", { name: "Open profile menu" });
    for (let i = 0; i < 3; i++) {
      fireEvent.click(bell);
      const popup = await screen.findByRole("dialog");
      assert.ok(popup.classList.contains("workspace-popup"));
      assert.ok(within(popup).getByText("Budget reminder"));
      if (i === 0) fireEvent.click(within(popup).getByText("Mark all as read"));
      assert.equal(within(popup).queryByText("Mark all as read"), null);
      fireEvent.keyDown(popup, { key: "Escape" });
      assert.equal(bell.getAttribute("aria-expanded"), "false");
      fireEvent.keyDown(profile, { key: "Enter" });
      const menu = await screen.findByRole("menu");
      assert.ok(menu.classList.contains("workspace-popup"));
      fireEvent.keyDown(menu, { key: "Escape" });
      assert.equal(profile.getAttribute("aria-expanded"), "false");
    }
    assert.ok(header.isConnected);
  }, 15000);

  it("opens the selected transaction from search without replacing navigation", async () => {
    const tx = store.addTransaction({
      merchant: "Stationery",
      transaction_type: "expense",
      amount: 35,
      transaction_date: "2026-07-15",
      category_id: null,
      notes: null,
    });
    // jsdom does not implement the scroll API used by cmdk and the destination row.
    const scrollIntoView = vi.fn();
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
    try {
      open("/dashboard/savings");
      await screen.findByText("No savings goals yet", {}, timeout);
      const search = screen.getByLabelText("Search transactions");
      fireEvent.click(search);
      const popup = await screen.findByRole("dialog", { name: "Search transactions" });
      fireEvent.click(within(popup).getByText("Stationery"));
      await waitFor(
        () => assert.equal(document.activeElement?.id, "transaction-" + tx.id),
        timeout,
      );
      assert.ok(scrollIntoView.mock.calls.some(([options]) => options?.block === "center"));
      assert.ok(search.isConnected);
      assert.equal(screen.queryByRole("dialog"), null);
    } finally {
      Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    }
  }, 15000);

  it("keeps page titles and reduced motion when navigating from the sidebar and profile menu", async () => {
    vi.stubGlobal("matchMedia", (query: string) =>
      Object.assign(new EventTarget(), { matches: query.includes("prefers-reduced-motion") }),
    );
    open("/dashboard");
    await screen.findByText(/financial overview for/, {}, timeout);
    const heading = screen.getByRole("heading", { level: 1 });
    const sidebar = screen.getByRole("navigation", { name: "Main navigation" });
    assert.equal(heading.textContent, "Overview");
    assert.equal(sidebar.closest(".workspace-shell")?.getAttribute("data-motion"), "light");
    for (const [link, title, content] of [
      ["Budgets", "Budgets", "No budgets set"],
      ["Categories", "Categories", "New Category"],
      ["Recurring", "Recurring Expenses", "No recurring expenses yet"],
    ] as const) {
      fireEvent.click(within(sidebar).getByRole("link", { name: link }));
      await screen.findByText(content, {}, timeout);
      assert.equal(heading.textContent, title);
    }
    fireEvent.keyDown(screen.getByLabelText("Open profile menu"), { key: "Enter" });
    fireEvent.click(within(await screen.findByRole("menu")).getByText("Profile Settings"));
    await screen.findByText("Guest workspace", {}, timeout);
    assert.equal(heading.textContent, "Profile Settings");
    assert.ok(heading.isConnected && sidebar.isConnected);
  }, 30000);

  it("preserves transaction rows and scroll position for the add shortcut on the same page", async () => {
    for (let i = 0; i < 100; i++) {
      store.addTransaction({
        merchant: "Merchant " + i,
        transaction_type: "expense",
        amount: 150,
        transaction_date: "2026-07-15",
        category_id: null,
        notes: null,
      });
    }
    open("/dashboard/transactions");
    await screen.findByText("Merchant 99", {}, timeout);
    const rows = document.querySelectorAll<HTMLElement>('[id^="transaction-"]');
    assert.equal(rows.length, 100);
    assert.ok(Array.from(rows).every((row) => !row.style.opacity && !row.style.transform));
    const scroll = document.querySelector<HTMLElement>(".workspace-scroll")!;
    scroll.scrollTop = 320;
    fireEvent.click(screen.getByLabelText("Add transaction"));
    await screen.findByRole("dialog", { name: "Add Transaction" }, timeout);
    assert.ok(rows[0]?.isConnected);
    assert.equal(scroll.scrollTop, 320);
  }, 15000);

  it("keeps the shared layout behind consent on direct visits", async () => {
    localStorage.clear();
    open("/dashboard/reports");
    await waitFor(() => assert.ok(screen.getByText(/Please accept the Terms/)));
    assert.equal(screen.queryByRole("navigation", { name: "Mobile navigation" }), null);
  });
});

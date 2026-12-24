import assert from "node:assert/strict";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, it, vi } from "vitest";
import type { User } from "firebase/auth";
import Onboarding from "@/pages/Onboarding";
import { GuestImportSettings } from "@/components/GuestImport";
import { AuthContext } from "@/hooks/useAuth";
import { reviewGuestImport } from "@/lib/guestImport";
import { store, switchWorkspace } from "@/lib/store";

vi.mock("@/lib/firebase", () => ({ auth: {}, logOut: vi.fn() }));

const user = { uid: "alice", email: "alice@example.org" } as User;
const expense = {
  transaction_type: "expense" as const,
  merchant: "Guest merchant",
  transaction_date: "2026-02-10",
  amount: 250,
  notes: "Private note",
  category_id: null,
};

function signIn() {
  switchWorkspace(user.uid);
  render(
    <MemoryRouter initialEntries={["/onboarding"]}>
      <AuthContext.Provider value={user}>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/dashboard" element={<p>Dashboard ready</p>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

beforeEach(() => {
  switchWorkspace(null);
  localStorage.clear();
  store.resetAll();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  switchWorkspace(null);
  localStorage.clear();
});

describe("Guest import", () => {
  it("does not offer the six default categories as guest data", () => {
    store.updateProfile({ display_name: "Guest", is_onboarded: true });
    signIn();
    assert.ok(screen.getByLabelText("What should we call you?"));
    assert.ok(!screen.queryByText("Import My Data"));
  });

  it("requires consent, preserves guest originals and continues new account setup", () => {
    const original = store.addTransaction(expense);
    signIn();
    assert.ok(screen.getByText(user.email!));
    assert.ok(!screen.queryByText(expense.merchant));
    assert.equal(store.getTransactions().length, 0);
    click("Import My Data");
    assert.deepEqual(store.getTransactions(), [original]);
    assert.equal(store.getNotifications().length, 0);
    assert.ok(screen.getByLabelText("What should we call you?"));
    store.updateTransaction(original.id, { amount: 900 });
    switchWorkspace(null);
    assert.deepEqual(store.getTransactions(), [original]);
    assert.equal(store.getNotifications().length, 1);
  });

  it("remembers Start Fresh per account and supports a later manual import", () => {
    const original = store.addTransaction(expense);
    signIn();
    click("Start Fresh");
    assert.equal(store.getTransactions().length, 0);
    assert.ok(screen.getByLabelText("What should we call you?"));
    cleanup();
    switchWorkspace("bob");
    assert.equal(reviewGuestImport("bob")?.total, 1);
    assert.equal(store.getTransactions().length, 0);
    switchWorkspace(user.uid);
    assert.equal(reviewGuestImport(user.uid), null);
    render(<GuestImportSettings uid={user.uid} email={user.email} />);
    click("Import guest data");
    click("Cancel");
    assert.equal(store.getTransactions().length, 0);
    click("Import guest data");
    click("Import My Data");
    assert.deepEqual(store.getTransactions(), [original]);
    assert.ok(!screen.queryByRole("dialog"));
    assert.equal(reviewGuestImport(user.uid, true), null);
    switchWorkspace("bob");
    assert.equal(store.getTransactions().length, 0);
  });

  it("offers returning accounts a non-destructive merge before the dashboard redirect", () => {
    const category = store.addCategory({ name: "Travel", icon: "plane", color: "#ff7b00" });
    const guest = store.addTransaction({ ...expense, category_id: category.id });
    const budget = store.addBudget({
      name: "Trip",
      amount: 1200,
      spent: 250,
      period: "monthly",
      category_id: category.id,
    });
    const goal = store.addSavingsGoal({
      name: "Save",
      target_amount: 1000,
      current_amount: 500,
      color: "#abc",
      target_date: null,
    });
    const recurring = store.addRecurringExpense({
      name: "Rent",
      amount: 200,
      frequency: "monthly",
      next_date: "2026-04-10",
      status: "paused",
    });
    switchWorkspace(user.uid);
    const profile = store.updateProfile({ display_name: "Alice", is_onboarded: true });
    const existing = store.addTransaction({ ...expense, transaction_date: "2026-01-20" });
    const notifications = store.getNotifications();
    signIn();
    assert.ok(screen.getByText("Keep Separate"));
    click("Import My Data");
    assert.ok(screen.getByText("Dashboard ready"));
    switchWorkspace(null);
    switchWorkspace(user.uid);
    assert.deepEqual(store.getTransactions(), [guest, existing]);
    assert.deepEqual(store.getBudgets(), [budget]);
    assert.deepEqual(store.getRecurringExpenses(), [recurring]);
    assert.deepEqual(store.getSavingsGoals(), [goal]);
    assert.equal(store.getCategories().length, 7);
    assert.deepEqual(store.getCategories().at(-1), category);
    assert.deepEqual(store.getProfile(), profile);
    assert.deepEqual(store.getNotifications(), notifications);
    assert.equal(reviewGuestImport(user.uid, true), null);
    store.updateTransaction(guest.id, { merchant: "Edited in account" });
    switchWorkspace(null);
    store.addTransaction({ ...expense, merchant: "New record" });
    switchWorkspace(user.uid);
    assert.equal(reviewGuestImport(user.uid), null);
    const next = reviewGuestImport(user.uid, true)!;
    assert.equal(next.total, 1);
    next.confirm();
    assert.equal(store.getTransactions().length, 3);
    assert.equal(
      store.getTransactions().find((t) => t.id === guest.id)?.merchant,
      "Edited in account",
    );
  });

  it("refuses a stale confirmation when the active account or stored data changes", () => {
    store.addTransaction(expense);
    assert.equal(reviewGuestImport(user.uid), null);
    switchWorkspace(user.uid);
    const review = reviewGuestImport(user.uid)!;
    const key = "samriddhi:user:alice:samriddhi_transactions";
    localStorage.setItem(key, JSON.stringify([{ ...expense, id: "from-another-tab" }]));
    assert.throws(review.confirm);
    assert.match(localStorage.getItem(key)!, /from-another-tab/);
    switchWorkspace("bob");
    assert.throws(review.confirm);
    assert.equal(store.getTransactions().length, 0);
  });

  it("does not copy guest data removed since the review opened", () => {
    store.addTransaction(expense);
    switchWorkspace(user.uid);
    const review = reviewGuestImport(user.uid)!;
    localStorage.setItem("samriddhi_transactions", "[]");
    assert.throws(review.confirm, /Guest records changed/);
    assert.equal(store.getTransactions().length, 0);
    assert.equal(reviewGuestImport(user.uid), null);
  });

  it("keeps unreadable guest data intact and allows sign-in to continue", () => {
    localStorage.setItem("samriddhi_transactions", "{invalid");
    signIn();
    assert.ok(screen.getByLabelText("What should we call you?"));
    assert.equal(store.getTransactions().length, 0);
    switchWorkspace(null);
    assert.equal(localStorage.getItem("samriddhi_transactions"), "{invalid");
  });

  it("rolls back a partial write, shows an error and lets the user retry", () => {
    const original = store.addTransaction(expense);
    store.addBudget({ name: "Food", amount: 50, spent: 0, period: "weekly", category_id: null });
    signIn();
    const set = Storage.prototype.setItem;
    const failure = vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key.endsWith("samriddhi_budgets")) throw new DOMException("Full", "QuotaExceededError");
      set.call(this, key, value);
    });
    click("Import My Data");
    assert.match(screen.getByRole("alert").textContent ?? "", /guest records are safe/i);
    assert.equal(store.getTransactions().length, 0);
    assert.equal(localStorage.getItem("samriddhi:user:alice:samriddhi_transactions"), "[]");
    assert.equal(localStorage.getItem("samriddhi:user:alice:samriddhi_guest_import"), null);
    failure.mockRestore();
    click("Import My Data");
    assert.deepEqual(store.getTransactions(), [original]);
  });
});

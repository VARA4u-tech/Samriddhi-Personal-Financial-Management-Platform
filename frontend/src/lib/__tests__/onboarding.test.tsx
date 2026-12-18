import assert from "node:assert/strict";
import { afterEach, describe, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Onboarding from "@/pages/Onboarding";
import { authenticate } from "@/lib/firebase";
import { store, switchWorkspace } from "@/lib/store";
import { AuthContext } from "@/hooks/useAuth";
import type { User } from "firebase/auth";

vi.mock("@/lib/firebase", () => ({
  auth: {},
  authenticate: vi.fn(),
  authMessage: () => "Try again",
  logOut: vi.fn(),
}));

function open(user: User | null = null) {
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

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  switchWorkspace(null);
  store.resetAll();
});

describe("Onboarding", () => {
  it("offers Google and email sign-in and allows retry after errors", async () => {
    open();
    vi.mocked(authenticate).mockRejectedValueOnce(new Error());
    fireEvent.click(screen.getByText("Continue with Google"));
    await screen.findByRole("alert");
    assert.equal(vi.mocked(authenticate).mock.calls[0]?.[0], "google");
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.org" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "sample-password" } });
    vi.mocked(authenticate).mockRejectedValueOnce(new Error());
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await screen.findByRole("alert");
    assert.deepEqual(vi.mocked(authenticate).mock.calls.at(-1), [
      "login",
      "test@example.org",
      "sample-password",
    ]);
  });

  it("keeps guest setup local and skips completed profiles", () => {
    open();
    fireEvent.click(screen.getByText("Continue as guest"));
    fireEvent.change(screen.getByLabelText("What should we call you?"), {
      target: { value: "Asha" },
    });
    fireEvent.click(screen.getByText("Choose avatar"));
    fireEvent.click(screen.getByAltText("Avatar 1"));
    fireEvent.click(screen.getByText("Open dashboard"));
    assert.ok(screen.getByText("Dashboard ready"));
    assert.equal(store.getProfile().display_name, "Asha");
    cleanup();
    open();
    fireEvent.click(screen.getByText("Continue as guest"));
    assert.ok(screen.getByText("Dashboard ready"));
    assert.equal(vi.mocked(authenticate).mock.calls.length, 0);
  });
  it("submits the selected method and clears passwords when switching forms", async () => {
    open();
    fireEvent.click(screen.getByText("Create account"));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.org" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "test-password" } });
    vi.mocked(authenticate).mockRejectedValueOnce(new Error());
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await screen.findByRole("alert");
    assert.deepEqual(vi.mocked(authenticate).mock.calls.at(-1), [
      "register",
      "test@example.org",
      "test-password",
    ]);
    fireEvent.click(screen.getByText("Sign in"));
    assert.equal((screen.getByLabelText("Password") as HTMLInputElement).value, "");
    fireEvent.click(screen.getByText("Forgot password?"));
    fireEvent.click(screen.getByText("Send reset link"));
    await screen.findByRole("status");
    assert.deepEqual(vi.mocked(authenticate).mock.calls.at(-1), ["reset", "test@example.org", ""]);
  });
  it("isolates signed-in workspaces, restores returning profiles and preserves guest records", () => {
    store.updateProfile({ display_name: "Guest", is_onboarded: true });
    switchWorkspace("first");
    store.updateProfile({ display_name: "First", is_onboarded: true });
    store.addNotification({ title: "Private", description: "Only for first" });
    switchWorkspace("second");
    assert.equal(store.getNotifications().length, 0);
    assert.equal(store.getProfile().is_onboarded, false);
    store.resetAll();
    switchWorkspace("first");
    assert.equal(store.getNotifications().length, 1);
    open({ uid: "first" } as User);
    assert.ok(screen.getByText("Dashboard ready"));
    switchWorkspace(null);
    assert.equal(store.getProfile().display_name, "Guest");
    assert.equal(store.getNotifications().length, 0);
  });
});

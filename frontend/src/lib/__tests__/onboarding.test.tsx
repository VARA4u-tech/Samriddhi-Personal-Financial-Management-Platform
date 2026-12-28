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
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Sample#123" } });
    vi.mocked(authenticate).mockRejectedValueOnce(new Error());
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await screen.findByRole("alert");
    assert.deepEqual(vi.mocked(authenticate).mock.calls.at(-1), [
      "login",
      "test@example.org",
      "Sample#123",
    ]);
  });

  it.each(["Sign in", "Create account"])("validates %s as fields change", (action) => {
    open();
    if (action === "Create account") fireEvent.click(screen.getByText(action));
    const submit = screen.getByRole("button", { name: action }) as HTMLButtonElement;
    const email = screen.getByLabelText("Email");
    const password = screen.getByLabelText("Password");
    assert.ok(submit.disabled);
    assert.equal(screen.queryByText("Enter your email address."), null);
    fireEvent.blur(email);
    assert.ok(screen.getByText("Enter your email address."));
    fireEvent.change(email, { target: { value: "invalid" } });
    assert.ok(screen.getByText(/Enter a valid email/));
    fireEvent.change(password, { target: { value: "Valid1!" } });
    assert.ok(submit.disabled);
    fireEvent.submit(submit.form!);
    fireEvent.change(email, { target: { value: "test@example.org" } });
    assert.equal(screen.queryByText(/Enter a valid email/), null);
    assert.equal(submit.disabled, false);

    for (const [value, missing] of [
      ["lower1@", /uppercase letter/],
      ["NoNumber%/", /number/],
      ["Spaces 1", /special character/],
      ["", /Enter your password/],
    ] as const) {
      fireEvent.change(password, { target: { value } });
      assert.equal(password.getAttribute("aria-invalid"), "true");
      assert.equal(password.getAttribute("aria-describedby"), screen.getByText(missing).id);
      assert.ok(submit.disabled);
      fireEvent.submit(submit.form!);
    }
    if (action === "Create account") {
      fireEvent.change(password, { target: { value: "A1!" } });
      assert.ok(screen.getByText(/Use at least 6 characters/));
      assert.ok(submit.disabled);
    }
    assert.equal(vi.mocked(authenticate).mock.calls.length, 0);
    fireEvent.change(password, { target: { value: "ABC123*" } });
    assert.equal(password.getAttribute("aria-invalid"), "false");
    assert.equal(password.hasAttribute("aria-describedby"), false);
    assert.equal(submit.disabled, false);
  });

  it("validates prefilled and edited names before allowing avatar selection", () => {
    open({ uid: "new", displayName: "Asha9" } as User);
    const name = screen.getByLabelText("What should we call you?");
    const next = screen.getByText("Choose avatar") as HTMLButtonElement;
    assert.ok(screen.getByText(/only letters and spaces/));
    for (const value of ["Asha!", "Asha\tRao", "Asha 2", "   ", ""]) {
      fireEvent.change(name, { target: { value } });
      assert.ok(next.disabled);
      assert.equal(name.getAttribute("aria-invalid"), "true");
      fireEvent.submit(next.form!);
      assert.ok(screen.getByText("Welcome!"));
    }
    assert.ok(screen.getByText("Enter your name."));
    fireEvent.change(name, { target: { value: "आशा राव" } });
    assert.equal(next.disabled, false);
    assert.equal(name.getAttribute("aria-invalid"), "false");
    fireEvent.click(next);
    assert.ok(screen.getByText("Choose your avatar"));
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
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Test$123" } });
    vi.mocked(authenticate).mockRejectedValueOnce(new Error());
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await screen.findByRole("alert");
    assert.deepEqual(vi.mocked(authenticate).mock.calls.at(-1), [
      "register",
      "test@example.org",
      "Test$123",
    ]);
    fireEvent.click(screen.getByText("Sign in"));
    assert.equal((screen.getByLabelText("Password") as HTMLInputElement).value, "");
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "oldpassword" } });
    assert.ok(screen.getByText(/to reset it/));
    fireEvent.click(screen.getByText("Forgot password?"));
    assert.equal(screen.queryByText(/to reset it/), null);
    fireEvent.click(screen.getByText("Send reset link"));
    const status = await screen.findByRole("status");
    assert.match(status.textContent ?? "", /check your spam or junk folder/i);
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

import assert from "node:assert/strict";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { User } from "firebase/auth";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, it, vi } from "vitest";
import { PushAnnouncement, PushSettings } from "@/components/PushSettings";
import { AuthContext } from "@/hooks/useAuth";
import { disablePush, pushChanged, pushDevice, registerPush } from "@/lib/push";

vi.mock("@/lib/push", () => ({
  pushConfigured: true,
  pushChanged: "test:push-changed",
  pushDevice: vi.fn(),
  registerPush: vi.fn(),
  disablePush: vi.fn(),
  canCopyTestToken: () => false,
  PushError: class extends Error {},
}));

const requestPermission = vi.fn();
const week = 7 * 24 * 60 * 60 * 1000;

function openDashboard(uid: string | null = "alice") {
  return render(
    <MemoryRouter
      initialEntries={["/dashboard"]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AuthContext.Provider value={uid ? ({ uid } as User) : null}>
        <Routes>
          <Route path="/dashboard" element={<PushAnnouncement />} />
          <Route path="/onboarding" element={<p>Sign in page</p>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

describe("Dashboard notification announcement", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("isSecureContext", true);
    vi.stubGlobal("PushManager", class {});
    vi.stubGlobal("navigator", { onLine: true, serviceWorker: {}, userAgent: "Chrome" });
    vi.stubGlobal("Notification", { permission: "default", requestPermission });
    requestPermission.mockResolvedValue("granted");
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("requests permission only on click and closes when registration succeeds", async () => {
    vi.mocked(registerPush).mockImplementation(async (uid) => {
      vi.mocked(pushDevice).mockReturnValue({ uid, id: "device" });
      window.dispatchEvent(new Event(pushChanged));
    });
    openDashboard();
    assert.ok(screen.getByRole("dialog", { name: "Get Samriddhi updates" }));
    assert.equal(requestPermission.mock.calls.length, 0);
    fireEvent.click(screen.getByRole("button", { name: "Enable notifications" }));
    await waitFor(() => assert.ok(!screen.queryByRole("dialog")));
    assert.equal(requestPermission.mock.calls.length, 1);
    assert.deepEqual(vi.mocked(registerPush).mock.calls, [["alice", true]]);
  });

  it("takes guests to sign-in without asking the browser for permission", async () => {
    openDashboard(null);
    fireEvent.click(screen.getByRole("button", { name: /Sign in/ }));
    await screen.findByText("Sign in page");
    assert.equal(requestPermission.mock.calls.length, 0);
    assert.equal(vi.mocked(registerPush).mock.calls.length, 0);
  });

  it("lets guests continue without signing in or requesting permission", () => {
    openDashboard(null);
    fireEvent.click(screen.getByRole("button", { name: "Continue as guest" }));
    assert.ok(!screen.queryByRole("dialog"));
    assert.ok(!screen.queryByText("Sign in page"));
    assert.equal(requestPermission.mock.calls.length, 0);
  });

  it.each(["Maybe later", "Close", "Escape"])(
    "remembers %s for seven days per account",
    (action) => {
      const start = Date.now();
      const clock = vi.spyOn(Date, "now").mockReturnValue(start);
      openDashboard();
      if (action === "Escape") fireEvent.keyDown(document, { key: "Escape" });
      else fireEvent.click(screen.getByRole("button", { name: action }));
      assert.ok(!screen.queryByRole("dialog"));
      cleanup();
      clock.mockReturnValue(start + week - 1);
      openDashboard();
      assert.ok(!screen.queryByRole("dialog"));
      cleanup();
      openDashboard("bob");
      assert.ok(screen.getByRole("dialog"));
      cleanup();
      clock.mockReturnValue(start + week);
      openDashboard();
      assert.ok(screen.getByRole("dialog"));
      assert.equal(requestPermission.mock.calls.length, 0);
    },
  );

  it("respects existing registrations and an explicit opt-out in Profile Settings", async () => {
    vi.mocked(pushDevice).mockReturnValue({ uid: "alice", id: "device" });
    openDashboard();
    assert.ok(!screen.queryByRole("dialog"));
    cleanup();
    render(<PushSettings uid="alice" />);
    fireEvent.click(screen.getByRole("button", { name: "Turn off notifications" }));
    await waitFor(() => assert.equal(vi.mocked(disablePush).mock.calls.length, 1));
    cleanup();
    vi.mocked(pushDevice).mockReturnValue(null);
    openDashboard();
    assert.ok(!screen.queryByRole("dialog"));
  });

  it("skips blocked, unsupported and development browsers", () => {
    vi.stubGlobal("Notification", { permission: "denied", requestPermission });
    openDashboard();
    assert.ok(!screen.queryByRole("dialog"));
    cleanup();
    vi.stubGlobal("Notification", undefined);
    openDashboard();
    assert.ok(!screen.queryByRole("dialog"));
    cleanup();
    vi.stubGlobal("Notification", { permission: "default", requestPermission });
    vi.stubEnv("DEV", true);
    openDashboard();
    assert.ok(!screen.queryByRole("dialog"));
  });

  it("closes without registering if the user blocks notifications", async () => {
    requestPermission.mockResolvedValue("denied");
    openDashboard();
    fireEvent.click(screen.getByRole("button", { name: "Enable notifications" }));
    await waitFor(() => assert.ok(!screen.queryByRole("dialog")));
    assert.equal(vi.mocked(registerPush).mock.calls.length, 0);
  });

  it("allows a retry after a registration failure", async () => {
    vi.mocked(registerPush)
      .mockRejectedValueOnce(new Error("Network error"))
      .mockImplementationOnce(async (uid) => {
        vi.mocked(pushDevice).mockReturnValue({ uid, id: "device" });
        window.dispatchEvent(new Event(pushChanged));
      });
    openDashboard();
    const enable = screen.getByRole("button", { name: "Enable notifications" });
    fireEvent.click(enable);
    assert.match((await screen.findByRole("alert")).textContent ?? "", /register for push/i);
    fireEvent.click(enable);
    await waitFor(() => assert.ok(!screen.queryByRole("dialog")));
    assert.equal(vi.mocked(registerPush).mock.calls.length, 2);
  });

  it("keeps a dismissed permission request retryable without registering", async () => {
    requestPermission.mockResolvedValue("default");
    openDashboard();
    fireEvent.click(screen.getByRole("button", { name: "Enable notifications" }));
    assert.match((await screen.findByRole("alert")).textContent ?? "", /try again/i);
    assert.equal(vi.mocked(registerPush).mock.calls.length, 0);
  });
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getToken: vi.fn(),
  deleteToken: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
  unsubscribe: vi.fn(),
  requestPermission: vi.fn(),
}));
vi.mock("@/lib/firebase", () => ({
  auth: { app: { options: { messagingSenderId: "123" } }, currentUser: { uid: "alice" } },
}));
vi.mock("firebase/messaging", () => ({
  getMessaging: () => ({}),
  isSupported: async () => true,
  getToken: mocks.getToken,
  deleteToken: mocks.deleteToken,
}));
vi.mock("firebase/firestore/lite", () => ({
  getFirestore: () => ({}),
  doc: (_db: unknown, ...path: string[]) => path.join("/"),
  setDoc: mocks.setDoc,
  deleteDoc: mocks.deleteDoc,
  serverTimestamp: () => "server-time",
}));

const registration = {
  active: {},
  pushManager: { getSubscription: vi.fn() },
};

describe("Web push registration", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.resetAllMocks();
    registration.pushManager.getSubscription.mockResolvedValue({ unsubscribe: mocks.unsubscribe });
    vi.stubEnv("VITE_FIREBASE_VAPID_KEY", "public-key");
    vi.stubGlobal("navigator", {
      onLine: true,
      serviceWorker: { getRegistration: async () => registration },
    });
    vi.stubGlobal("Notification", {
      permission: "granted",
      requestPermission: mocks.requestPermission,
    });
    mocks.getToken.mockResolvedValue("example-token");
    mocks.deleteToken.mockResolvedValue(true);
  });
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("skips registration until the current account opts in and permission is granted", async () => {
    const { registerPush } = await import("@/lib/push");
    await registerPush("alice", false);
    await registerPush("other", true);
    vi.stubGlobal("Notification", {
      permission: "denied",
      requestPermission: mocks.requestPermission,
    });
    await registerPush("alice", true);
    assert.equal(mocks.getToken.mock.calls.length, 0);
    assert.equal(mocks.requestPermission.mock.calls.length, 0);
  });

  it("uses the existing worker and replaces the token on the same device, then removes it", async () => {
    const { registerPush, pushDevice, disablePush } = await import("@/lib/push");
    await registerPush("alice", true);
    assert.deepEqual(mocks.getToken.mock.calls[0]?.[1], {
      serviceWorkerRegistration: registration,
      vapidKey: "public-key",
    });
    const path = "users/alice/devices/" + pushDevice()?.id;
    assert.deepEqual(mocks.setDoc.mock.calls[0], [
      path,
      { token: "example-token", updatedAt: "server-time" },
    ]);
    mocks.getToken.mockResolvedValue("refreshed");
    await registerPush("alice", false);
    assert.deepEqual(mocks.setDoc.mock.calls[1], [
      path,
      { token: "refreshed", updatedAt: "server-time" },
    ]);
    await disablePush();
    assert.equal(pushDevice(), null);
    assert.equal(mocks.deleteToken.mock.calls.length, 1);
    assert.deepEqual(mocks.deleteDoc.mock.calls[0], [path]);
  });

  it("rolls back a new subscription if the Firestore write fails", async () => {
    const { registerPush, pushDevice } = await import("@/lib/push");
    mocks.setDoc.mockRejectedValueOnce(new Error("permission-denied"));
    await assert.rejects(registerPush("alice", true), /Firestore/);
    assert.equal(pushDevice(), null);
    assert.equal(mocks.deleteToken.mock.calls.length, 1);
  });

  it("unsubscribes locally if Firebase cannot revoke a token", async () => {
    const { registerPush, disablePush, pushDevice } = await import("@/lib/push");
    await registerPush("alice", true);
    mocks.deleteToken.mockRejectedValueOnce(new Error("network"));
    mocks.unsubscribe.mockResolvedValueOnce(true);
    await disablePush();
    assert.equal(mocks.unsubscribe.mock.calls.length, 1);
    assert.equal(pushDevice(), null);
  });

  it("cleans up a partial browser subscription if the token request fails", async () => {
    const { registerPush, pushDevice } = await import("@/lib/push");
    registration.pushManager.getSubscription.mockResolvedValueOnce(null);
    mocks.getToken.mockRejectedValueOnce(new Error("network"));
    mocks.unsubscribe.mockResolvedValueOnce(true);
    await assert.rejects(registerPush("alice", true), /network/);
    assert.equal(mocks.unsubscribe.mock.calls.length, 1);
    assert.equal(mocks.setDoc.mock.calls.length, 0);
    assert.equal(pushDevice(), null);
  });
});

describe("Push worker", () => {
  function worker() {
    const listeners = new Map<string, (event: unknown) => void>();
    const showNotification = vi.fn(),
      openWindow = vi.fn();
    const self = {
      addEventListener: listeners.set.bind(listeners),
      registration: { showNotification },
      location: { origin: "https://app.example" },
      clients: { matchAll: async () => [], openWindow },
    };
    runInNewContext(readFileSync("public/push-handler.js", "utf8"), { self, URL });
    async function fire(name: string, fields: object) {
      const pending: Promise<unknown>[] = [];
      listeners.get(name)!({
        ...fields,
        waitUntil: (task: Promise<unknown>) => pending.push(task),
      });
      await Promise.all(pending);
    }
    return { fire, showNotification, openWindow };
  }
  it("shows one private notification and follows only app routes", async () => {
    const { fire, showNotification, openWindow } = worker();
    await fire("push", {
      data: {
        json: () => ({
          notification: { body: "sensitive" },
          data: { kind: "budget", url: "https://elsewhere.example" },
        }),
      },
    });
    assert.equal(showNotification.mock.calls.length, 1);
    const options = showNotification.mock.calls[0]?.[1];
    assert.equal(options.body, "Time to review your budget.");
    await fire("notificationclick", { notification: { ...options, close: vi.fn() } });
    assert.equal(openWindow.mock.calls[0]?.[0], "https://app.example/dashboard/budgets");
    await fire("notificationclick", {
      notification: { data: { path: "https://elsewhere.example" }, close: vi.fn() },
    });
    assert.equal(openWindow.mock.calls[1]?.[0], "https://app.example/dashboard");
  });
  it("uses a generic fallback for console pushes and missing payloads", async () => {
    const { fire, showNotification } = worker();
    await fire("push", {
      data: { json: () => ({ notification: { title: "Test", body: "Private" } }) },
    });
    await fire("push", {});
    assert.equal(showNotification.mock.calls.length, 2);
    for (const [title, options] of showNotification.mock.calls) {
      assert.equal(title, "Samriddhi");
      assert.equal(options.body, "Open Samriddhi to see your update.");
    }
  });
});

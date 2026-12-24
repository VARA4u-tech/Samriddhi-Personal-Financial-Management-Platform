import { auth } from "@/lib/firebase";

const storageKey = "samriddhi_push_device";
const vapidKey = import.meta.env["VITE_FIREBASE_VAPID_KEY"] as string | undefined;
export const pushConfigured = Boolean(auth?.app.options.messagingSenderId && vapidKey);
export const pushChanged = "samriddhi:push-changed";

interface Device {
  uid: string;
  id: string;
}

export function pushDevice(): Device | null {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (typeof value?.uid === "string" && typeof value.id === "string") return value;
  } catch {
    // An unreadable preference is never consent to register.
  }
  return null;
}

function saveDevice(device: Device | null) {
  if (device) localStorage.setItem(storageKey, JSON.stringify(device));
  else localStorage.removeItem(storageKey);
  window.dispatchEvent(new Event(pushChanged));
}

// Serialize refresh, opt-in and opt-out so a late registration cannot undo sign-out.
let pending = Promise.resolve();
function serial<T>(work: () => Promise<T>) {
  const result = pending.then(work);
  pending = result.then(
    () => {},
    () => {},
  );
  return result;
}

export class PushError extends Error {}

async function deviceDocument(device: Device) {
  const db = await import("firebase/firestore/lite");
  const ref = db.doc(db.getFirestore(auth!.app), "users", device.uid, "devices", device.id);
  return { db, ref };
}

async function getWorker() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  if (!registration?.active || registration.waiting) {
    throw new PushError(
      "Finish installing the app update and reload this page before enabling notifications.",
    );
  }
  return registration;
}

// The Firebase Console test workflow targets registration tokens. Always pass
// the existing worker so the SDK never installs a second messaging worker.
let boundMessaging: import("firebase/messaging").Messaging | undefined;
async function tokenForBrowser() {
  if (!auth || !vapidKey || Notification.permission !== "granted") {
    throw new PushError("Allow notifications in your browser settings first.");
  }
  const sdk = await import("firebase/messaging");
  if (!(await sdk.isSupported())) throw new PushError("This browser doesn’t support web push.");
  const registration = await getWorker();
  const messaging = sdk.getMessaging(auth.app);
  const existing = await registration.pushManager.getSubscription();
  try {
    const token = await sdk.getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });
    boundMessaging = messaging;
    if (!token) throw new PushError("Firebase did not return a device token. Please retry.");
    return token;
  } catch (error) {
    // The SDK can subscribe the browser before its network request fails.
    if (!existing) await unsubscribeBrowser().catch(() => {});
    throw error;
  }
}

async function unsubscribeBrowser() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager?.getSubscription();
  if (!subscription) return;
  // deleteToken on an unbound SDK instance tries to register its default worker.
  if (boundMessaging && navigator.onLine) {
    const { deleteToken } = await import("firebase/messaging");
    if (await deleteToken(boundMessaging).catch(() => false)) return;
  }
  const removed = await subscription.unsubscribe();
  if (!removed && (await registration?.pushManager.getSubscription())) {
    throw new PushError("Please turn off notifications in your browser’s site settings.");
  }
}

async function removeDevice(device: Device) {
  await unsubscribeBrowser();
  saveDevice(null);
  if (auth?.currentUser?.uid === device.uid) {
    const { db, ref } = await deviceDocument(device);
    await db.deleteDoc(ref);
  }
}

export function disablePush() {
  return serial(async () => {
    const device = pushDevice();
    if (device) await removeDevice(device);
  });
}

export function registerPush(uid: string, explicit: boolean) {
  return serial(async () => {
    let device = pushDevice();
    if (auth?.currentUser?.uid !== uid) return;
    if (device && device.uid !== uid) {
      await removeDevice(device);
      device = null;
    }
    if (!device && !explicit) return;
    if (Notification.permission !== "granted") {
      if (device) await removeDevice(device);
      return;
    }
    const next = device ?? { uid, id: crypto.randomUUID() };
    const token = await tokenForBrowser();
    try {
      if (auth.currentUser?.uid !== uid) throw new PushError("Your account changed. Please retry.");
      const { db, ref } = await deviceDocument(next);
      await db.setDoc(ref, { token, updatedAt: db.serverTimestamp() });
      if (auth.currentUser?.uid !== uid) {
        throw new PushError("Your account changed. Please retry.");
      }
      saveDevice(next);
    } catch (error) {
      if (!device) await unsubscribeBrowser();
      if (error instanceof PushError) throw error;
      throw new PushError(
        "Couldn’t save this device. Check your connection, Firestore database and device rules.",
      );
    }
  });
}

export function canCopyTestToken() {
  // Local preview and deployed sites both use the production build.
  return !import.meta.env.DEV && window.location.hostname === "localhost";
}

export function copyPushToken(uid: string) {
  return serial(async () => {
    if (!canCopyTestToken()) throw new PushError("Test tokens can only be copied on localhost.");
    if (auth?.currentUser?.uid !== uid || pushDevice()?.uid !== uid) {
      throw new PushError("Enable notifications on this account first.");
    }
    await navigator.clipboard.writeText(await tokenForBrowser());
  });
}

export function reconcilePush(uid: string | undefined) {
  const device = pushDevice();
  if (!device || !("serviceWorker" in navigator)) return;
  if (
    !uid ||
    device.uid !== uid ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  ) {
    void disablePush().catch(() => {});
  } else if (navigator.onLine && pushConfigured) {
    void registerPush(uid, false).catch(() => {
      // Keep the existing registration on temporary outages. Retry on the next online event.
    });
  }
}

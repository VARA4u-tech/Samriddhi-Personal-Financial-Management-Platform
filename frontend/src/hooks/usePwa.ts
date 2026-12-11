import { useCallback, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

const DISMISS_STORAGE_KEY = "samriddhi_pwa_banner_dismissed";

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true || nav.standalone === true
  );
}

export function isIosSafariUserAgent(ua: string, maxTouchPoints = 0): boolean {
  const isIosDevice = /iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);
  if (!isIosDevice) return false;
  const isThirdPartyIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  return !isThirdPartyIosBrowser && /Safari/i.test(ua);
}

function subscribeOnline(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

function getOnlineSnapshot(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribeOnline, getOnlineSnapshot, () => true);
}

// ─── Global install prompt state (survives route switches) ───────────────────
interface InstallSnapshot {
  canInstall: boolean;
  isInstalled: boolean;
  bannerDismissed: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedState = isStandaloneDisplayMode();
let dismissedState = (() => {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(DISMISS_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
})();

let cachedSnapshot: InstallSnapshot = {
  canInstall: false,
  isInstalled: installedState,
  bannerDismissed: dismissedState,
};

const installListeners = new Set<() => void>();

function emitInstallState() {
  cachedSnapshot = {
    canInstall: deferredPrompt !== null && !installedState,
    isInstalled: installedState,
    bannerDismissed: dismissedState,
  };
  installListeners.forEach((cb) => cb());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    emitInstallState();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installedState = true;
    emitInstallState();
  });
}

function subscribeInstall(cb: () => void) {
  installListeners.add(cb);
  return () => installListeners.delete(cb);
}

function getInstallSnapshot(): InstallSnapshot {
  return cachedSnapshot;
}

export function usePwaInstall() {
  const snapshot = useSyncExternalStore(subscribeInstall, getInstallSnapshot, getInstallSnapshot);

  const isIosInstallable =
    typeof navigator !== "undefined" &&
    !snapshot.isInstalled &&
    isIosSafariUserAgent(navigator.userAgent, navigator.maxTouchPoints ?? 0);

  const promptInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    if (!deferredPrompt) return "unavailable";
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    if (outcome === "accepted") {
      installedState = true;
    }
    emitInstallState();
    return outcome;
  }, []);

  const dismissBanner = useCallback(() => {
    dismissedState = true;
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      /* ignore storage failure */
    }
    emitInstallState();
  }, []);

  return {
    canInstall: snapshot.canInstall,
    isInstalled: snapshot.isInstalled,
    bannerDismissed: snapshot.bannerDismissed,
    isIosInstallable,
    promptInstall,
    dismissBanner,
  };
}

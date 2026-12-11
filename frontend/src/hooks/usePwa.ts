import { useCallback, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

const DISMISS_STORAGE_KEY = "samriddhi_pwa_dismissed_at";
export const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
export const OPEN_INSTALL_GUIDE_EVENT = "samriddhi:open-install-guide";

export type InstallEnvironment =
  | "installed"
  | "chromium-prompt"
  | "ios-safari"
  | "ios-other-browser"
  | "macos-safari"
  | "desktop-manual";

export type InstallPlatformTab = "android" | "ios" | "desktop";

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

export function getInstallEnvironment(
  ua: string,
  maxTouchPoints: number,
  canPrompt: boolean,
  isInstalled: boolean,
): InstallEnvironment {
  if (isInstalled) return "installed";
  if (canPrompt) return "chromium-prompt";

  const isIos = /iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);
  if (isIos) {
    return isIosSafariUserAgent(ua, maxTouchPoints) ? "ios-safari" : "ios-other-browser";
  }

  const isMacSafari =
    /Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua);
  return isMacSafari ? "macos-safari" : "desktop-manual";
}

export function getSuggestedInstallTab(
  ua: string,
  maxTouchPoints: number,
  env: InstallEnvironment,
): InstallPlatformTab {
  if (env === "ios-safari" || env === "ios-other-browser") return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1)) return "ios";
  return "desktop";
}

export function isBannerSnoozed(rawTimestamp: string | null, nowMs = Date.now()): boolean {
  if (!rawTimestamp) return false;
  const dismissedAt = Number(rawTimestamp);
  if (!Number.isFinite(dismissedAt) || dismissedAt <= 0) return false;
  return nowMs - dismissedAt < DISMISS_COOLDOWN_MS;
}

export function openInstallGuide(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_INSTALL_GUIDE_EVENT));
  }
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
    return (
      typeof localStorage !== "undefined" &&
      isBannerSnoozed(localStorage.getItem(DISMISS_STORAGE_KEY))
    );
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

  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const maxTouchPoints = typeof navigator !== "undefined" ? (navigator.maxTouchPoints ?? 0) : 0;

  const isIosInstallable =
    typeof navigator !== "undefined" &&
    !snapshot.isInstalled &&
    isIosSafariUserAgent(ua, maxTouchPoints);

  const installEnvironment = getInstallEnvironment(
    ua,
    maxTouchPoints,
    snapshot.canInstall,
    snapshot.isInstalled,
  );

  const suggestedTab = getSuggestedInstallTab(ua, maxTouchPoints, installEnvironment);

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
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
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
    installEnvironment,
    suggestedTab,
    promptInstall,
    dismissBanner,
  };
}

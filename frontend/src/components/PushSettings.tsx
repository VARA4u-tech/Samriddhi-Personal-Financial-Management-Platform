import { useEffect, useState } from "react";
import { Bell, BellRing, Copy, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { openInstallGuide, useOnlineStatus, usePwaInstall } from "@/hooks/usePwa";
import {
  canCopyTestToken,
  copyPushToken,
  disablePush,
  pushChanged,
  pushConfigured,
  pushDevice,
  PushError,
  registerPush,
} from "@/lib/push";

export function PushSettings({ uid }: { uid: string }) {
  const { isIosInstallable } = usePwaInstall();
  const online = useOnlineStatus();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState(() => pushDevice()?.uid === uid);
  const [permission, setPermission] = useState(() => window.Notification?.permission);

  useEffect(() => {
    function sync() {
      setEnabled(pushDevice()?.uid === uid);
      setPermission(window.Notification?.permission);
    }
    window.addEventListener(pushChanged, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(pushChanged, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, [uid]);

  function unavailable() {
    if (!pushConfigured) return "Firebase Messaging configuration is missing for this build.";
    if (import.meta.env.DEV)
      return "Use the production build preview or the deployed app to test push. The offline worker is disabled in development.";
    if (!window.isSecureContext) return "Open Samriddhi over HTTPS to enable notifications.";
    if (isIosInstallable)
      return "Add Samriddhi to your Home Screen and launch it there to enable notifications.";
    if (!permission || !("serviceWorker" in navigator) || !("PushManager" in window))
      return "Web push is unavailable in this browser.";
    if (permission === "denied")
      return "Notifications are blocked. Allow them in this site’s browser settings.";
    if (!online) return "Connect to the internet to register this device.";
    return "";
  }

  const reason = unavailable();

  async function handle(action: "enable" | "disable" | "copy") {
    setBusy(true);
    setError("");
    try {
      if (action === "disable") {
        await disablePush();
        toast.success("Notifications turned off for this browser.");
      } else if (action === "copy") {
        await copyPushToken(uid);
        toast.success("FCM test token copied. Keep it private.");
      } else {
        // Request immediately from the click, before loading the SDK or contacting Firebase.
        const decision = await Notification.requestPermission();
        setPermission(decision);
        if (decision !== "granted") {
          if (decision === "default")
            setError("Permission request dismissed. You can try again anytime.");
          return;
        }
        await registerPush(uid, true);
        if (pushDevice()?.uid === uid) toast.success("Notifications enabled for this browser.");
      }
    } catch (err) {
      setError(
        err instanceof PushError
          ? err.message
          : action === "disable"
            ? "Couldn’t finish removing the device. Check your connection and browser permissions."
            : action === "copy"
              ? "Couldn’t copy the test token. Check clipboard permissions."
              : "Couldn’t register for push. Check the Firebase Cloud Messaging settings and retry.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="push-heading"
      className="rounded-3xl border border-foreground/10 bg-card p-6 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-flux-orange/10 text-flux-orange">
          {enabled ? <BellRing size={20} /> : <Bell size={20} />}
        </span>
        <h2 id="push-heading" className="font-display text-xl font-semibold">
          Push notifications
        </h2>
      </div>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Receive updates even when Samriddhi is closed. Firebase stores a device token for this
        account. Financial records stay here. Budget, recurring and savings alerts hide names and
        amounts. Announcements may appear in full on your lock screen.
      </p>
      {reason && (
        <p role="status" className="mt-3 text-sm text-flux-orange">
          {reason}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {isIosInstallable && !enabled ? (
          <button
            onClick={openInstallGuide}
            className="rounded-xl bg-flux-orange px-5 py-3 text-sm font-semibold text-black"
          >
            Open install guide
          </button>
        ) : (
          <button
            type="button"
            disabled={busy || (!enabled && !!reason)}
            onClick={() => void handle(enabled ? "disable" : "enable")}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-flux-orange px-5 py-3 text-sm font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
          >
            {busy && <LoaderCircle className="size-4 animate-spin" />}
            {enabled ? "Turn off notifications" : "Enable notifications"}
          </button>
        )}
        {enabled && !reason && canCopyTestToken() && (
          <button
            type="button"
            onClick={() => void handle("copy")}
            disabled={busy}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-foreground/15 px-4 py-3 text-sm hover:border-flux-orange"
          >
            <Copy size={15} />
            Copy test token
          </button>
        )}
      </div>
    </section>
  );
}

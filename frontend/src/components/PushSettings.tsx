import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Bell, BellRing, Copy, LoaderCircle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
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

const reminderDelay = 7 * 24 * 60 * 60 * 1000;

function invitationKey(uid: string | undefined) {
  return "samriddhi:push-invite:" + (uid ? "user:" + uid : "guest");
}

function invitationDue(uid: string | undefined) {
  try {
    const value = localStorage.getItem(invitationKey(uid));
    return value === null || (value !== "done" && Number(value) <= Date.now());
  } catch {
    // Don't repeatedly prompt if this browser can't remember a choice.
    return false;
  }
}

function rememberInvitation(uid: string | undefined, choice: "later" | "done") {
  try {
    const value = choice === "later" ? String(Date.now() + reminderDelay) : "done";
    localStorage.setItem(invitationKey(uid), value);
  } catch {
    // The dashboard and notification controls still work without this preference.
  }
}

function usePushControls(uid: string | undefined) {
  const { isIosInstallable } = usePwaInstall();
  const online = useOnlineStatus();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState(() => !!uid && pushDevice()?.uid === uid);
  const [permission, setPermission] = useState(() => window.Notification?.permission);

  useEffect(() => {
    function sync() {
      setEnabled(!!uid && pushDevice()?.uid === uid);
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
    if (!uid || busy) return;
    setBusy(true);
    setError("");
    try {
      if (action === "disable") {
        rememberInvitation(uid, "done");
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
        if (pushDevice()?.uid === uid) {
          rememberInvitation(uid, "done");
          toast.success("Notifications enabled for this browser.");
        }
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

  return { enabled, busy, reason, error, isIosInstallable, handle };
}

export function PushSettings({ uid }: { uid: string }) {
  const { enabled, busy, reason, error, isIosInstallable, handle } = usePushControls(uid);
  const showTokenDetails = canCopyTestToken();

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
        Receive updates even when Samriddhi is closed.{" "}
        {showTokenDetails && "Firebase stores a device token for this account. "}
        Financial records stay here. Budget, recurring and savings alerts hide names and amounts.
        Announcements may appear in full on your lock screen.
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
        {enabled && !reason && showTokenDetails && (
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

export function PushAnnouncement() {
  const { user } = useAuth();
  const uid = user?.uid;
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { enabled, busy, reason, error, handle } = usePushControls(uid);
  const [due, setDue] = useState(() => invitationDue(uid));

  useEffect(() => {
    function syncInvitation() {
      setDue(invitationDue(uid));
    }
    syncInvitation();
    window.addEventListener("storage", syncInvitation);
    window.addEventListener("focus", syncInvitation);
    return () => {
      window.removeEventListener("storage", syncInvitation);
      window.removeEventListener("focus", syncInvitation);
    };
  }, [uid]);

  if (enabled || reason || !due) return null;

  function remindLater() {
    rememberInvitation(uid, "later");
    setDue(false);
  }

  function continueSetup() {
    if (user) {
      void handle("enable");
    } else {
      remindLater();
      navigate("/onboarding");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && remindLater()}>
      <DialogContent className="max-w-md gap-5 rounded-3xl border-white/10 bg-[#141312] p-6 text-center text-white shadow-2xl sm:rounded-3xl sm:p-8 motion-reduce:animate-none">
        <div
          aria-hidden="true"
          className="relative mx-auto grid size-24 place-items-center rounded-full border border-flux-orange/15 bg-flux-orange/5"
        >
          <div className="grid size-[4.5rem] place-items-center rounded-full bg-gradient-to-br from-amber-300 to-flux-orange text-black shadow-[0_0_46px_rgba(255,123,0,0.2)]">
            <motion.span
              className="origin-top"
              animate={reducedMotion ? false : { rotate: [0, -16, 12, -8, 4, 0] }}
              transition={{ delay: 0.25, duration: 0.7, ease: "easeInOut" }}
            >
              <BellRing size={32} />
            </motion.span>
          </div>
          <span className="absolute right-2 top-2 size-3 rounded-full bg-flux-pink ring-4 ring-[#141312]" />
        </div>
        <div className="space-y-2">
          <DialogTitle className="font-display text-2xl font-bold tracking-tight">
            Get Samriddhi updates
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-white/75">
            {user
              ? "Get reminders and news about new features on this device, even when Samriddhi is closed."
              : "Sign in for reminders and feature news. You can choose whether to copy your guest records after signing in."}
          </DialogDescription>
        </div>
        <p className="flex items-start gap-3 rounded-2xl bg-white/5 p-4 text-left text-sm leading-relaxed text-white/80">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-400" />
          Financial alerts hide names and amounts. You can turn notifications off in Profile
          Settings.
        </p>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <div className="grid gap-1">
          <button
            type="button"
            disabled={busy}
            onClick={continueSetup}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-flux-orange px-4 text-sm font-semibold text-black transition-colors hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
          >
            {busy && (
              <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
            )}
            {user ? "Enable notifications" : "Sign in to enable notifications"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={remindLater}
            className="min-h-11 rounded-xl text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            {user ? "Maybe later" : "Continue as guest"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

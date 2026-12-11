import { useEffect, useRef } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { toast } from "sonner";
import { useOnlineStatus } from "@/hooks/usePwa";

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

export function PwaManager() {
  const isOnline = useOnlineStatus();
  const wasOfflineRef = useRef(!isOnline);
  const intervalRef = useRef<number | null>(null);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
      intervalRef.current = window.setInterval(() => {
        if (navigator.onLine) {
          void registration.update();
        }
      }, UPDATE_CHECK_INTERVAL_MS);
    },
  });

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!offlineReady) return;
    toast.success("Ready for offline use", {
      id: "pwa-offline-ready",
      description: "Samriddhi is cached on your device and works without internet.",
    });
    setOfflineReady(false);
  }, [offlineReady, setOfflineReady]);

  useEffect(() => {
    if (!needRefresh) return;
    toast("Update available", {
      id: "pwa-update",
      description: "Reload to switch to the latest version of Samriddhi.",
      duration: Infinity,
      action: {
        label: "Reload",
        onClick: () => {
          void updateServiceWorker(true);
        },
      },
      cancel: {
        label: "Later",
        onClick: () => setNeedRefresh(false),
      },
    });
  }, [needRefresh, setNeedRefresh, updateServiceWorker]);

  useEffect(() => {
    if (!isOnline && !wasOfflineRef.current) {
      wasOfflineRef.current = true;
      toast("Offline mode", {
        id: "pwa-network",
        description: "Your entries continue saving locally on this device.",
      });
    } else if (isOnline && wasOfflineRef.current) {
      wasOfflineRef.current = false;
      toast.success("Back online", {
        id: "pwa-network",
      });
    }
  }, [isOnline]);

  return null;
}

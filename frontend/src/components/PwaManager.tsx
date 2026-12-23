import { useEffect, useRef, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { toast } from "sonner";
import { OPEN_INSTALL_GUIDE_EVENT, useOnlineStatus } from "@/hooks/usePwa";
import { InstallGuideDialog } from "@/components/InstallGuideDialog";
import { useAuth } from "@/hooks/useAuth";
import { reconcilePush } from "@/lib/push";

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

export function PwaManager() {
  const isOnline = useOnlineStatus();
  const { user } = useAuth();

  useEffect(() => {
    reconcilePush(user?.uid);
  }, [user?.uid, isOnline]);
  const wasOfflineRef = useRef(!isOnline);
  const intervalRef = useRef<number | null>(null);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);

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
    const handleOpenInstallGuide = () => setInstallGuideOpen(true);
    const handleAppInstalled = () => {
      setInstallGuideOpen(false);
      toast.success("Samriddhi installed!", {
        id: "pwa-installed",
        description: "Launch anytime from your home screen or desktop apps menu.",
      });
    };

    window.addEventListener(OPEN_INSTALL_GUIDE_EVENT, handleOpenInstallGuide);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener(OPEN_INSTALL_GUIDE_EVENT, handleOpenInstallGuide);
      window.removeEventListener("appinstalled", handleAppInstalled);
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

  return <InstallGuideDialog open={installGuideOpen} onOpenChange={setInstallGuideOpen} />;
}

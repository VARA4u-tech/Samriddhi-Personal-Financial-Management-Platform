import React, { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Monitor,
  MonitorDown,
  MoreVertical,
  PlusSquare,
  Share,
  ShieldCheck,
  Smartphone,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePwaInstall, type InstallPlatformTab } from "@/hooks/usePwa";

interface InstallGuideDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface GuideStep {
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const PLATFORM_TABS: readonly {
  id: InstallPlatformTab;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { id: "android", label: "Android", icon: Smartphone },
  { id: "ios", label: "iPhone & iPad", icon: Compass },
  { id: "desktop", label: "Desktop", icon: Monitor },
];

const PLATFORM_STEPS: Record<InstallPlatformTab, readonly GuideStep[]> = {
  android: [
    {
      title: "Open browser menu (⋮)",
      description: "In Chrome or Edge on Android, tap the three-dot menu in the top-right corner.",
      icon: MoreVertical,
    },
    {
      title: 'Tap "Install app" or "Add to Home screen"',
      description:
        "If a browser install banner appears at the bottom, you can tap Install directly.",
      icon: Download,
    },
    {
      title: "Confirm Install",
      description:
        "Samriddhi is added to your app drawer and home screen and opens without browser bars.",
      icon: CheckCircle2,
    },
  ],
  ios: [
    {
      title: "Open Samriddhi in Safari",
      description:
        "On iPhone and iPad, Apple only allows installing web apps from Safari (not Chrome or Firefox).",
      icon: Compass,
    },
    {
      title: "Tap the Share button",
      description: "Tap the Share icon in Safari's bottom or top toolbar.",
      icon: Share,
    },
    {
      title: 'Choose "Add to Home Screen"',
      description: 'Scroll down in the share sheet, tap "Add to Home Screen", then tap Add.',
      icon: PlusSquare,
    },
  ],
  desktop: [
    {
      title: "Chrome / Edge: Click the Install icon",
      description:
        'Look for the Install icon on the right side of the address bar, or open ⋮ Menu → "Cast, save, and share" → "Install Samriddhi".',
      icon: MonitorDown,
    },
    {
      title: 'Mac Safari: Click "File → Add to Dock"',
      description:
        "In Safari on macOS Sonoma or newer, open File in the menu bar and choose Add to Dock.",
      icon: PlusSquare,
    },
    {
      title: "Launch from Desktop / Dock",
      description:
        "Samriddhi opens in its own standalone window and continues working offline anytime.",
      icon: CheckCircle2,
    },
  ],
};

export function InstallGuideDialog({ open, onOpenChange }: InstallGuideDialogProps) {
  const isMobile = useIsMobile();
  const prefersReducedMotion = useReducedMotion();
  const tabLayoutId = useId();
  const { canInstall, isInstalled, installEnvironment, suggestedTab, promptInstall } =
    usePwaInstall();

  const [activeTab, setActiveTab] = useState<InstallPlatformTab>(suggestedTab);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab(suggestedTab);
      setCopiedLink(false);
    }
  }, [open, suggestedTab]);

  const handleNativeInstall = async () => {
    const outcome = await promptInstall();
    if (outcome === "accepted") {
      onOpenChange(false);
    } else if (outcome === "unavailable") {
      toast("Use your browser menu to install", {
        description: "Follow the steps below for your device.",
      });
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      toast.success("App link copied!", {
        description: "Open Safari and paste the link to install Samriddhi.",
      });
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error("Could not copy link automatically.");
    }
  };

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, bounce: 0.2, duration: 0.35 };

  const steps = PLATFORM_STEPS[activeTab];

  const bodyContent = (
    <div className="space-y-4">
      {/* Benefit pills */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Zap, label: "Instant Launch", color: "text-flux-orange" },
          { icon: WifiOff, label: "Works Offline", color: "text-flux-lime" },
          { icon: ShieldCheck, label: "100% Local", color: "text-flux-green" },
        ].map(({ icon: Icon, label, color }) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-2 py-2.5 text-center"
          >
            <Icon size={15} className={color} />
            <span className="text-[11px] font-medium text-white/85 leading-tight">{label}</span>
          </div>
        ))}
      </div>

      {/* Contextual smart callout */}
      {isInstalled ? (
        <div className="flex items-center gap-3 rounded-2xl border border-flux-green/30 bg-flux-green/15 px-4 py-3 text-sm font-medium text-flux-green">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>Samriddhi is already installed and running in app mode.</span>
        </div>
      ) : canInstall ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-flux-orange/30 bg-flux-orange/10 p-4">
          <div>
            <p className="text-sm font-semibold text-white">1-Tap Install Ready</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Add Samriddhi directly to your device right now.
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? {} : { scale: 1.02 }}
            whileTap={prefersReducedMotion ? {} : { scale: 0.97 }}
            onClick={() => void handleNativeInstall()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-flux-orange px-4 py-2.5 text-sm font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors shrink-0 cursor-pointer"
          >
            <Download size={16} />
            Install Now
          </motion.button>
        </div>
      ) : installEnvironment === "ios-other-browser" ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-flux-orange/30 bg-flux-orange/10 p-4">
          <div>
            <p className="text-sm font-semibold text-white">Open in Safari to Install</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              iOS only supports installing apps from Safari. Copy the link and open it there.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-flux-orange px-3.5 py-2 text-xs font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors shrink-0 cursor-pointer"
          >
            {copiedLink ? <Check size={14} /> : <Copy size={14} />}
            {copiedLink ? "Copied" : "Copy Link"}
          </button>
        </div>
      ) : null}

      {/* Platform Tabs */}
      <div>
        <div
          role="tablist"
          aria-label="Choose device platform"
          className="grid grid-cols-3 gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-1"
        >
          {PLATFORM_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <motion.button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={prefersReducedMotion ? {} : { scale: 0.97 }}
                onClick={() => setActiveTab(id)}
                className={`relative flex min-h-11 flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl px-1 sm:px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active ? "text-white" : "text-muted-foreground hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={tabLayoutId}
                    transition={springTransition}
                    className="absolute inset-0 rounded-xl bg-white/[0.1] border border-white/15 shadow-inner"
                  />
                )}
                <Icon size={14} className={`relative z-10 ${active ? "text-flux-orange" : ""}`} />
                <span className="relative z-10 truncate">{label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Platform Steps */}
        <AnimatePresence mode="wait">
          <motion.ol
            key={activeTab}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={springTransition}
            className="mt-3 space-y-2.5"
          >
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5"
                >
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-flux-orange/15 border border-flux-orange/30 text-xs font-bold text-flux-orange tabular-nums">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white flex items-center gap-1.5">
                      <Icon size={14} className="text-flux-orange shrink-0" />
                      <span>{step.title}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </motion.ol>
        </AnimatePresence>
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        {activeTab === "ios" && installEnvironment !== "ios-safari" ? (
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-flux-orange hover:underline cursor-pointer"
          >
            {copiedLink ? <Check size={13} /> : <Copy size={13} />}
            {copiedLink ? "Link copied" : "Copy URL for Safari"}
          </button>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            {activeTab === suggestedTab
              ? "Detected for this device"
              : "Switch tabs for other devices"}
          </span>
        )}
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.12] transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="rounded-t-[1.75rem] border-white/10 bg-[#111111] text-white z-[120]">
          <div className="overflow-y-auto px-5 pb-6 pt-1 scrollbar-hide">
            <DrawerHeader className="px-0 pt-2 pb-4 text-left flex flex-row items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Samriddhi"
                  className="size-10 rounded-xl border border-white/10 bg-[#141210] p-1 shrink-0"
                />
                <div>
                  <DrawerTitle className="font-display text-lg font-semibold text-white">
                    Install Samriddhi
                  </DrawerTitle>
                  <DrawerDescription className="text-xs text-muted-foreground mt-0.5">
                    Use Samriddhi like a fast, offline native app.
                  </DrawerDescription>
                </div>
              </div>
              <DrawerClose asChild>
                <button
                  type="button"
                  aria-label="Close install guide"
                  className="size-11 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-muted-foreground hover:text-white transition-colors shrink-0"
                >
                  <X size={15} />
                </button>
              </DrawerClose>
            </DrawerHeader>
            {bodyContent}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl border border-white/10 bg-[#111111]/95 p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl z-[120]">
        <DialogHeader className="text-left pb-2">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Samriddhi"
              className="size-11 rounded-xl border border-white/10 bg-[#141210] p-1 shrink-0"
            />
            <div>
              <DialogTitle className="font-display text-xl font-semibold text-white">
                Install Samriddhi App
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Fast home-screen launch and full offline support — zero tracking.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        {bodyContent}
      </DialogContent>
    </Dialog>
  );
}

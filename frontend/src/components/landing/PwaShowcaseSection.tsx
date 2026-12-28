import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import {
  AnimatedCompassIcon,
  AnimatedDownloadIcon,
  AnimatedMonitorIcon,
  AnimatedShieldCheckIcon,
  AnimatedSmartphoneIcon,
  AnimatedWifiOffIcon,
  AnimatedZapIcon,
} from "@/components/icons/AnimatedIcons";
import { openInstallGuide, usePwaInstall } from "@/hooks/usePwa";

const TARGET_PLATFORMS = [
  {
    name: "Android",
    browser: "Chrome · Edge · Brave",
    tip: "1-tap install prompt or ⋮ Menu → Install app",
    icon: AnimatedSmartphoneIcon,
    accent: "text-flux-green bg-flux-green/15 border-flux-green/30",
  },
  {
    name: "iPhone & iPad",
    browser: "Safari",
    tip: "Tap Share → Add to Home Screen",
    icon: AnimatedCompassIcon,
    accent: "text-flux-orange bg-flux-orange/15 border-flux-orange/30",
  },
  {
    name: "Desktop & Mac",
    browser: "Chrome · Edge · Mac Safari",
    tip: "Address-bar Install icon or File → Add to Dock",
    icon: AnimatedMonitorIcon,
    accent: "text-flux-violet bg-flux-violet/15 border-flux-violet/30",
  },
] as const;

export function PwaShowcaseSection({ compact }: { compact: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const handlePrimaryInstall = async () => {
    if (canInstall) {
      const outcome = await promptInstall();
      if (outcome === "unavailable") {
        openInstallGuide();
      }
    } else {
      openInstallGuide();
    }
  };

  const installAction = isInstalled ? (
    <span className="inline-flex items-center gap-2 rounded-full border border-flux-green/30 bg-flux-green/15 px-5 py-3 text-sm font-semibold text-flux-green">
      <CheckCircle2 size={17} /> Installed on This Device
    </span>
  ) : (
    <button
      type="button"
      onClick={() => void handlePrimaryInstall()}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-flux-orange px-6 py-3 text-sm font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 active:scale-[0.98] transition-transform cursor-pointer"
    >
      <AnimatedDownloadIcon size={16} />
      {canInstall ? "Install App Now" : "How to Install"}
    </button>
  );

  if (compact) {
    return (
      <section id="install-app" className="mx-auto max-w-xl px-5 py-7" data-reveal>
        <div className="rounded-[1.75rem] border border-flux-green/25 bg-gradient-to-br from-flux-green/15 to-card p-5">
          <h2 className="font-display text-2xl font-medium leading-tight tracking-tight">
            Samriddhi <span className="text-flux-green">offline</span>
          </h2>
          <p className="mt-3 mb-5 text-sm leading-relaxed text-muted-foreground">
            {isInstalled
              ? "Open Samriddhi from your home screen to record expenses offline."
              : "Add Samriddhi to your home screen and record expenses even without a connection."}
          </p>
          {installAction}
        </div>
      </section>
    );
  }

  return (
    <section id="install-app" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[2rem] border border-foreground/15 bg-card/90 p-4 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.4)]"
      >
        {/* Ambient glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-flux-orange/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-flux-green/10 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-flux-green/30 bg-flux-green/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-flux-green">
              <AnimatedWifiOffIcon size={13} />
              Installable PWA · Works Offline
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-medium leading-[1.02] tracking-tight text-foreground">
              Take Samriddhi <span className="text-flux-orange">offline</span> everywhere.
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-xl">
              Install Samriddhi straight from your browser — no app store needed. Once cached, your
              entire financial workspace launches in a clean standalone window and saves entries
              even without internet.
            </p>

            {/* Quick capability pills */}
            <div className="flex flex-wrap gap-2">
              {[
                { icon: AnimatedZapIcon, label: "Instant Launch" },
                { icon: AnimatedWifiOffIcon, label: "Offline Ready" },
                { icon: AnimatedShieldCheckIcon, label: "Home-Screen Shortcuts" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-background/70 px-3 py-1.5 text-xs font-medium text-foreground/85"
                >
                  <Icon size={13} className="text-flux-orange" />
                  {label}
                </span>
              ))}
            </div>

            {/* CTAs */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              {installAction}
              {canInstall && !isInstalled && (
                <button
                  type="button"
                  onClick={openInstallGuide}
                  className="group inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-background/70 px-5 py-3 text-sm font-medium text-foreground hover:border-flux-orange/50 transition-colors cursor-pointer"
                >
                  Open Install Guide
                  <ArrowUpRight className="size-4 text-flux-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Platform Cards + App Identity Card */}
          <div className="lg:col-span-6 space-y-3">
            {/* App identity header strip */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-foreground/10 bg-background/80 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/pwa-192x192.png"
                  alt="Samriddhi App Icon"
                  className="size-11 rounded-xl border border-foreground/15 bg-[#141210] p-1 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-foreground truncate">
                    Samriddhi
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Standalone App · Shortcuts: Add, Overview, Budgets
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-flux-orange/30 bg-flux-orange/15 px-2.5 py-1 text-[11px] font-semibold text-flux-orange shrink-0">
                PWA
              </span>
            </div>

            {TARGET_PLATFORMS.map((platform) => {
              const Icon = platform.icon;
              return (
                <button
                  key={platform.name}
                  type="button"
                  onClick={openInstallGuide}
                  className="w-full text-left group flex items-center justify-between gap-4 rounded-2xl border border-foreground/10 bg-background/60 p-4 hover:border-foreground/25 hover:bg-background/90 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`size-10 rounded-xl border flex items-center justify-center shrink-0 ${platform.accent}`}
                    >
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm sm:text-base font-semibold text-foreground">
                          {platform.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          ({platform.browser})
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{platform.tip}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-flux-orange group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

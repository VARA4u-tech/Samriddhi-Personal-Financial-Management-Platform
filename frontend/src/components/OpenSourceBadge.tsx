import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, GitFork, ShieldCheck, Star, X } from "lucide-react";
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

export const SAMRIDDHI_GITHUB_URL =
  "https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform";

/** Crisp inline GitHub Octocat mark without relying on deprecated brand icons. */
export function GitHubMark({ className = "size-4" }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** Compact non-intrusive badge pill for footer, navigation drawer, or modal headers. */
export function GitHubStarPill({ className = "" }: { className?: string | undefined }) {
  return (
    <a
      href={SAMRIDDHI_GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star Samriddhi on GitHub"
      className={`group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-foreground/15 bg-background/70 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-flux-orange/50 hover:text-flux-orange ${className}`}
    >
      <GitHubMark className="size-3.5 shrink-0" />
      <span>Star on GitHub</span>
      <Star className="size-3.5 shrink-0 text-flux-orange transition-transform group-hover:scale-110" />
    </a>
  );
}

function OpenSourceActions({ compact = false }: { compact?: boolean | undefined }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex flex-wrap gap-3">
      <motion.a
        href={SAMRIDDHI_GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={prefersReducedMotion ? {} : { scale: 1.02 }}
        whileTap={prefersReducedMotion ? {} : { scale: 0.98 }}
        className={`rounded-2xl bg-foreground text-background font-semibold inline-flex items-center gap-2 transition-opacity hover:opacity-90 ${
          compact ? "py-2.5 px-4 text-xs sm:text-sm" : "py-3.5 px-5 text-sm"
        }`}
      >
        <Star className="size-4 text-flux-orange" />
        Star on GitHub
      </motion.a>

      <motion.a
        href={`${SAMRIDDHI_GITHUB_URL}/fork`}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={prefersReducedMotion ? {} : { scale: 1.02 }}
        whileTap={prefersReducedMotion ? {} : { scale: 0.98 }}
        className={`rounded-2xl border border-foreground/15 bg-background/60 text-foreground font-semibold inline-flex items-center gap-2 transition-colors hover:border-flux-orange/40 hover:bg-background ${
          compact ? "py-2.5 px-4 text-xs sm:text-sm" : "py-3.5 px-5 text-sm"
        }`}
      >
        <GitFork className="size-4 text-muted-foreground" />
        Fork Repo
      </motion.a>
    </div>
  );
}

/** Open-source support section placed cleanly inside Profile Settings. */
export function OpenSourceSupportCard() {
  return (
    <section
      aria-labelledby="open-source-heading"
      className="bg-card border border-foreground/10 rounded-3xl p-6 sm:p-8"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-flux-lime/30 bg-flux-lime/10 px-3 py-1 text-xs font-semibold text-flux-lime">
          <GitHubMark className="size-3.5" />
          Open Source
        </div>
        <a
          href={SAMRIDDHI_GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Samriddhi GitHub repository"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowUpRight className="size-4" />
        </a>
      </div>

      <h2 id="open-source-heading" className="text-2xl font-display font-semibold mb-2">
        Enjoying Samriddhi?
      </h2>
      <p className="text-muted-foreground mb-6 max-w-xl leading-relaxed">
        It&apos;s open source! Star or fork the repo on GitHub to support the project and help more
        people discover private, browser-first finance tracking.
      </p>

      <OpenSourceActions />
    </section>
  );
}

/** Adaptive About & Open Source dialog/drawer launched from profile menus without cluttering headers. */
export function AboutOpenSourceDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();

  const content = (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-flux-lime/30 bg-flux-lime/10 px-2.5 py-1 text-[11px] font-semibold text-flux-lime">
            <GitHubMark className="size-3.5" />
            Open Source · GPL-3.0
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-flux-green" />
            100% Local Data
          </span>
        </div>
        <p className="text-sm text-white/90 font-medium">
          Enjoying the app? It&apos;s open source!
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Star or fork the repository on GitHub to support Samriddhi, follow updates, or inspect how
          your personal financial records stay strictly in your browser.
        </p>
      </div>

      <OpenSourceActions compact />
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="rounded-t-[1.75rem] border-white/10 bg-[#111111] text-white max-h-[85dvh] z-[120]">
          <div className="overflow-y-auto px-5 pb-6 pt-1 scrollbar-hide">
            <DrawerHeader className="px-0 pt-2 pb-4 text-left flex flex-row items-start justify-between gap-4">
              <div>
                <DrawerTitle className="font-display text-lg font-semibold text-white">
                  About Samriddhi
                </DrawerTitle>
                <DrawerDescription className="text-xs text-muted-foreground mt-1">
                  Privacy-first, open-source personal finance manager.
                </DrawerDescription>
              </div>
              <DrawerClose asChild>
                <button
                  type="button"
                  aria-label="Close about drawer"
                  className="size-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-muted-foreground hover:text-white transition-colors shrink-0"
                >
                  <X size={15} />
                </button>
              </DrawerClose>
            </DrawerHeader>
            {content}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl border border-white/10 bg-[#111111]/95 p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl z-[120]">
        <DialogHeader className="text-left pb-1">
          <DialogTitle className="font-display text-xl font-semibold text-white">
            About Samriddhi
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Privacy-first, open-source personal finance manager.
          </DialogDescription>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}

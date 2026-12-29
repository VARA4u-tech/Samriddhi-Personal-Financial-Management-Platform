import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  X,
  ChevronRight,
  MoreHorizontal,
  Plus,
  MessageSquarePlus,
  Download,
  WifiOff,
} from "lucide-react";
import {
  AnimatedBudgetsIcon,
  AnimatedCategoriesIcon,
  AnimatedDashboardIcon,
  AnimatedDownloadIcon,
  AnimatedFeedbackIcon,
  AnimatedGoalsIcon,
  AnimatedRecurringIcon,
  AnimatedReportsIcon,
  AnimatedSearchIcon,
  AnimatedTransactionsIcon,
  type AnimatedIconComponent,
} from "@/components/icons/AnimatedIcons";
import { IconMotion } from "@/components/icons/iconMotion";
import { useProfile } from "@/hooks/useFinanceData";
import { useMedia } from "@/hooks/useMedia";
import { openInstallGuide, useOnlineStatus, usePwaInstall } from "@/hooks/usePwa";
import { OPEN_FEEDBACK_EVENT } from "@/lib/feedback";
import { FeedbackDialog } from "./FeedbackDialog";
import { AboutOpenSourceDialog, GitHubMark } from "./OpenSourceBadge";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationBell } from "./NotificationBell";
import { OnboardingTour } from "./OnboardingTour";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems: readonly {
  to: string;
  icon: AnimatedIconComponent;
  label: string;
  title?: string;
}[] = [
  { to: "/dashboard", icon: AnimatedDashboardIcon, label: "Dashboard", title: "Overview" },
  { to: "/dashboard/transactions", icon: AnimatedTransactionsIcon, label: "Transactions" },
  { to: "/dashboard/budgets", icon: AnimatedBudgetsIcon, label: "Budgets" },
  { to: "/dashboard/categories", icon: AnimatedCategoriesIcon, label: "Categories" },
  {
    to: "/dashboard/recurring",
    icon: AnimatedRecurringIcon,
    label: "Recurring",
    title: "Recurring Expenses",
  },
  { to: "/dashboard/savings", icon: AnimatedGoalsIcon, label: "Savings Goals" },
  { to: "/dashboard/reports", icon: AnimatedReportsIcon, label: "Reports" },
];

const bottomNavLabels = ["Transactions", "Budgets", "Dashboard", "Reports"];
const bottomNavItems = bottomNavLabels.map((label) => navItems.find((n) => n.label === label)!);

type Menu = "desktop-profile" | "profile" | "more" | "notifications";

export default function AppLayout() {
  const lightMotion = useMedia(
    "(max-width: 63.999rem) and (pointer: coarse), (prefers-reduced-motion: reduce)",
  );
  return (
    <IconMotion.Provider value={!lightMotion}>
      <DashboardShell fullMotion={!lightMotion} />
    </IconMotion.Provider>
  );
}

function DashboardShell({ fullMotion }: { fullMotion: boolean }) {
  const { pathname } = useLocation();
  const currentPath = pathname.toLowerCase().replace(/\/+$/, "");
  const navigate = useNavigate();
  const profile = useProfile();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isOnline = useOnlineStatus();
  const {
    canInstall,
    isInstalled,
    isIosInstallable,
    bannerDismissed,
    promptInstall,
    dismissBanner,
  } = usePwaInstall();
  const [searchOpen, setSearchOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [menu, setMenu] = useState<Menu | null>(null);

  function menuProps(name: Menu) {
    return {
      open: menu === name,
      onOpenChange: (open: boolean) =>
        setMenu((current) => (open ? name : current === name ? null : current)),
    };
  }

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setMenu(null);
    setSearchOpen(false);
    setFeedbackOpen(false);
    setAboutOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOpenFeedback = () => setFeedbackOpen(true);
    window.addEventListener(OPEN_FEEDBACK_EVENT, handleOpenFeedback);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, handleOpenFeedback);
  }, []);

  const displayName = profile.display_name || "User";
  const handleInstallClick = async () => {
    if (canInstall) {
      const outcome = await promptInstall();
      if (outcome === "unavailable") openInstallGuide();
    } else {
      openInstallGuide();
    }
  };
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const currentItem = navItems.find((item) => item.to === currentPath);
  const pageTitle =
    currentPath === "/dashboard/profile"
      ? "Profile Settings"
      : (currentItem?.title ?? currentItem?.label ?? "Dashboard");

  return (
    <div
      data-motion={fullMotion ? "full" : "light"}
      className="workspace-shell bg-background text-foreground flex overflow-hidden relative selection:bg-flux-orange/30"
    >
      <GlobalSearch open={searchOpen} setOpen={setSearchOpen} />
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      <AboutOpenSourceDialog open={aboutOpen} onOpenChange={setAboutOpen} />
      <OnboardingTour />
      {/* Ambient background glow & grid */}
      <div className="workspace-backdrop absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-foreground) 1px,transparent 1px),linear-gradient(90deg,var(--color-foreground) 1px,transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {fullMotion && (
          <>
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-flux-orange/10 blur-[150px] pointer-events-none mix-blend-screen" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-flux-violet/10 blur-[150px] pointer-events-none mix-blend-screen" />
          </>
        )}
      </div>

      {/* Desktop segmented sidebar */}
      <aside className="hidden lg:flex w-[320px] shrink-0 flex-col overflow-y-auto p-6">
        <div className="relative min-h-full flex flex-col lg:gap-4 z-10">
          <div className="shrink-0 px-5 py-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="relative size-12 flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="Samriddhi" className="w-full h-full object-contain" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-foreground">
                Samriddhi
              </span>
            </Link>
          </div>

          <nav
            aria-label="Main navigation"
            className="min-h-32 flex-1 space-y-1 overflow-y-auto rounded-2xl border border-border bg-card p-3"
          >
            {navItems.map(({ to, icon: Icon, label }) => {
              const active = currentPath === to;
              // Extract the base path name for the tour ID (e.g., /dashboard/transactions -> transactions, /dashboard -> dashboard)
              const tourId = to === "/dashboard" ? "tour-dashboard" : `tour-${to.split("/").pop()}`;
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  data-tour={tourId}
                  className={`group flex items-center gap-3.5 px-4 py-3.5 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-flux-orange relative ${
                    active
                      ? "bg-flux-orange/10 text-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.div
                      {...(fullMotion && { layoutId: "sidebar-active-indicator" })}
                      className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-full bg-flux-orange"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <Icon
                    size={18}
                    className={`relative z-10 flex-shrink-0 transition-colors duration-300 ${active ? "text-flux-orange" : "group-hover:text-white/70"}`}
                  />
                  <span className="relative z-10 font-medium text-[15px]">{label}</span>
                  {active && (
                    <ChevronRight size={14} className="relative z-10 ml-auto text-flux-orange" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Install App Card (Desktop Sidebar) */}
          {!isInstalled && !bannerDismissed && (
            <div className="hidden lg:block shrink-0 rounded-2xl border border-flux-orange/25 bg-flux-orange/[0.08] p-3.5 relative">
              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Snooze install prompt for 7 days"
                className="absolute top-0 right-0 size-11 rounded-full flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={13} />
              </button>
              <p className="text-xs font-semibold text-white pr-6">Install Samriddhi App</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                {canInstall
                  ? "Launch from your dock and track finances offline."
                  : isIosInstallable
                    ? "Add to Home Screen in Safari for instant offline access."
                    : "Install for a fast standalone window and offline access."}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleInstallClick()}
                  className="flex-1 min-h-11 flex items-center justify-center gap-1.5 rounded-xl bg-flux-orange px-3 py-2 text-xs font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors cursor-pointer"
                >
                  <AnimatedDownloadIcon size={13} /> {canInstall ? "Install App" : "How to Install"}
                </button>
                {canInstall && (
                  <button
                    type="button"
                    onClick={openInstallGuide}
                    className="min-h-11 rounded-xl border border-white/15 bg-white/[0.04] px-2.5 py-2 text-[11px] font-medium text-white/80 hover:bg-white/[0.1] hover:text-white transition-colors cursor-pointer"
                  >
                    Guide
                  </button>
                )}
              </div>
            </div>
          )}

          {/* User Profile Island */}
          <div className="p-4 lg:p-0 mt-auto hidden lg:block shrink-0 relative">
            <DropdownMenu {...menuProps("desktop-profile")}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-tour="tour-profile"
                  className="group flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left hover:bg-secondary focus-visible:outline-2 focus-visible:outline-flux-orange"
                >
                  <span className="size-11 shrink-0 rounded-xl bg-gradient-to-tr from-flux-violet to-flux-pink flex items-center justify-center text-sm font-bold text-white shadow-inner relative z-10 overflow-hidden">
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt="Avatar"
                        className="w-full h-full object-cover bg-white"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="min-w-0 flex-1 relative z-10">
                    <span className="block text-sm font-semibold truncate group-hover:text-white text-white/90 transition-colors">
                      {displayName}
                    </span>
                    <span className="block text-xs text-muted-foreground truncate mt-0.5">
                      {profile.currency} · {profile.monthly_income.toLocaleString("en-IN")}/mo
                    </span>
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 bg-[#111] border-white/10 text-white rounded-xl"
              >
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem
                  onSelect={() => navigate("/dashboard/profile")}
                  className="cursor-pointer focus:bg-white/10 focus:text-white"
                >
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setFeedbackOpen(true)}
                  className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                >
                  <MessageSquarePlus size={15} /> Send Feedback
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setAboutOpen(true)}
                  className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                >
                  <GitHubMark className="size-3.5" /> About &amp; Open Source
                </DropdownMenuItem>
                {!isInstalled && (
                  <DropdownMenuItem
                    onClick={() => void handleInstallClick()}
                    className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                  >
                    <Download size={15} /> Install App
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden min-w-0 relative z-10">
        {/* Top header */}
        <header className="min-h-16 lg:min-h-20 shrink-0 flex items-center justify-between gap-1 px-2 py-2 sm:gap-2 sm:px-5 lg:px-8 z-10 relative">
          <div className="relative flex min-w-0 items-center gap-1 sm:gap-3">
            <Link to="/" className="lg:hidden flex size-11 shrink-0 items-center justify-center">
              <div className="relative size-10 flex items-center justify-center shrink-0">
                <img src="/logo.png" alt="Samriddhi" className="w-full h-full object-contain" />
              </div>
            </Link>
            <h1 className="font-display text-base leading-tight sm:text-xl lg:text-2xl font-bold tracking-tight text-foreground">
              {pageTitle}
            </h1>
            {!isOnline && (
              <span
                role="status"
                className="max-sm:absolute max-sm:bottom-0 max-sm:left-0 inline-flex items-center gap-1.5 rounded-full border border-flux-orange/30 bg-background p-1 sm:bg-flux-orange/15 sm:px-2.5 text-[11px] font-medium text-flux-orange shrink-0"
              >
                <WifiOff size={12} />
                <span className="sr-only sm:not-sr-only">Offline</span>
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2 xl:gap-5">
            {/* Command Search Mockup */}
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden min-h-11 sm:flex items-center gap-2 px-3 py-2 lg:px-4 lg:py-2.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-white/40 hover:bg-white/[0.08] hover:text-white transition-all group backdrop-blur-md"
            >
              <AnimatedSearchIcon
                size={16}
                className="group-hover:text-flux-orange transition-colors"
              />
              <span className="text-[13px] font-medium hidden sm:block">Search anything...</span>
              <div className="hidden xl:flex items-center gap-0.5 ml-6 text-[10px] font-bold text-white/30 bg-white/5 px-2 py-0.5 rounded-md shadow-inner border border-white/5">
                <span>⌘</span>
                <span>K</span>
              </div>
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search transactions"
              className="sm:hidden size-11 flex items-center justify-center rounded-full bg-white/[0.03] border border-white/[0.08] text-white/60 hover:text-white transition-colors backdrop-blur-md"
            >
              <AnimatedSearchIcon size={16} />
            </button>

            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              aria-label="Send feedback"
              className="hidden sm:flex size-11 md:w-auto md:px-3.5 items-center justify-center gap-2 rounded-full bg-white/[0.03] border border-white/[0.08] text-white/70 hover:bg-white/[0.08] hover:text-white transition-all backdrop-blur-md group cursor-pointer"
            >
              <AnimatedFeedbackIcon
                size={16}
                className="group-hover:text-flux-orange transition-colors"
              />
              <span className="hidden md:inline text-[13px] font-medium">Feedback</span>
            </button>

            <NotificationBell {...menuProps("notifications")} />

            {/* Mobile User Profile */}
            <div className="lg:hidden">
              <DropdownMenu {...menuProps("profile")}>
                <DropdownMenuTrigger asChild>
                  <button
                    data-tour="tour-profile"
                    aria-label="Open profile menu"
                    className="size-11 rounded-full bg-gradient-to-tr from-flux-violet to-flux-pink flex items-center justify-center text-xs font-bold text-white shadow-inner flex-shrink-0 outline-none overflow-hidden"
                  >
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt="Avatar"
                        className="w-full h-full object-cover bg-white"
                      />
                    ) : (
                      initials
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="workspace-popup w-56 bg-[#111] border-white/10 text-white rounded-xl mt-2 z-[100]"
                >
                  <DropdownMenuLabel>{displayName}</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem
                    onSelect={() => navigate("/dashboard/profile")}
                    className="cursor-pointer focus:bg-white/10 focus:text-white"
                  >
                    Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setFeedbackOpen(true)}
                    className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                  >
                    <MessageSquarePlus size={15} /> Send Feedback
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setAboutOpen(true)}
                    className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                  >
                    <GitHubMark className="size-3.5" /> About &amp; Open Source
                  </DropdownMenuItem>
                  {!isInstalled && (
                    <DropdownMenuItem
                      onClick={() => void handleInstallClick()}
                      className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                    >
                      <Download size={15} /> Install App
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Scrollable page content */}
        <div
          ref={scrollRef}
          className="workspace-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain scrollbar-hide relative"
        >
          {!isInstalled && !bannerDismissed && (
            <div className="lg:hidden px-2 sm:px-4 pt-1 pb-2">
              <div className="flex items-center justify-between gap-1 rounded-2xl border border-flux-orange/25 bg-[#181412]/95 px-2 sm:px-3.5 py-2 shadow-md">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="Samriddhi"
                    className="max-[360px]:hidden size-8 rounded-lg border border-white/10 bg-[#141210] p-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">Get Samriddhi App</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      Install for fast offline access
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleInstallClick()}
                    className="min-h-11 rounded-xl bg-flux-orange px-3 py-1.5 text-xs font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors cursor-pointer"
                  >
                    Install
                  </button>
                  <button
                    type="button"
                    onClick={dismissBanner}
                    aria-label="Snooze install banner for 7 days"
                    className="size-11 rounded-full flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="lg:pr-8">
            <Suspense
              fallback={
                <p role="status" className="p-5 text-sm text-muted-foreground">
                  Loading page…
                </p>
              }
            >
              <div key={pathname} className="workspace-page">
                <Outlet context={fullMotion} />
              </div>
            </Suspense>
          </div>

          {/* Floating Action Button (FAB) */}
          <motion.button
            onClick={() => navigate("/dashboard/transactions?add=1")}
            aria-label="Add transaction"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="workspace-add fixed z-40 flex size-14 items-center justify-center rounded-full bg-flux-orange text-black shadow-[0_4px_20px_rgba(255,123,0,0.4)] transition-shadow hover:shadow-[0_4px_30px_rgba(255,123,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Plus size={24} strokeWidth={2.5} />
          </motion.button>
        </div>
      </main>

      {/* Mobile Bottom Navbar (Floating Dock Style) Optimized for Performance */}
      <nav
        aria-label="Mobile navigation"
        className="workspace-dock fixed mx-auto md:max-w-[400px] z-40 overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#050505]/90 shadow-xl backdrop-blur-lg lg:hidden"
      >
        <div className="flex items-center justify-around px-1 py-1.5 relative">
          {bottomNavItems.map(({ to, icon: Icon, label }) => {
            const active = currentPath === to;
            const tourId = to === "/dashboard" ? "tour-dashboard" : `tour-${to.split("/").pop()}`;
            return (
              <Link
                key={to}
                to={to}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                data-tour={tourId}
                className="relative z-10 flex-1 min-w-0 flex flex-col items-center justify-center gap-1 h-14"
              >
                {active && (
                  <motion.div
                    {...(fullMotion && { layoutId: "bottom-nav-active-pill" })}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-10 bg-gradient-to-tr from-flux-orange via-flux-pink to-flux-violet rounded-xl shadow-md"
                    transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
                  />
                )}
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-10 flex flex-col items-center gap-1 w-full h-full justify-center"
                >
                  <Icon
                    size={22}
                    className={`transition-colors duration-300 ${
                      active ? "text-white" : "text-white/40 hover:text-white/80"
                    }`}
                  />
                  {!active && (
                    <span className="text-[9px] min-[375px]:text-[10px] font-medium tracking-tight text-white/70">
                      {label}
                    </span>
                  )}
                </motion.div>
              </Link>
            );
          })}

          {/* More Menu Trigger */}
          <DropdownMenu {...menuProps("more")}>
            <DropdownMenuTrigger asChild>
              <button
                data-tour="tour-savings"
                className="relative z-10 flex-1 min-w-0 flex flex-col items-center justify-center gap-1 h-14 text-white/70 hover:text-white/80 outline-none"
              >
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-10 flex flex-col items-center gap-1 w-full h-full justify-center"
                >
                  <MoreHorizontal size={22} strokeWidth={2} />
                  <span className="text-[9px] min-[375px]:text-[10px] font-medium tracking-tight">
                    More
                  </span>
                </motion.div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={15}
              className="workspace-popup w-56 bg-[#111] border-white/10 text-white rounded-xl mb-2 z-[100]"
            >
              <DropdownMenuLabel>More Options</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem
                onSelect={() => navigate("/dashboard/categories")}
                className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
              >
                <AnimatedCategoriesIcon size={16} /> Categories
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => navigate("/dashboard/recurring")}
                className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
              >
                <AnimatedRecurringIcon size={16} /> Recurring
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => navigate("/dashboard/savings")}
                className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
              >
                <AnimatedGoalsIcon size={16} /> Savings Goals
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem
                onSelect={() => navigate("/dashboard/profile")}
                className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
              >
                Profile Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setFeedbackOpen(true)}
                className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
              >
                <MessageSquarePlus size={16} /> Send Feedback
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setAboutOpen(true)}
                className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
              >
                <GitHubMark className="size-4" /> About &amp; Open Source
              </DropdownMenuItem>
              {!isInstalled && (
                <DropdownMenuItem
                  onClick={() => void handleInstallClick()}
                  className="cursor-pointer focus:bg-white/10 focus:text-white gap-2"
                >
                  <Download size={16} /> Install App
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </div>
  );
}

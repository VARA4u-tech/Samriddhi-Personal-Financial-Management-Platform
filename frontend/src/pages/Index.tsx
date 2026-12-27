import { motion, useInView, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { AnimatedArrowDownIcon, AnimatedDownloadIcon } from "@/components/icons/AnimatedIcons";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { AnimatedArrowDownIcon, AnimatedDownloadIcon } from "@/components/icons/AnimatedIcons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { WorkspacePreview } from "@/components/landing/WorkspacePreview";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { PlatformModules } from "@/components/landing/PlatformModules";
import { PwaShowcaseSection } from "@/components/landing/PwaShowcaseSection";
import { LandingFaqSection } from "@/components/landing/LandingFaqSection";
import { useProfile } from "@/hooks/useFinanceData";
import { openInstallGuide, usePwaInstall } from "@/hooks/usePwa";

import { MobileFeatures } from "@/components/landing/MobileFeatures";
import { useLandingEffects } from "@/components/landing/useLandingEffects";
import { IconMotion } from "@/components/icons/iconMotion";

const heroGrid =
  "mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 lg:gap-8 items-center";

function DesktopHero({ children }: { children: ReactNode }) {
  const { scrollY, scrollYProgress } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 80, damping: 22, mass: 0.4 });
  const heroY = useTransform(smoothY, [0, 900], [0, 170]);
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-flux-orange via-flux-pink to-flux-violet z-50 origin-left"
        style={{ scaleX: scrollYProgress }}
      />
      <motion.div style={{ y: heroY }} className={heroGrid}>
        {children}
      </motion.div>
    </>
  );
}

function StaticHero({ children }: { children: ReactNode }) {
  return <div className={heroGrid}>{children}</div>;
}

const capabilities = [
  {
    number: "01",
    title: "Budgets & Limits",
    description:
      "Set weekly, monthly, or yearly caps per category and monitor spend progress without linking banks.",
    to: "/dashboard/budgets",
  },
  {
    number: "02",
    title: "Recurring Bills",
    description:
      "Track daily, weekly, monthly, and yearly subscriptions with active/paused toggles and monthly totals.",
    to: "/dashboard/recurring",
  },
  {
    number: "03",
    title: "Reports & Analytics",
    description:
      "Explore 12-month cash flow charts, category breakdowns, savings rate trends, and top merchants.",
    to: "/dashboard/reports",
  },
  {
    number: "04",
    title: "Savings & Milestones",
    description:
      "Create personal savings targets with target dates, custom colors, and step-by-step contributions.",
    to: "/dashboard/savings",
  },
  {
    number: "05",
    title: "Search ⌘K & Categories",
    description:
      "Organize entries with custom icons and jump straight to any transaction or note via Command Search.",
    to: "/dashboard/categories",
  },
  {
    number: "06",
    title: "Local Vault, .xlsx & PWA",
    description:
      "Keep 100% of records in browser storage, export Excel backups anytime, and install offline as a PWA.",
    to: "/dashboard/profile",
  },
] as const;

export default function Index() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { compact, desktopMotion } = useLandingEffects(containerRef);
  const Hero = desktopMotion ? DesktopHero : StaticHero;
  const navigate = useNavigate();
  const profile = useProfile();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const getStartedLink = profile.is_onboarded ? "/dashboard" : "/onboarding";

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !desktopMotion) return;
    const tiltCards = Array.from(root.querySelectorAll<HTMLElement>("[data-tilt]"));
    const cleanups = tiltCards.map((card) => {
      const handlePointerMove = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
        const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -7;
        card.style.setProperty("--tilt-x", `${rotateX}deg`);
        card.style.setProperty("--tilt-y", `${rotateY}deg`);
      };
      const resetTilt = () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      };
      card.addEventListener("pointermove", handlePointerMove);
      card.addEventListener("pointerleave", resetTilt);
      return () => {
        card.removeEventListener("pointermove", handlePointerMove);
        card.removeEventListener("pointerleave", resetTilt);
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [desktopMotion]);

  return (
    <IconMotion.Provider value={desktopMotion}>
      <div
        ref={containerRef}
        className="landing-page page-height overflow-clip bg-background text-foreground"
        data-motion={desktopMotion ? "full" : "light"}
      >
        <Navigation />

        <main id="top">
          <section className="relative px-5 pb-5 pt-12 sm:px-8 md:pb-10 md:pt-32 lg:pt-16 overflow-hidden bg-background">
            <Hero>
              {/* Left side text content */}
              <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center">
                <p className="mb-5 md:mb-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-flux-orange">
                  <span className="size-1.5 rounded-full bg-flux-orange" />
                  Personal Finance Notes · Privacy First
                </p>

                <h1 className="max-w-4xl font-display text-[clamp(2.25rem,10vw,7rem)] lg:text-[clamp(4rem,7.6vw,7rem)] font-medium leading-[0.85] tracking-[-0.06em] text-balance">
                  <motion.span
                    initial={desktopMotion ? { opacity: 0, y: 40 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="block"
                  >
                    Organize
                  </motion.span>
                  <motion.span
                    initial={desktopMotion ? { opacity: 0, y: 40 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="block"
                  >
                    your <span className="text-flux-orange">finances</span>,
                  </motion.span>
                  <motion.span
                    initial={desktopMotion ? { opacity: 0, y: 40 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="block"
                  >
                    <em className="font-normal text-flux-pink">privately.</em>
                  </motion.span>
                </h1>

                <p className="mt-5 md:mt-8 max-w-xl text-base md:text-xl leading-relaxed text-muted-foreground">
                  {compact
                    ? "Track income, spending and savings in one place. Your records stay on this device."
                    : "A simple, privacy-focused tool for recording and organizing your personal financial information. No bank connections, just your manual notes stored locally in your browser."}
                </p>

                <div className="mt-6 md:mt-10 flex flex-wrap items-center gap-3 sm:gap-5">
                  <button
                    onClick={() => navigate(getStartedLink)}
                    className="group flex items-center justify-center gap-2 rounded-full bg-flux-orange px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    {profile.is_onboarded ? "Go to Dashboard" : "Get Started"}
                    <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </button>
                  {!compact && !isInstalled && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (canInstall) {
                          const outcome = await promptInstall();
                          if (outcome === "unavailable") openInstallGuide();
                        } else {
                          openInstallGuide();
                        }
                      }}
                      className="group flex items-center gap-2 rounded-full border border-foreground/20 bg-card/80 px-5 py-3 text-sm font-semibold text-foreground hover:border-flux-orange/60 hover:bg-card transition-colors cursor-pointer"
                    >
                      <AnimatedDownloadIcon size={16} className="text-flux-orange" />
                      Install App
                    </button>
                  )}
                  <a
                    href={compact ? "#preview" : "#features"}
                    className="group flex items-center min-h-11 gap-2 md:gap-3 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span className="grid size-10 place-items-center rounded-full border border-foreground/20 transition-colors group-hover:bg-foreground group-hover:text-background">
                      <AnimatedArrowDownIcon size={16} />
                    </span>
                    {compact ? "Preview" : "Explore features"}
                  </a>
                </div>
              </div>

              <HeroArtwork desktopMotion={desktopMotion} />
            </Hero>
          </section>

          {!compact && <DesktopIntro />}
          <WorkspacePreview
            compact={compact}
            onGetStarted={() => navigate(getStartedLink)}
            ctaLabel={
              profile.is_onboarded
                ? "Open Dashboard"
                : compact
                  ? "Get Started"
                  : "Try Live Workspace"
            }
          />

          {compact && <MobileFeatures />}
          <HowItWorksSection
            compact={compact}
            onGetStarted={() => navigate(getStartedLink)}
            ctaLabel={profile.is_onboarded ? "Open Dashboard" : "Start Step 01"}
          />

          {!compact && <DesktopFeatures />}
          <PwaShowcaseSection compact={compact} />

          <LandingFaqSection compact={compact} />

          <LandingFooter
            onboarded={profile.is_onboarded}
            compact={compact}
            onGetStarted={() => navigate(getStartedLink)}
          />
        </main>
      </div>
    </IconMotion.Provider>
  );
}

function HeroArtwork({ desktopMotion }: { desktopMotion: boolean }) {
  const artRef = useRef<HTMLDivElement>(null);
  const inView = useInView(artRef, { initial: true });
  const animateHero = desktopMotion && inView;
  return (
    <div
      ref={artRef}
      className="lg:col-span-6 xl:col-span-5 h-[clamp(13rem,55vw,17rem)] md:h-[500px] lg:h-[600px] relative"
    >
      <motion.div
        initial={desktopMotion ? { opacity: 0, scale: 0.95 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full flux-grid-bg relative overflow-hidden rounded-[2rem] border border-foreground/10"
      >
        {/* Large outlined circle */}
        <motion.div
          animate={!animateHero ? false : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -right-[20%] -top-[10%] size-[80%] rounded-full border-[clamp(20px,5vw,60px)] border-foreground/10"
        />

        {/* Pink filled circle */}
        <motion.div
          animate={!animateHero ? false : { y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] left-[15%] size-[25%] rounded-full bg-flux-pink"
        />

        {/* Orange pill */}
        <motion.div
          animate={!animateHero ? false : { x: [0, 20, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[25%] left-[20%] h-[15%] w-[40%] rounded-full bg-flux-orange"
        />

        {/* Lime square/rounded box */}
        <motion.div
          animate={!animateHero ? false : { y: [0, 15, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[10%] right-[15%] size-[30%] rounded-[1.5rem] bg-flux-lime"
        />

        {/* Violet thin outlined circle */}
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <motion.div
            initial={desktopMotion ? { scale: 0.8, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
            className="size-[60%] rounded-full border border-flux-violet/40 backdrop-blur-sm"
          />
        </div>

        {/* Floating "Card" overlay */}
        <motion.div
          data-tilt
          initial={desktopMotion ? { opacity: 0, y: 30 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flux-tilt absolute top-1/2 -translate-y-1/2 md:translate-y-0 md:top-[40%] left-1/2 md:left-[55%] -translate-x-1/2 w-[max(50%,15rem)] max-w-[90%] bg-background/80 backdrop-blur-md rounded-2xl border border-foreground/10 p-4 sm:p-5 shadow-2xl"
        >
          <div className="flex justify-between items-start gap-2 mb-4">
            <div className="space-y-0.5">
              <p className="font-display text-lg sm:text-xl font-semibold leading-tight tracking-tight">
                Samriddhi
              </p>
              <p className="text-xs font-normal italic text-foreground/75">
                Prosperity &amp; Abundance

        {/* Orange pill */}
        <motion.div
          animate={!animateHero ? false : { x: [0, 20, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[25%] left-[20%] h-[15%] w-[40%] rounded-full bg-flux-orange"
        />

        {/* Lime square/rounded box */}
        <motion.div
          animate={!animateHero ? false : { y: [0, 15, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[10%] right-[15%] size-[30%] rounded-[1.5rem] bg-flux-lime"
        />

        {/* Violet thin outlined circle */}
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <motion.div
            initial={desktopMotion ? { scale: 0.8, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
            className="size-[60%] rounded-full border border-flux-violet/40 backdrop-blur-sm"
          />
        </div>

        {/* Floating "Card" overlay */}
        <motion.div
          data-tilt
          initial={desktopMotion ? { opacity: 0, y: 30 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flux-tilt absolute top-1/2 -translate-y-1/2 md:translate-y-0 md:top-[40%] left-1/2 md:left-[55%] -translate-x-1/2 w-[max(50%,15rem)] max-w-[90%] bg-background/80 backdrop-blur-md rounded-2xl border border-foreground/10 p-4 sm:p-5 shadow-2xl"
        >
          <div className="flex justify-between items-start gap-2 mb-4">
            <div className="space-y-0.5">
              <p className="font-display text-lg sm:text-xl font-semibold leading-tight tracking-tight">
                Samriddhi
              </p>
              <p className="text-xs font-normal italic text-foreground/75">
                Prosperity &amp; Abundance
              </p>
            </div>
            <div className="size-8 shrink-0 rounded-full border border-foreground/10 bg-card grid place-items-center">
              <ArrowUpRight className="size-3 text-muted-foreground" />
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-12">
            <div className="flex-1 rounded-sm bg-flux-violet/20 h-[40%]" />
            <div className="flex-1 rounded-sm bg-flux-violet/40 h-[70%]" />
            <div className="flex-1 rounded-sm bg-flux-violet/60 h-[50%]" />
            <div className="flex-1 rounded-sm bg-flux-violet/80 h-[100%]" />
            <div className="flex-1 rounded-sm bg-flux-violet h-[85%]" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function DesktopIntro() {
  return (
    <>
      <section className="px-4 pb-24 sm:px-6" aria-label="Platform capabilities">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 rounded-[1.5rem] border border-foreground/10 bg-card p-2 sm:grid-cols-4 sm:gap-3 sm:p-3">
          <div className="relative col-span-2 row-span-2 min-h-[320px] overflow-hidden rounded-[1rem] bg-flux-orange p-5 text-primary-foreground sm:min-h-[480px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_20%,var(--color-flux-sand)_0_7%,transparent_7.5%),linear-gradient(140deg,transparent_0_58%,var(--color-flux-violet)_58%_72%,transparent_72%)] opacity-70" />
            <div className="relative flex h-full flex-col justify-between">
              <span className="font-display text-4xl font-semibold leading-none sm:text-7xl">
                Store
                <br />
                it
                <br />
                <em className="font-normal">locally.</em>
              </span>
              <span className="text-xs uppercase tracking-[0.2em]">Absolute Privacy</span>
            </div>
          </div>
          {[
            ["Local", "Browser Storage", "bg-flux-pink text-primary-foreground"],
            ["Private", "No Bank Logins", "bg-flux-lime text-primary-foreground"],
            ["Manual", "Note Taking", "bg-flux-violet text-primary-foreground"],
            ["Simple", "Record Keeping", "bg-flux-green text-primary-foreground"],
          ].map(([title, caption, classes], index) => (
            <div
              key={title}
              className={`flux-float flex min-h-[190px] flex-col justify-between rounded-[1rem] p-3 md:p-5 ${classes}`}
              style={{ animationDelay: `${index * -1.2}s` }}
            >
              <span className="font-display text-xl md:text-2xl lg:text-3xl font-semibold leading-none">
                {title}
              </span>
              <span className="text-[11px] tracking-wider sm:text-xs uppercase lg:tracking-[0.16em] opacity-75">
                {caption}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-hidden="true"
        className="relative z-20 my-16 overflow-hidden border-y border-foreground/10 py-4 -rotate-2 scale-[1.05]"
      >
        <div className="flux-marquee flex w-max items-center whitespace-nowrap font-display text-2xl font-medium uppercase tracking-[-0.03em] text-muted-foreground sm:text-3xl">
          {Array.from({ length: 2 }).map((_, index) => (
            <span key={index} className="flex items-center gap-8 pr-8">
              Manual Entry <span className="text-flux-orange">✳</span> Local Storage{" "}
              <span className="text-flux-pink">✳</span> Absolute Privacy{" "}
              <span className="text-flux-lime">✳</span> No Bank Connections{" "}
              <span className="text-flux-violet">✳</span>
            </span>
          ))}
        </div>
      </section>

      <section className="border-y border-foreground/10 py-16 sm:py-24" data-reveal>
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="max-w-5xl font-display text-[clamp(2.2rem,5.4vw,5.4rem)] font-medium leading-[0.95] tracking-[-0.045em]">
            Your financial data remains strictly on your{" "}
            <span className="text-flux-orange">device</span> — giving you a secure, private place to
            record your <span className="text-flux-pink">finances.</span>
          </p>
        </div>
      </section>
    </>
  );
}

function DesktopFeatures() {
  return (
    <>
      <section
        id="capabilities"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28"
        data-reveal
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">
            Core Capabilities
          </h2>
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Platform Features
          </span>
        </div>
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {capabilities.map(({ number, title, description, to }) => (
            <Link
              key={number}
              to={to}
              className="group flex flex-col gap-3 py-6 px-2 -mx-2 rounded-xl transition-colors hover:bg-foreground/[0.03] sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div className="flex items-baseline gap-3 sm:gap-5">
                <span className="text-sm tabular-nums text-muted-foreground transition-colors group-hover:text-flux-orange">
                  {number}
                </span>
                <h3 className="font-display text-2xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2 sm:text-3xl">
                  {title}
                </h3>
                <ArrowUpRight className="size-4 -translate-x-2 opacity-0 text-flux-orange transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </div>
              <p className="max-w-sm text-sm text-muted-foreground sm:text-right">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <PlatformModules />

      <section id="platform" className="border-t border-foreground/10 py-24 sm:py-32" data-reveal>
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <blockquote className="max-w-3xl font-display text-4xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-6xl">
              "Finally, a simple financial note-taking app that doesn't demand my bank passwords or
              track my every move."
            </blockquote>
            <p className="mt-8 text-sm text-muted-foreground">Alex Chen — Privacy Advocate</p>
          </div>
          <div className="md:col-span-5 md:border-l md:border-foreground/10 md:pl-10">
            <p className="mb-5 text-xs uppercase tracking-[0.2em] text-flux-orange">
              Privacy First
            </p>
            <p className="max-w-sm text-lg leading-relaxed text-muted-foreground">
              This is not a financial tracking service. It is a simple tool for manual organization.
              Your data never leaves your browser's local storage.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function LandingFooter({
  onboarded,
  compact,
  onGetStarted,
}: {
  onboarded: boolean;
  compact: boolean;
  onGetStarted: () => void;
}) {
  const [email, setEmail] = useState("");
  return (
    <footer
      id="contact"
      className="landing-footer p-2 pt-0 sm:p-3"
      data-reveal={compact ? undefined : ""}
    >
      <div className="w-full h-full">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-12 sm:gap-3">
          {/* Main CTA — big orange block */}
          <div className="relative col-span-2 lg:col-span-7 min-h-[280px] overflow-hidden rounded-b-[1.5rem] rounded-t-[4rem] sm:rounded-t-[8rem] bg-flux-orange p-6 sm:p-8 text-primary-foreground lg:min-h-[360px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_80%,var(--color-flux-sand)_0_8%,transparent_8.5%),linear-gradient(140deg,transparent_0_55%,var(--color-flux-violet)_55%_70%,transparent_70%)] opacity-70" />
            <div className="relative flex h-full flex-col justify-between">
              <p className="font-display flex items-center gap-3 text-xs uppercase tracking-[0.22em]">
                <span className="size-1.5 rounded-full bg-primary-foreground/60" />
                Ready to take control?
              </p>
              <div>
                <a
                  href="mailto:hello@samriddhi.app"
                  className="group block font-display text-[clamp(2rem,8vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.05em] hover:opacity-80 transition-opacity"
                >
                  Start your
                  <br />
                  <em className="font-normal">journey</em>
                  <ArrowUpRight className="ml-2 inline size-[0.5em] -translate-y-1 align-top transition-transform group-hover:translate-x-2 group-hover:-translate-y-3" />
                </a>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    onClick={onGetStarted}
                    className="font-display rounded-full bg-primary-foreground px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-bold text-flux-orange shadow-lg shadow-black/10 transition-transform hover:scale-105 active:scale-95"
                  >
                    {onboarded ? "Go to Dashboard" : "Get Started Free"}
                  </button>
                  <MagneticLink
                    href="mailto:hello@samriddhi.app"
                    className="font-display max-w-full rounded-full border border-primary-foreground/40 px-4 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-medium transition-colors hover:bg-primary-foreground/10"
                  >
                    hello@samriddhi.app
                  </MagneticLink>
                </div>
              </div>
              <span className="font-display text-xs uppercase tracking-[0.2em] opacity-70">
                Personal Finance Notes
              </span>
            </div>
          </div>

          {/* Sitemap — pink block */}
          <div
            className="flux-float col-span-2 min-[440px]:col-span-1 min-h-[160px] flex flex-col justify-between rounded-tr-xl rounded-bl-xl rounded-tl-[3rem] rounded-br-[3rem] bg-flux-pink p-5 sm:p-6 text-primary-foreground lg:col-span-2 lg:min-h-[200px]"
            style={{ animationDelay: "-0.5s" }}
          >
            <span className="font-display text-4xl sm:text-7xl lg:text-[clamp(3rem,5vw,6rem)] font-semibold leading-none">
              Site
            </span>
            <div>
              <p className="font-display mb-2 sm:mb-3 text-xs uppercase tracking-[0.2em] opacity-60">
                Sitemap

              </p>
              <ul className="space-y-1 sm:space-y-1.5 font-display text-sm font-medium">
                {[
                  ["Preview", "#preview"],
                  ["How It Works", "#how-it-works"],
                  ["Capabilities", "#capabilities"],
                  ["Modules", "#features"],
                  ["Install App", "#install-app"],
                  ["FAQ", "#faq"],
                ].map(([label, href]) => (
                  <li key={label}>
                    <a href={href} className="hover:underline underline-offset-2">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="size-8 shrink-0 rounded-full border border-foreground/10 bg-card grid place-items-center">
              <ArrowUpRight className="size-3 text-muted-foreground" />
            </div>
          </div>

          <div className="flex items-end gap-1.5 h-12">
            <div className="flex-1 rounded-sm bg-flux-violet/20 h-[40%]" />
            <div className="flex-1 rounded-sm bg-flux-violet/40 h-[70%]" />
            <div className="flex-1 rounded-sm bg-flux-violet/60 h-[50%]" />
            <div className="flex-1 rounded-sm bg-flux-violet/80 h-[100%]" />
            <div className="flex-1 rounded-sm bg-flux-violet h-[85%]" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function DesktopIntro() {
  return (
    <>
      <section className="px-4 pb-24 sm:px-6" aria-label="Platform capabilities">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 rounded-[1.5rem] border border-foreground/10 bg-card p-2 sm:grid-cols-4 sm:gap-3 sm:p-3">
          <div className="relative col-span-2 row-span-2 min-h-[320px] overflow-hidden rounded-[1rem] bg-flux-orange p-5 text-primary-foreground sm:min-h-[480px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_20%,var(--color-flux-sand)_0_7%,transparent_7.5%),linear-gradient(140deg,transparent_0_58%,var(--color-flux-violet)_58%_72%,transparent_72%)] opacity-70" />
            <div className="relative flex h-full flex-col justify-between">
              <span className="font-display text-4xl font-semibold leading-none sm:text-7xl">
                Store
                <br />
                it
                <br />
                <em className="font-normal">locally.</em>
              </span>
              <span className="text-xs uppercase tracking-[0.2em]">Absolute Privacy</span>
            </div>
          </div>
          {[
            ["Local", "Browser Storage", "bg-flux-pink text-primary-foreground"],
            ["Private", "No Bank Logins", "bg-flux-lime text-primary-foreground"],
            ["Manual", "Note Taking", "bg-flux-violet text-primary-foreground"],
            ["Simple", "Record Keeping", "bg-flux-green text-primary-foreground"],
          ].map(([title, caption, classes], index) => (
            <div
              key={title}
              className={`flux-float flex min-h-[190px] flex-col justify-between rounded-[1rem] p-3 md:p-5 ${classes}`}
              style={{ animationDelay: `${index * -1.2}s` }}
            >
              <span className="font-display text-xl md:text-2xl lg:text-3xl font-semibold leading-none">
                {title}
              </span>
              <span className="text-[11px] tracking-wider sm:text-xs uppercase lg:tracking-[0.16em] opacity-75">
                {caption}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-hidden="true"
        className="relative z-20 my-16 overflow-hidden border-y border-foreground/10 py-4 -rotate-2 scale-[1.05]"
      >
        <div className="flux-marquee flex w-max items-center whitespace-nowrap font-display text-2xl font-medium uppercase tracking-[-0.03em] text-muted-foreground sm:text-3xl">
          {Array.from({ length: 2 }).map((_, index) => (
            <span key={index} className="flex items-center gap-8 pr-8">
              Manual Entry <span className="text-flux-orange">✳</span> Local Storage{" "}
              <span className="text-flux-pink">✳</span> Absolute Privacy{" "}
              <span className="text-flux-lime">✳</span> No Bank Connections{" "}
              <span className="text-flux-violet">✳</span>
            </span>
          ))}
        </div>
      </section>

      <section className="border-y border-foreground/10 py-16 sm:py-24" data-reveal>
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="max-w-5xl font-display text-[clamp(2.2rem,5.4vw,5.4rem)] font-medium leading-[0.95] tracking-[-0.045em]">
            Your financial data remains strictly on your{" "}
            <span className="text-flux-orange">device</span> — giving you a secure, private place to
            record your <span className="text-flux-pink">finances.</span>
          </p>
        </div>
      </section>
    </>
  );
}

function DesktopFeatures() {
  return (
    <>
      <section
        id="capabilities"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28"
        data-reveal
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">
            Core Capabilities
          </h2>
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Platform Features
          </span>
        </div>
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {capabilities.map(({ number, title, description, to }) => (
            <Link
              key={number}
              to={to}
              className="group flex flex-col gap-3 py-6 px-2 -mx-2 rounded-xl transition-colors hover:bg-foreground/[0.03] sm:flex-row sm:items-baseline sm:justify-between"
            >
              <div className="flex items-baseline gap-3 sm:gap-5">
                <span className="text-sm tabular-nums text-muted-foreground transition-colors group-hover:text-flux-orange">
                  {number}
                </span>
                <h3 className="font-display text-2xl font-medium tracking-tight transition-transform duration-300 group-hover:translate-x-2 sm:text-3xl">
                  {title}
                </h3>
                <ArrowUpRight className="size-4 -translate-x-2 opacity-0 text-flux-orange transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </div>
              <p className="max-w-sm text-sm text-muted-foreground sm:text-right">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <PlatformModules />

      <section id="platform" className="border-t border-foreground/10 py-24 sm:py-32" data-reveal>
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <blockquote className="max-w-3xl font-display text-4xl font-medium leading-[0.95] tracking-[-0.04em] sm:text-6xl">
              "Finally, a simple financial note-taking app that doesn't demand my bank passwords or
              track my every move."
            </blockquote>
            <p className="mt-8 text-sm text-muted-foreground">Alex Chen — Privacy Advocate</p>
          </div>
          <div className="md:col-span-5 md:border-l md:border-foreground/10 md:pl-10">
            <p className="mb-5 text-xs uppercase tracking-[0.2em] text-flux-orange">
              Privacy First
            </p>
            <p className="max-w-sm text-lg leading-relaxed text-muted-foreground">
              This is not a financial tracking service. It is a simple tool for manual organization.
              Your data never leaves your browser's local storage.
            </p>
          </div>
        </div>
      </section>
    </>
=======

          {/* Community / Links — lime block */}
          <div
            className="flux-float col-span-2 min-[440px]:col-span-1 min-h-[160px] flex flex-col justify-between rounded-tl-xl rounded-br-xl rounded-tr-[3rem] rounded-bl-[3rem] bg-flux-lime p-5 sm:p-6 text-primary-foreground lg:col-span-3 lg:min-h-[200px]"
            style={{ animationDelay: "-1.5s" }}
          >
            <span className="font-display text-4xl sm:text-7xl lg:text-[clamp(3rem,5vw,6rem)] font-semibold leading-none">
              Links
            </span>
            <div>
              <p className="font-display mb-1.5 text-xs uppercase tracking-[0.2em] opacity-75">
                Open Source
              </p>
              <p className="mb-2.5 text-xs leading-snug opacity-80">
                Enjoying the app? Star or fork on GitHub to support it.
              </p>
              <GitHubStarPill className="mb-3 border-black/20 bg-black text-white hover:border-black hover:bg-black/85 hover:text-flux-lime" />
              <ul className="space-y-1.5 sm:space-y-2 font-display text-sm sm:text-base font-medium">
                {[
                  {
                    label: "GitHub",
                    href: "https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform",
                    external: true,
                  },
                  {
                    label: "Report Issue",
                    href: "https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform/issues",
                    external: true,
                  },
                  {
                    label: "Email Team",
                    href: "mailto:hello@samriddhi.app",
                    external: false,
                  },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group inline-flex items-center gap-1.5 hover:underline underline-offset-2"
                    >
                      {item.label}
                      <ArrowUpRight className="size-3 opacity-60 transition-all group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Support — violet block */}
          <div
            className="flux-float col-span-2 lg:col-span-5 min-h-[160px] flex flex-col justify-between rounded-[3rem] rounded-br-xl bg-flux-violet p-5 sm:p-6 text-primary-foreground lg:min-h-[200px]"
            style={{ animationDelay: "-2.5s" }}
          >
            <span className="font-display text-4xl sm:text-7xl lg:text-[clamp(3rem,5vw,6rem)] font-semibold leading-none">
              Help
            </span>
            <div>
              <p className="font-display mb-2 sm:mb-3 text-xs uppercase tracking-[0.2em] opacity-60">
                Support
              </p>
              <div className="flex flex-col gap-1.5 sm:gap-2 font-display text-sm sm:text-base font-semibold opacity-90">
                <Link to="/help-center" className="hover:underline">
                  Help Center
                </Link>
                <Link to="/contact-us" className="hover:underline">
                  Contact Us
                </Link>
                <Link to="/privacy-policy" className="hover:underline">
                  Privacy Policy
                </Link>
                <Link to="/terms-and-conditions" className="hover:underline">
                  Terms & Conditions
                </Link>
              </div>
            </div>
          </div>

          {/* Newsletter Signup Block */}
          <div
            className="relative col-span-2 lg:col-span-7 flex flex-col justify-between rounded-[3rem] sm:rounded-[4rem] p-6 sm:p-8 text-black min-h-[200px] overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, var(--color-flux-orange) 0%, var(--color-flux-pink) 25%, var(--color-flux-violet) 50%, var(--color-flux-lime) 75%, var(--color-flux-green) 100%)",
            }}
          >
            <div className="absolute inset-0 bg-black/10 rounded-[3rem] sm:rounded-[4rem]" />
            <div className="relative z-10">
              <p className="font-display mb-2 text-xs uppercase tracking-[0.22em] opacity-70">
                Stay in the loop
              </p>
              <h3 className="font-display text-[clamp(1.6rem,4vw,3.2rem)] font-semibold leading-[0.95] tracking-[-0.04em] drop-shadow-sm">
                Get early access
                <br />
                <em className="font-normal opacity-80">& updates.</em>
              </h3>
            </div>
            <div className="relative z-10">
              <p className="font-display mb-4 sm:mb-5 text-sm opacity-70 max-w-xs">
                Get updates about new features and privacy improvements. No spam, ever.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = email.trim();
                  if (!trimmed) return;
                  toast.success("You're on the early-access list!", {
                    description: `Updates will be shared with ${trimmed}.`,
                  });
                  setEmail("");
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address for newsletter"
                  placeholder="your@email.com"
                  className="font-display min-w-0 w-full sm:w-auto sm:flex-1 rounded-full border border-black/25 bg-white/85 px-5 py-3 text-sm text-black outline-none placeholder:text-black/55 focus:border-black transition-colors"
                />
                <button
                  type="submit"
                  className="font-display rounded-full bg-black px-7 py-3 text-sm font-semibold text-flux-lime transition-opacity hover:opacity-85 whitespace-nowrap cursor-pointer"
                >
                  Subscribe →
                </button>
              </form>
            </div>
          </div>

          {/* Bottom bar — green block spanning full width */}
          <div className="col-span-2 lg:col-span-12 rounded-[2rem] md:rounded-full bg-flux-green p-6 text-primary-foreground flex flex-col md:flex-row items-center justify-between gap-6 md:gap-5 text-center md:text-left">
            {/* Left */}
            <span className="flex items-center justify-center md:justify-start gap-3 md:flex-1">
              <BrandMark src="/logo-footer.png" />
              <span className="font-display text-xl font-semibold tracking-tight">Samriddhi</span>
            </span>

            {/* Center */}
            <span className="font-display text-lg md:text-xl font-bold tracking-wide text-black drop-shadow-sm md:flex-1 md:text-center">
              Crafted & Served by{" "}
              <a
                href="https://github.com/VARA4u-tech/Samriddhi-Personal-Financial-Management-Platform"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4"
              >
                Vara
              </a>
            </span>

            {/* Right */}
            <div className="flex items-center justify-center gap-4 md:flex-1 md:justify-end">
              <span className="font-display text-base font-medium opacity-70">© 2026</span>
              <a
                href="#top"
                aria-label="Back to top"
                className="grid size-11 place-items-center rounded-full bg-primary-foreground/20 border border-primary-foreground/30 transition-colors hover:bg-primary-foreground/40"
              >
                <ArrowUp className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

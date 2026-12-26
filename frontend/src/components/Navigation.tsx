import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useProfile } from "@/hooks/useFinanceData";
import { GitHubMark, SAMRIDDHI_GITHUB_URL } from "@/components/OpenSourceBadge";
import { Menu, X, ArrowUpRight } from "lucide-react";

export function BrandMark({
  src = "/pwa-192x192.png",
  className = "",
}: {
  src?: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      width={40}
      height={40}
      decoding="async"
      loading={src === "/logo-footer.png" ? "lazy" : "eager"}
      alt="Samriddhi Logo"
      className={`w-10 h-10 object-contain drop-shadow-lg ${className}`}
    />
  );
}

export function MagneticLink({ children, className, ...props }: HTMLMotionProps<"a">) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.a
      {...props}
      className={className}
      style={{ x, y }}
      onPointerMove={(event) => {
        if (prefersReducedMotion || event.pointerType === "touch") return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.12);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={prefersReducedMotion ? {} : { scale: 0.96 }}
    >
      {children}
    </motion.a>
  );
}

const menuLinks = [
  ["Preview", "#preview"],
  ["How It Works", "#how-it-works"],
  ["Capabilities", "#capabilities"],
  ["Install App", "#install-app"],
  ["FAQ", "#faq"],
  ["Contact", "#contact"],
];

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(false);

  const profile = useProfile();
  const getStartedLink = profile.is_onboarded ? "/dashboard" : "/onboarding";

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 100 !== isScrolled) setIsScrolled(latest > 100);
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsAtBottom(entries[0].isIntersecting);
      },
      { threshold: 0.1 },
    );
    const footer = document.getElementById("contact");
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  // Lock body scroll & support Escape key when menu is open
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Stagger variants for the huge menu text
  const menuVars = {
    initial: { clipPath: "circle(0% at top right)" },
    animate: {
      clipPath: "circle(150% at top right)",
      transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] },
    },
    exit: {
      clipPath: "circle(0% at top right)",
      transition: {
        duration: 0.8,
        ease: [0.76, 0, 0.24, 1] as [number, number, number, number],
        delay: 0.4,
      },
    },
  };

  const containerVars = {
    initial: { transition: { staggerChildren: 0.09, staggerDirection: -1 } },
    open: { transition: { delayChildren: 0.3, staggerChildren: 0.09, staggerDirection: 1 } },
  };

  const linkVars = {
    initial: {
      y: "30vh",
      rotate: 5,
      opacity: 0,
      transition: { duration: 0.5, ease: [0.37, 0, 0.63, 1] as [number, number, number, number] },
    },
    open: {
      y: 0,
      rotate: 0,
      opacity: 1,
      transition: { ease: [0, 0.55, 0.45, 1] as [number, number, number, number], duration: 0.7 },
    },
  };

  return (
    <>
      {/* Dynamic Island Navbar */}
      <header className="landing-dock fixed z-[100] px-4 pointer-events-none flex justify-center">
        <motion.nav
          layout
          animate={{ y: isAtBottom || menuOpen ? 100 : 0, opacity: isAtBottom || menuOpen ? 0 : 1 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full border border-foreground/10 bg-background/80 p-2 pl-3 backdrop-blur-xl transition-shadow hover:shadow-xl"
          style={{ borderRadius: 9999 }}
        >
          {/* Brand */}
          <motion.a layout href="#top" className="flex items-center gap-2 pr-2">
            <BrandMark />
            <AnimatePresence mode="wait">
              {(!isScrolled || isHovered) && (
                <motion.span
                  layout
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="font-display text-lg font-bold tracking-tight whitespace-nowrap overflow-hidden"
                >
                  Samriddhi
                </motion.span>
              )}
            </AnimatePresence>
          </motion.a>

          {/* Action buttons */}
          <motion.div layout className="flex items-center gap-2 ml-4">
            <AnimatePresence mode="wait">
              {(!isScrolled || isHovered) && (
                <motion.div
                  layout
                  initial={{ opacity: 0, width: 0, scale: 0.8 }}
                  animate={{ opacity: 1, width: "auto", scale: 1 }}
                  exit={{ opacity: 0, width: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden hidden sm:block pointer-events-none sm:pointer-events-auto"
                >
                  <Link
                    to={getStartedLink}
                    className="min-h-11 whitespace-nowrap rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-flux-orange block"
                  >
                    {profile.is_onboarded ? "Dashboard" : "Get Started"}
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Menu className="size-4" />
            </button>
          </motion.div>
        </motion.nav>
      </header>

      {/* Full Screen Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            data-lenis-prevent
            variants={menuVars}
            initial="initial"
            animate="animate"
            exit="exit"
            className="landing-menu fixed z-[150] rounded-[2rem] shadow-2xl flex flex-col gap-6 p-5 sm:p-8 overflow-y-auto overscroll-contain text-black"
            style={{
              background:
                "linear-gradient(135deg, var(--color-flux-orange) 0%, var(--color-flux-pink) 25%, var(--color-flux-violet) 50%, var(--color-flux-lime) 75%, var(--color-flux-green) 100%)",
            }}
          >
            {/* Background noise/texture for premium feel (desktop only for performance) */}
            <div
              className="absolute inset-0 opacity-[0.03] pointer-events-none hidden sm:block"
              style={{
                backgroundImage:
                  "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')",
              }}
            />

            <div className="flex w-full shrink-0 justify-between items-center relative z-10">
              <div className="flex items-center gap-2">
                <BrandMark src="/logo-footer.png" />
                <span className="font-display text-lg font-bold tracking-tight">Samriddhi</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="text-black/70 hover:text-black transition-colors p-2 group cursor-pointer"
              >
                <X className="size-8 transition-transform group-hover:rotate-90" />
              </button>
            </div>

            <motion.div
              variants={containerVars}
              initial="initial"
              animate="open"
              exit="initial"
              className="my-auto flex shrink-0 flex-col gap-1.5 sm:gap-2.5 relative z-10"
            >
              {menuLinks.map(([label, href], i) => (
                <div key={i} className="overflow-hidden py-0.5">
                  <motion.div variants={linkVars}>
                    <a
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className="group flex min-h-11 items-center text-[clamp(1.5rem,8vw,1.875rem)] sm:text-4xl font-display font-medium leading-[0.95] tracking-tight hover:opacity-70 transition-opacity"
                    >
                      {label}
                      <ArrowUpRight className="ml-3 size-[0.65em] opacity-0 -translate-x-8 translate-y-8 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-500 ease-out" />
                    </a>
                  </motion.div>
                </div>
              ))}

              {/* Get Started Button for Mobile */}
              <div className="overflow-hidden py-2 mt-4 sm:hidden">
                <motion.div variants={linkVars}>
                  <Link
                    to={getStartedLink}
                    onClick={() => setMenuOpen(false)}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-black px-6 py-3.5 text-lg font-display font-semibold text-white hover:bg-black/85 transition-colors"
                  >
                    {profile.is_onboarded ? "Dashboard" : "Get Started"}
                    <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </motion.div>
              </div>
            </motion.div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:gap-3 justify-between text-xs sm:text-sm uppercase tracking-[0.2em] relative z-10">
              <p className="opacity-55">Personal Financial Management</p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={SAMRIDDHI_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Star Samriddhi on GitHub"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-black/20 bg-black/10 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-black/80 hover:bg-black hover:text-white transition-colors"
                >
                  <GitHubMark className="size-3.5" />
                  Star on GitHub
                </a>
                <p className="opacity-55">Est. 2026</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

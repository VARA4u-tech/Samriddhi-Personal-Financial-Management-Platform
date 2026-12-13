import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  AnimatedLayersIcon,
  AnimatedSpreadsheetIcon,
  AnimatedUserCheckIcon,
} from "@/components/icons/AnimatedIcons";

interface HowItWorksSectionProps {
  onGetStarted: () => void;
  ctaLabel: string;
}

const STEPS = [
  {
    step: "01",
    title: "Quick Local Setup",
    description:
      "Enter your name and pick an avatar — no email, password, or bank credentials required. Your workspace initializes straight in your browser.",
    icon: AnimatedUserCheckIcon,
    badge: "Takes ~10 seconds",
    secondaryTag: "No Sign-Up",
    accentBorder: "hover:border-flux-orange/40",
    accentBg: "bg-flux-orange/15 text-flux-orange border-flux-orange/30",
    accentNumber: "text-flux-orange",
  },
  {
    step: "02",
    title: "Track & Organize Daily",
    description:
      "Record income and expenses manually, customize categories, set monthly budget caps, and stay ahead of recurring bills and savings goals.",
    icon: AnimatedLayersIcon,
    badge: "100% Private",
    secondaryTag: "⌘K Search",
    accentBorder: "hover:border-flux-violet/40",
    accentBg: "bg-flux-violet/15 text-flux-violet border-flux-violet/30",
    accentNumber: "text-flux-violet",
  },
  {
    step: "03",
    title: "Analyze, Export & Install",
    description:
      "Explore 12-month visual reports, download multi-sheet Excel (.xlsx) backups anytime, or install Samriddhi as an offline app on any device.",
    icon: AnimatedSpreadsheetIcon,
    badge: "Offline PWA",
    secondaryTag: ".xlsx Export",
    accentBorder: "hover:border-flux-green/40",
    accentBg: "bg-flux-green/15 text-flux-green border-flux-green/30",
    accentNumber: "text-flux-green",
  },
] as const;

export function HowItWorksSection({ onGetStarted, ctaLabel }: HowItWorksSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 border-t border-foreground/10"
      data-gsap-reveal
    >
      <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-flux-orange">
            <span className="size-1.5 rounded-full bg-flux-orange" />
            How It Works
          </p>
          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">
            From zero to organized in 3 steps
          </h2>
        </div>

        <button
          type="button"
          onClick={onGetStarted}
          className="group inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-foreground/15 bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:border-flux-orange/60 hover:bg-card/80 transition-colors cursor-pointer"
        >
          {ctaLabel}
          <ArrowUpRight className="size-4 text-flux-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Subtle desktop connector line */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute left-[16%] right-[16%] top-11 h-px bg-gradient-to-r from-flux-orange/30 via-flux-violet/30 to-flux-green/30"
        />

        {STEPS.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.step}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.6,
                delay: prefersReducedMotion ? 0 : index * 0.09,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`relative z-10 flex flex-col justify-between rounded-[1.75rem] border border-foreground/10 bg-card/90 p-6 transition-all duration-300 hover:-translate-y-1 ${item.accentBorder}`}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`size-12 rounded-2xl border flex items-center justify-center ${item.accentBg}`}
                  >
                    <Icon size={20} />
                  </div>
                  <span
                    className={`font-display text-sm font-bold tracking-widest tabular-nums ${item.accentNumber}`}
                  >
                    STEP {item.step}
                  </span>
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-foreground mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-foreground/10 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-foreground/85">{item.badge}</span>
                <span className="rounded-full border border-foreground/10 bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground">
                  {item.secondaryTag}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

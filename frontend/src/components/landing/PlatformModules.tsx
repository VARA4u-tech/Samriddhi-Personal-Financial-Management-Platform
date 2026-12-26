import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  AnimatedReportsIcon,
  AnimatedShieldCheckIcon,
  AnimatedSpreadsheetIcon,
  AnimatedWifiOffIcon,
} from "@/components/icons/AnimatedIcons";

interface ModuleItem {
  name: string;
  tag: string;
  subtitle: string;
  to: string;
  isAnchor?: boolean;
  className: string;
  color: string;
  variant: "dashboard" | "transactions" | "offline" | "reports";
}

const MODULES: readonly ModuleItem[] = [
  {
    name: "Unified Dashboard",
    tag: "Overview",
    subtitle: "Cash Flow & KPIs",
    to: "/dashboard",
    className: "md:col-span-7",
    color: "bg-flux-orange",
    variant: "dashboard",
  },
  {
    name: "Transactions & Recurring",
    tag: "Daily Ledger",
    subtitle: "Search ⌘K & Bills",
    to: "/dashboard/transactions",
    className: "md:col-span-5",
    color: "bg-flux-violet",
    variant: "transactions",
  },
  {
    name: "Offline PWA & Local Vault",
    tag: "Zero Server",
    subtitle: "Works Offline",
    to: "#install-app",
    isAnchor: true,
    className: "md:col-span-5",
    color: "bg-flux-green",
    variant: "offline",
  },
  {
    name: "Reports & Excel Backups",
    tag: "Analytics",
    subtitle: "12-Month Trends & .xlsx",
    to: "/dashboard/reports",
    className: "md:col-span-7",
    color: "bg-flux-pink",
    variant: "reports",
  },
];

function ModuleArtwork({ variant }: { variant: ModuleItem["variant"] }) {
  if (variant === "dashboard") {
    return (
      <div className="relative size-full p-3 sm:p-5 xl:p-8 flex flex-col justify-center">
        <div className="rounded-2xl border border-black/15 bg-black/15 backdrop-blur-sm p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0 space-y-1.5">
              <div className="h-2 w-16 max-w-full rounded-full bg-black/30" />
              <div className="h-4 w-28 max-w-full rounded-full bg-black/75" />
            </div>
            <div className="ml-2 shrink-0 rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-flux-orange">
              +12.4%
            </div>
          </div>
          <div className="flex items-end gap-2 h-20 sm:h-24 pt-2">
            {[38, 62, 48, 84, 68, 96, 78].map((h, idx) => (
              <div
                key={idx}
                className="flex-1 rounded-t-md bg-black/65 transition-all duration-300 group-hover:bg-black/85"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "transactions") {
    return (
      <div className="relative size-full p-3 sm:p-5 xl:p-7 flex flex-col justify-center gap-2.5">
        {[
          { w: "w-24", badge: "⌘K", opacity: "bg-black/75" },
          { w: "w-32", badge: "Bill", opacity: "bg-black/60" },
          { w: "w-20", badge: "Food", opacity: "bg-black/45" },
        ].map((row, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-xl border border-black/15 bg-black/15 px-3.5 py-2.5 backdrop-blur-sm"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className={`size-6 shrink-0 rounded-full ${row.opacity}`} />
              <div className={`h-2.5 ${row.w} rounded-full bg-black/65`} />
            </div>
            <span className="ml-2 shrink-0 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
              {row.badge}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "offline") {
    return (
      <div className="relative size-full p-3 sm:p-5 xl:p-7 flex items-center justify-center">
        <div className="relative flex flex-col items-center gap-3 rounded-3xl border border-black/15 bg-black/15 px-6 py-5 backdrop-blur-sm text-black">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl bg-black/80 text-flux-green flex items-center justify-center">
              <AnimatedShieldCheckIcon size={22} />
            </div>
            <div className="size-11 rounded-2xl bg-black/80 text-flux-lime flex items-center justify-center">
              <AnimatedWifiOffIcon size={20} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            <span className="size-2 rounded-full bg-black" />
            100% Local · PWA Cached
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative size-full p-3 sm:p-5 xl:p-8 flex items-center justify-center">
      <div className="grid grid-cols-2 gap-3 w-full items-center">
        <div className="rounded-2xl border border-black/15 bg-black/15 p-4 flex flex-col items-center justify-center gap-2 backdrop-blur-sm">
          <div className="relative aspect-square w-full max-w-16 sm:max-w-20 flex items-center justify-center">
            <svg className="size-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="8" />
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="rgba(0,0,0,0.85)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={188.5}
                strokeDashoffset={48}
              />
            </svg>
            <AnimatedReportsIcon size={18} className="absolute text-black" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-black">
            Savings Rate
          </span>
        </div>

        <div className="rounded-2xl border border-black/15 bg-black/15 p-4 flex flex-col justify-between gap-3 backdrop-blur-sm text-black">
          <AnimatedSpreadsheetIcon size={22} />
          <div className="space-y-1.5">
            <div className="h-2.5 w-full rounded-full bg-black/75" />
            <div className="h-2 w-3/4 rounded-full bg-black/45" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">.XLSX Ready</span>
        </div>
      </div>
    </div>
  );
}

function ModuleTile({ item, index }: { item: ModuleItem; index: number }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const prefersReducedMotion = useReducedMotion();

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    if (prefersReducedMotion) return;
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const cardInner = (
    <>
      <div
        data-tilt
        className="flux-tilt relative w-full min-h-60 aspect-[1.45] overflow-hidden rounded-[1.5rem] border border-foreground/10 bg-card transition-transform duration-700 group-hover:-translate-y-2"
      >
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-[1.5rem] opacity-0 transition duration-300 group-hover:opacity-100 z-10"
          style={{
            background: useMotionTemplate`
              radial-gradient(
                650px circle at ${mouseX}px ${mouseY}px,
                rgba(255,255,255,0.12),
                transparent 80%
              )
            `,
          }}
        />
        <div className={`size-full ${item.color} flux-grid-bg relative overflow-hidden pb-12`}>
          <ModuleArtwork variant={item.variant} />
        </div>
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full bg-background/85 px-4 py-2 text-xs uppercase tracking-[0.18em] text-foreground backdrop-blur-md">
          <span>{item.tag}</span>
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-display text-xl font-medium tracking-tight">{item.name}</h3>
        <span className="text-sm text-muted-foreground">{item.subtitle}</span>
      </div>
    </>
  );

  return (
    <motion.div
      className={`shrink-0 w-[85%] sm:w-[45%] md:w-auto snap-center ${item.className}`}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.75,
        delay: prefersReducedMotion ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
    >
      {item.isAnchor ? (
        <a href={item.to} className="group block">
          {cardInner}
        </a>
      ) : (
        <Link to={item.to} className="group block">
          {cardInner}
        </Link>
      )}
    </motion.div>
  );
}

export function PlatformModules() {
  return (
    <section
      id="features"
      className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-32"
      data-gsap-reveal
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">
          Platform Modules
        </h2>
        <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          All-in-one Workspace
        </span>
      </div>
      <div className="flex md:grid overflow-x-auto overscroll-x-contain md:overflow-visible snap-x md:snap-none snap-mandatory gap-5 pb-8 md:pb-0 -mx-5 px-5 sm:-mx-8 sm:px-8 md:mx-0 md:px-0 md:grid-cols-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {MODULES.map((item, index) => (
          <ModuleTile key={item.name} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  AnimatedBudgetsIcon,
  AnimatedDashboardIcon,
  AnimatedGoalsIcon,
  AnimatedReportsIcon,
  AnimatedSearchIcon,
  AnimatedShieldCheckIcon,
  AnimatedSpreadsheetIcon,
  AnimatedTrendingDownIcon,
  AnimatedTrendingUpIcon,
  AnimatedWalletIcon,
  AnimatedWifiOffIcon,
  type AnimatedIconComponent,
} from "@/components/icons/AnimatedIcons";

type PreviewTabId = "overview" | "budgets" | "reports";

interface WorkspacePreviewProps {
  compact: boolean;
  onGetStarted: () => void;
  ctaLabel: string;
}

const PREVIEW_TABS: readonly {
  id: PreviewTabId;
  label: string;
  shortLabel: string;
  icon: AnimatedIconComponent;
}[] = [
  { id: "overview", label: "Overview", shortLabel: "Overview", icon: AnimatedDashboardIcon },
  { id: "budgets", label: "Budgets & Goals", shortLabel: "Budgets", icon: AnimatedBudgetsIcon },
  { id: "reports", label: "Reports & Backup", shortLabel: "Reports", icon: AnimatedReportsIcon },
];

const SAMPLE_TRANSACTIONS = [
  {
    id: "tx-1",
    merchant: "Freelance Retainer",
    category: "Salary & Income",
    icon: "briefcase",
    color: "#00c878",
    date: "Today",
    amount: "+₹45,000",
    income: true,
  },
  {
    id: "tx-2",
    merchant: "Fresh Market Groceries",
    category: "Food & Dining",
    icon: "utensils",
    color: "#ff7b00",
    date: "Yesterday",
    amount: "-₹2,840",
    income: false,
  },
  {
    id: "tx-3",
    merchant: "City Metro Pass",
    category: "Transport",
    icon: "transport",
    color: "#38bdf8",
    date: "2 days ago",
    amount: "-₹1,200",
    income: false,
  },
] as const;

const SAMPLE_BUDGETS = [
  { name: "Food & Dining", spent: "₹8,160", limit: "₹12,000", pct: 68, color: "#ff7b00" },
  { name: "Shopping", spent: "₹4,200", limit: "₹10,000", pct: 42, color: "#d1ff26" },
] as const;

const SAMPLE_GOALS = [
  { name: "Emergency Fund", saved: "₹1,20,000", target: "₹2,00,000", pct: 60, color: "#9b5de5" },
  { name: "Travel Reserve", saved: "₹35,000", target: "₹50,000", pct: 70, color: "#00c878" },
] as const;

const SAMPLE_CATEGORY_BREAKDOWN = [
  { name: "Food & Dining", pct: 36, amount: "₹13,830", color: "#ff7b00" },
  { name: "Utilities & Rent", pct: 32, amount: "₹12,290", color: "#9b5de5" },
  { name: "Shopping", pct: 18, amount: "₹6,910", color: "#d1ff26" },
  { name: "Transport", pct: 14, amount: "₹5,390", color: "#38bdf8" },
] as const;

export function WorkspacePreview({ compact, onGetStarted, ctaLabel }: WorkspacePreviewProps) {
  const [activeTab, setActiveTab] = useState<PreviewTabId>("overview");
  const prefersReducedMotion = useReducedMotion();
  const tabLayoutId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = PREVIEW_TABS.length;
    let next: number;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      case "ArrowRight":
        next = (index + 1) % count;
        break;
      case "ArrowLeft":
        next = (index + count - 1) % count;
        break;
      default:
        return;
    }
    const tab = PREVIEW_TABS[next];
    if (!tab) return;
    event.preventDefault();
    setActiveTab(tab.id);
    tabRefs.current[next]?.focus();
  }

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : compact
      ? { duration: 0.16 }
      : { type: "spring" as const, bounce: 0.22, duration: 0.38 };

  return (
    <section
      id="preview"
      className={compact ? "mx-auto max-w-xl px-4 py-8" : "mx-auto max-w-7xl px-8 py-24"}
      data-reveal
    >
      {compact ? (
        <div className="mb-4 px-1">
          <h2 className="font-display text-3xl font-medium tracking-tight">
            Explore the dashboard
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">Try the tabs with sample data.</p>
        </div>
      ) : (
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-flux-orange">
              <span className="size-1.5 rounded-full bg-flux-orange" />
              Inside Samriddhi
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">
              See your workspace before you start
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Switch tabs below to preview the real dashboard, budget rings, analytics, and Excel
            exports using sample data.
          </p>
        </div>
      )}

      <div className="relative rounded-[2rem] border border-foreground/15 bg-card/90 p-3 md:p-5 md:shadow-[0_30px_90px_rgba(0,0,0,0.45)] overflow-hidden">
        {!compact && (
          <>
            {/* Ambient corner glow */}
            <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-flux-orange/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-flux-violet/10 blur-3xl" />

            {/* Mock Window Top Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-foreground/10 pb-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-flux-pink/70" />
                  <span className="size-2.5 rounded-full bg-flux-orange/70" />
                  <span className="size-2.5 rounded-full bg-flux-green/70" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-background/70 px-3 py-1.5 text-xs text-muted-foreground">
                  <AnimatedSearchIcon size={13} className="text-flux-orange" />
                  <span>Search transactions...</span>
                  <span className="hidden sm:inline rounded bg-foreground/10 px-1.5 py-0.5 text-[10px] font-semibold text-foreground/70">
                    ⌘K
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-flux-green/30 bg-flux-green/10 px-2.5 py-1 text-[11px] font-medium text-flux-green">
                  <AnimatedWifiOffIcon size={11} />
                  Offline Ready
                </span>
                <span className="rounded-full border border-foreground/10 bg-background/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  Sample Preview
                </span>
              </div>
            </div>
          </>
        )}
        {/* Interactive Tab Switcher */}
        <div className="relative z-10 mb-3 md:mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Preview workspace sections"
            className="inline-grid grid-cols-3 gap-1 rounded-2xl border border-foreground/10 bg-background/80 p-1 w-full sm:w-auto"
          >
            {PREVIEW_TABS.map(({ id, label, shortLabel, icon: Icon }, index) => {
              const active = activeTab === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  role="tab"
                  id={tabLayoutId + "-" + id}
                  aria-controls={tabLayoutId + "-panel"}
                  aria-selected={active}
                  ref={(button) => {
                    tabRefs.current[index] = button;
                  }}
                  tabIndex={active ? 0 : -1}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  whileTap={prefersReducedMotion ? {} : { scale: 0.97 }}
                  onClick={() => setActiveTab(id)}
                  className={`relative flex min-w-0 min-h-11 flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl px-1 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={tabLayoutId}
                      transition={springTransition}
                      className="absolute inset-0 rounded-xl bg-foreground/10 border border-foreground/15"
                    />
                  )}
                  {!compact && (
                    <Icon
                      size={14}
                      className={`relative z-10 shrink-0 ${active ? "text-flux-orange" : ""}`}
                    />
                  )}
                  <span className="relative z-10 text-balance">{compact ? shortLabel : label}</span>
                </motion.button>
              );
            })}
          </div>

          <p className="hidden lg:flex items-center gap-1.5 text-xs text-muted-foreground">
            <AnimatedShieldCheckIcon size={14} className="text-flux-green" />
            100% stored in your browser — zero server sync
          </p>
        </div>

        {/* Preview Stage */}
        <div
          id={tabLayoutId + "-panel"}
          role="tabpanel"
          aria-labelledby={tabLayoutId + "-" + activeTab}
          tabIndex={0}
          className="relative z-10 rounded-2xl border border-foreground/10 bg-background/80 p-2.5 md:p-6 min-h-[340px]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === "overview" && (
              <motion.div
                key="tab-overview"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={springTransition}
                className="space-y-3 md:space-y-5"
              >
                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3.5">
                  {[
                    {
                      label: "Total Balance",
                      value: "₹1,42,850",
                      note: "All-time net balance",
                      icon: AnimatedWalletIcon,
                      accent: "from-flux-orange/20 to-flux-orange/5 text-flux-orange",
                    },
                    {
                      label: "Monthly Income",
                      value: "₹85,000",
                      note: "+12% vs last month",
                      icon: AnimatedTrendingUpIcon,
                      accent: "from-flux-green/20 to-flux-green/5 text-flux-green",
                    },
                    {
                      label: "Monthly Expenses",
                      value: "₹38,420",
                      note: "45.2% of income",
                      icon: AnimatedTrendingDownIcon,
                      accent: "from-flux-pink/20 to-flux-pink/5 text-flux-pink",
                    },
                  ].map(({ label, value, note, icon: Icon, accent }) => (
                    <div
                      key={label}
                      className={`first:col-span-2 md:first:col-span-1 rounded-2xl border border-foreground/10 bg-gradient-to-br ${accent.split(" ").slice(0, 2).join(" ")} p-2.5 min-[375px]:p-3 md:p-4`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                          {compact ? label.replace("Monthly ", "") : label}
                        </span>
                        {!compact && <Icon size={16} className={accent.split(" ")[2]} />}
                      </div>
                      <p className="font-display text-lg md:text-xl lg:text-2xl font-bold text-foreground tabular-nums">
                        {value}
                      </p>
                      {!compact && <p className="text-xs text-muted-foreground mt-1">{note}</p>}
                    </div>
                  ))}
                </div>

                {/* Chart + Recent Transactions */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 md:gap-4">
                  <div className="lg:col-span-3 rounded-2xl border border-foreground/10 bg-card/70 p-3 md:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="font-display text-sm font-semibold">
                        Cash Flow · Last 6 Months
                      </span>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <span className="size-2 rounded-full bg-flux-lime" /> Income
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="size-2 rounded-full bg-flux-pink" /> Expenses
                        </span>
                      </div>
                    </div>
                    <svg
                      viewBox="0 0 360 110"
                      className="w-full h-auto md:h-32 overflow-visible"
                      role="img"
                      aria-label="Sample 6-month income vs expense cash flow chart"
                    >
                      <defs>
                        <linearGradient id="previewIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#d1ff26" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#d1ff26" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="previewExpenseGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ff33a1" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#ff33a1" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 78 C55 62, 105 46, 165 50 C225 54, 285 26, 360 18 L360 108 L0 108 Z"
                        fill="url(#previewIncomeGrad)"
                      />
                      <path
                        d="M0 78 C55 62, 105 46, 165 50 C225 54, 285 26, 360 18"
                        fill="none"
                        stroke="#d1ff26"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M0 92 C60 88, 115 74, 175 80 C235 86, 290 68, 360 64 L360 108 L0 108 Z"
                        fill="url(#previewExpenseGrad)"
                      />
                      <path
                        d="M0 92 C60 88, 115 74, 175 80 C235 86, 290 68, 360 64"
                        fill="none"
                        stroke="#ff33a1"
                        strokeWidth="2.5"
                      />
                    </svg>
                    <div className="flex justify-between text-[10px] text-muted-foreground pt-1 tabular-nums">
                      <span>Jul</span>
                      <span>Aug</span>
                      <span>Sep</span>
                      <span>Oct</span>
                      <span>Nov</span>
                      <span>Dec</span>
                    </div>
                  </div>

                  <details
                    open={!compact}
                    className="lg:col-span-2 rounded-2xl border border-foreground/10 bg-card/70 px-3 md:px-4 md:py-4 space-y-2.5 open:pb-3"
                  >
                    <summary className="font-display text-sm font-semibold cursor-pointer py-3 md:py-0">
                      Recent Activity
                    </summary>
                    {SAMPLE_TRANSACTIONS.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background/60 px-2 sm:px-3 py-2 border border-foreground/5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-[1_1_7rem]">
                          <div
                            className="size-8 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${tx.color}22`, color: tx.color }}
                          >
                            <CategoryIcon icon={tx.icon} name={tx.category} size={15} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">
                              {tx.merchant}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {tx.category} · {tx.date}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-semibold tabular-nums shrink-0 ${
                            tx.income ? "text-flux-green" : "text-flux-pink"
                          }`}
                        >
                          {tx.amount}
                        </span>
                      </div>
                    ))}
                  </details>
                </div>
              </motion.div>
            )}

            {activeTab === "budgets" && (
              <motion.div
                key="tab-budgets"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={springTransition}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {/* Budget Rings */}
                <div className="rounded-2xl border border-foreground/10 bg-card/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold">Monthly Budgets</span>
                    <span className="text-[11px] text-flux-lime font-medium">On Track</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SAMPLE_BUDGETS.map((b) => {
                      const r = 30;
                      const c = 2 * Math.PI * r;
                      return (
                        <div
                          key={b.name}
                          className="rounded-xl border border-foreground/10 bg-background/60 p-3 flex items-center gap-3"
                        >
                          <div className="relative size-16 shrink-0">
                            <svg className="size-16 -rotate-90" viewBox="0 0 72 72">
                              <circle
                                cx="36"
                                cy="36"
                                r={r}
                                fill="none"
                                stroke="rgba(255,255,255,0.08)"
                                strokeWidth="6"
                              />
                              <circle
                                cx="36"
                                cy="36"
                                r={r}
                                fill="none"
                                stroke={b.color}
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={c}
                                strokeDashoffset={c - (b.pct / 100) * c}
                              />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums">
                              {b.pct}%
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{b.name}</p>
                            <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                              {b.spent} / {b.limit}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Savings Goals */}
                <div className="rounded-2xl border border-foreground/10 bg-card/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold flex items-center gap-1.5">
                      <AnimatedGoalsIcon size={15} className="text-flux-violet" /> Savings Goals
                    </span>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      ₹1,55,000 saved
                    </span>
                  </div>
                  <div className="space-y-3">
                    {SAMPLE_GOALS.map((g) => (
                      <div
                        key={g.name}
                        className="rounded-xl border border-foreground/10 bg-background/60 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-x-2 text-xs mb-2">
                          <span className="font-medium text-foreground">{g.name}</span>
                          <span className="text-muted-foreground tabular-nums">
                            {g.saved} / {g.target}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-foreground/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${g.pct}%`, backgroundColor: g.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "reports" && (
              <motion.div
                key="tab-reports"
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={springTransition}
                className="grid grid-cols-1 md:grid-cols-5 gap-4"
              >
                <div className="md:col-span-3 rounded-2xl border border-foreground/10 bg-card/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold">Spending by Category</span>
                    <span className="rounded-full bg-flux-green/15 px-2.5 py-0.5 text-[11px] font-semibold text-flux-green tabular-nums">
                      Savings Rate: 54.8%
                    </span>
                  </div>
                  <div className="space-y-3 pt-1">
                    {SAMPLE_CATEGORY_BREAKDOWN.map((cat) => (
                      <div key={cat.name}>
                        <div className="flex flex-wrap items-center justify-between gap-x-1 text-xs mb-1">
                          <span className="text-foreground font-medium">{cat.name}</span>
                          <span className="text-muted-foreground tabular-nums">
                            {cat.amount} ({cat.pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-foreground/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${cat.pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2 rounded-2xl border border-flux-lime/25 bg-flux-lime/[0.06] p-4 flex flex-col justify-between gap-4">
                  <div>
                    <div className="size-10 rounded-xl bg-flux-lime/15 flex items-center justify-center text-flux-lime mb-3">
                      <AnimatedSpreadsheetIcon size={20} />
                    </div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      1-Click Excel Backup
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Export all Transactions, Budgets, Categories, Recurring Expenses, and Savings
                      Goals into one organized `.xlsx` workbook anytime.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["Transactions", "Budgets", "Categories", "Goals", "Recurring"].map(
                      (sheet) => (
                        <span
                          key={sheet}
                          className="rounded-md border border-foreground/10 bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {sheet}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom CTA Strip */}
        <div className="relative z-10 mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="hidden md:block text-xs text-muted-foreground">
            No bank sync required · Start with your own numbers in seconds.
          </p>
          <button
            type="button"
            onClick={onGetStarted}
            className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-flux-orange px-5 py-2.5 text-sm font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors cursor-pointer self-start sm:self-auto"
          >
            {ctaLabel}
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}

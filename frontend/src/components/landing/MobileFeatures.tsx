import { ArrowUpRight, ChartNoAxesCombined, ListFilter, PiggyBank, Wallet } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    title: "Transactions",
    text: "Log money in and out",
    icon: Wallet,
    to: "/dashboard/transactions",
    color: "bg-flux-orange",
  },
  {
    title: "Budgets",
    text: "Set spending limits",
    icon: ListFilter,
    to: "/dashboard/budgets",
    color: "bg-flux-lime",
  },
  {
    title: "Savings",
    text: "Track each goal",
    icon: PiggyBank,
    to: "/dashboard/savings",
    color: "bg-flux-pink",
  },
  {
    title: "Reports",
    text: "See monthly trends",
    icon: ChartNoAxesCombined,
    to: "/dashboard/reports",
    color: "bg-flux-green",
  },
];

export function MobileFeatures() {
  return (
    <section
      id="features"
      aria-labelledby="capabilities"
      className="mx-auto max-w-xl px-5 py-10"
      data-reveal
    >
      <h2
        id="capabilities"
        className="font-display text-3xl font-medium tracking-tight scroll-mt-6"
      >
        Your money, at a glance
      </h2>
      <p id="platform" className="mt-3 text-sm text-muted-foreground leading-relaxed">
        Your financial records stay in this browser. No bank connection needed.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {features.map(({ title, text, icon: Icon, to, color }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col rounded-3xl p-3.5 min-[375px]:p-4 text-black transition-transform active:scale-[0.98] ${color}`}
          >
            <div className="mb-5 flex items-center justify-between" aria-hidden="true">
              <Icon size={21} />
              <ArrowUpRight size={17} />
            </div>
            <h3 className="font-display font-semibold text-base min-[375px]:text-lg tracking-tight">
              {title}
            </h3>
            <span className="mt-1 text-xs leading-snug text-black/80">{text}</span>
          </Link>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
        {(
          [
            ["Recurring bills", "/dashboard/recurring"],
            ["Categories", "/dashboard/categories"],
            ["Backups", "/dashboard/profile"],
          ] as const
        ).map(([title, to]) => (
          <Link
            key={title}
            to={to}
            className="inline-flex min-h-11 items-center gap-1 hover:text-foreground"
          >
            {title}
            <ArrowUpRight aria-hidden size={14} />
          </Link>
        ))}
      </div>
    </section>
  );
}

import { ArrowUpRight } from "lucide-react";
import { AnimatedDownloadIcon } from "@/components/icons/AnimatedIcons";
import { Link } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { openInstallGuide } from "@/hooks/usePwa";

const LANDING_FAQS = [
  {
    id: "faq-0",
    question: "Is my financial data sent to any server or cloud?",
    answer:
      "Your financial records stay in your browser's localStorage. Optional Firebase sign-in keeps accounts separate on this device without syncing your finances.",
  },
  {
    id: "faq-1",
    question: "Do I need to link my bank account or cards?",
    answer:
      "No. Samriddhi is designed for intentional, manual financial record-keeping. You stay in complete control without ever sharing banking credentials, OTPs, or card numbers.",
  },
  {
    id: "faq-2",
    question: "Does Samriddhi work offline without internet?",
    answer:
      "Yes. Samriddhi is an installable Progressive Web App (PWA). Once opened or installed on your phone or desktop, all workspace views load and save changes locally even with zero connectivity.",
    showInstallLink: true,
  },
  {
    id: "faq-3",
    question: "How do I back up my data if I clear browser storage?",
    answer:
      "Open Profile Settings anytime and click Download My Data to export a multi-sheet Excel (.xlsx) workbook containing your Transactions, Budgets, Categories, Savings Goals, and Recurring Expenses.",
  },
  {
    id: "faq-4",
    question: "Can I use Samriddhi on both mobile and desktop?",
    answer:
      "Yes. The layout adapts across desktop, tablet, and mobile screens, and can be installed on Android, iPhone/iPad (Safari), and Desktop. Because records stay locally per device, use Excel exports to keep backups.",
  },
] as const;

export function LandingFaqSection({ compact }: { compact: boolean }) {
  return (
    <section
      id="faq"
      className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-24 border-t border-foreground/10"
      data-reveal
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-10 lg:gap-12 items-start">
        {/* Left Intro */}
        <div className="lg:col-span-5 space-y-5">
          {!compact && (
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-flux-orange">
              <span className="size-1.5 rounded-full bg-flux-orange" />
              Common Questions
            </p>
          )}

          <h2 className="font-display text-3xl font-medium tracking-tight sm:text-5xl">
            {compact ? "Common questions" : "Everything you need to know"}
          </h2>

          {!compact && (
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-md">
              Clear answers about browser-only privacy, offline PWA installation, and exporting
              backups of your personal records.
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/help-center"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/15 bg-card px-4 py-2.5 text-xs sm:text-sm font-medium text-foreground hover:border-flux-orange/50 transition-colors"
            >
              Visit Help Center
              <ArrowUpRight className="size-4 text-flux-orange transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            {!compact && (
              <button
                type="button"
                onClick={openInstallGuide}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/10 bg-background px-4 py-2.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground hover:border-foreground/25 transition-colors cursor-pointer"
              >
                <AnimatedDownloadIcon size={14} className="text-flux-orange" />
                Install Guide
              </button>
            )}
          </div>
        </div>

        {/* Right Accordion */}
        <div className="lg:col-span-7">
          <Accordion
            type="single"
            collapsible
            defaultValue="faq-0"
            className="rounded-[1.75rem] border border-foreground/10 bg-card/80 px-5 sm:px-7 divide-y divide-foreground/10"
          >
            {LANDING_FAQS.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} className="border-b-0 py-1">
                <AccordionTrigger className="py-4 md:py-5 text-base sm:text-lg font-display font-medium text-foreground hover:no-underline hover:text-flux-orange transition-colors [&[data-state=open]]:text-flux-orange">
                  <span className="pr-4">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground pb-5">
                  <p>{faq.answer}</p>
                  {"showInstallLink" in faq && faq.showInstallLink && (
                    <button
                      type="button"
                      onClick={openInstallGuide}
                      className="mt-3 min-h-11 inline-flex items-center gap-1.5 text-xs font-semibold text-flux-orange hover:underline cursor-pointer"
                    >
                      <AnimatedDownloadIcon size={13} /> Open Install Guide
                    </button>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}

import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlignLeft, ArrowLeft, FileText, Shield } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { LEGAL_LAST_UPDATED, LEGAL_POLICY_VERSION, useLegalConsent } from "@/lib/consent";
import "./LegalDocument.css";

interface LegalDocumentProps {
  policy: "privacy" | "terms";
  children: ReactNode;
}

export default function LegalDocument({ policy, children }: LegalDocumentProps) {
  const privacy = policy === "privacy";
  const Icon = privacy ? Shield : FileText;
  const [leftAligned, setLeftAligned] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { hasConsented } = useLegalConsent();
  const { state } = useLocation();
  const from = (state as { from?: string } | null)?.from;
  const returnTo = typeof from === "string" ? from : "/";
  const returnLabel = hasConsented
    ? returnTo === "/"
      ? "Back to Home"
      : "Go back"
    : "Back to Consent Prompt";

  return (
    <main
      lang="en"
      className="legal-document relative isolate min-h-screen bg-background text-foreground"
      data-policy={policy}
    >
      <div aria-hidden="true" className="legal-glow pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12 lg:py-16">
        <nav
          aria-label="Legal pages"
          className="mb-8 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-sm font-medium sm:mb-12"
        >
          <Link
            to={returnTo}
            className="inline-flex items-center gap-2 py-2 text-white/75 hover:text-white"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {returnLabel}
          </Link>
          <Link
            to={privacy ? "/terms-and-conditions" : "/privacy-policy"}
            state={{ from: returnTo }}
            className="py-2 text-[var(--legal-accent)] underline-offset-4 hover:underline"
          >
            {privacy ? "Read Terms & Conditions" : "Read Privacy Policy"}{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </nav>

        <motion.article
          aria-labelledby="legal-title"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <header className="mb-6 space-y-5 sm:mb-8">
            <div className="flex items-center gap-3 sm:gap-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5 text-[var(--legal-accent)] sm:size-16">
                <Icon className="size-6 sm:size-8" aria-hidden="true" />
              </span>
              <h1
                id="legal-title"
                className="font-display text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
              >
                {privacy ? "Privacy Policy" : "Terms & Conditions"}
              </h1>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-sm text-white/70">
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>Updated {LEGAL_LAST_UPDATED}</span>
                <span>Version {LEGAL_POLICY_VERSION}</span>
              </div>
              <button
                type="button"
                aria-pressed={leftAligned}
                onClick={() => setLeftAligned((current) => !current)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-4 hover:bg-white/5 aria-pressed:border-current aria-pressed:text-[var(--legal-accent)]"
              >
                <AlignLeft size={15} aria-hidden="true" />
                Left align
              </button>
            </div>
          </header>

          <div className="legal-copy" data-left-aligned={leftAligned}>
            {children}
          </div>
        </motion.article>

        <Link
          to={returnTo}
          className="mt-8 inline-flex items-center gap-2 py-2 text-sm font-medium text-white/75 hover:text-white"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {returnLabel}
        </Link>
      </div>
    </main>
  );
}

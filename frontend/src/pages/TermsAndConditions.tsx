import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { LEGAL_LAST_UPDATED, LEGAL_POLICY_VERSION, useLegalConsent } from "@/lib/consent";
import { SAMRIDDHI_GITHUB_URL } from "@/components/OpenSourceBadge";

export default function TermsAndConditions() {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const { hasConsented } = useLegalConsent();
  const fromState = (location.state as { from?: string } | null)?.from;
  const returnTo = typeof fromState === "string" ? fromState : "/";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center selection:bg-flux-violet/30">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-foreground) 1px,transparent 1px),linear-gradient(90deg,var(--color-foreground) 1px,transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-flux-violet/10 blur-[150px] pointer-events-none mix-blend-screen" />
      </div>

      <div className="w-full max-w-4xl px-6 py-12 lg:py-20 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to={returnTo}
            className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors"
          >
            <ArrowLeft size={16} />
            <span>{hasConsented ? "Back to Home" : "Back to Consent Prompt"}</span>
          </Link>

          <Link
            to="/privacy-policy"
            state={{ from: returnTo }}
            className="text-xs sm:text-sm font-medium text-flux-violet hover:underline underline-offset-4"
          >
            Read Privacy Policy →
          </Link>
        </div>

        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="flex items-center gap-4 border-b border-white/10 pb-8">
            <div className="size-16 rounded-2xl bg-gradient-to-br from-flux-violet/20 to-flux-pink/20 flex items-center justify-center border border-white/10 shrink-0">
              <FileText className="text-flux-violet" size={32} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                Terms and Conditions
              </h1>
              <p className="text-white/50 mt-2 text-sm md:text-base">
                Last updated: {LEGAL_LAST_UPDATED} · Version {LEGAL_POLICY_VERSION}
              </p>
            </div>
          </div>

          <div className="prose prose-invert max-w-none text-white/75 space-y-6">
            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                1. Acceptance of Terms
              </h2>
              <p className="leading-relaxed">
                By accepting the first-time consent prompt and accessing or installing Samriddhi,
                you agree to these Terms and Conditions and our{" "}
                <Link to="/privacy-policy" className="text-flux-violet hover:underline">
                  Privacy Policy
                </Link>
                . If you do not accept these terms, you should not access the interactive workspace.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                2. Service Description &amp; Progressive Web App (PWA) Usage
              </h2>
              <p className="leading-relaxed">
                Samriddhi is a free, open-source personal financial note-taking application and
                installable Progressive Web App (PWA). Features—including manual income/expense
                tracking, budgets, recurring bills, savings goals, 12-month charts, and offline
                Service Worker caching—execute locally inside your browser without cloud sync,
                uptime guarantees, or bank account connections.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                3. Open-Source License &amp; Usage Rights (GNU GPL-3.0)
              </h2>
              <p className="leading-relaxed mb-2">
                Samriddhi&apos;s source code is published under the{" "}
                <strong>GNU General Public License v3.0 (GPL-3.0)</strong> at{" "}
                <a
                  href={SAMRIDDHI_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-flux-violet hover:underline break-all"
                >
                  {SAMRIDDHI_GITHUB_URL}
                </a>
                . Subject to GPL-3.0 terms, you are free to:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-white/65">
                <li>Use, inspect, fork, modify, and self-host the software for personal use.</li>
                <li>
                  Redistribute copies or derivative works, provided you preserve copyright notices,
                  disclose source code, and license modifications under GPL-3.0.
                </li>
              </ul>
              <p className="leading-relaxed mt-3 text-white/65">
                External services linked from the app (such as GitHub Issues or your email client
                for opt-in feedback) are governed by their respective third-party terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                4. Data Responsibility, Cache &amp; Backups
              </h2>
              <p className="leading-relaxed">
                Because Samriddhi stores all entries exclusively in your device&apos;s{" "}
                <code>localStorage</code> and caches application files via PWA Service Workers,{" "}
                <strong>you are solely responsible for maintaining backups</strong>. Clearing site
                storage, uninstalling the PWA, switching devices, or using ephemeral browser
                sessions can permanently erase unbacked records. Use the Excel (<code>.xlsx</code>)
                export feature in Profile Settings regularly.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                5. No Financial, Tax, or Legal Advice
              </h2>
              <p className="leading-relaxed">
                Samriddhi is intended solely for manual personal organization and record-keeping. It
                does not provide financial, investment, tax, legal, or accounting advice, and is
                provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without
                warranties of any kind, express or implied.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                6. Limitation of Liability &amp; Updates
              </h2>
              <p className="leading-relaxed">
                To the maximum extent permitted by applicable law, in no event shall Samriddhi, its
                maintainers, or contributors be liable for any direct, indirect, incidental, or
                consequential damages (including data loss or service interruption) arising from
                your use of or inability to use the application or its offline cache. Material
                revisions to these Terms will update the version date (
                <code>{LEGAL_POLICY_VERSION}</code>) and require fresh confirmation.
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

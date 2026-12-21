import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { LEGAL_LAST_UPDATED, LEGAL_POLICY_VERSION, useLegalConsent } from "@/lib/consent";

export default function PrivacyPolicy() {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const { hasConsented } = useLegalConsent();
  const fromState = (location.state as { from?: string } | null)?.from;
  const returnTo = typeof fromState === "string" ? fromState : "/";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center selection:bg-flux-orange/30">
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
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-flux-orange/10 blur-[150px] pointer-events-none mix-blend-screen" />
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
            to="/terms-and-conditions"
            state={{ from: returnTo }}
            className="text-xs sm:text-sm font-medium text-flux-orange hover:underline underline-offset-4"
          >
            Read Terms &amp; Conditions →
          </Link>
        </div>

        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="flex items-center gap-4 border-b border-white/10 pb-8">
            <div className="size-16 rounded-2xl bg-gradient-to-tr from-flux-orange/20 to-flux-pink/20 flex items-center justify-center border border-white/10 shrink-0">
              <Shield className="text-flux-orange" size={32} />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                Privacy Policy
              </h1>
              <p className="text-white/50 mt-2 text-sm md:text-base">
                Last updated: {LEGAL_LAST_UPDATED} · Version {LEGAL_POLICY_VERSION}
              </p>
            </div>
          </div>

          <div className="prose prose-invert prose-orange max-w-none text-white/75 space-y-6">
            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                1. Local-First Privacy Architecture
              </h2>
              <p className="leading-relaxed">
                Samriddhi is a <strong>privacy-first, browser-local personal finance tool</strong>.
                Your income records, expenses, budgets, categories, recurring bills, and savings
                goals stay in this browser. Samriddhi does not connect to banks or upload financial
                records.
              </p>
              <p className="mt-3 leading-relaxed">
                Optional sign-in uses Google Firebase Authentication to process your email and
                password or Google identity and persist your session in this browser. Guests can
                continue without a Firebase account. Each account has a separate local workspace.
                Signing out leaves records on this device. Anyone with access to browser storage may
                be able to read them. Resetting a local profile does not delete a Firebase account.
              </p>
              <p className="mt-3 leading-relaxed">
                If you enable push notifications, Firebase Cloud Messaging and your browser’s push
                service deliver alerts. Firestore stores a device token and update time under your
                account. This browser stores the registration preference. No financial entries are
                uploaded for push. Turn notifications off in Profile Settings. Signing out also
                attempts to unregister this browser.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                2. Data Stored Locally on Your Device (localStorage)
              </h2>
              <p className="leading-relaxed mb-2">
                To keep your workspace persistent across refreshes and offline sessions, Samriddhi
                stores the following strictly inside your browser&apos;s <code>localStorage</code>:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-white/65">
                <li>
                  Your profile display preferences (name, currency preference, monthly income goal,
                  and avatar selection).
                </li>
                <li>
                  Your financial notes: transactions, budgets, custom categories, recurring bills,
                  savings goals, and local in-app notifications.
                </li>
                <li>
                  Lightweight UI preference flags such as your Terms/Privacy consent timestamp (
                  <code>samriddhi_legal_consent</code>), guided tour completion state, and PWA
                  install-banner snooze state.
                </li>
              </ul>
              <p className="leading-relaxed mt-3 text-white/65">
                You remain the sole controller of this data. Clearing browser site data, using
                Incognito/Private mode, or uninstalling the browser permanently erases local records
                unless you download a backup first.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                3. Progressive Web App (PWA) Caching &amp; Offline Storage
              </h2>
              <p className="leading-relaxed">
                When installed or accessed as a Progressive Web App (PWA), Samriddhi registers a
                Workbox Service Worker that stores static application assets (HTML, JavaScript, CSS,
                manifest, icons, and fonts) inside Browser Cache Storage so the workspace loads
                reliably offline. Cached app files never transmit, index, or synchronize your
                financial records to any external server.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                4. Optional Analytics, Diagnostics &amp; Hosting Logs
              </h2>
              <p className="leading-relaxed mb-2">
                Samriddhi includes{" "}
                <strong>zero behavioral analytics, ad pixels, or tracking cookies</strong> by
                default. Optional diagnostics occur strictly on your explicit action:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-white/65">
                <li>
                  <strong>Opt-In Feedback Diagnostics:</strong> When using the Feedback form,
                  attaching technical context (current route and viewport size) is optional via an
                  explicit toggle and never includes your financial entries. Submitting feedback
                  opens a pre-filled GitHub Issue, email draft, or clipboard copy that only sends if
                  you confirm submission.
                </li>
                <li>
                  <strong>Static Web Hosting:</strong> Static asset delivery (such as Vercel Edge
                  Network) may temporarily process standard HTTP request metadata (IP address and
                  User-Agent) strictly for security, routing, and DDoS mitigation.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                5. Data Portability, Control &amp; Erasure
              </h2>
              <p className="leading-relaxed">
                Because Samriddhi does not store your records on remote servers, you have immediate
                portability and deletion control at any time: export all records to a multi-sheet
                Excel (<code>.xlsx</code>) workbook or wipe your workspace under{" "}
                <strong>Profile Settings</strong>.
              </p>
            </section>

            <section>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-3">
                6. Open-Source Transparency &amp; Policy Updates
              </h2>
              <p className="leading-relaxed">
                Samriddhi&apos;s source code is publicly auditable under the GNU GPL-3.0 license on
                GitHub. Material updates to this Privacy Policy will increment the version number (
                <code>{LEGAL_POLICY_VERSION}</code>) and may require re-confirmation before
                dashboard access. Questions can be submitted through{" "}
                <Link to="/contact-us" className="text-flux-orange hover:underline">
                  Contact Us
                </Link>
                .
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

import { type ReactNode, useEffect, useId, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ExternalLink, FileText, Lock, Shield, ShieldCheck } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { LEGAL_LAST_UPDATED, shouldBypassConsentGate, useLegalConsent } from "@/lib/consent";

/**
 * Global first-time visitor gate: renders a non-dismissible consent modal across
 * app routes until the user explicitly reviews and accepts the Privacy Policy and Terms.
 * Legal & support pages bypass the overlay so the user can read them before consenting.
 */
export function ConsentGate() {
  const location = useLocation();
  const { hasConsented, acceptTerms } = useLegalConsent();
  const [checked, setChecked] = useState(false);
  const checkboxId = useId();
  const prefersReducedMotion = useReducedMotion();

  const shouldShowModal = !hasConsented && !shouldBypassConsentGate(location.pathname);

  useEffect(() => {
    if (!shouldShowModal) {
      setChecked(false);
    }
  }, [shouldShowModal]);

  if (!shouldShowModal) return null;

  return (
    <DialogPrimitive.Root open modal>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-md" />
        <DialogPrimitive.Content
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          aria-describedby="consent-gate-description"
          className="fixed left-1/2 top-1/2 z-[150] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/15 bg-[#12100e]/95 p-6 sm:p-7 text-white shadow-[0_28px_90px_rgba(0,0,0,0.75)] outline-none max-h-[90dvh] overflow-y-auto scrollbar-hide"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: "easeOut" }}
            className="space-y-5"
          >
            <div className="flex items-start gap-3.5">
              <div className="size-12 shrink-0 rounded-2xl border border-flux-orange/30 bg-flux-orange/15 flex items-center justify-center text-flux-orange">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-white/75 mb-1.5">
                  Updated {LEGAL_LAST_UPDATED}
                </span>
                <DialogPrimitive.Title className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
                  Privacy &amp; Terms Agreement
                </DialogPrimitive.Title>
              </div>
            </div>

            <DialogPrimitive.Description
              id="consent-gate-description"
              className="text-sm leading-relaxed text-white/70"
            >
              Before entering Samriddhi, please confirm that you have reviewed how this local-first
              web app handles offline storage and open-source usage:
            </DialogPrimitive.Description>

            <ul className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs sm:text-[13px] text-white/75 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 rounded-full bg-flux-orange shrink-0" />
                <span>
                  <strong className="text-white">Browser-Local Data:</strong> Financial records live
                  strictly in your device&apos;s{" "}
                  <code className="text-flux-orange">localStorage</code>. Optional sign-in uses
                  Firebase Authentication. Guest access requires no account.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 rounded-full bg-flux-violet shrink-0" />
                <span>
                  <strong className="text-white">Offline PWA Cache:</strong> Service Worker caches
                  app assets locally for offline access; behavioral tracking stays off by default.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 rounded-full bg-flux-green shrink-0" />
                <span>
                  <strong className="text-white">Open-Source License (GPL-3.0):</strong> Provided
                  &ldquo;as is&rdquo; for personal record-keeping; export periodic{" "}
                  <code>.xlsx</code> backups.
                </span>
              </li>
            </ul>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                to="/terms-and-conditions"
                state={{ from: location.pathname }}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-white/90 hover:border-flux-violet/50 hover:bg-white/[0.08] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="size-3.5 text-flux-violet" />
                  Terms &amp; Conditions
                </span>
                <ExternalLink className="size-3.5 text-white/45" />
              </Link>
              <Link
                to="/privacy-policy"
                state={{ from: location.pathname }}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-white/90 hover:border-flux-orange/50 hover:bg-white/[0.08] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Shield className="size-3.5 text-flux-orange" />
                  Privacy Policy
                </span>
                <ExternalLink className="size-3.5 text-white/45" />
              </Link>
            </div>

            <label
              htmlFor={checkboxId}
              className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 cursor-pointer hover:border-flux-orange/40 transition-colors select-none"
            >
              <Checkbox
                id={checkboxId}
                checked={checked}
                onCheckedChange={(value) => setChecked(value === true)}
                className="mt-0.5 border-white/35 data-[state=checked]:bg-flux-orange data-[state=checked]:border-flux-orange data-[state=checked]:text-black"
              />
              <span className="text-xs sm:text-[13px] leading-snug text-white/85">
                I have read and agree to Samriddhi&apos;s updated{" "}
                <strong className="text-white">Terms &amp; Conditions</strong> and{" "}
                <strong className="text-white">Privacy Policy</strong> ({LEGAL_LAST_UPDATED}).
              </span>
            </label>

            <button
              type="button"
              disabled={!checked}
              onClick={acceptTerms}
              className="w-full rounded-2xl bg-flux-orange px-5 py-3.5 text-sm font-semibold text-black inline-flex items-center justify-center gap-2 transition-all hover:bg-flux-orange/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Accept &amp; Continue
              <ArrowRight className="size-4" />
            </button>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * Prevents mounting or interacting with main dashboard views until legal consent is accepted.
 */
export function RequireConsent({ children }: { children: ReactNode }) {
  const { hasConsented } = useLegalConsent();

  if (!hasConsented) {
    return (
      <div
        aria-busy="true"
        className="min-h-screen bg-background text-foreground flex items-center justify-center p-6"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-foreground/10 bg-card px-5 py-3.5 text-sm text-muted-foreground">
          <Lock className="size-4 text-flux-orange shrink-0" />
          <span>Please accept the Terms &amp; Privacy Policy to access the dashboard.</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

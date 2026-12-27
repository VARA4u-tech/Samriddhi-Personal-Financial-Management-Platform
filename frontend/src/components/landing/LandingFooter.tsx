import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight, LifeBuoy, Mail, PanelsTopLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import { BrandMark, MagneticLink } from "@/components/Navigation";
import { GitHubMark, GitHubStarPill, SAMRIDDHI_GITHUB_URL } from "@/components/OpenSourceBadge";

const communityLinks = [
  { label: "GitHub", href: SAMRIDDHI_GITHUB_URL, external: true, desktopOnly: true },
  { label: "Report Issue", href: `${SAMRIDDHI_GITHUB_URL}/issues`, external: true },
  { label: "Email Team", href: "mailto:hello@samriddhi.app", external: false },
];

function FooterGroup({
  compact,
  title,
  summary,
  icon,
  className,
  delay,
  children,
}: {
  compact: boolean;
  title: string;
  summary: string;
  icon: ReactNode;
  className: string;
  delay: string;
  children: ReactNode;
}) {
  if (compact) {
    return (
      <details className={`group/links col-span-2 px-5 text-primary-foreground ${className}`}>
        <summary className="font-display flex min-h-14 cursor-pointer list-none items-center gap-3 text-lg font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
          {icon}
          {summary}
          <Plus
            aria-hidden
            className="ml-auto size-5 motion-safe:transition-transform group-open/links:rotate-45"
          />
        </summary>
        <div className="border-t border-black/15 py-2">{children}</div>
      </details>
    );
  }

  return (
    <div
      className={`flux-float flex flex-col justify-between p-6 text-primary-foreground lg:min-h-[200px] ${className}`}
      style={{ animationDelay: delay }}
    >
      <span className="font-display text-7xl lg:text-[clamp(3rem,5vw,6rem)] font-semibold leading-none">
        {title}
      </span>
      <div>{children}</div>
    </div>
  );
}

export function LandingFooter({
  onboarded,
  compact,
  onGetStarted,
}: {
  onboarded: boolean;
  compact: boolean;
  onGetStarted: () => void;
}) {
  const [email, setEmail] = useState("");
  const startLabel = onboarded ? "Go to Dashboard" : "Get Started Free";
  const compactLinks = "grid grid-cols-2 gap-x-3 font-display text-sm font-medium";
  return (
    <footer
      id="contact"
      className="landing-footer p-2 pt-0 sm:p-3"
      data-reveal={compact ? undefined : ""}
    >
      <div className={compact ? "mx-auto max-w-xl" : "w-full h-full"}>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-12 sm:gap-3">
          {/* Main CTA — big orange block */}
          {compact ? (
            <div className="relative col-span-2 overflow-hidden rounded-t-[2.5rem] rounded-b-2xl bg-flux-orange p-5 text-primary-foreground">
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(circle_at_81%_30%,var(--color-flux-sand)_0_9%,transparent_9.5%),linear-gradient(135deg,transparent_0_61%,var(--color-flux-violet)_61%_76%,transparent_76%)]"
              />
              <h2 className="relative font-display text-[clamp(2rem,10vw,3rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                Start your
                <br />
                <em className="font-normal">journey</em>
              </h2>
              <div className="relative mt-4 flex flex-wrap gap-2 font-display text-sm font-semibold">
                <button
                  onClick={onGetStarted}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary-foreground px-3 text-flux-orange"
                >
                  {startLabel}
                  <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                </button>
                <a
                  href="mailto:hello@samriddhi.app"
                  aria-label="Email us at hello@samriddhi.app"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-flux-sand min-[360px]:px-4"
                >
                  <Mail aria-hidden className="size-4" />
                  <span className="hidden min-[360px]:inline">Email us</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="relative col-span-2 lg:col-span-7 min-h-[280px] overflow-hidden rounded-b-[1.5rem] rounded-t-[4rem] sm:rounded-t-[8rem] bg-flux-orange p-6 sm:p-8 text-primary-foreground lg:min-h-[360px]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_80%,var(--color-flux-sand)_0_8%,transparent_8.5%),linear-gradient(140deg,transparent_0_55%,var(--color-flux-violet)_55%_70%,transparent_70%)] opacity-70" />
              <div className="relative flex h-full flex-col justify-between">
                <p className="font-display flex items-center gap-3 text-xs uppercase tracking-[0.22em]">
                  <span className="size-1.5 rounded-full bg-primary-foreground/60" />
                  Ready to take control?
                </p>
                <div>
                  <a
                    href="mailto:hello@samriddhi.app"
                    className="group block font-display text-[clamp(2rem,8vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.05em] hover:opacity-80 transition-opacity"
                  >
                    Start your
                    <br />
                    <em className="font-normal">journey</em>
                    <ArrowUpRight className="ml-2 inline size-[0.5em] -translate-y-1 align-top transition-transform group-hover:translate-x-2 group-hover:-translate-y-3" />
                  </a>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      onClick={onGetStarted}
                      className="font-display rounded-full bg-primary-foreground px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-bold text-flux-orange shadow-lg shadow-black/10 transition-transform hover:scale-105 active:scale-95"
                    >
                      {startLabel}
                    </button>
                    <MagneticLink
                      href="mailto:hello@samriddhi.app"
                      className="font-display max-w-full rounded-full border border-primary-foreground/40 px-4 sm:px-8 py-3 sm:py-4 text-sm sm:text-base font-medium transition-colors hover:bg-primary-foreground/10"
                    >
                      hello@samriddhi.app
                    </MagneticLink>
                  </div>
                </div>
                <span className="font-display text-xs uppercase tracking-[0.2em] opacity-70">
                  Personal Finance Notes
                </span>
              </div>
            </div>
          )}

          {/* Sitemap — pink block */}
          <FooterGroup
            compact={compact}
            title="Site"
            summary="Explore"
            icon={<PanelsTopLeft aria-hidden className="size-5" />}
            className="rounded-tr-xl rounded-bl-xl rounded-tl-[3rem] rounded-br-[3rem] bg-flux-pink lg:col-span-2"
            delay="-0.5s"
          >
            {!compact && (
              <p className="font-display mb-2 sm:mb-3 text-xs uppercase tracking-[0.2em] opacity-60">
                Sitemap
              </p>
            )}
            <ul className={compact ? compactLinks : "space-y-1.5 font-display text-sm font-medium"}>
              {[
                ["Preview", "#preview"],
                ["How It Works", "#how-it-works"],
                ["Capabilities", "#capabilities"],
                ["Modules", "#features"],
                ["Install App", "#install-app"],
                ["FAQ", "#faq"],
              ].map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="hover:underline underline-offset-2">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </FooterGroup>

          {/* Community / Links — lime block */}
          <FooterGroup
            compact={compact}
            title="Links"
            summary="Community"
            icon={<GitHubMark className="size-5" />}
            className="rounded-tl-xl rounded-br-xl rounded-tr-[3rem] rounded-bl-[3rem] bg-flux-lime lg:col-span-3"
            delay="-1.5s"
          >
            {!compact && (
              <>
                <p className="font-display mb-1.5 text-xs uppercase tracking-[0.2em] opacity-75">
                  Open Source
                </p>
                <p className="mb-2.5 text-xs leading-snug opacity-80">
                  Enjoying the app? Star or fork on GitHub to support it.
                </p>
              </>
            )}
            <GitHubStarPill className="mb-2 md:mb-3 border-black/20 bg-black text-white hover:border-black hover:bg-black/85 hover:text-flux-lime" />
            <ul className={compact ? compactLinks : "space-y-2 font-display text-base font-medium"}>
              {communityLinks
                .filter((item) => !compact || !item.desktopOnly)
                .map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group inline-flex items-center gap-1.5 hover:underline underline-offset-2"
                    >
                      {item.label}
                      <ArrowUpRight className="size-3 opacity-60 transition-all group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </li>
                ))}
            </ul>
          </FooterGroup>

          {/* Support — violet block */}
          <FooterGroup
            compact={compact}
            title="Help"
            summary="Help & legal"
            icon={<LifeBuoy aria-hidden className="size-5" />}
            className="col-span-2 rounded-[3rem] rounded-br-xl bg-flux-violet lg:col-span-5"
            delay="-2.5s"
          >
            {!compact && (
              <p className="font-display mb-2 sm:mb-3 text-xs uppercase tracking-[0.2em] opacity-60">
                Support
              </p>
            )}
            <div
              className={
                compact
                  ? compactLinks
                  : "flex flex-col gap-2 font-display text-base font-semibold opacity-90"
              }
            >
              <Link to="/help-center" className="hover:underline">
                Help Center
              </Link>
              <Link to="/contact-us" className="hover:underline">
                Contact Us
              </Link>
              <Link to="/privacy-policy" className="hover:underline">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="hover:underline">
                Terms & Conditions
              </Link>
            </div>
          </FooterGroup>

          {/* Newsletter Signup Block */}
          <div
            className={`relative col-span-2 lg:col-span-7 flex flex-col justify-between text-black overflow-hidden ${compact ? "rounded-3xl p-4 gap-3" : "rounded-[4rem] p-8 min-h-[200px]"}`}
            style={{
              background:
                "linear-gradient(135deg, var(--color-flux-orange) 0%, var(--color-flux-pink) 25%, var(--color-flux-violet) 50%, var(--color-flux-lime) 75%, var(--color-flux-green) 100%)",
            }}
          >
            {!compact && <div className="absolute inset-0 bg-black/10" />}
            {compact ? (
              <h3 className="relative font-display text-xl font-semibold leading-tight tracking-tight">
                Get early access <em className="font-normal">& updates.</em>
              </h3>
            ) : (
              <div className="relative z-10">
                <p className="font-display mb-2 text-xs uppercase tracking-[0.22em] opacity-70">
                  Stay in the loop
                </p>
                <h3 className="font-display text-[clamp(1.6rem,4vw,3.2rem)] font-semibold leading-[0.95] tracking-[-0.04em] drop-shadow-sm">
                  Get early access
                  <br />
                  <em className="font-normal opacity-80">& updates.</em>
                </h3>
              </div>
            )}
            <div className="relative z-10">
              {!compact && (
                <p className="font-display mb-4 sm:mb-5 text-sm opacity-70 max-w-xs">
                  Get updates about new features and privacy improvements. No spam, ever.
                </p>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = email.trim();
                  if (!trimmed) return;
                  toast.success("You're on the early-access list!", {
                    description: `Updates will be shared with ${trimmed}.`,
                  });
                  setEmail("");
                }}
                className={
                  compact
                    ? "flex gap-1 rounded-full bg-white/95 p-1 focus-within:ring-2 focus-within:ring-black"
                    : "flex gap-3"
                }
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address for newsletter"
                  placeholder="your@email.com"
                  className={`font-display min-w-0 flex-1 rounded-full text-black outline-none placeholder:text-black/55 ${compact ? "pl-3 text-base" : "border border-black/25 bg-white/85 px-5 py-3 text-sm focus:border-black transition-colors"}`}
                />
                <button
                  type="submit"
                  className={`font-display rounded-full bg-black py-3 text-sm font-semibold text-flux-lime transition-opacity hover:opacity-85 whitespace-nowrap cursor-pointer ${compact ? "px-3" : "px-7"}`}
                >
                  Subscribe →
                </button>
              </form>
            </div>
          </div>

          {/* Bottom bar — green block spanning full width */}
          <div
            className={`col-span-2 lg:col-span-12 rounded-full bg-flux-green text-primary-foreground items-center ${compact ? "grid grid-cols-[1fr_auto] gap-x-2 py-2 pl-4 pr-2" : "flex justify-between gap-5 p-6"}`}
          >
            {/* Left */}
            <span
              className={compact ? "flex items-center gap-2" : "flex items-center gap-3 flex-1"}
            >
              <BrandMark src="/logo-footer.png" className={compact ? "size-6!" : ""} />
              <span className="font-display text-xl font-semibold tracking-tight leading-tight">
                Samriddhi
              </span>
            </span>

            {/* Center */}
            <span
              className={
                compact
                  ? "font-display col-start-1 row-start-2 text-xs font-medium"
                  : "font-display text-xl font-bold tracking-wide text-black drop-shadow-sm flex-1 text-center"
              }
            >
              Crafted & Served by{" "}
              <a
                href={SAMRIDDHI_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4"
              >
                Vara
              </a>
            </span>

            {/* Right */}
            <div
              className={
                compact
                  ? "col-start-2 row-span-2 row-start-1 flex items-center gap-2"
                  : "flex flex-1 items-center justify-end gap-4"
              }
            >
              <span
                className={`font-display font-medium opacity-70 ${compact ? "text-xs" : "text-base"}`}
              >
                © 2026
              </span>
              <a
                href="#top"
                aria-label="Back to top"
                className="grid size-11 place-items-center rounded-full bg-primary-foreground/20 border border-primary-foreground/30 transition-colors hover:bg-primary-foreground/40"
              >
                <ArrowUp className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

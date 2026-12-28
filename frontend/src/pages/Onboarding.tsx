import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { AccountStep } from "@/components/AccountStep";
import { AuthInput } from "@/components/AuthInput";
import { GuestImportChoice } from "@/components/GuestImport";
import { useAuth } from "@/hooks/useAuth";
import { logOut } from "@/lib/firebase";
import { AVATAR_OPTIONS } from "@/lib/avatars";
import { reviewGuestImport } from "@/lib/guestImport";
import { store } from "@/lib/store";
import "./onboarding.css";

// Layered curves inspired by the fine linework on banknotes.
function BanknoteLines({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 640 640" fill="none" stroke="currentColor" className={className}>
      {Array.from({ length: 30 }, (_, i) => (
        <path
          key={i}
          d={`M -10 ${240 + i * 13} C ${320 - i * 6} ${540 - i * 14},
              ${110 + i * 9} ${-120 + i * 10}, ${430 + i * 9} -10`}
          strokeOpacity={0.48 - i * 0.012}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

function LoginBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="login-backdrop pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <BanknoteLines className="absolute left-0 top-0 w-[clamp(24rem,54vw,64rem)] text-flux-orange" />
      <BanknoteLines className="absolute bottom-0 right-0 w-[clamp(24rem,54vw,64rem)] rotate-180 text-flux-violet" />
      <svg
        viewBox="0 0 64 64"
        className="flux-float absolute left-[4%] top-[70%] hidden w-14 fill-flux-lime xl:block"
      >
        <path d="M24 0Q25 23 48 24Q25 25 24 48Q23 25 0 24Q23 23 24 0M51 36Q52 49 64 50Q52 51 51 64Q50 51 38 50Q50 49 51 36" />
      </svg>
      <svg
        viewBox="0 0 48 48"
        className="flux-float absolute right-[4%] top-[22%] hidden w-10 fill-flux-pink [animation-delay:-3s] xl:block"
      >
        <path d="M24 0Q25 23 48 24Q25 25 24 48Q23 25 0 24Q23 23 24 0" />
      </svg>
    </div>
  );
}

function WelcomeArt() {
  return (
    <aside className="relative hidden overflow-hidden rounded-[1.6rem] bg-flux-orange p-10 text-black lg:flex lg:flex-col lg:justify-between">
      <h2 className="font-display text-6xl font-semibold leading-[.98] tracking-[-.055em] xl:text-7xl">
        Your money,
        <br />
        your rhythm.
      </h2>
      <svg aria-hidden="true" viewBox="0 0 480 360" className="-mx-10 w-[calc(100%+5rem)]">
        <circle cx="245" cy="190" r="162" fill="none" stroke="currentColor" strokeDasharray="2 7" />
        <g transform="rotate(-14 230 190)" stroke="currentColor" strokeWidth="3">
          <rect x="70" y="111" width="324" height="203" rx="26" className="fill-flux-violet" />
          <rect x="70" y="90" width="324" height="203" rx="26" className="fill-flux-pink" />
          <rect x="70" y="68" width="324" height="203" rx="26" className="fill-flux-sand" />
          <g fill="currentColor">
            <rect x="102" y="96" width="40" height="30" rx="7" />
            <circle cx="333" cy="112" r="17" />
            <circle cx="350" cy="112" r="17" className="fill-flux-orange" />
          </g>
          <path
            d="M105 227L171 170 224 210 307 153M271 148L309 151 305 188"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
        <g className="flux-float origin-center [transform-box:fill-box]">
          <circle cx="370" cy="249" r="72" fill="currentColor" />
          <circle
            cx="365"
            cy="242"
            r="72"
            className="fill-flux-lime"
            stroke="currentColor"
            strokeWidth="3"
          />
          <circle cx="365" cy="242" r="59" fill="none" stroke="currentColor" strokeWidth="2" />
          <path
            d="M342 210H388M342 226H388M351 210C385 210 385 244 351 244H345L377 276"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        <path d="M72 30Q75 70 114 72Q75 75 72 114Q69 75 30 72Q69 70 72 30Z" fill="currentColor" />
      </svg>
      <p className="max-w-xs text-lg font-medium leading-snug">
        Track spending, plan budgets and watch your savings grow.
      </p>
    </aside>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const profile = store.getProfile();
  const [guestReview, setGuestReview] = useState(() => {
    if (!user) return null;
    try {
      return reviewGuestImport(user.uid);
    } catch {
      // Unreadable guest data must not block sign-in. Profile Settings offers a retry.
      return null;
    }
  });
  const [step, setStep] = useState<"account" | "name" | "avatar">(user ? "name" : "account");
  const [name, setName] = useState(user?.displayName ?? "");
  // Allow marks attached to letters, including vowel signs in Indian scripts.
  const nameError = !name.trim()
    ? "Enter your name."
    : /^(?:\p{L}[\p{Mn}\p{Mc}]*| )+$/u.test(name)
      ? ""
      : "Use only letters and spaces in your name.";
  const [avatar, setAvatar] = useState("");
  const [leaving, setLeaving] = useState(false);

  if (user && profile.is_onboarded && !guestReview) return <Navigate to="/dashboard" replace />;

  async function back() {
    if (step === "avatar") return setStep("name");
    if (!user) return setStep("account");
    setLeaving(true);
    try {
      await logOut();
    } catch {
      toast.error("Couldn't sign out. Please try again.");
      setLeaving(false);
    }
  }

  function next() {
    if (leaving || nameError) return;
    if (step === "name") return setStep("avatar");
    if (!avatar) return;
    store.updateProfile({ display_name: name.trim(), avatar, is_onboarded: true });
    navigate("/dashboard", { replace: true });
  }

  return (
    <main className="relative isolate flex page-height w-full flex-col px-4 pb-6 text-white sm:px-8">
      <LoginBackdrop />
      <nav className="mx-auto flex w-full max-w-[68rem] flex-wrap items-center justify-between gap-2 py-5 sm:py-6">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight"
        >
          <img src="/logo.png" alt="" className="size-10 object-contain" />
          Samriddhi
        </Link>
        <Link
          to="/privacy-policy"
          className="inline-flex min-h-11 items-center text-sm text-white/65 hover:text-white"
        >
          Privacy
        </Link>
      </nav>
      <div className="login-panel relative my-auto grid w-full grid-cols-1 max-w-lg self-center overflow-hidden rounded-[2rem] border border-white/15 p-2 lg:max-w-[68rem] lg:grid-cols-2 lg:p-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-14 w-56 opacity-60 lg:hidden"
        >
          <BanknoteLines className="w-full rotate-90 text-flux-orange" />
        </div>
        <WelcomeArt />
        <motion.section
          key={guestReview ? "guest-import" : step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center px-3 py-6 sm:p-8"
        >
          {user && guestReview ? (
            <GuestImportChoice
              review={guestReview}
              email={user.email}
              onFinish={() => setGuestReview(null)}
            />
          ) : step === "account" ? (
            <AccountStep
              onGuest={() =>
                profile.is_onboarded ? navigate("/dashboard", { replace: true }) : setStep("name")
              }
            />
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  disabled={leaving}
                  type="button"
                  onClick={back}
                  className="flex min-h-11 items-center gap-2 text-sm text-white/70 hover:text-white"
                >
                  <ArrowLeft size={16} />
                  {user && step === "name" ? "Sign out" : "Back"}
                </button>
                <span className="text-sm text-flux-orange">
                  Profile {step === "name" ? "1" : "2"} of 2
                </span>
              </div>
              <h1 className="font-display text-4xl font-semibold tracking-tight">
                {step === "name" ? "Welcome!" : "Choose your avatar"}
              </h1>
              {step === "name" ? (
                <div>
                  {user?.email && (
                    <p className="mb-5 break-all text-sm text-white/70">
                      Signed in as {user.email}
                    </p>
                  )}
                  <label htmlFor="name" className="block text-sm font-medium">
                    What should we call you?
                  </label>
                  <AuthInput
                    id="name"
                    autoFocus
                    error={nameError}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="nickname"
                    placeholder="Your name"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {AVATAR_OPTIONS.map((url, index) => (
                    <button
                      key={url}
                      type="button"
                      aria-pressed={avatar === url}
                      onClick={() => setAvatar(url)}
                      className="relative aspect-square overflow-hidden rounded-2xl bg-white text-black transition hover:scale-105 aria-pressed:ring-2 aria-pressed:ring-flux-orange aria-pressed:ring-offset-2 aria-pressed:ring-offset-black"
                    >
                      <img
                        src={url}
                        alt={`Avatar ${index + 1}`}
                        className="size-full object-cover"
                      />
                      {avatar === url && (
                        <Check
                          size={18}
                          className="absolute bottom-1 right-1 rounded-full bg-black p-0.5 text-white"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
              <button
                disabled={leaving || !!nameError || (step === "avatar" && !avatar)}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-flux-orange font-semibold text-black transition hover:brightness-110 disabled:opacity-50"
              >
                {step === "name" ? "Choose avatar" : "Open dashboard"}
                <ArrowRight size={18} />
              </button>
            </form>
          )}
        </motion.section>
      </div>
    </main>
  );
}

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { z } from "zod";
import { AuthInput } from "@/components/AuthInput";
import { auth, authenticate, authMessage, type AuthAction } from "@/lib/firebase";

const titles = { login: "Sign in", register: "Create account", reset: "Reset password" };

const requirementList = new Intl.ListFormat("en");
const minimumRegistrationLength = 6;

function passwordErrorFor(password: string, mode: keyof typeof titles) {
  if (mode === "reset") return "";
  if (!password) return "Enter your password.";

  const missing = [];
  if (!/[A-Z]/.test(password)) missing.push("an uppercase letter (A–Z)");
  if (!/[0-9]/.test(password)) missing.push("a number (0–9)");
  if (!/[\p{P}\p{S}]/u.test(password)) missing.push("a special character like @ or #");
  const messages = [];
  if (mode === "register" && password.length < minimumRegistrationLength) {
    messages.push(`Use at least ${minimumRegistrationLength} characters.`);
  }
  if (missing.length) {
    messages.push("Password needs " + requirementList.format(missing) + ".");
    if (mode === "login") messages.push("Use “Forgot password?” to reset it.");
  }
  return messages.join(" ");
}

export function AccountStep({ onGuest }: { onGuest: () => void }) {
  const [mode, setMode] = useState<Exclude<AuthAction, "google">>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState<AuthAction | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const emailError = !email.trim()
    ? "Enter your email address."
    : z.regexes.html5Email.test(email.trim())
      ? ""
      : "Enter a valid email address, like you@example.com.";
  const passwordError = passwordErrorFor(password, mode);
  const invalid = !!(emailError || passwordError);

  function change(next: typeof mode) {
    setMode(next);
    setVisible(false);
    setPassword("");
    setError("");
    setSent(false);
  }

  async function submit(action: AuthAction) {
    if (pending || (action !== "google" && invalid)) return;
    setPending(action);
    setError("");
    setSent(false);
    try {
      await authenticate(action, email.trim(), password);
      // The app's auth observer mounts the selected workspace after sign-in.
      if (action === "reset") setSent(true);
    } catch (err) {
      if (action === "reset" && (err as { code?: string })?.code === "auth/user-not-found")
        setSent(true);
      else setError(authMessage(err));
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        {titles[mode]}
      </h1>
      {auth ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit(mode);
          }}
        >
          <fieldset
            disabled={pending !== null}
            className="mt-6 min-w-0 space-y-4 disabled:opacity-70"
          >
            {mode !== "reset" && (
              <>
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-white text-sm font-semibold text-black transition hover:bg-white/90"
                  onClick={() => void submit("google")}
                >
                  {pending === "google" ? (
                    <LoaderCircle className="size-5 animate-spin" />
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"
                      />
                    </svg>
                  )}
                  Continue with Google
                </button>
                <div className="flex items-center gap-3 text-xs text-white/60">
                  <div className="h-px flex-1 bg-white/15" />
                  or with email
                  <div className="h-px flex-1 bg-white/15" />
                </div>
              </>
            )}
            {mode === "reset" && (
              <p className="text-sm text-white/70">
                Enter the email you use for Samriddhi to request a reset link.
              </p>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium">
                Email
              </label>
              <AuthInput
                id="email"
                type="email"
                name="email"
                error={emailError}
                autoComplete="username"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                  setSent(false);
                }}
              />
            </div>
            {mode !== "reset" && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm font-medium">
                  <label htmlFor="password">Password</label>
                  {mode === "login" && (
                    <button
                      type="button"
                      className="min-h-11 text-flux-orange hover:underline"
                      onClick={() => change("reset")}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <AuthInput
                  key={mode}
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  error={passwordError}
                  minLength={mode === "register" ? minimumRegistrationLength : undefined}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  placeholder={
                    mode === "register"
                      ? `At least ${minimumRegistrationLength} characters`
                      : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                >
                  <button
                    type="button"
                    aria-label={visible ? "Hide password" : "Show password"}
                    onClick={() => setVisible(!visible)}
                    className="absolute inset-y-0 right-0 grid w-12 place-items-center text-white/65"
                  >
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </AuthInput>
              </div>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-300">
                {error}
              </p>
            )}
            {sent && (
              <p role="status" className="text-sm text-flux-lime">
                If this email is registered, check your inbox for a password reset link.
                <span className="mt-1 block font-medium text-amber-300">
                  Don’t see the email? Please check your spam or junk folder.
                </span>
              </p>
            )}
            <button
              type="submit"
              disabled={invalid}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-flux-orange font-semibold text-black transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mode === "reset" ? "Send reset link" : titles[mode]}{" "}
              {pending === mode ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <ArrowRight size={18} />
              )}
            </button>
            <div className="text-center text-sm text-white/70">
              {mode === "login"
                ? "New to Samriddhi? "
                : mode === "register"
                  ? "Already registered? "
                  : ""}
              <button
                type="button"
                className="min-h-11 font-semibold text-white hover:underline"
                onClick={() => change(mode === "login" ? "register" : "login")}
              >
                {mode === "login"
                  ? "Create account"
                  : mode === "reset"
                    ? "Back to sign in"
                    : "Sign in"}
              </button>
            </div>
          </fieldset>
        </form>
      ) : (
        <p role="status" className="mt-4 text-white/75">
          Account sign-in is unavailable in this build. You can still use Samriddhi offline.
        </p>
      )}
      <button
        type="button"
        onClick={onGuest}
        disabled={!!pending}
        className="mt-5 min-h-11 w-full rounded-xl border border-white/20 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50"
      >
        Continue as guest
      </button>
      <p className="mt-3 text-center text-xs leading-relaxed text-white/60">
        Records stay in this browser. After signing in, you can choose to copy your guest records.
      </p>
    </div>
  );
}

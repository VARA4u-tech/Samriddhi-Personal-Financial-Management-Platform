import React, { useEffect, useId, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bug,
  Check,
  Copy,
  ExternalLink,
  Lightbulb,
  Mail,
  MessageSquareHeart,
  Palette,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { useOnlineStatus } from "@/hooks/usePwa";
import {
  buildFeedbackPayload,
  FEEDBACK_SENTIMENTS,
  FEEDBACK_TOPICS,
  feedbackSchema,
  type FeedbackPayload,
  type FeedbackSentimentId,
  type FeedbackTopicId,
} from "@/lib/feedback";

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TOPIC_ICONS: Record<
  FeedbackTopicId,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  idea: Lightbulb,
  bug: Bug,
  ux: Palette,
  general: MessageSquareHeart,
};

export function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const isMobile = useIsMobile();
  const isOnline = useOnlineStatus();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const pillLayoutId = useId();

  const [topic, setTopic] = useState<FeedbackTopicId>("idea");
  const [sentiment, setSentiment] = useState<FeedbackSentimentId | undefined>(undefined);
  const [message, setMessage] = useState("");
  const [includeContext, setIncludeContext] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    method: "github" | "email";
    payload: FeedbackPayload;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const activeTopic = FEEDBACK_TOPICS.find((t) => t.id === topic) ?? FEEDBACK_TOPICS[0]!;

  useEffect(() => {
    if (!open) {
      const timer = window.setTimeout(() => {
        setTopic("idea");
        setSentiment(undefined);
        setMessage("");
        setIncludeContext(true);
        setError(null);
        setSubmitted(null);
        setCopied(false);
      }, 220);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  const validateAndBuild = (): FeedbackPayload | null => {
    const parsed = feedbackSchema.safeParse({
      topic,
      sentiment,
      message,
      includeContext,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(issue?.message ?? "Please enter your feedback before sending.");
      return null;
    }

    setError(null);
    const viewport =
      typeof window !== "undefined" ? `${window.innerWidth}×${window.innerHeight}` : "unknown";

    return buildFeedbackPayload({
      topic: parsed.data.topic,
      sentiment: parsed.data.sentiment,
      message: parsed.data.message,
      includeContext: parsed.data.includeContext,
      pathname: location.pathname,
      viewport,
    });
  };

  const handleDeliver = (method: "github" | "email") => {
    const payload = validateAndBuild();
    if (!payload) return;

    if (method === "github") {
      window.open(payload.githubUrl, "_blank", "noopener,noreferrer");
      toast.success("Opened pre-filled GitHub Issue!");
    } else {
      const anchor = document.createElement("a");
      anchor.href = payload.mailtoUrl;
      anchor.click();
      toast.success("Opened your email client with feedback!");
    }

    setSubmitted({ method, payload });
  };

  const handleCopy = async (text?: string) => {
    const targetText = text ?? validateAndBuild()?.plainText;
    if (!targetText) return;

    try {
      await navigator.clipboard.writeText(targetText);
      setCopied(true);
      toast.success("Feedback copied to clipboard!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically.");
    }
  };

  const springTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, bounce: 0.22, duration: 0.38 };

  const bodyContent = (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="feedback-confirmed"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
          transition={springTransition}
          className="flex flex-col items-center text-center py-5 px-1"
        >
          <div className="size-16 rounded-full bg-flux-green/15 border border-flux-green/30 flex items-center justify-center mb-4 shadow-[0_0_24px_rgba(0,200,120,0.2)]">
            <svg
              viewBox="0 0 24 24"
              className="size-8 text-flux-green"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <motion.path
                d="M5 13l4 4L19 7"
                initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.45,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </svg>
          </div>

          <h3 className="font-display text-xl font-semibold text-white mb-1.5">
            {submitted.method === "github" ? "GitHub Issue Ready" : "Email Draft Opened"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-6">
            {submitted.method === "github"
              ? "Your feedback opened in a new GitHub tab. Submit it there whenever you're ready."
              : "Your email app should now be open with your feedback pre-filled."}
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full">
            <button
              type="button"
              onClick={() => handleCopy(submitted.payload.plainText)}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.1] transition-colors"
            >
              {copied ? <Check size={15} className="text-flux-green" /> : <Copy size={15} />}
              {copied ? "Copied" : "Copy Feedback"}
            </button>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 rounded-xl bg-flux-orange px-4 py-2.5 text-sm font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors"
            >
              Done
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="mt-4 text-xs font-medium text-muted-foreground hover:text-white transition-colors"
          >
            Edit &amp; try another option
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="feedback-form"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={springTransition}
          className="space-y-4"
        >
          {/* Topic Selector with gliding layoutId pill */}
          <div>
            <span className="block text-xs font-medium text-muted-foreground mb-2">Topic</span>
            <div
              role="radiogroup"
              aria-label="Feedback topic"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] p-1"
            >
              {FEEDBACK_TOPICS.map((item) => {
                const active = topic === item.id;
                const Icon = TOPIC_ICONS[item.id];
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    whileTap={prefersReducedMotion ? {} : { scale: 0.96 }}
                    onClick={() => setTopic(item.id)}
                    className={`relative flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active ? "text-white" : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={pillLayoutId}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.01 }
                            : { type: "spring", bounce: 0.25, duration: 0.35 }
                        }
                        className="absolute inset-0 rounded-xl bg-white/[0.1] border border-white/15 shadow-inner"
                      />
                    )}
                    <Icon size={14} className={`relative z-10 ${active ? item.accentClass : ""}`} />
                    <span className="relative z-10 truncate">{item.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Optional quick mood selector */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Experience <span className="opacity-70">(optional)</span>
            </span>
            <div className="flex items-center gap-1.5" role="group" aria-label="Experience rating">
              {FEEDBACK_SENTIMENTS.map((item) => {
                const active = sentiment === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={active}
                    title={item.label}
                    whileHover={prefersReducedMotion ? {} : { scale: 1.08 }}
                    whileTap={prefersReducedMotion ? {} : { scale: 0.92 }}
                    onClick={() => setSentiment(active ? undefined : item.id)}
                    className={`size-9 rounded-xl border text-base flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? "border-flux-orange/60 bg-flux-orange/15 shadow-[0_0_12px_rgba(255,123,0,0.2)]"
                        : "border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08]"
                    }`}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Feedback message */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="feedback-message"
                className="text-xs font-medium text-muted-foreground"
              >
                Your feedback
              </label>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {message.trim().length}/2000
              </span>
            </div>
            <textarea
              id="feedback-message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder={activeTopic.placeholder}
              className="form-input resize-none min-h-[108px] placeholder:text-white/45"
              autoFocus={!isMobile}
            />
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-xs text-flux-pink mt-1.5 overflow-hidden"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Transparent privacy-safe context toggle */}
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="mt-0.5 size-4 accent-[#ff7b00] rounded cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <span className="text-xs font-medium text-white flex items-center gap-1.5">
                  Attach current page info
                  <ShieldCheck size={13} className="text-flux-green shrink-0" />
                </span>
                <AnimatePresence initial={false}>
                  {includeContext ? (
                    <motion.p
                      key="ctx-on"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[11px] text-muted-foreground mt-0.5 overflow-hidden"
                    >
                      Shares only route (<code className="text-white/80">{location.pathname}</code>)
                      &amp; screen size — never your financial data.
                    </motion.p>
                  ) : (
                    <motion.p
                      key="ctx-off"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[11px] text-muted-foreground mt-0.5 overflow-hidden"
                    >
                      Only your written message will be included.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </label>
          </div>

          {/* Zero-backend Delivery Actions */}
          {!isOnline && (
            <p className="text-xs text-flux-orange bg-flux-orange/10 border border-flux-orange/25 rounded-xl px-3 py-2">
              You&apos;re offline right now — use Copy to save your feedback, or send via
              GitHub/Email once connected.
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? {} : { scale: 1.01 }}
              whileTap={prefersReducedMotion ? {} : { scale: 0.98 }}
              onClick={() => handleDeliver("github")}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-flux-orange px-4 py-2.5 text-sm font-semibold text-[#0f0e0d] hover:bg-flux-orange/90 transition-colors cursor-pointer"
            >
              <ExternalLink size={15} />
              Open GitHub Issue
            </motion.button>

            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? {} : { scale: 1.01 }}
              whileTap={prefersReducedMotion ? {} : { scale: 0.98 }}
              onClick={() => handleDeliver("email")}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.12] transition-colors cursor-pointer"
            >
              <Mail size={15} />
              Send via Email
            </motion.button>

            <button
              type="button"
              onClick={() => handleCopy()}
              aria-label="Copy feedback text"
              title="Copy feedback text"
              className="sm:w-11 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-muted-foreground hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
            >
              {copied ? <Check size={15} className="text-flux-green" /> : <Copy size={15} />}
              <span className="sm:hidden">Copy</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="rounded-t-[1.75rem] border-white/10 bg-[#111111] text-white max-h-[90dvh] z-[120]">
          <div className="overflow-y-auto px-5 pb-6 pt-1 scrollbar-hide">
            <DrawerHeader className="px-0 pt-2 pb-4 text-left flex flex-row items-start justify-between gap-4">
              <div>
                <DrawerTitle className="font-display text-lg font-semibold text-white">
                  Send Feedback
                </DrawerTitle>
                <DrawerDescription className="text-xs text-muted-foreground mt-1">
                  Privacy-first: sends only what you write via GitHub or Email.
                </DrawerDescription>
              </div>
              <DrawerClose asChild>
                <button
                  type="button"
                  aria-label="Close feedback drawer"
                  className="size-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-muted-foreground hover:text-white transition-colors shrink-0"
                >
                  <X size={15} />
                </button>
              </DrawerClose>
            </DrawerHeader>
            {bodyContent}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl border border-white/10 bg-[#111111]/95 p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl z-[120]">
        <DialogHeader className="text-left pb-2">
          <DialogTitle className="font-display text-xl font-semibold text-white">
            Send Feedback
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Privacy-first: opens a pre-filled GitHub Issue or Email with zero hidden tracking.
          </DialogDescription>
        </DialogHeader>
        {bodyContent}
      </DialogContent>
    </Dialog>
  );
}

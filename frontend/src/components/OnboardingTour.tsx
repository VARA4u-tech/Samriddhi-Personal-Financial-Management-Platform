import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Check } from "lucide-react";
import { store } from "@/lib/store";
import { useFinanceData } from "@/hooks/useFinanceData";
import { useLegalConsent } from "@/lib/consent";

const TOUR_STEPS = [
  {
    targetId: null,
    title: "Welcome to Samriddhi!",
    content:
      "Welcome to your personal financial workspace! Let's take a quick tour so you know exactly where everything lives.",
    align: "center" as const,
  },
  {
    targetId: "tour-dashboard",
    title: "Dashboard",
    content:
      "This is your financial overview. You'll get a quick snapshot of your income, expenses, balance, and recent activity here.",
    align: "right" as const,
  },
  {
    targetId: "tour-transactions",
    title: "Transactions",
    content:
      "Transactions is where you manage every income and expense. Add, review, filter, and organize your financial activity here.",
    align: "right" as const,
  },
  {
    targetId: "tour-savings",
    title: "Savings",
    content: "Savings helps you set financial goals and track your progress toward them.",
    align: "right" as const,
  },
  {
    targetId: "tour-budgets",
    title: "Budgets",
    content: "Budgets help you control your spending by setting limits for different categories.",
    align: "right" as const,
  },
  {
    targetId: "tour-profile",
    title: "Your Profile",
    content:
      "Update your name, change your avatar, manage local data, and export your personal backups here.",
    align: "right" as const,
  },
  {
    targetId: null,
    title: "You're all set!",
    content:
      "Start by adding your first transaction and watch your financial dashboard come to life.",
    align: "center" as const,
  },
];

export const OnboardingTour = () => {
  const { profile } = useFinanceData();
  const { hasConsented } = useLegalConsent();
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const isActive = hasConsented && profile.is_onboarded && profile.tour_completed !== true;

  useEffect(() => {
    if (!isActive) return;
    const updateTargetRect = () => {
      const step = TOUR_STEPS[currentStep];
      if (step?.targetId) {
        const elements = document.querySelectorAll(`[data-tour="${step.targetId}"]`);
        let foundRect: DOMRect | null = null;
        for (const el of Array.from(elements)) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            foundRect = rect;
            break;
          }
        }
        setTargetRect(foundRect);
      } else {
        setTargetRect(null);
      }
    };

    updateTargetRect();
    window.addEventListener("resize", updateTargetRect);
    window.visualViewport?.addEventListener("resize", updateTargetRect);
    return () => {
      window.removeEventListener("resize", updateTargetRect);
      window.visualViewport?.removeEventListener("resize", updateTargetRect);
    };
  }, [currentStep, isActive]);

  if (!isActive) return null;

  const step = TOUR_STEPS[currentStep];
  if (!step) return null;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      handleComplete();
    } else {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleComplete = () => {
    store.updateProfile({ tour_completed: true });
  };

  return (
    <div className="fixed inset-0 z-[200] pointer-events-auto">
      {/* Dark Overlay */}
      {/* Dark Overlay with Spotlight Mask */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <mask id="spotlight-mask" x="0" y="0" width="100%" height="100%">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <motion.rect
                initial={false}
                animate={{
                  x: targetRect.left - 8,
                  y: targetRect.top - 8,
                  width: targetRect.width + 16,
                  height: targetRect.height + 16,
                }}
                rx={16}
                fill="black"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
          </mask>
        </defs>
      </svg>

      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-500 pointer-events-none"
        style={{
          opacity: 1,
          maskImage: "url(#spotlight-mask)",
          WebkitMaskImage: "url(#spotlight-mask)",
        }}
      />

      {/* Tour Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
          className="tour-slot absolute z-[210] flex justify-center items-center"
          style={
            targetRect && step.align === "right"
              ? window.matchMedia("(min-width: 64rem)").matches
                ? { left: targetRect.right + 24, justifyContent: "flex-start" }
                : targetRect.top > window.innerHeight / 2
                  ? { bottom: window.innerHeight - targetRect.top + 16, alignItems: "flex-end" }
                  : { top: targetRect.bottom + 16, alignItems: "flex-start" }
              : {}
          }
        >
          <div
            role="dialog"
            aria-labelledby="tour-title"
            className="w-full max-w-80 lg:max-w-[360px] max-h-full bg-[#1a1118] border border-flux-orange/20 rounded-[2rem] p-5 sm:p-6 shadow-[0_20px_50px_rgba(255,123,0,0.15)] relative overflow-y-auto overscroll-contain"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-flux-orange/5 to-transparent pointer-events-none" />

            <button
              onClick={handleComplete}
              aria-label="Close tour"
              className="absolute top-2 right-2 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/70 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>

            <div className="mb-2">
              <span className="text-[10px] font-bold tracking-widest text-flux-orange uppercase">
                Step {currentStep + 1} of {TOUR_STEPS.length}
              </span>
            </div>

            <h3 id="tour-title" className="text-xl font-display font-semibold text-white mb-2 pr-6">
              {step.title}
            </h3>
            <p className="text-sm text-white/70 leading-relaxed mb-8">{step.content}</p>

            <div className="flex flex-wrap gap-2 items-center justify-between mt-4">
              <button
                onClick={handleComplete}
                className="min-h-11 text-xs font-medium text-white/70 hover:text-white transition-colors"
              >
                Skip Tour
              </button>

              <button
                onClick={handleNext}
                className="min-h-11 px-4 py-2.5 rounded-xl bg-gradient-to-r from-flux-orange to-flux-pink text-white text-sm font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity"
              >
                {isLast ? (
                  <>
                    Start Tracking <Check size={16} />
                  </>
                ) : (
                  <>
                    Next <ChevronRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

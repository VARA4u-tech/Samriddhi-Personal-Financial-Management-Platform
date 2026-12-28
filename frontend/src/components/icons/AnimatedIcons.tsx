import { useContext, type ComponentType } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { IconMotion } from "./iconMotion";

export interface AnimatedIconProps {
  size?: number | undefined;
  className?: string | undefined;
}

export type AnimatedIconComponent = ComponentType<AnimatedIconProps>;

function useIconMotion() {
  const reduced = useReducedMotion();
  return useContext(IconMotion) && !reduced;
}

/** Dashboard grid — bento tiles gently pulse in staggered cadence */
export function AnimatedDashboardIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.rect
        x="3"
        y="3"
        width="7"
        height="9"
        rx="1.5"
        animate={animate ? { opacity: [1, 0.55, 1], scale: [1, 0.94, 1] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "6.5px 7.5px" }}
      />
      <motion.rect
        x="14"
        y="3"
        width="7"
        height="5"
        rx="1.5"
        animate={animate ? { opacity: [0.65, 1, 0.65], y: [0, -0.7, 0] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.45 }}
      />
      <motion.rect
        x="14"
        y="12"
        width="7"
        height="9"
        rx="1.5"
        animate={animate ? { opacity: [1, 0.55, 1], scale: [1, 0.94, 1] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
        style={{ transformOrigin: "17.5px 16.5px" }}
      />
      <motion.rect
        x="3"
        y="16"
        width="7"
        height="5"
        rx="1.5"
        animate={animate ? { opacity: [0.65, 1, 0.65], y: [0, 0.7, 0] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 1.35 }}
      />
    </svg>
  );
}

/** Transactions — opposing arrows glide left and right continuously */
export function AnimatedTransactionsIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { x: [0, 2.2, 0] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M16 3l4 4-4 4" />
        <path d="M20 7H6" />
      </motion.g>
      <motion.g
        animate={animate ? { x: [0, -2.2, 0] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M8 21l-4-4 4-4" />
        <path d="M4 17h14" />
      </motion.g>
    </svg>
  );
}

/** Budgets — pie slice gently detaches and settles back */
export function AnimatedBudgetsIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <motion.path
        d="M22 12A10 10 0 0 0 12 2v10z"
        animate={animate ? { x: [0, 1.4, 0], y: [0, -1.4, 0] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Categories — tag swings gently from its pin */
export function AnimatedCategoriesIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { rotate: [0, -7, 5, 0] } : {}}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "7.5px 7.5px" }}
      >
        <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
        <circle cx="7.5" cy="7.5" r="1" fill="currentColor" />
      </motion.g>
    </svg>
  );
}

/** Recurring — smooth continuous orbital rotation */
export function AnimatedRecurringIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { rotate: 360 } : {}}
        transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "12px 12px" }}
      >
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M3 21v-5h5" />
      </motion.g>
    </svg>
  );
}

/** Savings Goals — concentric rings pulse softly inward/outward */
export function AnimatedGoalsIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <motion.circle
        cx="12"
        cy="12"
        r="6"
        animate={animate ? { scale: [1, 0.86, 1], opacity: [1, 0.65, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 12px" }}
      />
      <motion.circle
        cx="12"
        cy="12"
        r="2"
        animate={animate ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 12px" }}
      />
    </svg>
  );
}

/** Reports — equalizer chart bars rise and wave smoothly */
export function AnimatedReportsIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 3v18h18" />
      <motion.path
        d="M8 17v-4"
        animate={animate ? { scaleY: [1, 1.45, 0.8, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "8px 17px" }}
      />
      <motion.path
        d="M13 17V9"
        animate={animate ? { scaleY: [1, 0.65, 1.15, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
        style={{ transformOrigin: "13px 17px" }}
      />
      <motion.path
        d="M18 17V5"
        animate={animate ? { scaleY: [1, 0.78, 1.05, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        style={{ transformOrigin: "18px 17px" }}
      />
    </svg>
  );
}

/** Bell — periodic gentle chime sway */
export function AnimatedBellIcon({
  size = 16,
  className,
  active = false,
}: AnimatedIconProps & { active?: boolean }) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={
          animate ? (active ? { rotate: [0, -12, 12, -8, 8, 0] } : { rotate: [0, -6, 6, 0] }) : {}
        }
        transition={{
          duration: active ? 1.2 : 1.6,
          repeat: Infinity,
          repeatDelay: active ? 2.2 : 3.5,
          ease: "easeInOut",
        }}
        style={{ transformOrigin: "12px 4px" }}
      >
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </motion.g>
    </svg>
  );
}

/** Search — lens gently scans and breathes */
export function AnimatedSearchIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { rotate: [0, -8, 6, 0], scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "11px 11px" }}
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </motion.g>
    </svg>
  );
}

/** Feedback Bubble — subtle float with pulsing plus stroke */
export function AnimatedFeedbackIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
        animate={animate ? { y: [0, -1.1, 0] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.g
        animate={animate ? { scale: [1, 1.2, 1], opacity: [0.85, 1, 0.85] } : {}}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 10px" }}
      >
        <path d="M12 7v6" />
        <path d="M9 10h6" />
      </motion.g>
    </svg>
  );
}

/** Download / Install — arrow dips smoothly into tray */
export function AnimatedDownloadIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <motion.g
        animate={animate ? { y: [-1.5, 1.5, -1.5] } : {}}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
      </motion.g>
    </svg>
  );
}

/** Wallet — card clasp gently peeks */
export function AnimatedWalletIcon({ size = 20, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
      <motion.circle
        cx="18"
        cy="14"
        r="0.7"
        fill="currentColor"
        animate={animate ? { scale: [1, 1.6, 1], opacity: [0.6, 1, 0.6] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "18px 14px" }}
      />
    </svg>
  );
}

/** Trending Up — rising sparkline pulse */
export function AnimatedTrendingUpIcon({ size = 20, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { y: [1, -1.3, 1] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </motion.g>
    </svg>
  );
}

/** Trending Down — falling sparkline pulse */
export function AnimatedTrendingDownIcon({ size = 20, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { y: [-1, 1.3, -1] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
        <polyline points="16 17 22 17 22 11" />
      </motion.g>
    </svg>
  );
}

/** User Check — crisp continuous checkmark draw & gentle nod */
export function AnimatedUserCheckIcon({ size = 20, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { y: [0, -1.2, 0] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </motion.g>
      <motion.path
        d="M15.5 11.5 18 14l4.5-5"
        animate={
          animate
            ? {
                pathLength: [0.2, 1, 1, 0.2],
                opacity: [0.45, 1, 1, 0.45],
                scale: [0.92, 1.12, 1, 0.92],
              }
            : {}
        }
        transition={{
          duration: 2.6,
          repeat: Infinity,
          ease: "easeInOut",
          times: [0, 0.35, 0.78, 1],
        }}
        style={{ transformOrigin: "19px 11.5px" }}
      />
    </svg>
  );
}

/** Layers — stacked sheets cascade smoothly in staggered vertical motion */
export function AnimatedLayersIcon({ size = 20, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"
        animate={animate ? { y: [0, -2.4, 0], scale: [1, 1.04, 1] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 7px" }}
      />
      <motion.path
        d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"
        animate={animate ? { y: [0, -0.8, 0.8, 0], opacity: [0.7, 1, 0.85, 0.7] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 0.18 }}
      />
      <motion.path
        d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"
        animate={animate ? { y: [0, 2.2, 0], opacity: [0.6, 1, 0.6] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 0.32 }}
      />
    </svg>
  );
}

/** Spreadsheet — sheet gently floats while data cells sweep in cadence */
export function AnimatedSpreadsheetIcon({ size = 20, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { y: [0, -1, 0] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
        <motion.path
          d="M8 12.5h3"
          animate={animate ? { pathLength: [0.2, 1, 0.2], opacity: [0.4, 1, 0.4] } : {}}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0 }}
        />
        <motion.path
          d="M13.5 12.5H16"
          animate={animate ? { pathLength: [0.2, 1, 0.2], opacity: [0.4, 1, 0.4] } : {}}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.25 }}
        />
        <motion.path
          d="M8 16.5h3"
          animate={animate ? { pathLength: [0.2, 1, 0.2], opacity: [0.4, 1, 0.4] } : {}}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        />
        <motion.path
          d="M13.5 16.5H16"
          animate={animate ? { pathLength: [0.2, 1, 0.2], opacity: [0.4, 1, 0.4] } : {}}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 0.75 }}
        />
      </motion.g>
    </svg>
  );
}

/** Arrow Down — subtle downward invitation bob */
export function AnimatedArrowDownIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { y: [-1.5, 1.8, -1.5] } : {}}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </motion.g>
    </svg>
  );
}

/** Shield Check — shield check stroke gently breathes */
export function AnimatedShieldCheckIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <motion.path
        d="m9 12 2 2 4-4"
        animate={animate ? { scale: [1, 1.16, 1], opacity: [0.75, 1, 0.75] } : {}}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 12px" }}
      />
    </svg>
  );
}

/** Wifi Off — signal arcs shimmer gently */
export function AnimatedWifiOffIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 20h.01" />
      <motion.path
        d="M8.5 16.429a5 5 0 0 1 7 0"
        animate={animate ? { opacity: [0.45, 1, 0.45] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M5 12.859a10 10 0 0 1 5.17-2.69"
        animate={animate ? { opacity: [1, 0.45, 1] } : {}}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      />
      <path d="M19 12.859a10 10 0 0 0-2.007-1.523" />
      <path d="M2 8.82a15 15 0 0 1 4.177-2.643" />
      <path d="M22 8.82a15 15 0 0 0-11.288-3.764" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

/** Zap — lightning bolt subtle energy pulse */
export function AnimatedZapIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.path
        d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"
        animate={animate ? { scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] } : {}}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 12px" }}
      />
    </svg>
  );
}

/** Smartphone — phone screen dot pulses softly */
export function AnimatedSmartphoneIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.rect
        width="14"
        height="20"
        x="5"
        y="2"
        rx="2"
        ry="2"
        animate={animate ? { y: [0, -0.8, 0] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M12 18h.01"
        animate={animate ? { opacity: [0.4, 1, 0.4] } : {}}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Compass — needle gently oscillates */
export function AnimatedCompassIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <motion.polygon
        points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
        animate={animate ? { rotate: [-12, 12, -12] } : {}}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "12px 12px" }}
      />
    </svg>
  );
}

/** Monitor — screen gently illuminates with subtle pulse */
export function AnimatedMonitorIcon({ size = 18, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.rect
        width="20"
        height="14"
        x="2"
        y="3"
        rx="2"
        animate={animate ? { opacity: [0.75, 1, 0.75] } : {}}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}

/** Arrow Up Right — directional nudge inviting action */
export function AnimatedArrowUpRightIcon({ size = 16, className }: AnimatedIconProps) {
  const animate = useIconMotion();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <motion.g
        animate={animate ? { x: [-1, 1.4, -1], y: [1, -1.4, 1] } : {}}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <path d="M7 7h10v10" />
        <path d="M7 17 17 7" />
      </motion.g>
    </svg>
  );
}

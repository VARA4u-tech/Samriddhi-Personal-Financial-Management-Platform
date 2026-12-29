import type { CSSProperties, ReactNode } from "react";
import { motion, type HTMLMotionProps, type MotionStyle } from "framer-motion";
import { useOutletContext } from "react-router-dom";

type DashboardItemProps = Pick<
  HTMLMotionProps<"div">,
  "id" | "className" | "tabIndex" | "initial" | "animate" | "transition"
> & { style?: CSSProperties & MotionStyle; children: ReactNode };

// Keep long lists free of per-row animation work when the page itself fades in.
export function DashboardItem(props: DashboardItemProps) {
  const fullMotion = useOutletContext<boolean>();
  if (fullMotion) return <motion.div {...props} />;
  const { initial, animate, transition, ...row } = props;
  return <div {...row} />;
}

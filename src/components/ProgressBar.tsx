"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  value: number; // 0-100
  className?: string;
  trackClassName?: string;
  fillClassName?: string;
  height?: number;
};

export function ProgressBar({
  value,
  className,
  trackClassName,
  fillClassName,
  height = 8,
}: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "w-full rounded-full overflow-hidden",
        trackClassName ?? "bg-border",
        className
      )}
      style={{ height }}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "h-full rounded-full",
          fillClassName ?? "bg-primary-gradient"
        )}
      />
    </div>
  );
}

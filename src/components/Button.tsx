"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "lg" | "sm";
  fullWidth?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", size = "lg", fullWidth, children, ...rest },
  ref
) {
  const sizes: Record<string, string> = {
    sm: "h-9 px-4 text-[13px]",
    md: "h-11 px-5 text-[14px]",
    lg: "h-[52px] px-6 text-[15px]",
  };
  const variants: Record<string, string> = {
    primary:
      "bg-primary text-white font-semibold active:bg-primary-dark disabled:bg-border disabled:text-ink-secondary",
    secondary:
      "bg-white text-ink-primary font-semibold border border-border active:bg-background",
    ghost:
      "bg-transparent text-primary font-semibold active:bg-primary/10",
    danger:
      "bg-white text-danger font-semibold border border-danger/30 active:bg-danger/5",
  };
  return (
    <button
      ref={ref}
      className={cn(
        "rounded-full inline-flex items-center justify-center gap-2 transition-colors",
        sizes[size],
        variants[variant],
        fullWidth && "w-full",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
});

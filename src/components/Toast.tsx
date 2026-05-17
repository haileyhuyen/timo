"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createContext, ReactNode, useCallback, useContext, useState } from "react";

type ToastItem = {
  id: string;
  title: string;
  description?: string;
  variant?: "neutral" | "success";
};

type Ctx = {
  push: (t: Omit<ToastItem, "id">) => void;
};

const ToastContext = createContext<Ctx | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push: Ctx["push"] = useCallback((t) => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, ...t }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="absolute top-12 left-0 right-0 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none">
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className={`pointer-events-auto bg-white rounded-card shadow-card px-4 py-3 w-full ${
                t.variant === "success"
                  ? "border-l-4 border-primary"
                  : "border border-border"
              }`}
            >
              <div className="font-semibold text-[14px] leading-tight">
                {t.title}
              </div>
              {t.description && (
                <div className="text-caption text-ink-secondary mt-0.5">
                  {t.description}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be inside ToastProvider");
  return ctx;
}

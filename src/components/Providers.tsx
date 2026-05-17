"use client";

import { ReactNode } from "react";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "./Toast";
import { MobileFrame } from "./MobileFrame";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <MobileFrame>
        <ToastProvider>{children}</ToastProvider>
      </MobileFrame>
    </StoreProvider>
  );
}

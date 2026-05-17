"use client";

import { ReactNode } from "react";

export function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8">
      <div
        className="relative bg-white shadow-2xl overflow-hidden"
        style={{
          width: 390,
          height: 844,
          borderRadius: 48,
          border: "10px solid #0f1419",
          boxShadow:
            "0 30px 80px rgba(15,20,25,0.25), 0 8px 24px rgba(15,20,25,0.15)",
        }}
      >
        {/* notch */}
        <div
          className="absolute left-1/2 -translate-x-1/2 bg-black z-50 rounded-full"
          style={{ top: 8, width: 110, height: 28 }}
        />
        <div className="relative w-full h-full bg-background overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

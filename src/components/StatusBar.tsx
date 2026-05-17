"use client";

import { Signal, Wifi, BatteryFull } from "lucide-react";

export function StatusBar({ dark = false }: { dark?: boolean }) {
  const color = dark ? "text-white" : "text-ink-primary";
  return (
    <div
      className={`flex items-center justify-between px-6 pt-2 pb-1 text-[14px] font-semibold ${color}`}
      style={{ height: 28 }}
    >
      <span className="tracking-tight">9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal size={14} strokeWidth={2.5} />
        <Wifi size={14} strokeWidth={2.5} />
        <BatteryFull size={18} strokeWidth={2.5} />
      </div>
    </div>
  );
}

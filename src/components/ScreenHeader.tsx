"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  right?: ReactNode;
  onBack?: () => void;
  transparent?: boolean;
  dark?: boolean;
};

export function ScreenHeader({
  title,
  right,
  onBack,
  transparent = false,
  dark = false,
}: Props) {
  const router = useRouter();
  return (
    <div
      className={cn(
        "flex items-center justify-between px-4 py-3 border-b",
        transparent ? "bg-transparent border-transparent" : "bg-white border-border",
        dark && "text-white"
      )}
    >
      <button
        onClick={() => (onBack ? onBack() : router.back())}
        className="w-9 h-9 -ml-2 flex items-center justify-center rounded-full active:bg-black/5"
        aria-label="Quay lại"
      >
        <ChevronLeft size={24} strokeWidth={2.2} />
      </button>
      <h1 className="text-[17px] font-semibold">{title}</h1>
      <div className="w-9 h-9 flex items-center justify-center">{right}</div>
    </div>
  );
}

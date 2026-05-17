"use client";

import { useRouter } from "next/navigation";
import { Plus, ChevronRight, Lock, Unlock } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/Button";

export default function JarsListPage() {
  const router = useRouter();
  const { state } = useStore();
  const total = state.jars.reduce((s, j) => s + j.current, 0);

  return (
    <PageShell>
      <div className="bg-hero-gradient px-5 pt-3 pb-6">
        <div className="text-caption text-ink-secondary">
          Tổng cộng trong hũ
        </div>
        <div className="text-[28px] font-bold gradient-text mt-1">
          {formatVnd(total)}
        </div>
        <div className="text-[13px] text-ink-secondary mt-1">
          {state.jars.length} hũ · Đã tiết kiệm được trong tháng:{" "}
          <strong className="text-primary">4.250.000 ₫</strong>
        </div>
      </div>

      <div className="px-5 -mt-3 mb-3">
        <Button
          fullWidth
          variant="secondary"
          onClick={() => router.push("/jars/new")}
        >
          <Plus size={18} />
          Tạo hũ mới
        </Button>
      </div>

      <div className="px-5 space-y-3">
        {state.jars.map((j) => {
          const pct = j.target
            ? Math.round((j.current / j.target) * 100)
            : null;
          const monthsLeft =
            j.target && j.monthlyContribution
              ? Math.ceil(
                  (j.target - j.current) / j.monthlyContribution
                )
              : null;
          return (
            <button
              key={j.id}
              onClick={() => router.push(`/jars/${j.id}`)}
              className="w-full text-left bg-white rounded-card shadow-card p-4 active:bg-background"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-[24px]">
                  {j.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <div className="font-semibold text-[15px] truncate">
                      {j.name}
                    </div>
                    {j.locked === "hard" ? (
                      <Lock size={12} className="text-warning" />
                    ) : (
                      <Unlock size={12} className="text-ink-secondary" />
                    )}
                  </div>
                  <div className="text-caption text-ink-secondary">
                    {formatVnd(j.current)}
                    {j.target && (
                      <span className="opacity-70">
                        {" "}
                        / {formatVnd(j.target)}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight size={18} className="text-ink-secondary" />
              </div>
              {j.target && pct !== null && (
                <div className="mt-3">
                  <ProgressBar value={pct} height={6} />
                  <div className="flex justify-between text-[11px] text-ink-secondary mt-1.5">
                    <span>{pct}% mục tiêu</span>
                    {monthsLeft && (
                      <span>
                        Còn ~{monthsLeft} tháng đạt mục tiêu
                      </span>
                    )}
                  </div>
                </div>
              )}
              {!j.target && (
                <div className="mt-3 text-[12px] text-primary font-semibold">
                  Hũ mở · Lãi gộp tháng này +12%
                </div>
              )}
            </button>
          );
        })}
      </div>
    </PageShell>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { ProgressBar } from "@/components/ProgressBar";
import { useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { useToast } from "@/components/Toast";

const QUICK = [200_000, 500_000, 1_000_000, 2_000_000];

export default function JarDeposit() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const [amount, setAmount] = useState(500_000);

  const jar = useMemo(
    () => state.jars.find((j) => j.id === id),
    [state.jars, id]
  );

  if (!jar) return null;

  const after = jar.current + amount;
  const newPct = jar.target ? Math.min(100, (after / jar.target) * 100) : 0;
  const insufficient = state.balance < amount;

  const confirm = () => {
    if (insufficient) {
      toast.push({
        title: "Không đủ tiền tự do",
        description: `Bạn còn ${formatVnd(state.balance)}`,
      });
      return;
    }
    setState((s) => ({
      ...s,
      balance: s.balance - amount,
      jars: s.jars.map((j) =>
        j.id === jar.id ? { ...j, current: j.current + amount } : j
      ),
    }));
    toast.push({
      title: `Đã nạp ${formatVnd(amount)} vào hũ ${jar.name}`,
      description: jar.target
        ? "Mục tiêu sẽ về sớm hơn 8 ngày 🎉"
        : "Hũ đang sinh lời thêm 💰",
      variant: "success",
    });
    router.back();
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title={`Nạp vào hũ ${jar.name}`} />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-4">
        <div className="text-center">
          <div className="text-caption text-ink-secondary">
            Nguồn: Tiền tự do · còn {formatVnd(state.balance)}
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value || 0))}
            className="w-full text-center text-[40px] font-bold tracking-tight bg-transparent focus:outline-none mt-2 gradient-text"
          />
          <div className="text-caption text-ink-secondary">VNĐ</div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4">
          {QUICK.map((q) => (
            <button
              key={q}
              onClick={() => setAmount(q)}
              className={`h-9 rounded-full text-[12px] font-medium border ${
                amount === q
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-ink-primary border-border"
              }`}
            >
              {q >= 1_000_000 ? `${q / 1_000_000}tr` : `${q / 1000}k`}
            </button>
          ))}
        </div>

        {/* Preview */}
        <div className="mt-6 bg-background rounded-card p-4">
          <div className="text-caption text-ink-secondary">
            Sau khi nạp
          </div>
          <div className="text-heading-m mt-1">
            {jar.emoji} {formatVnd(after)}{" "}
            {jar.target && (
              <span className="text-ink-secondary text-[14px] font-normal">
                / {formatVnd(jar.target)}
              </span>
            )}
          </div>
          {jar.target && (
            <div className="mt-3">
              <ProgressBar value={newPct} height={8} />
              <div className="text-[12px] text-primary font-semibold mt-2">
                Mục tiêu về sớm hơn ~8 ngày 🎉
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 border-t border-border">
        <Button fullWidth onClick={confirm} disabled={amount <= 0}>
          Nạp {formatVnd(amount)}
        </Button>
      </div>
    </div>
  );
}

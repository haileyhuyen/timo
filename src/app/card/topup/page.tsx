"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { computeVcardBalance, useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { useToast } from "@/components/Toast";

const QUICK = [200_000, 500_000, 1_000_000, 2_000_000];

export default function CardTopup() {
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const [amount, setAmount] = useState(500_000);

  const balance = useMemo(
    () => computeVcardBalance(state.vcardHistory),
    [state.vcardHistory]
  );

  const confirm = () => {
    if (amount > state.balance) {
      toast.push({
        title: "Không đủ tiền tự do",
        description: `Bạn còn ${formatVnd(state.balance)}`,
      });
      return;
    }
    setState((s) => ({
      ...s,
      balance: s.balance - amount,
      vcardHistory: [
        {
          id: `top-${Date.now()}`,
          type: "topup",
          amount,
          date: new Date().toISOString(),
          source: "Tiền tự do",
          txnCode: `TOP-${Date.now()}`,
        },
        ...s.vcardHistory,
      ],
    }));
    toast.push({
      title: `Đã nạp ${formatVnd(amount)} vào thẻ ảo`,
      description: `Số dư thẻ: ${formatVnd(balance + amount)}`,
      variant: "success",
    });
    router.back();
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title="Nạp vào thẻ ảo" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5">
        <div className="text-center">
          <div className="text-caption text-ink-secondary">
            Từ: Tiền tự do · còn {formatVnd(state.balance)}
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

        <div className="mt-6 bg-background rounded-card p-4">
          <div className="text-caption text-ink-secondary">Sau khi nạp</div>
          <div className="text-heading-m mt-1">
            Số dư thẻ: {formatVnd(balance + amount)}
          </div>
          <div className="text-[12px] text-ink-secondary mt-2 leading-relaxed">
            Lần nạp này sẽ giúp bạn dừng lại 1 lần trước khi quyết định mua —
            đó là khoảnh khắc Timo đứng cùng bạn.
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-border">
        <Button fullWidth onClick={confirm}>
          Nạp {formatVnd(amount)}
        </Button>
      </div>
    </div>
  );
}

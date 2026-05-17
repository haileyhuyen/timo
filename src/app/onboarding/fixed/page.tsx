"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore, FixedExpense, SplitMode } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { useToast } from "@/components/Toast";

const CATEGORIES = [
  "Tiền nhà",
  "Điện/Nước/Internet",
  "Subscription (Netflix, Spotify)",
  "Bảo hiểm",
  "Học phí / khoá học",
  "Trả góp",
  "Khác",
];

type Row = { id: string; category: string; amount: number };

const PREFILL: Row[] = [
  { id: "r1", category: "Tiền nhà", amount: 4_000_000 },
  { id: "r2", category: "Điện/Nước/Internet", amount: 1_200_000 },
  {
    id: "r3",
    category: "Subscription (Netflix, Spotify)",
    amount: 300_000,
  },
  { id: "r4", category: "Khác", amount: 0 },
  { id: "r5", category: "Khác", amount: 0 },
];

function subtitleFor(mode: SplitMode | null): string {
  switch (mode) {
    case "50-30-20":
      return "Khai báo nhanh để Timo tính đúng số tiền tự do trong nhóm 50% Nhu cầu thiết yếu. Sau này Timo sẽ tự nhận diện các khoản phát sinh khác.";
    case "6-jars":
      return "Khai báo nhanh để Timo tính đúng số tiền tự do trong lọ Nhu cầu thiết yếu (55%). Sau này Timo sẽ tự nhận diện các khoản phát sinh khác.";
    case "timo":
      return "Khai báo nhanh để Timo gợi ý tỉ lệ chia hợp lý nhất cho bạn. Sau này Timo sẽ tự nhận diện các khoản phát sinh khác.";
    case "custom":
      return "Khai báo các khoản cố định để Timo trừ trước khi bạn chia % vào các hũ tự thiết lập.";
    default:
      return "Khai báo nhanh để Timo tính đúng số tiền tự do trong lọ Nhu cầu thiết yếu. Sau này Timo sẽ tự nhận diện các khoản phát sinh khác.";
  }
}

export default function OnboardingFixed() {
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const [rows, setRows] = useState<Row[]>(PREFILL);

  const update = (id: string, patch: Partial<Row>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const total = rows.reduce((s, r) => s + (r.amount || 0), 0);

  const finish = (skipExpenses: boolean) => {
    if (!skipExpenses) {
      const fixedExpenses: FixedExpense[] = rows
        .filter((r) => r.amount > 0)
        .map((r) => ({
          id: r.id,
          category: r.category,
          amount: r.amount,
        }));
      setState((s) => ({
        ...s,
        fixedExpenses,
        onboarded: true,
      }));
    } else {
      setState((s) => ({ ...s, onboarded: true }));
    }
    toast.push({
      title: "Đã thiết lập xong",
      description: "Mở app vào ngày lương về để xem điều kỳ diệu nha 🌱",
      variant: "success",
    });
    router.push("/home");
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title="Khoản cố định" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-6 pt-2 pb-4">
        <Stepper step={4} total={4} />

        <h2 className="text-heading-l mt-4">
          5 khoản chi cố định lớn nhất của bạn?
        </h2>
        <p className="text-caption text-ink-secondary mt-1 leading-relaxed">
          {subtitleFor(state.splitMode)}
        </p>

        <div className="mt-5 space-y-3">
          {rows.map((r, idx) => (
            <div
              key={r.id}
              className="bg-background rounded-card p-3 flex items-center gap-3"
            >
              <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-[13px] font-semibold flex items-center justify-center">
                {idx + 1}
              </div>
              <div className="flex-1 grid grid-cols-2 gap-2">
                <select
                  value={r.category}
                  onChange={(e) =>
                    update(r.id, { category: e.target.value })
                  }
                  className="bg-white border border-border rounded-lg px-2 h-10 text-[13px] focus:outline-none focus:border-primary"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  inputMode="numeric"
                  value={r.amount || ""}
                  placeholder="0 ₫"
                  onChange={(e) =>
                    update(r.id, { amount: Number(e.target.value || 0) })
                  }
                  className="bg-white border border-border rounded-lg px-3 h-10 text-[13px] text-right focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 px-3 py-2 bg-primary/5 rounded-lg flex items-center justify-between">
          <span className="text-caption text-ink-secondary">
            Tổng cố định / tháng
          </span>
          <span className="font-semibold text-primary text-[15px]">
            {formatVnd(total)}
          </span>
        </div>

        <button
          onClick={() => finish(true)}
          className="block mx-auto mt-5 text-ink-secondary text-[14px]"
        >
          Để Timo tự đoán sau
        </button>
      </div>

      <div className="p-6 border-t border-border">
        <Button fullWidth onClick={() => finish(false)}>
          Hoàn tất
        </Button>
      </div>
    </div>
  );
}

function Stepper({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-full ${
            i < step ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </div>
  );
}

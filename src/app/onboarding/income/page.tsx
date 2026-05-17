"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { Calendar, Wallet } from "lucide-react";
import { formatVnd } from "@/lib/utils";

export default function OnboardingIncome() {
  const router = useRouter();
  const { setState } = useStore();
  const [day, setDay] = useState(25);
  const [income, setIncome] = useState(15_000_000);

  const next = () => {
    setState((s) => ({
      ...s,
      user: { ...s.user, salaryDay: day, avgIncome: income },
    }));
    router.push("/onboarding/split");
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title="Thu nhập định kỳ" />

      <div className="px-6 pt-2 flex-1">
        <Stepper step={2} total={4} />

        <h2 className="text-heading-l mt-4">Lương về vào ngày nào?</h2>
        <p className="text-caption text-ink-secondary mt-1">
          Chọn ngày trong tháng để Timo biết khi nào cần phân bổ tự động.
        </p>

        <div className="mt-4 bg-background rounded-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Calendar size={20} />
          </div>
          <div className="flex-1">
            <div className="text-caption text-ink-secondary">
              Ngày trong tháng
            </div>
            <div className="text-heading-m">Ngày {day}</div>
          </div>
        </div>
        <input
          type="range"
          min={1}
          max={28}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          className="w-full mt-3 accent-primary"
        />

        <h2 className="text-heading-l mt-8">Lương trung bình hàng tháng</h2>
        <p className="text-caption text-ink-secondary mt-1">
          Bạn có thể chỉnh sau trong Cài đặt.
        </p>
        <div className="mt-4 bg-background rounded-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Wallet size={20} />
          </div>
          <div className="flex-1">
            <div className="text-caption text-ink-secondary">Lương / tháng</div>
            <input
              type="number"
              value={income}
              onChange={(e) => setIncome(Number(e.target.value || 0))}
              className="w-full bg-transparent text-heading-m font-semibold focus:outline-none"
            />
            <div className="text-caption text-primary mt-0.5">
              ≈ {formatVnd(income)}
            </div>
          </div>
        </div>

        <button
          onClick={() => router.push("/onboarding/split")}
          className="block mx-auto mt-6 text-ink-secondary text-[14px]"
        >
          Bỏ qua, dùng mặc định
        </button>
      </div>

      <div className="p-6">
        <Button fullWidth onClick={next}>
          Tiếp tục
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

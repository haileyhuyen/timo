"use client";

import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";
import { Bug, Sparkles, RotateCcw, Banknote } from "lucide-react";

export default function DebugPage() {
  const router = useRouter();
  const { state, setState, reset } = useStore();
  const toast = useToast();

  const triggerSalary = () => {
    setState((s) => ({
      ...s,
      salaryDemoMode: true,
      salaryNotifSeen: false,
    }));
    toast.push({
      title: "Đã bật flow Lương về",
      description: "Quay về Home để xem bottom sheet.",
    });
    router.push("/home");
  };

  const resetAll = () => {
    reset();
    toast.push({
      title: "Đã reset toàn bộ data",
      description: "Bạn được đưa về trạng thái user mới.",
    });
    setTimeout(() => router.push("/login"), 200);
  };

  const setStreak = (n: number) => {
    setState((s) => ({ ...s, streak: n }));
    toast.push({ title: `Streak = ${n}` });
  };

  const refillCash = () => {
    setState((s) => ({
      ...s,
      balance: 4_250_000,
    }));
    toast.push({
      title: "Đã refill số dư tiền tự do",
      description: "Số dư thẻ ảo & weekly spent auto-tính từ lịch sử.",
    });
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader title="Debug · Demo tools" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-6 space-y-3">
        <Card
          icon={<Sparkles size={18} />}
          title="Trigger flow Lương về"
          desc="Khi quay về Home, bottom sheet sẽ pop lên báo lương 15tr vừa về."
          action={
            <Button onClick={triggerSalary} size="md">
              Bật & về Home
            </Button>
          }
        />

        <Card
          icon={<Banknote size={18} />}
          title="Refill số dư"
          desc="Trả tiền tự do về 4.25tr, thẻ ảo về 350k, đã chi tuần về 1.2tr."
          action={
            <Button variant="secondary" onClick={refillCash} size="md">
              Refill
            </Button>
          }
        />

        <Card
          icon={<Bug size={18} />}
          title={`Streak hiện tại: ${state.streak}`}
          desc="Đổi nhanh streak để test UI."
          action={
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setStreak(0)}>
                0
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setStreak(4)}>
                4
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setStreak(12)}>
                12
              </Button>
            </div>
          }
        />

        <Card
          icon={<RotateCcw size={18} />}
          title="Reset toàn bộ data"
          desc="Xoá localStorage, đưa app về trạng thái user mới."
          action={
            <Button variant="danger" onClick={resetAll} size="md">
              Reset
            </Button>
          }
        />

        <div className="text-center text-[11px] text-ink-secondary mt-2">
          Mọi thao tác chỉ ảnh hưởng prototype trên thiết bị này.
        </div>
      </div>
    </div>
  );
}

function Card({
  icon,
  title,
  desc,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  action: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-card shadow-card p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[14px]">{title}</div>
          <div className="text-caption text-ink-secondary mt-0.5 leading-relaxed">
            {desc}
          </div>
        </div>
      </div>
      <div className="mt-3 flex justify-end">{action}</div>
    </div>
  );
}

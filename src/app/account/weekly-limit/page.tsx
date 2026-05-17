"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { BottomSheet } from "@/components/BottomSheet";
import { Info } from "lucide-react";

export default function WeeklyLimitPage() {
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const [enabled, setEnabled] = useState(true);
  const [limit, setLimit] = useState(state.weeklyLimit);
  const [whyOpen, setWhyOpen] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const save = () => {
    if (limit > state.weeklyLimit) {
      // raising limit → 5s countdown
      setCountdown(5);
      const intv = setInterval(() => {
        setCountdown((c) => {
          if (c === null) return null;
          if (c <= 1) {
            clearInterval(intv);
            setState((s) => ({ ...s, weeklyLimit: limit }));
            toast.push({
              title: "Đã cập nhật limit tuần",
              description: `Giới hạn mới: ${formatVnd(limit)}`,
              variant: "success",
            });
            setCountdown(null);
            router.back();
            return null;
          }
          return c - 1;
        });
      }, 1000);
    } else {
      setState((s) => ({ ...s, weeklyLimit: limit }));
      toast.push({
        title: "Đã cập nhật limit tuần",
        description: `Giới hạn mới: ${formatVnd(limit)}`,
        variant: "success",
      });
      router.back();
    }
  };

  const monthlyEstimate = limit * 4;

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader title="Limit tuần" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-6">
        <div className="bg-white rounded-card shadow-card p-5">
          <div className="flex items-center justify-between">
            <div className="font-semibold text-[15px]">
              Bật giới hạn chi tiêu tuần
            </div>
            <Toggle on={enabled} onChange={setEnabled} />
          </div>
          <div className="text-caption text-ink-secondary mt-1 leading-relaxed">
            Khi đạt limit, mọi thanh toán mới qua thẻ ảo sẽ bị từ chối cho đến
            tuần sau.
          </div>
        </div>

        {enabled && (
          <div className="bg-white rounded-card shadow-card p-5 mt-3">
            <div className="text-caption text-ink-secondary">
              Giới hạn / tuần
            </div>
            <div className="text-[28px] font-bold gradient-text mt-1">
              {formatVnd(limit)}
            </div>
            <input
              type="range"
              min={500_000}
              max={5_000_000}
              step={100_000}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full mt-3 accent-primary"
            />
            <div className="flex justify-between text-[11px] text-ink-secondary mt-1">
              <span>500k</span>
              <span>5tr</span>
            </div>

            <div className="mt-4 p-3 bg-primary/5 rounded-card text-[12px] leading-relaxed">
              Với <strong>{formatVnd(limit)}/tuần</strong>, bạn sẽ tiêu khoảng{" "}
              <strong>{formatVnd(monthlyEstimate)}/tháng</strong> — phù hợp nếu
              kết hợp với việc nạp tiền có chủ đích vào thẻ.
            </div>

            <div className="mt-3 p-3 bg-warning/10 rounded-card text-[12px] leading-relaxed">
              ⚠️ Khi đạt limit, mọi thanh toán mới sẽ bị từ chối. Bạn có thể
              tăng limit trong Cài đặt nhưng phải chờ 5 giây để xác nhận.
            </div>
          </div>
        )}

        <button
          onClick={() => setWhyOpen(true)}
          className="mt-4 mx-auto flex items-center gap-1.5 text-primary text-[13px] font-semibold"
        >
          <Info size={14} />
          Vì sao có Limit tuần?
        </button>
      </div>

      <div className="p-5 border-t border-border bg-white">
        <Button fullWidth onClick={save} disabled={countdown !== null}>
          {countdown !== null
            ? `Đợi ${countdown}s để xác nhận tăng limit…`
            : "Lưu thay đổi"}
        </Button>
      </div>

      <BottomSheet
        open={whyOpen}
        onClose={() => setWhyOpen(false)}
        title="Vì sao có Limit tuần?"
      >
        <p className="text-body text-ink-primary leading-relaxed">
          Limit tuần giúp bạn không phải dựa vào ý chí mỗi lần muốn mua.
        </p>
        <p className="text-body text-ink-secondary leading-relaxed mt-3">
          Đặt một con số an toàn từ đầu tuần, Timo sẽ giữ giúp bạn — và việc
          tăng limit cần 5 giây chờ để bạn không quyết định lúc cảm xúc cao.
        </p>
        <Button
          variant="secondary"
          fullWidth
          className="mt-5"
          onClick={() => setWhyOpen(false)}
        >
          Đã hiểu
        </Button>
      </BottomSheet>
    </div>
  );
}

function Toggle({
  on,
  onChange,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`w-12 h-7 rounded-full p-0.5 transition-colors ${
        on ? "bg-primary" : "bg-border"
      }`}
    >
      <div
        className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${
          on ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

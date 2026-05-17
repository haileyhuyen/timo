"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { ArrowDownToLine, ArrowUpFromLine, Info, Lock, Unlock } from "lucide-react";
import { BottomSheet } from "@/components/BottomSheet";
import { useToast } from "@/components/Toast";

export default function JarDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const [lockInfoOpen, setLockInfoOpen] = useState(false);

  const jar = useMemo(
    () => state.jars.find((j) => j.id === params.id),
    [state.jars, params.id]
  );

  if (!jar) {
    return (
      <div className="absolute inset-0 flex flex-col bg-background">
        <StatusBar />
        <ScreenHeader title="Hũ tiền" />
        <div className="flex-1 flex items-center justify-center text-ink-secondary text-body">
          Không tìm thấy hũ này.
        </div>
      </div>
    );
  }

  const pct = jar.target
    ? Math.round((jar.current / jar.target) * 100)
    : 100;

  const toggleLock = () => {
    setState((s) => ({
      ...s,
      jars: s.jars.map((j) =>
        j.id === jar.id
          ? { ...j, locked: j.locked === "hard" ? "soft" : "hard" }
          : j
      ),
    }));
    toast.push({
      title:
        jar.locked === "hard"
          ? "Đã chuyển sang khoá mềm"
          : "Đã chuyển sang khoá cứng",
      description:
        jar.locked === "hard"
          ? "Rút hũ chỉ cần xác nhận."
          : "Rút hũ cần mật khẩu rút hũ.",
    });
  };

  // Mock history
  const history = [
    { id: "h1", at: "10/05", type: "in" as const, amount: 1_500_000 },
    { id: "h2", at: "01/05", type: "in" as const, amount: 1_500_000 },
    { id: "h3", at: "20/04", type: "out" as const, amount: 500_000 },
    { id: "h4", at: "10/04", type: "in" as const, amount: 1_500_000 },
  ];

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader
        title={jar.name}
        right={
          <button onClick={toggleLock} className="text-ink-secondary p-1">
            {jar.locked === "hard" ? (
              <Lock size={20} className="text-warning" />
            ) : (
              <Unlock size={20} />
            )}
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-4">
        {/* Hero */}
        <div className="bg-hero-gradient px-5 pt-5 pb-6 text-center">
          <div className="text-[56px] leading-none">{jar.emoji}</div>
          <div className="text-heading-l mt-2">{jar.name}</div>
          <div className="gradient-text text-[32px] font-bold mt-3">
            {formatVnd(jar.current)}
          </div>
          {jar.target && (
            <div className="text-caption text-ink-secondary mt-1">
              Mục tiêu {formatVnd(jar.target)}
            </div>
          )}
          {jar.target && (
            <div className="px-3 mt-4">
              <ProgressBar value={pct} height={10} />
              <div className="text-[12px] mt-2 text-ink-secondary">
                {pct}% mục tiêu · Tốc độ hiện tại đạt mục tiêu sau ~4 tháng
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-5 -mt-3 grid grid-cols-2 gap-3">
          <Button
            onClick={() => router.push(`/jars/${jar.id}/deposit`)}
            className="h-12"
          >
            <ArrowDownToLine size={18} />
            Nạp thêm
          </Button>
          <Button
            variant="secondary"
            onClick={() => router.push(`/jars/${jar.id}/withdraw`)}
            className="h-12"
          >
            <ArrowUpFromLine size={18} />
            Rút khẩn cấp
          </Button>
        </div>

        {/* Lock setting */}
        <div className="px-5 mt-5">
          <button
            onClick={() => setLockInfoOpen(true)}
            className="w-full text-left bg-white rounded-card shadow-card p-4 flex items-center gap-3 active:bg-background"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Info size={18} />
            </div>
            <div className="flex-1">
              <div className="text-[14px] font-semibold">
                {jar.locked === "hard" ? "Khoá cứng (đang bật)" : "Khoá mềm"}
              </div>
              <div className="text-caption text-ink-secondary mt-0.5">
                Vì sao hũ có khoá?
              </div>
            </div>
          </button>
        </div>

        {/* History */}
        <div className="px-5 mt-5">
          <div className="text-heading-m mb-2">Lịch sử nạp / rút</div>
          <div className="bg-white rounded-card shadow-card divide-y divide-border">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                      h.type === "in"
                        ? "bg-primary/10 text-primary"
                        : "bg-warning/10 text-warning"
                    }`}
                  >
                    {h.type === "in" ? (
                      <ArrowDownToLine size={16} />
                    ) : (
                      <ArrowUpFromLine size={16} />
                    )}
                  </div>
                  <div>
                    <div className="text-[14px] font-medium">
                      {h.type === "in" ? "Nạp vào hũ" : "Rút khỏi hũ"}
                    </div>
                    <div className="text-[11px] text-ink-secondary">
                      {h.at}/2026
                    </div>
                  </div>
                </div>
                <div
                  className={`text-[14px] font-semibold ${
                    h.type === "in" ? "text-success" : "text-warning"
                  }`}
                >
                  {h.type === "in" ? "+" : "-"}
                  {formatVnd(h.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <BottomSheet
        open={lockInfoOpen}
        onClose={() => setLockInfoOpen(false)}
        title="Khoá cứng / Khoá mềm"
      >
        <p className="text-body text-ink-primary leading-relaxed">
          <strong>Khoá cứng</strong> dùng mật khẩu riêng để bạn không vô tình
          rút trong lúc cảm xúc lên cao.
        </p>
        <p className="text-body text-ink-secondary leading-relaxed mt-3">
          Bạn vẫn có nút <strong className="text-ink-primary">Rút khẩn cấp</strong> khi thật
          sự cần — vì đây là tiền của bạn.
        </p>
        <div className="mt-4 p-3 bg-primary/5 rounded-card text-[13px] text-ink-secondary leading-relaxed">
          Khoá mềm = 1 tap xác nhận. Khoá cứng = mật khẩu rút hũ.
        </div>
        <Button
          variant="secondary"
          fullWidth
          className="mt-5"
          onClick={() => setLockInfoOpen(false)}
        >
          Đã hiểu
        </Button>
      </BottomSheet>
    </div>
  );
}

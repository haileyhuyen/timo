"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  Menu,
  Wallet,
  ArrowLeftRight,
  QrCode,
  CreditCard,
  PiggyBank,
  ChevronRight,
  Plus,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CountUp } from "@/components/CountUp";
import { ProgressBar } from "@/components/ProgressBar";
import { BottomSheet } from "@/components/BottomSheet";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { formatVnd, formatVndShort } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { useGreeting } from "@/components/Greeting";

export default function HomePage() {
  const router = useRouter();
  const { state, setState, ready } = useStore();
  const toast = useToast();
  const greeting = useGreeting();
  const [salarySheet, setSalarySheet] = useState(false);
  const shownRef = useRef(false);

  // If not onboarded, redirect — but allow first load via splash → login
  useEffect(() => {
    if (!ready) return;
    if (!state.onboarded) {
      router.replace("/login");
    }
  }, [ready, state.onboarded, router]);

  // Salary popup logic (demo flag)
  useEffect(() => {
    if (!ready) return;
    if (state.salaryDemoMode && !state.salaryNotifSeen && !shownRef.current) {
      shownRef.current = true;
      const t = setTimeout(() => setSalarySheet(true), 600);
      return () => clearTimeout(t);
    }
  }, [ready, state.salaryDemoMode, state.salaryNotifSeen]);

  const dailyAllowance = Math.round(state.balance / 30);
  const monthlyBudget = state.user.avgIncome * 0.45;
  const spentSoFar = monthlyBudget - state.balance;
  const progress = Math.max(
    0,
    Math.min(100, (spentSoFar / monthlyBudget) * 100)
  );

  const onSalaryNapKhanCap = () => {
    setState((s) => ({
      ...s,
      jars: s.jars.map((j) =>
        j.id === "emergency"
          ? { ...j, current: j.current + 2_000_000 }
          : j
      ),
      salaryNotifSeen: true,
      salaryDemoMode: false,
    }));
    setSalarySheet(false);
    toast.push({
      title: "Đã nạp 2.000.000 ₫ vào hũ Khẩn cấp",
      description: "Hũ Khẩn cấp còn thiếu 6.000.000 ₫",
      variant: "success",
    });
  };

  const onSalaryDismiss = () => {
    setState((s) => ({ ...s, salaryNotifSeen: true, salaryDemoMode: false }));
    setSalarySheet(false);
  };

  if (!ready || !state.onboarded) {
    return <PageShell><div /></PageShell>;
  }

  return (
    <PageShell>
      {/* Zone A: Header with gradient + illustration */}
      <div className="relative bg-hero-gradient px-5 pt-3 pb-6 overflow-hidden">
        <svg
          className="absolute right-0 top-0 h-full opacity-90 pointer-events-none"
          width="160"
          height="180"
          viewBox="0 0 160 180"
        >
          <circle cx="120" cy="40" r="40" fill="#00D964" opacity="0.18" />
          <circle cx="140" cy="120" r="22" fill="#00B14F" opacity="0.20" />
          <path
            d="M30,140 Q70,90 130,110"
            stroke="#00B14F"
            strokeWidth="2"
            opacity="0.30"
            fill="none"
          />
          <rect
            x="80"
            y="80"
            width="36"
            height="24"
            rx="6"
            fill="white"
            opacity="0.6"
          />
        </svg>
        <div className="relative flex items-center justify-between">
          <button
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center active:bg-black/5"
            onClick={() => router.push("/account")}
          >
            <Menu size={22} />
          </button>
          <button
            onClick={() => router.push("/coming-soon?title=Thông báo")}
            className="relative w-10 h-10 rounded-full flex items-center justify-center active:bg-black/5"
          >
            <Bell size={22} />
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-danger" />
          </button>
        </div>
        <div className="relative mt-1">
          <div className="text-[14px] text-ink-secondary">
            {greeting},
          </div>
          <div className="text-[20px] font-bold leading-tight">
            {state.user.name}
          </div>
        </div>
      </div>

      {/* Zone B: Hero card "Số tiền tự do" */}
      <div className="px-5 -mt-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-hero shadow-hero p-5 border border-border/60"
        >
          <div className="text-caption text-ink-secondary">
            Tháng này bạn còn xài tự do
          </div>
          <div className="mt-2">
            <CountUp
              value={state.balance}
              className="gradient-text text-[32px] font-bold tracking-tight"
            />
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-caption text-ink-secondary">
            <span>💰</span>
            <span>
              ~{formatVnd(dailyAllowance)}/ngày · còn 30 ngày
            </span>
          </div>

          <div className="mt-4">
            <ProgressBar value={progress} height={8} />
            <div className="flex justify-between text-[11px] text-ink-secondary mt-1.5">
              <span>Đã tiêu {Math.round(progress)}%</span>
              <span>Còn {Math.round(100 - progress)}%</span>
            </div>
          </div>

          <button
            onClick={() => router.push("/home/detail")}
            className="mt-4 inline-flex items-center gap-1 text-primary font-semibold text-[14px]"
          >
            Xem chi tiết
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>

      {/* Zone C: Quick actions */}
      <div className="mt-5 px-5">
        <div className="bg-white rounded-card shadow-card p-4 grid grid-cols-5 gap-1">
          <QuickAction
            icon={<Wallet size={22} />}
            label={"Tài khoản\n& Thẻ"}
            onClick={() =>
              router.push("/coming-soon?title=Tài khoản & Thẻ vật lý")
            }
          />
          <QuickAction
            icon={<ArrowLeftRight size={22} />}
            label={"Chuyển\n& Thanh toán"}
            onClick={() =>
              router.push("/coming-soon?title=Chuyển khoản & Thanh toán")
            }
          />
          <QuickAction
            icon={<QrCode size={22} />}
            label={"Quét mã\nQR"}
            onClick={() => router.push("/coming-soon?title=Quét mã QR")}
          />
          <QuickAction
            icon={<CreditCard size={22} />}
            label={"Thẻ ảo\nTMĐT"}
            onClick={() => router.push("/card")}
            highlight
          />
          <QuickAction
            icon={<PiggyBank size={22} />}
            label={"Hũ tiền\nmục tiêu"}
            onClick={() => router.push("/jars")}
            highlight
          />
        </div>
      </div>

      {/* Zone D: Jars preview */}
      <div className="mt-5">
        <div className="px-5 flex items-center justify-between mb-3">
          <div className="text-heading-m">Hũ tiền của bạn</div>
          <button
            onClick={() => router.push("/jars")}
            className="text-primary text-[13px] font-semibold flex items-center gap-0.5"
          >
            Xem tất cả <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-1">
          {state.jars.map((j) => {
            const pct = j.target
              ? Math.round((j.current / j.target) * 100)
              : 100;
            return (
              <button
                key={j.id}
                onClick={() => router.push(`/jars/${j.id}`)}
                className="shrink-0 w-[150px] bg-white rounded-card shadow-card p-3 text-left active:bg-background"
              >
                <div className="text-[22px]">{j.emoji}</div>
                <div className="font-semibold text-[14px] mt-1.5 truncate">
                  {j.name}
                </div>
                <div className="text-[12px] text-ink-secondary mt-0.5">
                  {j.target ? (
                    <>
                      {formatVndShort(j.current)}/{formatVndShort(j.target)}
                    </>
                  ) : (
                    <>
                      {formatVndShort(j.current)} ·{" "}
                      <span className="text-primary font-semibold">+12%</span>
                    </>
                  )}
                </div>
                <div className="mt-2">
                  <ProgressBar
                    value={pct}
                    height={5}
                    fillClassName={
                      j.id === "emergency"
                        ? "bg-warning"
                        : "bg-primary-gradient"
                    }
                  />
                </div>
              </button>
            );
          })}
          <button
            onClick={() => router.push("/jars/new")}
            className="shrink-0 w-[120px] rounded-card border-2 border-dashed border-border flex flex-col items-center justify-center text-ink-secondary active:bg-white/60"
          >
            <Plus size={22} />
            <div className="text-[12px] mt-1 font-medium">Tạo hũ mới</div>
          </button>
        </div>
      </div>

      {/* Zone E: Promo + News */}
      <div className="mt-5 px-5 space-y-3 pb-6">
        <PromoCard
          emoji="🛡️"
          title="Bật Limit tuần"
          desc="Giúp bạn tự kiểm soát chi tiêu Shopee/TikTok."
          actionLabel="Bật ngay"
          onClick={() => router.push("/account/weekly-limit")}
        />
        <NewsCard
          title="Báo cáo tuần này đã sẵn sàng"
          desc="Bạn từ chối 2/4 giao dịch impulse, tiết kiệm 2.05tr 🎉"
          onClick={() => router.push("/report")}
        />
      </div>

      <BottomSheet open={salarySheet} onClose={onSalaryDismiss}>
        <div className="text-center pt-1">
          <div className="text-[40px]">🎉</div>
          <div className="text-heading-m mt-1">
            Lương 15.000.000 ₫ vừa về tài khoản
          </div>
        </div>
        <div className="mt-4 bg-background rounded-card p-4">
          <div className="text-[14px] text-ink-primary leading-relaxed">
            Tháng này bạn nhận thêm{" "}
            <strong className="text-primary">2.000.000 ₫</strong> so với trung bình.
          </div>
          <div className="text-caption text-ink-secondary mt-2 leading-relaxed">
            💡 Timo gợi ý nạp vào hũ <strong>Khẩn cấp</strong> (đang còn thiếu
            8tr) trước khi tính tiền tự do nhé.
          </div>
        </div>
        <div className="mt-3 p-3 bg-primary/5 rounded-card text-caption text-ink-secondary leading-relaxed">
          <Sparkles size={14} className="inline mr-1 text-primary" />
          Timo so sánh lương tháng này với trung bình 3 tháng gần nhất. Nếu
          chênh &gt; 20% sẽ gợi ý phân bổ phần dư vào hũ Khẩn cấp trước.
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onSalaryDismiss}>
            Để sau
          </Button>
          <Button onClick={onSalaryNapKhanCap}>Nạp vào Khẩn cấp</Button>
        </div>
      </BottomSheet>
    </PageShell>
  );
}

function QuickAction({
  icon,
  label,
  onClick,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  highlight?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 py-1 active:scale-95 transition-transform"
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
          highlight
            ? "bg-primary text-white"
            : "bg-primary/10 text-primary"
        }`}
      >
        {icon}
      </div>
      <div className="text-[10.5px] text-ink-primary leading-tight text-center whitespace-pre-line">
        {label}
      </div>
    </button>
  );
}

function PromoCard({
  emoji,
  title,
  desc,
  actionLabel,
  onClick,
}: {
  emoji: string;
  title: string;
  desc: string;
  actionLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-card shadow-card p-4 flex items-center gap-3 active:bg-background"
    >
      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-[22px]">
        {emoji}
      </div>
      <div className="flex-1">
        <div className="font-semibold text-[14px]">{title}</div>
        <div className="text-caption text-ink-secondary mt-0.5">{desc}</div>
      </div>
      <span className="text-primary text-[13px] font-semibold">
        {actionLabel}
      </span>
    </button>
  );
}

function NewsCard({
  title,
  desc,
  onClick,
}: {
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-card p-4 bg-gradient-to-br from-primary/8 to-primary-light/8 border border-primary/20 active:opacity-90"
    >
      <div className="text-caption font-semibold uppercase tracking-wide text-primary">
        Báo cáo tuần
      </div>
      <div className="font-semibold text-[14px] mt-1">{title}</div>
      <div className="text-caption text-ink-secondary mt-0.5">{desc}</div>
    </button>
  );
}

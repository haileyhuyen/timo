"use client";

import { useState } from "react";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { ProgressBar } from "@/components/ProgressBar";
import { BottomSheet } from "@/components/BottomSheet";
import { Button } from "@/components/Button";
import { Info, Pencil, TrendingUp } from "lucide-react";

export default function FreeMoneyDetail() {
  const { state } = useStore();
  const [autoOpen, setAutoOpen] = useState(false);

  const income = state.user.avgIncome;
  const fixedTotal = state.fixedExpenses.reduce((s, e) => s + e.amount, 0);
  const jarTotal = state.jars.reduce(
    (s, j) => s + (j.monthlyContribution ?? 0),
    0
  );
  const free = state.balance;

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader title="Số tiền tự do" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-8 space-y-4">
        {/* Hero summary */}
        <div className="bg-white rounded-hero shadow-card p-5 text-center">
          <div className="text-caption text-ink-secondary">
            Tháng này bạn còn xài tự do
          </div>
          <div className="gradient-text text-[40px] font-bold mt-2 tracking-tight">
            {formatVnd(free)}
          </div>
          <div className="text-[13px] text-ink-secondary mt-1">
            ~{formatVnd(Math.round(free / 30))}/ngày · còn 30 ngày
          </div>
        </div>

        {/* Phép tính minh bạch */}
        <div className="bg-white rounded-card shadow-card p-5">
          <div className="flex items-center justify-between">
            <div className="text-heading-m">Phép tính minh bạch</div>
            <span className="text-caption text-ink-secondary">
              Tháng 5/2026
            </span>
          </div>

          <div className="mt-4 space-y-2.5 text-[14px]">
            <RowLine label="Lương về" amount={income} positive />
            <Divider />
            <div className="text-caption text-ink-secondary">
              Khoản cố định (đã trừ)
            </div>
            {state.fixedExpenses.map((e) => (
              <RowLine
                key={e.id}
                label={`   └ ${e.category}`}
                amount={-e.amount}
                sub
                editable
              />
            ))}
            <RowLine label="Tổng cố định" amount={-fixedTotal} bold />
            <Divider />
            <div className="text-caption text-ink-secondary">Đã chia vào hũ</div>
            {state.jars.map(
              (j) =>
                j.monthlyContribution && (
                  <RowLine
                    key={j.id}
                    label={`   └ ${j.name}`}
                    amount={-j.monthlyContribution}
                    sub
                  />
                )
            )}
            <RowLine label="Tổng vào hũ" amount={-jarTotal} bold />
            <Divider thick />
            <div className="flex items-center justify-between pt-1">
              <span className="font-bold text-[15px]">TIỀN TỰ DO</span>
              <span className="gradient-text font-bold text-[18px]">
                {formatVnd(free)}
              </span>
            </div>
          </div>

          <button
            onClick={() => setAutoOpen(true)}
            className="mt-4 w-full bg-primary/5 rounded-card p-3 flex items-center gap-3 active:bg-primary/10"
          >
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Info size={18} />
            </div>
            <div className="flex-1 text-left">
              <div className="text-[13px] font-semibold">
                Timo tự nhận diện khoản cố định
              </div>
              <div className="text-[11px] text-ink-secondary mt-0.5">
                Xem cách Timo phát hiện khoản lặp lại
              </div>
            </div>
          </button>
        </div>

        {/* Tốc độ chi tiêu */}
        <div className="bg-white rounded-card shadow-card p-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-primary" />
            <div className="text-heading-m">Tốc độ chi tiêu</div>
          </div>
          <SpendChart />
          <div className="mt-3 p-3 bg-warning/10 rounded-card text-[13px] text-ink-primary leading-relaxed">
            Bạn đang tiêu trung bình{" "}
            <strong>132.000 ₫/ngày</strong>, hơi cao hơn budget (127.000 ₫/ngày).
            Nếu giữ tốc độ này, sẽ thiếu{" "}
            <strong className="text-warning">150.000 ₫</strong> vào ngày 30.
          </div>
        </div>
      </div>

      <BottomSheet
        open={autoOpen}
        onClose={() => setAutoOpen(false)}
        title="Timo tự nhận diện thế nào?"
      >
        <p className="text-body text-ink-primary leading-relaxed">
          Sau 3 tháng giao dịch, Timo sẽ tự phát hiện các khoản chuyển đi lặp
          lại (ví dụ Spotify đầu tháng, tiền nhà mùng 5) và đưa vào danh sách
          cố định.
        </p>
        <p className="text-body text-ink-secondary leading-relaxed mt-3">
          Bạn sẽ được xác nhận <strong className="text-ink-primary">2 lần liên tiếp</strong>{" "}
          trước khi Timo coi đó là khoản cố định chính thức.
        </p>
        <Button
          variant="secondary"
          fullWidth
          className="mt-5"
          onClick={() => setAutoOpen(false)}
        >
          Đã hiểu
        </Button>
      </BottomSheet>
    </div>
  );
}

function RowLine({
  label,
  amount,
  positive,
  sub,
  bold,
  editable,
}: {
  label: string;
  amount: number;
  positive?: boolean;
  sub?: boolean;
  bold?: boolean;
  editable?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div
        className={`${sub ? "text-ink-secondary" : "text-ink-primary"} ${
          bold ? "font-semibold" : ""
        }`}
      >
        {label}
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`${
            positive ? "text-success" : amount < 0 ? "text-ink-primary" : ""
          } ${bold ? "font-semibold" : ""}`}
        >
          {amount > 0 ? "+" : ""}
          {formatVnd(amount)}
        </span>
        {editable && (
          <button className="w-6 h-6 flex items-center justify-center text-ink-secondary">
            <Pencil size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

function Divider({ thick }: { thick?: boolean }) {
  return (
    <div
      className={`my-1 ${
        thick ? "border-t-2 border-ink-primary/60" : "border-t border-dashed border-border"
      }`}
    />
  );
}

function SpendChart() {
  // simple SVG line chart
  const W = 300;
  const H = 120;
  const padX = 16;
  const padY = 12;
  const days = 30;
  const todayIdx = 16;
  const data: number[] = [];
  let acc = 0;
  for (let i = 0; i <= todayIdx; i++) {
    acc += 90_000 + Math.random() * 80_000;
    data.push(acc);
  }
  const maxY = 4_250_000;
  const budgetSlope = maxY / days;

  const x = (i: number) =>
    padX + ((W - padX * 2) * i) / (days - 1);
  const y = (v: number) => padY + (H - padY * 2) * (1 - v / maxY);

  const actualPath = data
    .map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d)}`)
    .join(" ");
  const budgetPath = `M${x(0)},${y(0)} L${x(days - 1)},${y(maxY)}`;

  return (
    <div className="mt-4">
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
        <line
          x1={padX}
          y1={H - padY}
          x2={W - padX}
          y2={H - padY}
          stroke="#E5E8EC"
        />
        <path
          d={budgetPath}
          stroke="#A0A8B4"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          fill="none"
        />
        <path
          d={actualPath}
          stroke="#00B14F"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <circle
          cx={x(todayIdx)}
          cy={y(data[data.length - 1])}
          r="4"
          fill="#00B14F"
        />
      </svg>
      <div className="flex justify-between text-[10px] text-ink-secondary mt-1 px-1">
        <span>1</span>
        <span>10</span>
        <span>20</span>
        <span>30</span>
      </div>
      <div className="flex items-center gap-4 mt-3 text-[11px]">
        <span className="flex items-center gap-1.5 text-ink-secondary">
          <span className="w-3 h-0.5 bg-primary rounded-full" />
          Thực tế
        </span>
        <span className="flex items-center gap-1.5 text-ink-secondary">
          <span
            className="w-3 h-0.5 rounded-full"
            style={{
              background:
                "linear-gradient(to right, #A0A8B4 50%, transparent 0%)",
              backgroundSize: "4px 1px",
            }}
          />
          Budget
        </span>
      </div>
    </div>
  );
}

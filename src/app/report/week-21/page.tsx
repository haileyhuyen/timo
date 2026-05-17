"use client";

import { useMemo } from "react";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  filterByWeek,
  PREV_WEEK_END,
  PREV_WEEK_START,
  useStore,
  VcardTxn,
} from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { Flame, PiggyBank, ShoppingBag, Trophy } from "lucide-react";

export default function ReportWeek21() {
  const { state } = useStore();

  const weekTxns = useMemo(
    () => filterByWeek(state.vcardHistory, PREV_WEEK_START, PREV_WEEK_END),
    [state.vcardHistory]
  );

  const impulse = weekTxns.filter(
    (t) => t.type === "purchase" || t.type === "impulse_win"
  );
  const wins = impulse.filter((t) => t.type === "impulse_win");
  const losses = impulse.filter((t) => t.type === "purchase");
  const saved = wins.reduce((s, t) => s + t.amount, 0);
  const bought = losses.reduce((s, t) => s + t.amount, 0);
  const totalCount = impulse.length;
  const savedCount = wins.length;
  const total = saved + bought || 1;
  const savedPct = (saved / total) * 100;

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader title="Tuần 21" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
        <div className="bg-hero-gradient px-5 pt-3 pb-5">
          <div className="text-caption text-ink-secondary">
            Báo cáo chi tiêu
          </div>
          <div className="text-heading-l mt-1">Tuần 21 · 18–24/5/2026</div>
        </div>

        <div className="px-5 -mt-2">
          <div className="bg-white rounded-hero shadow-hero p-5">
            <div className="text-caption text-ink-secondary">
              Kết quả tuần này
            </div>
            <div className="text-heading-l mt-1 leading-tight">
              Bạn từ chối {savedCount}/{totalCount} giao dịch impulse
            </div>
            <div className="text-[14px] text-ink-secondary mt-1">
              → Tiết kiệm{" "}
              <strong className="text-primary">{formatVnd(saved)}</strong> vào
              hũ
            </div>

            <div className="mt-4 flex items-center gap-2 p-3 bg-primary/8 rounded-card">
              <Flame size={16} className="text-warning" />
              <div className="text-[13px]">
                Cộng dồn streak: <strong>3 tuần liên tiếp</strong> 🔥
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 mt-4">
          <div className="bg-white rounded-card shadow-card p-5">
            <div className="text-heading-m">Phân bổ tuần</div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <Mini
                color="text-primary"
                bg="bg-primary/10"
                icon={<PiggyBank size={18} />}
                label="Vào hũ"
                amount={saved}
                pct={savedPct}
              />
              <Mini
                color="text-warning"
                bg="bg-warning/10"
                icon={<ShoppingBag size={18} />}
                label="Đã tiêu"
                amount={bought}
                pct={100 - savedPct}
              />
            </div>
          </div>
        </div>

        <div className="px-5 mt-4">
          <div className="text-heading-m mb-2">
            {totalCount} giao dịch impulse trong tuần
          </div>
          <div className="bg-white rounded-card shadow-card divide-y divide-border">
            {impulse.length === 0 && (
              <div className="px-4 py-6 text-center text-ink-secondary text-body">
                Tuần này chưa có giao dịch impulse nào.
              </div>
            )}
            {impulse.map((t) => (
              <Row key={t.id} txn={t} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Mini({
  color,
  bg,
  icon,
  label,
  amount,
  pct,
}: {
  color: string;
  bg: string;
  icon: React.ReactNode;
  label: string;
  amount: number;
  pct: number;
}) {
  return (
    <div className="bg-background rounded-card p-3">
      <div
        className={`w-9 h-9 rounded-full ${bg} ${color} flex items-center justify-center`}
      >
        {icon}
      </div>
      <div className="text-caption text-ink-secondary mt-2">{label}</div>
      <div className="font-semibold text-[15px]">{formatVnd(amount)}</div>
      <div className={`text-[11px] mt-0.5 ${color} font-semibold`}>
        {Math.round(pct)}%
      </div>
    </div>
  );
}

function Row({ txn }: { txn: VcardTxn }) {
  const isSaved = txn.type === "impulse_win";
  const Icon = isSaved ? Trophy : ShoppingBag;
  const d = new Date(txn.date);
  const dateStr = `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}`;

  const title = isSaved
    ? txn.insteadOf?.product ?? "Chiến thắng impulse"
    : `${txn.merchant ?? ""}${txn.productName ? ` · ${txn.productName}` : ""}`;
  const sub = isSaved ? `→ chuyển vào hũ ${txn.jarName}` : "Đã mua";

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
          isSaved
            ? "bg-primary/10 text-primary"
            : "bg-background text-ink-secondary"
        }`}
      >
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-medium truncate">
          {dateStr} — {title}
        </div>
        <div className="text-[11px] text-ink-secondary mt-0.5">{sub}</div>
      </div>
      <div
        className={`text-[14px] font-semibold ${
          isSaved ? "text-primary" : "text-ink-secondary"
        }`}
      >
        {isSaved ? "+" : "-"} {formatVnd(txn.amount)}
      </div>
    </div>
  );
}

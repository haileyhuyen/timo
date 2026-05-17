"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import {
  DEMO_WEEK_END,
  DEMO_WEEK_START,
  filterByWeek,
  useStore,
  VcardTxn,
} from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { ChevronRight, Flame, PiggyBank, ShoppingBag, Trophy } from "lucide-react";

export default function ReportPage() {
  const router = useRouter();
  const { state } = useStore();

  const weekTxns = useMemo(
    () => filterByWeek(state.vcardHistory, DEMO_WEEK_START, DEMO_WEEK_END),
    [state.vcardHistory]
  );

  // Impulse decisions = purchases + impulse_wins in the week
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
    <PageShell>
      <div className="bg-hero-gradient px-5 pt-3 pb-5">
        <div className="text-caption text-ink-secondary">
          Báo cáo chi tiêu
        </div>
        <div className="text-heading-l mt-1">
          Tuần 22 · 25–31/5/2026
        </div>
      </div>

      {/* Kết quả tuần */}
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
            <strong className="text-primary">{formatVnd(saved)}</strong> vào hũ
          </div>

          <div className="mt-4 flex items-center gap-2 p-3 bg-primary/8 rounded-card">
            <Flame size={18} className="text-warning" />
            <div className="text-[13px]">
              Streak:{" "}
              <strong className="text-warning">
                {state.streak} tuần liên tiếp
              </strong>{" "}
              có chiến thắng 🔥
            </div>
          </div>
        </div>
      </div>

      {/* Donut chart */}
      <div className="px-5 mt-4">
        <div className="bg-white rounded-card shadow-card p-5">
          <div className="text-heading-m">
            Tiền vào hũ vs Tiền đã tiêu impulse
          </div>
          <div className="flex items-center gap-5 mt-4">
            <DonutChart savedPct={savedPct} />
            <div className="flex-1 space-y-3">
              <Legend
                color="bg-primary"
                label="Vào hũ"
                amount={saved}
                pct={savedPct}
                icon={<PiggyBank size={14} />}
              />
              <Legend
                color="bg-warning"
                label="Đã tiêu"
                amount={bought}
                pct={100 - savedPct}
                icon={<ShoppingBag size={14} />}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="px-5 mt-4 pb-6">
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
            <ImpulseRow key={t.id} txn={t} />
          ))}
        </div>

        <div className="mt-4">
          <button
            onClick={() => router.push("/report/week-21")}
            className="w-full bg-white rounded-card shadow-card p-4 flex items-center gap-3 active:bg-background"
          >
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <ChevronRight size={18} />
            </div>
            <div className="flex-1 text-left">
              <div className="text-caption text-ink-secondary">Tuần trước</div>
              <div className="font-semibold text-[14px] mt-0.5">
                Tuần 21 · 18–24/5/2026
              </div>
            </div>
            <ChevronRight size={18} className="text-ink-secondary" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

function ImpulseRow({ txn }: { txn: VcardTxn }) {
  const isSaved = txn.type === "impulse_win";
  const Icon = isSaved ? Trophy : ShoppingBag;
  const dateStr = formatDayMonth(txn.date);
  const title = isSaved
    ? txn.insteadOf?.product ?? "Chiến thắng impulse"
    : `${txn.merchant ? merchantEmoji(txn.merchant) + " " : ""}${
        txn.productName ?? txn.merchant ?? "Giao dịch"
      }`;
  const sub = isSaved
    ? `→ chuyển vào hũ ${txn.jarName}`
    : "Đã mua";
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

function DonutChart({ savedPct }: { savedPct: number }) {
  const R = 36;
  const C = 2 * Math.PI * R;
  return (
    <svg width="100" height="100" viewBox="0 0 100 100">
      <circle
        cx="50"
        cy="50"
        r={R}
        fill="none"
        stroke="#F59E0B"
        strokeWidth="14"
      />
      <circle
        cx="50"
        cy="50"
        r={R}
        fill="none"
        stroke="#00B14F"
        strokeWidth="14"
        strokeDasharray={`${(C * savedPct) / 100} ${C}`}
        transform="rotate(-90 50 50)"
        strokeLinecap="round"
      />
      <text
        x="50"
        y="48"
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
        fill="#00B14F"
      >
        {Math.round(savedPct)}%
      </text>
      <text
        x="50"
        y="62"
        textAnchor="middle"
        fontSize="9"
        fill="#5A6472"
      >
        vào hũ
      </text>
    </svg>
  );
}

function Legend({
  color,
  label,
  amount,
  pct,
  icon,
}: {
  color: string;
  label: string;
  amount: number;
  pct: number;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[12px] text-ink-secondary">
        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
        <span className="flex items-center gap-1">
          {icon} {label}
        </span>
      </div>
      <div className="font-semibold text-[14px] mt-0.5">
        {formatVnd(amount)} ·{" "}
        <span className="text-ink-secondary text-[12px] font-normal">
          {Math.round(pct)}%
        </span>
      </div>
    </div>
  );
}

function merchantEmoji(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("shopee")) return "🛒";
  if (n.includes("tiki")) return "📚";
  if (n.includes("lazada")) return "📱";
  return "🏬";
}

function formatDayMonth(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}`;
}

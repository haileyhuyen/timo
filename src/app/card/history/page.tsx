"use client";

import { useMemo, useState } from "react";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import {
  computeMonthSummary,
  useStore,
  VcardTxn,
} from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import {
  ShoppingCart,
  Wallet,
  Trophy,
  ChevronDown,
  Check,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { BottomSheet } from "@/components/BottomSheet";
import { cn } from "@/lib/utils";

type Filter = "all" | "purchase" | "topup" | "impulse_win";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "purchase", label: "Đã mua" },
  { key: "topup", label: "Đã nạp" },
  { key: "impulse_win", label: "Chiến thắng impulse" },
];

export default function CardHistoryPage() {
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeTxn, setActiveTxn] = useState<VcardTxn | null>(null);

  const summary = useMemo(
    () => computeMonthSummary(state.vcardHistory),
    [state.vcardHistory]
  );

  const filtered = useMemo(() => {
    if (filter === "all") return state.vcardHistory;
    return state.vcardHistory.filter((t) => t.type === filter);
  }, [state.vcardHistory, filter]);

  // group by date "YYYY-MM-DD"
  const grouped = useMemo(() => {
    const map = new Map<string, VcardTxn[]>();
    filtered.forEach((t) => {
      const k = t.date.slice(0, 10);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(t);
    });
    // already sorted desc by date (history is desc)
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader
        title="Lịch sử thẻ ảo"
        right={
          <button
            onClick={() => setFilterOpen(true)}
            className="text-primary"
          >
            <ChevronDown size={20} />
          </button>
        }
      />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-6">
        {/* Filter chip */}
        <div className="px-5 pt-3">
          <button
            onClick={() => setFilterOpen(true)}
            className="inline-flex items-center gap-1.5 bg-white rounded-full px-3 py-1.5 border border-border text-[12px] font-semibold shadow-card"
          >
            <span className="text-ink-primary">
              {FILTERS.find((f) => f.key === filter)?.label}
            </span>
            <ChevronDown size={14} className="text-ink-secondary" />
          </button>
        </div>

        {/* Summary card */}
        <div className="px-5 mt-3">
          <div className="bg-white rounded-card shadow-card p-4">
            <div className="text-caption text-ink-secondary">
              Tháng 5/2026
            </div>
            <div className="mt-3 space-y-2.5">
              <SummaryRow
                icon={<ArrowUpRight size={14} className="text-success" />}
                label="Đã nạp"
                amount={summary.topup}
                positive
              />
              <SummaryRow
                icon={<ArrowDownRight size={14} className="text-ink-primary" />}
                label="Đã mua"
                amount={-summary.purchase}
              />
              <SummaryRow
                icon={<Trophy size={14} className="text-primary" />}
                label="Đã thắng"
                amount={summary.won}
                positive
                sub="vào hũ"
              />
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="px-5 mt-4 space-y-4">
          {grouped.length === 0 && (
            <div className="bg-white rounded-card shadow-card p-6 text-center text-ink-secondary text-body">
              Chưa có giao dịch trong bộ lọc này.
            </div>
          )}
          {grouped.map(([dateKey, items]) => (
            <DateGroup
              key={dateKey}
              dateKey={dateKey}
              items={items}
              onTap={(t) => setActiveTxn(t)}
            />
          ))}
        </div>
      </div>

      {/* Filter sheet */}
      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Lọc giao dịch"
      >
        <div className="divide-y divide-border">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => {
                setFilter(f.key);
                setFilterOpen(false);
              }}
              className="w-full py-3.5 flex items-center justify-between"
            >
              <span
                className={cn(
                  "text-[15px]",
                  filter === f.key
                    ? "text-primary font-semibold"
                    : "text-ink-primary"
                )}
              >
                {f.label}
              </span>
              {filter === f.key && (
                <Check size={18} className="text-primary" />
              )}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* Txn detail sheet */}
      <BottomSheet
        open={!!activeTxn}
        onClose={() => setActiveTxn(null)}
        title="Chi tiết giao dịch"
      >
        {activeTxn && <TxnDetail txn={activeTxn} />}
      </BottomSheet>
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  amount,
  positive,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  amount: number;
  positive?: boolean;
  sub?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
        {icon}
        <span>{label}</span>
      </div>
      <div
        className={`font-semibold text-[14px] ${
          positive ? "text-success" : "text-ink-primary"
        }`}
      >
        {amount > 0 ? "+" : ""}
        {formatVnd(amount)}
        {sub && (
          <span className="text-[11px] text-ink-secondary font-normal ml-1">
            ({sub})
          </span>
        )}
      </div>
    </div>
  );
}

function DateGroup({
  dateKey,
  items,
  onTap,
}: {
  dateKey: string;
  items: VcardTxn[];
  onTap: (t: VcardTxn) => void;
}) {
  return (
    <div>
      <div className="text-[12px] text-ink-secondary font-semibold mb-2 px-1">
        {prettyDate(dateKey)}
      </div>
      <div className="bg-white rounded-card shadow-card divide-y divide-border overflow-hidden">
        {items.map((t) => (
          <TxnRow key={t.id} txn={t} onClick={() => onTap(t)} />
        ))}
      </div>
    </div>
  );
}

function TxnRow({
  txn,
  onClick,
}: {
  txn: VcardTxn;
  onClick: () => void;
}) {
  const isWin = txn.type === "impulse_win";
  const isTopup = txn.type === "topup";
  const isPurchase = txn.type === "purchase";

  const Icon = isWin ? Trophy : isTopup ? Wallet : ShoppingCart;
  const iconBg = isWin
    ? "bg-primary/15 text-primary"
    : isTopup
    ? "bg-background text-ink-secondary"
    : "bg-warning/10 text-warning";

  const sign = isPurchase ? "−" : "+";
  const valueClass = isPurchase
    ? "text-ink-primary"
    : "text-success";

  const merchantLogo = txn.merchant ? merchantEmoji(txn.merchant) : null;

  const title = isWin
    ? "Chiến thắng impulse"
    : isTopup
    ? "Nạp vào thẻ ảo"
    : `${merchantLogo ? merchantLogo + " " : ""}${txn.merchant ?? "Giao dịch"}`;

  const sub = isWin
    ? `→ Hũ ${txn.jarName}`
    : isTopup
    ? `Từ "${txn.source}"`
    : txn.productName ?? "";

  const meta = isWin
    ? `${formatTime(txn.date)} · Streak +1`
    : isPurchase
    ? `${formatTime(txn.date)} · Đã thanh toán`
    : formatTime(txn.date);

  const extra = isWin && txn.insteadOf
    ? `Thay vì mua: ${txn.insteadOf.product} (${txn.insteadOf.merchant})`
    : null;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-4 py-3 flex items-start gap-3 tap-row",
        isWin && "bg-primary/[0.04]"
      )}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}
      >
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-[14px] font-medium truncate">{title}</div>
          <div
            className={`text-[14px] font-semibold shrink-0 ${valueClass}`}
          >
            {sign} {formatVnd(txn.amount)}
          </div>
        </div>
        {sub && (
          <div className="text-[12px] text-ink-secondary mt-0.5 truncate">
            {sub}
          </div>
        )}
        {extra && (
          <div className="text-[11px] text-ink-secondary mt-0.5 truncate italic">
            {extra}
          </div>
        )}
        <div className="text-[11px] text-ink-secondary mt-1">{meta}</div>
      </div>
    </button>
  );
}

function TxnDetail({ txn }: { txn: VcardTxn }) {
  const isWin = txn.type === "impulse_win";
  const isPurchase = txn.type === "purchase";
  const isTopup = txn.type === "topup";

  const d = new Date(txn.date);
  const dateStr = `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear()} · ${String(d.getHours()).padStart(
    2,
    "0"
  )}:${String(d.getMinutes()).padStart(2, "0")}`;

  return (
    <div className="space-y-3 pb-2">
      <div className="bg-background rounded-card p-4 text-center">
        <div className="text-caption text-ink-secondary">
          {isWin
            ? "Chiến thắng impulse"
            : isTopup
            ? "Nạp vào thẻ ảo"
            : `Mua tại ${txn.merchant}`}
        </div>
        <div
          className={`text-[28px] font-bold mt-1 ${
            isPurchase ? "text-ink-primary" : "text-success"
          }`}
        >
          {isPurchase ? "−" : "+"} {formatVnd(txn.amount)}
        </div>
      </div>

      <DetailRow label="Ngày giờ" value={dateStr} />
      {txn.merchant && (
        <DetailRow
          label="Đơn vị thanh toán"
          value={`${merchantEmoji(txn.merchant)} ${txn.merchant}`}
        />
      )}
      {txn.productName && (
        <DetailRow label="Sản phẩm" value={txn.productName} />
      )}
      {txn.source && <DetailRow label="Nguồn nạp" value={txn.source} />}
      {txn.jarName && (
        <DetailRow label="Chuyển vào" value={`Hũ ${txn.jarName}`} />
      )}
      {txn.insteadOf && (
        <DetailRow
          label="Thay vì mua"
          value={`${txn.insteadOf.product} (${txn.insteadOf.merchant})`}
        />
      )}
      {txn.mccCode && (
        <DetailRow label="Mã MCC" value={txn.mccCode} mono />
      )}
      {txn.txnCode && (
        <DetailRow label="Mã giao dịch" value={txn.txnCode} mono />
      )}
      <DetailRow
        label="Ghi chú"
        value={isWin ? "Đã cộng vào streak chiến thắng." : "—"}
      />
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-border last:border-b-0">
      <span className="text-caption text-ink-secondary">{label}</span>
      <span
        className={cn(
          "text-[13px] text-ink-primary text-right max-w-[60%]",
          mono && "font-mono"
        )}
      >
        {value}
      </span>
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

function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

function prettyDate(yyyymmdd: string): string {
  const d = new Date(yyyymmdd + "T00:00:00");
  const today = new Date("2026-05-30T00:00:00"); // demo "today" matches latest txn
  const yest = new Date(today);
  yest.setDate(today.getDate() - 1);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const base = `${day}/${month}/${d.getFullYear()}`;
  if (d.getTime() === today.getTime()) return `${base} — Hôm nay`;
  if (d.getTime() === yest.getTime()) return `${base} — Hôm qua`;
  return base;
}

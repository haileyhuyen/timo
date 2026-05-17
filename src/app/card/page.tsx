"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { PageShell } from "@/components/PageShell";
import {
  computeVcardBalance,
  computeWeeklySpent,
  useStore,
} from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { ProgressBar } from "@/components/ProgressBar";
import { Button } from "@/components/Button";
import {
  ArrowDownToLine,
  ShoppingBag,
  ShoppingCart,
  Trophy,
  Wallet,
  ChevronRight,
} from "lucide-react";

export default function CardPage() {
  const router = useRouter();
  const { state } = useStore();
  const balance = useMemo(
    () => computeVcardBalance(state.vcardHistory),
    [state.vcardHistory]
  );
  const weeklySpent = useMemo(
    () => computeWeeklySpent(state.vcardHistory),
    [state.vcardHistory]
  );
  const limitPct = Math.min(
    100,
    (weeklySpent / state.weeklyLimit) * 100
  );
  const recent = state.vcardHistory.slice(0, 3);

  return (
    <PageShell>
      <div className="bg-hero-gradient px-5 pt-3 pb-5">
        <div className="text-heading-l">Thẻ ảo TMĐT</div>
        <div className="text-caption text-ink-secondary mt-1">
          Dành cho mua sắm online — tiền nạp riêng với tài khoản chính.
        </div>
      </div>

      {/* Card visual */}
      <div className="px-5 -mt-2">
        <div
          className="relative rounded-hero p-5 text-white overflow-hidden shadow-hero"
          style={{
            background:
              "linear-gradient(135deg, #00B14F 0%, #008C3E 60%, #006B30 100%)",
            height: 200,
          }}
        >
          <svg
            className="absolute inset-0 w-full h-full opacity-30 pointer-events-none"
            viewBox="0 0 300 200"
          >
            <circle cx="240" cy="50" r="80" fill="white" opacity="0.15" />
            <circle cx="280" cy="180" r="50" fill="white" opacity="0.10" />
            <path
              d="M0,120 Q90,80 170,140 T340,100"
              stroke="white"
              strokeWidth="1.5"
              opacity="0.3"
              fill="none"
            />
          </svg>
          <div className="relative flex items-center justify-between">
            <div className="text-[11px] uppercase font-semibold tracking-wider opacity-80">
              Timo · Virtual
            </div>
            <div className="text-[14px] font-bold italic">VISA</div>
          </div>
          <div className="relative mt-8 text-[18px] tracking-[0.18em] font-mono">
            4890 44•• •••• 1234
          </div>
          <div className="relative flex items-end justify-between mt-5">
            <div>
              <div className="text-[10px] opacity-70">Chủ thẻ</div>
              <div className="text-[13px] font-semibold tracking-wide">
                DUONG NGUYEN
              </div>
            </div>
            <div>
              <div className="text-[10px] opacity-70">Hết hạn</div>
              <div className="text-[13px] font-semibold">12/29</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] opacity-70">Số dư</div>
              <div className="text-[15px] font-bold">{formatVnd(balance)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 mt-4">
        <p className="text-[12px] text-ink-secondary leading-relaxed">
          Thẻ này chỉ nhận giao dịch online. Mỗi lần muốn mua sắm online, hãy
          chủ động nạp tiền vào thẻ — đó chính là khoảng dừng giúp bạn suy
          nghĩ.
        </p>
      </div>

      <div className="px-5 mt-4 grid grid-cols-2 gap-3">
        <Button onClick={() => router.push("/card/topup")} className="h-12">
          <ArrowDownToLine size={18} />
          Nạp vào thẻ
        </Button>
        <Button
          variant="secondary"
          onClick={() => router.push("/card/shopee")}
          className="h-12"
        >
          <ShoppingBag size={18} />
          Mô phỏng Shopee
        </Button>
      </div>

      {/* Limit tuần card */}
      <div className="px-5 mt-5">
        <button
          onClick={() => router.push("/account/weekly-limit")}
          className="w-full text-left bg-white rounded-card shadow-card p-4 active:bg-background"
        >
          <div className="flex items-center justify-between">
            <div className="font-semibold text-[14px]">Limit tuần</div>
            <span className="text-primary text-[12px] font-semibold">
              Cài đặt
            </span>
          </div>
          <div className="text-caption text-ink-secondary mt-1">
            Tuần này bạn đã dùng{" "}
            <strong className="text-ink-primary">
              {formatVnd(weeklySpent)}
            </strong>{" "}
            / {formatVnd(state.weeklyLimit)} giới hạn.
          </div>
          <div className="mt-3">
            <ProgressBar
              value={limitPct}
              fillClassName={
                limitPct > 80 ? "bg-warning" : "bg-primary-gradient"
              }
            />
            <div className="text-[12px] text-primary font-semibold mt-1.5">
              Còn lại {formatVnd(state.weeklyLimit - weeklySpent)}
            </div>
          </div>
        </button>
      </div>

      {/* Hoạt động gần đây */}
      <div className="px-5 mt-5 pb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="text-heading-m">Hoạt động gần đây</div>
          <button
            onClick={() => router.push("/card/history")}
            className="text-primary text-[13px] font-semibold flex items-center gap-0.5"
          >
            Xem tất cả <ChevronRight size={14} />
          </button>
        </div>
        <div className="bg-white rounded-card shadow-card divide-y divide-border">
          {recent.map((t) => (
            <RecentRow key={t.id} txn={t} />
          ))}
        </div>
      </div>
    </PageShell>
  );
}

function RecentRow({
  txn,
}: {
  txn: ReturnType<typeof useStore>["state"]["vcardHistory"][number];
}) {
  const isWin = txn.type === "impulse_win";
  const isTopup = txn.type === "topup";
  const isPurchase = txn.type === "purchase";

  const Icon = isWin ? Trophy : isTopup ? Wallet : ShoppingCart;
  const iconBg = isWin
    ? "bg-primary/10 text-primary"
    : isTopup
    ? "bg-background text-ink-secondary"
    : "bg-warning/10 text-warning";

  const sign = isPurchase ? "−" : "+";
  const valueClass = isPurchase
    ? "text-ink-primary"
    : "text-success";

  const title = isWin
    ? "Chiến thắng impulse"
    : isTopup
    ? "Nạp vào thẻ ảo"
    : txn.merchant ?? "Giao dịch";

  const sub = isWin
    ? `→ Hũ ${txn.jarName}`
    : isTopup
    ? `Từ "${txn.source}"`
    : txn.productName ?? "";

  const dateStr = formatDate(txn.date);

  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}
      >
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-medium truncate">{title}</div>
        <div className="text-[11px] text-ink-secondary mt-0.5 truncate">
          {sub} · {dateStr}
        </div>
      </div>
      <div className={`text-[14px] font-semibold shrink-0 ${valueClass}`}>
        {sign} {formatVnd(txn.amount)}
      </div>
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${day}/${month} · ${h}:${m}`;
}

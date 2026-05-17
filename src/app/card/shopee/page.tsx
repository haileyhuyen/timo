"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Star, Shield, ShoppingCart } from "lucide-react";
import confetti from "canvas-confetti";
import {
  computeVcardBalance,
  computeWeeklySpent,
  useStore,
} from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { BottomSheet } from "@/components/BottomSheet";
import { Button } from "@/components/Button";
import { useToast } from "@/components/Toast";
import { ProgressBar } from "@/components/ProgressBar";

const PRODUCT = {
  name: "Giày Adidas Samba OG Classic",
  price: 850_000,
  shop: "Adidas Official Store",
  rating: 4.9,
  sold: "12.3k",
  merchant: "Shopee Mall",
};

type PopupType = "A" | "B" | "C";

export default function ShopeeMock() {
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [popup, setPopup] = useState<PopupType>("A");
  const danang = state.jars.find((j) => j.id === "danang");
  const weeklySpent = useMemo(
    () => computeWeeklySpent(state.vcardHistory),
    [state.vcardHistory]
  );
  const cardBalance = useMemo(
    () => computeVcardBalance(state.vcardHistory),
    [state.vcardHistory]
  );
  const totalImpulseWeek = weeklySpent + 1_200_000 + 850_000; // mix wins + spent

  const overLimit = weeklySpent + PRODUCT.price > state.weeklyLimit;

  const openStepUp = () => {
    const purchaseCount = state.vcardHistory.filter(
      (t) => t.type === "purchase" || t.type === "impulse_win"
    ).length;
    const pick: PopupType =
      purchaseCount % 3 === 0 ? "A" : purchaseCount % 3 === 1 ? "B" : "C";
    setPopup(pick);
    setOpen(true);
  };

  const onSaveInstead = () => {
    const jarId = danang?.id ?? state.jars[0]?.id;
    const jarName = danang?.name ?? state.jars[0]?.name ?? "Đà Nẵng";
    setState((s) => ({
      ...s,
      jars: s.jars.map((j) =>
        j.id === jarId
          ? { ...j, current: j.current + PRODUCT.price }
          : j
      ),
      streak: s.streak + 1,
      vcardHistory: [
        {
          id: `win-${Date.now()}`,
          type: "impulse_win",
          amount: PRODUCT.price,
          date: new Date().toISOString(),
          jarId,
          jarName,
          insteadOf: {
            product: PRODUCT.name,
            merchant: PRODUCT.merchant,
          },
          txnCode: `WIN-${Date.now()}`,
        },
        ...s.vcardHistory,
      ],
    }));
    setOpen(false);
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.7 },
        colors: ["#00B14F", "#00D964", "#16A34A", "#FFD600"],
      });
    }, 80);
    toast.push({
      title: "🎉 Bạn vừa thắng một trận với chính mình!",
      description: `+${formatVnd(
        PRODUCT.price
      )} vào hũ ${jarName} · Streak ${state.streak + 1} 🔥`,
      variant: "success",
    });
    setTimeout(() => router.push("/home"), 1500);
  };

  const onBuyAnyway = () => {
    if (cardBalance < PRODUCT.price) {
      toast.push({
        title: "Số dư thẻ ảo không đủ",
        description: `Hãy nạp thêm vào thẻ trước khi thanh toán.`,
      });
      setOpen(false);
      return;
    }
    setState((s) => ({
      ...s,
      vcardHistory: [
        {
          id: `tx-${Date.now()}`,
          type: "purchase",
          amount: PRODUCT.price,
          date: new Date().toISOString(),
          merchant: PRODUCT.merchant,
          productName: PRODUCT.name,
          mccCode: "5651",
          txnCode: `TX-${Date.now()}`,
        },
        ...s.vcardHistory,
      ],
    }));
    setOpen(false);
    toast.push({
      title: `Đã thanh toán ${formatVnd(PRODUCT.price)}`,
      description: "Xem chi tiết trong lịch sử thẻ.",
    });
    setTimeout(() => router.push("/card/history"), 700);
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-[#EE4D2D]">
      <div className="bg-[#EE4D2D] text-white pt-10 pb-3 px-4 flex items-center gap-3">
        <button onClick={() => router.back()}>
          <ChevronLeft size={22} />
        </button>
        <div className="flex-1 bg-white/20 h-8 rounded px-3 text-[12px] flex items-center">
          giày adidas samba
        </div>
        <ShoppingCart size={20} />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar bg-white">
        <div
          className="w-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center"
          style={{ height: 280 }}
        >
          <div className="text-[80px]">👟</div>
        </div>

        <div className="px-4 pt-3">
          <div className="text-[22px] font-bold text-[#EE4D2D]">
            {formatVnd(PRODUCT.price)}
          </div>
          <div className="text-[14px] mt-1 leading-snug">{PRODUCT.name}</div>
          <div className="flex items-center gap-2 mt-2 text-[12px] text-ink-secondary">
            <Star size={14} className="fill-yellow-400 text-yellow-400" />
            <span>{PRODUCT.rating}</span>
            <span>·</span>
            <span>Đã bán {PRODUCT.sold}</span>
          </div>
        </div>

        <div className="mx-4 mt-4 p-3 bg-background rounded-card flex items-center gap-2">
          <Shield size={16} className="text-primary" />
          <div className="text-[12px] text-ink-secondary">
            Thanh toán qua Timo · Có Step-up bảo vệ
          </div>
        </div>

        <div className="mx-4 mt-3 p-3 bg-orange-50 rounded-card text-[12px] text-orange-700">
          ⭐ Đánh giá: "Đi êm chân, dáng đẹp, đáng đồng tiền." — Minh Tâm
        </div>

        <div className="h-32" />
      </div>

      <div className="bg-white border-t border-border px-4 py-3 flex gap-3">
        <button className="px-4 h-12 rounded-full border border-[#EE4D2D] text-[#EE4D2D] text-[14px] font-semibold">
          Thêm vào giỏ
        </button>
        <Button
          fullWidth
          onClick={openStepUp}
          className="bg-[#EE4D2D] active:bg-[#D63916]"
        >
          Thanh toán bằng Timo
        </Button>
      </div>

      <BottomSheet open={open} onClose={() => setOpen(false)}>
        {overLimit ? (
          <LimitReached
            onClose={() => setOpen(false)}
            onSetting={() => {
              setOpen(false);
              router.push("/account/weekly-limit");
            }}
          />
        ) : popup === "A" ? (
          <PopupA
            onSave={onSaveInstead}
            onBuy={onBuyAnyway}
            danangCurrent={danang?.current ?? 0}
            danangTarget={danang?.target ?? 8_000_000}
          />
        ) : popup === "B" ? (
          <PopupB
            onSave={onSaveInstead}
            onBuy={onBuyAnyway}
            week={totalImpulseWeek}
          />
        ) : (
          <PopupC onSave={onSaveInstead} onBuy={onBuyAnyway} />
        )}
      </BottomSheet>
    </div>
  );
}

function PopupA({
  onSave,
  onBuy,
  danangCurrent,
  danangTarget,
}: {
  onSave: () => void;
  onBuy: () => void;
  danangCurrent: number;
  danangTarget: number;
}) {
  const baseline = (danangCurrent / danangTarget) * 100;
  const minus = ((danangCurrent - PRODUCT.price) / danangTarget) * 100;
  return (
    <div>
      <div className="text-[15px] font-semibold leading-snug">
        🛍️ Bạn sắp chi {formatVnd(PRODUCT.price)} cho đôi giày này
      </div>
      <div className="mt-4 p-4 rounded-card bg-warning/10 text-[13px] leading-relaxed">
        Nếu mua, mục tiêu <strong>Đà Nẵng</strong> sẽ{" "}
        <strong className="text-warning">lùi 6 ngày</strong>.
      </div>
      <div className="mt-3 bg-background rounded-card p-4">
        <div className="text-[12px] text-ink-secondary mb-2">
          ✈️ Hũ Đà Nẵng
        </div>
        <ProgressBar value={Math.max(0, minus)} height={8} />
        <div className="text-[11px] text-ink-secondary mt-1.5">
          Hiện tại: {Math.round(baseline)}% · Sau khi mua:{" "}
          <span className="text-warning font-semibold">
            {Math.max(0, Math.round(minus))}%
          </span>
        </div>
      </div>

      <div className="mt-4 p-4 rounded-card bg-primary/8 border border-primary/20">
        <div className="text-[13px] leading-relaxed">
          💡 Thay vì mua, bạn có thể nạp{" "}
          <strong>{formatVnd(PRODUCT.price)}</strong> vào hũ Đà Nẵng
        </div>
        <div className="text-[12px] text-primary font-semibold mt-1.5">
          → Mục tiêu sẽ về sớm hơn 6 ngày 🌴
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 mt-5">
        <Button onClick={onSave}>Nạp vào hũ Đà Nẵng thay vì mua</Button>
        <Button variant="secondary" onClick={onBuy}>
          Vẫn mua
        </Button>
      </div>
    </div>
  );
}

function PopupB({
  onSave,
  onBuy,
  week,
}: {
  onSave: () => void;
  onBuy: () => void;
  week: number;
}) {
  return (
    <div>
      <div className="text-[15px] font-semibold">
        🤔 Đây là lần mua sắm thứ 4 trong tuần này
      </div>
      <div className="mt-4 bg-background rounded-card p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-caption text-ink-secondary">
            Tổng đã chi trong tuần
          </span>
          <span className="text-heading-m font-bold">
            {formatVnd(week)}
          </span>
        </div>
        <div className="text-[12px] text-ink-secondary mt-2 leading-relaxed">
          Nếu mua thêm, tổng tuần sẽ là{" "}
          <strong className="text-warning">
            {formatVnd(week + PRODUCT.price)}
          </strong>
          .
        </div>
      </div>
      <div className="mt-4 text-[14px] text-ink-primary">
        Bạn có thấy ổn với con số này không?
      </div>

      <div className="grid grid-cols-1 gap-2 mt-5">
        <Button variant="secondary" onClick={onSave}>
          Để xem lại tuần này
        </Button>
        <Button onClick={onBuy}>Mua tiếp</Button>
      </div>
    </div>
  );
}

function PopupC({
  onSave,
  onBuy,
}: {
  onSave: () => void;
  onBuy: () => void;
}) {
  return (
    <div>
      <div className="text-[15px] font-semibold">
        📅 Nếu chi 850k bây giờ...
      </div>
      <div className="mt-4 p-4 rounded-card bg-warning/10">
        <div className="text-[13px] leading-relaxed">
          Đến ngày <strong>10/10</strong> bạn chỉ còn{" "}
          <strong className="text-warning">120.000 ₫</strong> tiền tự do.
        </div>
        <div className="text-[12px] text-ink-secondary mt-2">
          (trung bình 4.000 ₫/ngày trong 30 ngày tới)
        </div>
      </div>
      <div className="mt-4 text-[13px] text-ink-secondary leading-relaxed">
        Timo tính dựa trên tốc độ chi tiêu thực tế của bạn 7 ngày gần nhất.
      </div>

      <div className="grid grid-cols-1 gap-2 mt-5">
        <Button onClick={onSave}>Nạp vào hũ Đà Nẵng thay vì mua</Button>
        <Button variant="secondary" onClick={onBuy}>
          Vẫn mua
        </Button>
      </div>
    </div>
  );
}

function LimitReached({
  onClose,
  onSetting,
}: {
  onClose: () => void;
  onSetting: () => void;
}) {
  return (
    <div>
      <div className="text-[15px] font-semibold flex items-center gap-2">
        🛑 Bạn đã chạm giới hạn tuần này
      </div>
      <div className="mt-3 text-[14px] text-ink-secondary leading-relaxed">
        Giao dịch này sẽ vượt limit tuần bạn đã đặt. Tuần tới bắt đầu lại
        nhé 🌱.
      </div>
      <div className="grid grid-cols-2 gap-3 mt-5">
        <Button variant="secondary" onClick={onClose}>
          Đóng
        </Button>
        <Button onClick={onSetting}>Tăng limit</Button>
      </div>
    </div>
  );
}

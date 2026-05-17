"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore, SplitMode } from "@/lib/store";
import { BottomSheet } from "@/components/BottomSheet";
import { formatVnd } from "@/lib/utils";

type Option = {
  key: SplitMode;
  emoji: string;
  title: string;
  short: string;
  recommended?: boolean;
};

const OPTIONS: Option[] = [
  {
    key: "50-30-20",
    emoji: "📊",
    title: "50 / 30 / 20",
    short: "Đơn giản, phù hợp người mới đi làm",
    recommended: true,
  },
  {
    key: "6-jars",
    emoji: "🏺",
    title: "6 chiếc lọ (T. Harv Eker)",
    short: "Phân bổ chi tiết hơn cho ai muốn tối ưu",
  },
  {
    key: "timo",
    emoji: "🌱",
    title: "Timo gợi ý",
    short: "Dựa trên thu nhập và khoản cố định của bạn",
  },
  {
    key: "custom",
    emoji: "🛠️",
    title: "Tự thiết lập",
    short: "Tạo các hũ theo nhu cầu riêng",
  },
];

export default function OnboardingSplit() {
  const router = useRouter();
  const { state, setState } = useStore();
  const [picked, setPicked] = useState<SplitMode>("50-30-20");
  const [detail, setDetail] = useState<SplitMode | null>(null);

  const income = state.user.avgIncome || 15_000_000;

  const next = () => {
    setState((s) => ({ ...s, splitMode: picked }));
    router.push("/onboarding/fixed");
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title="Cách chia tiền" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-6 pt-2 pb-4">
        <Stepper step={3} total={4} />

        <h2 className="text-heading-l mt-4">
          Bạn muốn chia lương theo cách nào?
        </h2>
        <p className="text-caption text-ink-secondary mt-1 leading-relaxed">
          Chọn khung phân bổ phù hợp với bạn. Bạn có thể thay đổi bất kỳ lúc
          nào.
        </p>

        <div className="mt-5 grid gap-3">
          {OPTIONS.map((o) => {
            const active = picked === o.key;
            return (
              <div
                key={o.key}
                className={`rounded-card border-2 transition-all overflow-hidden ${
                  active
                    ? "border-primary bg-primary/5"
                    : "border-border bg-white"
                }`}
              >
                <button
                  onClick={() => setPicked(o.key)}
                  className="w-full text-left p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-[28px] leading-none">{o.emoji}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-[15px] flex items-center gap-2">
                        {o.title}
                        {o.recommended && (
                          <span className="text-[10px] font-bold uppercase bg-primary text-white px-1.5 py-0.5 rounded">
                            Đề xuất
                          </span>
                        )}
                      </div>
                      <div className="text-caption text-ink-secondary mt-1 leading-relaxed">
                        {o.short}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 shrink-0 mt-1 ${
                        active
                          ? "border-primary bg-primary"
                          : "border-border"
                      }`}
                    >
                      {active && (
                        <svg viewBox="0 0 20 20" fill="white">
                          <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-7 7a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 1.4-1.4l3.3 3.3 6.3-6.3a1 1 0 0 1 1.4 0z" />
                        </svg>
                      )}
                    </div>
                  </div>
                </button>
                <div className="px-4 pb-3">
                  <button
                    onClick={() => setDetail(o.key)}
                    className="text-primary text-[13px] font-semibold"
                  >
                    Xem chi tiết →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-6 border-t border-border">
        <Button fullWidth onClick={next}>
          Tiếp tục
        </Button>
      </div>

      <BottomSheet open={!!detail} onClose={() => setDetail(null)}>
        {detail && <DetailContent mode={detail} income={income} />}
      </BottomSheet>
    </div>
  );
}

function DetailContent({
  mode,
  income,
}: {
  mode: SplitMode;
  income: number;
}) {
  if (mode === "50-30-20") {
    return (
      <div>
        <div className="text-heading-m">📊 50 / 30 / 20</div>
        <p className="text-caption text-ink-secondary mt-1">
          Đơn giản, phù hợp người mới đi làm.
        </p>
        <div className="mt-4 space-y-2.5">
          <SplitRow
            emoji="🏠"
            pct={50}
            label="Nhu cầu thiết yếu"
            desc="Tiền nhà, ăn uống, đi lại, hoá đơn"
            amount={income * 0.5}
          />
          <SplitRow
            emoji="🛍️"
            pct={30}
            label="Mong muốn cá nhân"
            desc="Giải trí, mua sắm, ăn ngoài"
            amount={income * 0.3}
          />
          <SplitRow
            emoji="💰"
            pct={20}
            label="Tiết kiệm & Đầu tư"
            desc="Hũ khẩn cấp, mục tiêu dài hạn, đầu tư"
            amount={income * 0.2}
          />
        </div>
        <PreviewBox income={income} parts={[50, 30, 20]} />
      </div>
    );
  }
  if (mode === "6-jars") {
    return (
      <div>
        <div className="text-heading-m">🏺 6 chiếc lọ (T. Harv Eker)</div>
        <p className="text-caption text-ink-secondary mt-1">
          Phân bổ chi tiết hơn cho ai muốn tối ưu.
        </p>
        <div className="mt-4 space-y-2.5">
          <SplitRow
            emoji="🏠"
            pct={55}
            label="Nhu cầu thiết yếu"
            desc="Phí cố định như tiền thuê nhà, điện nước, internet…"
            amount={income * 0.55}
          />
          <SplitRow
            emoji="💎"
            pct={10}
            label="Tiết kiệm dài hạn"
            desc="Quỹ tiết kiệm và dự phòng"
            amount={income * 0.1}
          />
          <SplitRow
            emoji="📈"
            pct={10}
            label="Tự do tài chính"
            desc="Các khoản đầu tư để tăng thu nhập"
            amount={income * 0.1}
          />
          <SplitRow
            emoji="📚"
            pct={10}
            label="Giáo dục"
            desc="Học tập và phát triển bản thân"
            amount={income * 0.1}
          />
          <SplitRow
            emoji="🎉"
            pct={10}
            label="Hưởng thụ"
            desc="Du lịch, xem phim, mua sắm"
            amount={income * 0.1}
          />
          <SplitRow
            emoji="❤️"
            pct={5}
            label="Từ thiện"
            desc="Ủng hộ tổ chức từ thiện hoặc đóng góp xã hội"
            amount={income * 0.05}
          />
        </div>
        <PreviewBox income={income} parts={[55, 10, 10, 10, 10, 5]} />
      </div>
    );
  }
  if (mode === "timo") {
    return (
      <div>
        <div className="text-heading-m">🌱 Timo gợi ý</div>
        <p className="text-caption text-ink-secondary mt-1">
          Dựa trên thu nhập và khoản cố định của bạn.
        </p>
        <div className="mt-4 p-4 bg-background rounded-card text-[14px] text-ink-primary leading-relaxed">
          Timo sẽ tính tỷ lệ chia tiền phù hợp sau khi bạn khai báo các khoản
          cố định ở bước tiếp theo. Phù hợp với bạn nếu chưa biết bắt đầu từ
          đâu.
        </div>
        <ul className="mt-4 space-y-2 text-[13px] text-ink-secondary leading-relaxed">
          <li>• Lấy lương trung bình tháng làm gốc</li>
          <li>• Trừ tất cả khoản cố định bạn khai ở bước 4</li>
          <li>• Phần còn lại chia 60% tiền tự do + 40% vào hũ ưu tiên</li>
        </ul>
      </div>
    );
  }
  return (
    <div>
      <div className="text-heading-m">🛠️ Tự thiết lập</div>
      <p className="text-caption text-ink-secondary mt-1">
        Tạo các hũ theo nhu cầu riêng.
      </p>
      <div className="mt-4 p-4 bg-background rounded-card text-[14px] text-ink-primary leading-relaxed">
        Tự đặt tên hũ và % phân bổ. Phù hợp khi bạn đã có kinh nghiệm quản lý
        tài chính.
      </div>
      <ul className="mt-4 space-y-2 text-[13px] text-ink-secondary leading-relaxed">
        <li>• Tạo bao nhiêu hũ tuỳ ý</li>
        <li>• Mỗi hũ chọn % hoặc số tiền cố định</li>
        <li>• Có thể bật/tắt khoá cứng từng hũ</li>
      </ul>
    </div>
  );
}

function SplitRow({
  emoji,
  pct,
  label,
  desc,
  amount,
}: {
  emoji: string;
  pct: number;
  label: string;
  desc: string;
  amount: number;
}) {
  return (
    <div className="flex items-start gap-3 p-3 bg-background rounded-card">
      <div className="text-[22px] leading-none">{emoji}</div>
      <div className="flex-1">
        <div className="flex items-baseline justify-between">
          <div className="font-semibold text-[14px]">
            {pct}% — {label}
          </div>
          <div className="text-[13px] font-semibold text-primary">
            {formatVnd(amount)}
          </div>
        </div>
        <div className="text-[12px] text-ink-secondary mt-0.5 leading-snug">
          {desc}
        </div>
      </div>
    </div>
  );
}

function PreviewBox({
  income,
  parts,
}: {
  income: number;
  parts: number[];
}) {
  return (
    <div className="mt-4 p-3 bg-primary/5 rounded-card text-[12px] text-ink-secondary leading-relaxed">
      Với lương <strong>{formatVnd(income)}/tháng</strong> →{" "}
      <strong className="text-primary">
        {parts.map((p) => formatShort((p / 100) * income)).join(" / ")}
      </strong>
    </div>
  );
}

function formatShort(v: number) {
  if (v >= 1_000_000) {
    const m = v / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(2).replace(/\.?0+$/, "")}tr`;
  }
  return `${Math.round(v / 1_000)}k`;
}

function Stepper({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-full ${
            i < step ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </div>
  );
}

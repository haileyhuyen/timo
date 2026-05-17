"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { BottomSheet } from "@/components/BottomSheet";
import { useStore } from "@/lib/store";
import { formatVnd } from "@/lib/utils";
import { useToast } from "@/components/Toast";

const QUICK = [200_000, 500_000, 1_000_000, 2_000_000];

export default function JarWithdraw() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();

  const [amount, setAmount] = useState(1_000_000);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hardOpen, setHardOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [pwd, setPwd] = useState("");
  const [wrong, setWrong] = useState(0);

  const jar = useMemo(
    () => state.jars.find((j) => j.id === id),
    [state.jars, id]
  );

  if (!jar) return null;

  const daysDelay = jar.monthlyContribution
    ? Math.ceil((amount / jar.monthlyContribution) * 30)
    : 0;

  const onContinue = () => {
    if (amount > jar.current) {
      toast.push({
        title: "Không đủ số dư trong hũ",
        description: `Hũ còn ${formatVnd(jar.current)}`,
      });
      return;
    }
    if (jar.locked === "hard") {
      if (!state.withdrawPassword) {
        toast.push({
          title: "Chưa thiết lập mật khẩu rút hũ",
          description: "Vào Cài đặt → Mật khẩu rút hũ để bật.",
        });
        return;
      }
      setHardOpen(true);
    } else {
      setConfirmOpen(true);
    }
  };

  const doWithdraw = () => {
    setState((s) => ({
      ...s,
      balance: s.balance + amount,
      jars: s.jars.map((j) =>
        j.id === jar.id ? { ...j, current: j.current - amount } : j
      ),
    }));
    toast.push({
      title: `Đã rút ${formatVnd(amount)} từ hũ ${jar.name}`,
      description: jar.target
        ? `Mục tiêu lùi ~${daysDelay} ngày`
        : "Số dư hũ đã cập nhật",
    });
    setConfirmOpen(false);
    setHardOpen(false);
    setEmergencyOpen(false);
    router.back();
  };

  const tryPwd = () => {
    if (pwd === state.withdrawPassword) {
      doWithdraw();
    } else {
      const next = wrong + 1;
      setWrong(next);
      setPwd("");
      if (next >= 3) {
        toast.push({
          title: "Sai mật khẩu 3 lần",
          description: "Khoá thử 30 phút (mock)",
        });
        setHardOpen(false);
        router.back();
      } else {
        toast.push({
          title: `Mật khẩu sai (${next}/3)`,
          description: "Thử lại hoặc dùng Rút khẩn cấp.",
        });
      }
    }
  };

  const doEmergency = () => {
    setState((s) => ({
      ...s,
      balance: s.balance + amount,
      jars: s.jars.map((j) =>
        j.id === jar.id
          ? { ...j, current: Math.max(0, j.current - amount) }
          : j
      ),
      emergencyLog: [
        ...s.emergencyLog,
        {
          id: `e-${Date.now()}`,
          jarId: jar.id,
          amount,
          at: Date.now(),
        },
      ],
    }));
    toast.push({
      title: `Đã rút khẩn cấp ${formatVnd(amount)}`,
      description: "Việc rút khẩn cấp đã được ghi log.",
    });
    setEmergencyOpen(false);
    router.back();
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title={`Rút từ hũ ${jar.name}`} />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-5 pb-4">
        <div className="text-center">
          <div className="text-caption text-ink-secondary">
            Hũ còn {formatVnd(jar.current)} ·{" "}
            {jar.locked === "hard" ? "Khoá cứng" : "Khoá mềm"}
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={amount || ""}
            onChange={(e) => setAmount(Number(e.target.value || 0))}
            className="w-full text-center text-[40px] font-bold tracking-tight bg-transparent focus:outline-none mt-2 gradient-text"
          />
          <div className="text-caption text-ink-secondary">VNĐ</div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4">
          {QUICK.map((q) => (
            <button
              key={q}
              onClick={() => setAmount(q)}
              className={`h-9 rounded-full text-[12px] font-medium border ${
                amount === q
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-ink-primary border-border"
              }`}
            >
              {q >= 1_000_000 ? `${q / 1_000_000}tr` : `${q / 1000}k`}
            </button>
          ))}
        </div>

        {/* Warning */}
        {jar.target && (
          <div className="mt-6 p-4 rounded-card bg-warning/10 flex items-start gap-3">
            <AlertTriangle size={20} className="text-warning shrink-0 mt-0.5" />
            <div className="text-[13px] leading-relaxed">
              Nếu rút {formatVnd(amount)}, mục tiêu của bạn sẽ{" "}
              <strong className="text-warning">
                lùi {daysDelay} ngày
              </strong>
              .
            </div>
          </div>
        )}

        <button
          onClick={() => setEmergencyOpen(true)}
          className="mt-6 mx-auto block text-ink-secondary underline text-[13px]"
        >
          Rút khẩn cấp ngay (bỏ qua xác thực)
        </button>
      </div>

      <div className="p-5 border-t border-border">
        <Button fullWidth onClick={onContinue} disabled={amount <= 0}>
          Tiếp tục rút
        </Button>
      </div>

      {/* Soft confirm sheet */}
      <BottomSheet open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <div className="text-heading-m">
          Bạn đang rút {formatVnd(amount)} từ hũ {jar.name}
        </div>
        {jar.target && (
          <div className="mt-2 text-[14px] text-warning flex items-center gap-1.5">
            ⚠️ Mục tiêu của bạn sẽ lùi {daysDelay} ngày
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 mt-5">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Để lại
          </Button>
          <Button onClick={doWithdraw}>Vẫn rút</Button>
        </div>
      </BottomSheet>

      {/* Hard password sheet */}
      <BottomSheet
        open={hardOpen}
        onClose={() => {
          setHardOpen(false);
          setPwd("");
          setWrong(0);
        }}
        title="Nhập mật khẩu rút hũ"
      >
        <div className="text-caption text-ink-secondary leading-relaxed">
          Hũ này đang khoá cứng. Nhập mật khẩu rút hũ (khác mật khẩu đăng nhập).
        </div>
        <input
          type="password"
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
          placeholder="Mật khẩu rút hũ"
          className="w-full mt-3 h-12 px-4 rounded-card border border-border focus:outline-none focus:border-primary"
        />
        <div className="text-[11px] text-ink-secondary mt-1">
          Sai 3 lần sẽ khoá 30 phút.
        </div>
        <div className="grid grid-cols-2 gap-3 mt-5">
          <Button
            variant="secondary"
            onClick={() => {
              setHardOpen(false);
              setPwd("");
            }}
          >
            Huỷ
          </Button>
          <Button onClick={tryPwd} disabled={!pwd}>
            Xác nhận
          </Button>
        </div>
      </BottomSheet>

      {/* Emergency sheet */}
      <BottomSheet
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <ShieldAlert size={20} />
          </div>
          <div>
            <div className="text-heading-m">Rút khẩn cấp</div>
            <p className="text-[14px] text-ink-secondary mt-1.5 leading-relaxed">
              Việc rút khẩn cấp sẽ được ghi log. Tiếp tục?
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-5">
          <Button
            variant="secondary"
            onClick={() => setEmergencyOpen(false)}
          >
            Huỷ
          </Button>
          <Button onClick={doEmergency}>Tiếp tục</Button>
        </div>
      </BottomSheet>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";
import { KeyRound, CheckCircle2 } from "lucide-react";

export default function WithdrawPasswordPage() {
  const router = useRouter();
  const { state, setState } = useStore();
  const toast = useToast();
  const isSet = !!state.withdrawPassword;

  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");

  const hasSpecial = /[!@#$%^&*()\-_=+[\]{};:'",.<>/?\\|`~]/.test(pwd);
  const longEnough = pwd.length >= 6;
  const matches = pwd === pwd2 && pwd2.length > 0;
  const ok = hasSpecial && longEnough && matches;

  const save = () => {
    if (!ok) return;
    setState((s) => ({ ...s, withdrawPassword: pwd }));
    toast.push({
      title: "Đã thiết lập mật khẩu rút hũ",
      description: "Hũ khoá cứng giờ sẽ yêu cầu mật khẩu này.",
      variant: "success",
    });
    router.back();
  };

  const removePwd = () => {
    setState((s) => ({ ...s, withdrawPassword: null }));
    toast.push({
      title: "Đã xoá mật khẩu rút hũ",
      description: "Hũ khoá cứng sẽ chuyển sang khoá mềm.",
    });
    router.back();
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader title="Mật khẩu rút hũ" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4">
        <div className="bg-white rounded-card shadow-card p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <KeyRound size={20} />
            </div>
            <div className="flex-1">
              <div className="text-heading-m">Mật khẩu riêng cho rút hũ</div>
              <p className="text-caption text-ink-secondary mt-1 leading-relaxed">
                Khác mật khẩu đăng nhập. Yêu cầu khi rút khỏi hũ khoá cứng. Bạn
                vẫn có nút <em>Rút khẩn cấp</em> để bypass khi cần.
              </p>
            </div>
          </div>
        </div>

        {isSet ? (
          <div className="mt-4 bg-white rounded-card shadow-card p-5">
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle2 size={20} />
              <span className="font-semibold">Đã thiết lập</span>
            </div>
            <p className="text-caption text-ink-secondary mt-2 leading-relaxed">
              Mật khẩu được lưu trên thiết bị (mock). Trong app thật sẽ mã hoá
              + lưu phía server.
            </p>
            <Button
              variant="danger"
              fullWidth
              className="mt-4"
              onClick={removePwd}
            >
              Xoá mật khẩu rút hũ
            </Button>
          </div>
        ) : (
          <div className="mt-4 bg-white rounded-card shadow-card p-5">
            <label className="text-caption text-ink-secondary">
              Mật khẩu mới
            </label>
            <input
              type="password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="VD: timo@2026"
              className="w-full mt-1.5 h-11 px-3 rounded-lg border border-border focus:outline-none focus:border-primary"
            />
            <label className="text-caption text-ink-secondary mt-3 block">
              Nhập lại
            </label>
            <input
              type="password"
              value={pwd2}
              onChange={(e) => setPwd2(e.target.value)}
              className="w-full mt-1.5 h-11 px-3 rounded-lg border border-border focus:outline-none focus:border-primary"
            />

            <ul className="mt-3 space-y-1.5 text-[12px]">
              <Check ok={longEnough}>Tối thiểu 6 ký tự</Check>
              <Check ok={hasSpecial}>Có ít nhất 1 ký tự đặc biệt</Check>
              <Check ok={matches}>2 ô khớp nhau</Check>
            </ul>
          </div>
        )}
      </div>

      {!isSet && (
        <div className="p-5 border-t border-border bg-white">
          <Button fullWidth onClick={save} disabled={!ok}>
            Thiết lập mật khẩu
          </Button>
        </div>
      )}
    </div>
  );
}

function Check({
  ok,
  children,
}: {
  ok: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={`flex items-center gap-2 ${
        ok ? "text-primary" : "text-ink-secondary"
      }`}
    >
      <span
        className={`w-4 h-4 rounded-full inline-flex items-center justify-center ${
          ok ? "bg-primary text-white" : "bg-border text-ink-secondary"
        }`}
      >
        {ok ? "✓" : "•"}
      </span>
      {children}
    </li>
  );
}

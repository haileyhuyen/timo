"use client";

import { useRouter } from "next/navigation";
import { PageShell } from "@/components/PageShell";
import { useStore } from "@/lib/store";
import {
  User,
  Shield,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Gauge,
  KeyRound,
  Bug,
} from "lucide-react";
import { useToast } from "@/components/Toast";

export default function AccountPage() {
  const router = useRouter();
  const { state, setState, reset } = useStore();
  const toast = useToast();

  const logout = () => {
    setState((s) => ({ ...s, salaryNotifSeen: false }));
    toast.push({
      title: "Đã đăng xuất",
      description: "Hẹn gặp lại bạn 🌱",
    });
    router.push("/login");
  };

  return (
    <PageShell>
      <div className="bg-hero-gradient px-5 pt-3 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-[22px] font-bold">
            D
          </div>
          <div>
            <div className="text-heading-m">{state.user.name}</div>
            <div className="text-caption text-ink-secondary">
              {state.user.phone}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-3 space-y-3">
        <Group>
          <Row
            icon={<User size={18} />}
            label="Thông tin cá nhân"
            onClick={() =>
              router.push("/coming-soon?title=Thông tin cá nhân")
            }
          />
          <Row
            icon={<Gauge size={18} />}
            label="Cài đặt Limit tuần"
            sub="Hiện tại: 2.000.000 ₫/tuần"
            onClick={() => router.push("/account/weekly-limit")}
          />
          <Row
            icon={<KeyRound size={18} />}
            label="Mật khẩu rút hũ"
            sub={
              state.withdrawPassword ? "Đã thiết lập" : "Chưa thiết lập"
            }
            onClick={() => router.push("/account/withdraw-password")}
          />
        </Group>

        <Group>
          <Row
            icon={<Shield size={18} />}
            label="Bảo mật & 2FA"
            onClick={() =>
              router.push("/coming-soon?title=Bảo mật & 2FA")
            }
          />
          <Row
            icon={<Bell size={18} />}
            label="Thông báo"
            onClick={() =>
              router.push("/coming-soon?title=Cài đặt thông báo")
            }
          />
          <Row
            icon={<HelpCircle size={18} />}
            label="Trợ giúp"
            onClick={() => router.push("/coming-soon?title=Trợ giúp")}
          />
        </Group>

        <Group>
          <Row
            icon={<Bug size={18} />}
            label="Debug · Demo tools"
            sub="Reset, trigger lương về, đổi popup"
            onClick={() => router.push("/account/debug")}
          />
        </Group>

        <button
          onClick={logout}
          className="w-full bg-white rounded-card shadow-card p-4 flex items-center gap-3 text-danger active:bg-background"
        >
          <div className="w-9 h-9 rounded-full bg-danger/10 flex items-center justify-center">
            <LogOut size={18} />
          </div>
          <span className="font-semibold text-[14px]">Đăng xuất</span>
        </button>

        <div className="text-center text-[11px] text-ink-secondary mt-2">
          Timo Prototype · v5.2.0
        </div>
      </div>
    </PageShell>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-card shadow-card overflow-hidden divide-y divide-border">
      {children}
    </div>
  );
}

function Row({
  icon,
  label,
  sub,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-4 py-3.5 flex items-center gap-3 tap-row"
    >
      <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] font-medium">{label}</div>
        {sub && (
          <div className="text-[12px] text-ink-secondary mt-0.5">{sub}</div>
        )}
      </div>
      <ChevronRight size={18} className="text-ink-secondary" />
    </button>
  );
}

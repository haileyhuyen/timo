"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { StatusBar } from "@/components/StatusBar";
import { Button } from "@/components/Button";
import { useStore } from "@/lib/store";
import { useGreeting } from "@/components/Greeting";

export default function LoginPage() {
  const router = useRouter();
  const { state } = useStore();
  const greeting = useGreeting();
  const [phone, setPhone] = useState("0987654321");
  const [pwd, setPwd] = useState("••••••");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const onLogin = () => {
    setLoading(true);
    setTimeout(() => {
      router.push(state.onboarded ? "/home" : "/onboarding/welcome");
    }, 800);
  };

  return (
    <div className="absolute inset-0 bg-hero-gradient flex flex-col">
      <StatusBar />

      {/* Illustration block */}
      <div className="px-6 pt-6">
        <div className="relative h-44 rounded-hero overflow-hidden bg-gradient-to-br from-primary/15 to-primary-light/10">
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 343 176"
            preserveAspectRatio="none"
          >
            <circle cx="60" cy="40" r="40" fill="#00B14F" opacity="0.16" />
            <circle cx="290" cy="120" r="60" fill="#00D964" opacity="0.18" />
            <path
              d="M0,140 Q120,80 240,120 T440,90"
              stroke="#00B14F"
              strokeWidth="3"
              fill="none"
              opacity="0.4"
            />
            <rect
              x="200"
              y="30"
              width="60"
              height="40"
              rx="8"
              fill="white"
              opacity="0.7"
            />
            <text
              x="230"
              y="56"
              textAnchor="middle"
              fontSize="20"
              fontWeight="700"
              fill="#00B14F"
            >
              ₫
            </text>
          </svg>
        </div>
      </div>

      <div className="px-6 mt-6">
        <div className="text-caption text-ink-secondary">
          {greeting},
        </div>
        <div className="text-heading-l mt-1">{state.user.name}</div>
      </div>

      <div className="px-6 mt-6 flex-1">
        <label className="text-caption text-ink-secondary">Số điện thoại</label>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full h-12 mt-1.5 px-4 rounded-card bg-white border border-border text-[15px] focus:outline-none focus:border-primary"
          inputMode="tel"
        />

        <label className="text-caption text-ink-secondary mt-4 block">
          Mật khẩu
        </label>
        <div className="relative mt-1.5">
          <input
            type={showPwd ? "text" : "password"}
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            className="w-full h-12 px-4 pr-12 rounded-card bg-white border border-border text-[15px] focus:outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={() => setShowPwd((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-ink-secondary"
          >
            {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <motion.div className="mt-7" whileTap={{ scale: 0.98 }}>
          <Button fullWidth onClick={onLogin} disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Đang đăng nhập…
              </>
            ) : (
              "Đăng nhập"
            )}
          </Button>
        </motion.div>

        <div className="flex items-center justify-between mt-5 text-[14px]">
          <button
            onClick={() => router.push("/coming-soon?title=Quên mật khẩu")}
            className="text-ink-secondary"
          >
            Quên mật khẩu?
          </button>
          <button
            onClick={() => router.push("/coming-soon?title=Đăng ký tài khoản")}
            className="text-primary font-semibold"
          >
            Đăng ký
          </button>
        </div>
      </div>

      <div className="pb-8 text-center text-caption text-ink-secondary">
        Phiên bản 5.2.0 · Mock prototype
      </div>
    </div>
  );
}

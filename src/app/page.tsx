"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.push("/login"), 1100);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="absolute inset-0 bg-hero-gradient flex flex-col">
      <StatusBar />
      <div className="flex-1 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center gap-3"
        >
          <div
            className="w-20 h-20 rounded-[24px] bg-primary-gradient flex items-center justify-center shadow-hero"
          >
            <span className="text-white font-bold text-[36px]">t</span>
          </div>
          <div className="text-[26px] font-bold text-ink-primary tracking-tight">
            Timo
          </div>
          <div className="text-caption text-ink-secondary mt-1">
            Ngân hàng cảm xúc cho người trẻ
          </div>
        </motion.div>
      </div>
      <div className="pb-10 text-center text-caption text-ink-secondary/70">
        Prototype • UX Case Study
      </div>
    </div>
  );
}

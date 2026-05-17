"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { StatusBar } from "@/components/StatusBar";
import { Button } from "@/components/Button";

export default function OnboardingWelcome() {
  const router = useRouter();
  return (
    <div className="absolute inset-0 bg-hero-gradient flex flex-col">
      <StatusBar />
      <div className="flex-1 flex flex-col px-8 pt-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center text-center"
        >
          <div className="text-[64px]">👋</div>
          <h1 className="text-[28px] font-bold mt-2">Chào Dương</h1>
          <p className="text-body text-ink-secondary mt-4 leading-relaxed">
            Timo sẽ giúp bạn thấy <em className="not-italic font-semibold text-ink-primary">ngay</em> mình
            còn bao nhiêu để xài, và{" "}
            <em className="not-italic font-semibold text-ink-primary">dừng đúng lúc</em> khi cảm xúc lên cao.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-10 grid gap-3"
        >
          <FeatureRow
            emoji="💰"
            title="Số tiền tự do"
            desc="Tiền đã trừ khoản cố định + để dành, là tiền thực sự được xài."
          />
          <FeatureRow
            emoji="🎯"
            title="Hũ tiền có khoá"
            desc="Khoá mềm hỏi xác nhận, khoá cứng dùng mật khẩu riêng."
          />
          <FeatureRow
            emoji="🛡️"
            title="Step-up khi thanh toán"
            desc="Trước khi tiêu lớn, Timo cho bạn 1 khoảnh khắc để chọn."
          />
        </motion.div>
      </div>

      <div className="p-6">
        <Button fullWidth onClick={() => router.push("/onboarding/income")}>
          Bắt đầu
        </Button>
      </div>
    </div>
  );
}

function FeatureRow({
  emoji,
  title,
  desc,
}: {
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex gap-3 items-start bg-white rounded-card p-4 shadow-card">
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-[20px] shrink-0">
        {emoji}
      </div>
      <div>
        <div className="font-semibold text-[15px]">{title}</div>
        <div className="text-caption text-ink-secondary mt-0.5">{desc}</div>
      </div>
    </div>
  );
}

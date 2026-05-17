"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Sparkles } from "lucide-react";

function ComingSoonInner() {
  const sp = useSearchParams();
  const title = sp.get("title") ?? "Sắp ra mắt";
  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      <StatusBar />
      <ScreenHeader title={title} />
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-5">
          <Sparkles size={36} className="text-primary" />
        </div>
        <div className="text-heading-m">Tính năng này đang được hoàn thiện</div>
        <p className="text-body text-ink-secondary mt-2">
          Trong bản prototype, Timo tập trung vào {title.toLowerCase()} — nhưng
          flow chính (Số tiền tự do, Hũ tiền, Thẻ ảo, Báo cáo) đều đã sẵn sàng
          để bạn trải nghiệm.
        </p>
      </div>
    </div>
  );
}

export default function ComingSoonPage() {
  return (
    <Suspense fallback={null}>
      <ComingSoonInner />
    </Suspense>
  );
}

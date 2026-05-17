"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusBar } from "@/components/StatusBar";
import { ScreenHeader } from "@/components/ScreenHeader";
import { Button } from "@/components/Button";
import { useStore, Jar } from "@/lib/store";
import { useToast } from "@/components/Toast";

const EMOJIS = ["🎯", "🏖️", "🚗", "💍", "🎓", "💻", "🏠", "🎁", "📚", "🎮"];

export default function NewJar() {
  const router = useRouter();
  const { setState } = useStore();
  const toast = useToast();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [target, setTarget] = useState(0);
  const [lock, setLock] = useState<"soft" | "hard">("soft");

  const canSave = name.trim() && target > 0;

  const save = () => {
    if (!canSave) return;
    const id = `jar-${Date.now()}`;
    const newJar: Jar = {
      id,
      name: name.trim(),
      emoji,
      current: 0,
      target,
      locked: lock,
      monthlyContribution: Math.round(target / 12),
    };
    setState((s) => ({ ...s, jars: [...s.jars, newJar] }));
    toast.push({
      title: `Đã tạo hũ "${name.trim()}"`,
      description: `Mục tiêu ${target.toLocaleString("vi-VN")} ₫`,
      variant: "success",
    });
    router.replace("/jars");
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-background">
      <StatusBar />
      <ScreenHeader title="Tạo hũ mới" />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-4">
        <div className="bg-white rounded-card p-5 shadow-card">
          <div className="text-caption text-ink-secondary">Tên hũ</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Mua iPhone 18"
            className="w-full mt-1.5 h-11 px-3 rounded-lg border border-border focus:outline-none focus:border-primary"
          />

          <div className="text-caption text-ink-secondary mt-4">Icon</div>
          <div className="flex flex-wrap gap-2 mt-2">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-[20px] border-2 ${
                  emoji === e
                    ? "border-primary bg-primary/5"
                    : "border-border bg-white"
                }`}
              >
                {e}
              </button>
            ))}
          </div>

          <div className="text-caption text-ink-secondary mt-4">
            Mục tiêu (₫)
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={target || ""}
            onChange={(e) => setTarget(Number(e.target.value || 0))}
            placeholder="0"
            className="w-full mt-1.5 h-11 px-3 rounded-lg border border-border focus:outline-none focus:border-primary"
          />

          <div className="text-caption text-ink-secondary mt-4">
            Loại khoá
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button
              onClick={() => setLock("soft")}
              className={`p-3 rounded-card border-2 text-left ${
                lock === "soft"
                  ? "border-primary bg-primary/5"
                  : "border-border bg-white"
              }`}
            >
              <div className="font-semibold text-[14px]">Khoá mềm</div>
              <div className="text-caption text-ink-secondary mt-0.5">
                Hỏi xác nhận khi rút.
              </div>
            </button>
            <button
              onClick={() => setLock("hard")}
              className={`p-3 rounded-card border-2 text-left ${
                lock === "hard"
                  ? "border-primary bg-primary/5"
                  : "border-border bg-white"
              }`}
            >
              <div className="font-semibold text-[14px]">Khoá cứng</div>
              <div className="text-caption text-ink-secondary mt-0.5">
                Yêu cầu mật khẩu rút hũ.
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-border bg-white">
        <Button fullWidth onClick={save} disabled={!canSave}>
          Tạo hũ
        </Button>
      </div>
    </div>
  );
}

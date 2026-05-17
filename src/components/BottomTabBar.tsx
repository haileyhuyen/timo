"use client";

import {
  Home,
  PiggyBank,
  CreditCard,
  BarChart3,
  UserCircle,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "home", label: "Trang chủ", icon: Home, href: "/home" },
  { key: "jars", label: "Hũ tiền", icon: PiggyBank, href: "/jars" },
  { key: "card", label: "Thẻ ảo", icon: CreditCard, href: "/card" },
  { key: "report", label: "Báo cáo", icon: BarChart3, href: "/report" },
  { key: "account", label: "Tài khoản", icon: UserCircle, href: "/account" },
];

export function BottomTabBar() {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  return (
    <div
      className="absolute bottom-0 left-0 right-0 bg-white border-t border-border z-30"
      style={{ paddingBottom: 18 }}
    >
      <div className="grid grid-cols-5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            pathname === tab.href ||
            (tab.href !== "/home" && pathname.startsWith(tab.href));
          return (
            <button
              key={tab.key}
              onClick={() => router.push(tab.href)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 transition-colors",
                active ? "text-primary" : "text-ink-secondary"
              )}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.4 : 1.8}
                className={cn(active && "scale-110 transition-transform")}
              />
              <span
                className={cn(
                  "text-[11px] leading-none",
                  active ? "font-semibold" : "font-normal"
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

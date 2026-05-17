"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { StatusBar } from "./StatusBar";
import { BottomTabBar } from "./BottomTabBar";

type Props = {
  children: ReactNode;
  showTabBar?: boolean;
  darkStatus?: boolean;
  headerless?: boolean;
  background?: string;
};

export function PageShell({
  children,
  showTabBar = true,
  darkStatus = false,
  background,
}: Props) {
  return (
    <div
      className="absolute inset-0 flex flex-col"
      style={{ backgroundColor: background ?? "#F5F7FA" }}
    >
      <StatusBar dark={darkStatus} />
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className={`flex-1 overflow-y-auto no-scrollbar ${
          showTabBar ? "pb-[88px]" : ""
        }`}
      >
        {children}
      </motion.div>
      {showTabBar && <BottomTabBar />}
    </div>
  );
}

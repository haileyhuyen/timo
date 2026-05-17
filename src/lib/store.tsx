"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Jar = {
  id: string;
  name: string;
  emoji: string;
  current: number;
  target: number | null;
  locked: "soft" | "hard";
  monthlyContribution?: number;
};

export type FixedExpense = {
  id: string;
  category: string;
  amount: number;
  note?: string;
};

export type SplitMode = "50-30-20" | "6-jars" | "timo" | "custom";

export type ImpulseDecision = {
  id: string;
  productName: string;
  amount: number;
  decision: "saved" | "bought";
  jarId?: string;
  popupType: "A" | "B" | "C";
  at: number;
};

export type EmergencyLog = {
  id: string;
  jarId: string;
  amount: number;
  at: number;
};

export type TimoUser = {
  name: string;
  phone: string;
  salaryDay: number;
  avgIncome: number;
};

// Virtual card transaction types
export type VcardTxnType = "topup" | "purchase" | "impulse_win";

export type VcardTxn = {
  id: string;
  type: VcardTxnType;
  amount: number; // positive number, sign determined by type
  date: string; // ISO date string "2026-05-30T14:32:00"
  merchant?: string; // for purchase: Shopee/Tiki/Lazada
  productName?: string;
  source?: string; // for topup: "Tiền tự do"
  jarId?: string; // for impulse_win
  jarName?: string; // for impulse_win display
  insteadOf?: { product: string; merchant: string }; // for impulse_win
  mccCode?: string; // mock MCC
  txnCode?: string; // mock transaction code
  note?: string;
};

export type TimoState = {
  user: TimoUser;
  onboarded: boolean;
  balance: number;
  jars: Jar[];
  vcardHistory: VcardTxn[];
  weeklyLimit: number;
  streak: number;
  recentDecisions: ImpulseDecision[];
  emergencyLog: EmergencyLog[];
  withdrawPassword: string | null;
  salaryDemoMode: boolean;
  splitMode: SplitMode | null;
  fixedExpenses: FixedExpense[];
  salaryNotifSeen: boolean;
};

// Initial mock history — May 2026, 10 transactions (newest first)
const INIT_HISTORY: VcardTxn[] = [
  {
    id: "v10",
    type: "purchase",
    amount: 280_000,
    date: "2026-05-30T14:32:00",
    merchant: "Shopee Mall",
    productName: "Áo thun cotton basic",
    mccCode: "5651",
    txnCode: "TX-2026053014320001",
  },
  {
    id: "v9",
    type: "impulse_win",
    amount: 850_000,
    date: "2026-05-29T20:15:00",
    jarId: "danang",
    jarName: "Đà Nẵng",
    insteadOf: { product: "Giày Adidas Samba", merchant: "Shopee" },
    txnCode: "WIN-20260529201500",
  },
  {
    id: "v8",
    type: "purchase",
    amount: 180_000,
    date: "2026-05-28T19:48:00",
    merchant: "Tiki",
    productName: 'Sách "Atomic Habits"',
    mccCode: "5942",
    txnCode: "TX-2026052819480002",
  },
  {
    id: "v7",
    type: "impulse_win",
    amount: 1_200_000,
    date: "2026-05-27T22:10:00",
    jarId: "danang",
    jarName: "Đà Nẵng",
    insteadOf: { product: "Tai nghe Sony WH-1000XM4", merchant: "Tiki" },
    txnCode: "WIN-20260527221000",
  },
  {
    id: "v6",
    type: "topup",
    amount: 500_000,
    date: "2026-05-25T09:02:00",
    source: "Tiền tự do",
    txnCode: "TOP-20260525090200",
  },
  {
    id: "v5",
    type: "purchase",
    amount: 95_000,
    date: "2026-05-20T11:30:00",
    merchant: "Lazada",
    productName: "Ốp điện thoại iPhone",
    mccCode: "5732",
    txnCode: "TX-2026052011300003",
  },
  {
    id: "v4",
    type: "impulse_win",
    amount: 650_000,
    date: "2026-05-18T21:45:00",
    jarId: "emergency",
    jarName: "Khẩn cấp",
    insteadOf: { product: "Váy hoa nhí", merchant: "Shopee Live" },
    txnCode: "WIN-20260518214500",
  },
  {
    id: "v3",
    type: "topup",
    amount: 1_000_000,
    date: "2026-05-15T10:15:00",
    source: "Tiền tự do",
    txnCode: "TOP-20260515101500",
  },
  {
    id: "v2",
    type: "purchase",
    amount: 450_000,
    date: "2026-05-10T23:20:00",
    merchant: "Shopee",
    productName: "Mỹ phẩm Innisfree set",
    mccCode: "5977",
    txnCode: "TX-2026051023200004",
  },
  {
    id: "v1",
    type: "topup",
    amount: 800_000,
    date: "2026-05-05T19:00:00",
    source: "Tiền tự do",
    txnCode: "TOP-20260505190000",
  },
];

const DEFAULT_STATE: TimoState = {
  user: {
    name: "DƯƠNG NGUYỄN",
    phone: "0987654321",
    salaryDay: 25,
    avgIncome: 15_000_000,
  },
  onboarded: false,
  balance: 4_250_000,
  jars: [
    {
      id: "emergency",
      name: "Khẩn cấp",
      emoji: "🚨",
      current: 12_000_000,
      target: 20_000_000,
      locked: "soft",
      monthlyContribution: 2_000_000,
    },
    {
      id: "danang",
      name: "Đà Nẵng",
      emoji: "✈️",
      current: 4_500_000,
      target: 8_000_000,
      locked: "hard",
      monthlyContribution: 1_500_000,
    },
    {
      id: "invest",
      name: "Đầu tư",
      emoji: "📈",
      current: 3_000_000,
      target: null,
      locked: "soft",
      monthlyContribution: 750_000,
    },
  ],
  vcardHistory: INIT_HISTORY,
  weeklyLimit: 2_000_000,
  streak: 4,
  recentDecisions: [],
  emergencyLog: [],
  withdrawPassword: null,
  salaryDemoMode: false,
  splitMode: null,
  fixedExpenses: [
    { id: "f1", category: "Tiền nhà", amount: 4_000_000 },
    { id: "f2", category: "Điện/Nước/Internet", amount: 1_200_000 },
    { id: "f3", category: "Netflix + Spotify", amount: 300_000 },
    { id: "f4", category: "Bảo hiểm", amount: 1_000_000 },
  ],
  salaryNotifSeen: false,
};

const STORAGE_KEY = "timo_state_v2";

type Ctx = {
  state: TimoState;
  setState: (updater: (prev: TimoState) => TimoState) => void;
  reset: () => void;
  ready: boolean;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setRawState] = useState<TimoState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<TimoState>;
        setRawState({ ...DEFAULT_STATE, ...parsed });
      }
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state, ready]);

  const setState = useCallback((updater: (prev: TimoState) => TimoState) => {
    setRawState((prev) => updater(prev));
  }, []);

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setRawState(DEFAULT_STATE);
  }, []);

  const value = useMemo(() => ({ state, setState, reset, ready }), [
    state,
    setState,
    reset,
    ready,
  ]);

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

// --- Derived helpers from vcardHistory ---

export function computeVcardBalance(history: VcardTxn[]): number {
  return history.reduce((acc, t) => {
    if (t.type === "topup") return acc + t.amount;
    if (t.type === "purchase") return acc - t.amount;
    // impulse_win doesn't change card balance; money never left the card
    // but we recorded "transferred from card to jar" in jar update separately.
    // For history aggregation we still consider it as not affecting balance here.
    return acc;
  }, 0);
}

// Demo week range: 25-31/5/2026 (Tuần 22)
export const DEMO_WEEK_START = new Date("2026-05-25T00:00:00");
export const DEMO_WEEK_END = new Date("2026-05-31T23:59:59");

export const PREV_WEEK_START = new Date("2026-05-18T00:00:00");
export const PREV_WEEK_END = new Date("2026-05-24T23:59:59");

export function computeWeeklySpent(
  history: VcardTxn[],
  start: Date = DEMO_WEEK_START,
  end: Date = DEMO_WEEK_END
): number {
  return history
    .filter((t) => {
      if (t.type !== "purchase") return false;
      const d = new Date(t.date);
      return d >= start && d <= end;
    })
    .reduce((s, t) => s + t.amount, 0);
}

export function filterByWeek(
  history: VcardTxn[],
  start: Date = DEMO_WEEK_START,
  end: Date = DEMO_WEEK_END
): VcardTxn[] {
  return history.filter((t) => {
    const d = new Date(t.date);
    return d >= start && d <= end;
  });
}

export function computeMonthSummary(history: VcardTxn[]) {
  const topup = history
    .filter((t) => t.type === "topup")
    .reduce((s, t) => s + t.amount, 0);
  const purchase = history
    .filter((t) => t.type === "purchase")
    .reduce((s, t) => s + t.amount, 0);
  const won = history
    .filter((t) => t.type === "impulse_win")
    .reduce((s, t) => s + t.amount, 0);
  return { topup, purchase, won };
}

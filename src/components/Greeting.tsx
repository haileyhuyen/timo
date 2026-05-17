"use client";

import { useEffect, useState } from "react";

export function useGreeting(): string {
  const [g, setG] = useState("Chào buổi sáng");
  useEffect(() => {
    const h = new Date().getHours();
    if (h < 11) setG("Chào buổi sáng");
    else if (h < 18) setG("Chào buổi chiều");
    else setG("Chào buổi tối");
  }, []);
  return g;
}

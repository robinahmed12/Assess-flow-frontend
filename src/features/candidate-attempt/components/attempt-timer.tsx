"use client";

import { useEffect, useState } from "react";
import { ClockIcon, WarningIcon } from "@phosphor-icons/react";

import { cn } from "@/src/shared/utils";

export function AttemptTimer({ expiresAt }: { expiresAt: string }) {
  const [state, setState] = useState<{
    remaining: string;
    isLow: boolean;
    isExpired: boolean;
  }>({
    remaining: "--:--",
    isLow: false,
    isExpired: false,
  });

  useEffect(() => {
    const update = () => {
      const diff = new Date(expiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setState({ remaining: "00:00", isLow: false, isExpired: true });
        return;
      }
      const min = Math.floor(diff / 60000);
      const sec = Math.floor((diff % 60000) / 1000);
      setState({
        remaining: `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`,
        isLow: diff < 5 * 60 * 1000,
        isExpired: false,
      });
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold shadow-xs transition-colors",
        state.isExpired
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : state.isLow
            ? "animate-pulse border-[#B8621B]/50 bg-[#B8621B]/12 text-[#B8621B]"
            : "border-[#E6DCD0] bg-[#FAF8F5] text-[#262A56]",
      )}
      aria-live="polite"
    >
      {state.isExpired ? (
        <WarningIcon className="size-4 shrink-0" weight="bold" />
      ) : (
        <ClockIcon
          className={cn(
            "size-4 shrink-0",
            state.isLow ? "text-[#B8621B]" : "text-[#B8621B]",
          )}
          weight="bold"
        />
      )}
      <span className="font-mono tracking-tight tabular-nums">
        {state.isExpired ? "Time expired" : state.remaining}
      </span>
    </div>
  );
}

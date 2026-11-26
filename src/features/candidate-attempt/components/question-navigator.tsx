"use client";

import { cn } from "@/src/shared/utils";

export function QuestionNavigator({
  count,
  current,
  answered,
  onChange,
}: {
  count: number;
  current: number;
  answered: (index: number) => boolean;
  onChange: (index: number) => void;
}) {
  return (
    <div className="space-y-3">
      <div
        className="grid grid-cols-5 gap-2"
        role="navigation"
        aria-label="Questions"
      >
        {Array.from({ length: count }).map((_, i) => {
          const isCurrent = current === i;
          const isAnswered = answered(i);

          return (
            <button
              key={i}
              type="button"
              onClick={() => onChange(i)}
              aria-current={isCurrent ? "true" : undefined}
              className={cn(
                "relative flex h-9 items-center justify-center rounded-xl font-mono text-xs font-bold transition-all",
                isCurrent
                  ? "bg-[#262A56] text-white shadow-sm ring-2 ring-[#262A56]/30"
                  : isAnswered
                    ? "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/35 hover:bg-[#B8621B]/20"
                    : "bg-[#FAF8F5] text-[#5A5D70] ring-1 ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
              )}
            >
              {i + 1}
              {isAnswered && !isCurrent && (
                <span className="absolute top-1 right-1 size-1.5 rounded-full bg-[#B8621B]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#E6DCD0]/60 pt-2.5 text-[10px] font-semibold text-[#5A5D70]">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-sm bg-[#262A56]" />
          Current
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-sm bg-[#B8621B]/40 ring-1 ring-[#B8621B]" />
          Answered
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-sm bg-[#FAF8F5] ring-1 ring-[#E6DCD0]" />
          Unanswered
        </span>
      </div>
    </div>
  );
}

"use client";

import {
  CheckCircleIcon,
  CircleNotchIcon,
  WarningIcon,
} from "@phosphor-icons/react";

import { cn } from "@/src/shared/utils";

export function SaveStatus({
  state,
}: {
  state: "idle" | "saving" | "saved" | "failed";
}) {
  if (state === "idle") return null;

  const config = {
    saving: {
      label: "Saving...",
      className: "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0]",
      icon: <CircleNotchIcon className="size-3 animate-spin text-[#B8621B]" weight="bold" />,
    },
    saved: {
      label: "Autosaved",
      className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      icon: <CheckCircleIcon className="size-3 text-emerald-600" weight="bold" />,
    },
    failed: {
      label: "Save failed — retrying",
      className: "bg-rose-50 text-rose-700 ring-rose-200",
      icon: <WarningIcon className="size-3 text-rose-600" weight="bold" />,
    },
  }[state];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1",
        config.className,
      )}
      role="status"
    >
      {config.icon}
      {config.label}
    </span>
  );
}

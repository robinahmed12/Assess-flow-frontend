"use client";

import {
  BuildingsIcon,
  SortAscendingIcon,
  SortDescendingIcon,
  XIcon,
} from "@phosphor-icons/react";

import { Button } from "@/src/shared/components/ui/button";
import { Input } from "@/src/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import { cn } from "@/src/shared/utils";
import {
  PAYMENT_PAGE_SIZES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUSES,
} from "../constants/admin-payment.constants";
import type { PaymentStatus } from "../types/payment.dto";

export interface AdminPaymentsFiltersProps {
  status: PaymentStatus | "";
  companyIdDraft: string;
  appliedCompanyId: string;
  sortOrder: "asc" | "desc";
  limit: number;
  companyIdError?: string;
  isFiltered: boolean;
  onStatusChange: (status: PaymentStatus | "") => void;
  onCompanyIdDraftChange: (value: string) => void;
  onApplyCompanyId: () => void;
  onClearCompanyId: () => void;
  onToggleSortOrder: () => void;
  onLimitChange: (limit: number) => void;
  onResetAll: () => void;
}

const STATUS_DOT_CLASSES: Record<PaymentStatus, string> = {
  PENDING: "bg-amber-500",
  SUCCEEDED: "bg-emerald-500",
  FAILED: "bg-rose-500",
  REFUNDED: "bg-sky-500",
};

const STATUS_ACTIVE_CLASSES: Record<PaymentStatus, string> = {
  PENDING: "bg-amber-600 text-white ring-amber-600 shadow-xs",
  SUCCEEDED: "bg-emerald-600 text-white ring-emerald-600 shadow-xs",
  FAILED: "bg-rose-600 text-white ring-rose-600 shadow-xs",
  REFUNDED: "bg-sky-600 text-white ring-sky-600 shadow-xs",
};

export function AdminPaymentsFilters({
  status,
  companyIdDraft,
  appliedCompanyId,
  sortOrder,
  limit,
  companyIdError,
  isFiltered,
  onStatusChange,
  onCompanyIdDraftChange,
  onApplyCompanyId,
  onClearCompanyId,
  onToggleSortOrder,
  onLimitChange,
  onResetAll,
}: AdminPaymentsFiltersProps) {
  const hasCompanyChanges = companyIdDraft.trim() !== appliedCompanyId;

  return (
    <div className="space-y-4 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs sm:p-5">
      {/* Top Row: Quick Status Pills */}
      <div className="flex flex-col gap-2 border-b border-[#E6DCD0]/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by payment status"
        >
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
            Status:
          </span>
          <button
            type="button"
            onClick={() => onStatusChange("")}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
              status === ""
                ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
            )}
          >
            All Statuses
          </button>

          {PAYMENT_STATUSES.map((item) => {
            const isSelected = status === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onStatusChange(item)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                  isSelected
                    ? STATUS_ACTIVE_CLASSES[item]
                    : "bg-white text-[#5A5D70] ring-[#E6DCD0] hover:bg-[#FAF8F5] hover:text-[#111322]",
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    isSelected ? "bg-white" : STATUS_DOT_CLASSES[item],
                  )}
                />
                {PAYMENT_STATUS_LABELS[item]}
              </button>
            );
          })}
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-[#B8621B] hover:text-[#9B5115] hover:underline"
          >
            <XIcon className="size-3.5" weight="bold" />
            Reset all
          </button>
        )}
      </div>

      {/* Bottom Row: Company UUID Lookup + Sort & Page Size */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex-1 max-w-lg space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <BuildingsIcon
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8A8D9F]"
                weight="bold"
              />
              <Input
                id="admin-payment-company"
                value={companyIdDraft}
                onChange={(event) => onCompanyIdDraftChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") onApplyCompanyId();
                }}
                placeholder="Filter by exact Company UUID..."
                className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 pr-8 pl-9 font-mono text-xs text-[#111322] placeholder:font-sans placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white"
                aria-invalid={companyIdError ? true : undefined}
                aria-describedby={
                  companyIdError ? "admin-payment-company-error" : undefined
                }
              />
              {companyIdDraft && (
                <button
                  type="button"
                  onClick={onClearCompanyId}
                  aria-label="Clear company filter"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#8A8D9F] hover:bg-[#E6DCD0]/50 hover:text-[#111322]"
                >
                  <XIcon className="size-3.5" weight="bold" />
                </button>
              )}
            </div>

            <Button
              size="sm"
              onClick={onApplyCompanyId}
              disabled={!hasCompanyChanges || Boolean(companyIdError)}
              className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
            >
              Filter
            </Button>
          </div>

          {companyIdError && (
            <p
              id="admin-payment-company-error"
              className="text-[11px] font-medium text-rose-600"
            >
              {companyIdError}
            </p>
          )}
        </div>

        {/* Sort Order & Page Size */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleSortOrder}
            aria-label={`Sort order: ${sortOrder === "desc" ? "Newest first" : "Oldest first"}`}
            className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 px-3 text-xs font-semibold text-[#262A56] hover:bg-[#F3ECE2] hover:text-[#B8621B]"
          >
            {sortOrder === "desc" ? (
              <SortDescendingIcon className="size-4" weight="bold" />
            ) : (
              <SortAscendingIcon className="size-4" weight="bold" />
            )}
            <span>{sortOrder === "desc" ? "Newest first" : "Oldest first"}</span>
          </Button>

          <Select
            value={String(limit)}
            onValueChange={(value) => onLimitChange(Number(value))}
          >
            <SelectTrigger
              className="h-9 w-28 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs font-semibold text-[#111322]"
              aria-label="Rows per page"
            >
              <SelectValue placeholder="Rows" />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)} className="text-xs">
                  {size} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

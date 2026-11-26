"use client";

import {
  CalendarBlankIcon,
  MagnifyingGlassIcon,
  SortAscendingIcon,
  SortDescendingIcon,
  XIcon,
} from "@phosphor-icons/react";

import { Button } from "@/src/shared/components/ui/button";
import { Input } from "@/src/shared/components/ui/input";
import { Label } from "@/src/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import { cn } from "@/src/shared/utils";
import {
  AUDIT_LOG_PAGE_SIZES,
  ENTITY_TYPE_OPTIONS,
} from "../constants/audit-log.constants";
import type {
  AuditLogFilterDto,
  AuditLogSortOrder,
} from "../types/audit-log.dto";

const ALL_ENTITY_TYPES = "__all__";

export interface AuditLogsFiltersProps {
  filters: AuditLogFilterDto;
  appliedEntityType: string;
  sortOrder: AuditLogSortOrder;
  limit: number;
  hasPendingChanges: boolean;
  isFiltered: boolean;
  isFetching: boolean;
  onChange: (next: AuditLogFilterDto) => void;
  onEntityTypeQuickSelect: (entityType: string) => void;
  onApply: () => void;
  onReset: () => void;
  onToggleSortOrder: () => void;
  onLimitChange: (limit: number) => void;
}

export function AuditLogsFilters({
  filters,
  appliedEntityType,
  sortOrder,
  limit,
  hasPendingChanges,
  isFiltered,
  isFetching,
  onChange,
  onEntityTypeQuickSelect,
  onApply,
  onReset,
  onToggleSortOrder,
  onLimitChange,
}: AuditLogsFiltersProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs sm:p-5">
      {/* Top Row: Quick Entity Type Filter Pills */}
      <div className="flex flex-col gap-2 border-b border-[#E6DCD0]/70 pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
            Entity Scope
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8621B] hover:text-[#9B5115] hover:underline"
            >
              <XIcon className="size-3.5" weight="bold" />
              Clear all filters
            </button>
          )}
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by entity type"
        >
          <button
            type="button"
            onClick={() => onEntityTypeQuickSelect("")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ring-1",
              appliedEntityType === ""
                ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
            )}
          >
            All Entities
          </button>
          {ENTITY_TYPE_OPTIONS.map((option) => {
            const isSelected = appliedEntityType === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onEntityTypeQuickSelect(option)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ring-1",
                  isSelected
                    ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                    : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
                )}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Middle Grid: Action, IDs, Date Range */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1.5">
          <Label
            htmlFor="audit-filter-action"
            className="text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            Action
          </Label>
          <div className="relative">
            <MagnifyingGlassIcon
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#8A8D9F]"
              weight="bold"
            />
            <Input
              id="audit-filter-action"
              value={filters.action ?? ""}
              onChange={(event) => onChange({ ...filters, action: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Enter") onApply();
              }}
              placeholder="e.g. PAYMENT, LOGIN"
              className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 pl-8 text-xs text-[#111322] placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="audit-filter-entity-id"
            className="text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            Entity ID
          </Label>
          <Input
            id="audit-filter-entity-id"
            value={filters.entityId ?? ""}
            onChange={(event) => onChange({ ...filters, entityId: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") onApply();
            }}
            placeholder="Exact entity UUID"
            className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 font-mono text-xs text-[#111322] placeholder:font-sans placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="audit-filter-actor-id"
            className="text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            Actor ID
          </Label>
          <Input
            id="audit-filter-actor-id"
            value={filters.actorId ?? ""}
            onChange={(event) => onChange({ ...filters, actorId: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") onApply();
            }}
            placeholder="Exact user UUID"
            className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 font-mono text-xs text-[#111322] placeholder:font-sans placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="audit-filter-from"
            className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            <CalendarBlankIcon className="size-3 text-[#B8621B]" weight="bold" />
            From (UTC)
          </Label>
          <Input
            id="audit-filter-from"
            type="date"
            value={filters.from ?? ""}
            max={filters.to}
            onChange={(event) => onChange({ ...filters, from: event.target.value })}
            className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs text-[#111322] focus-visible:border-[#B8621B] focus-visible:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="audit-filter-to"
            className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            <CalendarBlankIcon className="size-3 text-[#B8621B]" weight="bold" />
            To (UTC)
          </Label>
          <Input
            id="audit-filter-to"
            type="date"
            value={filters.to ?? ""}
            min={filters.from}
            onChange={(event) => onChange({ ...filters, to: event.target.value })}
            className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs text-[#111322] focus-visible:border-[#B8621B] focus-visible:bg-white"
          />
        </div>
      </div>

      {/* Bottom Controls: Apply + Sort & Page Size */}
      <div className="flex flex-col gap-3 border-t border-[#E6DCD0]/60 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            onClick={onApply}
            disabled={!hasPendingChanges}
            className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
          >
            Apply Filters
          </Button>

          <span className="text-[11px] text-[#8A8D9F]">
            Action matches partially; IDs match exact UUIDs.
            {isFetching ? " Syncing…" : ""}
          </span>
        </div>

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
              {AUDIT_LOG_PAGE_SIZES.map((size) => (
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

export { ALL_ENTITY_TYPES };
export type { AuditLogSortOrder };

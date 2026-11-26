"use client";

import {
  MagnifyingGlassIcon,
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
  ROLE_LABELS,
  SORT_BY_LABELS,
  STATUS_LABELS,
  USER_PAGE_SIZES,
  USER_ROLES,
  USER_SORT_FIELDS,
  USER_STATUSES,
} from "../constants/admin-user.constants";
import type { UserRole, UserSortBy, UserStatus } from "../types/admin-user.dto";

export interface AdminUsersFiltersProps {
  searchDraft: string;
  appliedSearch: string;
  role: UserRole | "";
  status: UserStatus | "";
  sortBy: UserSortBy;
  sortOrder: "asc" | "desc";
  limit: number;
  onSearchDraftChange: (value: string) => void;
  onApplySearch: () => void;
  onClearSearch: () => void;
  onRoleChange: (role: UserRole | "") => void;
  onStatusChange: (status: UserStatus | "") => void;
  onSortByChange: (sortBy: UserSortBy) => void;
  onToggleSortOrder: () => void;
  onLimitChange: (limit: number) => void;
  onResetAll: () => void;
  isFiltered: boolean;
}

export function AdminUsersFilters({
  searchDraft,
  appliedSearch,
  role,
  status,
  sortBy,
  sortOrder,
  limit,
  onSearchDraftChange,
  onApplySearch,
  onClearSearch,
  onRoleChange,
  onStatusChange,
  onSortByChange,
  onToggleSortOrder,
  onLimitChange,
  onResetAll,
  isFiltered,
}: AdminUsersFiltersProps) {
  const hasSearchChanges = searchDraft.trim() !== appliedSearch;

  return (
    <div className="space-y-4 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs sm:p-5">
      {/* Top Row: Quick Role Tabs + Status Pills */}
      <div className="flex flex-col gap-3 border-b border-[#E6DCD0]/70 pb-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Role Segmented Control */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E6DCD0] bg-[#FAF8F5] p-1"
          role="group"
          aria-label="Filter by user role"
        >
          <button
            type="button"
            onClick={() => onRoleChange("")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              role === ""
                ? "bg-[#262A56] text-white shadow-xs"
                : "text-[#5A5D70] hover:bg-white/70 hover:text-[#111322]",
            )}
          >
            All Roles
          </button>
          {USER_ROLES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onRoleChange(item)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                role === item
                  ? "bg-[#262A56] text-white shadow-xs"
                  : "text-[#5A5D70] hover:bg-white/70 hover:text-[#111322]",
              )}
            >
              {ROLE_LABELS[item]}s
            </button>
          ))}
        </div>

        {/* Status Quick Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
            Status:
          </span>
          <button
            type="button"
            onClick={() => onStatusChange("")}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
              status === ""
                ? "bg-[#111322] text-white ring-[#111322]"
                : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:text-[#111322]",
            )}
          >
            All
          </button>
          {USER_STATUSES.map((item) => {
            const isActive = status === item;
            const isActiveStatus = item === "ACTIVE";
            return (
              <button
                key={item}
                type="button"
                onClick={() => onStatusChange(item)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                  isActive
                    ? isActiveStatus
                      ? "bg-emerald-600 text-white ring-emerald-600 shadow-xs"
                      : "bg-rose-600 text-white ring-rose-600 shadow-xs"
                    : "bg-white text-[#5A5D70] ring-[#E6DCD0] hover:bg-[#FAF8F5] hover:text-[#111322]",
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    isActive
                      ? "bg-white"
                      : isActiveStatus
                        ? "bg-emerald-500"
                        : "bg-rose-500",
                  )}
                />
                {STATUS_LABELS[item]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Search Bar + Sort & Page Size Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input Group */}
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlassIcon
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8A8D9F]"
              weight="bold"
            />
            <Input
              id="admin-user-search"
              value={searchDraft}
              onChange={(event) => onSearchDraftChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onApplySearch();
              }}
              placeholder="Search by full name or email address..."
              className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 pr-8 pl-9 text-xs text-[#111322] placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white focus-visible:ring-[#B8621B]/20"
            />
            {searchDraft && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#8A8D9F] hover:bg-[#E6DCD0]/50 hover:text-[#111322]"
              >
                <XIcon className="size-3.5" weight="bold" />
              </button>
            )}
          </div>

          <Button
            size="sm"
            onClick={onApplySearch}
            disabled={!hasSearchChanges}
            className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
          >
            Search
          </Button>
        </div>

        {/* Sort & Page Size Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Select
              value={sortBy}
              onValueChange={(value) => onSortByChange((value as UserSortBy) ?? "createdAt")}
            >
              <SelectTrigger
                id="admin-user-sort"
                aria-label="Sort users by"
                className="h-9 w-36 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs font-semibold text-[#111322]"
              >
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {USER_SORT_FIELDS.map((field) => (
                  <SelectItem key={field} value={field} className="text-xs">
                    Sort: {SORT_BY_LABELS[field]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onToggleSortOrder}
              aria-label={`Sort order: ${sortOrder === "asc" ? "Ascending" : "Descending"}`}
              title={sortOrder === "asc" ? "Ascending order" : "Descending order"}
              className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 px-2.5 text-xs font-semibold text-[#262A56] hover:bg-[#F3ECE2] hover:text-[#B8621B]"
            >
              {sortOrder === "asc" ? (
                <SortAscendingIcon className="size-4" weight="bold" />
              ) : (
                <SortDescendingIcon className="size-4" weight="bold" />
              )}
              <span className="hidden sm:inline uppercase text-[10px] font-mono">
                {sortOrder}
              </span>
            </Button>
          </div>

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
              {USER_PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)} className="text-xs">
                  {size} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isFiltered && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetAll}
              className="h-9 rounded-xl text-xs font-semibold text-[#B8621B] hover:bg-[#B8621B]/10 hover:text-[#9B5115]"
            >
              <XIcon className="size-3.5" weight="bold" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

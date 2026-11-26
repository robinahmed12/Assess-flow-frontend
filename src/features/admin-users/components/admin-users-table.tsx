"use client";

import { useState } from "react";
import {
  BuildingsIcon,
  CheckIcon,
  CopyIcon,
  LockKeyIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UserIcon,
  UserMinusIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/src/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/components/ui/table";
import { cn } from "@/src/shared/utils";
import { ROLE_LABELS, STATUS_LABELS } from "../constants/admin-user.constants";
import type { AdminUserDto, UserRole } from "../types/admin-user.dto";

export interface AdminUsersTableProps {
  users: AdminUserDto[];
  currentUserId?: string;
  pendingUserId?: string;
  onToggleStatus: (user: AdminUserDto) => void;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(value: string | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

const ROLE_STYLES: Record<
  UserRole,
  {
    avatar: string;
    badge: string;
    icon: typeof UserIcon;
  }
> = {
  ADMIN: {
    avatar: "bg-[#262A56] text-[#E3CCAE] ring-[#262A56]",
    badge: "bg-[#262A56] text-[#E3CCAE]",
    icon: ShieldCheckIcon,
  },
  RECRUITER: {
    avatar: "bg-[#B8621B]/15 text-[#B8621B] ring-[#B8621B]/30",
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    icon: BuildingsIcon,
  },
  CANDIDATE: {
    avatar: "bg-[#FAF8F5] text-[#262A56] ring-[#E6DCD0]",
    badge: "bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]",
    icon: UserIcon,
  },
};

function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success("Email copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy email");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      title="Copy email address"
      aria-label={`Copy ${email}`}
      className="inline-flex size-5 items-center justify-center rounded-md text-[#8A8D9F] opacity-70 transition-all hover:bg-[#FAF8F5] hover:text-[#B8621B] hover:opacity-100"
    >
      {copied ? (
        <CheckIcon className="size-3 text-emerald-600" weight="bold" />
      ) : (
        <CopyIcon className="size-3" />
      )}
    </button>
  );
}

export function AdminUsersTable({
  users,
  currentUserId,
  pendingUserId,
  onToggleStatus,
}: AdminUsersTableProps) {
  return (
    <>
      {/* Desktop Data Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/90 hover:bg-[#FAF8F5]/90">
                <TableHead className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  User Account
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Access Role
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Timeline
                </TableHead>
                <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Governance
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-[#E6DCD0]/60">
              {users.map((user) => {
                const isSelf = user.id === currentUserId;
                const isPending = pendingUserId === user.id;
                const isActive = user.status === "ACTIVE";
                const roleStyle = ROLE_STYLES[user.role];
                const RoleIcon = roleStyle.icon;

                return (
                  <TableRow
                    key={user.id}
                    className="group transition-colors hover:bg-[#FAF8F5]/70"
                  >
                    <TableCell className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ring-1",
                            roleStyle.avatar,
                          )}
                        >
                          {initialsFor(user.name)}
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-bold text-[#111322]">
                              {user.name}
                            </span>
                            {isSelf && (
                              <span className="rounded-full bg-[#B8621B]/15 px-2 py-0.5 text-[10px] font-bold text-[#B8621B] ring-1 ring-[#B8621B]/30">
                                You
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-[#5A5D70]">
                            <span className="truncate font-mono text-[11px]">
                              {user.email}
                            </span>
                            <CopyEmailButton email={user.email} />
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold",
                          roleStyle.badge,
                        )}
                      >
                        <RoleIcon className="size-3.5" weight="bold" />
                        {ROLE_LABELS[user.role]}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1",
                          isActive
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                            : "bg-rose-50 text-rose-700 ring-rose-200",
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            isActive ? "bg-emerald-500" : "bg-rose-500",
                          )}
                        />
                        {STATUS_LABELS[user.status]}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-[#111322]">
                          {formatDate(user.createdAt)}
                        </span>
                        <span className="text-[10px] text-[#8A8D9F]">
                          Updated {formatDate(user.updatedAt)}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-5 py-3.5 text-right">
                      {isSelf ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#8A8D9F] ring-1 ring-[#E6DCD0]">
                          <LockKeyIcon className="size-3.5" />
                          Current Session
                        </span>
                      ) : (
                        <Button
                          variant={isActive ? "outline" : "default"}
                          size="sm"
                          disabled={isPending}
                          onClick={() => onToggleStatus(user)}
                          className={cn(
                            "h-8 rounded-xl px-3 text-xs font-bold transition-all",
                            isActive
                              ? "border-rose-200 bg-white text-rose-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800"
                              : "bg-[#262A56] text-white hover:bg-[#181B38]",
                          )}
                        >
                          {isActive ? (
                            <UserMinusIcon className="size-3.5" weight="bold" />
                          ) : (
                            <UserCheckIcon className="size-3.5" weight="bold" />
                          )}
                          {isPending
                            ? "Saving..."
                            : isActive
                              ? "Suspend"
                              : "Reactivate"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Mobile Stacked Card List */}
      <div className="grid gap-3 md:hidden">
        {users.map((user) => {
          const isSelf = user.id === currentUserId;
          const isPending = pendingUserId === user.id;
          const isActive = user.status === "ACTIVE";
          const roleStyle = ROLE_STYLES[user.role];
          const RoleIcon = roleStyle.icon;

          return (
            <div
              key={user.id}
              className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ring-1",
                      roleStyle.avatar,
                    )}
                  >
                    {initialsFor(user.name)}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-[#111322]">
                        {user.name}
                      </span>
                      {isSelf && (
                        <span className="rounded-full bg-[#B8621B]/15 px-2 py-0.5 text-[10px] font-bold text-[#B8621B]">
                          You
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-[#5A5D70]">
                      <span className="truncate font-mono text-[11px]">
                        {user.email}
                      </span>
                      <CopyEmailButton email={user.email} />
                    </div>
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ring-1",
                    isActive
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-rose-50 text-rose-700 ring-rose-200",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      isActive ? "bg-emerald-500" : "bg-rose-500",
                    )}
                  />
                  {STATUS_LABELS[user.status]}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DCD0]/60 pt-3">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold",
                      roleStyle.badge,
                    )}
                  >
                    <RoleIcon className="size-3" weight="bold" />
                    {ROLE_LABELS[user.role]}
                  </span>
                  <span className="text-[11px] text-[#8A8D9F]">
                    Joined {formatDate(user.createdAt)}
                  </span>
                </div>

                {isSelf ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A8D9F]">
                    <LockKeyIcon className="size-3" />
                    Current Session
                  </span>
                ) : (
                  <Button
                    variant={isActive ? "outline" : "default"}
                    size="xs"
                    disabled={isPending}
                    onClick={() => onToggleStatus(user)}
                    className={cn(
                      "rounded-lg px-2.5 text-xs font-bold",
                      isActive
                        ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                        : "bg-[#262A56] text-white hover:bg-[#181B38]",
                    )}
                  >
                    {isPending
                      ? "Saving..."
                      : isActive
                        ? "Suspend"
                        : "Reactivate"}
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

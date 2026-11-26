"use client";

import { useState } from "react";
import {
  CheckIcon,
  ClockIcon,
  CodeIcon,
  CopyIcon,
  RobotIcon,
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
import {
  getAuditActionTone,
  type AuditActionTone,
} from "../constants/audit-log.constants";
import {
  formatActor,
  formatAuditDate,
  hasMetadata,
  toEntityLabel,
} from "../utils/audit-log-format";
import type { AuditLogDto } from "../types/audit-log.dto";

export interface AuditLogsTableProps {
  logs: AuditLogDto[];
  onInspect: (log: AuditLogDto) => void;
}

const TONE_BADGE_STYLES: Record<AuditActionTone, { badge: string; dot: string }> = {
  success: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  failure: {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    dot: "bg-rose-500",
  },
  neutral: {
    badge: "bg-[#262A56]/8 text-[#262A56] ring-1 ring-[#262A56]/20",
    dot: "bg-[#262A56]",
  },
};

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

function CopyIdButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      title={`Copy ${label}`}
      aria-label={`Copy ${label} ${value}`}
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[#8A8D9F] opacity-70 transition-all hover:bg-[#FAF8F5] hover:text-[#B8621B] hover:opacity-100"
    >
      {copied ? (
        <CheckIcon className="size-3 text-emerald-600" weight="bold" />
      ) : (
        <CopyIcon className="size-3" />
      )}
    </button>
  );
}

export function AuditLogsTable({ logs, onInspect }: AuditLogsTableProps) {
  return (
    <>
      {/* Desktop Audit Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/90 hover:bg-[#FAF8F5]/90">
                <TableHead className="w-48 px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Timestamp (UTC)
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Action Event
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Target Entity
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Actor
                </TableHead>
                <TableHead className="w-32 px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Payload
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-[#E6DCD0]/60">
              {logs.map((log) => {
                const tone = getAuditActionTone(log.action);
                const toneStyle = TONE_BADGE_STYLES[tone];
                const actor = log.actor ?? null;
                const actorLabel = formatActor(actor);
                const payloadAvailable = hasMetadata(log.metadata);

                return (
                  <TableRow
                    key={log.id}
                    className="group transition-colors hover:bg-[#FAF8F5]/70"
                  >
                    <TableCell className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A5D70]">
                        <ClockIcon className="size-3.5 shrink-0 text-[#B8621B]" />
                        <span>{formatAuditDate(log.createdAt)}</span>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold",
                          toneStyle.badge,
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", toneStyle.dot)} />
                        {log.action}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="w-fit rounded-md bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#262A56] ring-1 ring-[#E6DCD0]/80">
                          {toEntityLabel(log.entityType)}
                        </span>
                        <div className="mt-0.5 flex items-center gap-1">
                          <span className="max-w-[190px] truncate font-mono text-[11px] text-[#5A5D70]">
                            {log.entityId}
                          </span>
                          <CopyIdButton value={log.entityId} label="Entity ID" />
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {actor ? (
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#262A56]/10 text-[11px] font-bold text-[#262A56] ring-1 ring-[#262A56]/20">
                            {initialsFor(actorLabel)}
                          </span>
                        ) : (
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
                            <RobotIcon className="size-4" weight="bold" />
                          </span>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#111322]">
                            {actorLabel}
                          </p>
                          <p className="truncate text-[11px] text-[#5A5D70]">
                            {actor?.email ?? "Automated system process"}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-5 py-3.5 text-right">
                      {payloadAvailable ? (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => onInspect(log)}
                          aria-label={`View metadata for ${log.action}`}
                          className="h-8 rounded-xl border-[#E6DCD0] bg-white px-3 text-xs font-semibold text-[#262A56] hover:border-[#B8621B]/50 hover:bg-[#FAF8F5] hover:text-[#B8621B]"
                        >
                          <CodeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                          Inspect
                        </Button>
                      ) : (
                        <span className="text-xs text-[#8A8D9F]">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Mobile Stacked Audit Cards */}
      <div className="grid gap-3 md:hidden">
        {logs.map((log) => {
          const tone = getAuditActionTone(log.action);
          const toneStyle = TONE_BADGE_STYLES[tone];
          const actor = log.actor ?? null;
          const actorLabel = formatActor(actor);
          const payloadAvailable = hasMetadata(log.metadata);

          return (
            <div
              key={log.id}
              className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold",
                    toneStyle.badge,
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", toneStyle.dot)} />
                  {log.action}
                </span>

                <span className="flex items-center gap-1 text-[11px] text-[#8A8D9F]">
                  <ClockIcon className="size-3 text-[#B8621B]" />
                  {formatAuditDate(log.createdAt)}
                </span>
              </div>

              <div className="mt-3 space-y-2 border-t border-[#E6DCD0]/60 pt-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#262A56] ring-1 ring-[#E6DCD0]/80">
                    {toEntityLabel(log.entityType)}
                  </span>
                  <div className="flex min-w-0 items-center gap-1">
                    <span className="truncate font-mono text-[11px] text-[#5A5D70]">
                      {log.entityId}
                    </span>
                    <CopyIdButton value={log.entityId} label="Entity ID" />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#111322]">
                      {actorLabel}
                    </p>
                    <p className="truncate text-[11px] text-[#5A5D70]">
                      {actor?.email ?? "Automated system process"}
                    </p>
                  </div>

                  {payloadAvailable && (
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => onInspect(log)}
                      className="shrink-0 rounded-lg border-[#E6DCD0] text-xs font-semibold text-[#262A56]"
                    >
                      <CodeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                      Inspect
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

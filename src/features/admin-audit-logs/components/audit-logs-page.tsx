"use client";

import { useMemo, useState } from "react";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  CodeIcon,
  ShieldCheckIcon,
  ShieldWarningIcon,
  WarningIcon,
} from "@phosphor-icons/react";

import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/src/shared/components/ui/pagination";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { buildPageWindow } from "@/src/shared/lib/pagination";
import { AuditLogMetadataDialog } from "./audit-log-metadata-dialog";
import { AuditLogsFilters } from "./audit-logs-filters";
import { AuditLogsTable } from "./audit-logs-table";
import {
  AUDIT_LOG_DEFAULT_LIMIT,
  getAuditActionTone,
} from "../constants/audit-log.constants";
import { useAuditLogs } from "../hooks/use-audit-logs";
import { hasMetadata } from "../utils/audit-log-format";
import type {
  AuditLogDto,
  AuditLogFilterDto,
  AuditLogSortOrder,
} from "../types/audit-log.dto";

const EMPTY_FILTERS: AuditLogFilterDto = {
  action: "",
  entityType: "",
  entityId: "",
  actorId: "",
  from: "",
  to: "",
};

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
      <div className="border-b border-[#E6DCD0] bg-[#FAF8F5] px-5 py-3.5">
        <Skeleton className="h-4 w-52 bg-[#E6DCD0]/60" />
      </div>
      <div className="divide-y divide-[#E6DCD0]/60 p-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 py-3">
            <Skeleton className="h-4 w-36 bg-[#FAF8F5]" />
            <Skeleton className="h-6 w-40 rounded-lg bg-[#FAF8F5]" />
            <Skeleton className="h-4 flex-1 bg-[#FAF8F5]" />
            <Skeleton className="h-8 w-36 rounded-xl bg-[#FAF8F5]" />
            <Skeleton className="h-8 w-20 rounded-xl bg-[#FAF8F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditLogsPage() {
  const [draft, setDraft] = useState<AuditLogFilterDto>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<AuditLogFilterDto>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(AUDIT_LOG_DEFAULT_LIMIT);
  const [sortOrder, setSortOrder] = useState<AuditLogSortOrder>("desc");
  const [inspected, setInspected] = useState<AuditLogDto | null>(null);
  const [metadataOpen, setMetadataOpen] = useState(false);

  const query = useAuditLogs({
    ...applied,
    page,
    limit,
    sortOrder,
  });

  const items = useMemo(() => query.data?.items ?? [], [query.data?.items]);
  const meta = query.data?.meta;
  const totalPages = meta?.totalPages ?? 0;
  const hasFilters = Object.values(applied).some(
    (value) => typeof value === "string" && value.trim().length > 0,
  );
  const hasPendingChanges =
    draft.action !== applied.action ||
    draft.entityType !== applied.entityType ||
    draft.entityId !== applied.entityId ||
    draft.actorId !== applied.actorId ||
    draft.from !== applied.from ||
    draft.to !== applied.to;

  const pageSummary = useMemo(() => {
    let success = 0;
    let failure = 0;
    let withMetadata = 0;

    for (const log of items) {
      const tone = getAuditActionTone(log.action);
      if (tone === "success") success += 1;
      else if (tone === "failure") failure += 1;
      if (hasMetadata(log.metadata)) withMetadata += 1;
    }

    return { success, failure, withMetadata };
  }, [items]);

  const handleApply = () => {
    setApplied(draft);
    setPage(1);
  };

  const handleEntityTypeQuickSelect = (entityType: string) => {
    const nextDraft = { ...draft, entityType };
    const nextApplied = { ...applied, entityType };
    setDraft(nextDraft);
    setApplied(nextApplied);
    setPage(1);
  };

  const handleReset = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  };

  const handleInspect = (log: AuditLogDto) => {
    setInspected(log);
    setMetadataOpen(true);
  };

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || (totalPages > 0 && nextPage > totalPages)) return;
    setPage(nextPage);
  };

  const startRow = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const endRow = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <div className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Immutable Ledger
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Security &amp; Audit Logs
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Chronological record of privileged operations, status changes, and payment events.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="w-fit rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] shadow-xs hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowsClockwiseIcon
            className={
              query.isFetching ? "size-3.5 animate-spin text-[#B8621B]" : "size-3.5"
            }
            weight="bold"
          />
          <span>{query.isFetching ? "Syncing..." : "Refresh Ledger"}</span>
        </Button>
      </div>

      {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                {hasFilters ? "Matched Entries" : "Total Ledger"}
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                {meta ? meta.total : "—"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Page {meta?.page ?? 1} of {Math.max(totalPages, 1)}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
              <ShieldCheckIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Success Events (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                {query.isPending ? "—" : pageSummary.success}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Created, updated, granted
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircleIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Alerts / Failures (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-rose-600 tabular-nums">
                {query.isPending ? "—" : pageSummary.failure}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Failed, blocked, deleted
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
              <ShieldWarningIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                With JSON Payload
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                {query.isPending ? "—" : pageSummary.withMetadata}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Inspectable event metadata
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
              <CodeIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>
      </section>

      {/* ================= 3. FILTER & TOOLBAR ================= */}
      <AuditLogsFilters
        filters={draft}
        appliedEntityType={applied.entityType ?? ""}
        sortOrder={sortOrder}
        limit={limit}
        hasPendingChanges={hasPendingChanges}
        isFiltered={hasFilters}
        isFetching={query.isFetching}
        onChange={setDraft}
        onEntityTypeQuickSelect={handleEntityTypeQuickSelect}
        onApply={handleApply}
        onReset={handleReset}
        onToggleSortOrder={() => {
          setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
          setPage(1);
        }}
        onLimitChange={(nextLimit) => {
          setLimit(nextLimit);
          setPage(1);
        }}
      />

      {/* ================= 4. AUDIT LEDGER TABLE / STATES ================= */}
      {query.isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load audit logs</AlertTitle>
          <AlertDescription>
            {query.error instanceof Error
              ? query.error.message
              : "An unexpected error occurred."}
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void query.refetch()}
                className="rounded-xl text-xs"
              >
                Try again
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : query.isPending ? (
        <TableSkeleton />
      ) : items.length === 0 ? (
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
              <ShieldCheckIcon className="size-6" weight="bold" />
            </span>
            <p className="mt-2 font-heading text-base font-bold text-[#111322]">
              No audit entries found
            </p>
            <p className="max-w-md text-xs text-[#5A5D70]">
              {hasFilters
                ? "No entries match the current filters. Try widening the UTC date range or clearing filters."
                : "Audit entries will appear here as privileged actions are recorded."}
            </p>
            {hasFilters && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3 rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
                onClick={handleReset}
              >
                Clear all filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={query.isFetching ? "opacity-65 transition-opacity" : undefined}>
            <AuditLogsTable logs={items} onInspect={handleInspect} />
          </div>

          {/* Pagination & Results Summary Bar */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0] bg-white px-4 py-3 shadow-xs sm:flex-row">
            <p className="text-xs text-[#5A5D70]">
              Showing{" "}
              <span className="font-mono font-bold text-[#111322]">
                {startRow}–{endRow}
              </span>{" "}
              of{" "}
              <span className="font-mono font-bold text-[#111322]">
                {meta?.total ?? 0}
              </span>{" "}
              {meta?.total === 1 ? "entry" : "entries"}
            </p>

            {totalPages > 1 && (
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      aria-disabled={page <= 1}
                      className={
                        page <= 1 ? "pointer-events-none opacity-40" : undefined
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        goToPage(page - 1);
                      }}
                    />
                  </PaginationItem>

                  {buildPageWindow(page, totalPages).map((entry) =>
                    typeof entry === "number" ? (
                      <PaginationItem key={entry}>
                        <PaginationLink
                          href="#"
                          isActive={entry === page}
                          className={
                            entry === page
                              ? "rounded-lg bg-[#262A56] font-bold text-white hover:bg-[#262A56] hover:text-white"
                              : "rounded-lg text-[#5A5D70] hover:bg-[#FAF8F5]"
                          }
                          onClick={(event) => {
                            event.preventDefault();
                            goToPage(entry);
                          }}
                        >
                          {entry}
                        </PaginationLink>
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={entry}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ),
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      aria-disabled={page >= totalPages}
                      className={
                        page >= totalPages ? "pointer-events-none opacity-40" : undefined
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        goToPage(page + 1);
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </div>
      )}

      {/* ================= 5. PAYLOAD INSPECTOR DIALOG ================= */}
      <AuditLogMetadataDialog
        log={inspected}
        open={metadataOpen}
        onOpenChange={setMetadataOpen}
      />
    </div>
  );
}

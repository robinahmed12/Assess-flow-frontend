"use client";

import { useMemo, useState } from "react";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  LightningIcon,
  ReceiptIcon,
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
import { AdminPaymentsFilters } from "./admin-payments-filters";
import { AdminPaymentsTable } from "./admin-payments-table";
import { PAYMENT_DEFAULT_LIMIT } from "../constants/admin-payment.constants";
import { useAdminPayments } from "../hooks/use-admin-payments";
import type { PaymentStatus } from "../types/payment.dto";
import { isUuid } from "../utils/payment-format";

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
      <div className="border-b border-[#E6DCD0] bg-[#FAF8F5] px-5 py-3.5">
        <Skeleton className="h-4 w-48 bg-[#E6DCD0]/60" />
      </div>
      <div className="divide-y divide-[#E6DCD0]/60 p-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 py-3">
            <Skeleton className="size-9 rounded-xl bg-[#FAF8F5]" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-36 bg-[#FAF8F5]" />
              <Skeleton className="h-3 w-24 bg-[#FAF8F5]" />
            </div>
            <Skeleton className="ml-auto h-5 w-20 bg-[#FAF8F5]" />
            <Skeleton className="h-6 w-20 rounded-lg bg-[#FAF8F5]" />
            <Skeleton className="h-6 w-24 rounded-full bg-[#FAF8F5]" />
            <Skeleton className="h-4 w-32 bg-[#FAF8F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminPaymentsPage() {
  const [status, setStatus] = useState<PaymentStatus | "">("");
  const [companyIdDraft, setCompanyIdDraft] = useState("");
  const [appliedCompanyId, setAppliedCompanyId] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(PAYMENT_DEFAULT_LIMIT);

  // The backend validates `companyId` as a uuid, so a partial id is caught here
  // rather than costing a round trip to be rejected.
  const companyIdError = useMemo(() => {
    const value = companyIdDraft.trim();
    if (!value) return undefined;
    return isUuid(value) ? undefined : "Enter a valid company UUID.";
  }, [companyIdDraft]);

  const query = useAdminPayments({
    page,
    limit,
    status: status || undefined,
    companyId: appliedCompanyId || undefined,
    sortOrder,
  });

  const payments = useMemo(() => query.data?.items ?? [], [query.data?.items]);
  const meta = query.data?.meta;
  const totalPages = meta?.totalPages ?? 0;
  const isFiltered = Boolean(status || appliedCompanyId);

  const pageSummary = useMemo(() => {
    let succeeded = 0;
    let pendingOrFailed = 0;
    let credits = 0;

    for (const item of payments) {
      if (item.status === "SUCCEEDED") {
        succeeded += 1;
        credits += item.creditsPurchased;
      } else if (item.status === "PENDING" || item.status === "FAILED") {
        pendingOrFailed += 1;
      }
    }

    return { succeeded, pendingOrFailed, credits };
  }, [payments]);

  const resetAll = () => {
    setStatus("");
    setCompanyIdDraft("");
    setAppliedCompanyId("");
    setSortOrder("desc");
    setPage(1);
  };

  const handleApplyCompanyId = () => {
    if (companyIdError) return;
    setAppliedCompanyId(companyIdDraft.trim());
    setPage(1);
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
              AssessFlow Financial Ledger
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Payments &amp; Credit Ledger
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Review credit bundle purchases, Stripe &amp; bKash gateway settlements, and invoice history.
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
                {isFiltered ? "Matched Records" : "Total Payments"}
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                {meta ? meta.total : "—"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Page {meta?.page ?? 1} of {Math.max(totalPages, 1)}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
              <ReceiptIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Succeeded (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                {query.isPending ? "—" : pageSummary.succeeded}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Settled gateway charges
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
                Pending / Failed (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-amber-600 tabular-nums">
                {query.isPending ? "—" : pageSummary.pendingOrFailed}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Unsettled or declined
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
              <ClockIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Credits Issued (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                {query.isPending ? "—" : `+${pageSummary.credits}`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Stripe (USD) &amp; bKash (BDT)
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
              <LightningIcon className="size-5" weight="fill" />
            </span>
          </CardContent>
        </Card>
      </section>

      {/* ================= 3. FILTER & TOOLBAR ================= */}
      <AdminPaymentsFilters
        status={status}
        companyIdDraft={companyIdDraft}
        appliedCompanyId={appliedCompanyId}
        sortOrder={sortOrder}
        limit={limit}
        companyIdError={companyIdError}
        isFiltered={isFiltered}
        onStatusChange={(nextStatus) => {
          setStatus(nextStatus);
          setPage(1);
        }}
        onCompanyIdDraftChange={setCompanyIdDraft}
        onApplyCompanyId={handleApplyCompanyId}
        onClearCompanyId={() => {
          setCompanyIdDraft("");
          if (appliedCompanyId) {
            setAppliedCompanyId("");
            setPage(1);
          }
        }}
        onToggleSortOrder={() => {
          setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
          setPage(1);
        }}
        onLimitChange={(nextLimit) => {
          setLimit(nextLimit);
          setPage(1);
        }}
        onResetAll={resetAll}
      />

      {/* ================= 4. LEDGER TABLE / STATES ================= */}
      {query.isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load payments</AlertTitle>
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
      ) : payments.length === 0 ? (
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
              <CreditCardIcon className="size-6" weight="bold" />
            </span>
            <p className="mt-2 font-heading text-base font-bold text-[#111322]">
              No payment records found
            </p>
            <p className="max-w-md text-xs text-[#5A5D70]">
              {isFiltered
                ? "No transactions match the current status or company UUID filter."
                : "Transactions will appear here once a company purchases evaluation credits."}
            </p>
            {isFiltered && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3 rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
                onClick={resetAll}
              >
                Clear all filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={query.isFetching ? "opacity-65 transition-opacity" : undefined}>
            <AdminPaymentsTable payments={payments} />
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
              {meta?.total === 1 ? "payment" : "payments"}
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
    </div>
  );
}

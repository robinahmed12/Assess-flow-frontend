"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  LightningIcon,
  ReceiptIcon,
  WarningIcon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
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
  PAYMENT_STATUS_META,
  PAYMENT_STATUSES,
} from "../constants/payment.constants";
import { usePayments } from "../hooks/use-payments";
import type { PaymentStatus } from "../types/payment.dto";
import { formatAmount, formatDate } from "../utils/payment-format";

type StatusFilter = PaymentStatus | "ALL";

const STATUS_STYLES: Record<PaymentStatus, { badge: string; dot: string }> = {
  SUCCEEDED: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  PENDING: {
    badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    dot: "bg-amber-500",
  },
  FAILED: {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    dot: "bg-rose-500",
  },
  REFUNDED: {
    badge: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    dot: "bg-sky-500",
  },
};

export function PaymentHistoryPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<StatusFilter>("ALL");

  const {
    data: payments,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = usePayments(status === "ALL" ? {} : { status });

  const data = useMemo(
    () => (Array.isArray(payments) ? payments : []),
    [payments],
  );

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["payments", "recruiter"] });
  }, [queryClient]);

  const filtered = useMemo(
    () =>
      status === "ALL"
        ? data
        : data.filter((payment) => payment.status === status),
    [data, status],
  );

  const summary = useMemo(() => {
    let succeeded = 0;
    let pendingOrFailed = 0;
    let creditsPurchased = 0;

    for (const p of data) {
      if (p.status === "SUCCEEDED") {
        succeeded += 1;
        creditsPurchased += p.creditsPurchased;
      } else if (p.status === "PENDING" || p.status === "FAILED") {
        pendingOrFailed += 1;
      }
    }

    return { succeeded, pendingOrFailed, creditsPurchased };
  }, [data]);

  return (
    <main className="space-y-6 pb-10">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={ROUTES.recruiterBilling}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5A5D70] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          Back to Billing
        </Link>

        <div className="flex items-center gap-2">
          <Button
            size="xs"
            className="rounded-xl bg-[#B8621B] px-3 text-xs font-bold text-white hover:bg-[#9B5115]"
            render={<Link href={ROUTES.recruiterBilling} />}
          >
            <LightningIcon className="size-3.5" weight="fill" />
            Buy Credits
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
          >
            <ArrowsClockwiseIcon
              className={
                isFetching ? "size-3.5 animate-spin text-[#B8621B]" : "size-3.5"
              }
              weight="bold"
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Executive Header */}
      <div className="border-b border-[#E6DCD0]/70 pb-5">
        <div className="flex items-center gap-2">
          <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
            AssessFlow Transaction Ledger
          </span>
        </div>
        <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
          Payment History
        </h1>
        <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
          Review all company credit purchases, gateway statuses, and invoice receipts.
        </p>
      </div>

      {/* 4-Card Telemetry Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Total Orders
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                {isLoading ? "—" : data.length}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                All checkout attempts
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
                Succeeded
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                {isLoading ? "—" : summary.succeeded}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Settled transactions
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
                Pending / Failed
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-amber-600 tabular-nums">
                {isLoading ? "—" : summary.pendingOrFailed}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Incomplete checkouts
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
                Credits Purchased
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                {isLoading ? "—" : `+${summary.creditsPurchased}`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Credited to company
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
              <LightningIcon className="size-5" weight="fill" />
            </span>
          </CardContent>
        </Card>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter payments by status"
        >
          {(["ALL", ...PAYMENT_STATUSES] as const).map((item) => {
            const isSelected = status === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setStatus(item)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                  isSelected
                    ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                    : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
                )}
              >
                {item === "ALL" ? "All Statuses" : PAYMENT_STATUS_META[item].label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs font-bold text-[#8A8D9F]">
          {filtered.length} {filtered.length === 1 ? "record" : "records"}
        </span>
      </div>

      {/* Table / Empty / Error */}
      {isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Failed to load payments</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : "Could not load payments."}
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
                className="rounded-xl text-xs"
              >
                Try again
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : isLoading ? (
        <PaymentHistorySkeleton />
      ) : data.length === 0 ? (
        <Card className="rounded-2xl border border-dashed border-[#E6DCD0] bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
              <CreditCardIcon className="size-6" weight="bold" />
            </span>
            <p className="mt-2 font-heading text-base font-bold text-[#111322]">
              No payments yet
            </p>
            <p className="max-w-md text-xs text-[#5A5D70]">
              Purchased credit packages will appear here once you complete checkout.
            </p>
            <Button
              size="sm"
              className="mt-4 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white hover:bg-[#9B5115]"
              render={<Link href={ROUTES.recruiterBilling} />}
            >
              Browse Credit Packages
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
          <CardContent className="py-12 text-center">
            <p className="text-sm font-bold text-[#111322]">
              No payments match this status filter
            </p>
            <Button
              variant="outline"
              size="xs"
              onClick={() => setStatus("ALL")}
              className="mt-3 rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56]"
            >
              Show all payments
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 bg-[#FAF8F5]/60 px-5 py-3.5">
            <CardTitle className="font-heading text-sm font-bold text-[#111322]">
              Transactions
            </CardTitle>
            <span className="text-xs text-[#5A5D70]">
              Click Details to view receipt &amp; gateway reference
            </span>
          </CardHeader>

          <CardContent className="p-0">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/50 hover:bg-[#FAF8F5]/50">
                    <TableHead className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                      Date
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                      Credits
                    </TableHead>
                    <TableHead className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                      Amount
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                      Status
                    </TableHead>
                    <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                      Invoice
                    </TableHead>
                    <TableHead className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                      Details
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody className="divide-y divide-[#E6DCD0]/60">
                  {filtered.map((payment) => {
                    const style = STATUS_STYLES[payment.status];
                    return (
                      <TableRow
                        key={payment.id}
                        className="transition-colors hover:bg-[#FAF8F5]/70"
                      >
                        <TableCell className="px-5 py-3.5 text-xs font-medium text-[#5A5D70] whitespace-nowrap">
                          {formatDate(payment.createdAt)}
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#B8621B]/12 px-2 py-0.5 font-mono text-xs font-bold text-[#B8621B] ring-1 ring-[#B8621B]/25 tabular-nums">
                            <LightningIcon className="size-3" weight="fill" />+
                            {payment.creditsPurchased}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-right font-mono text-xs font-extrabold text-[#111322] tabular-nums">
                          {formatAmount(payment.amount)}
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                              style.badge,
                            )}
                          >
                            <span
                              className={cn("size-1.5 rounded-full", style.dot)}
                            />
                            {PAYMENT_STATUS_META[payment.status].label}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-[180px] truncate px-4 py-3.5 font-mono text-xs text-[#5A5D70]">
                          {payment.invoiceNumber ?? "—"}
                        </TableCell>
                        <TableCell className="px-5 py-3.5 text-right">
                          <Button
                            variant="outline"
                            size="xs"
                            className="h-8 rounded-xl border-[#E6DCD0] bg-white px-3 text-xs font-semibold text-[#262A56] hover:border-[#B8621B]/50 hover:text-[#B8621B]"
                            render={
                              <Link href={`/recruiter/billing/payments/${payment.id}`} />
                            }
                          >
                            Details
                            <ArrowRightIcon className="size-3" weight="bold" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-[#E6DCD0]/60 md:hidden">
              {filtered.map((payment) => {
                const style = STATUS_STYLES[payment.status];
                return (
                  <div key={payment.id} className="space-y-2.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5A5D70]">
                        {formatDate(payment.createdAt)}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          style.badge,
                        )}
                      >
                        {PAYMENT_STATUS_META[payment.status].label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-extrabold text-[#111322]">
                        {formatAmount(payment.amount)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#B8621B]/12 px-2 py-0.5 font-mono text-xs font-bold text-[#B8621B]">
                        +{payment.creditsPurchased} credits
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="truncate font-mono text-[11px] text-[#8A8D9F]">
                        {payment.invoiceNumber ?? "No invoice"}
                      </span>
                      <Link
                        href={`/recruiter/billing/payments/${payment.id}`}
                        className="font-bold text-[#B8621B] hover:underline"
                      >
                        Details →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}

function PaymentHistorySkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-[#E6DCD0] bg-white p-5">
      {[0, 1, 2, 3].map((index) => (
        <Skeleton key={index} className="h-12 rounded-xl bg-[#FAF8F5]" />
      ))}
    </div>
  );
}

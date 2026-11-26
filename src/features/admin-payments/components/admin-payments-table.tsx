"use client";

import { useState } from "react";
import {
  BuildingsIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  CreditCardIcon,
  LightningIcon,
  ReceiptIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/components/ui/table";
import { cn } from "@/src/shared/utils";
import { PAYMENT_STATUS_LABELS } from "../constants/admin-payment.constants";
import type { AdminPaymentDto, PaymentStatus } from "../types/payment.dto";
import {
  formatAmount,
  formatDateTime,
  resolveProvider,
  resolveReference,
} from "../utils/payment-format";

export interface AdminPaymentsTableProps {
  payments: AdminPaymentDto[];
}

const STATUS_BADGE_STYLES: Record<
  PaymentStatus,
  { badge: string; dot: string }
> = {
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

function CopyButton({ value, label }: { value: string; label: string }) {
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

export function AdminPaymentsTable({ payments }: AdminPaymentsTableProps) {
  return (
    <>
      {/* Desktop Ledger Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/90 hover:bg-[#FAF8F5]/90">
                <TableHead className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Company
                </TableHead>
                <TableHead className="px-4 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Amount
                </TableHead>
                <TableHead className="px-4 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Credits
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Gateway &amp; Reference
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Invoice
                </TableHead>
                <TableHead className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70] whitespace-nowrap">
                  Date (UTC)
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-[#E6DCD0]/60">
              {payments.map((payment) => {
                const provider = resolveProvider(payment);
                const reference = resolveReference(payment);
                const statusStyle = STATUS_BADGE_STYLES[payment.status];

                return (
                  <TableRow
                    key={payment.id}
                    className="group transition-colors hover:bg-[#FAF8F5]/70"
                  >
                    <TableCell className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20">
                          <BuildingsIcon className="size-4.5" weight="bold" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#111322]">
                            {payment.company.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#5A5D70]">
                            <span className="truncate font-mono">
                              {payment.company.slug}
                            </span>
                            <CopyButton value={payment.companyId} label="Company ID" />
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3.5 text-right">
                      <span className="font-mono text-sm font-extrabold text-[#111322] tabular-nums">
                        {formatAmount(payment.amount)}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#B8621B]/12 px-2 py-0.5 font-mono text-xs font-bold text-[#B8621B] ring-1 ring-[#B8621B]/25 tabular-nums">
                        <LightningIcon className="size-3" weight="fill" />
                        +{payment.creditsPurchased}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                          statusStyle.badge,
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", statusStyle.dot)} />
                        {PAYMENT_STATUS_LABELS[payment.status]}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      {provider ? (
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={cn(
                              "inline-flex w-fit items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                              provider === "Stripe"
                                ? "bg-[#262A56]/10 text-[#262A56]"
                                : "bg-[#B8621B]/15 text-[#B8621B]",
                            )}
                          >
                            <CreditCardIcon className="size-3" weight="bold" />
                            {provider}
                          </span>
                          {reference && (
                            <div className="flex items-center gap-1">
                              <span
                                className="max-w-[140px] truncate font-mono text-[11px] text-[#5A5D70]"
                                title={reference}
                              >
                                {reference}
                              </span>
                              <CopyButton value={reference} label="Reference" />
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs italic text-[#8A8D9F]">
                          Awaiting gateway
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      {payment.invoiceNumber ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#111322]">
                            <ReceiptIcon className="size-3 text-[#B8621B]" />
                            {payment.invoiceNumber}
                          </span>
                          <span className="text-[10px] text-[#5A5D70]">
                            {payment.invoiceEmailSentAt
                              ? `Emailed ${formatDateTime(payment.invoiceEmailSentAt)}`
                              : "Email pending"}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-[#8A8D9F]">—</span>
                      )}
                    </TableCell>

                    <TableCell className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A5D70]">
                        <ClockIcon className="size-3.5 text-[#8A8D9F]" />
                        <span>{formatDateTime(payment.createdAt)}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Mobile Stacked Payment Cards */}
      <div className="grid gap-3 md:hidden">
        {payments.map((payment) => {
          const provider = resolveProvider(payment);
          const reference = resolveReference(payment);
          const statusStyle = STATUS_BADGE_STYLES[payment.status];

          return (
            <div
              key={payment.id}
              className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#111322]">
                    {payment.company.name}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#5A5D70]">
                    <span className="truncate font-mono">{payment.company.slug}</span>
                    <CopyButton value={payment.companyId} label="Company ID" />
                  </div>
                </div>

                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    statusStyle.badge,
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", statusStyle.dot)} />
                  {PAYMENT_STATUS_LABELS[payment.status]}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#E6DCD0]/60 pt-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#8A8D9F]">
                    Amount
                  </span>
                  <p className="font-mono text-base font-extrabold text-[#111322]">
                    {formatAmount(payment.amount)}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-lg bg-[#B8621B]/12 px-2.5 py-1 font-mono text-xs font-bold text-[#B8621B]">
                  <LightningIcon className="size-3.5" weight="fill" />
                  +{payment.creditsPurchased} credits
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DCD0]/60 pt-2.5 text-[11px] text-[#5A5D70]">
                <div className="flex items-center gap-1.5">
                  {provider ? (
                    <>
                      <span className="font-bold text-[#262A56]">{provider}</span>
                      {reference && (
                        <>
                          <span className="max-w-[110px] truncate font-mono text-[#8A8D9F]">
                            {reference}
                          </span>
                          <CopyButton value={reference} label="Reference" />
                        </>
                      )}
                    </>
                  ) : (
                    <span className="italic text-[#8A8D9F]">Awaiting gateway</span>
                  )}
                </div>

                <span>{formatDateTime(payment.createdAt)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

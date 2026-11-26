"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowSquareOutIcon,
  ArrowsClockwiseIcon,
  BuildingsIcon,
  CalendarBlankIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  CreditCardIcon,
  FileTextIcon,
  IdentificationCardIcon,
  LightningIcon,
  LinkSimpleIcon,
  ShieldCheckIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { ROUTES } from "@/src/config/routes";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { Input } from "@/src/shared/components/ui/input";
import { Label } from "@/src/shared/components/ui/label";
import { cn } from "@/src/shared/utils";
import { useCompany } from "../hooks/use-company";
import { useUpdateCompany } from "../hooks/use-update-company";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatDate(value: string | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
}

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
      aria-label={`Copy ${label}`}
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg text-[#8A8D9F] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
    >
      {copied ? (
        <CheckIcon className="size-3.5 text-emerald-600" weight="bold" />
      ) : (
        <CopyIcon className="size-3.5" />
      )}
    </button>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white p-4"
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-80 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white lg:col-span-7" />
        <div className="space-y-6 lg:col-span-5">
          <div className="h-44 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
          <div className="h-32 animate-pulse rounded-2xl border border-[#E6DCD0] bg-[#262A56]/15" />
        </div>
      </div>
    </div>
  );
}

export function CompanyPage() {
  const { data, isLoading, isError, error, isFetching, refetch } = useCompany();
  const update = useUpdateCompany();

  const [draftName, setDraftName] = useState<string | null>(null);
  const name = draftName ?? data?.name ?? "";
  const trimmedName = name.trim();
  const dirty =
    data !== undefined && trimmedName.length > 0 && trimmedName !== data.name;

  function onSave() {
    if (!dirty) return;
    update.mutate(
      { name: trimmedName },
      {
        onSuccess: () => {
          setDraftName(null);
          toast.success("Company profile updated");
        },
        onError: () => toast.error("Could not update company profile"),
      },
    );
  }

  return (
    <main className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Organization Profile
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Company Settings &amp; Verification
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Manage your organization identity, inspect compliance documents, and monitor credits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            className="rounded-xl bg-[#B8621B] text-xs font-bold text-white shadow-xs hover:bg-[#9B5115]"
            render={<Link href={ROUTES.recruiterBilling} />}
          >
            <LightningIcon className="size-3.5" weight="fill" />
            Buy Credits
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] shadow-xs hover:bg-[#FAF8F5] hover:text-[#B8621B]"
          >
            <ArrowsClockwiseIcon
              className={
                isFetching ? "size-3.5 animate-spin text-[#B8621B]" : "size-3.5"
              }
              weight="bold"
            />
            <span>{isFetching ? "Syncing..." : "Refresh"}</span>
          </Button>
        </div>
      </div>

      {isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load company profile</AlertTitle>
          <AlertDescription>
            {error instanceof Error
              ? error.message
              : "An unexpected error occurred."}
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
      ) : isLoading || !data ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-6">
          {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Available Credits
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                    {data.credits ?? 0}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    1 credit = 1 candidate test
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
                  <LightningIcon className="size-5" weight="fill" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between gap-2 p-0">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Workspace Slug
                  </p>
                  <p className="mt-1 truncate font-mono text-sm font-extrabold text-[#111322]">
                    {data.slug}
                  </p>
                  <p className="mt-1 text-[11px] text-[#5A5D70]">
                    Unique organization handle
                  </p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                  <LinkSimpleIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Business License
                  </p>
                  <p
                    className={cn(
                      "mt-1 font-heading text-base font-extrabold",
                      data.companyLicensePaperUrl
                        ? "text-emerald-600"
                        : "text-[#5A5D70]",
                    )}
                  >
                    {data.companyLicensePaperUrl ? "Uploaded" : "Not Uploaded"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Registration certificate
                  </p>
                </div>
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl ring-1",
                    data.companyLicensePaperUrl
                      ? "bg-emerald-50 text-emerald-600 ring-emerald-200"
                      : "bg-[#FAF8F5] text-[#8A8D9F] ring-[#E6DCD0]",
                  )}
                >
                  <FileTextIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Identity Document
                  </p>
                  <p
                    className={cn(
                      "mt-1 font-heading text-base font-extrabold",
                      data.selfDocumentUrl ? "text-emerald-600" : "text-[#5A5D70]",
                    )}
                  >
                    {data.selfDocumentUrl ? "Uploaded" : "Not Uploaded"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Representative verification
                  </p>
                </div>
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-xl ring-1",
                    data.selfDocumentUrl
                      ? "bg-emerald-50 text-emerald-600 ring-emerald-200"
                      : "bg-[#FAF8F5] text-[#8A8D9F] ring-[#E6DCD0]",
                  )}
                >
                  <IdentificationCardIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>
          </section>

          {/* ================= 3. MAIN 2-COLUMN WORKSPACE GRID ================= */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Column: Editable Organization Identity */}
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xs lg:col-span-7">
              <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-[#E6DCD0]/60 p-0 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                    <BuildingsIcon className="size-5" weight="bold" />
                  </span>
                  <div>
                    <CardTitle className="font-heading text-base font-bold text-[#111322]">
                      Organization Identity
                    </CardTitle>
                    <p className="text-xs text-[#5A5D70]">
                      Shown on candidate assessment invitations and score reports
                    </p>
                  </div>
                </div>

                {dirty && (
                  <span className="rounded-full bg-[#B8621B]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#B8621B] ring-1 ring-[#B8621B]/30">
                    Unsaved changes
                  </span>
                )}
              </CardHeader>

              <CardContent className="space-y-5 p-0 pt-5">
                <div className="space-y-2">
                  <Label
                    htmlFor="company-name"
                    className="text-xs font-bold uppercase tracking-wider text-[#5A5D70]"
                  >
                    Company Name
                  </Label>
                  <Input
                    id="company-name"
                    value={name}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && dirty && !update.isPending) {
                        onSave();
                      }
                    }}
                    placeholder="Enter organization name"
                    className="h-10 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-sm font-semibold text-[#111322] focus-visible:border-[#B8621B] focus-visible:bg-white focus-visible:ring-[#B8621B]/20"
                  />
                </div>

                {/* Read-only System Metadata */}
                <div className="grid gap-3 rounded-xl border border-[#E6DCD0]/80 bg-[#FAF8F5]/60 p-4 sm:grid-cols-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                      Organization UUID
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="truncate font-mono text-xs font-semibold text-[#111322]">
                        {data.id}
                      </span>
                      <CopyButton value={data.id} label="Company ID" />
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                      Workspace Slug
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="truncate font-mono text-xs font-semibold text-[#262A56]">
                        {data.slug}
                      </span>
                      <CopyButton value={data.slug} label="Company slug" />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#5A5D70]">
                    <CalendarBlankIcon className="size-3.5 text-[#B8621B]" />
                    <span>Created:</span>
                    <strong className="text-[#111322]">
                      {formatDate(data.createdAt)}
                    </strong>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#5A5D70]">
                    <CalendarBlankIcon className="size-3.5 text-[#262A56]" />
                    <span>Updated:</span>
                    <strong className="text-[#111322]">
                      {formatDate(data.updatedAt)}
                    </strong>
                  </div>
                </div>

                {/* Save / Discard Actions */}
                <div className="flex flex-wrap items-center gap-2.5 border-t border-[#E6DCD0]/60 pt-4">
                  <Button
                    size="sm"
                    disabled={!dirty || update.isPending}
                    onClick={onSave}
                    className="h-9 rounded-xl bg-[#B8621B] px-5 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
                  >
                    {update.isPending ? "Saving changes..." : "Save Changes"}
                  </Button>

                  {dirty && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={update.isPending}
                      onClick={() => setDraftName(null)}
                      className="h-9 rounded-xl text-xs font-semibold text-[#5A5D70] hover:bg-[#FAF8F5] hover:text-[#111322]"
                    >
                      Discard
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Right Column: Compliance Documents + Credit Banner */}
            <div className="space-y-6 lg:col-span-5">
              {/* Compliance & Verification Documents */}
              <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs">
                <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 p-0 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
                      <ShieldCheckIcon className="size-4" weight="bold" />
                    </span>
                    <CardTitle className="font-heading text-sm font-bold text-[#111322]">
                      Verification Documents
                    </CardTitle>
                  </div>
                  <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-bold text-[#5A5D70] ring-1 ring-[#E6DCD0]">
                    KYC Ledger
                  </span>
                </CardHeader>

                <CardContent className="space-y-3 p-0 pt-4">
                  <DocumentRow
                    title="Company License Paper"
                    subtitle="Official business registration"
                    url={data.companyLicensePaperUrl}
                  />
                  <DocumentRow
                    title="Self / Identity Document"
                    subtitle="Authorized recruiter verification"
                    url={data.selfDocumentUrl}
                  />
                </CardContent>
              </Card>

              {/* Dark Navy Credits Highlight Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#12142B] via-[#262A56] to-[#0A0B16] p-5 text-white shadow-lg">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-[#B8621B]/25 blur-2xl"
                />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E3CCAE]">
                      <LightningIcon className="size-3 text-[#B8621B]" weight="fill" />
                      Evaluation Balance
                    </span>
                    <span className="font-mono text-2xl font-extrabold text-white tabular-nums">
                      {data.credits ?? 0}{" "}
                      <span className="text-xs font-semibold text-[#E3CCAE]/80">
                        credits
                      </span>
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#E3CCAE]/85">
                    Credits are consumed when dispatching candidate assessments and unlocking automated grading reports.
                  </p>

                  <Button
                    size="sm"
                    className="w-full justify-center rounded-xl bg-[#B8621B] text-xs font-bold text-white shadow-sm hover:bg-[#9B5115]"
                    render={<Link href={ROUTES.recruiterBilling} />}
                  >
                    <CreditCardIcon className="size-4 text-[#E3CCAE]" weight="bold" />
                    Manage Billing &amp; Purchase Credits
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function DocumentRow({
  title,
  subtitle,
  url,
}: {
  title: string;
  subtitle: string;
  url: string | null;
}) {
  const available = Boolean(url);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E6DCD0]/80 bg-[#FAF8F5]/60 p-3">
      <div className="min-w-0">
        <p className="text-xs font-bold text-[#111322]">{title}</p>
        <p className="text-[11px] text-[#5A5D70]">{subtitle}</p>
      </div>

      {available && url ? (
        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircleIcon className="size-3" weight="bold" />
            Verified
          </span>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6DCD0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#262A56] transition-colors hover:border-[#B8621B] hover:text-[#B8621B]"
          >
            View
            <ArrowSquareOutIcon className="size-3" weight="bold" />
          </a>
        </div>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#8A8D9F] ring-1 ring-[#E6DCD0]">
          <span className="size-1.5 rounded-full bg-[#8A8D9F]/60" />
          Not uploaded
        </span>
      )}
    </div>
  );
}

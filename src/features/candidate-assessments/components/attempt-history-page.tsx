"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowsClockwiseIcon,
  CalendarBlankIcon,
  ChartLineUpIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  ClockIcon,
  LightningIcon,
  MagnifyingGlassIcon,
  PlayIcon,
  WarningIcon,
  XCircleIcon,
  XIcon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card";
import { Input } from "@/src/shared/components/ui/input";
import { cn } from "@/src/shared/utils";
import { ATTEMPT_STATUS_META } from "../constants/assessment.constants";
import { useAttemptHistory } from "../hooks/use-attempt-history";
import type { AttemptHistoryDto, AttemptStatus } from "../types/candidate-assessments.dto";
import { formatDate } from "../utils/date-format";

type StatusFilter = AttemptStatus | "ALL";

const STATUS_FILTERS: readonly StatusFilter[] = [
  "ALL",
  "IN_PROGRESS",
  "SUBMITTED",
  "EVALUATED",
  "EXPIRED",
];

const ATTEMPT_STATUS_STYLES: Record<
  AttemptStatus,
  { badge: string; dot: string }
> = {
  EVALUATED: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  SUBMITTED: {
    badge: "bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20",
    dot: "bg-[#262A56]",
  },
  IN_PROGRESS: {
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    dot: "bg-[#B8621B]",
  },
  EXPIRED: {
    badge: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
    dot: "bg-[#8A8D9F]",
  },
};

export function AttemptHistoryPage() {
  const { data, isLoading, isError, error, isFetching, refetch } =
    useAttemptHistory();

  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");

  const items = useMemo(() => data ?? [], [data]);

  const summary = useMemo(() => {
    let passed = 0;
    let inProgressOrPending = 0;
    let pctSum = 0;
    let pctCount = 0;

    for (const item of items) {
      if (item.passed === true) passed += 1;
      if (item.status === "IN_PROGRESS" || item.status === "SUBMITTED") {
        inProgressOrPending += 1;
      }
      if (item.percentage !== null && item.percentage !== undefined) {
        pctSum += item.percentage;
        pctCount += 1;
      }
    }

    const avgPct = pctCount > 0 ? pctSum / pctCount : 0;
    return { passed, inProgressOrPending, avgPct };
  }, [items]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return items.filter((item) => {
      if (status !== "ALL" && item.status !== status) return false;
      if (!term) return true;

      return (
        item.assessment.title.toLowerCase().includes(term) ||
        (item.assessment.description ?? "").toLowerCase().includes(term)
      );
    });
  }, [items, status, search]);

  const isFiltered = status !== "ALL" || search.trim().length > 0;

  return (
    <main className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Attempt Transcripts
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Attempt History
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Review your completed assessments, resume live sessions, and inspect score reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-xl border-[#E6DCD0] bg-white text-xs font-bold text-[#262A56] shadow-xs hover:border-[#B8621B]/50 hover:bg-[#FAF8F5] hover:text-[#B8621B]"
            render={<Link href={ROUTES.candidateAssessments} />}
          >
            <ClipboardTextIcon className="size-3.5 text-[#B8621B]" weight="bold" />
            My Assessments
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="h-9 rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] shadow-xs hover:bg-[#FAF8F5]"
          >
            <ArrowsClockwiseIcon
              className={
                isFetching ? "size-3.5 animate-spin text-[#B8621B]" : "size-3.5"
              }
              weight="bold"
            />
          </Button>
        </div>
      </div>

      {isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load attempt history</AlertTitle>
          <AlertDescription>
            {error instanceof Error
              ? error.message
              : "Failed to load your attempts. Please try again."}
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
        <HistorySkeleton />
      ) : (
        <>
          {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Total Attempts
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {items.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Recorded test sessions
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                  <ClipboardTextIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Passed
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                    {summary.passed}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Met passing threshold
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
                    Active / Pending
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                    {summary.inProgressOrPending}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    In progress or awaiting grade
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
                  <ClockIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Average Score
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {summary.avgPct.toFixed(1)}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Across evaluated tests
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
                  <ChartLineUpIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>
          </section>

          {items.length === 0 ? (
            <Card className="rounded-2xl border border-dashed border-[#E6DCD0] bg-white shadow-xs">
              <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
                  <ClipboardTextIcon className="size-6" weight="bold" />
                </span>
                <p className="mt-2 font-heading text-base font-bold text-[#111322]">
                  No attempts recorded yet
                </p>
                <p className="max-w-md text-xs text-[#5A5D70]">
                  Start an assigned assessment and your session progress and results will appear here.
                </p>
                <Button
                  size="sm"
                  className="mt-4 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white hover:bg-[#9B5115]"
                  render={<Link href={ROUTES.candidateAssessments} />}
                >
                  Browse My Assessments
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* ================= 3. FILTER & SEARCH TOOLBAR ================= */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter attempts by status"
                >
                  {STATUS_FILTERS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setStatus(item)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                        status === item
                          ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                          : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
                      )}
                    >
                      {item === "ALL"
                        ? `All (${items.length})`
                        : ATTEMPT_STATUS_META[item].label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <MagnifyingGlassIcon
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8A8D9F]"
                      weight="bold"
                    />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by assessment title..."
                      aria-label="Search attempt history"
                      className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 pr-8 pl-9 text-xs text-[#111322] placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#8A8D9F] hover:bg-[#E6DCD0]/50 hover:text-[#111322]"
                      >
                        <XIcon className="size-3.5" weight="bold" />
                      </button>
                    )}
                  </div>

                  {isFiltered && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setStatus("ALL");
                        setSearch("");
                      }}
                      className="h-9 rounded-xl text-xs font-semibold text-[#B8621B] hover:bg-[#B8621B]/10"
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>

              {/* ================= 4. 2-COLUMN ATTEMPTS GRID ================= */}
              {filtered.length === 0 ? (
                <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
                  <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
                    <MagnifyingGlassIcon className="size-7 text-[#8A8D9F]" />
                    <p className="font-heading text-sm font-bold text-[#111322]">
                      No matching attempts
                    </p>
                    <p className="text-xs text-[#5A5D70]">
                      Try clearing your search or selecting another status pill.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {filtered.map((item) => (
                    <AttemptHistoryCard key={item.id} data={item} />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}

function AttemptHistoryCard({ data }: { data: AttemptHistoryDto }) {
  const meta = ATTEMPT_STATUS_META[data.status];
  const style = ATTEMPT_STATUS_STYLES[data.status];
  const isActive = data.status === "IN_PROGRESS";
  const hasResult = data.status === "SUBMITTED" || data.status === "EVALUATED";

  return (
    <Card className="flex flex-col justify-between rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B8621B]/45 hover:shadow-md">
      <div className="space-y-4">
        <CardHeader className="p-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    style.badge,
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", style.dot)} />
                  {meta.label}
                </span>

                {data.passed === true && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircleIcon className="size-3" weight="bold" />
                    Passed
                  </span>
                )}

                {data.passed === false && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                    <XCircleIcon className="size-3" weight="bold" />
                    Below Passing
                  </span>
                )}
              </div>

              <CardTitle className="pt-1 font-heading text-base font-extrabold text-[#111322]">
                {data.assessment.title}
              </CardTitle>
            </div>

            {data.percentage !== null && data.percentage !== undefined && (
              <div className="shrink-0 rounded-xl bg-[#FAF8F5] px-2.5 py-1.5 text-right ring-1 ring-[#E6DCD0]">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                  Score
                </span>
                <span className="font-mono text-xs font-extrabold text-[#B8621B]">
                  {data.percentage.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E6DCD0]/70 bg-[#FAF8F5]/70 p-3 text-xs">
            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                <CalendarBlankIcon className="size-3 text-[#262A56]" weight="bold" />
                Started
              </span>
              <p className="mt-0.5 truncate font-mono text-[11px] font-bold text-[#111322]">
                {formatDate(data.startedAt)}
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                <ClockIcon className="size-3 text-[#B8621B]" weight="bold" />
                Submitted
              </span>
              <p className="mt-0.5 truncate font-mono text-[11px] font-bold text-[#111322]">
                {data.submittedAt ? formatDate(data.submittedAt) : "—"}
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                <LightningIcon className="size-3 text-[#B8621B]" weight="fill" />
                Points
              </span>
              <p className="mt-0.5 font-mono text-xs font-bold text-[#111322]">
                {data.score !== null && data.score !== undefined
                  ? `${data.score} pts`
                  : "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </div>

      {(isActive || hasResult) && (
        <CardFooter className="mt-4 border-t border-[#E6DCD0]/60 p-0 pt-3.5">
          {isActive ? (
            <Button
              size="sm"
              className="h-9 w-full justify-center rounded-xl bg-[#262A56] text-xs font-bold text-white hover:bg-[#181B38]"
              render={<Link href={ROUTES.candidateAttempt(data.id)} />}
            >
              <PlayIcon className="size-3.5 text-[#E3CCAE]" weight="fill" />
              Resume Session
              <ArrowRightIcon className="size-3.5" weight="bold" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="h-9 w-full justify-center rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs font-bold text-[#262A56] hover:border-[#B8621B]/50 hover:bg-white hover:text-[#B8621B]"
              render={<Link href={ROUTES.candidateResult(data.id)} />}
            >
              <ChartLineUpIcon className="size-3.5 text-[#B8621B]" weight="bold" />
              View Score Report
              <ArrowRightIcon className="size-3.5" weight="bold" />
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

function HistorySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white"
          />
        ))}
      </div>
      <div className="h-16 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
      <div className="grid gap-5 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

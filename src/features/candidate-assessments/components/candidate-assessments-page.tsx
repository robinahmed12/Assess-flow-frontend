"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  ClockCountdownIcon,
  FileTextIcon,
  MagnifyingGlassIcon,
  PlayIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { Input } from "@/src/shared/components/ui/input";
import { cn } from "@/src/shared/utils";
import { useCandidateAssessments } from "../hooks/use-candidate-assessments";
import { getAssignmentAction } from "../utils/attempt-actions";
import { AssessmentCard } from "./assessment-card";

type FilterTab = "ALL" | "ACTIONABLE" | "COMPLETED" | "INACTIVE";

export function CandidateAssessmentsPage() {
  const { data, isLoading, isError, error, isFetching, refetch } =
    useCandidateAssessments();

  const [tab, setTab] = useState<FilterTab>("ALL");
  const [search, setSearch] = useState("");

  const items = useMemo(() => data ?? [], [data]);

  const summary = useMemo(() => {
    let actionable = 0;
    let completed = 0;
    let inactive = 0;

    for (const item of items) {
      const action = getAssignmentAction(item);
      if (action === "start" || action === "resume") {
        actionable += 1;
      } else if (
        item.attempt?.status === "SUBMITTED" ||
        item.attempt?.status === "EVALUATED"
      ) {
        completed += 1;
      } else {
        inactive += 1;
      }
    }

    return { actionable, completed, inactive };
  }, [items]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return items.filter((item) => {
      const action = getAssignmentAction(item);
      const isActionable = action === "start" || action === "resume";
      const isCompleted =
        item.attempt?.status === "SUBMITTED" ||
        item.attempt?.status === "EVALUATED";

      if (tab === "ACTIONABLE" && !isActionable) return false;
      if (tab === "COMPLETED" && !isCompleted) return false;
      if (tab === "INACTIVE" && (isActionable || isCompleted)) return false;

      if (!term) return true;

      return (
        item.assessment.title.toLowerCase().includes(term) ||
        (item.assessment.description ?? "").toLowerCase().includes(term)
      );
    });
  }, [items, tab, search]);

  const isFiltered = tab !== "ALL" || search.trim().length > 0;

  return (
    <main className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Candidate Testing
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            My Assessments
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Launch assigned technical tests, resume active sessions, or inspect your graded reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-xl border-[#E6DCD0] bg-white text-xs font-bold text-[#262A56] shadow-xs hover:border-[#B8621B]/50 hover:bg-[#FAF8F5] hover:text-[#B8621B]"
            render={<Link href={ROUTES.candidateAttempts} />}
          >
            <FileTextIcon className="size-3.5 text-[#B8621B]" weight="bold" />
            Attempt History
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
          <AlertTitle>Could not load your assessments</AlertTitle>
          <AlertDescription>
            {error instanceof Error
              ? error.message
              : "Failed to load your assessments. Please try again."}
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
        <AssessmentsSkeleton />
      ) : (
        <>
          {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Total Assigned
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {items.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    All invited assessments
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
                    Action Required
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                    {summary.actionable}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Ready to start or resume
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
                  <PlayIcon className="size-5" weight="fill" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Completed
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                    {summary.completed}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Submitted or evaluated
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
                    Expired / Closed
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#5A5D70] tabular-nums">
                    {summary.inactive}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Past deadline or revoked
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]">
                  <ClockCountdownIcon className="size-5" weight="bold" />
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
                  No assessments assigned yet
                </p>
                <p className="max-w-md text-xs text-[#5A5D70]">
                  When a recruiter invites you to an assessment, it will appear here ready to launch.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* ================= 3. FILTER & SEARCH TOOLBAR ================= */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter assigned assessments"
                >
                  {(
                    [
                      { key: "ALL", label: `All (${items.length})` },
                      {
                        key: "ACTIONABLE",
                        label: `Action Required (${summary.actionable})`,
                      },
                      {
                        key: "COMPLETED",
                        label: `Completed (${summary.completed})`,
                      },
                      {
                        key: "INACTIVE",
                        label: `Expired / Closed (${summary.inactive})`,
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                        tab === item.key
                          ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                          : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
                      )}
                    >
                      {item.label}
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
                      placeholder="Search assessments..."
                      aria-label="Search assessments"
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
                        setTab("ALL");
                        setSearch("");
                      }}
                      className="h-9 rounded-xl text-xs font-semibold text-[#B8621B] hover:bg-[#B8621B]/10"
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>

              {/* ================= 4. 2-COLUMN ASSIGNMENT GRID ================= */}
              {filtered.length === 0 ? (
                <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
                  <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
                    <MagnifyingGlassIcon className="size-7 text-[#8A8D9F]" />
                    <p className="font-heading text-sm font-bold text-[#111322]">
                      No matching assessments
                    </p>
                    <p className="text-xs text-[#5A5D70]">
                      Try clearing your search or switching status tabs.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {filtered.map((item) => (
                    <AssessmentCard key={item.id} data={item} />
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

function AssessmentsSkeleton() {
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
            className="h-56 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

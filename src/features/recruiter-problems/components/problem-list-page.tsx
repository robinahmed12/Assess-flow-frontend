"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArchiveIcon,
  ArrowsClockwiseIcon,
  CaretRightIcon,
  CheckCircleIcon,
  CodeIcon,
  FileCodeIcon,
  FileTextIcon,
  FunnelIcon,
  LightningIcon,
  ListChecksIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TagIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/src/shared/components/ui/alert-dialog";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { Input } from "@/src/shared/components/ui/input";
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
  ARCHIVED_STATUS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  PROBLEM_TYPES,
  PROBLEM_TYPE_LABELS,
} from "../constants/problem.constants";
import { useArchiveProblem } from "../hooks/use-archive-problem";
import { useProblems } from "../hooks/use-problems";
import type { ProblemDto, ProblemStatus, ProblemType } from "../types/problem.dto";
import { formatDifficulty } from "../utils/problem-format";

type TypeFilter = ProblemType | "ALL";
type StatusFilter = ProblemStatus | "ALL";
type DifficultyFilter = (typeof DIFFICULTIES)[number] | "ALL";

const TYPE_STYLES: Record<
  ProblemType,
  { badge: string; icon: typeof CodeIcon }
> = {
  CODING: {
    badge: "bg-[#262A56] text-[#E3CCAE]",
    icon: CodeIcon,
  },
  MCQ: {
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    icon: ListChecksIcon,
  },
  WRITTEN: {
    badge: "bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]",
    icon: FileTextIcon,
  },
};

function DifficultyBadge({ value }: { value?: string | null }) {
  const label = formatDifficulty(value);
  if (label === "—") {
    return <span className="text-xs text-[#8A8D9F]">—</span>;
  }

  const upper = label.toUpperCase();
  const toneClass =
    upper === "EASY"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : upper === "MEDIUM"
        ? "bg-amber-50 text-amber-700 ring-amber-200"
        : upper === "HARD"
          ? "bg-rose-50 text-rose-700 ring-rose-200"
          : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0]";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1",
        toneClass,
      )}
    >
      {label}
    </span>
  );
}

export function ProblemListPage() {
  const { data = [], isLoading, isError, error, isFetching, refetch } = useProblems();
  const archive = useArchiveProblem();

  const [search, setSearch] = useState("");
  const [type, setType] = useState<TypeFilter>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("ALL");
  const [archiveId, setArchiveId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const archiveTarget = archiveId
    ? data.find((problem) => problem.id === archiveId)
    : undefined;

  const summary = useMemo(() => {
    let active = 0;
    let archived = 0;
    let mcq = 0;
    let written = 0;
    let coding = 0;
    let totalPoolPoints = 0;

    for (const p of data) {
      if (p.status === ARCHIVED_STATUS) archived += 1;
      else active += 1;

      if (p.type === "MCQ") mcq += 1;
      else if (p.type === "WRITTEN") written += 1;
      else if (p.type === "CODING") coding += 1;

      totalPoolPoints += p.points;
    }

    return { active, archived, mcq, written, coding, totalPoolPoints };
  }, [data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return data.filter((problem) => {
      if (type !== "ALL" && problem.type !== type) return false;
      if (statusFilter !== "ALL" && problem.status !== statusFilter) return false;
      if (
        difficultyFilter !== "ALL" &&
        (problem.difficulty ?? "").toUpperCase() !== difficultyFilter
      ) {
        return false;
      }
      if (!term) return true;

      return (
        problem.title.toLowerCase().includes(term) ||
        problem.description.toLowerCase().includes(term) ||
        problem.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    });
  }, [data, search, type, statusFilter, difficultyFilter]);

  const filtering =
    search.trim().length > 0 ||
    type !== "ALL" ||
    statusFilter !== "ALL" ||
    difficultyFilter !== "ALL";

  const pointsTotal = filtered.reduce((sum, problem) => sum + problem.points, 0);

  const resetFilters = () => {
    setSearch("");
    setType("ALL");
    setStatusFilter("ALL");
    setDifficultyFilter("ALL");
  };

  function onArchive() {
    if (!archiveTarget) return;

    archive.mutate(archiveTarget.id, {
      onSuccess: () => {
        setArchiveId(null);
        setExpanded(null);
        toast.success("Problem archived");
      },
      onError: () => {
        setArchiveId(null);
        toast.error("Could not archive problem");
      },
    });
  }

  return (
    <main className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Question Repository
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Problem Bank &amp; Authoring
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Curate coding challenges, MCQs, and written prompts ready to attach to any assessment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            className="rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115]"
            render={<Link href="/recruiter/problems/new" />}
          >
            <PlusIcon className="size-3.5" weight="bold" />
            New Problem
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
          <AlertTitle>Could not load problem bank</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : "Could not load problems."}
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
        <ProblemListSkeleton />
      ) : (
        <>
          {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Total Problems
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {data.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    {summary.active} active · {summary.archived} archived
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                  <FileCodeIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Format Mix
                  </p>
                  <p className="mt-1 font-mono text-sm font-extrabold text-[#111322]">
                    {summary.coding} Code · {summary.mcq} MCQ · {summary.written} Text
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#5A5D70]">
                    Coding / MCQ / Written
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
                  <ListChecksIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Filtered Matches
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                    {filtered.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    {pointsTotal} points in view
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <FunnelIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Point Pool
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                    {summary.totalPoolPoints}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Total score weight
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
                  <LightningIcon className="size-5" weight="fill" />
                </span>
              </CardContent>
            </Card>
          </section>

          {data.length === 0 ? (
            <Card className="rounded-2xl border border-dashed border-[#E6DCD0] bg-white shadow-xs">
              <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
                  <FileCodeIcon className="size-6" weight="bold" />
                </span>
                <p className="mt-2 font-heading text-base font-bold text-[#111322]">
                  Your problem bank is empty
                </p>
                <p className="max-w-md text-xs text-[#5A5D70]">
                  Add your first MCQ, written, or coding challenge to start assembling assessments.
                </p>
                <Button
                  size="sm"
                  className="mt-4 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white hover:bg-[#9B5115]"
                  render={<Link href="/recruiter/problems/new" />}
                >
                  <PlusIcon className="size-3.5" weight="bold" />
                  Create First Problem
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* ================= 3. FILTER & TOOLBAR CARD ================= */}
              <div className="space-y-4 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs sm:p-5">
                {/* Top Row: Type Tabs + Status Pills */}
                <div className="flex flex-col gap-3 border-b border-[#E6DCD0]/70 pb-4 lg:flex-row lg:items-center lg:justify-between">
                  <div
                    className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E6DCD0] bg-[#FAF8F5] p-1"
                    role="group"
                    aria-label="Filter by problem type"
                  >
                    <button
                      type="button"
                      onClick={() => setType("ALL")}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                        type === "ALL"
                          ? "bg-[#262A56] text-white shadow-xs"
                          : "text-[#5A5D70] hover:bg-white/70 hover:text-[#111322]",
                      )}
                    >
                      All Types
                    </button>
                    {PROBLEM_TYPES.map((item) => {
                      const TypeIcon = TYPE_STYLES[item].icon;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setType(item)}
                          className={cn(
                            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                            type === item
                              ? "bg-[#262A56] text-white shadow-xs"
                              : "text-[#5A5D70] hover:bg-white/70 hover:text-[#111322]",
                          )}
                        >
                          <TypeIcon className="size-3.5" weight="bold" />
                          {PROBLEM_TYPE_LABELS[item]}
                        </button>
                      );
                    })}
                  </div>

                  {/* Status Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                      Status:
                    </span>
                    {(
                      [
                        { value: "ALL", label: "All" },
                        { value: "ACTIVE", label: "Active" },
                        { value: "ARCHIVED", label: "Archived" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setStatusFilter(item.value)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                          statusFilter === item.value
                            ? "bg-[#111322] text-white ring-[#111322]"
                            : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:text-[#111322]",
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bottom Row: Search + Difficulty Pills + Count */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <MagnifyingGlassIcon
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8A8D9F]"
                      weight="bold"
                    />
                    <Input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search problem title, description, or tag..."
                      className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 pr-8 pl-9 text-xs text-[#111322] placeholder:text-[#8A8D9F] focus-visible:border-[#B8621B] focus-visible:bg-white"
                      aria-label="Search problems"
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

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Difficulty quick filter */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setDifficultyFilter("ALL")}
                        className={cn(
                          "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ring-1",
                          difficultyFilter === "ALL"
                            ? "bg-[#B8621B] text-white ring-[#B8621B]"
                            : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:text-[#111322]",
                        )}
                      >
                        Any Difficulty
                      </button>
                      {DIFFICULTIES.map((diff) => (
                        <button
                          key={diff}
                          type="button"
                          onClick={() => setDifficultyFilter(diff)}
                          className={cn(
                            "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ring-1",
                            difficultyFilter === diff
                              ? "bg-[#B8621B] text-white ring-[#B8621B]"
                              : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:text-[#111322]",
                          )}
                        >
                          {DIFFICULTY_LABELS[diff]}
                        </button>
                      ))}
                    </div>

                    {filtering && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={resetFilters}
                        className="h-8 rounded-lg text-xs font-semibold text-[#B8621B] hover:bg-[#B8621B]/10"
                      >
                        <XIcon className="size-3.5" weight="bold" />
                        Reset
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* ================= 4. PROBLEM TABLE & MOBILE CARDS ================= */}
              {filtered.length === 0 ? (
                <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
                  <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
                      <MagnifyingGlassIcon className="size-5" weight="bold" />
                    </span>
                    <p className="mt-2 font-heading text-base font-bold text-[#111322]">
                      No problems match your filters
                    </p>
                    <p className="max-w-md text-xs text-[#5A5D70]">
                      Try broadening your search keywords or resetting the type, status, or difficulty filters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetFilters}
                      className="mt-3 rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56]"
                    >
                      Clear all filters
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs md:block">
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/90 hover:bg-[#FAF8F5]/90">
                            <TableHead className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                              Problem
                            </TableHead>
                            <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                              Format
                            </TableHead>
                            <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                              Difficulty
                            </TableHead>
                            <TableHead className="px-4 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                              Points
                            </TableHead>
                            <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                              Tags
                            </TableHead>
                            <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                              Actions
                            </TableHead>
                          </TableRow>
                        </TableHeader>

                        <TableBody className="divide-y divide-[#E6DCD0]/60">
                          {filtered.map((problem) => (
                            <ProblemRows
                              key={problem.id}
                              problem={problem}
                              isOpen={expanded === problem.id}
                              onToggle={() =>
                                setExpanded((current) =>
                                  current === problem.id ? null : problem.id,
                                )
                              }
                              onArchive={() => setArchiveId(problem.id)}
                              archiving={
                                archive.isPending && archive.variables === problem.id
                              }
                            />
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {/* Mobile Stacked Cards */}
                  <div className="grid gap-3 md:hidden">
                    {filtered.map((problem) => (
                      <MobileProblemCard
                        key={problem.id}
                        problem={problem}
                        isOpen={expanded === problem.id}
                        onToggle={() =>
                          setExpanded((current) =>
                            current === problem.id ? null : problem.id,
                          )
                        }
                        onArchive={() => setArchiveId(problem.id)}
                        archiving={
                          archive.isPending && archive.variables === problem.id
                        }
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

      {/* ================= 5. ARCHIVE CONFIRMATION DIALOG ================= */}
      <AlertDialog
        open={Boolean(archiveId)}
        onOpenChange={(open) => !open && setArchiveId(null)}
      >
        <AlertDialogContent className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xl">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-200">
              <ArchiveIcon className="size-5" weight="bold" />
            </AlertDialogMedia>
            <AlertDialogTitle className="font-heading text-lg font-bold text-[#111322]">
              Archive problem?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-[#5A5D70]">
              {archiveTarget ? (
                <>
                  <span className="font-semibold text-[#111322]">
                    {archiveTarget.title}
                  </span>{" "}
                  will be marked as archived and can no longer be attached to new
                  assessments. Existing assessments using this problem remain unaffected.
                </>
              ) : (
                "This problem will be archived."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-2 gap-2">
            <AlertDialogCancel className="rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#5A5D70]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={archive.isPending}
              onClick={onArchive}
              className="rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
            >
              {archive.isPending ? "Archiving..." : "Archive Problem"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

/* ---------- Desktop Table Row + MCQ Disclosure ---------- */

function ProblemRows({
  problem,
  isOpen,
  onToggle,
  onArchive,
  archiving,
}: {
  problem: ProblemDto;
  isOpen: boolean;
  onToggle: () => void;
  onArchive: () => void;
  archiving: boolean;
}) {
  const archived = problem.status === ARCHIVED_STATUS;
  const options = problem.options ?? [];
  const revealable = problem.type === "MCQ" && options.length > 0;
  const typeStyle = TYPE_STYLES[problem.type];
  const TypeIcon = typeStyle.icon;

  return (
    <>
      <TableRow className="group transition-colors hover:bg-[#FAF8F5]/70">
        <TableCell className="max-w-[340px] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold text-[#111322]">{problem.title}</p>
            {archived && (
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                Archived
              </span>
            )}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#5A5D70]">
            {problem.description || "No description provided."}
          </p>
        </TableCell>

        <TableCell className="px-4 py-3.5">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold",
              typeStyle.badge,
            )}
          >
            <TypeIcon className="size-3.5" weight="bold" />
            {PROBLEM_TYPE_LABELS[problem.type]}
          </span>
        </TableCell>

        <TableCell className="px-4 py-3.5">
          <DifficultyBadge value={problem.difficulty} />
        </TableCell>

        <TableCell className="px-4 py-3.5 text-right">
          <span className="font-mono text-xs font-extrabold text-[#111322] tabular-nums">
            {problem.points}{" "}
            <span className="text-[10px] font-semibold text-[#8A8D9F]">pts</span>
          </span>
        </TableCell>

        <TableCell className="max-w-[200px] px-4 py-3.5">
          {problem.tags.length === 0 ? (
            <span className="text-xs text-[#8A8D9F]">—</span>
          ) : (
            <div className="flex flex-wrap items-center gap-1">
              {problem.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold text-[#5A5D70] ring-1 ring-[#E6DCD0]"
                >
                  <TagIcon className="size-2.5 text-[#B8621B]" />
                  {tag}
                </span>
              ))}
              {problem.tags.length > 3 && (
                <span className="text-[10px] font-bold text-[#8A8D9F]">
                  +{problem.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </TableCell>

        <TableCell className="px-5 py-3.5 text-right">
          <div className="flex items-center justify-end gap-1.5">
            {revealable && (
              <Button
                variant="outline"
                size="xs"
                aria-label={isOpen ? "Hide options" : "Show options"}
                aria-expanded={isOpen}
                onClick={onToggle}
                className="h-8 rounded-xl border-[#E6DCD0] bg-white px-2.5 text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5] hover:text-[#B8621B]"
              >
                <CaretRightIcon
                  className={cn(
                    "size-3.5 transition-transform",
                    isOpen && "rotate-90 text-[#B8621B]",
                  )}
                  weight="bold"
                />
                Options
              </Button>
            )}

            {!archived && (
              <Button
                variant="outline"
                size="xs"
                disabled={archiving}
                onClick={onArchive}
                className="h-8 rounded-xl border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 hover:border-rose-300 hover:bg-rose-50"
              >
                <ArchiveIcon className="size-3.5" weight="bold" />
                {archiving ? "Archiving..." : "Archive"}
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>

      {revealable && isOpen && (
        <TableRow className="bg-[#FAF8F5]/80 hover:bg-[#FAF8F5]/80">
          <TableCell colSpan={6} className="px-6 py-4">
            <div className="space-y-2.5 rounded-xl border border-[#E6DCD0] bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#262A56]">
                  Answer Options
                </p>
                <span className="text-[10px] font-medium text-[#8A8D9F]">
                  Correct option highlighted for recruiters only
                </span>
              </div>
              <ol className="grid gap-2 sm:grid-cols-2">
                {options.map((option, index) => (
                  <li
                    key={option.id ?? index}
                    className={cn(
                      "flex items-start gap-2.5 rounded-xl border p-2.5 text-xs",
                      option.isCorrect
                        ? "border-emerald-200 bg-emerald-50/70"
                        : "border-[#E6DCD0]/70 bg-[#FAF8F5]/50",
                    )}
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-white font-mono text-[10px] font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1 text-[#111322]">{option.text}</span>
                    {option.isCorrect && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        <CheckCircleIcon className="size-3" weight="bold" />
                        Correct
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

/* ---------- Mobile Card ---------- */

function MobileProblemCard({
  problem,
  isOpen,
  onToggle,
  onArchive,
  archiving,
}: {
  problem: ProblemDto;
  isOpen: boolean;
  onToggle: () => void;
  onArchive: () => void;
  archiving: boolean;
}) {
  const archived = problem.status === ARCHIVED_STATUS;
  const options = problem.options ?? [];
  const revealable = problem.type === "MCQ" && options.length > 0;
  const typeStyle = TYPE_STYLES[problem.type];
  const TypeIcon = typeStyle.icon;

  return (
    <div className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-sm font-bold text-[#111322]">{problem.title}</h3>
            {archived && (
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                Archived
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-[#5A5D70]">
            {problem.description || "No description provided."}
          </p>
        </div>

        <span className="shrink-0 font-mono text-xs font-extrabold text-[#B8621B]">
          {problem.points} pts
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-bold",
            typeStyle.badge,
          )}
        >
          <TypeIcon className="size-3" weight="bold" />
          {PROBLEM_TYPE_LABELS[problem.type]}
        </span>
        <DifficultyBadge value={problem.difficulty} />
        {problem.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-medium text-[#5A5D70] ring-1 ring-[#E6DCD0]"
          >
            {tag}
          </span>
        ))}
      </div>

      {(revealable || !archived) && (
        <div className="mt-3 flex items-center justify-end gap-2 border-t border-[#E6DCD0]/60 pt-3">
          {revealable && (
            <Button
              variant="outline"
              size="xs"
              onClick={onToggle}
              className="rounded-lg border-[#E6DCD0] text-xs font-semibold text-[#262A56]"
            >
              <CaretRightIcon
                className={cn("size-3.5 transition-transform", isOpen && "rotate-90")}
                weight="bold"
              />
              {isOpen ? "Hide Options" : "Options"}
            </Button>
          )}
          {!archived && (
            <Button
              variant="outline"
              size="xs"
              disabled={archiving}
              onClick={onArchive}
              className="rounded-lg border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50"
            >
              <ArchiveIcon className="size-3.5" weight="bold" />
              {archiving ? "Archiving..." : "Archive"}
            </Button>
          )}
        </div>
      )}

      {revealable && isOpen && (
        <ol className="mt-3 space-y-1.5 border-t border-[#E6DCD0]/60 pt-3">
          {options.map((option, index) => (
            <li
              key={option.id ?? index}
              className={cn(
                "flex items-start gap-2 rounded-lg border p-2 text-xs",
                option.isCorrect
                  ? "border-emerald-200 bg-emerald-50/70"
                  : "border-[#E6DCD0]/70 bg-[#FAF8F5]/50",
              )}
            >
              <span className="font-mono text-[10px] font-bold text-[#262A56]">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className="flex-1 text-[#111322]">{option.text}</span>
              {option.isCorrect && (
                <CheckCircleIcon
                  className="size-3.5 shrink-0 text-emerald-600"
                  weight="bold"
                />
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------- Skeleton ---------- */

function ProblemListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white"
          />
        ))}
      </div>
      <div className="h-28 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
      <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white p-4">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-[#E6DCD0]/60 py-3 last:border-b-0"
          >
            <Skeleton className="h-5 w-48 bg-[#FAF8F5]" />
            <Skeleton className="h-6 w-20 rounded-lg bg-[#FAF8F5]" />
            <Skeleton className="ml-auto h-6 w-16 rounded-full bg-[#FAF8F5]" />
            <Skeleton className="h-8 w-20 rounded-xl bg-[#FAF8F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}

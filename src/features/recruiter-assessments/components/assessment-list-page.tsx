"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArchiveIcon,
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  ClockIcon,
  EyeIcon,
  FileCodeIcon,
  MagnifyingGlassIcon,
  PencilSimpleIcon,
  PlusIcon,
  RocketLaunchIcon,
  SquaresFourIcon,
  TableIcon,
  TargetIcon,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card";
import { Input } from "@/src/shared/components/ui/input";
import { Separator } from "@/src/shared/components/ui/separator";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/components/ui/table";
import { cn } from "@/src/shared/utils/utils";
import {
  ARCHIVED_STATUS,
  ASSESSMENT_STATUS_LABELS,
  DRAFT_STATUS,
} from "../constants/assessment.constants";
import { useArchiveAssessment } from "../hooks/use-archive-assessment";
import { useAssessments } from "../hooks/use-assessments";
import { usePublishAssessment } from "../hooks/use-publish-assessment";
import type {
  AssessmentDto,
  AssessmentStatus,
  ResultVisibility,
} from "../types/assessment.dto";

type ViewMode = "table" | "kanban";
type StatusFilter = AssessmentStatus | "ALL";

const STATUS_BADGE_STYLES: Record<
  AssessmentStatus,
  { badge: string; dot: string; activePill: string }
> = {
  PUBLISHED: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
    activePill: "bg-emerald-600 text-white ring-emerald-600 shadow-xs",
  },
  DRAFT: {
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    dot: "bg-[#B8621B]",
    activePill: "bg-[#B8621B] text-white ring-[#B8621B] shadow-xs",
  },
  CLOSED: {
    badge: "bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20",
    dot: "bg-[#262A56]",
    activePill: "bg-[#262A56] text-white ring-[#262A56] shadow-xs",
  },
  ARCHIVED: {
    badge: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
    dot: "bg-[#8A8D9F]",
    activePill: "bg-[#5A5D70] text-white ring-[#5A5D70] shadow-xs",
  },
};

const VISIBILITY_LABELS: Record<ResultVisibility, string> = {
  IMMEDIATE: "Immediate",
  AFTER_REVIEW: "After review",
  HIDDEN: "Hidden",
};

export function AssessmentListPage() {
  const {
    data = [],
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useAssessments();
  const publish = usePublishAssessment();
  const archive = useArchiveAssessment();

  const [archiveId, setArchiveId] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const archiveTarget = archiveId
    ? data.find((item) => item.id === archiveId)
    : undefined;

  const publishing = (id: string) =>
    publish.isPending && publish.variables === id;

  const summary = useMemo(() => {
    let published = 0;
    let draft = 0;
    let totalProblems = 0;
    let totalDuration = 0;

    for (const item of data) {
      if (item.status === "PUBLISHED") published += 1;
      else if (item.status === "DRAFT") draft += 1;
      totalProblems += item.problemCount;
      totalDuration += item.duration;
    }

    const avgDuration =
      data.length > 0 ? Math.round(totalDuration / data.length) : 0;

    return { published, draft, totalProblems, avgDuration };
  }, [data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return data.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!term) return true;

      return (
        item.title.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term)
      );
    });
  }, [data, search, statusFilter]);

  const isFiltered = search.trim().length > 0 || statusFilter !== "ALL";

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
  };

  const handlePublish = (id: string) => {
    publish.mutate(id, {
      onSuccess: () => toast.success("Assessment published"),
      onError: () => toast.error("Could not publish assessment"),
    });
  };

  const handleArchiveConfirm = () => {
    if (!archiveTarget) return;
    archive.mutate(archiveTarget.id, {
      onSuccess: () => {
        setArchiveId(null);
        toast.success("Assessment archived");
      },
      onError: () => {
        setArchiveId(null);
        toast.error("Could not archive assessment");
      },
    });
  };

  return (
    <main className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Assessment Studio
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Assessments &amp; Test Pipelines
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Author technical tests, manage publication lifecycles, and invite candidates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ViewToggle view={view} onChange={setView} />

          <Button
            size="sm"
            className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115]"
            render={<Link href="/recruiter/assessments/new" />}
          >
            <PlusIcon className="size-3.5" weight="bold" />
            New Assessment
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="h-9 rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] shadow-xs hover:bg-[#FAF8F5] hover:text-[#B8621B]"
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
          <AlertTitle>Could not load assessments</AlertTitle>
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
      ) : isLoading ? (
        <AssessmentListSkeleton view={view} />
      ) : (
        <>
          {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Total Assessments
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {data.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    {summary.published} published · {summary.draft} draft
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
                    Published &amp; Live
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                    {summary.published}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Open for candidate invites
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
                    Drafts In Progress
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                    {summary.draft}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Awaiting publication
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
                  <PencilSimpleIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Attached Problems
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {summary.totalProblems}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Avg {summary.avgDuration} min duration
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
                  <FileCodeIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>
          </section>

          {data.length === 0 ? (
            <Card className="rounded-2xl border border-dashed border-[#E6DCD0] bg-white shadow-xs">
              <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
                  <ClipboardTextIcon className="size-6" weight="bold" />
                </span>
                <p className="mt-2 font-heading text-base font-bold text-[#111322]">
                  No assessments created yet
                </p>
                <p className="max-w-md text-xs text-[#5A5D70]">
                  Create your first technical assessment to assemble problems and start inviting candidates.
                </p>
                <Button
                  size="sm"
                  className="mt-4 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white hover:bg-[#9B5115]"
                  render={<Link href="/recruiter/assessments/new" />}
                >
                  <PlusIcon className="size-3.5" weight="bold" />
                  Create First Assessment
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* ================= 3. FILTER & SEARCH TOOLBAR ================= */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
                {/* Status Pills */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter by assessment status"
                >
                  <button
                    type="button"
                    onClick={() => setStatusFilter("ALL")}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                      statusFilter === "ALL"
                        ? "bg-[#111322] text-white ring-[#111322]"
                        : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:text-[#111322]",
                    )}
                  >
                    All ({data.length})
                  </button>
                  {(
                    Object.keys(ASSESSMENT_STATUS_LABELS) as AssessmentStatus[]
                  ).map((status) => {
                    const isSelected = statusFilter === status;
                    const style = STATUS_BADGE_STYLES[status];
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                          isSelected
                            ? style.activePill
                            : "bg-white text-[#5A5D70] ring-[#E6DCD0] hover:bg-[#FAF8F5] hover:text-[#111322]",
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            isSelected ? "bg-white" : style.dot,
                          )}
                        />
                        {ASSESSMENT_STATUS_LABELS[status]}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input + Reset */}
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
                      onClick={resetFilters}
                      className="h-9 rounded-xl text-xs font-semibold text-[#B8621B] hover:bg-[#B8621B]/10"
                    >
                      <XIcon className="size-3.5" weight="bold" />
                      Reset
                    </Button>
                  )}
                </div>
              </div>

              {/* ================= 4. TABLE / KANBAN VIEWS ================= */}
              {filtered.length === 0 ? (
                <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
                  <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
                      <MagnifyingGlassIcon className="size-5" weight="bold" />
                    </span>
                    <p className="mt-2 font-heading text-base font-bold text-[#111322]">
                      No assessments match your filters
                    </p>
                    <p className="max-w-md text-xs text-[#5A5D70]">
                      Try clearing your search query or selecting a different status filter.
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
              ) : view === "table" ? (
                <AssessmentTable
                  data={filtered}
                  onPublish={handlePublish}
                  isPublishing={publishing}
                  onArchive={setArchiveId}
                />
              ) : (
                <AssessmentKanban
                  data={filtered}
                  onPublish={handlePublish}
                  isPublishing={publishing}
                  onArchive={setArchiveId}
                />
              )}
            </>
          )}
        </>
      )}

      {/* ================= 5. ARCHIVE DIALOG ================= */}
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
              Archive assessment?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-[#5A5D70]">
              {archiveTarget ? (
                <>
                  <span className="font-semibold text-[#111322]">
                    {archiveTarget.title}
                  </span>{" "}
                  will be archived and will no longer appear in candidate lists. This
                  action cannot be undone.
                </>
              ) : (
                "This assessment will be archived."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="mt-2 gap-2">
            <AlertDialogCancel className="rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#5A5D70]">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={archive.isPending}
              onClick={handleArchiveConfirm}
              className="rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
            >
              {archive.isPending ? "Archiving..." : "Archive Assessment"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

/* ---------- View Toggle ---------- */

function ViewToggle({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}) {
  return (
    <div className="flex items-center rounded-xl border border-[#E6DCD0] bg-[#FAF8F5] p-1">
      <button
        type="button"
        aria-label="Table view"
        aria-pressed={view === "table"}
        onClick={() => onChange("table")}
        className={cn(
          "flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-all",
          view === "table"
            ? "bg-[#262A56] text-white shadow-xs"
            : "text-[#5A5D70] hover:text-[#111322]",
        )}
      >
        <TableIcon className="size-3.5" weight="bold" />
        <span className="hidden sm:inline">Table</span>
      </button>
      <button
        type="button"
        aria-label="Kanban view"
        aria-pressed={view === "kanban"}
        onClick={() => onChange("kanban")}
        className={cn(
          "flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-all",
          view === "kanban"
            ? "bg-[#262A56] text-white shadow-xs"
            : "text-[#5A5D70] hover:text-[#111322]",
        )}
      >
        <SquaresFourIcon className="size-3.5" weight="bold" />
        <span className="hidden sm:inline">Board</span>
      </button>
    </div>
  );
}

/* ---------- Shared Row Actions ---------- */

function RowActions({
  item,
  onPublish,
  publishing,
  onArchive,
}: {
  item: AssessmentDto;
  onPublish: () => void;
  publishing: boolean;
  onArchive: () => void;
}) {
  const actionable = item.status !== ARCHIVED_STATUS;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {item.status === DRAFT_STATUS && (
        <Button
          size="xs"
          disabled={publishing}
          onClick={onPublish}
          className="h-8 rounded-xl bg-[#B8621B] px-2.5 text-xs font-bold text-white hover:bg-[#9B5115]"
        >
          <RocketLaunchIcon className="size-3.5" weight="bold" />
          {publishing ? "Publishing..." : "Publish"}
        </Button>
      )}

      <Button
        variant="outline"
        size="xs"
        className="h-8 rounded-xl border-[#E6DCD0] bg-white px-2.5 text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        render={<Link href={`/recruiter/assessments/${item.id}`} />}
      >
        <EyeIcon className="size-3.5" weight="bold" />
        View
      </Button>

      {actionable && (
        <Button
          variant="outline"
          size="xs"
          onClick={onArchive}
          className="h-8 rounded-xl border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 hover:border-rose-300 hover:bg-rose-50"
        >
          <ArchiveIcon className="size-3.5" weight="bold" />
          Archive
        </Button>
      )}
    </div>
  );
}

/* ---------- Table + Mobile Cards View ---------- */

function AssessmentTable({
  data,
  onPublish,
  isPublishing,
  onArchive,
}: {
  data: AssessmentDto[];
  onPublish: (id: string) => void;
  isPublishing: (id: string) => boolean;
  onArchive: (id: string) => void;
}) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/90 hover:bg-[#FAF8F5]/90">
                <TableHead className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Assessment
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Duration
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Passing Score
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Problems
                </TableHead>
                <TableHead className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Visibility
                </TableHead>
                <TableHead className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-[#E6DCD0]/60">
              {data.map((item) => {
                const statusStyle = STATUS_BADGE_STYLES[item.status];

                return (
                  <TableRow
                    key={item.id}
                    className="group transition-colors hover:bg-[#FAF8F5]/70"
                  >
                    <TableCell className="max-w-[300px] px-5 py-3.5">
                      <Link
                        href={`/recruiter/assessments/${item.id}`}
                        className="text-xs font-bold text-[#111322] transition-colors hover:text-[#B8621B] hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-0.5 truncate text-[11px] text-[#5A5D70]">
                        {item.description || "No description set."}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
                          statusStyle.badge,
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", statusStyle.dot)} />
                        {ASSESSMENT_STATUS_LABELS[item.status]}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111322]">
                        <ClockIcon className="size-3.5 text-[#B8621B]" />
                        {item.duration} min
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#111322]">
                        <TargetIcon className="size-3.5 text-[#262A56]" />
                        {item.passingScore?.toString() ?? "—"}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-2 py-0.5 font-mono text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                        <FileCodeIcon className="size-3 text-[#B8621B]" />
                        {item.problemCount}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3.5">
                      <span className="text-xs font-medium text-[#5A5D70]">
                        {VISIBILITY_LABELS[item.resultVisibility] ??
                          item.resultVisibility}
                      </span>
                    </TableCell>

                    <TableCell className="px-5 py-3.5 text-right">
                      <div className="flex justify-end">
                        <RowActions
                          item={item}
                          onPublish={() => onPublish(item.id)}
                          publishing={isPublishing(item.id)}
                          onArchive={() => onArchive(item.id)}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="grid gap-3 md:hidden">
        {data.map((item) => {
          const statusStyle = STATUS_BADGE_STYLES[item.status];
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/recruiter/assessments/${item.id}`}
                    className="text-sm font-bold text-[#111322] hover:text-[#B8621B]"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#5A5D70]">
                    {item.description || "No description set."}
                  </p>
                </div>

                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    statusStyle.badge,
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", statusStyle.dot)} />
                  {ASSESSMENT_STATUS_LABELS[item.status]}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#E6DCD0]/60 bg-[#FAF8F5]/60 p-2.5 text-[11px]">
                <Stat label="Duration" value={`${item.duration} min`} />
                <Stat label="Passing" value={item.passingScore?.toString() ?? "—"} />
                <Stat label="Problems" value={String(item.problemCount)} />
                <Stat
                  label="Visibility"
                  value={
                    VISIBILITY_LABELS[item.resultVisibility] ?? item.resultVisibility
                  }
                />
              </div>

              <div className="mt-3 border-t border-[#E6DCD0]/60 pt-3">
                <RowActions
                  item={item}
                  onPublish={() => onPublish(item.id)}
                  publishing={isPublishing(item.id)}
                  onArchive={() => onArchive(item.id)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------- Kanban View ---------- */

function AssessmentKanban({
  data,
  onPublish,
  isPublishing,
  onArchive,
}: {
  data: AssessmentDto[];
  onPublish: (id: string) => void;
  isPublishing: (id: string) => boolean;
  onArchive: (id: string) => void;
}) {
  const columns = useMemo(() => {
    const statuses = Object.keys(ASSESSMENT_STATUS_LABELS) as AssessmentStatus[];
    return statuses.map((status) => ({
      status,
      label: ASSESSMENT_STATUS_LABELS[status],
      items: data.filter((item) => item.status === status),
    }));
  }, [data]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => {
        const style = STATUS_BADGE_STYLES[column.status];
        return (
          <div
            key={column.status}
            className="flex flex-col rounded-2xl border border-[#E6DCD0] bg-[#FAF8F5]/75"
          >
            <div className="flex items-center justify-between border-b border-[#E6DCD0] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className={cn("size-2 rounded-full", style.dot)} />
                <span className="font-heading text-xs font-bold uppercase tracking-wider text-[#111322]">
                  {column.label}
                </span>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                {column.items.length}
              </span>
            </div>

            <div className="flex-1 space-y-3 p-3">
              {column.items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#E6DCD0] bg-white/50 p-6 text-center text-xs text-[#8A8D9F]">
                  No {column.label.toLowerCase()} assessments
                </p>
              ) : (
                column.items.map((item) => (
                  <Card
                    key={item.id}
                    className="rounded-xl border border-[#E6DCD0] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#B8621B]/50 hover:shadow-md"
                  >
                    <CardHeader className="space-y-1 pb-2">
                      <CardTitle className="text-xs font-bold text-[#111322]">
                        <Link
                          href={`/recruiter/assessments/${item.id}`}
                          className="hover:text-[#B8621B] hover:underline"
                        >
                          {item.title}
                        </Link>
                      </CardTitle>
                      <CardDescription className="line-clamp-2 text-[11px] text-[#5A5D70]">
                        {item.description || "No description set."}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-3 pt-0">
                      <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#FAF8F5] p-2.5 text-[11px]">
                        <Stat label="Duration" value={`${item.duration} min`} />
                        <Stat
                          label="Passing"
                          value={item.passingScore?.toString() ?? "—"}
                        />
                        <Stat label="Problems" value={String(item.problemCount)} />
                        <Stat
                          label="Visibility"
                          value={
                            VISIBILITY_LABELS[item.resultVisibility] ??
                            item.resultVisibility
                          }
                        />
                      </div>

                      <Separator className="bg-[#E6DCD0]/60" />

                      <RowActions
                        item={item}
                        onPublish={() => onPublish(item.id)}
                        publishing={isPublishing(item.id)}
                        onArchive={() => onArchive(item.id)}
                      />
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Shared Helpers ---------- */

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8D9F]">
        {label}
      </p>
      <p className="mt-0.5 font-mono text-xs font-bold text-[#111322]">{value}</p>
    </div>
  );
}

function AssessmentListSkeleton({ view }: { view: ViewMode }) {
  if (view === "kanban") {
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="space-y-3 rounded-2xl border border-[#E6DCD0] bg-[#FAF8F5]/75 p-3"
            >
              <Skeleton className="h-5 w-1/2 bg-[#E6DCD0]/60" />
              <Skeleton className="h-28 w-full rounded-xl bg-white" />
              <Skeleton className="h-28 w-full rounded-xl bg-white" />
            </div>
          ))}
        </div>
      </div>
    );
  }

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
      <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white p-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-[#E6DCD0]/60 py-4 last:border-b-0"
          >
            <Skeleton className="h-5 w-1/3 bg-[#FAF8F5]" />
            <Skeleton className="h-6 w-20 rounded-full bg-[#FAF8F5]" />
            <Skeleton className="ml-auto h-8 w-32 rounded-xl bg-[#FAF8F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}

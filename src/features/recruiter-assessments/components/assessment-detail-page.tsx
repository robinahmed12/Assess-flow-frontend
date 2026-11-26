"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArchiveIcon,
  ArrowLeftIcon,
  ArrowsClockwiseIcon,
  ClipboardTextIcon,
  ClockIcon,
  CodeIcon,
  EnvelopeSimpleIcon,
  FileCodeIcon,
  FileTextIcon,
  LightningIcon,
  ListChecksIcon,
  PencilSimpleIcon,
  RocketLaunchIcon,
  TargetIcon,
  TrophyIcon,
  WarningIcon,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { cn } from "@/src/shared/utils";
import {
  ARCHIVED_STATUS,
  ASSESSMENT_STATUS_LABELS,
  DRAFT_STATUS,
} from "../constants/assessment.constants";
import { useArchiveAssessment } from "../hooks/use-archive-assessment";
import { useAssessmentDetail } from "../hooks/use-assessment-detail";
import { usePublishAssessment } from "../hooks/use-publish-assessment";
import type { AssessmentStatus } from "../types/assessment.dto";

const STATUS_BADGE_STYLES: Record<
  AssessmentStatus,
  { badge: string; dot: string }
> = {
  PUBLISHED: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  DRAFT: {
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    dot: "bg-[#B8621B]",
  },
  CLOSED: {
    badge: "bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20",
    dot: "bg-[#262A56]",
  },
  ARCHIVED: {
    badge: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
    dot: "bg-[#8A8D9F]",
  },
};

export function AssessmentDetailPage({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const { data, isLoading, isError, error, isFetching, refetch, totalPoints } =
    useAssessmentDetail(assessmentId);
  const publish = usePublishAssessment();
  const archive = useArchiveAssessment();
  const [archiveOpen, setArchiveOpen] = useState(false);

  function onPublish() {
    if (!data) return;
    publish.mutate(data.id, {
      onSuccess: () => toast.success("Assessment published"),
      onError: () => toast.error("Could not publish assessment"),
    });
  }

  function onArchive() {
    if (!data) return;
    archive.mutate(data.id, {
      onSuccess: () => {
        setArchiveOpen(false);
        toast.success("Assessment archived");
      },
      onError: () => toast.error("Could not archive assessment"),
    });
  }

  return (
    <main className="space-y-6 pb-10">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/recruiter/assessments"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5A5D70] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          All assessments
        </Link>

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

      {isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load assessment</AlertTitle>
          <AlertDescription>
            {error instanceof Error
              ? error.message
              : "Could not load this assessment."}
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
        <DetailSkeleton />
      ) : (
        <div className="space-y-6">
          {/* ================= 1. EXECUTIVE HEADER ================= */}
          <div className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#B8621B]">
                    Assessment Blueprint
                  </span>
                  <StatusBadge status={data.status} />
                </div>

                <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
                  {data.title}
                </h1>
                <p className="max-w-2xl text-xs leading-relaxed text-[#5A5D70] sm:text-sm">
                  {data.description || "No description provided for this assessment."}
                </p>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {data.status === DRAFT_STATUS && (
                  <Button
                    size="sm"
                    disabled={publish.isPending}
                    onClick={onPublish}
                    className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115]"
                  >
                    <RocketLaunchIcon className="size-3.5" weight="bold" />
                    {publish.isPending ? "Publishing..." : "Publish Assessment"}
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5] hover:text-[#B8621B]"
                  render={<Link href={`/recruiter/assessments/${data.id}/edit`} />}
                >
                  <PencilSimpleIcon className="size-3.5" weight="bold" />
                  Edit
                </Button>

                {data.status !== ARCHIVED_STATUS && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={archive.isPending}
                    onClick={() => setArchiveOpen(true)}
                    className="h-9 rounded-xl border-rose-200 bg-white text-xs font-semibold text-rose-700 hover:border-rose-300 hover:bg-rose-50"
                  >
                    <ArchiveIcon className="size-3.5" weight="bold" />
                    Archive
                  </Button>
                )}
              </div>
            </div>

            {/* Sub-navigation Quick Links */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E6DCD0]/70 pt-4">
              <NavPill
                href={`/recruiter/assessments/${data.id}/invitations`}
                icon={<EnvelopeSimpleIcon className="size-4 text-[#B8621B]" weight="bold" />}
                label="Manage Invitations"
              />
              <NavPill
                href={`/recruiter/assessments/${data.id}/submissions`}
                icon={<FileTextIcon className="size-4 text-[#262A56]" weight="bold" />}
                label="Candidate Submissions"
              />
              <NavPill
                href={`/recruiter/assessments/${data.id}/report`}
                icon={<TrophyIcon className="size-4 text-[#B8621B]" weight="bold" />}
                label="Performance Report"
              />
            </div>
          </div>

          {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Time Limit
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {data.duration}m
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Strict countdown timer
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                  <ClockIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Passing Score
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                    {data.passingScore?.toString() ?? "—"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Qualification threshold
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
                  <TargetIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Problems
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                    {data.problems.length}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Questions in sequence
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
                  <ClipboardTextIcon className="size-5" weight="bold" />
                </span>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
              <CardContent className="flex items-center justify-between p-0">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                    Total Points
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                    {totalPoints}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Maximum achievable score
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                  <LightningIcon className="size-5" weight="fill" />
                </span>
              </CardContent>
            </Card>
          </section>

          {/* ================= 3. ATTACHED PROBLEMS BLUEPRINT ================= */}
          <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs sm:p-6">
            <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 p-0 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                  <FileCodeIcon className="size-4.5" weight="bold" />
                </span>
                <div>
                  <CardTitle className="font-heading text-base font-bold text-[#111322]">
                    Attached Problems
                  </CardTitle>
                  <p className="text-xs text-[#5A5D70]">
                    Ordered problem sequence presented to candidates
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-[#FAF8F5] px-3 py-1 font-mono text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                {data.problems.length} problems · {totalPoints} pts
              </span>
            </CardHeader>

            <CardContent className="p-0 pt-4">
              {data.problems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E6DCD0] bg-[#FAF8F5]/60 py-12 text-center">
                  <FileCodeIcon className="mx-auto size-8 text-[#8A8D9F]" />
                  <p className="mt-2 text-xs font-bold text-[#111322]">
                    No problems attached yet
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                    Edit this assessment to attach coding, MCQ, or written problems.
                  </p>
                  <Button
                    size="xs"
                    className="mt-4 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white hover:bg-[#9B5115]"
                    render={<Link href={`/recruiter/assessments/${data.id}/edit`} />}
                  >
                    Attach Problems
                  </Button>
                </div>
              ) : (
                <ol className="divide-y divide-[#E6DCD0]/60">
                  {data.problems.map((item, index) => {
                    const pType = item.problem?.type;
                    const TypeIcon =
                      pType === "CODING"
                        ? CodeIcon
                        : pType === "MCQ"
                          ? ListChecksIcon
                          : FileTextIcon;

                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2.5 py-3 transition-colors hover:bg-[#FAF8F5]/70"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF8F5] font-mono text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#111322] sm:text-sm">
                              {item.problem?.title ?? "Untitled problem"}
                            </p>
                            {item.problem?.description && (
                              <p className="mt-0.5 truncate text-[11px] text-[#5A5D70]">
                                {item.problem.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                            <TypeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                            {pType ?? "—"}
                          </span>

                          <span className="rounded-lg bg-[#B8621B]/12 px-2.5 py-1 font-mono text-xs font-extrabold text-[#B8621B] tabular-nums">
                            {item.problem?.points ?? 0} pts
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Archive Dialog */}
      <AlertDialog open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertDialogContent className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xl">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-200">
              <ArchiveIcon className="size-5" weight="bold" />
            </AlertDialogMedia>
            <AlertDialogTitle className="font-heading text-lg font-bold text-[#111322]">
              Archive assessment?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-[#5A5D70]">
              This assessment will be archived and hidden from active candidate lists.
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
              {archive.isPending ? "Archiving..." : "Archive Assessment"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

/* ---------- Helpers ---------- */

function StatusBadge({ status }: { status: AssessmentStatus }) {
  const style = STATUS_BADGE_STYLES[status] ?? STATUS_BADGE_STYLES.DRAFT;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
        style.badge,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {ASSESSMENT_STATUS_LABELS[status]}
    </span>
  );
}

function NavPill({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-xl border border-[#E6DCD0] bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#111322] transition-all hover:border-[#B8621B]/50 hover:bg-white hover:text-[#B8621B] hover:shadow-xs"
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-44 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white"
          />
        ))}
      </div>
      <div className="space-y-3 rounded-2xl border border-[#E6DCD0] bg-white p-6">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl bg-[#FAF8F5]" />
        ))}
      </div>
    </div>
  );
}

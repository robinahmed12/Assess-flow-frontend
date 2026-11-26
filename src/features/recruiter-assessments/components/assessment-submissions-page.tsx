"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  FileTextIcon,
  XCircleIcon,
} from "@phosphor-icons/react";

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
import { ATTEMPT_STATUS_LABELS } from "../constants/assessment.constants";
import { useAssessmentDetail } from "../hooks/use-assessment-detail";
import { useSubmissions } from "../hooks/use-submissions";
import type { AttemptStatus, SubmissionDto } from "../types/assessment.dto";

type StatusFilterKey = AttemptStatus | "ALL";

const STATUS_FILTERS: StatusFilterKey[] = [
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
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    dot: "bg-[#B8621B]",
  },
  IN_PROGRESS: {
    badge: "bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20",
    dot: "bg-[#262A56]",
  },
  EXPIRED: {
    badge: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
    dot: "bg-[#8A8D9F]",
  },
};

export function AssessmentSubmissionsPage({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const assessment = useAssessmentDetail(assessmentId);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<StatusFilterKey>("ALL");
  const pageSize = 10;

  const submissions = useSubmissions(assessmentId, {
    page,
    limit: pageSize,
    status: status === "ALL" ? undefined : status,
  });

  const totalPages = submissions.data?.meta.totalPages ?? 1;
  const rows = submissions.data?.data ?? [];
  const total = submissions.data?.meta.total ?? 0;

  return (
    <main className="space-y-6 pb-10">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={`/recruiter/assessments/${assessmentId}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5A5D70] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          Back to assessment
        </Link>

        <Button
          variant="outline"
          size="xs"
          className="rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
          render={<Link href={`/recruiter/assessments/${assessmentId}/report`} />}
        >
          View Report →
        </Button>
      </div>

      {/* Executive Header */}
      <div className="border-b border-[#E6DCD0]/70 pb-5">
        <div className="flex items-center gap-2">
          <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
            AssessFlow Evaluation Queue
          </span>
        </div>
        <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
          Candidate Submissions
        </h1>
        <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
          {assessment.data
            ? `${assessment.data.title} — review candidate answers, scores, and finalize evaluations.`
            : "Review candidate attempts and finalize manual grading."}
        </p>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter submissions by status"
        >
          {STATUS_FILTERS.map((key) => {
            const isSelected = status === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatus(key);
                  setPage(1);
                }}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-1",
                  isSelected
                    ? "bg-[#262A56] text-white ring-[#262A56] shadow-xs"
                    : "bg-[#FAF8F5] text-[#5A5D70] ring-[#E6DCD0] hover:bg-white hover:text-[#111322]",
                )}
              >
                {key === "ALL" ? "All Statuses" : ATTEMPT_STATUS_LABELS[key]}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs font-bold text-[#8A8D9F]">
          {total} {total === 1 ? "attempt" : "attempts"}
        </span>
      </div>

      {/* Submissions Table / Cards */}
      <Card className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 bg-[#FAF8F5]/60 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileTextIcon className="size-4 text-[#B8621B]" weight="bold" />
            <CardTitle className="font-heading text-sm font-bold text-[#111322]">
              Attempts Ledger
            </CardTitle>
          </div>
          <span className="text-xs font-semibold text-[#5A5D70]">
            Page {page} of {Math.max(totalPages, 1)}
          </span>
        </CardHeader>

        <CardContent className="p-0">
          {submissions.isLoading ? (
            <SubmissionsSkeleton />
          ) : rows.length === 0 ? (
            <div className="py-14 text-center">
              <FileTextIcon className="mx-auto size-8 text-[#8A8D9F]" />
              <p className="mt-2 text-xs font-bold text-[#111322]">
                No submissions found
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                {status !== "ALL"
                  ? "No candidate attempts match the selected status."
                  : "Submissions will appear here once candidates begin this assessment."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/50 hover:bg-[#FAF8F5]/50">
                      <TableHead className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                        Candidate
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                        Status
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                        Score
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                        Outcome
                      </TableHead>
                      <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                        Submitted
                      </TableHead>
                      <TableHead className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                        Review
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody className="divide-y divide-[#E6DCD0]/60">
                    {rows.map((submission) => (
                      <SubmissionRow
                        key={submission.id}
                        submission={submission}
                        assessmentId={assessmentId}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="divide-y divide-[#E6DCD0]/60 md:hidden">
                {rows.map((submission) => (
                  <MobileSubmissionCard
                    key={submission.id}
                    submission={submission}
                    assessmentId={assessmentId}
                  />
                ))}
              </div>
            </>
          )}
        </CardContent>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#E6DCD0]/70 bg-[#FAF8F5]/50 px-5 py-3">
            <Button
              variant="outline"
              size="xs"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="h-8 rounded-lg border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56]"
            >
              Previous
            </Button>
            <span className="font-mono text-xs font-semibold text-[#5A5D70]">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="xs"
              disabled={page >= totalPages}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              className="h-8 rounded-lg border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56]"
            >
              Next
            </Button>
          </div>
        )}
      </Card>
    </main>
  );
}

function SubmissionRow({
  submission,
  assessmentId,
}: {
  submission: SubmissionDto;
  assessmentId: string;
}) {
  const hasResult =
    submission.evaluatedAnswerCount > 0 && submission.totalScore != null;
  const isReviewable =
    submission.status === "SUBMITTED" || submission.status === "EVALUATED";

  const reviewDisabledReason =
    submission.status === "IN_PROGRESS"
      ? "The candidate has not submitted yet"
      : submission.status === "EXPIRED"
        ? "Expired attempts cannot be scored"
        : "Submission review is not available yet";

  const reviewHref = `/recruiter/assessments/${assessmentId}/submissions/${submission.id}`;
  const statusStyle =
    ATTEMPT_STATUS_STYLES[submission.status] ?? ATTEMPT_STATUS_STYLES.EXPIRED;

  return (
    <TableRow className="transition-colors hover:bg-[#FAF8F5]/70">
      <TableCell className="px-5 py-3.5">
        <span className="font-mono text-xs font-semibold text-[#111322]">
          {submission.candidate.email ?? submission.candidateEmail}
        </span>
      </TableCell>

      <TableCell className="px-4 py-3.5">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
            statusStyle.badge,
          )}
        >
          <span className={cn("size-1.5 rounded-full", statusStyle.dot)} />
          {ATTEMPT_STATUS_LABELS[submission.status]}
        </span>
      </TableCell>

      <TableCell className="px-4 py-3.5 font-mono text-xs font-bold text-[#111322]">
        {hasResult ? `${submission.totalScore} pts` : "—"}
      </TableCell>

      <TableCell className="px-4 py-3.5">
        {submission.passed == null ? (
          <span className="inline-flex items-center gap-1 text-xs text-[#8A8D9F]">
            <ClockIcon className="size-3.5" />
            Pending
          </span>
        ) : submission.passed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircleIcon className="size-3" weight="bold" />
            Passed
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
            <XCircleIcon className="size-3" weight="bold" />
            Failed
          </span>
        )}
      </TableCell>

      <TableCell className="px-4 py-3.5 text-xs text-[#5A5D70]">
        {submission.submittedAt
          ? new Date(submission.submittedAt).toLocaleDateString()
          : "—"}
      </TableCell>

      <TableCell className="px-5 py-3.5 text-right">
        {isReviewable ? (
          <Button
            size="xs"
            className="h-8 rounded-xl bg-[#262A56] px-3 text-xs font-bold text-[#E3CCAE] hover:bg-[#181B38]"
            render={<Link href={reviewHref} />}
          >
            Review
            <ArrowRightIcon className="size-3" weight="bold" />
          </Button>
        ) : (
          <Button
            variant="outline"
            size="xs"
            disabled
            title={reviewDisabledReason}
            className="h-8 rounded-xl border-[#E6DCD0] text-xs"
          >
            Review
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}

function MobileSubmissionCard({
  submission,
  assessmentId,
}: {
  submission: SubmissionDto;
  assessmentId: string;
}) {
  const hasResult =
    submission.evaluatedAnswerCount > 0 && submission.totalScore != null;
  const isReviewable =
    submission.status === "SUBMITTED" || submission.status === "EVALUATED";
  const reviewHref = `/recruiter/assessments/${assessmentId}/submissions/${submission.id}`;
  const statusStyle =
    ATTEMPT_STATUS_STYLES[submission.status] ?? ATTEMPT_STATUS_STYLES.EXPIRED;

  return (
    <div className="space-y-2.5 p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="truncate font-mono text-xs font-bold text-[#111322]">
          {submission.candidate.email ?? submission.candidateEmail}
        </span>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
            statusStyle.badge,
          )}
        >
          {ATTEMPT_STATUS_LABELS[submission.status]}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-[#111322]">
            {hasResult ? `${submission.totalScore} pts` : "No score"}
          </span>
          {submission.passed === true && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              Passed
            </span>
          )}
          {submission.passed === false && (
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
              Failed
            </span>
          )}
        </div>

        {isReviewable ? (
          <Button
            size="xs"
            className="h-7 rounded-lg bg-[#262A56] px-2.5 text-[11px] font-bold text-[#E3CCAE]"
            render={<Link href={reviewHref} />}
          >
            Review →
          </Button>
        ) : (
          <span className="text-[11px] text-[#8A8D9F]">Not reviewable</span>
        )}
      </div>
    </div>
  );
}

function SubmissionsSkeleton() {
  return (
    <div className="space-y-3 p-5">
      {[0, 1, 2, 3].map((index) => (
        <Skeleton key={index} className="h-12 rounded-xl bg-[#FAF8F5]" />
      ))}
    </div>
  );
}

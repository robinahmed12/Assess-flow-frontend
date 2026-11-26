"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  ChartLineUpIcon,
  CheckCircleIcon,
  ClockIcon,
  LightningIcon,
  PlayIcon,
  TargetIcon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { Button } from "@/src/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card";
import { cn } from "@/src/shared/utils";
import {
  ATTEMPT_STATUS_META,
  INVITATION_STATUS_META,
} from "../constants/assessment.constants";
import { useStartAssessment } from "../hooks/use-start-assessment";
import type {
  AttemptStatus,
  CandidateAssessmentDto,
  InvitationStatus,
} from "../types/candidate-assessments.dto";
import {
  getAssignmentAction,
  getAssignmentActionLabel,
} from "../utils/attempt-actions";
import { formatDate } from "../utils/date-format";

const INVITATION_PILL_STYLES: Record<
  InvitationStatus,
  { badge: string; dot: string }
> = {
  ACCEPTED: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  PENDING: {
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    dot: "bg-[#B8621B]",
  },
  EXPIRED: {
    badge: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
    dot: "bg-[#8A8D9F]",
  },
  REVOKED: {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    dot: "bg-rose-500",
  },
};

const ATTEMPT_PILL_STYLES: Record<AttemptStatus, string> = {
  EVALUATED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  SUBMITTED: "bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20",
  IN_PROGRESS: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
  EXPIRED: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
};

export function AssessmentCard({ data }: { data: CandidateAssessmentDto }) {
  const start = useStartAssessment();
  const action = getAssignmentAction(data);

  const invitationMeta = INVITATION_STATUS_META[data.status];
  const invitationStyle = INVITATION_PILL_STYLES[data.status];
  const attemptMeta = data.attempt
    ? ATTEMPT_STATUS_META[data.attempt.status]
    : null;

  const targetHref =
    action === "start" || action === "resume"
      ? ROUTES.candidateAttempt(data.assessment.id)
      : action === "result" && data.attempt
        ? ROUTES.candidateResult(data.attempt.id)
        : null;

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
                    invitationStyle.badge,
                  )}
                >
                  <span
                    className={cn("size-1.5 rounded-full", invitationStyle.dot)}
                  />
                  {invitationMeta.label}
                </span>

                {attemptMeta && data.attempt ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                      ATTEMPT_PILL_STYLES[data.attempt.status],
                    )}
                  >
                    {data.attempt.status === "EVALUATED" && (
                      <CheckCircleIcon className="size-3" weight="bold" />
                    )}
                    {attemptMeta.label}
                  </span>
                ) : null}
              </div>

              <CardTitle className="pt-1 font-heading text-base font-extrabold text-[#111322]">
                {data.assessment.title}
              </CardTitle>
            </div>

            {data.attempt?.score !== null && data.attempt?.score !== undefined && (
              <div className="shrink-0 rounded-xl bg-[#FAF8F5] px-2.5 py-1.5 text-right ring-1 ring-[#E6DCD0]">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                  Score
                </span>
                <span className="font-mono text-xs font-extrabold text-[#B8621B]">
                  {data.attempt.score} pts
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-0">
          <p className="line-clamp-2 text-xs leading-relaxed text-[#5A5D70]">
            {data.assessment.description ||
              "Complete all assigned problems within the allotted timer."}
          </p>

          {/* Compact Metadata Strip */}
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E6DCD0]/70 bg-[#FAF8F5]/70 p-3 text-xs">
            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                <ClockIcon className="size-3 text-[#B8621B]" weight="bold" />
                Duration
              </span>
              <p className="mt-0.5 font-mono text-xs font-bold text-[#111322]">
                {data.assessment.duration} min
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                <TargetIcon className="size-3 text-[#262A56]" weight="bold" />
                Passing
              </span>
              <p className="mt-0.5 font-mono text-xs font-bold text-[#111322]">
                {data.assessment.passingScore ?? "—"}
              </p>
            </div>

            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                <CalendarBlankIcon className="size-3 text-[#5A5D70]" weight="bold" />
                Deadline
              </span>
              <p className="mt-0.5 truncate font-mono text-[11px] font-bold text-[#111322]">
                {formatDate(data.expiresAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </div>

      <CardFooter className="mt-4 border-t border-[#E6DCD0]/60 p-0 pt-3.5">
        {action && targetHref ? (
          action === "start" || action === "resume" ? (
            <Button
              size="sm"
              disabled={start.isPending}
              onClick={() => start.mutate(data.assessment.id)}
              className={cn(
                "h-9 w-full justify-center rounded-xl text-xs font-bold shadow-xs",
                action === "start"
                  ? "bg-[#B8621B] text-white hover:bg-[#9B5115]"
                  : "bg-[#262A56] text-white hover:bg-[#181B38]",
              )}
            >
              {action === "start" ? (
                <PlayIcon className="size-3.5" weight="fill" />
              ) : (
                <LightningIcon className="size-3.5 text-[#E3CCAE]" weight="fill" />
              )}
              {start.isPending
                ? "Launching session..."
                : getAssignmentActionLabel(action)}
              <ArrowRightIcon className="size-3.5" weight="bold" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="h-9 w-full justify-center rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs font-bold text-[#262A56] hover:border-[#B8621B]/50 hover:bg-white hover:text-[#B8621B]"
              render={<Link href={targetHref} />}
            >
              <ChartLineUpIcon className="size-3.5 text-[#B8621B]" weight="bold" />
              {getAssignmentActionLabel(action)}
              <ArrowRightIcon className="size-3.5" weight="bold" />
            </Button>
          )
        ) : (
          <div className="flex h-9 w-full items-center justify-center rounded-xl bg-[#FAF8F5] text-xs font-semibold text-[#8A8D9F]">
            {data.status === "EXPIRED"
              ? "Invitation expired"
              : data.status === "REVOKED"
                ? "Invitation revoked"
                : "Not yet available"}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

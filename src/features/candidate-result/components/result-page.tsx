"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  ChartLineUpIcon,
  CheckCircleIcon,
  ClockIcon,
  CodeIcon,
  FileTextIcon,
  LightningIcon,
  ListChecksIcon,
  LockKeyIcon,
  ShieldCheckIcon,
  SparkleIcon,
  TrophyIcon,
  WarningIcon,
  XCircleIcon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { cn } from "@/src/shared/utils";
import { useCandidateResult } from "../hooks/use-candidate-result";
import type { CandidateResultDto } from "../types/candidate-result.dto";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatSubmittedDate(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : dateFormatter.format(parsed);
}

export function CandidateResultPage({ attemptId }: { attemptId: string }) {
  const { data, isLoading, error } = useCandidateResult(attemptId);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-44 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white"
            />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
      </div>
    );
  }

  if (error) {
    const status = (error as Error & { status?: number }).status;

    if (status === 403) {
      return (
        <main className="space-y-6 pb-10">
          <BackLinks />
          <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-10 text-center shadow-xs">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
              <LockKeyIcon className="size-7" weight="bold" />
            </span>
            <h1 className="mt-4 font-heading text-xl font-extrabold text-[#111322]">
              Result Not Available Yet
            </h1>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5A5D70]">
              This score report is currently hidden until the recruiter completes their review and releases the final results.
            </p>
            <Button
              size="sm"
              className="mt-5 rounded-xl bg-[#262A56] px-5 text-xs font-bold text-white hover:bg-[#181B38]"
              render={<Link href={ROUTES.candidateAttempts} />}
            >
              Return to Attempt History
            </Button>
          </Card>
        </main>
      );
    }

    return (
      <main className="space-y-6 pb-10">
        <BackLinks />
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Score report unavailable</AlertTitle>
          <AlertDescription>
            This result could not be loaded. The assessment may not have been submitted yet.
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  if (!data) {
    return null;
  }

  return <ResultView data={data} />;
}

function BackLinks() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link
        href={ROUTES.candidateAttempts}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5A5D70] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
      >
        <ArrowLeftIcon className="size-3.5" weight="bold" />
        Back to Attempt History
      </Link>

      <Link
        href={ROUTES.candidateAssessments}
        className="text-xs font-bold text-[#262A56] hover:text-[#B8621B] hover:underline"
      >
        My Assessments →
      </Link>
    </div>
  );
}

function safeText(value: unknown, fallback = "—"): string {
  if (typeof value === "string" && value.length > 0) return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}

function ResultView({ data }: { data: CandidateResultDto }) {
  const isFinal = Boolean(data.isFinal);
  const assessmentTitle = safeText(data.assessment?.title, "Untitled Assessment");
  const candidateName = safeText(data.candidate?.name, "");
  const submittedFormatted = formatSubmittedDate(data.submittedAt);
  const totalScore = typeof data.totalScore === "number" ? data.totalScore : null;
  const maxScore = typeof data.maxScore === "number" ? data.maxScore : null;
  const percentage = typeof data.percentage === "number" ? data.percentage : null;
  const passed = typeof data.passed === "boolean" ? data.passed : null;
  const hasScores =
    totalScore !== null &&
    maxScore !== null &&
    percentage !== null &&
    passed !== null;
  const answers = Array.isArray(data.answers) ? data.answers : [];

  const pctValue = percentage !== null ? Math.min(100, Math.max(0, percentage)) : 0;
  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference - (pctValue / 100) * circumference;

  return (
    <main className="space-y-6 pb-10">
      <BackLinks />

      {/* ================= 1. EXECUTIVE SCORE HERO CARD ================= */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#12142B] via-[#262A56] to-[#0A0B16] p-6 text-white shadow-lg sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-[#B8621B]/25 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E3CCAE]">
                <SparkleIcon className="size-3 text-[#B8621B]" weight="fill" />
                {isFinal ? "Final Score Report" : "Provisional Report"}
              </span>

              {passed === true && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                  <CheckCircleIcon className="size-3.5" weight="bold" />
                  Passed
                </span>
              )}

              {passed === false && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-300 ring-1 ring-rose-400/30">
                  <XCircleIcon className="size-3.5" weight="bold" />
                  Below Passing
                </span>
              )}
            </div>

            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {assessmentTitle}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#E3CCAE]/80">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlankIcon className="size-3.5 text-[#B8621B]" />
                Submitted {submittedFormatted}
              </span>
              {candidateName ? <span>Candidate: {candidateName}</span> : null}
            </div>
          </div>

          {/* Radial Score Ring */}
          <div className="flex shrink-0 items-center gap-4 self-start sm:self-center">
            <div className="relative flex size-32 items-center justify-center">
              <svg className="size-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="transparent"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="transparent"
                  stroke={passed === false ? "#FB7185" : "#B8621B"}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-extrabold text-white">
                  {percentage !== null ? `${percentage.toFixed(0)}%` : "—"}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#E3CCAE]/75">
                  Overall
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. 4-CARD METRIC RIBBON ================= */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScoreCard
          label="Total Score"
          value={hasScores ? `${totalScore} / ${maxScore}` : "Pending"}
          hint="Points earned"
          icon={<LightningIcon className="size-5 text-white" weight="fill" />}
          iconBg="bg-[#B8621B]"
        />
        <ScoreCard
          label="Percentage"
          value={percentage !== null ? `${percentage.toFixed(1)}%` : "Pending"}
          hint="Normalized score"
          icon={<ChartLineUpIcon className="size-5 text-[#E3CCAE]" weight="bold" />}
          iconBg="bg-[#262A56]"
        />
        <ScoreCard
          label="Outcome"
          value={passed === null ? "Pending" : passed ? "Passed" : "Failed"}
          hint="Qualification result"
          tone={passed === null ? "muted" : passed ? "success" : "failure"}
          icon={
            passed === false ? (
              <XCircleIcon className="size-5 text-rose-600" weight="bold" />
            ) : (
              <TrophyIcon className="size-5 text-emerald-600" weight="bold" />
            )
          }
          iconBg={
            passed === false
              ? "bg-rose-50 ring-1 ring-rose-200"
              : "bg-emerald-50 ring-1 ring-emerald-200"
          }
        />
        <ScoreCard
          label="Evaluation Status"
          value={isFinal ? "Finalized" : "In Review"}
          hint={isFinal ? "Grading complete" : "Recruiter reviewing"}
          icon={<ShieldCheckIcon className="size-5 text-[#262A56]" weight="bold" />}
          iconBg="bg-[#FAF8F5] ring-1 ring-[#E6DCD0]"
        />
      </section>

      {/* ================= 3. PROVISIONAL NOTICE ================= */}
      {!isFinal ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[#B8621B]/30 bg-[#B8621B]/8 px-4 py-3.5 text-xs text-[#111322]">
          <ClockIcon className="mt-0.5 size-4 shrink-0 text-[#B8621B]" weight="bold" />
          <p className="leading-relaxed">
            <strong className="font-bold">Provisional Evaluation:</strong> Your recruiter has not finalized this evaluation yet. Manual grading for written or coding questions may update your final score.
          </p>
        </div>
      ) : null}

      {/* ================= 4. PER-QUESTION BREAKDOWN ================= */}
      {answers.length > 0 ? (
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs sm:p-6">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 p-0 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
                <ListChecksIcon className="size-4.5" weight="bold" />
              </span>
              <div>
                <CardTitle className="font-heading text-base font-bold text-[#111322]">
                  Per-Question Breakdown
                </CardTitle>
                <p className="text-xs text-[#5A5D70]">
                  Individual score allocation across each submitted question
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#FAF8F5] px-3 py-1 font-mono text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
              {answers.length} {answers.length === 1 ? "Question" : "Questions"}
            </span>
          </CardHeader>

          <CardContent className="p-0 pt-4">
            <div className="divide-y divide-[#E6DCD0]/60">
              {answers.map((answer, index) => {
                const problemType = safeText(answer?.problemType, "Unknown");
                const score = typeof answer?.score === "number" ? answer.score : null;
                const TypeIcon =
                  problemType === "CODING"
                    ? CodeIcon
                    : problemType === "MCQ"
                      ? ListChecksIcon
                      : FileTextIcon;

                return (
                  <div
                    key={safeText(answer?.id, `answer-${index}`)}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2.5 py-3.5 transition-colors hover:bg-[#FAF8F5]/70"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF8F5] font-mono text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FAF8F5] px-2.5 py-1 text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                          <TypeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                          {problemType} Question
                        </span>

                        {typeof answer?.evaluatedAt === "string" &&
                          answer.evaluatedAt.length > 0 && (
                            <span className="hidden text-[11px] text-[#8A8D9F] sm:inline">
                              Evaluated {formatSubmittedDate(answer.evaluatedAt)}
                            </span>
                          )}
                      </div>
                    </div>

                    <div>
                      {score !== null ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#B8621B]/12 px-3 py-1 font-mono text-xs font-extrabold text-[#B8621B] ring-1 ring-[#B8621B]/25">
                          {score} pts
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#8A8D9F] ring-1 ring-[#E6DCD0]">
                          <ClockIcon className="size-3" />
                          Not evaluated
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}

function ScoreCard({
  label,
  value,
  hint,
  icon,
  iconBg,
  tone = "default",
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  iconBg: string;
  tone?: "default" | "success" | "failure" | "muted";
}) {
  const tones: Record<string, string> = {
    default: "text-[#111322]",
    success: "text-emerald-600",
    failure: "text-rose-600",
    muted: "text-[#5A5D70]",
  };

  return (
    <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
      <CardContent className="flex items-center justify-between gap-3 p-0">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
            {label}
          </p>
          <p
            className={cn(
              "mt-1 font-heading text-2xl font-extrabold tabular-nums",
              tones[tone],
            )}
          >
            {value}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5D70]">{hint}</p>
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            iconBg,
          )}
        >
          {icon}
        </span>
      </CardContent>
    </Card>
  );
}

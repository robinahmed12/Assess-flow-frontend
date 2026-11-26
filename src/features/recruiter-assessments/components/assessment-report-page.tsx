"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  ChartLineUpIcon,
  CheckCircleIcon,
  EnvelopeSimpleIcon,
  FileTextIcon,
  FunnelIcon,
  LightningIcon,
  PlayCircleIcon,
  SparkleIcon,
  TrophyIcon,
} from "@phosphor-icons/react";

import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { cn } from "@/src/shared/utils";
import { ASSESSMENT_STATUS_LABELS } from "../constants/assessment.constants";
import { useAssessmentReport } from "../hooks/use-assessment-report";
import type { AssessmentReportDto, AssessmentStatus } from "../types/assessment.dto";

const STATUS_BADGE: Record<AssessmentStatus, string> = {
  PUBLISHED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  DRAFT: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
  CLOSED: "bg-[#262A56]/10 text-[#262A56] ring-1 ring-[#262A56]/20",
  ARCHIVED: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
};

export function AssessmentReportPage({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const { data, isLoading } = useAssessmentReport(assessmentId);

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
          render={
            <Link href={`/recruiter/assessments/${assessmentId}/submissions`} />
          }
        >
          View Submissions →
        </Button>
      </div>

      {/* Header */}
      <div className="border-b border-[#E6DCD0]/70 pb-5">
        <div className="flex items-center gap-2">
          <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
            AssessFlow Analytics &amp; Outcomes
          </span>
        </div>
        <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
          Assessment Performance Report
        </h1>
        <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
          Aggregate candidate funnel conversion, scoring averages, and qualification rate.
        </p>
      </div>

      {isLoading || !data ? (
        <ReportSkeleton />
      ) : (
        <ReportContent report={data} />
      )}
    </main>
  );
}

function ReportContent({ report }: { report: AssessmentReportDto }) {
  const { assessment, metrics } = report;

  const passRate = Math.min(100, Math.max(0, metrics.passRate));
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (passRate / 100) * circumference;

  const safeInvited = Math.max(metrics.invited, 1);
  const funnelSteps = [
    {
      label: "Candidates Invited",
      count: metrics.invited,
      pct: 100,
      color: "bg-[#262A56]",
    },
    {
      label: "Tests Started",
      count: metrics.started,
      pct: Math.min(100, Math.round((metrics.started / safeInvited) * 100)),
      color: "bg-[#5A5D70]",
    },
    {
      label: "Attempts Submitted",
      count: metrics.submitted,
      pct: Math.min(
        100,
        Math.round((metrics.submitted / Math.max(metrics.started, 1)) * 100),
      ),
      color: "bg-[#C88A4B]",
    },
    {
      label: "Evaluated & Scored",
      count: metrics.evaluated,
      pct: Math.min(
        100,
        Math.round((metrics.evaluated / Math.max(metrics.submitted, 1)) * 100),
      ),
      color: "bg-[#B8621B]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Assessment Identity Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-lg font-extrabold text-[#111322]">
              {assessment.title}
            </h2>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                STATUS_BADGE[assessment.status],
              )}
            >
              {ASSESSMENT_STATUS_LABELS[assessment.status]}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#5A5D70]">
            Passing threshold:{" "}
            <strong className="font-mono text-[#111322]">
              {assessment.passingScore ?? "—"}
            </strong>{" "}
            &bull; Visibility:{" "}
            <strong className="text-[#111322]">
              {assessment.resultVisibility.replace("_", " ")}
            </strong>
          </p>
        </div>
      </div>

      {/* 6-Metric Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Metric
          label="Invited"
          value={metrics.invited}
          icon={<EnvelopeSimpleIcon className="size-4 text-[#262A56]" weight="bold" />}
        />
        <Metric
          label="Started"
          value={metrics.started}
          icon={<PlayCircleIcon className="size-4 text-[#B8621B]" weight="bold" />}
        />
        <Metric
          label="Submitted"
          value={metrics.submitted}
          icon={<FileTextIcon className="size-4 text-[#262A56]" weight="bold" />}
        />
        <Metric
          label="Evaluated"
          value={metrics.evaluated}
          icon={<CheckCircleIcon className="size-4 text-emerald-600" weight="bold" />}
        />
        <Metric
          label="Avg Score"
          value={`${metrics.averageScore.toFixed(1)} pts`}
          icon={<LightningIcon className="size-4 text-[#B8621B]" weight="fill" />}
        />
        <Metric
          label="Avg %"
          value={`${metrics.averagePercentage.toFixed(1)}%`}
          icon={<ChartLineUpIcon className="size-4 text-[#262A56]" weight="bold" />}
        />
      </div>

      {/* 2-Column Visual Analytics */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Dark Navy Pass Rate Ring Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#12142B] via-[#262A56] to-[#0A0B16] p-6 text-white shadow-lg lg:col-span-5">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full bg-[#B8621B]/25 blur-2xl"
          />
          <div className="relative z-10 flex h-full flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E3CCAE]">
                <TrophyIcon className="size-3.5 text-[#B8621B]" weight="fill" />
                Qualification Rate
              </span>
              <SparkleIcon className="size-4 text-[#B8621B]" weight="fill" />
            </div>

            <div className="flex items-center gap-6">
              <div className="relative flex size-32 shrink-0 items-center justify-center">
                <svg className="size-32 -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    fill="transparent"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    fill="transparent"
                    stroke="#B8621B"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <span className="absolute font-mono text-2xl font-extrabold text-white">
                  {metrics.passRate.toFixed(0)}%
                </span>
              </div>

              <div className="space-y-1">
                <p className="font-heading text-2xl font-extrabold text-white">
                  {metrics.passRate.toFixed(1)}% Passed
                </p>
                <p className="text-xs leading-relaxed text-[#E3CCAE]/80">
                  Percentage of submitted candidate attempts that met or exceeded the passing score.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Conversion Funnel */}
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xs lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 p-0 pb-3">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
                <FunnelIcon className="size-4" weight="bold" />
              </span>
              <CardTitle className="font-heading text-sm font-bold text-[#111322] sm:text-base">
                Candidate Conversion Pipeline
              </CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 p-0 pt-4">
            {funnelSteps.map((step) => (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111322]">{step.label}</span>
                  <span className="font-mono font-bold text-[#111322]">
                    {step.count}{" "}
                    <span className="text-[10px] font-semibold text-[#8A8D9F]">
                      ({step.pct}%)
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF8F5] ring-1 ring-[#E6DCD0]/60">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${step.color}`}
                    style={{
                      width: `${Math.max(step.pct, step.count > 0 ? 4 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
          {label}
        </p>
        {icon}
      </div>
      <p className="mt-2 font-heading text-xl font-extrabold text-[#111322] tabular-nums">
        {value}
      </p>
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-24 w-full rounded-2xl bg-white" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <Skeleton key={index} className="h-24 rounded-2xl bg-white" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-56 rounded-2xl bg-[#262A56]/15 lg:col-span-5" />
        <Skeleton className="h-56 rounded-2xl bg-white lg:col-span-7" />
      </div>
    </div>
  );
}

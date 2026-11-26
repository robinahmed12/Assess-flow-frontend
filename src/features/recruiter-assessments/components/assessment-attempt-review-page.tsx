"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ChatTextIcon,
  CheckCircleIcon,
  ClockIcon,
  CodeIcon,
  FileTextIcon,
  LightningIcon,
  ListChecksIcon,
  LockKeyIcon,
  TargetIcon,
  TrophyIcon,
  UserIcon,
  WarningIcon,
  XCircleIcon,
} from "@phosphor-icons/react";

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
import { Input } from "@/src/shared/components/ui/input";
import { Label } from "@/src/shared/components/ui/label";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { Textarea } from "@/src/shared/components/ui/textarea";
import { cn } from "@/src/shared/utils";
import { ATTEMPT_STATUS_LABELS } from "../constants/assessment.constants";
import { useAttemptEvaluation } from "../hooks/use-attempt-evaluation";
import { useEvaluateAnswer } from "../hooks/use-evaluate-answer";
import { useFinalizeEvaluation } from "../hooks/use-finalize-evaluation";
import type {
  AttemptEvaluationDto,
  AttemptStatus,
  EvaluationQuestionDto,
} from "../types/assessment.dto";

/** Only a submitted attempt can be scored; everything else is read-only. */
const EDITABLE_STATUS = "SUBMITTED";

const STATUS_BADGE_STYLES: Record<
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

export function AssessmentAttemptReviewPage({
  assessmentId,
  attemptId,
}: {
  assessmentId: string;
  attemptId: string;
}) {
  const evaluation = useAttemptEvaluation(attemptId);
  const finalize = useFinalizeEvaluation();

  const data = evaluation.data;

  const maxTotalScore = useMemo(
    () =>
      (data?.questions ?? []).reduce(
        (total, question) => total + question.maxScore,
        0,
      ),
    [data?.questions],
  );

  // Mirrors the backend finalize guard: a written/coding answer needs a score
  // before the attempt can be locked in.
  const unansweredManual = useMemo(
    () =>
      (data?.questions ?? []).filter(
        (question) =>
          question.requiresManualEvaluation && question.answer === null,
      ).length,
    [data?.questions],
  );

  const unscoredManual = useMemo(
    () =>
      (data?.questions ?? []).filter(
        (question) =>
          question.requiresManualEvaluation && question.answer?.score == null,
      ).length,
    [data?.questions],
  );

  const canEdit = data?.status === EDITABLE_STATUS;
  const canFinalize = canEdit && unscoredManual === 0;

  const backHref = `/recruiter/assessments/${assessmentId}/submissions`;

  return (
    <main className="space-y-6 pb-10">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5A5D70] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          Back to Submissions
        </Link>

        {data && (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold",
              STATUS_BADGE_STYLES[data.status].badge,
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", STATUS_BADGE_STYLES[data.status].dot)}
            />
            {ATTEMPT_STATUS_LABELS[data.status]}
          </span>
        )}
      </div>

      {/* Executive Header */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Evaluation Studio
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Submission Review &amp; Grading
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            {data
              ? `${data.assessment.title} · ${data.candidate.email ?? data.candidateEmail}`
              : "Score manual answers, leave candidate feedback, and finalize results."}
          </p>
        </div>

        {data &&
          (canEdit ? (
            <FinalizeDialog
              canFinalize={canFinalize}
              isFinalizing={finalize.isPending}
              onFinalize={() => finalize.mutate(data.id)}
            />
          ) : (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#E6DCD0] bg-[#FAF8F5] px-3.5 py-2 text-xs font-bold text-[#5A5D70]">
              <LockKeyIcon className="size-4 text-[#262A56]" weight="bold" />
              Read-only mode
            </span>
          ))}
      </div>

      {evaluation.isLoading ? (
        <ReviewSkeleton />
      ) : evaluation.isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load this submission</AlertTitle>
          <AlertDescription>
            {evaluation.error.message ||
              "The attempt may belong to another assessment."}
          </AlertDescription>
        </Alert>
      ) : data ? (
        <ReviewContent
          data={data}
          canEdit={canEdit}
          unscoredManual={unscoredManual}
          unansweredManual={unansweredManual}
          maxTotalScore={maxTotalScore}
          backHref={backHref}
        />
      ) : null}
    </main>
  );
}

function ReviewContent({
  data,
  canEdit,
  unscoredManual,
  unansweredManual,
  maxTotalScore,
  backHref,
}: {
  data: AttemptEvaluationDto;
  canEdit: boolean;
  unscoredManual: number;
  unansweredManual: number;
  maxTotalScore: number;
  backHref: string;
}) {
  return (
    <div className="space-y-6">
      {/* 4-Card Telemetry Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between gap-2 p-0">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Candidate
              </p>
              <p className="mt-1 truncate font-heading text-base font-extrabold text-[#111322]">
                {data.candidate.name ?? "Candidate"}
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-[#5A5D70]">
                {data.candidateEmail}
              </p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
              <UserIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Total Score
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#B8621B] tabular-nums">
                {data.totalScore == null
                  ? "—"
                  : `${data.totalScore} / ${maxTotalScore}`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Duration: {data.assessment.duration} min
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
              <LightningIcon className="size-5" weight="fill" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Percentage
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                {data.percentage == null ? "—" : `${data.percentage}%`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Passing:{" "}
                {data.assessment.passingScore == null
                  ? "—"
                  : String(data.assessment.passingScore)}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#262A56] ring-1 ring-[#E6DCD0]">
              <TargetIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Outcome
              </p>
              <p
                className={cn(
                  "mt-1 font-heading text-xl font-extrabold",
                  data.passed == null
                    ? "text-[#5A5D70]"
                    : data.passed
                      ? "text-emerald-600"
                      : "text-rose-600",
                )}
              >
                {data.passed == null
                  ? "Pending"
                  : data.passed
                    ? "Passed"
                    : "Failed"}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#5A5D70]">
                {formatDateTime(data.submittedAt)}
              </p>
            </div>
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-xl ring-1",
                data.passed == null
                  ? "bg-[#FAF8F5] text-[#8A8D9F] ring-[#E6DCD0]"
                  : data.passed
                    ? "bg-emerald-50 text-emerald-600 ring-emerald-200"
                    : "bg-rose-50 text-rose-600 ring-rose-200",
              )}
            >
              {data.passed === false ? (
                <XCircleIcon className="size-5" weight="bold" />
              ) : (
                <TrophyIcon className="size-5" weight="bold" />
              )}
            </span>
          </CardContent>
        </Card>
      </section>

      {/* Contextual Status Banners */}
      {canEdit && (unscoredManual > 0 || unansweredManual > 0) && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#B8621B]/30 bg-[#B8621B]/8 p-4 text-xs text-[#111322]">
          <WarningIcon className="mt-0.5 size-4.5 shrink-0 text-[#B8621B]" weight="bold" />
          <div className="space-y-0.5">
            <p className="font-bold text-[#111322]">Scoring incomplete</p>
            <p className="leading-relaxed text-[#5A5D70]">
              {unscoredManual > 0
                ? `${unscoredManual} written/coding answer${
                    unscoredManual === 1 ? "" : "s"
                  } still need${unscoredManual === 1 ? "s" : ""} a score. `
                : ""}
              {unansweredManual > 0
                ? `${unansweredManual} question${
                    unansweredManual === 1 ? "" : "s"
                  } ${unansweredManual === 1 ? "was" : "were"} left unanswered. `
                : ""}
              The attempt cannot be finalized until all manual questions are scored.
            </p>
          </div>
        </div>
      )}

      {data.status === "EVALUATED" && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
          <CheckCircleIcon
            className="mt-0.5 size-4.5 shrink-0 text-emerald-600"
            weight="bold"
          />
          <div>
            <p className="font-bold">Evaluation finalized</p>
            <p className="text-emerald-800/80">
              Scores are locked and the candidate has been notified by email.
            </p>
          </div>
        </div>
      )}

      {data.status === "IN_PROGRESS" && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#E6DCD0] bg-[#FAF8F5] p-4 text-xs text-[#5A5D70]">
          <ClockIcon className="mt-0.5 size-4.5 shrink-0 text-[#262A56]" weight="bold" />
          <div>
            <p className="font-bold text-[#111322]">Attempt not submitted yet</p>
            <p>Scoring unlocks once the candidate submits their assessment.</p>
          </div>
        </div>
      )}

      {data.status === "EXPIRED" && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800">
          <WarningIcon className="mt-0.5 size-4.5 shrink-0 text-rose-600" weight="bold" />
          <div>
            <p className="font-bold">Attempt expired</p>
            <p>Expired attempts cannot be scored or finalized.</p>
          </div>
        </div>
      )}

      {/* Question Evaluation Cards */}
      <div className="space-y-5">
        {data.questions.map((question) => (
          <QuestionCard
            key={question.assessmentProblemId}
            question={question}
            attemptId={data.id}
            canEdit={canEdit}
          />
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <Button
          variant="outline"
          size="sm"
          className="rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
          render={<Link href={backHref} />}
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          Back to Submissions
        </Button>
      </div>
    </div>
  );
}

function FinalizeDialog({
  canFinalize,
  isFinalizing,
  onFinalize,
}: {
  canFinalize: boolean;
  isFinalizing: boolean;
  onFinalize: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button
        size="sm"
        disabled={!canFinalize || isFinalizing}
        onClick={() => setOpen(true)}
        className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
      >
        <CheckCircleIcon className="size-4" weight="bold" />
        {isFinalizing ? "Finalizing..." : "Finalize Evaluation"}
      </Button>

      <AlertDialogContent className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xl">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-xl bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25">
            <CheckCircleIcon className="size-5" weight="bold" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-[#111322]">
            Finalize this evaluation?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs leading-relaxed text-[#5A5D70]">
            This locks every score, marks the attempt as evaluated, and emails the
            final score report to the candidate. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-2 gap-2">
          <AlertDialogCancel
            disabled={isFinalizing}
            className="rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#5A5D70]"
          >
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={isFinalizing}
            className="rounded-xl bg-[#B8621B] text-xs font-bold text-white hover:bg-[#9B5115]"
            onClick={(event) => {
              event.preventDefault();
              onFinalize();
            }}
          >
            {isFinalizing ? "Finalizing..." : "Finalize & Notify Candidate"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function QuestionCard({
  question,
  attemptId,
  canEdit,
}: {
  question: EvaluationQuestionDto;
  attemptId: string;
  canEdit: boolean;
}) {
  const evaluate = useEvaluateAnswer();

  const { problem, answer } = question;
  const maxScore = question.maxScore;
  const isCoding = problem.type === "CODING";
  const TypeIcon = isCoding
    ? CodeIcon
    : problem.type === "MCQ"
      ? ListChecksIcon
      : FileTextIcon;

  return (
    <Card className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
      <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DCD0]/60 bg-[#FAF8F5]/60 p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#262A56] font-mono text-xs font-bold text-[#E3CCAE]">
            Q{question.order}
          </span>
          <CardTitle className="font-heading text-base font-extrabold text-[#111322]">
            {problem.title}
          </CardTitle>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
            <TypeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
            {problem.type}
          </span>
          <span className="rounded-lg bg-[#B8621B]/12 px-2.5 py-1 font-mono text-xs font-extrabold text-[#B8621B]">
            Max {maxScore} pts
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#5A5D70] sm:text-sm">
          {problem.description}
        </p>

        {/* Candidate Answer Box */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
            Candidate Answer
          </span>

          {answer === null ? (
            <div className="rounded-xl border border-dashed border-[#E6DCD0] bg-[#FAF8F5]/50 p-4 text-xs italic text-[#8A8D9F]">
              Not answered by candidate
            </div>
          ) : isCoding ? (
            <pre className="max-h-96 overflow-auto rounded-xl border border-[#262A56]/30 bg-[#111322] p-4 font-mono text-xs leading-relaxed text-[#E3CCAE]">
              {answer.answerText?.trim() || "// No code submitted"}
            </pre>
          ) : question.requiresManualEvaluation ? (
            <div className="rounded-xl border border-[#E6DCD0] bg-[#FAF8F5]/70 p-4 text-xs leading-relaxed whitespace-pre-wrap text-[#111322] sm:text-sm">
              {answer.answerText?.trim() || "No answer provided"}
            </div>
          ) : (
            <div className="rounded-xl border border-[#262A56]/25 bg-[#262A56]/5 p-3.5 text-xs font-semibold text-[#111322] sm:text-sm">
              {resolveSelectedOptionText(problem, answer.selectedOptionId) ??
                "No option selected"}
            </div>
          )}
        </div>

        {/* Grading Panel */}
        {question.requiresManualEvaluation ? (
          answer === null ? (
            <div className="rounded-xl border border-[#B8621B]/25 bg-[#B8621B]/8 p-3.5 text-xs text-[#111322]">
              <strong>Unanswered:</strong> There is no answer record to score for this question.
            </div>
          ) : (
            <ManualEvaluationForm
              attemptId={attemptId}
              answerId={answer.id}
              maxScore={maxScore}
              initialScore={answer.score}
              initialFeedback={answer.feedback}
              disabled={!canEdit || evaluate.isPending}
              isPending={evaluate.isPending}
              onSave={(payload) =>
                evaluate.mutate({ attemptId, answerId: answer.id, payload })
              }
            />
          )
        ) : (
          <AutoScoreRow
            score={answer?.score ?? null}
            maxScore={maxScore}
            feedback={answer?.feedback ?? null}
          />
        )}
      </CardContent>
    </Card>
  );
}

function ManualEvaluationForm({
  attemptId,
  answerId,
  maxScore,
  initialScore,
  initialFeedback,
  disabled,
  isPending,
  onSave,
}: {
  attemptId: string;
  answerId: string;
  maxScore: number;
  initialScore: number | null;
  initialFeedback: string | null;
  disabled: boolean;
  isPending: boolean;
  onSave: (payload: { score: number; feedback?: string }) => void;
}) {
  const [score, setScore] = useState(
    initialScore == null ? "" : String(initialScore),
  );
  const [feedback, setFeedback] = useState(initialFeedback ?? "");
  const [error, setError] = useState<string | null>(null);

  const parsed = Number(score);
  const isValid =
    score.trim() !== "" &&
    Number.isFinite(parsed) &&
    parsed >= 0 &&
    parsed <= maxScore;

  return (
    <div className="space-y-4 rounded-xl border border-[#E6DCD0] bg-[#FAF8F5]/70 p-4">
      <div className="grid gap-4 sm:grid-cols-[9rem_1fr] sm:items-start">
        <div className="space-y-1.5">
          <Label
            htmlFor={`score-${answerId}`}
            className="text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            Score <span className="font-mono text-[#8A8D9F]">/ {maxScore}</span>
          </Label>
          <Input
            id={`score-${answerId}`}
            type="number"
            inputMode="decimal"
            min={0}
            max={maxScore}
            step="any"
            value={score}
            disabled={disabled}
            onChange={(event) => {
              setScore(event.target.value);
              setError(null);
            }}
            className="h-9 rounded-xl border-[#E6DCD0] bg-white font-mono text-sm font-bold text-[#111322] focus-visible:border-[#B8621B]"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor={`feedback-${answerId}`}
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
          >
            <ChatTextIcon className="size-3.5 text-[#B8621B]" weight="bold" />
            Recruiter Feedback
          </Label>
          <Textarea
            id={`feedback-${answerId}`}
            rows={3}
            maxLength={5000}
            placeholder="Optional notes visible to the candidate..."
            value={feedback}
            disabled={disabled}
            onChange={(event) => setFeedback(event.target.value)}
            className="rounded-xl border-[#E6DCD0] bg-white text-xs text-[#111322] focus-visible:border-[#B8621B]"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DCD0]/60 pt-3">
        <div className="text-[11px] text-[#5A5D70]">
          {initialScore != null && !isPending ? (
            <span>
              Previously scored{" "}
              <strong className="font-mono text-[#111322]">
                {initialScore} / {maxScore}
              </strong>{" "}
              &bull; Attempt {attemptId.slice(0, 8)}…
            </span>
          ) : (
            <span>Enter a score between 0 and {maxScore}</span>
          )}
        </div>

        <Button
          size="sm"
          disabled={disabled || !isValid}
          onClick={() => {
            if (!isValid) {
              setError(`Score must be a number between 0 and ${maxScore}.`);
              return;
            }

            const trimmedFeedback = feedback.trim();
            onSave(
              trimmedFeedback
                ? { score: parsed, feedback: trimmedFeedback }
                : { score: parsed },
            );
          }}
          className="h-8 rounded-xl bg-[#262A56] px-4 text-xs font-bold text-white hover:bg-[#181B38] disabled:opacity-45"
        >
          {isPending ? "Saving..." : "Save Score"}
        </Button>
      </div>
    </div>
  );
}

function AutoScoreRow({
  score,
  maxScore,
  feedback,
}: {
  score: number | null;
  maxScore: number;
  feedback: string | null;
}) {
  const full = score != null && score >= maxScore;
  const zero = score === 0;

  return (
    <div className="space-y-2 rounded-xl border border-[#E6DCD0] bg-[#FAF8F5]/70 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[#262A56]">
          Auto-scored (MCQ)
        </p>
        <span
          className={cn(
            "rounded-full px-3 py-0.5 font-mono text-xs font-extrabold ring-1",
            score == null
              ? "bg-white text-[#8A8D9F] ring-[#E6DCD0]"
              : full
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : zero
                  ? "bg-rose-50 text-rose-700 ring-rose-200"
                  : "bg-amber-50 text-amber-700 ring-amber-200",
          )}
        >
          {score == null ? "Not scored" : `${score} / ${maxScore}`}
        </span>
      </div>

      {feedback && (
        <p className="whitespace-pre-wrap text-xs text-[#5A5D70]">{feedback}</p>
      )}
    </div>
  );
}

function resolveSelectedOptionText(
  problem: EvaluationQuestionDto["problem"],
  selectedOptionId: string | null,
) {
  if (!selectedOptionId) return null;

  return (
    problem.options?.find((option) => option.id === selectedOptionId)?.text ??
    null
  );
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

function ReviewSkeleton() {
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
      {[0, 1, 2].map((index) => (
        <Skeleton
          key={index}
          className="h-52 w-full rounded-2xl bg-white"
        />
      ))}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  LockKeyIcon,
  PaperPlaneTiltIcon,
  ShieldCheckIcon,
  WarningIcon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import type { SaveAnswerPayload } from "../api/attempt.api";
import { useAttemptDetail } from "../hooks/use-attempt-detail";
import { useSaveAnswer } from "../hooks/use-save-answer";
import { useSubmitAttempt } from "../hooks/use-submit-attempt";
import { isReadOnly } from "../utils/attempt-mode";
import { AutosaveQueue } from "../utils/autosave-queue";
import { AttemptTimer } from "./attempt-timer";
import {
  QuestionCard,
  questionValue,
  type LocalAnswer,
} from "./question-card";
import { QuestionNavigator } from "./question-navigator";
import { SubmitDialog } from "./submit-dialog";

type SaveState = "idle" | "saving" | "saved" | "failed";

function toPayload(answer: LocalAnswer): SaveAnswerPayload {
  return answer.type === "MCQ"
    ? { selectedOptionId: answer.selectedOptionId }
    : { answerText: answer.answerText };
}

function fromServerAnswer(answer: {
  selectedOptionId: string | null;
  answerText: string | null;
}): LocalAnswer | null {
  if (answer.selectedOptionId) {
    return { type: "MCQ", selectedOptionId: answer.selectedOptionId };
  }
  if (answer.answerText) {
    return { type: "WRITTEN", answerText: answer.answerText };
  }
  return null;
}

export function AttemptWorkspace({ attemptId }: { attemptId: string }) {
  const { data, isLoading, isError } = useAttemptDetail(attemptId);
  const save = useSaveAnswer();
  const submit = useSubmitAttempt();

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LocalAnswer>>({});
  const [saveStates, setSaveStates] = useState<Record<string, SaveState>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [hydratedAttemptId, setHydratedAttemptId] = useState<string | null>(null);
  const autosave = useRef(new AutosaveQueue());

  const status = data?.status ?? "IN_PROGRESS";
  const readOnly = isReadOnly(status);
  const problems = data?.assessment?.problems ?? [];

  // Hydrate saved server answers once per attempt (render-phase adjustment).
  if (data && hydratedAttemptId !== data.id) {
    const hydrated: Record<string, LocalAnswer> = {};
    for (const answer of data.answers) {
      const local = fromServerAnswer(answer);
      if (local) {
        hydrated[answer.problemId] = local;
      }
    }
    setHydratedAttemptId(data.id);
    setAnswers(hydrated);
  }

  const problem = problems[current];
  const answeredCount = problems.filter((p) => answers[p.id] !== undefined).length;
  const progressPct =
    problems.length > 0 ? Math.round((answeredCount / problems.length) * 100) : 0;

  function handleChange(problemId: string, rawValue: string) {
    if (!problem || readOnly) return;

    const value: LocalAnswer =
      problem.type === "MCQ"
        ? { type: "MCQ", selectedOptionId: rawValue }
        : { type: "WRITTEN", answerText: rawValue };

    setAnswers((prev) => ({ ...prev, [problemId]: value }));

    const version = autosave.current.next(problemId);
    setSaveStates((prev) => ({ ...prev, [problemId]: "saving" }));

    save.mutate(
      { attemptId, problemId, payload: toPayload(value) },
      {
        onSuccess: () => {
          if (autosave.current.isLatest(problemId, version)) {
            setSaveStates((prev) => ({ ...prev, [problemId]: "saved" }));
          }
        },
        onError: () => {
          if (autosave.current.isLatest(problemId, version)) {
            setSaveStates((prev) => ({ ...prev, [problemId]: "failed" }));
          }
        },
      },
    );
  }

  function isAnswered(index: number): boolean {
    const p = problems[index];
    return p ? answers[p.id] !== undefined : false;
  }

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-24 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
        <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
          <div className="h-96 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#E6DCD0] bg-white" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Alert variant="destructive" className="rounded-2xl">
        <WarningIcon className="size-5" weight="bold" />
        <AlertTitle>Could not load assessment session</AlertTitle>
        <AlertDescription>
          Failed to load this attempt. It may have expired or been removed.
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl text-xs"
              render={<Link href={ROUTES.candidateAssessments} />}
            >
              Back to My Assessments
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  const canSubmit = !readOnly && answeredCount > 0 && !submit.isPending;

  return (
    <div className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE STUDIO HEADER ================= */}
      <div className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#B8621B]">
                <span
                  className={
                    readOnly
                      ? "size-2 rounded-full bg-[#8A8D9F]"
                      : "size-2 animate-pulse rounded-full bg-emerald-500"
                  }
                />
                {readOnly ? "Session Closed" : "Live Assessment Studio"}
              </span>
              <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                {answeredCount} / {problems.length} Answered ({progressPct}%)
              </span>
            </div>

            <h1 className="font-heading text-xl font-extrabold tracking-tight text-[#111322] sm:text-2xl">
              {data.assessment.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <AttemptTimer expiresAt={data.expiresAt} />

            {!readOnly && (
              <Button
                size="sm"
                disabled={!canSubmit}
                onClick={() => setConfirmOpen(true)}
                className="h-9 rounded-xl bg-[#B8621B] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
              >
                <PaperPlaneTiltIcon className="size-3.5" weight="bold" />
                {submit.isPending ? "Submitting..." : "Submit Assessment"}
              </Button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#FAF8F5] ring-1 ring-[#E6DCD0]/50">
          <div
            className="h-full rounded-full bg-[#B8621B] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Read-Only Banner */}
      {readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0] bg-[#FAF8F5] px-4 py-3 text-xs text-[#5A5D70]">
          <div className="flex items-center gap-2">
            <LockKeyIcon className="size-4 text-[#262A56]" weight="bold" />
            <span>
              This attempt is{" "}
              <strong className="text-[#111322]">
                {status.toLowerCase().replace("_", " ")}
              </strong>{" "}
              and can no longer be edited.
            </span>
          </div>

          {status === "EVALUATED" && (
            <Button
              size="xs"
              className="rounded-xl bg-[#262A56] text-xs font-bold text-[#E3CCAE] hover:bg-[#181B38]"
              render={<Link href={ROUTES.candidateResult(attemptId)} />}
            >
              View Score Report →
            </Button>
          )}
        </div>
      )}

      {/* ================= 2. 2-COLUMN TESTING STUDIO ================= */}
      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        {/* Main Question Stage */}
        <div className="space-y-4">
          {problem ? (
            <QuestionCard
              problem={problem}
              index={current}
              total={problems.length}
              value={questionValue(problem, answers[problem.id])}
              onChange={(value) => handleChange(problem.id, value)}
              readOnly={readOnly}
              saveState={saveStates[problem.id] ?? "idle"}
            />
          ) : null}

          {/* Prev / Next Stepping Footer */}
          {problems.length > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-[#E6DCD0] bg-white px-4 py-3 shadow-xs">
              <Button
                variant="outline"
                size="sm"
                disabled={current <= 0}
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                className="h-9 rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
              >
                <ArrowLeftIcon className="size-3.5" weight="bold" />
                Previous
              </Button>

              <span className="font-mono text-xs font-bold text-[#8A8D9F]">
                Question {current + 1} of {problems.length}
              </span>

              <Button
                size="sm"
                disabled={current >= problems.length - 1}
                onClick={() =>
                  setCurrent((c) => Math.min(problems.length - 1, c + 1))
                }
                className="h-9 rounded-xl bg-[#262A56] text-xs font-bold text-white hover:bg-[#181B38]"
              >
                Next
                <ArrowRightIcon className="size-3.5" weight="bold" />
              </Button>
            </div>
          )}
        </div>

        {/* Sticky Right Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-6 lg:h-fit">
          {/* Question Navigator Card */}
          <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 p-0 pb-3">
              <div className="flex items-center gap-2">
                <ClipboardTextIcon className="size-4 text-[#B8621B]" weight="bold" />
                <CardTitle className="font-heading text-sm font-bold text-[#111322]">
                  Question Navigator
                </CardTitle>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#8A8D9F]">
                {answeredCount}/{problems.length}
              </span>
            </CardHeader>

            <CardContent className="p-0 pt-4">
              <QuestionNavigator
                count={problems.length}
                current={current}
                answered={isAnswered}
                onChange={setCurrent}
              />
            </CardContent>
          </Card>

          {/* Finish & Submit Card */}
          <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs">
            <CardHeader className="border-b border-[#E6DCD0]/60 p-0 pb-3">
              <CardTitle className="flex items-center gap-2 font-heading text-sm font-bold text-[#111322]">
                <CheckCircleIcon className="size-4 text-emerald-600" weight="bold" />
                Finish &amp; Submit
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-3 p-0 pt-4">
              <p className="text-xs leading-relaxed text-[#5A5D70]">
                <strong className="text-[#111322]">
                  {answeredCount} of {problems.length}
                </strong>{" "}
                questions answered. Your work is continuously autosaved and you can revisit any question before submitting.
              </p>

              <Button
                size="sm"
                disabled={!canSubmit}
                onClick={() => setConfirmOpen(true)}
                className="h-9 w-full justify-center rounded-xl bg-[#B8621B] text-xs font-bold text-white shadow-xs hover:bg-[#9B5115] disabled:opacity-45"
              >
                <PaperPlaneTiltIcon className="size-3.5" weight="bold" />
                {submit.isPending ? "Submitting..." : "Submit Assessment"}
              </Button>

              <div className="flex items-center gap-1.5 pt-1 text-[10px] text-[#8A8D9F]">
                <ShieldCheckIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                <span>Encrypted autosave enabled</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Confirmation Modal */}
      <SubmitDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        answeredCount={answeredCount}
        totalCount={problems.length}
        onConfirm={() => {
          setConfirmOpen(false);
          submit.mutate(attemptId);
        }}
      />
    </div>
  );
}

"use client";

import {
  CheckCircleIcon,
  CodeIcon,
  FileTextIcon,
  LightningIcon,
  ListChecksIcon,
  TagIcon,
} from "@phosphor-icons/react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card";
import { cn } from "@/src/shared/utils";
import type { AttemptProblemDto } from "../types/attempt.dto";
import { SaveStatus } from "./save-status";

export type LocalAnswer =
  | { type: "MCQ"; selectedOptionId: string }
  | { type: "WRITTEN" | "CODING"; answerText: string };

export function questionValue(
  problem: AttemptProblemDto,
  answer: LocalAnswer | undefined,
): string {
  if (!answer) return "";
  if (problem.type === "MCQ" && answer.type === "MCQ") {
    return answer.selectedOptionId;
  }
  if (problem.type !== "MCQ" && answer.type !== "MCQ") {
    return answer.answerText;
  }
  return "";
}

export function QuestionCard({
  problem,
  index,
  total,
  value,
  onChange,
  readOnly = false,
  saveState = "idle",
}: {
  problem: AttemptProblemDto;
  index: number;
  total: number;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  saveState?: "idle" | "saving" | "saved" | "failed";
}) {
  const isCoding = problem.type === "CODING";
  const isMcq = problem.type === "MCQ";

  const TypeIcon = isCoding
    ? CodeIcon
    : isMcq
      ? ListChecksIcon
      : FileTextIcon;

  return (
    <Card className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
      <CardHeader className="border-b border-[#E6DCD0]/70 bg-[#FAF8F5]/60 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#262A56] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#E3CCAE]">
                Question {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>

              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
                <TypeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                {problem.type}
              </span>

              <span className="inline-flex items-center gap-1 rounded-lg bg-[#B8621B]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#B8621B]">
                <LightningIcon className="size-3" weight="fill" />
                {problem.points} pts
              </span>

              {problem.difficulty && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5A5D70] ring-1 ring-[#E6DCD0]">
                  {problem.difficulty}
                </span>
              )}
            </div>

            <CardTitle className="font-heading text-lg font-extrabold text-[#111322] sm:text-xl">
              {problem.title}
            </CardTitle>
          </div>

          <SaveStatus state={saveState} />
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        {/* Problem Statement */}
        <div className="space-y-3 rounded-xl border border-[#E6DCD0]/70 bg-[#FAF8F5]/60 p-4">
          <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#111322] sm:text-sm">
            {problem.description}
          </p>

          {problem.tags && problem.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {problem.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-[#5A5D70] ring-1 ring-[#E6DCD0]"
                >
                  <TagIcon className="size-2.5 text-[#B8621B]" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Adaptive Answer Input */}
        {isMcq ? (
          <div
            className="flex flex-col gap-2.5"
            role="radiogroup"
            aria-label={problem.title}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
              Select one option
            </span>
            {problem.options?.map((option, optIdx) => {
              const isSelected = value === option.id;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-xs transition-all sm:text-sm",
                    isSelected
                      ? "border-[#262A56] bg-[#262A56]/5 ring-1 ring-[#262A56]/30 shadow-xs"
                      : "border-[#E6DCD0] bg-white hover:border-[#B8621B]/50 hover:bg-[#FAF8F5]/60",
                    readOnly && "cursor-not-allowed opacity-65",
                  )}
                >
                  <input
                    type="radio"
                    name={`problem-${problem.id}`}
                    checked={isSelected}
                    disabled={readOnly}
                    onChange={() => onChange(option.id)}
                    className="sr-only"
                  />

                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors",
                      isSelected
                        ? "bg-[#262A56] text-[#E3CCAE]"
                        : "bg-[#FAF8F5] text-[#5A5D70] ring-1 ring-[#E6DCD0] group-hover:text-[#B8621B]",
                    )}
                  >
                    {String.fromCharCode(65 + optIdx)}
                  </span>

                  <span className="flex-1 font-medium text-[#111322]">
                    {option.text}
                  </span>

                  {isSelected && (
                    <CheckCircleIcon
                      className="size-5 shrink-0 text-[#B8621B]"
                      weight="fill"
                    />
                  )}
                </label>
              );
            })}
          </div>
        ) : isCoding ? (
          <div className="overflow-hidden rounded-xl border border-[#262A56] bg-[#111322] shadow-md">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#181B38] px-4 py-2 text-[11px]">
              <div className="flex items-center gap-2 font-mono font-semibold text-[#E3CCAE]">
                <CodeIcon className="size-3.5 text-[#B8621B]" weight="bold" />
                <span>Code Solution Editor</span>
              </div>
              <span className="font-mono text-[10px] text-[#E3CCAE]/70">
                {value.length} chars
              </span>
            </div>

            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              disabled={readOnly}
              spellCheck={false}
              placeholder="// Write your solution code here..."
              rows={12}
              className="w-full resize-y bg-[#111322] p-4 font-mono text-xs leading-relaxed text-[#E3CCAE] outline-none placeholder:text-[#8A8D9F]/60 disabled:cursor-not-allowed disabled:opacity-65 sm:text-sm"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold uppercase tracking-wider text-[#8A8D9F]">
                Your Written Response
              </span>
              <span className="font-mono text-[#8A8D9F]">
                {value.length} chars
              </span>
            </div>
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              disabled={readOnly}
              placeholder="Write a clear, structured answer..."
              rows={8}
              className="w-full resize-y rounded-xl border border-[#E6DCD0] bg-[#FAF8F5]/70 p-4 text-xs leading-relaxed text-[#111322] outline-none transition-colors placeholder:text-[#8A8D9F] focus:border-[#B8621B] focus:bg-white disabled:cursor-not-allowed disabled:opacity-65 sm:text-sm"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

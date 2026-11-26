"use client";

import { PaperPlaneTiltIcon } from "@phosphor-icons/react";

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

export function SubmitDialog({
  open,
  onOpenChange,
  onConfirm,
  answeredCount = 0,
  totalCount = 0,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  answeredCount?: number;
  totalCount?: number;
}) {
  const unanswered = Math.max(0, totalCount - answeredCount);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xl">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-xl bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25">
            <PaperPlaneTiltIcon className="size-5" weight="bold" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-[#111322]">
            Submit assessment?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs leading-relaxed text-[#5A5D70]">
            {totalCount > 0 ? (
              <>
                You have answered{" "}
                <strong className="font-mono text-[#111322]">
                  {answeredCount} of {totalCount}
                </strong>{" "}
                questions.
                {unanswered > 0
                  ? ` ${unanswered} ${unanswered === 1 ? "question remains" : "questions remain"} unanswered.`
                  : " All questions have been answered."}{" "}
              </>
            ) : null}
            Once submitted, your answers are locked and can no longer be edited.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-2 gap-2">
          <AlertDialogCancel className="rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#5A5D70]">
            Review Answers
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="rounded-xl bg-[#B8621B] text-xs font-bold text-white hover:bg-[#9B5115]"
          >
            Confirm &amp; Submit
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

"use client";

import {
  ShieldWarningIcon,
  UserCheckIcon,
  UserMinusIcon,
} from "@phosphor-icons/react";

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
import { STATUS_LABELS } from "../constants/admin-user.constants";
import type { AdminUserDto } from "../types/admin-user.dto";

export interface UserStatusDialogProps {
  user: AdminUserDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  errorMessage?: string;
  onConfirm: (user: AdminUserDto) => void;
}

export function UserStatusDialog({
  user,
  open,
  onOpenChange,
  isPending,
  errorMessage,
  onConfirm,
}: UserStatusDialogProps) {
  const nextStatus = user?.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
  const isSuspending = nextStatus === "SUSPENDED";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-xl">
        <AlertDialogHeader>
          <AlertDialogMedia
            className={
              isSuspending
                ? "rounded-xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-200"
                : "rounded-xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-200"
            }
          >
            {isSuspending ? (
              <UserMinusIcon className="size-5" weight="bold" />
            ) : (
              <UserCheckIcon className="size-5" weight="bold" />
            )}
          </AlertDialogMedia>

          <AlertDialogTitle className="font-heading text-lg font-bold text-[#111322]">
            {isSuspending ? "Suspend account access for" : "Reactivate account for"}{" "}
            <span className="text-[#B8621B]">{user?.name ?? "user"}</span>?
          </AlertDialogTitle>

          <AlertDialogDescription className="text-xs leading-relaxed text-[#5A5D70]">
            {isSuspending ? (
              <>
                <span className="font-mono font-semibold text-[#111322]">
                  {user?.email}
                </span>{" "}
                will immediately lose sign-in access and active sessions will be blocked. All
                historical assessment records are preserved and access can be restored anytime.
              </>
            ) : (
              <>
                <span className="font-mono font-semibold text-[#111322]">
                  {user?.email}
                </span>{" "}
                will immediately regain full access to their workspace and assessments.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMessage ? (
          <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
            <ShieldWarningIcon className="mt-0.5 size-4 shrink-0" weight="bold" />
            {errorMessage}
          </p>
        ) : null}

        <AlertDialogFooter className="mt-2 gap-2">
          <AlertDialogCancel
            disabled={isPending}
            className="rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#5A5D70]"
          >
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={isPending || !user}
            onClick={() => {
              if (user) onConfirm(user);
            }}
            className={
              isSuspending
                ? "rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
                : "rounded-xl bg-[#262A56] text-xs font-bold text-white hover:bg-[#181B38]"
            }
          >
            {isPending
              ? "Updating access..."
              : `Confirm ${STATUS_LABELS[nextStatus].toLowerCase()} status`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

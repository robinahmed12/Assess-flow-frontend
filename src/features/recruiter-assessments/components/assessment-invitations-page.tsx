"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CalendarBlankIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  EnvelopeSimpleIcon,
  PaperPlaneTiltIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/shared/components/ui/card";
import { Input } from "@/src/shared/components/ui/input";
import { Label } from "@/src/shared/components/ui/label";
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
import { useCreateInvitation } from "../hooks/use-create-invitation";
import { useInvitations } from "../hooks/use-invitations";
import { invitationSchema } from "../schemas/assessment.schemas";
import type { InvitationDto, InvitationStatus } from "../types/assessment.dto";

const STATUS_STYLES: Record<
  InvitationStatus,
  { badge: string; dot: string; label: string }
> = {
  ACCEPTED: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    dot: "bg-emerald-500",
    label: "Accepted",
  },
  PENDING: {
    badge: "bg-[#B8621B]/12 text-[#B8621B] ring-1 ring-[#B8621B]/25",
    dot: "bg-[#B8621B]",
    label: "Pending",
  },
  EXPIRED: {
    badge: "bg-[#FAF8F5] text-[#8A8D9F] ring-1 ring-[#E6DCD0]",
    dot: "bg-[#8A8D9F]",
    label: "Expired",
  },
  REVOKED: {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    dot: "bg-rose-500",
    label: "Revoked",
  },
};

export function AssessmentInvitationsPage({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const { data = [], isLoading } = useInvitations(assessmentId);
  const create = useCreateInvitation(assessmentId);

  const [email, setEmail] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    let accepted = 0;
    let pending = 0;
    for (const inv of data) {
      if (inv.status === "ACCEPTED") accepted += 1;
      else if (inv.status === "PENDING") pending += 1;
    }
    return { accepted, pending };
  }, [data]);

  const onCreate = () => {
    const parsed = invitationSchema.safeParse({
      candidateEmail: email,
      expiresAt: expiresAt || undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid invitation");
      return;
    }

    setError(null);

    create.mutate(parsed.data, {
      onSuccess: () => {
        toast.success("Invitation sent");
        setEmail("");
        setExpiresAt("");
      },
      onError: () => {
        toast.error("Could not send invitation");
      },
    });
  };

  const copyLink = async (invitation: InvitationDto) => {
    const link =
      invitation.invitationLink ??
      `${window.location.origin}/candidate/assessments`;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(invitation.id);
      toast.success("Invitation link copied");
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Could not copy invitation link");
    }
  };

  return (
    <main className="space-y-6 pb-10">
      {/* Breadcrumb */}
      <div>
        <Link
          href={`/recruiter/assessments/${assessmentId}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-[#5A5D70] transition-colors hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowLeftIcon className="size-3.5" weight="bold" />
          Back to assessment
        </Link>
      </div>

      {/* Executive Header */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Candidate Dispatch
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Candidate Invitations
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Dispatch private assessment invites by email and manage access links.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircleIcon className="size-3.5" weight="bold" />
            {counts.accepted} Accepted
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-3 py-1 text-xs font-bold text-[#262A56] ring-1 ring-[#E6DCD0]">
            <ClockIcon className="size-3.5 text-[#B8621B]" weight="bold" />
            {counts.pending} Pending
          </span>
        </div>
      </div>

      {/* 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Invite Form */}
        <Card className="h-fit rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-xs lg:col-span-4">
          <CardHeader className="flex flex-row items-center gap-2.5 border-b border-[#E6DCD0]/60 p-0 pb-4">
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#B8621B] text-white">
              <PaperPlaneTiltIcon className="size-4" weight="bold" />
            </span>
            <div>
              <CardTitle className="font-heading text-sm font-bold text-[#111322]">
                Invite a Candidate
              </CardTitle>
              <p className="text-[11px] text-[#5A5D70]">
                Generates a single-use test link
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 p-0 pt-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
              >
                Candidate Email
              </Label>
              <div className="relative">
                <EnvelopeSimpleIcon
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8A8D9F]"
                  weight="bold"
                />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") onCreate();
                  }}
                  placeholder="candidate@example.com"
                  className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 pl-9 text-xs text-[#111322] focus-visible:border-[#B8621B] focus-visible:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="expiresAt"
                className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]"
              >
                <CalendarBlankIcon className="size-3 text-[#B8621B]" weight="bold" />
                Expiry (Optional)
              </Label>
              <Input
                id="expiresAt"
                type="datetime-local"
                value={expiresAt}
                onChange={(event) => setExpiresAt(event.target.value)}
                className="h-9 rounded-xl border-[#E6DCD0] bg-[#FAF8F5]/70 text-xs text-[#111322] focus-visible:border-[#B8621B] focus-visible:bg-white"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
                {error}
              </p>
            )}

            <Button
              disabled={create.isPending}
              onClick={onCreate}
              className="h-9 w-full rounded-xl bg-[#B8621B] text-xs font-bold text-white shadow-xs hover:bg-[#9B5115]"
            >
              <PaperPlaneTiltIcon className="size-3.5" weight="bold" />
              {create.isPending ? "Sending invitation..." : "Send Invitation"}
            </Button>
          </CardContent>
        </Card>

        {/* Right: Dispatched Invitations Ledger */}
        <Card className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6DCD0]/60 bg-[#FAF8F5]/60 px-5 py-4">
            <CardTitle className="font-heading text-sm font-bold text-[#111322]">
              Dispatched Invitations
            </CardTitle>
            <span className="font-mono text-xs font-bold text-[#8A8D9F]">
              {data.length} total
            </span>
          </CardHeader>

          <CardContent className="p-0">
            {isLoading ? (
              <InvitationTableSkeleton />
            ) : data.length === 0 ? (
              <div className="py-14 text-center">
                <EnvelopeSimpleIcon className="mx-auto size-8 text-[#8A8D9F]" />
                <p className="mt-2 text-xs font-bold text-[#111322]">
                  No invitations dispatched yet
                </p>
                <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                  Use the form on the left to invite your first candidate.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto sm:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b border-[#E6DCD0] bg-[#FAF8F5]/70 hover:bg-[#FAF8F5]/70">
                        <TableHead className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                          Candidate
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                          Status
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                          Expires
                        </TableHead>
                        <TableHead className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                          Sent
                        </TableHead>
                        <TableHead className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-[#5A5D70]">
                          Link
                        </TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody className="divide-y divide-[#E6DCD0]/60">
                      {data.map((invitation) => {
                        const style =
                          STATUS_STYLES[invitation.status] ?? STATUS_STYLES.PENDING;
                        const isCopied = copiedId === invitation.id;

                        return (
                          <TableRow
                            key={invitation.id}
                            className="transition-colors hover:bg-[#FAF8F5]/60"
                          >
                            <TableCell className="px-5 py-3">
                              <span className="font-mono text-xs font-semibold text-[#111322]">
                                {invitation.candidateEmail}
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                                  style.badge,
                                )}
                              >
                                <span
                                  className={cn("size-1.5 rounded-full", style.dot)}
                                />
                                {style.label}
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs text-[#5A5D70]">
                              {invitation.expiresAt
                                ? new Date(invitation.expiresAt).toLocaleDateString()
                                : "No expiry"}
                            </TableCell>
                            <TableCell className="px-4 py-3 text-xs text-[#5A5D70]">
                              {new Date(invitation.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="px-5 py-3 text-right">
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => void copyLink(invitation)}
                                className="h-7 rounded-lg border-[#E6DCD0] bg-white px-2.5 text-[11px] font-semibold text-[#262A56] hover:border-[#B8621B]/50 hover:text-[#B8621B]"
                              >
                                {isCopied ? (
                                  <CheckIcon
                                    className="size-3 text-emerald-600"
                                    weight="bold"
                                  />
                                ) : (
                                  <CopyIcon className="size-3" />
                                )}
                                {isCopied ? "Copied" : "Copy Link"}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Cards */}
                <div className="divide-y divide-[#E6DCD0]/60 sm:hidden">
                  {data.map((invitation) => {
                    const style =
                      STATUS_STYLES[invitation.status] ?? STATUS_STYLES.PENDING;
                    const isCopied = copiedId === invitation.id;
                    return (
                      <div key={invitation.id} className="space-y-2 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-xs font-bold text-[#111322]">
                            {invitation.candidateEmail}
                          </span>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                              style.badge,
                            )}
                          >
                            {style.label}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#5A5D70]">
                          <span>
                            Sent {new Date(invitation.createdAt).toLocaleDateString()}
                          </span>
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => void copyLink(invitation)}
                            className="h-7 rounded-lg border-[#E6DCD0] text-[11px] font-semibold text-[#262A56]"
                          >
                            {isCopied ? "Copied" : "Copy Link"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function InvitationTableSkeleton() {
  return (
    <div className="space-y-3 p-5">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-11 rounded-xl bg-[#FAF8F5]" />
      ))}
    </div>
  );
}

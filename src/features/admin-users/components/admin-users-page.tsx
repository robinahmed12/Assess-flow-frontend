"use client";

import { useMemo, useState } from "react";
import {
  ArrowsClockwiseIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  UserMinusIcon,
  UsersIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { useMe } from "@/src/features/auth/hooks";
import { Alert, AlertDescription, AlertTitle } from "@/src/shared/components/ui/alert";
import { Button } from "@/src/shared/components/ui/button";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/src/shared/components/ui/pagination";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { buildPageWindow } from "@/src/shared/lib/pagination";
import { AdminUsersFilters } from "./admin-users-filters";
import { AdminUsersTable } from "./admin-users-table";
import { UserStatusDialog } from "./user-status-dialog";
import { USER_DEFAULT_LIMIT } from "../constants/admin-user.constants";
import { useAdminUsers } from "../hooks/use-admin-users";
import { useUpdateUserStatus } from "../hooks/use-update-user-status";
import type {
  AdminUserDto,
  UserRole,
  UserSortBy,
  UserStatus,
} from "../types/admin-user.dto";

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
      <div className="border-b border-[#E6DCD0] bg-[#FAF8F5] px-5 py-3.5">
        <Skeleton className="h-4 w-48 bg-[#E6DCD0]/60" />
      </div>
      <div className="divide-y divide-[#E6DCD0]/60 p-4">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 py-3">
            <Skeleton className="size-9 rounded-xl bg-[#FAF8F5]" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-36 bg-[#FAF8F5]" />
              <Skeleton className="h-3 w-48 bg-[#FAF8F5]" />
            </div>
            <Skeleton className="ml-auto h-6 w-20 rounded-lg bg-[#FAF8F5]" />
            <Skeleton className="h-6 w-20 rounded-full bg-[#FAF8F5]" />
            <Skeleton className="h-8 w-24 rounded-xl bg-[#FAF8F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const meQuery = useMe();
  const currentUserId = meQuery.data?.id;

  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [status, setStatus] = useState<UserStatus | "">("");
  const [sortBy, setSortBy] = useState<UserSortBy>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(USER_DEFAULT_LIMIT);

  const [target, setTarget] = useState<AdminUserDto | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mutationError, setMutationError] = useState<string | undefined>(undefined);

  const updateStatus = useUpdateUserStatus();

  const query = useAdminUsers({
    page,
    limit,
    q: appliedSearch,
    role: role || undefined,
    status: status || undefined,
    sortBy,
    sortOrder,
  });

  const users = useMemo(() => query.data?.items ?? [], [query.data?.items]);
  const meta = query.data?.meta;
  const totalPages = meta?.totalPages ?? 0;

  const isFiltered = Boolean(appliedSearch || role || status);

  const pageSummary = useMemo(() => {
    let active = 0;
    let suspended = 0;
    let candidates = 0;
    let recruiters = 0;
    let admins = 0;

    for (const user of users) {
      if (user.status === "ACTIVE") active += 1;
      else suspended += 1;

      if (user.role === "CANDIDATE") candidates += 1;
      else if (user.role === "RECRUITER") recruiters += 1;
      else if (user.role === "ADMIN") admins += 1;
    }

    return { active, suspended, candidates, recruiters, admins };
  }, [users]);

  const resetAll = () => {
    setSearchDraft("");
    setAppliedSearch("");
    setRole("");
    setStatus("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setPage(1);
  };

  const handleConfirm = (user: AdminUserDto) => {
    const nextStatus: UserStatus = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setMutationError(undefined);

    updateStatus.mutate(
      { id: user.id, status: nextStatus },
      {
        onSuccess: () => {
          setDialogOpen(false);
          setTarget(null);
          toast.success(
            nextStatus === "SUSPENDED"
              ? `${user.name} has been suspended`
              : `${user.name} has been reactivated`,
          );
        },
        onError: (error) => {
          const message =
            error instanceof Error ? error.message : "Could not update this user.";
          setMutationError(message);
          toast.error(message);
        },
      },
    );
  };

  const openDialog = (user: AdminUserDto) => {
    setTarget(user);
    setMutationError(undefined);
    setDialogOpen(true);
  };

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || (totalPages > 0 && nextPage > totalPages)) return;
    setPage(nextPage);
  };

  const startRow = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const endRow = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <div className="space-y-6 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Access Governance
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            User Directory &amp; Access Control
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Audit registered accounts, filter by role or status, and enforce platform security.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          className="w-fit rounded-xl border-[#E6DCD0] bg-white text-xs font-semibold text-[#262A56] shadow-xs hover:bg-[#FAF8F5] hover:text-[#B8621B]"
        >
          <ArrowsClockwiseIcon
            className={
              query.isFetching ? "size-3.5 animate-spin text-[#B8621B]" : "size-3.5"
            }
            weight="bold"
          />
          <span>{query.isFetching ? "Syncing..." : "Refresh Directory"}</span>
        </Button>
      </div>

      {/* ================= 2. 4-CARD TELEMETRY STRIP ================= */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                {isFiltered ? "Matched Users" : "Total Directory"}
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#111322] tabular-nums">
                {meta ? meta.total : "—"}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Page {meta?.page ?? 1} of {Math.max(totalPages, 1)}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#262A56] text-[#E3CCAE]">
              <UsersIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Active (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-600 tabular-nums">
                {query.isPending ? "—" : pageSummary.active}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Authorized sign-in access
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircleIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Suspended (In View)
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-rose-600 tabular-nums">
                {query.isPending ? "—" : pageSummary.suspended}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5A5D70]">
                Restricted access accounts
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
              <UserMinusIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-xs">
          <CardContent className="flex items-center justify-between p-0">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A8D9F]">
                Role Split (In View)
              </p>
              <p className="mt-1 font-mono text-sm font-extrabold text-[#111322]">
                {query.isPending
                  ? "—"
                  : `${pageSummary.candidates}C · ${pageSummary.recruiters}R · ${pageSummary.admins}A`}
              </p>
              <p className="mt-1.5 text-[11px] text-[#5A5D70]">
                Cand / Recruiter / Admin
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#B8621B] text-white">
              <ShieldCheckIcon className="size-5" weight="bold" />
            </span>
          </CardContent>
        </Card>
      </section>

      {/* ================= 3. FILTER & TOOLBAR ================= */}
      <AdminUsersFilters
        searchDraft={searchDraft}
        appliedSearch={appliedSearch}
        role={role}
        status={status}
        sortBy={sortBy}
        sortOrder={sortOrder}
        limit={limit}
        onSearchDraftChange={setSearchDraft}
        onApplySearch={() => {
          setAppliedSearch(searchDraft.trim());
          setPage(1);
        }}
        onClearSearch={() => {
          setSearchDraft("");
          if (appliedSearch) {
            setAppliedSearch("");
            setPage(1);
          }
        }}
        onRoleChange={(nextRole) => {
          setRole(nextRole);
          setPage(1);
        }}
        onStatusChange={(nextStatus) => {
          setStatus(nextStatus);
          setPage(1);
        }}
        onSortByChange={(nextSortBy) => {
          setSortBy(nextSortBy);
          setPage(1);
        }}
        onToggleSortOrder={() => {
          setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
          setPage(1);
        }}
        onLimitChange={(nextLimit) => {
          setLimit(nextLimit);
          setPage(1);
        }}
        onResetAll={resetAll}
        isFiltered={isFiltered}
      />

      {/* ================= 4. DATA TABLE / STATES ================= */}
      {query.isError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <WarningIcon className="size-5" weight="bold" />
          <AlertTitle>Could not load user directory</AlertTitle>
          <AlertDescription>
            {query.error instanceof Error
              ? query.error.message
              : "An unexpected error occurred."}
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void query.refetch()}
                className="rounded-xl text-xs"
              >
                Try again
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : query.isPending ? (
        <TableSkeleton />
      ) : users.length === 0 ? (
        <Card className="rounded-2xl border border-[#E6DCD0] bg-white shadow-xs">
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#FAF8F5] text-[#B8621B] ring-1 ring-[#E6DCD0]">
              <UsersIcon className="size-6" weight="bold" />
            </span>
            <p className="mt-2 font-heading text-base font-bold text-[#111322]">
              No matching accounts found
            </p>
            <p className="max-w-md text-xs text-[#5A5D70]">
              {isFiltered
                ? "Try adjusting your search query, role tab, or account status filter."
                : "Registered user accounts will appear here once candidates or recruiters sign up."}
            </p>
            {isFiltered && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3 rounded-xl border-[#E6DCD0] text-xs font-semibold text-[#262A56] hover:bg-[#FAF8F5]"
                onClick={resetAll}
              >
                Clear all filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={query.isFetching ? "opacity-65 transition-opacity" : undefined}>
            <AdminUsersTable
              users={users}
              currentUserId={currentUserId}
              pendingUserId={updateStatus.isPending ? target?.id : undefined}
              onToggleStatus={openDialog}
            />
          </div>

          {/* Pagination & Results Summary Bar */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0] bg-white px-4 py-3 shadow-xs sm:flex-row">
            <p className="text-xs text-[#5A5D70]">
              Showing{" "}
              <span className="font-mono font-bold text-[#111322]">
                {startRow}–{endRow}
              </span>{" "}
              of{" "}
              <span className="font-mono font-bold text-[#111322]">
                {meta?.total ?? 0}
              </span>{" "}
              {meta?.total === 1 ? "user" : "users"}
            </p>

            {totalPages > 1 && (
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      aria-disabled={page <= 1}
                      className={
                        page <= 1 ? "pointer-events-none opacity-40" : undefined
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        goToPage(page - 1);
                      }}
                    />
                  </PaginationItem>

                  {buildPageWindow(page, totalPages).map((entry) =>
                    typeof entry === "number" ? (
                      <PaginationItem key={entry}>
                        <PaginationLink
                          href="#"
                          isActive={entry === page}
                          className={
                            entry === page
                              ? "rounded-lg bg-[#262A56] font-bold text-white hover:bg-[#262A56] hover:text-white"
                              : "rounded-lg text-[#5A5D70] hover:bg-[#FAF8F5]"
                          }
                          onClick={(event) => {
                            event.preventDefault();
                            goToPage(entry);
                          }}
                        >
                          {entry}
                        </PaginationLink>
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={entry}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ),
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      aria-disabled={page >= totalPages}
                      className={
                        page >= totalPages ? "pointer-events-none opacity-40" : undefined
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        goToPage(page + 1);
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </div>
        </div>
      )}

      {/* ================= 5. STATUS CONFIRMATION DIALOG ================= */}
      <UserStatusDialog
        user={target}
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setTarget(null);
            setMutationError(undefined);
          }
        }}
        isPending={updateStatus.isPending}
        errorMessage={mutationError}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

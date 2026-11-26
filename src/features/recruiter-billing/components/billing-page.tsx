"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircleIcon,
  ClockCounterClockwiseIcon,
  CreditCardIcon,
  DeviceMobileIcon,
  LightningIcon,
  ShieldCheckIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { ROUTES } from "@/src/config/routes";
import { useCompany } from "@/src/features/company/hooks/use-company";
import { Button } from "@/src/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/ui/card";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { cn } from "@/src/shared/utils";
import {
  PACKAGES_BY_PROVIDER,
  PAYMENT_PROVIDERS,
  PROVIDER_META,
  type PaymentPlan,
  type PaymentProvider,
} from "../constants/payment.constants";
import { useCheckout } from "../hooks/use-checkout";
import { formatAmount } from "../utils/payment-format";

const PROVIDER_ICONS = {
  STRIPE: CreditCardIcon,
  BKASH: DeviceMobileIcon,
} as const;

export function BillingPage() {
  const queryClient = useQueryClient();
  const { data: company, isLoading: isCompanyLoading } = useCompany();

  const [provider, setProvider] = useState<PaymentProvider>("STRIPE");
  const [pendingPlanCode, setPendingPlanCode] = useState<string | null>(null);
  const checkout = useCheckout();

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["company", "me"] });
  }, [queryClient]);

  const plans = PACKAGES_BY_PROVIDER[provider];

  function buy(plan: PaymentPlan) {
    setPendingPlanCode(plan.code);
    checkout.mutate(
      { provider, packageCode: plan.code },
      {
        onSuccess: (response) => {
          window.location.assign(response.url);
        },
        onError: (error) => {
          setPendingPlanCode(null);
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not start the checkout. Please try again.",
          );
        },
      },
    );
  }

  return (
    <main className="space-y-7 pb-10">
      {/* ================= 1. EXECUTIVE HEADER ================= */}
      <div className="flex flex-col gap-4 border-b border-[#E6DCD0]/70 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-[#B8621B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B8621B]">
              AssessFlow Credits &amp; Checkout
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#111322] sm:text-3xl">
            Billing &amp; Credit Bundles
          </h1>
          <p className="mt-0.5 text-xs text-[#5A5D70] sm:text-sm">
            Top up company evaluation credits with Stripe or bKash. Pay only for what you use.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="h-9 w-fit rounded-xl border-[#E6DCD0] bg-white px-4 text-xs font-bold text-[#262A56] shadow-xs hover:border-[#B8621B]/50 hover:bg-[#FAF8F5] hover:text-[#B8621B]"
          render={<Link href={ROUTES.recruiterBillingHistory} />}
        >
          <ClockCounterClockwiseIcon className="size-4 text-[#B8621B]" weight="bold" />
          Payment History
        </Button>
      </div>

      {/* ================= 2. AVAILABLE CREDITS HERO BANNER ================= */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#12142B] via-[#262A56] to-[#0A0B16] p-6 text-white shadow-lg">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-[#B8621B]/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E3CCAE]">
              <LightningIcon className="size-3.5 text-[#B8621B]" weight="fill" />
              Available Balance
            </span>
            <div className="flex items-baseline gap-2.5 pt-1">
              {isCompanyLoading ? (
                <Skeleton className="h-9 w-24 rounded-lg bg-white/15" />
              ) : (
                <span className="font-heading text-4xl font-extrabold tracking-tight text-white tabular-nums">
                  {company?.credits ?? 0}
                </span>
              )}
              <span className="text-sm font-semibold text-[#E3CCAE]">
                evaluation credits
              </span>
            </div>
            <p className="text-xs text-[#E3CCAE]/80">
              1 credit = 1 candidate assessment evaluation. Credits never expire.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            className="h-9 w-fit rounded-xl border-white/20 bg-white/10 px-4 text-xs font-bold text-[#E3CCAE] backdrop-blur-sm hover:border-[#B8621B] hover:bg-white/15 hover:text-white"
            render={<Link href={ROUTES.recruiterBillingHistory} />}
          >
            <ClockCounterClockwiseIcon className="size-4" weight="bold" />
            View Payment History →
          </Button>
        </div>
      </section>

      {/* ================= 3. PAYMENT GATEWAY SELECTOR ================= */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-[#111322]">
            1. Choose Payment Gateway
          </h2>
          <span className="text-xs text-[#5A5D70]">
            Instant automated credit settlement
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {PAYMENT_PROVIDERS.map((item) => {
            const meta = PROVIDER_META[item];
            const Icon = PROVIDER_ICONS[item];
            const selected = provider === item;

            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => setProvider(item)}
                className={cn(
                  "group relative flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all",
                  selected
                    ? "border-[#262A56] bg-white ring-2 ring-[#262A56]/15 shadow-sm"
                    : "border-[#E6DCD0] bg-white/80 hover:border-[#B8621B]/50 hover:bg-white",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                    selected
                      ? "bg-[#262A56] text-[#E3CCAE]"
                      : "bg-[#FAF8F5] text-[#5A5D70] ring-1 ring-[#E6DCD0]",
                  )}
                >
                  <Icon className="size-5" weight="bold" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold text-[#111322]">
                      {meta.label}
                    </span>
                    {selected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#B8621B]/15 px-2 py-0.5 text-[10px] font-bold text-[#B8621B]">
                        <CheckCircleIcon className="size-3" weight="bold" />
                        Selected
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs text-[#5A5D70]">
                    {meta.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================= 4. CREDIT BUNDLE CARDS ================= */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-[#111322]">
            2. Select Credit Package
          </h2>
          <span className="font-mono text-xs font-semibold text-[#B8621B]">
            Billed in {plans[0]?.currency}
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((plan) => {
            const perCredit = plan.amount / plan.credits;
            const isPopular = plan.code === "GROWTH";
            const isThisPending =
              checkout.isPending && pendingPlanCode === plan.code;

            return (
              <Card
                key={plan.code}
                className={cn(
                  "relative flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
                  isPopular
                    ? "border-2 border-[#B8621B] bg-white shadow-md shadow-[#B8621B]/10"
                    : "border border-[#E6DCD0] bg-white shadow-xs",
                )}
              >
                <div>
                  <CardHeader className="p-0 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="font-heading text-base font-extrabold tracking-tight text-[#111322]">
                        {plan.code}
                      </CardTitle>
                      {isPopular && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B8621B] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          <SparkleIcon className="size-3" weight="fill" />
                          Popular
                        </span>
                      )}
                    </div>
                    <CardDescription className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#5A5D70]">
                      <LightningIcon className="size-3.5 text-[#B8621B]" weight="fill" />
                      {plan.credits} evaluation credits
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3 border-t border-[#E6DCD0]/60 p-0 pt-4">
                    <div>
                      <p className="font-heading text-3xl font-extrabold tracking-tight text-[#111322] tabular-nums">
                        <span className="mr-1 text-base font-bold text-[#8A8D9F]">
                          {plan.currency}
                        </span>
                        {formatAmount(plan.amount)}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[#5A5D70]">
                        {plan.currency} {formatAmount(perCredit)} per credit
                      </p>
                    </div>

                    <ul className="space-y-1.5 pt-2 text-xs text-[#5A5D70]">
                      <li className="flex items-center gap-1.5">
                        <CheckCircleIcon className="size-3.5 text-emerald-600" weight="bold" />
                        <span>{plan.credits} candidate test invites</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <CheckCircleIcon className="size-3.5 text-emerald-600" weight="bold" />
                        <span>Instant automated invoice receipt</span>
                      </li>
                    </ul>
                  </CardContent>
                </div>

                <CardFooter className="p-0 pt-6">
                  <Button
                    className={cn(
                      "h-10 w-full rounded-xl text-xs font-bold shadow-xs transition-all",
                      isPopular
                        ? "bg-[#B8621B] text-white hover:bg-[#9B5115]"
                        : "bg-[#262A56] text-white hover:bg-[#181B38]",
                    )}
                    disabled={checkout.isPending}
                    onClick={() => buy(plan)}
                  >
                    {isThisPending
                      ? "Redirecting to checkout..."
                      : `Buy with ${PROVIDER_META[provider].label}`}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ================= 5. BILLING TRUST STRIP ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DCD0]/70 bg-[#FAF8F5] p-4 text-xs text-[#5A5D70]">
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="size-4 text-[#B8621B]" weight="bold" />
          <span className="font-semibold text-[#111322]">Secure Checkout:</span>
          <span>
            Encrypted Stripe &amp; bKash gateway processing &bull; No recurring fees &bull; Automated email invoices
          </span>
        </div>
        <Link
          href={ROUTES.recruiterBillingHistory}
          className="font-bold text-[#B8621B] hover:underline"
        >
          View all past transactions →
        </Link>
      </div>
    </main>
  );
}

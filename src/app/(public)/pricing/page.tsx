import type { Metadata } from "next";
import { PricingPage } from "@/src/features/public-pages/components/pricing-page";

export const metadata: Metadata = {
  title: "Credit-Based Pricing — AssessFlow",
  description:
    "Compare AssessFlow's pay-as-you-go evaluation credit bundles and learn how recruiters use credits for candidate assessments.",
};

export default function Page() {
  return <PricingPage />;
}

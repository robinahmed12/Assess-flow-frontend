import type { Metadata } from "next";
import { ServicesPage } from "@/src/features/public-pages/components/services-page";

export const metadata: Metadata = {
  title: "Services & Capabilities — AssessFlow",
  description:
    "Explore the AssessFlow assessment builder, timed candidate workspace, and recruiter scoring and feedback tools.",
};

export default function Page() {
  return <ServicesPage />;
}

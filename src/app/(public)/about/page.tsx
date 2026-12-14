import type { Metadata } from "next";
import { AboutPage } from "@/src/features/public-pages/components/about-page";

export const metadata: Metadata = {
  title: "About Us — AssessFlow",
  description:
    "Learn how AssessFlow helps hiring teams evaluate technical skills and gives candidates a clear way to show their work.",
};

export default function Page() {
  return <AboutPage />;
}

import type { Metadata } from "next";

import { ContactPage } from "@/src/features/public-pages/components/contact-page";

export const metadata: Metadata = {
  title: "Contact | AssessFlow",
  description: "Ask about assessments, evaluation credits, or exploring AssessFlow with your hiring team.",
};

export default function Page() {
  return <ContactPage />;
}

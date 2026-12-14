import type { Metadata } from "next";

import { blogCategories, type BlogCategory } from "@/src/features/public-pages/blog-articles";
import { BlogPage } from "@/src/features/public-pages/components/blog-page";

export const metadata: Metadata = {
  title: "Technical Hiring Guides | AssessFlow",
  description: "Practical guides to assessment design, candidate experience, and evaluating technical submissions.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const { category } = await searchParams;
  const selected = typeof category === "string" && Object.hasOwn(blogCategories, category)
    ? category as BlogCategory
    : undefined;

  return <BlogPage category={selected} />;
}

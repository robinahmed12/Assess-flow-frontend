import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { blogArticles, blogAuthor, getBlogArticle } from "@/src/features/public-pages/blog-articles";
import { BlogDetailPage } from "@/src/features/public-pages/components/blog-detail-page";

type ArticlePageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return blogArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = getBlogArticle((await params).slug);
  if (!article) notFound();

  const title = `${article.title} | AssessFlow`;

  return {
    title,
    description: article.description,
    authors: [{ name: blogAuthor }],
    openGraph: {
      type: "article",
      title,
      description: article.description,
      publishedTime: article.publishedAt,
      authors: [blogAuthor],
    },
  };
}

export default async function Page({ params }: ArticlePageProps) {
  const article = getBlogArticle((await params).slug);
  if (!article) notFound();

  return <BlogDetailPage article={article} />;
}

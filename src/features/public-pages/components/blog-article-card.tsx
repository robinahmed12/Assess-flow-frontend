import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";

import {
  blogArticleHref,
  blogCategories,
  formatBlogDate,
  type BlogArticle,
} from "../blog-articles";
import styles from "./blog.module.css";

export function BlogCover({ article, eager = false }: { article: BlogArticle; eager?: boolean }) {
  return (
    <div className={styles.cover} data-category={article.category}>
      <Image
        src={article.cover}
        alt=""
        width={600}
        height={400}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
      />
    </div>
  );
}

export function BlogDate({ date }: { date: string }) {
  return <time dateTime={date}>{formatBlogDate(date)}</time>;
}

export function BlogArticleCard({ article }: { article: BlogArticle }) {
  return (
    <li>
      <article className={styles.card}>
        <BlogCover article={article} />
        <div className={styles.cardContent}>
          <p className={styles.eyebrow}>{blogCategories[article.category]}</p>
          <h3>
            <Link href={blogArticleHref(article.slug)}>{article.title}</Link>
          </h3>
          <p className={styles.cardDescription}>{article.description}</p>
          <div className={styles.cardFooter}>
            <BlogDate date={article.publishedAt} />
            <ArrowUpRightIcon aria-hidden="true" size={18} />
          </div>
        </div>
      </article>
    </li>
  );
}

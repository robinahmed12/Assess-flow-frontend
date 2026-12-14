import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";
import {
  blogArticleHref,
  blogArticles,
  blogCategories,
  featuredArticle,
  type BlogCategory,
} from "../blog-articles";
import { BlogArticleCard, BlogCover, BlogDate } from "./blog-article-card";
import { ProductPageLayout } from "./product-page-layout";
import styles from "./blog.module.css";

export function BlogPage({ category }: { category?: BlogCategory }) {
  const articles = category
    ? blogArticles.filter((article) => article.category === category)
    : blogArticles.filter((article) => article !== featuredArticle);

  return (
    <ProductPageLayout>
      <div className={styles.container}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>AssessFlow Resources</p>
          <h1>Technical hiring guides</h1>
          <p className={styles.lead}>Practical advice on designing assessments, preparing candidates, and reviewing technical work.</p>
        </header>

        <section aria-labelledby="featured-article" className={styles.featured}>
          <BlogCover article={featuredArticle} eager />
          <div className={styles.featuredContent}>
            <p className={styles.eyebrow}>Featured guide</p>
            <h2 id="featured-article">{featuredArticle.title}</h2>
            <p className={styles.featuredDescription}>{featuredArticle.description}</p>
            <div className={styles.featuredActions}>
              <Link href={blogArticleHref(featuredArticle.slug)} className={styles.primary}>
                Read the guide <ArrowRightIcon aria-hidden="true" size={18} />
              </Link>
              <BlogDate date={featuredArticle.publishedAt} />
            </div>
          </div>
        </section>

        <section id="articles" aria-labelledby="articles-heading" className={styles.library}>
          <div className={styles.libraryHeading}>
            <h2 id="articles-heading">Browse articles</h2>
            <nav aria-label="Article categories">
              <ul className={styles.filters}>
                <li><Link href={`${ROUTES.blog}#articles`} aria-current={!category ? "page" : undefined}>All articles</Link></li>
                {Object.entries(blogCategories).map(([value, label]) => (
                  <li key={value}>
                    <Link
                      href={`${ROUTES.blog}?category=${value}#articles`}
                      aria-current={category === value ? "page" : undefined}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <ul className={styles.cards}>
            {articles.map((article) => <BlogArticleCard key={article.slug} article={article} />)}
          </ul>
        </section>
      </div>
    </ProductPageLayout>
  );
}

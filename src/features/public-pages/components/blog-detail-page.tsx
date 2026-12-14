import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";
import { blogAuthor, blogCategories, getBlogArticle, type BlogArticle } from "../blog-articles";
import { BlogArticleCard, BlogCover, BlogDate } from "./blog-article-card";
import { ProductPageLayout } from "./product-page-layout";
import styles from "./blog.module.css";

export function BlogDetailPage({ article }: { article: BlogArticle }) {
  const related = article.related.map(getBlogArticle).filter((entry) => entry !== undefined);

  return (
    <ProductPageLayout>
      <div className={styles.container}>
        <article>
          <header className={styles.detailHeader}>
            <Link href={ROUTES.blog} className={styles.back}>
              <ArrowLeftIcon size={16} aria-hidden="true" /> All articles
            </Link>
            <p className={styles.eyebrow}>{blogCategories[article.category]}</p>
            <h1>{article.title}</h1>
            <p className={styles.lead}>{article.description}</p>
            <div className={styles.byline}>
              <span>{blogAuthor}</span>
              <BlogDate date={article.publishedAt} />
            </div>
          </header>

          <div className={styles.detailCover}>
            <BlogCover article={article} eager />
          </div>

          <div className={styles.readingLayout}>
            <nav aria-labelledby="article-contents" className={styles.contents}>
              <h2 id="article-contents">On this page</h2>
              <ul>
                {article.sections.map((section) => (
                  <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>
                ))}
              </ul>
            </nav>
            <div className={styles.body}>
              <p className={styles.articleIntro}>{article.introduction}</p>
              {article.sections.map((section) => (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`}>
                  <h2 id={`${section.id}-heading`}>{section.title}</h2>
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {section.points && (
                    <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </article>

        <section aria-labelledby="related-articles" className={styles.related}>
          <h2 id="related-articles">Related articles</h2>
          <ul className={styles.cards}>
            {related.map((entry) => <BlogArticleCard key={entry.slug} article={entry} />)}
          </ul>
        </section>
      </div>
    </ProductPageLayout>
  );
}

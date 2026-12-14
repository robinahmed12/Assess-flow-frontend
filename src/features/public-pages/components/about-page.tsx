import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import { ProductPageCta, ProductPageLayout } from "./product-page-layout";
import styles from "./product-pages.module.css";

export function AboutPage() {
  return (
    <ProductPageLayout>
      <section className={styles.hero} aria-labelledby="about-heading">
        <div className={styles.container}>
          <div className={styles.split}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>About AssessFlow</p>
              <h1 id="about-heading">Make candidate work part of the hiring decision.</h1>
              <p className={styles.lead}>
                AssessFlow is a technical assessment platform for hiring teams. Recruiters build role-specific
                assessments, invite candidates, and review their responses in one workspace.
              </p>
              <div className={styles.actions}>
                <Link href={ROUTES.services} className={styles.primary}>
                  Explore the platform <ArrowRightIcon aria-hidden="true" />
                </Link>
              </div>
            </div>
            <figure className={styles.heroArt}>
              <Image
                src="/workflow/results.svg"
                width={480}
                height={336}
                alt="Two colleagues reviewing a results report"
                loading="eager"
              />
            </figure>
          </div>
        </div>
      </section>

      <section className={styles.band} aria-labelledby="mission-heading">
        <div className={styles.container}>
          <div className={styles.mission}>
            <div>
              <p className={styles.eyebrow}>Our mission</p>
              <h2 id="mission-heading" className={styles.sectionHeading}>Give candidates a clear way to show their skills.</h2>
            </div>
            <div className={styles.prose}>
              <p>
                A useful technical assessment gives candidates work that reflects the role and gives reviewers
                something specific to discuss. We build AssessFlow around that exchange.
              </p>
              <p>
                Hiring teams can use the same assessment across a role, review each submission question by
                question, and share finalized results with candidates.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="audiences-heading">
        <div className={styles.container}>
          <h2 id="audiences-heading" className={styles.sectionHeading}>Built for both sides of the assessment.</h2>
          <div className={styles.audiences}>
            <article>
              <h3>Hiring teams</h3>
              <p>Build a reusable question library, organize invitations, and review candidate submissions in one workspace.</p>
            </article>
            <article>
              <h3>Candidates</h3>
              <p>Complete a timed assessment in one place, with autosave during the attempt and access to finalized results.</p>
            </article>
          </div>
        </div>
      </section>

      <ProductPageCta
        title="Start with your next technical hire."
        description="Create a company workspace or explore the recruiter demo from sign-in."
        primary={{ href: ROUTES.registerRecruiter, label: "Register your company" }}
        secondary={{ href: ROUTES.login, label: "Explore the demo" }}
      />
    </ProductPageLayout>
  );
}

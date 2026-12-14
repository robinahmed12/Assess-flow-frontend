import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import { ProductPageCta, ProductPageLayout } from "./product-page-layout";
import { AssessmentBuilderPreview, AssessmentReviewPreview, AssessmentWorkspacePreview } from "./services-previews";
import styles from "./product-pages.module.css";

const workflow = [
  { art: "workspace", title: "Build", description: "Choose questions and set the assessment rules." },
  { art: "invitations", title: "Invite", description: "Publish the assessment and send email invitations." },
  { art: "assessment", title: "Assess", description: "Candidates complete and submit a timed attempt." },
  { art: "results", title: "Review", description: "Score responses, add feedback, and finalize results." },
] as const;

export function ServicesPage() {
  return (
    <ProductPageLayout>
      <section className={styles.hero} aria-labelledby="services-heading">
        <div className={styles.container}>
          <div className={styles.split}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Platform services</p>
              <h1 id="services-heading">Run technical assessments from draft to decision.</h1>
              <p className={styles.lead}>
                Build role-specific assessments, invite candidates, and review how they solve problems in AssessFlow.
              </p>
              <div className={styles.actions}>
                <Link href={ROUTES.registerRecruiter} className={styles.primary}>
                  Register your company <ArrowRightIcon aria-hidden="true" />
                </Link>
                <a href="#assessment-workflow" className={styles.secondary}>See the workflow</a>
              </div>
            </div>
            <AssessmentBuilderPreview />
          </div>
        </div>
      </section>

      <section className={styles.band} id="assessment-workflow" aria-labelledby="workflow-title">
        <div className={styles.container}>
          <h2 id="workflow-title" className={styles.sectionHeading}>The assessment workflow</h2>
          <ol className={styles.workflow} role="list">
            {workflow.map((step, index) => (
              <li key={step.art}>
                <Image width={240} height={168} src={`/workflow/${step.art}.svg`} alt="" />
                <span className={styles.stepNumber} aria-hidden="true">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="services-tools-heading">
        <div className={styles.container}>
          <h2 id="services-tools-heading" className={styles.sectionHeading}>Inside the platform</h2>
          <div className={styles.showcase}>
            <div>
              <p className={styles.eyebrow}>Assessment builder</p>
              <h3>Start with your own question library.</h3>
              <p className={styles.description}>
                Reuse company questions across roles. Choose multiple-choice, written, and coding problems,
                then set the time limit and passing score for each assessment.
              </p>
            </div>
            <div>
              <p className={styles.eyebrow}>Candidate management</p>
              <h3>Track who has accepted an invitation.</h3>
              <p className={styles.description}>
                Invite candidates by email and track pending and accepted invitations alongside the assessment.
              </p>
            </div>
          </div>

          <article className={`${styles.split} ${styles.showcaseRow}`}>
            <div>
              <p className={styles.eyebrow}>Candidate experience</p>
              <h3>Give candidates one place to do the work.</h3>
              <p className={styles.description}>
                Candidates can see the time remaining, revisit questions, and write or code in the same workspace.
                Answers autosave during the attempt.
              </p>
            </div>
            <AssessmentWorkspacePreview />
          </article>

          <article className={`${styles.split} ${styles.showcaseRow}`}>
            <div>
              <p className={styles.eyebrow}>Evaluation and scoring</p>
              <h3>Review the work behind each score.</h3>
              <p className={styles.description}>
                Multiple-choice answers are scored automatically. Recruiters review written and coding responses,
                add feedback, and finalize the candidate&apos;s result.
              </p>
            </div>
            <AssessmentReviewPreview />
          </article>
        </div>
      </section>

      <ProductPageCta
        title="Build your next assessment."
        description="Set up your company workspace or get in touch about your hiring needs."
        primary={{ href: ROUTES.registerRecruiter, label: "Register your company" }}
        secondary={{ href: ROUTES.contact, label: "Contact us" }}
      />
    </ProductPageLayout>
  );
}

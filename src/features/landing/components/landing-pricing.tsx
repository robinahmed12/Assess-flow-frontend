import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import styles from "./landing.module.css";

function CreditDiagram() {
  return (
    <figure className={styles.creditDiagram} aria-label="One credit covers one candidate assessment evaluation">
      <div>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M7 15h34v20H7zM11 11h26M11 39h26" strokeLinejoin="round" />
          <circle cx="24" cy="25" r="5" />
          <path d="M12 25h3m18 0h3" strokeLinecap="round" />
        </svg>
        <span>One credit</span>
      </div>
      <ArrowRightIcon aria-hidden="true" />
      <div>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M11 7h18l8 8v26H11zM29 7v9h8M17 22h14M17 28h6m2 5 3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>One evaluation</span>
      </div>
    </figure>
  );
}

export function LandingPricing() {
  return (
    <section className={styles.pricing} id="pricing" aria-labelledby="pricing-heading">
      <div className={styles.container}>
        <div className={styles.pricingGrid}>
          <div>
            <p className={styles.eyebrow}>Pricing</p>
            <h2 id="pricing-heading">Pay as you go with evaluation credits.</h2>
            <p className={styles.description}>
              Recruiters buy credit bundles for candidate evaluations. Candidates can register
              and take their assigned assessments for free.
            </p>
            <div className={styles.actions}>
              <Link href={ROUTES.pricing} className={styles.secondary}>
                View pricing <ArrowRightIcon aria-hidden="true" />
              </Link>
              <Link href={ROUTES.registerRecruiter} className={styles.textAction}>Register your company</Link>
            </div>
          </div>
          <CreditDiagram />
        </div>
        <p className={styles.pricingLinks}>
          <Link href={ROUTES.register}>Create a candidate account</Link>
          <Link href={ROUTES.login}>Try a demo from sign-in</Link>
          <a href="mailto:sales@assessflow.io">Email sales</a>
        </p>
      </div>
    </section>
  );
}

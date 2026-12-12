import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import styles from "./landing.module.css";

export function LandingCta() {
  return (
    <section className={styles.closing} aria-labelledby="cta-heading">
      <div className={styles.container}>
        <div className={styles.closingGrid}>
          <div>
            <h2 id="cta-heading">Start with your next technical hire.</h2>
            <p>Set up your company workspace and build your first assessment.</p>
          </div>
          <div className={styles.actions}>
            <Link href={ROUTES.registerRecruiter} className={styles.primary}>
              Register your company <ArrowRightIcon aria-hidden="true" />
            </Link>
            <Link href={ROUTES.register} className={styles.textAction}>Create a candidate account</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

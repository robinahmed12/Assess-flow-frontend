import Image from "next/image";
import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import styles from "./landing.module.css";

export function LandingHero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.container}>
        <div className={styles.heroLayout}>
          <div>
            <p className={styles.eyebrow}>Technical hiring</p>
            <h1 id="hero-heading">Assess technical skills before the interview.</h1>
            <p className={styles.lead}>
              Build role-specific assessments, invite candidates, and review how they solve
              problems. Manage the whole process in AssessFlow.
            </p>
            <div className={styles.actions}>
              <Link href={ROUTES.registerRecruiter} className={styles.primary}>
                Register your company <ArrowRightIcon aria-hidden="true" />
              </Link>
              <a href="#how-it-works" className={styles.secondary}>
                See how it works <ArrowDownIcon aria-hidden="true" />
              </a>
            </div>
            <p className={styles.candidateLink}>
              Taking an assessment? <Link href={ROUTES.register}>Create a candidate account</Link>
            </p>
          </div>
          <figure className={styles.heroArtwork}>
            <Image
              src="/candidate-evaluation-hero.svg"
              alt="A recruiter examining a shortlist of candidate profiles with a magnifying glass"
              width={402}
              height={333}
              loading="eager"
              fetchPriority="high"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}

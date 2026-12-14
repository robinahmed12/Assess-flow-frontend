import Link from "next/link";

import { ROUTES } from "@/src/config/routes";

import { PublicBrand } from "./public-brand";
import styles from "./landing.module.css";

const groups = [
  {
    title: "Platform",
    links: [
      ["Home", ROUTES.home],
      ["About us", ROUTES.about],
      ["Services", ROUTES.services],
      ["Pricing", ROUTES.pricing],
      ["Blog", ROUTES.blog],
      ["Contact", ROUTES.contact],
    ],
  },
  {
    title: "Candidates",
    links: [
      ["Create a candidate account", ROUTES.register],
      ["Sign in", ROUTES.login],
      ["Available assessments", ROUTES.candidateAssessments],
      ["Attempt history", ROUTES.candidateAttempts],
    ],
  },
  {
    title: "Recruiters",
    links: [
      ["Register your company", ROUTES.registerRecruiter],
      ["Recruiter dashboard", ROUTES.recruiterDashboard],
      ["Problem library", ROUTES.recruiterProblems],
      ["Manage assessments", ROUTES.recruiterAssessments],
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerGrid}>
          <div>
            <Link href={ROUTES.home} className={styles.brandLink}><PublicBrand /></Link>
            <p className={styles.footerDescription}>Technical assessments for hiring teams and candidates.</p>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={`${title} footer navigation`}>
              <p>{title}</p>
              <ul>
                {links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className={styles.copyright}>
          <p>© {new Date().getFullYear()} AssessFlow</p>
          <a href="https://storyset.com/">Artwork from Storyset</a>
        </div>
      </div>
    </footer>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { LandingFooter } from "@/src/features/landing/components/landing-footer";
import { LandingHeader } from "@/src/features/landing/components/landing-header";

import styles from "./product-pages.module.css";

export function ProductPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#product-main">Skip to content</a>
      <LandingHeader />
      <main id="product-main" tabIndex={-1}>{children}</main>
      <LandingFooter />
    </div>
  );
}

type Action = { href: string; label: string };

export function ProductPageCta({ title, description, primary, secondary }: {
  title: string;
  description: string;
  primary: Action;
  secondary: Action;
}) {
  return (
    <section aria-labelledby="product-cta-heading" className={styles.cta}>
      <div className={styles.container}>
        <div className={styles.ctaLayout}>
          <div>
            <h2 id="product-cta-heading">{title}</h2>
            <p>{description}</p>
          </div>
          <div className={styles.actions}>
            <Link href={primary.href} className={styles.primary}>
              {primary.label} <ArrowRightIcon aria-hidden="true" />
            </Link>
            <Link href={secondary.href} className={styles.secondary}>{secondary.label}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { ROUTES } from "@/src/config/routes";
import { PublicBrand } from "@/src/features/landing/components/public-brand";

import styles from "./auth.module.css";

const panels = {
  login: {
    asset: "login",
    source: "login",
    title: "Pick up where you left off.",
    description: "Access your assessments, submissions, and hiring workspace.",
  },
  candidate: {
    asset: "candidate",
    source: "online-test",
    title: "Show how you solve problems.",
    description: "Create an account to take the assessments you’ve been invited to.",
  },
  recruiter: {
    asset: "recruiter",
    source: "hiring",
    title: "Set up your hiring workspace.",
    description: "Build assessments, invite candidates, and review their work in one place.",
  },
  verification: {
    asset: "verification",
    source: "two-factor-authentication",
    title: "Confirm your email address.",
    description: "Enter the six-digit code from your inbox to continue.",
  },
  recovery: {
    asset: "recovery",
    source: "forgot-password",
    title: "Get back to your account.",
    description: "Use the code sent to your email to choose a new password.",
  },
} as const;

export type AuthVariant = keyof typeof panels;

export function AuthLayout({ variant, wide, children }: {
  variant: AuthVariant;
  wide?: boolean;
  children: ReactNode;
}) {
  const panel = panels[variant];

  return (
    <main className={styles.shell}>
      <header className={styles.header}>
        <Link href={ROUTES.home} className={styles.brand}><PublicBrand /></Link>
        <Link href={ROUTES.home} className={styles.homeLink}>Back to home</Link>
      </header>
      <div className={styles.layout}>
        <aside className={styles.editorial} aria-label="About this step">
          <div className={styles.editorialInner}>
            <p className={styles.editorialTitle}>{panel.title}</p>
            <p className={styles.editorialDescription}>{panel.description}</p>
            <Image
              className={styles.illustration}
              src={`/auth-assets/${panel.asset}.svg`}
              width={500}
              height={500}
              alt=""
            />
          </div>
        </aside>
        <div className={styles.content}>
          <div className={wide ? styles.formWide : styles.formColumn}>{children}</div>
        </div>
      </div>
    </main>
  );
}

export function AuthLoading({ variant, label }: { variant: AuthVariant; label: string }) {
  return (
    <AuthLayout variant={variant}>
      <p className={styles.loading} role="status">{label}</p>
    </AuthLayout>
  );
}

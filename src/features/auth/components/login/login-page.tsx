import Link from "next/link";

import { ROUTES } from "@/src/config/routes";

import { AuthLayout } from "../auth-layout";
import { AuthHeading } from "../auth-ui";
import styles from "../auth.module.css";

import { DemoLoginPanel } from "./demo-login-panel";
import { LoginForm } from "./login-form";

export function LoginPage() {
  return (
    <AuthLayout variant="login">
      <AuthHeading title="Sign in to AssessFlow" description="Enter your email and password to continue." />
      <LoginForm />
      <div className={styles.accountLinks}>
        <Link href={ROUTES.register}>Create a candidate account</Link>
        <Link href={ROUTES.registerRecruiter}>Register your company</Link>
      </div>
      <DemoLoginPanel />
    </AuthLayout>
  );
}

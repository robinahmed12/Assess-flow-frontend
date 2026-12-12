"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, BuildingsIcon, ShieldCheckIcon, UserIcon, type Icon } from "@phosphor-icons/react";
import { toast } from "sonner";

import { DEMO_ACCOUNTS, type DemoAccount } from "../../constants/demo-accounts";
import { useLogin } from "../../hooks";
import { loginSchema } from "../../schemas";
import { USER_ROLES, type UserRole } from "../../types";
import { getRoleRedirect } from "../../utils/role.redirect";
import styles from "../auth.module.css";

const ROLE_META: Record<UserRole, { icon: Icon; description: string }> = {
  [USER_ROLES.CANDIDATE]: { icon: UserIcon, description: "Take an assessment and view results." },
  [USER_ROLES.RECRUITER]: { icon: BuildingsIcon, description: "Build assessments and review submissions." },
  [USER_ROLES.ADMIN]: { icon: ShieldCheckIcon, description: "View the administration workspace." },
};

export function DemoLoginPanel() {
  const router = useRouter();
  const loginMutation = useLogin();
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);

  const handleDemoLogin = async (account: DemoAccount) => {
    setPendingRole(account.role);

    try {
      const payload = loginSchema.parse({
        email: account.email,
        password: account.password,
      });

      const result = await loginMutation.mutateAsync(payload);

      if (result.user.role !== account.role) {
        toast.warning(
          `${account.email} is registered as ${result.user.role.toLowerCase()}, not ${account.label.toLowerCase()}.`,
        );
      }

      router.replace(getRoleRedirect(result.user.role));
    } catch {
      // `useLogin` already triggers error toasts
    } finally {
      setPendingRole(null);
    }
  };

  return (
    <section className={styles.demo} aria-labelledby="demo-heading">
      <h2 id="demo-heading">Explore a demo</h2>
      <p>Choose a role to sign in with one click.</p>
      {DEMO_ACCOUNTS.map((account) => {
        const { icon: RoleIcon, description } = ROLE_META[account.role];
        const isPending = pendingRole === account.role;
        const isAnyPending = pendingRole !== null;

        return (
          <button key={account.role} type="button" className={styles.demoButton}
            disabled={isAnyPending} onClick={() => void handleDemoLogin(account)}>
            <RoleIcon aria-hidden="true" />
            <span>
              <strong>{account.label}</strong>
              <small>{isPending ? "Signing in?" : description}</small>
            </span>
            <ArrowRightIcon aria-hidden="true" />
          </button>
        );
      })}
      <span role="status" className="sr-only">{pendingRole ? "Signing in to the demo?" : ""}</span>
    </section>
  );
}

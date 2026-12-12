"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";

import { ROUTES } from "@/src/config/routes";
import { isGoogleAuthConfigured } from "@/src/config/env";
import { candidateRegisterSchema } from "../../schemas";
import { useRegisterCandidate, useVerifyRegistrationOtp } from "../../hooks";
import { AuthLayout } from "../auth-layout";
import { AuthError, AuthField, AuthHeading, AuthMotion, AuthSteps, AuthSubmit, authError, authValidation, focusInvalid, validateField } from "../auth-ui";
import { VerificationForm } from "../verification-form";
import { GoogleLoginButton } from "../login/google-login-button";
import styles from "../auth.module.css";

const steps = ["Your details", "Verify email"] as const;

export function RegisterForm() {
  const router = useRouter();
  const element = useRef<HTMLFormElement>(null);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const [verified, setVerified] = useState(false);
  const registration = useRegisterCandidate();
  const verification = useVerifyRegistrationOtp();

  const form = useForm({
    validationLogic: authValidation,
    defaultValues: { name: "", email: "", password: "" },
    onSubmitInvalid: () => focusInvalid(element.current),
    onSubmit: async ({ value }) => {
      const payload = candidateRegisterSchema.parse(value);
      try {
        await registration.mutateAsync(payload);
        setRegisteredEmail(payload.email);
      } catch {
        // The mutation error is shown with the form.
      }
    },
  });

  if (verified) {
    return (
      <AuthLayout variant="verification">
        <AuthMotion kind="success" />
        <AuthHeading title="Email verified" focus description={<span role="status">Opening your candidate dashboard…</span>} />
      </AuthLayout>
    );
  }

  if (registeredEmail) {
    return (
      <AuthLayout variant="verification">
        <AuthSteps labels={steps} current={1} />
        <AuthMotion kind="verification" />
        <AuthHeading title="Check your email" focus
          description={<>We sent a verification code to <strong>{registeredEmail}</strong>.</>} />
        <VerificationForm email={registeredEmail} pending={verification.isPending}
          onChangeEmail={() => { setEditingEmail(true); setRegisteredEmail(""); }}
          onVerify={async (otp) => {
            await verification.mutateAsync({ email: registeredEmail, otp });
            setVerified(true);
            router.replace(ROUTES.candidateDashboard);
          }} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="candidate">
      <AuthSteps labels={steps} current={0} />
      <AuthHeading title="Create your candidate account" focus={editingEmail}
        description="Use the email address where you receive assessment invitations." />
      <form className={styles.form} ref={element} method="post" noValidate onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}>
        <form.Field name="name" validators={validateField(candidateRegisterSchema.shape.name)}>
          {(field) => <AuthField id="name" name="name" label="Full name" autoComplete="name"
            value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
            error={field.state.meta.errors[0]} />}
        </form.Field>
        <form.Field name="email" validators={validateField(candidateRegisterSchema.shape.email)}>
          {(field) => <AuthField id="email" name="email" label="Email address" type="email" autoComplete="email"
            value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
            error={field.state.meta.errors[0]} />}
        </form.Field>
        <form.Field name="password" validators={validateField(candidateRegisterSchema.shape.password)}>
          {(field) => <AuthField id="password" name="password" label="Password" hint="Use at least 8 characters."
            type="password" autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur}
            onChange={(event) => field.handleChange(event.target.value)} error={field.state.meta.errors[0]} />}
        </form.Field>
        <AuthError>{registration.isError && authError(registration.error, "Unable to create your account. Try again.")}</AuthError>
        <AuthSubmit label="Create candidate account" pendingLabel="Creating account…" pending={registration.isPending} />
        {isGoogleAuthConfigured && (
          <div className={styles.sso}><span>Or continue with Google</span><GoogleLoginButton /></div>
        )}
      </form>
      <div className={styles.accountLinks}>
        <Link href={ROUTES.login}>Sign in</Link>
        <Link href={ROUTES.registerRecruiter}>Register your company</Link>
      </div>
    </AuthLayout>
  );
}

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";

import { ROUTES } from "@/src/config/routes";
import { useForgotPassword, useResetPassword, useVerifyForgotPasswordOtp } from "../../hooks";
import { forgotPasswordSchema, resetPasswordSchema } from "../../schemas";
import { AuthLayout } from "../auth-layout";
import { AuthError, AuthField, AuthHeading, AuthMotion, AuthSteps, AuthSubmit, authError, authValidation, focusInvalid, validateField } from "../auth-ui";
import { VerificationForm } from "../verification-form";
import styles from "../auth.module.css";

const steps = ["Email", "Verify code", "New password"] as const;
const confirmPasswordSchema = z.string().min(1, "Please confirm your password");

export function ForgotPasswordForm() {
  const router = useRouter();
  const element = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState<"email" | "otp" | "reset" | "done">("email");
  const [editingEmail, setEditingEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const requestCode = useForgotPassword();
  const verification = useVerifyForgotPasswordOtp();
  const resetPassword = useResetPassword();

  const emailForm = useForm({
    validationLogic: authValidation,
    defaultValues: { email: "" },
    onSubmitInvalid: () => focusInvalid(element.current),
    onSubmit: async ({ value }) => {
      const payload = forgotPasswordSchema.parse(value);
      try {
        await requestCode.mutateAsync(payload);
        setEmail(payload.email);
        setStep("otp");
      } catch {
        // The mutation error is shown with the form.
      }
    },
  });

  const resetForm = useForm({
    validationLogic: authValidation,
    defaultValues: { newPassword: "", confirmPassword: "" },
    onSubmitInvalid: () => focusInvalid(element.current),
    onSubmit: async ({ value }) => {
      if (value.newPassword !== value.confirmPassword) {
        setPasswordMismatch(true);
        focusInvalid(element.current);
        return;
      }

      setPasswordMismatch(false);
      try {
        await resetPassword.mutateAsync(resetPasswordSchema.parse({ resetToken, newPassword: value.newPassword }));
        setStep("done");
      } catch {
        // The mutation error is shown with the form.
      }
    },
  });

  if (step === "done") {
    return (
      <AuthLayout variant="recovery">
        <AuthMotion kind="success" />
        <AuthHeading title="Password updated" description="Sign in again with your new password." focus />
        <button type="button" className={styles.primary} onClick={() => router.replace(ROUTES.login)}>Back to sign in</button>
      </AuthLayout>
    );
  }

  if (step === "otp") {
    return (
      <AuthLayout variant="verification">
        <AuthSteps labels={steps} current={1} />
        <AuthMotion kind="verification" />
        <AuthHeading title="Check your email" focus
          description={<>We sent a reset code to <strong>{email}</strong>.</>} />
        <VerificationForm email={email} pending={verification.isPending}
          onChangeEmail={() => { setEditingEmail(true); setEmail(""); setStep("email"); }}
          onVerify={async (otp) => {
            const result = await verification.mutateAsync({ email, otp });
            setResetToken(result.resetToken);
            setStep("reset");
          }} />
      </AuthLayout>
    );
  }

  if (step === "reset") {
    return (
      <AuthLayout variant="recovery">
        <AuthSteps labels={steps} current={2} />
        <AuthMotion kind="recovery" />
        <AuthHeading title="Choose a new password" focus
          description="Enter and confirm the password you’ll use to sign in." />
        <form className={styles.form} ref={element} method="post" noValidate onSubmit={(event) => {
          event.preventDefault();
          void resetForm.handleSubmit();
        }}>
          <resetForm.Field name="newPassword" validators={validateField(resetPasswordSchema.shape.newPassword)}>
            {(field) => <AuthField id="newPassword" name="newPassword" label="New password" type="password"
              hint="Use at least 8 characters." autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur}
              onChange={(event) => { setPasswordMismatch(false); field.handleChange(event.target.value); }}
              error={field.state.meta.errors[0]} />}
          </resetForm.Field>
          <resetForm.Field name="confirmPassword" validators={validateField(confirmPasswordSchema)}>
            {(field) => <AuthField id="confirmPassword" name="confirmPassword" label="Confirm new password" type="password"
              autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur}
              onChange={(event) => { setPasswordMismatch(false); field.handleChange(event.target.value); }}
              error={field.state.meta.errors[0] || (passwordMismatch ? "Passwords do not match." : undefined)} />}
          </resetForm.Field>
          <AuthError>{resetPassword.isError && authError(resetPassword.error, "Unable to update your password. Try again.")}</AuthError>
          <AuthSubmit label="Update password" pendingLabel="Updating password…" pending={resetPassword.isPending} />
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="recovery">
      <AuthSteps labels={steps} current={0} />
      <AuthHeading title="Reset your password" focus={editingEmail}
        description="Enter your account email address and we’ll send you a six-digit reset code." />
      <form className={styles.form} ref={element} method="post" noValidate onSubmit={(event) => {
        event.preventDefault();
        void emailForm.handleSubmit();
      }}>
        <emailForm.Field name="email" validators={validateField(forgotPasswordSchema.shape.email)}>
          {(field) => <AuthField id="email" name="email" label="Email address" type="email" autoComplete="email"
            value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
            error={field.state.meta.errors[0]} />}
        </emailForm.Field>
        <AuthError>{requestCode.isError && authError(requestCode.error, "Unable to send a reset code. Try again.")}</AuthError>
        <AuthSubmit label="Send reset code" pendingLabel="Sending code…" pending={requestCode.isPending} />
      </form>
      <div className={styles.accountLinks}><Link href={ROUTES.login}>Back to sign in</Link></div>
    </AuthLayout>
  );
}

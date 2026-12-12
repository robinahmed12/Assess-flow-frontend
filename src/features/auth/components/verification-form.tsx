"use client";

import { useRef, useState } from "react";
import { useForm } from "@tanstack/react-form";

import { otpSchema } from "../schemas";
import { AuthError, AuthOtpField, AuthSubmit, authError, authValidation, focusInvalid, validateField } from "./auth-ui";
import styles from "./auth.module.css";

export function VerificationForm({ email, pending, onVerify, onChangeEmail }: {
  email: string;
  pending: boolean;
  onVerify: (code: string) => Promise<void>;
  onChangeEmail: () => void;
}) {
  const element = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const form = useForm({
    validationLogic: authValidation,
    defaultValues: { otp: "" },
    onSubmitInvalid: () => focusInvalid(element.current),
    onSubmit: async ({ value }) => {
      setError("");
      try {
        await onVerify(otpSchema.parse({ ...value, email }).otp);
      } catch (error) {
        setError(authError(error, "Unable to verify the code. Try again."));
      }
    },
  });

  return (
    <form className={styles.form} ref={element} method="post" noValidate onSubmit={(event) => {
      event.preventDefault();
      void form.handleSubmit();
    }}>
      <form.Field name="otp" validators={validateField(otpSchema.shape.otp)}>
        {(field) => <AuthOtpField value={field.state.value} error={field.state.meta.errors[0]}
          onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)} />}
      </form.Field>
      <AuthError>{error}</AuthError>
      <AuthSubmit label="Verify code" pendingLabel="Verifying…" pending={pending} />
      <button type="button" className={styles.secondary} disabled={pending} onClick={onChangeEmail}>
        Use a different email address
      </button>
    </form>
  );
}

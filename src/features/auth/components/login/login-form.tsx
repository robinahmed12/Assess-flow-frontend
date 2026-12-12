"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "@tanstack/react-form";

import { ROUTES } from "@/src/config/routes";
import { isGoogleAuthConfigured } from "@/src/config/env";
import { loginSchema } from "../../schemas";
import { useLogin } from "../../hooks";
import { getRoleRedirect } from "../../utils/role.redirect";
import { AuthError, AuthField, AuthSubmit, authError, authValidation, focusInvalid, validateField } from "../auth-ui";
import styles from "../auth.module.css";
import { GoogleLoginButton } from "./google-login-button";

export function LoginForm() {
  const router = useRouter();
  const loginMutation = useLogin();
  const formElement = useRef<HTMLFormElement>(null);

  const form = useForm({
    validationLogic: authValidation,
    defaultValues: { email: "", password: "" },
    onSubmitInvalid: () => focusInvalid(formElement.current),
    onSubmit: async ({ value }) => {
      try {
        const result = await loginMutation.mutateAsync(loginSchema.parse(value));
        router.replace(getRoleRedirect(result.user.role));
      } catch {
        // The login mutation supplies the sign-in error shown below.
      }
    },
  });

  return (
    <form ref={formElement} className={styles.form} method="post" noValidate onSubmit={(event) => {
      event.preventDefault();
      void form.handleSubmit();
    }}>
      <form.Field name="email" validators={validateField(loginSchema.shape.email)}>
        {(field) => <AuthField id="email" name="email" label="Email address" type="email" autoComplete="email"
          value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
          error={field.state.meta.errors[0]} />}
      </form.Field>
      <form.Field name="password" validators={validateField(loginSchema.shape.password)}>
        {(field) => <AuthField id="password" name="password" label="Password" type="password" autoComplete="current-password"
          action={<Link href={ROUTES.forgotPassword} className={styles.inlineLink}>Forgot password?</Link>}
          value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
          error={field.state.meta.errors[0]} />}
      </form.Field>
      <AuthError>{loginMutation.isError && authError(loginMutation.error, "Unable to sign in. Try again.")}</AuthError>
      <AuthSubmit label="Sign in" pendingLabel="Signing in…" pending={loginMutation.isPending} />
      {isGoogleAuthConfigured && (
        <div className={styles.sso}><span>Or continue with Google</span><GoogleLoginButton /></div>
      )}
    </form>
  );
}

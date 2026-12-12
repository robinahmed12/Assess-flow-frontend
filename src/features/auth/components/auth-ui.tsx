"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { CheckIcon, EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { revalidateLogic } from "@tanstack/react-form";
import type { ZodType } from "zod";

import { Button } from "@/src/shared/components/ui/button";
import { Input } from "@/src/shared/components/ui/input";
import { Label } from "@/src/shared/components/ui/label";

import styles from "./auth.module.css";

export const authValidation = revalidateLogic({ mode: "blur", modeAfterSubmission: "change" });

export function validateField<T>(schema: ZodType<T>) {
  const validate = ({ value }: { value: unknown }) => {
    const result = schema.safeParse(value);
    return result.success ? undefined : result.error.issues[0]?.message;
  };

  return { onDynamic: validate };
}

export function authError(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function focusInvalid(form: HTMLFormElement | null) {
  requestAnimationFrame(() => form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

export function AuthHeading({ title, description, focus = false }: {
  title: string;
  description?: ReactNode;
  focus?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focus) heading.current?.focus();
  }, [focus, title]);

  return (
    <div className={styles.heading}>
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

export function AuthSteps({ labels, current }: { labels: readonly string[]; current: number }) {
  return (
    <ol className={styles.steps} aria-label="Progress">
      {labels.map((label, index) => (
        <li key={label} data-current={index === current} aria-current={index === current ? "step" : undefined}>
          <span aria-hidden="true">
            {index < current ? <CheckIcon /> : index + 1}
          </span>
          {index < current && <span className="sr-only">Completed: </span>}
          {label}
        </li>
      ))}
    </ol>
  );
}

type FieldProps = Omit<ComponentProps<typeof Input>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  action?: ReactNode;
};

export function AuthField({ id, label, hint, error, action, type, ...input }: FieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const password = type === "password";
  const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div className={styles.field}>
      <div className={styles.fieldHeader}>
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {hint && <p className={styles.hint} id={`${id}-hint`}>{hint}</p>}
      <div className={password ? styles.password : undefined}>
        <Input
          {...input}
          id={id}
          type={password && showPassword ? "text" : type}
          className={styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={description || undefined}
        />
        {password && (
          <button
            className={styles.passwordToggle}
            type="button"
            aria-label={`${showPassword ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeSlashIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && <p className={styles.fieldError} id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export function AuthError({ children }: { children: ReactNode }) {
  return children ? <p className={styles.error} role="alert">{children}</p> : null;
}

export function AuthSubmit({ label, pending, pendingLabel }: {
  label: string;
  pending: boolean;
  pendingLabel: string;
}) {
  return (
    <>
      <Button className={styles.primary} type="submit" disabled={pending}>
        {pending ? pendingLabel : label}
      </Button>
      <span className="sr-only" role="status">{pending ? pendingLabel : ""}</span>
    </>
  );
}

export function AuthMotion({ kind }: { kind: "verification" | "recovery" | "success" }) {
  return <span className={styles.motion} data-motion={kind} aria-hidden="true" />;
}

export function AuthOtpField(props: Pick<FieldProps, "value" | "onChange" | "onBlur" | "error">) {
  return (
    <AuthField
      {...props}
      id="otp"
      name="otp"
      label="Verification code"
      hint="Enter all six digits."
      type="text"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
    />
  );
}

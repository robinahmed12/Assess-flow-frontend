"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { FilePdfIcon, UploadSimpleIcon } from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { recruiterRegisterSchema } from "../../schemas";
import { useRegisterRecruiter, useVerifyRecruiterOtp } from "../../hooks";
import { AuthLayout } from "../auth-layout";
import { AuthError, AuthField, AuthHeading, AuthMotion, AuthSteps, AuthSubmit, authError, authValidation, focusInvalid, validateField } from "../auth-ui";
import { VerificationForm } from "../verification-form";
import styles from "../auth.module.css";

const steps = ["Company and account", "Verify email"] as const;
const initialValues = {
  name: "", email: "", password: "", companyName: "",
  companyLicensePaper: null as File | null,
  selfDocument: null as File | null,
};

function formatFileSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function PdfField({ id, label, file, onChange, onBlur, error }: {
  id: string;
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  onBlur: () => void;
  error?: string;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.field}>
      <label className={styles.uploadTitle} htmlFor={id} id={`${id}-label`}>{label}</label>
      <p className={styles.hint} id={`${id}-hint`}>PDF only, up to 5 MB.</p>
      <div className={styles.upload} data-invalid={Boolean(error)}>
        {file ? <FilePdfIcon aria-hidden="true" /> : <UploadSimpleIcon aria-hidden="true" />}
        <div className={styles.uploadInfo}>
          <span id={`${id}-file`}>{file ? file.name : "No file selected"}</span>
          {file && <small>{formatFileSize(file.size)}</small>}
        </div>
        <label className={styles.uploadAction}>
          {file ? "Replace" : "Choose PDF"}
          <input ref={input} className="sr-only" id={id} name={id} type="file" accept="application/pdf"
            aria-labelledby={`${id}-label`} aria-invalid={Boolean(error)}
            aria-describedby={`${id}-hint ${id}-file${error ? ` ${id}-error` : ""}`}
            onBlur={onBlur} onChange={(event) => onChange(event.target.files?.[0] ?? null)} />
        </label>
        {file && <button className={styles.removeFile} type="button" aria-label={`Remove ${label.toLowerCase()}`}
          onClick={() => {
            if (input.current) input.current.value = "";
            onChange(null);
            input.current?.focus();
          }}>Remove</button>}
      </div>
      {error && <p className={styles.fieldError} id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export function RecruiterRegisterForm() {
  const router = useRouter();
  const element = useRef<HTMLFormElement>(null);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const [verified, setVerified] = useState(false);
  const registration = useRegisterRecruiter();
  const verification = useVerifyRecruiterOtp();

  const form = useForm({
    validationLogic: authValidation,
    defaultValues: initialValues,
    onSubmitInvalid: () => focusInvalid(element.current),
    onSubmit: async ({ value }) => {
      const payload = recruiterRegisterSchema.parse(value);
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
        <AuthHeading title="Email verified" focus description={<span role="status">Opening your recruiter dashboard…</span>} />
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
            router.replace(ROUTES.recruiterDashboard);
          }} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="recruiter" wide>
      <AuthSteps labels={steps} current={0} />
      <AuthHeading title="Register your company" focus={editingEmail}
        description="Create your recruiter account and provide the documents required for company registration." />
      <form className={styles.form} ref={element} method="post" noValidate onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}>
        <fieldset className={styles.fieldset}>
          <legend>Your account</legend>
          <div className={styles.fieldGrid}>
            <form.Field name="name" validators={validateField(recruiterRegisterSchema.shape.name)}>
              {(field) => <AuthField id="name" name="name" label="Full name" autoComplete="name" value={field.state.value}
                onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
                error={field.state.meta.errors[0]} />}
            </form.Field>
            <form.Field name="email" validators={validateField(recruiterRegisterSchema.shape.email)}>
              {(field) => <AuthField id="email" name="email" label="Work email" type="email" autoComplete="email"
                value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
                error={field.state.meta.errors[0]} />}
            </form.Field>
          </div>
          <form.Field name="password" validators={validateField(recruiterRegisterSchema.shape.password)}>
            {(field) => <AuthField id="password" name="password" label="Password" hint="Use at least 8 characters."
              type="password" autoComplete="new-password" value={field.state.value} onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)} error={field.state.meta.errors[0]} />}
          </form.Field>
        </fieldset>
        <fieldset className={styles.fieldset}>
          <legend>Company details</legend>
          <form.Field name="companyName" validators={validateField(recruiterRegisterSchema.shape.companyName)}>
            {(field) => <AuthField id="companyName" name="companyName" label="Company name" autoComplete="organization"
              value={field.state.value} onBlur={field.handleBlur} onChange={(event) => field.handleChange(event.target.value)}
              error={field.state.meta.errors[0]} />}
          </form.Field>
        </fieldset>
        <fieldset className={styles.fieldset}>
          <legend>Verification documents</legend>
          <form.Field name="companyLicensePaper" validators={validateField(recruiterRegisterSchema.shape.companyLicensePaper)}>
            {(field) => <PdfField id={field.name} label="Company license" file={field.state.value}
              onChange={field.handleChange} onBlur={field.handleBlur} error={field.state.meta.errors[0]} />}
          </form.Field>
          <form.Field name="selfDocument" validators={validateField(recruiterRegisterSchema.shape.selfDocument)}>
            {(field) => <PdfField id={field.name} label="Identity document" file={field.state.value}
              onChange={field.handleChange} onBlur={field.handleBlur} error={field.state.meta.errors[0]} />}
          </form.Field>
        </fieldset>
        <AuthError>{registration.isError && authError(registration.error, "Unable to register your company. Try again.")}</AuthError>
        <AuthSubmit label="Create recruiter account" pendingLabel="Creating account…" pending={registration.isPending} />
      </form>
      <div className={styles.accountLinks}>
        <Link href={ROUTES.login}>Sign in</Link>
        <Link href={ROUTES.register}>Create a candidate account</Link>
      </div>
    </AuthLayout>
  );
}

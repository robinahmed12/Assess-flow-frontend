"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRightIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";

import styles from "./contact.module.css";

export function ContactInquiryForm({ email }: { email: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const draftHeading = useRef<HTMLHeadingElement>(null);
  const editing = useRef(false);

  useEffect(() => {
    if (draft !== null) {
      draftHeading.current?.focus();
    } else if (editing.current) {
      nameInput.current?.focus();
      editing.current = false;
    }
  }, [draft]);

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const size = String(data.get("teamSize")).trim();
    const details = [
      `Name: ${data.get("name")}`,
      `Work email: ${data.get("email")}`,
      `Company: ${data.get("company")}`,
    ];

    if (size) details.push(`Engineering team size: ${size}`);

    setDraft([...details, "", String(data.get("message"))].join("\r\n"));
  }

  function editInquiry() {
    editing.current = true;
    setDraft(null);
  }

  const draftHref = draft === null
    ? undefined
    : `mailto:${email}?subject=${encodeURIComponent("AssessFlow inquiry")}&body=${encodeURIComponent(draft)}`;

  return (
    <section className={styles.panel} aria-labelledby="inquiry-heading">
      <h2 id="inquiry-heading">Tell us what you need</h2>
      <p className={styles.formDescription}>
        Share a little about your team and what you’d like to discuss.
      </p>

      <div hidden={draft !== null}>
        <form className={styles.form} method="post" onSubmit={prepareDraft}>
          <div className={styles.fields}>
            <div className={styles.field}>
              <label htmlFor="contact-name">Full name</label>
              <input ref={nameInput} id="contact-name" name="name" autoComplete="name" required />
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-email">Work email</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-company">Company name</label>
              <input id="contact-company" name="company" autoComplete="organization" required />
            </div>
            <div className={styles.field}>
              <label htmlFor="contact-size">Engineering team size <span>(optional)</span></label>
              <input id="contact-size" name="teamSize" placeholder="e.g. 25–100 engineers" />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="contact-message">How can we help?</label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder="Tell us about your hiring plans or ask a question about AssessFlow."
              required
            />
          </div>
          <div className={styles.formFooter}>
            <button type="submit" className={styles.primary} aria-describedby="email-handoff">
              Prepare email draft <ArrowRightIcon size={18} aria-hidden="true" />
            </button>
            <p id="email-handoff">You’ll review and send the inquiry from your email app.</p>
          </div>
        </form>
      </div>

      {draft !== null && (
        <div className={styles.draft}>
          <h3 ref={draftHeading} tabIndex={-1}>Your draft is ready</h3>
          <p>Open your email app to send it to <strong>{email}</strong>, or copy the text below into an email.</p>
          <pre>{draft}</pre>
          <div className={styles.draftActions}>
            <a href={draftHref} className={styles.primary}>
              Open email app <EnvelopeSimpleIcon size={18} aria-hidden="true" />
            </a>
            <button type="button" className={styles.secondary} onClick={editInquiry}>Edit inquiry</button>
          </div>
        </div>
      )}
    </section>
  );
}

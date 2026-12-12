import { PlusIcon } from "@phosphor-icons/react/ssr";

import styles from "./landing.module.css";

const faqs = [
  {
    question: "How do candidates access an assessment?",
    answer: "Recruiters send an invitation to the candidate’s email address. Candidates register and verify their email, or sign in to their existing account, to find the assigned assessment.",
  },
  {
    question: "Which question types can I include?",
    answer: "You can combine multiple-choice, written, and coding questions. Save questions in your company’s problem library to reuse them in other assessments.",
  },
  {
    question: "What happens if a candidate loses their connection?",
    answer: "Answers autosave while the attempt is open. If candidates return before the time limit expires, they can continue from their last successfully saved answers.",
  },
  {
    question: "How are assessments scored?",
    answer: "AssessFlow scores multiple-choice answers automatically. Recruiters score written and coding answers, can leave feedback, and finalize the result for the candidate.",
  },
  {
    question: "How does credit-based billing work?",
    answer: "One credit covers one candidate assessment evaluation. Recruiters can purchase credit bundles in their billing workspace.",
  },
  {
    question: "Can I try the platform before registering?",
    answer: "The sign-in page offers demo accounts for recruiter, candidate, and administrator roles.",
  },
] as const;

export function LandingFaq() {
  return (
    <section className={styles.faq} id="faq" aria-labelledby="faq-heading">
      <div className={styles.container}>
        <div className={styles.faqGrid}>
          <h2 id="faq-heading">Frequently asked questions</h2>
          <div className={styles.faqList}>
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<PlusIcon aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

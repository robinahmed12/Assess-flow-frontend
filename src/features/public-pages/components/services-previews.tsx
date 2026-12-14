import type { ReactNode } from "react";
import { CheckIcon, ClockIcon, CodeIcon } from "@phosphor-icons/react/ssr";

import styles from "./product-pages.module.css";

const questions = [
  ["HTTP status codes", "Multiple choice"],
  ["Explain a cache strategy", "Written"],
  ["Count duplicate IDs", "Coding"],
] as const;

function ProductPreview({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className={styles.preview}>
      <figcaption className={styles.previewBar}>
        <strong>{title}</strong>
        <span>Sample data</span>
      </figcaption>
      <div className={styles.previewBody}>{children}</div>
    </figure>
  );
}

export function AssessmentBuilderPreview() {
  return (
    <ProductPreview title="Create Assessment">
      <p className={styles.previewLabel}>Details</p>
      <p className={styles.previewHeading}>Backend Engineer Assessment</p>
      <dl className={styles.previewMetrics}>
        <div><dt>Duration (minutes)</dt><dd>45</dd></div>
        <div><dt>Passing score (points)</dt><dd>70</dd></div>
      </dl>
      <p className={styles.previewLabel}>Selected questions</p>
      <ul className={styles.questionList} role="list">
        {questions.map(([question, type]) => (
          <li key={question}>
            <CheckIcon aria-hidden="true" />
            <span>{question}</span>
            <small>{type}</small>
          </li>
        ))}
      </ul>
    </ProductPreview>
  );
}

export function AssessmentWorkspacePreview() {
  return (
    <ProductPreview title="Assessment workspace">
      <div className={styles.previewBarInline}>
        <p className={styles.previewLabel}>Question 3 of 3</p>
        <span><ClockIcon aria-hidden="true" />24:16 remaining</span>
      </div>
      <p className={styles.previewHeading}>Count duplicate IDs</p>
      <p className={styles.previewNote}>Return the number of distinct IDs that occur more than once.</p>
      <div className={styles.codePreview}>
        <p><CodeIcon aria-hidden="true" /> Code Solution Editor</p>
        <pre><code>{"function countDuplicates(ids) {\n  const seen = new Set();\n  const repeated = new Set();\n  // Add IDs that appear again.\n}"}</code></pre>
      </div>
      <p className={styles.previewSaved}><CheckIcon aria-hidden="true" /> Autosaved</p>
    </ProductPreview>
  );
}

export function AssessmentReviewPreview() {
  return (
    <ProductPreview title="Submission review">
      <p className={styles.previewLabel}>Candidate A · Backend Engineer Assessment</p>
      <p className={styles.previewHeading}>Explain a cache strategy</p>
      <div className={styles.response}>
        <p className={styles.previewLabel}>Candidate response</p>
        <p>Use a read-through cache with a short time-to-live. Invalidate the cache when the source record changes.</p>
      </div>
      <dl className={styles.reviewFields}>
        <div><dt>Score</dt><dd>18 / 20</dd></div>
        <div><dt>Recruiter Feedback</dt><dd>Clear invalidation approach. Explain when you would change the expiration window.</dd></div>
      </dl>
    </ProductPreview>
  );
}

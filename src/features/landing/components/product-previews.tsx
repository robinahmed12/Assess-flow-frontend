import type { ReactNode } from "react";
import {
  CheckIcon, ClockIcon, CodeIcon, FileTextIcon, ListChecksIcon,
} from "@phosphor-icons/react/ssr";

import styles from "./landing.module.css";

function Preview({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className={styles.preview}>
      <figcaption className={styles.previewCaption}>
        <span>{title}</span>
        <span>Sample data</span>
      </figcaption>
      {children}
    </figure>
  );
}

export function BuilderPreview() {
  return (
    <Preview title="Assessment builder">
      <div className={styles.previewBody}>
        <p className={styles.previewContext}>New Assessment</p>
        <p className={styles.previewTitle}>Backend Engineer Assessment</p>
        <dl className={styles.previewMeta}>
          <div><dt>Duration</dt><dd>45 minutes</dd></div>
          <div><dt>Passing score</dt><dd>70 points</dd></div>
        </dl>
        <p className={styles.previewLabel}>Selected questions</p>
        <ul className={styles.questionList}>
          <li><ListChecksIcon aria-hidden="true" /><span>HTTP status codes</span><small>Multiple choice</small></li>
          <li><FileTextIcon aria-hidden="true" /><span>Explain a cache strategy</span><small>Written</small></li>
          <li><CodeIcon aria-hidden="true" /><span>Count duplicate IDs</span><small>Coding</small></li>
        </ul>
      </div>
    </Preview>
  );
}

export function AttemptPreview() {
  return (
    <Preview title="Candidate workspace">
      <div className={styles.previewBody}>
        <div className={styles.previewSplit}>
          <p className={styles.previewContext}>Question 3 of 3</p>
          <p className={styles.previewInline}><ClockIcon aria-hidden="true" /> 24:16 remaining</p>
        </div>
        <p className={styles.previewTitle}>Count duplicate IDs</p>
        <p className={styles.previewDescription}>Return the number of IDs that appear more than once.</p>
        <div className={styles.editor}>
          <p><CodeIcon aria-hidden="true" /> Code Solution Editor</p>
          <pre><code>{"function countDuplicates(ids) {\n  const unique = new Set(ids);\n  // Count repeated IDs\n}"}</code></pre>
        </div>
        <p className={styles.saved}><CheckIcon aria-hidden="true" weight="bold" /> Answer saved</p>
      </div>
    </Preview>
  );
}

export function ReviewPreview() {
  return (
    <Preview title="Submission review">
      <div className={styles.previewBody}>
        <p className={styles.previewContext}>Candidate A</p>
        <p className={styles.previewTitle}>Backend Engineer Assessment</p>
        <div className={styles.reviewRows}>
          <div><span>HTTP status codes</span><small>Auto-scored</small><strong>20 / 20</strong></div>
          <div><span>Explain a cache strategy</span><small>Recruiter review</small><strong>28 / 30</strong></div>
          <div><span>Count duplicate IDs</span><small>Recruiter review</small><strong>38 / 50</strong></div>
        </div>
        <div className={styles.reviewTotal}><span>Total score</span><strong>86 / 100</strong></div>
      </div>
    </Preview>
  );
}

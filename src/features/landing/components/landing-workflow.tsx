import Image from "next/image";

import styles from "./landing.module.css";

const steps = [
  {
    illustration: "workspace",
    title: "Set up your workspace",
    description: "Register your company and verify your account.",
  },
  {
    illustration: "invitations",
    title: "Build and invite",
    description: "Create assessments and send email invitations.",
  },
  {
    illustration: "assessment",
    title: "Candidates take the assessment",
    description: "Candidates complete and submit their timed assessments.",
  },
  {
    illustration: "results",
    title: "Review and finalize",
    description: "Evaluate submissions, finalize scores, and release results.",
  },
] as const;

export function LandingWorkflow() {
  return (
    <section id="how-it-works" className={styles.workflow} aria-labelledby="workflow-heading">
      <div className={styles.container}>
        <header className={styles.workflowIntro}>
          <h2 id="workflow-heading">How it works</h2>
          <p>Set up your company, invite candidates, and share assessment results in four steps.</p>
        </header>

        <ol className={styles.workflowSteps} role="list">
          {steps.map(({ illustration, title, description }, index) => (
            <li className={styles.workflowStep} key={illustration}>
              <Image
                className={styles.workflowIllustration}
                src={`/workflow/${illustration}.svg`}
                width={240}
                height={168}
                alt=""
              />
              <span className={styles.workflowStepNumber} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

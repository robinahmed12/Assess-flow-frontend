import Image from "next/image";

import styles from "./landing.module.css";

const capabilities = [
  {
    illustration: "assessment-builder",
    title: "Assessment Builder",
    description: "Create MCQ, written, and coding assessments.",
  },
  {
    illustration: "question-bank",
    title: "Question Bank",
    description: "Build and reuse your own question library.",
  },
  {
    illustration: "candidate-management",
    title: "Candidate Management",
    description: "Invite candidates and manage participation.",
  },
  {
    illustration: "assessment-workspace",
    title: "Assessment Workspace",
    description: "Provide a focused, timed assessment environment.",
  },
  {
    illustration: "evaluation-scoring",
    title: "Evaluation & Scoring",
    description: "Review responses, assign scores, and provide feedback.",
  },
  {
    illustration: "evaluation-credits",
    title: "Evaluation Credits",
    description: "Manage credits with pay-as-you-go billing.",
  },
] as const;

function CapabilityItem({ illustration, title, description }: (typeof capabilities)[number]) {
  return (
    <li className={styles.capabilityItem}>
      <Image
        className={styles.capabilityArt}
        src={`/capabilities/${illustration}.svg`}
        width={270}
        height={180}
        alt=""
      />
      <h3>{title}</h3>
      <p>{description}</p>
    </li>
  );
}

export function LandingFeatures() {
  return (
    <section className={styles.capabilities} id="features" aria-labelledby="features-heading">
      <div className={styles.container}>
        <header className={styles.capabilityIntro}>
          <p className={styles.eyebrow}>Platform capabilities</p>
          <h2 id="features-heading">Everything you need to assess talent.</h2>
          <p className={styles.capabilitySubtitle}>Purpose-built tools for modern recruitment.</p>
        </header>

        <ul className={styles.capabilityGrid} role="list">
          {capabilities.map((capability) => (
            <CapabilityItem key={capability.illustration} {...capability} />
          ))}
        </ul>
      </div>
    </section>
  );
}

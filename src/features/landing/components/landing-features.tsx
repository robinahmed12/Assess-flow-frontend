import { AttemptPreview, BuilderPreview, ReviewPreview } from "./product-previews";
import styles from "./landing.module.css";

const features = [
  {
    label: "Assessment management",
    title: "Build assessments around the role.",
    description: "Save questions in your company’s problem library and reuse them across openings. Set the time limit and passing score, then publish the assessment and invite candidates by email.",
    Preview: BuilderPreview,
  },
  {
    label: "Candidate experience",
    title: "Give candidates one place to do the work.",
    description: "Candidates take timed assessments with multiple-choice, written, and coding questions. Answers autosave during the attempt, and candidates can revisit questions before submitting.",
    Preview: AttemptPreview,
  },
  {
    label: "Submission review",
    title: "Review the work behind each score.",
    description: "AssessFlow scores multiple-choice answers automatically. Recruiters review written and coding responses, add feedback, and finalize the result for the candidate.",
    Preview: ReviewPreview,
  },
] as const;

export function LandingFeatures() {
  return (
    <section className={styles.features} id="features" aria-labelledby="features-heading">
      <div className={styles.container}>
        <div className={styles.sectionIntro}>
          <h2 id="features-heading">From question bank to candidate results.</h2>
        </div>
        {features.map(({ label, title, description, Preview }) => (
          <article className={styles.feature} key={label}>
            <div className={styles.featureCopy}>
              <p className={styles.eyebrow}>{label}</p>
              <h3>{title}</h3>
              <p className={styles.description}>{description}</p>
            </div>
            <Preview />
          </article>
        ))}
      </div>
    </section>
  );
}

import { AssessFlowMark } from "@/src/shared/components/assessflow-mark";

import styles from "./landing.module.css";

export function PublicBrand() {
  return (
    <span className={styles.brand}>
      <AssessFlowMark size={34} />
      <span>Assess<span className={styles.brandAccent}>Flow</span></span>
    </span>
  );
}

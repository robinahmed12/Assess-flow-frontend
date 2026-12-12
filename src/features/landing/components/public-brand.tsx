import { ChartLineUpIcon } from "@phosphor-icons/react/ssr";

import styles from "./landing.module.css";

export function PublicBrand() {
  return (
    <span className={styles.brand}>
      <span className={styles.brandMark}>
        <ChartLineUpIcon weight="bold" aria-hidden="true" />
      </span>
      <span>Assess<span className={styles.brandAccent}>Flow</span></span>
    </span>
  );
}

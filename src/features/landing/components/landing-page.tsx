import { HomeScrollReset } from "./home-scroll-reset";
import { LandingCta } from "./landing-cta";
import { LandingFaq } from "./landing-faq";
import { LandingFeatures } from "./landing-features";
import { LandingFooter } from "./landing-footer";
import { LandingHeader } from "./landing-header";
import { LandingHero } from "./landing-hero";
import { LandingPricing } from "./landing-pricing";
import { LandingWorkflow } from "./landing-workflow";
import styles from "./landing.module.css";

export function LandingPage() {
  return (
    <>
      <HomeScrollReset />
      <a className={styles.skipLink} href="#main-content">Skip to content</a>
      <LandingHeader />
      <main id="main-content" tabIndex={-1} className={styles.home}>
        <LandingHero />
        <LandingFeatures />
        <LandingWorkflow />
        <LandingPricing />
        <LandingFaq />
        <LandingCta />
      </main>
      <LandingFooter />
    </>
  );
}

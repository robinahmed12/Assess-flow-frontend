import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, PlusIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import { ProductPageCta, ProductPageLayout } from "./product-page-layout";
import styles from "./product-pages.module.css";

const CREDIT_TIERS = [
  { label: "Starter Pack", shortLabel: "Starter", credits: 20, price: "$49", perTest: "$2.45" },
  { label: "Growth Pack", shortLabel: "Growth", credits: 50, price: "$99", perTest: "$1.98", featured: true },
  { label: "Scale Pack", shortLabel: "Scale", credits: 150, price: "$249", perTest: "$1.66" },
] as const;

const INCLUDED_FEATURES = [
  "Reusable company question library",
  "Multiple-choice, written, and coding questions",
  "Email invitations and timed candidate workspace",
  "Automatic multiple-choice scoring",
  "Recruiter scoring and feedback",
] as const;

const PRICING_FAQS = [
  {
    question: "When is an evaluation credit used?",
    answer: "One credit is used when a candidate submits an assessment attempt.",
  },
  {
    question: "Do purchased credits expire?",
    answer: "Purchased credits stay in your company balance until you use them.",
  },
  {
    question: "Do candidates pay to take an assessment?",
    answer: "Candidates can create an account, take assigned assessments, and view their results for free.",
  },
  {
    question: "Can I see the recruiter workspace before buying credits?",
    answer: "The sign-in page provides a recruiter demo account for exploring the assessment and review tools.",
  },
] as const;

function CreditUsage() {
  return (
    <figure className={styles.creditUsage} aria-labelledby="credit-usage-heading">
      <Image src="/capabilities/evaluation-credits.svg" width={270} height={180} alt="" />
      <figcaption id="credit-usage-heading" className={styles.previewLabel}>How credits work</figcaption>
      <div className={styles.creditEquation}>
        <strong>1 credit</strong>
        <ArrowRightIcon aria-hidden="true" />
        <strong>1 candidate assessment evaluation</strong>
      </div>
    </figure>
  );
}

function PackageComparison() {
  return (
    <section className={styles.band} id="compare" aria-labelledby="compare-heading">
      <div className={styles.container}>
        <h2 id="compare-heading" className={styles.sectionHeading}>Compare credit bundles</h2>
        <p className={styles.description}>Each bundle includes the same recruiter tools.</p>
        <table className={styles.comparison}>
          <caption className="sr-only">Credit quantities, unit prices, and recruiter capabilities by bundle</caption>
          <colgroup>
            <col className={styles.comparisonFeature} />
            {CREDIT_TIERS.map((tier) => <col key={tier.label} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Bundle details</th>
              {CREDIT_TIERS.map((tier) => <th scope="col" key={tier.label}>{tier.shortLabel}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Evaluation credits</th>
              {CREDIT_TIERS.map((tier) => <td key={tier.label}>{tier.credits}</td>)}
            </tr>
            <tr>
              <th scope="row">USD per evaluation</th>
              {CREDIT_TIERS.map((tier) => <td key={tier.label}>{tier.perTest}</td>)}
            </tr>
            {INCLUDED_FEATURES.map((feature) => (
              <tr key={feature}>
                <th scope="row">{feature}</th>
                {CREDIT_TIERS.map((tier) => <td key={tier.label}>Included</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function PricingPage() {
  return (
    <ProductPageLayout>
      <section className={styles.hero} aria-labelledby="pricing-heading">
        <div className={styles.container}>
          <div className={styles.split}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>Pricing</p>
              <h1 id="pricing-heading">Pay as you go with evaluation credits.</h1>
              <p className={styles.lead}>
                Recruiters buy credits for candidate assessments. Candidates can register, take their assessments,
                and view their results for free.
              </p>
              <div className={styles.actions}>
                <a href="#credit-bundles" className={styles.primary}>
                  View credit bundles <ArrowRightIcon aria-hidden="true" />
                </a>
                <a href="#compare" className={styles.secondary}>Compare bundles</a>
              </div>
            </div>
            <CreditUsage />
          </div>
        </div>
      </section>

      <section id="credit-bundles" className={styles.bundleSection} aria-labelledby="bundles-heading">
        <div className={styles.container}>
          <h2 id="bundles-heading" className={styles.sectionHeading}>Recruiter credit bundles</h2>
          <p className={styles.description}>
            Public prices are shown in USD. Confirm the available packages and final total in recruiter billing before purchase.
          </p>
          <div className={styles.packages}>
            {CREDIT_TIERS.map((tier) => (
              <article className={styles.package} key={tier.label} data-featured={"featured" in tier ? "true" : undefined}>
                <h3>{tier.label}</h3>
                <p className={styles.price}>{tier.price} <span>USD</span></p>
                <p className={styles.creditQuantity}>{tier.credits} evaluation credits</p>
                <p className={styles.unitPrice}>{tier.perTest} per completed evaluation</p>
                <Link href={ROUTES.registerRecruiter} className={"featured" in tier ? styles.primary : styles.secondary}>
                  Register your company
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PackageComparison />

      <section className={styles.section} aria-labelledby="billing-faq-heading">
        <div className={styles.container}>
          <div className={styles.faqLayout}>
            <h2 id="billing-faq-heading" className={styles.sectionHeading}>Billing questions</h2>
            <div className={styles.faq}>
              {PRICING_FAQS.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}<PlusIcon aria-hidden="true" /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ProductPageCta
        title="Have questions about credits?"
        description="Talk to us about the assessments your team plans to run."
        primary={{ href: ROUTES.contact, label: "Contact us" }}
        secondary={{ href: ROUTES.registerRecruiter, label: "Register your company" }}
      />
    </ProductPageLayout>
  );
}

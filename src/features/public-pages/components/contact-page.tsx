import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, EnvelopeSimpleIcon, PlayCircleIcon } from "@phosphor-icons/react/ssr";

import { ROUTES } from "@/src/config/routes";

import { ContactInquiryForm } from "./contact-inquiry-form";
import { ProductPageLayout } from "./product-page-layout";
import styles from "./contact.module.css";

const salesEmail = "sales@assessflow.io";

export function ContactPage() {
  return (
    <ProductPageLayout>
      <div className={styles.layout}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Contact AssessFlow</p>
          <h1>Let’s talk about your hiring needs.</h1>
          <p className={styles.lead}>
            Ask about technical assessments, evaluation credits, or how AssessFlow fits your recruitment process.
          </p>
        </header>

        <ContactInquiryForm email={salesEmail} />

        <aside className={styles.contact} aria-labelledby="contact-options">
          <h2 id="contact-options">Other ways to get started</h2>
          <ul className={styles.channels}>
            <li>
              <EnvelopeSimpleIcon size={22} aria-hidden="true" />
              <div>
                <p>Email sales</p>
                <a href={`mailto:${salesEmail}`}>{salesEmail}</a>
              </div>
            </li>
            <li>
              <PlayCircleIcon size={22} aria-hidden="true" />
              <div>
                <p>See the product for yourself</p>
                <Link href={ROUTES.login}>Try a demo from sign-in <ArrowRightIcon size={16} aria-hidden="true" /></Link>
              </div>
            </li>
          </ul>
          <figure className={styles.illustration}>
            <Image src="/workflow/invitations.svg" width={530} height={371} alt="" />
          </figure>
        </aside>
      </div>
    </ProductPageLayout>
  );
}

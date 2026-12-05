import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Terms"
      title="Terms of use"
      description="The basic terms for browsing and using the Gulime demonstration marketplace."
    >
      <InfoSection title="Important demo notice">
        <p>
          This is original draft language for the current demo, not legal advice
          or a final customer agreement. Gulime is not accepting purchases.
          Before a public launch, the business details, applicable law, and
          consumer terms must be confirmed and reviewed by counsel.
        </p>
      </InfoSection>
      <InfoSection title="Using the site and your account">
        <p>
          You may browse the catalog and use features made available on this
          site for lawful, personal evaluation. Keep your account credentials
          private and notify Gulime if you believe someone else has accessed
          your account. You are responsible for activity performed through
          your account, subject to rights that cannot be limited by law.
        </p>
      </InfoSection>
      <InfoSection title="Product information and transactions">
        <p>
          Product names, descriptions, prices, inventory, ratings, and images
          may be sample or demonstration content and can change without notice.
          They are not a promise of availability or an offer to sell. Gulime
          currently has no active checkout, payment, order fulfillment,
          shipping, returns, or refunds.
        </p>
      </InfoSection>
      <InfoSection title="Gulime Premium">
        <p>
          The current Premium flow is a demo feature. It may activate a
          30-day membership and display discounts on selected demonstration
          products. No fee is charged and no automatic renewal is set up.
          These benefits do not apply to a real purchase.
        </p>
      </InfoSection>
      <InfoSection title="Acceptable use">
        <p>
          Do not use the site to break the law, interfere with its operation,
          bypass access controls, access another person’s account or data,
          transmit malicious code, or submit content that violates another
          person’s rights. Gulime may restrict access when reasonably needed
          to protect the site and its users.
        </p>
      </InfoSection>
      <InfoSection title="Content and third-party services">
        <p>
          Gulime and its licensors retain rights in the site’s software,
          branding, design, and original content. Product names, trademarks,
          and materials belonging to others remain with their respective
          owners. The site relies on third-party services, including Supabase,
          which are subject to their own terms.
        </p>
      </InfoSection>
      <InfoSection title="Availability and disclaimers">
        <p>
          The demo may change, be interrupted, or become unavailable. It is
          provided for evaluation and without a promise that every feature or
          item of information will be error-free. Any final warranty and
          liability terms must be reviewed for the laws that apply. Nothing in
          this draft is intended to waive a right that cannot legally be
          waived.
        </p>
      </InfoSection>
      <InfoSection title="Changes and questions">
        <p>
          This draft may change as Gulime develops. The version posted on this
          page is the current demo text; it is not a substitute for a complete
          agreement. For questions, use the{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/contact">
            Contact Us form
          </Link>
          . Messages are saved, but email notifications and replies are not
          configured.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

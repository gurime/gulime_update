import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="Privacy notice"
      description="How information is handled when you browse and use the current Gulime demo."
    >
      <InfoSection title="Important demo notice">
        <p>
          This is original, plain-language draft content for the demo, not
          legal advice or a final privacy policy. Before Gulime launches to
          customers, the business details, jurisdictions, retention periods,
          and applicable privacy rights must be confirmed and this notice
          reviewed by counsel.
        </p>
      </InfoSection>
      <InfoSection title="Information we may collect">
        <p>
          Depending on the features you use, Gulime may process account and
          profile details, cart and saved-item data, newsletter email
          addresses, and contact form submissions. A contact submission
          includes your name, email address, subject, message, and submission
          time. The catalog also contains product information.
        </p>
        <p>
          Do not include passwords, payment card details, government
          identifiers, health information, or other sensitive data in a
          message. Checkout and payment processing are not configured, and you
          should not provide payment information to this demo.
        </p>
      </InfoSection>
      <InfoSection title="How we use information">
        <p>
          Information supports the features you choose to use, including
          account and cart functionality, recording newsletter signups, and
          saving contact messages for review. Newsletter delivery and contact
          email notifications are not connected, so submitting a form does not
          guarantee a follow-up.
        </p>
      </InfoSection>
      <InfoSection title="Storage and service providers">
        <p>
          Gulime uses Supabase for database and authentication services.
          Information submitted to the site is stored in the Supabase project
          configured by the operator and may be accessible to authorized
          project administrators. Supabase processes information to provide
          those services under its own terms and privacy documentation.
        </p>
        <p>
          This demo does not accept purchases, use a checkout or payment
          processor, or send newsletter email. We do not sell contact form
          submissions.
        </p>
      </InfoSection>
      <InfoSection title="Retention and your choices">
        <p>
          Contact messages and newsletter records remain in the configured
          database until an authorized project administrator removes them; an
          automatic deletion schedule has not been configured. Account
          information can be edited in the{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/account">
            Account page
          </Link>
          . The demo does not yet provide self-service account deletion or
          automated access/deletion request handling.
        </p>
        <p>
          You may use the{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/contact">
            Contact Us form
          </Link>{" "}
          to submit a privacy request. Messages are saved, but email alerts
          and a response workflow are not active.
        </p>
      </InfoSection>
      <InfoSection title="Security and updates">
        <p>
          Database access controls limit public contact-form access to
          submitting messages; public visitors cannot read submissions through
          that form. No internet service can promise perfect security. This
          notice may be updated as features change, and the latest draft will
          appear here.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

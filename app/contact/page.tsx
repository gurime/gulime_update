import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";
import ContactForm from "../Components/ContactForm";

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Customer service"
      title="Contact Gulime"
      description="Send a message to the Gulime team. Your submission is saved in our configured Supabase project."
    >
      <InfoSection title="Send us a message">
        <ContactForm />
      </InfoSection>
      <InfoSection title="Looking for help with a feature?">
        <p>
          Browse the <Link className="font-semibold text-emerald-800 underline" href="/help">Help Center</Link> or the{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/help/faq">frequently asked questions</Link> for current feature information.
        </p>
      </InfoSection>
      <InfoSection title="A note about replies">
        <p>
          Messages are stored for review, but email notifications and a reply
          workflow are not configured yet. A response is not guaranteed. Please
          don’t include passwords, payment details, or sensitive personal
          information.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

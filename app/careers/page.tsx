import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function CareersPage() {
  return (
    <InfoPage
      eyebrow="Careers"
      title="Help shape what comes next"
      description="We’re building Gulime one thoughtful step at a time."
    >
      <InfoSection title="No open roles right now">
        <p>
          Gulime is an early-stage demo, and we are not accepting job
          applications through this site yet. We’ll update this page when
          opportunities and an application process are available.
        </p>
        <p>
          In the meantime, you can learn{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/about">
            about Gulime
          </Link>{" "}
          or return to the <Link className="font-semibold text-emerald-800 underline" href="/">marketplace</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function SellPage() {
  return (
    <InfoPage
      eyebrow="Marketplace"
      title="Sell on Gulime"
      description="We’re working toward a marketplace where sellers can reach shoppers across a range of categories."
    >
      <InfoSection title="Seller onboarding is coming later">
        <p>
          Seller registration, product listings, and seller dashboards are not
          connected yet. This page is an introduction, not an application or
          promise of seller access.
        </p>
        <p>
          You can explore the current{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/">
            product marketplace
          </Link>{" "}
          or read <Link className="font-semibold text-emerald-800 underline" href="/about">about Gulime</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

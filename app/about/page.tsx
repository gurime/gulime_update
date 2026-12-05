import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About Gulime"
      title="A marketplace for the things you love"
      description="Gulime brings products from a range of categories together in one place, making it easier to discover your next great find."
    >
      <InfoSection title="A growing marketplace">
        <p>
          From everyday essentials to bigger finds, Gulime is being built as a
          place to explore products across categories. The current experience is
          an early demo focused on browsing, product details, and a shopping
          cart.
        </p>
      </InfoSection>
      <InfoSection title="What is available today">
        <p>
          Browse the marketplace, view product information, and explore{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/premium">
            Gulime Premium
          </Link>
          . Checkout, purchases, and seller onboarding are not active yet.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

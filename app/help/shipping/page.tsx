import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function ShippingPage() {
  return (
    <InfoPage
      eyebrow="Orders and returns"
      title="Shipping and delivery"
      description="Delivery options and estimates will be published when Gulime fulfillment is ready."
    >
      <InfoSection title="Shipping is not configured yet">
        <p>
          Gulime is currently a product-browsing demo. It does not accept
          purchases or dispatch packages, so delivery areas, shipping costs,
          and arrival dates are not available.
        </p>
        <p>
          For the latest feature status, visit the{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/help">
            Help Center
          </Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

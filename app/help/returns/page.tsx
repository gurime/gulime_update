import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function ReturnsPage() {
  return (
    <InfoPage
      eyebrow="Orders and returns"
      title="Returns and refunds"
      description="Gulime has not started processing purchases, returns, or refunds."
    >
      <InfoSection title="Returns are not available in this demo">
        <p>
          Checkout is not active, so the demo cannot create an order or accept a
          return. No return window, refund timeline, or shipping label is being
          offered yet.
        </p>
        <p>
          When purchases become available, this page will explain the complete
          returns process. For other current features, see our{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/help/faq">
            frequently asked questions
          </Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

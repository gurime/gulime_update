import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function OrdersPage() {
  return (
    <InfoPage
      eyebrow="Orders and returns"
      title="Track an order"
      description="Order tracking will be available when Gulime checkout and fulfillment are connected."
    >
      <InfoSection title="No demo orders are being shipped">
        <p>
          You can browse products and add them to your cart, but checkout is not
          configured and no purchases or shipments are created. There is
          currently no tracking number or order lookup to provide.
        </p>
        <p>
          Until ordering is available, you can continue browsing the{" "}
          <Link className="font-semibold text-emerald-800 underline" href="/">
            Gulime marketplace
          </Link>{" "}
          or visit the <Link className="font-semibold text-emerald-800 underline" href="/help/faq">FAQ</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

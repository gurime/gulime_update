import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function ShippingPage() {
return (
<InfoPage
eyebrow="Orders and returns"
title="Shipping and delivery"
description="Delivery options will be available when Gulime fulfillment is configured."
>
<InfoSection title="Shipping is not configured yet">
<p>
Gulime does not currently accept
purchases or dispatch packages, so delivery areas, shipping costs,
and actual arrival dates are not available. Product pages may show
estimated delivery information for eligible non-vehicle products;
these dates are not shipping guarantees.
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

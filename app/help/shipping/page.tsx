import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function ShippingPage() {
return (
<InfoPage
eyebrow="Orders and returns"
title="Shipping and delivery"
description="Product pages may show demo delivery estimates. Actual delivery options will be published when Gulime fulfillment is ready."
>
<InfoSection title="Shipping is not configured yet">
<p>
Gulime is currently a product-browsing demo. It does not accept
purchases or dispatch packages, so delivery areas, shipping costs,
and actual arrival dates are not available. Product pages may show
illustrative delivery estimates, including a Premium estimate for
eligible non-vehicle products; these are not shipping guarantees.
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

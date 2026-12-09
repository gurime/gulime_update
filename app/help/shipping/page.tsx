import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function ShippingPage() {
return (
<InfoPage
eyebrow="Orders and returns"
title="Shipping and delivery"
description="Review the delivery options shown in Gulime's demo checkout."
>
<InfoSection title="Demo delivery estimates">
<p>
Checkout creates sample orders only. Gulime does not collect payment,
dispatch packages, or provide real carrier tracking. The delivery
estimates and fees below are examples for the demo experience, not a
shipping promise.
</p>
<ul className="list-disc space-y-2 pl-5">
<li>Standard parcel delivery: estimated 5–8 days; $7.99, or complimentary for Premium members.</li>
<li>Express parcel delivery: estimated 2–3 days; $19.99. Premium does not waive the express upgrade.</li>
<li>Vehicle delivery: estimated 3–6 weeks; $499, waived for Premium members. A delivery appointment would be arranged.</li>
</ul>
<p>Taxes are not calculated in demo checkout. Vehicles in a mixed order can arrive separately from parcel items.</p>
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

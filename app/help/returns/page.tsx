import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function ReturnsPage() {
return (
<InfoPage
eyebrow="Orders and returns"
title="Returns and refunds"
description="Demo orders are saved for the website experience only."
>
<InfoSection title="No real purchases are processed">
<p>
Checkout can create a demo order, but it does not collect payment or
dispatch products. Since no real purchase or shipment takes place,
returns, refunds, and shipping labels are not available.
</p>
<p>
For delivery estimates and demo-order details, see{" "}
<Link className="font-semibold text-emerald-800 underline" href="/help/shipping">
shipping and delivery
</Link>
{" "}or{" "}
<Link className="font-semibold text-emerald-800 underline" href="/help/orders">
order tracking
</Link>. For other features, see our{" "}
<Link className="font-semibold text-emerald-800 underline" href="/help/faq">
frequently asked questions
</Link>.
</p>
</InfoSection>
</InfoPage>
);
}

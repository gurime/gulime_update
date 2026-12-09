import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

export default function OrdersPage() {
return (
<InfoPage
eyebrow="Orders and returns"
title="Track an order"
description="Review demo orders and their estimated delivery progress."
>
<InfoSection title="Demo order tracking">
<p>
Signed-in customers can place a demo order from checkout and view it
under Account → Orders. These orders are saved for the website
experience only: no payment is collected, products are not dispatched,
and carrier tracking is not available.
</p>
<p>Vehicle delivery estimates are longer (typically 3–6 weeks). Parcel items in a mixed order may arrive earlier.</p>
<p>
Continue browsing the{" "}
<Link className="font-semibold text-emerald-800 underline" href="/">
Gulime marketplace
</Link>{" "}
or visit the <Link className="font-semibold text-emerald-800 underline" href="/help/faq">FAQ</Link>.
</p>
</InfoSection>
</InfoPage>
);
}

import Link from "next/link";
import InfoPage, { InfoLinkCard, InfoSection } from "../Components/InfoPage";

const helpTopics = [
{
href: "/help/orders",
title: "Orders and tracking",
description:
"Learn what to expect from order tracking while Gulime checkout is being built.",
},
{
href: "/help/returns",
title: "Returns and refunds",
description:
"See the current demo status of returns and refunds.",
},
{
href: "/help/shipping",
title: "Shipping and delivery",
description:
"Find out what delivery information is available in the demo.",
},
{
href: "/help/faq",
title: "Frequently asked questions",
description: "Quick answers about accounts, the cart, and Gulime Premium.",
},
];

export default function HelpPage() {
return (
<InfoPage
eyebrow="Customer service"
title="How can we help?"
description="Browse help topics and find out which Gulime features are ready to use in this demo."
>
<div className="grid gap-4 sm:grid-cols-2">
{helpTopics.map((topic) => (
<InfoLinkCard key={topic.href} {...topic} />
))}
</div>
<InfoSection title="Need something else?">
<p>
Visit our <Link className="font-semibold text-emerald-800 underline" href="/contact">Contact Us</Link> page for current support information.
</p>
</InfoSection>
</InfoPage>
);
}

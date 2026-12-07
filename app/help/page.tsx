import Link from "next/link";
import InfoPage, {
InfoLinkCard,
InfoSection,
} from "../Components/InfoPage";

const helpTopics = [
{
href: "/help/orders",
title: "Orders & Tracking",
description:
"Learn about order placement, order status, and tracking information. Checkout and order fulfillment are not yet available in this demo.",
},
{
href: "/help/returns",
title: "Returns & Refunds",
description:
"Find information about return policies, refund procedures, and the current status of these features.",
},
{
href: "/help/shipping",
title: "Shipping & Delivery",
description:
"Explore shipping information and learn what to expect when delivery features become available.",
},
{
href: "/help/faq",
title: "Frequently Asked Questions",
description:
"Get answers to common questions about Gulime accounts, shopping carts, Premium membership, and website features.",
},
];

export default function HelpPage() {
return (
<InfoPage
eyebrow="Customer Support"
title="How can we help?"
description="Welcome to the Gulime Help Center. Find helpful information, explore frequently asked questions, and learn more about the features available throughout our marketplace."
>
<InfoSection title="Browse Help Topics">
<p>
Choose a topic below to find information about
Gulime's website features, account functionality,
and marketplace services. Our help resources are
designed to make navigating Gulime easier.
</p>
<div className="grid gap-4 sm:grid-cols-2">
{helpTopics.map((topic) => (
<InfoLinkCard key={topic.href} {...topic} />
))}
</div>
</InfoSection>

<InfoSection title="About the Gulime Marketplace">
<p>
Gulime is currently operating as a demonstration
marketplace. Some features, including checkout,
order processing, shipping, and refunds, are
not yet active.
</p>
<p>
Our help articles explain which features are
currently available and which are still under
development.
</p>
</InfoSection>

<InfoSection title="Still Need Assistance?">
<p>
Can't find the information you're looking for?
Visit our{" "}
<Link
className="font-semibold text-emerald-800 underline"
href="/contact"
>
Contact Us
</Link>{" "}
page to submit a question, report an issue, or
share feedback about your experience with Gulime.
</p>
<p>
Contact submissions are saved in our configured
Supabase project. Please note that automated
email notifications and customer support
responses are not currently configured.
</p>
</InfoSection>
</InfoPage>
);
}
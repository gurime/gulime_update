import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function AboutPage() {
return (


<InfoPage
eyebrow="About Gulime"
title="A marketplace for the things you love"
description="Discover interesting products, explore new finds, and find things you'll love—all in one convenient destination."
>
<InfoSection title="Welcome to Gulime">
<p>
Gulime brings products from a variety of categories together
in one convenient destination. Our goal is to make discovering
products and exploring new finds simple, enjoyable, and
convenient.
</p>
</InfoSection>

<InfoSection title="What is Gulime?">
<p>
Gulime is a platform designed to help you discover and explore
products across various categories. Whether you're looking for
everyday essentials or something completely new, we're making
it easier to find products that interest you.
</p>
</InfoSection>

<InfoSection title="A growing e-commerce marketplace">
<p>
At Gulime, we believe discovering great products should be
simple and enjoyable. We're building a marketplace centered
around product discovery, convenience, and a better browsing
experience.
</p>
</InfoSection>

<InfoSection title="What you can explore today">
<p>
Browse products, explore categories, view product details,
and save your favorite finds for later. You can also learn
more about{" "}
<Link
className="font-semibold text-emerald-800 underline"
href="/premium"
>
Gulime Premium
</Link>
{" "}and what it has to offer.
</p>
<p>
Gulime is currently in its early stages. Browsing and product
discovery are available, while checkout, purchases, and seller
registration are not yet active.
</p>
</InfoSection>

<InfoSection title="Our vision">
<p>
We want Gulime to become a destination where discovering
something new is just as enjoyable as finding exactly what
you're looking for.
</p>
</InfoSection>
</InfoPage>


);
}

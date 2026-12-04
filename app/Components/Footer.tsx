import Image from "next/image";
import Link from "next/link";
import NewsletterSignup from "./NewsletterSignup";

const footerGroups = [
{
title: "Customer Service",
links: [
{ label: "Help Center", href: "/help" },
{ label: "Contact Us", href: "/contact" },
{ label: "Track an Order", href: "/help/orders" },
{ label: "Returns & Refunds", href: "/help/returns" },
{ label: "Shipping & Delivery", href: "/help/shipping" },
],
},
{
title: "About Gulime",
links: [
{ label: "Our Story", href: "/about" },
{ label: "Gulime Premium", href: "/premium" },
{ label: "Careers", href: "/careers" },
{ label: "Sell on Gulime", href: "/sell" },
{ label: "Privacy", href: "/privacy" },
{ label: "Terms", href: "/terms" },
],
},
];

export default function Footer() {
return (
<footer className="bg-[#073b32] text-white">
<section className="bg-[#0b5144]">
<div className="mx-auto grid max-w-7xl gap-5 px-6 py-8 sm:py-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-12">
<div>
<p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
The Gulime list
</p>
<h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
Good finds, straight to your inbox.
</h2>
<p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
Sign up for occasional product news, new arrivals, and store updates.
</p>
</div>
<NewsletterSignup />
</div>
</section>

<div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
<div>
<Link href="/" aria-label="Gulime home" className="inline-block">
<Image
src="/images/Gulime_logo.png"
alt="Gulime"
width={996}
height={237}
className="h-auto w-40"
/>
</Link>
<p className="mt-4 max-w-xs text-sm leading-6 text-white/70">
Discover more of what you love, all in one marketplace.
</p>
</div>

{footerGroups.map((group) => (
<nav key={group.title} aria-label={group.title}>
<h2 className="mb-4 text-base font-bold">{group.title}</h2>
<ul className="space-y-2.5">
{group.links.map((link) => (
<li key={link.href}>
<Link
href={link.href}
className="text-sm text-white/70 transition hover:text-emerald-300"
>
{link.label}
</Link>
</li>
))}
</ul>
</nav>
))}
</div>

<div className="border-t border-white/15 px-6 py-5 text-center text-xs text-white/60">
© Gulime. All rights reserved.
</div>
</footer>
);
}

import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";
import ContactForm from "../Components/ContactForm";

export default function SellOnGulimePage() {
return (
<InfoPage
eyebrow="Gulime Marketplace"
title="Grow your business. Reach more shoppers."
description="Your products deserve a place to be discovered. Gulime is building a marketplace that brings sellers and shoppers together across a variety of categories."
>
{/* Promotional banner */}
<section className="overflow-hidden rounded-2xl bg-[#102D24] p-6 text-white sm:p-8">
<div className="max-w-2xl">
<span className="inline-flex rounded-full bg-emerald-900 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
Gulime Marketplace
</span>

<h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
Your products deserve to be discovered.
</h2>

<p className="mt-4 max-w-xl text-sm leading-7 text-emerald-100 sm:text-base">
We're building a marketplace designed to help
businesses and independent sellers showcase
their products and connect with shoppers.
</p>

<div className="mt-6 rounded-xl bg-[#D9F3E4] p-4 text-[#14532D]">
<p className="font-semibold">Seller onboarding is coming soon</p>
<p className="mt-1 text-sm leading-6">
Seller registration and storefront tools are
currently in development. Get in touch if
you're interested in selling on Gulime.
</p>
</div>
</div>
</section>

{/* Seller benefits */}
<InfoSection title="Why sell on Gulime?">
<div className="grid gap-5 sm:grid-cols-3">
<div className="rounded-xl border border-slate-200 p-5">
<h3 className="font-semibold text-slate-900">
Showcase your products
</h3>
<p className="mt-2 text-sm leading-6 text-slate-600">
Give shoppers a place to discover the products
you offer.
</p>
</div>

<div className="rounded-xl border border-slate-200 p-5">
<h3 className="font-semibold text-slate-900">
Reach new shoppers
</h3>
<p className="mt-2 text-sm leading-6 text-slate-600">
Connect your products with people exploring
the Gulime marketplace.
</p>
</div>

<div className="rounded-xl border border-slate-200 p-5">
<h3 className="font-semibold text-slate-900">
Build your storefront
</h3>
<p className="mt-2 text-sm leading-6 text-slate-600">
Future seller tools are planned to help manage
your products and storefront.
</p>
</div>
</div>
</InfoSection>

{/* Seller interest form */}
<InfoSection title="Interested in selling on Gulime?">
<p>
We'd love to hear from businesses and independent
sellers interested in joining the Gulime marketplace.
Send us a message and let us know what you'd like
to sell.
</p>

<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
<ContactForm />
</div>

<p className="mt-4 text-sm text-slate-500">
Please note: This is an expression of interest,
not a seller application or guarantee of acceptance.
Seller onboarding is not yet open.
</p>
</InfoSection>

{/* Marketplace links */}
<InfoSection title="Explore Gulime">
<p>
While we're developing the seller experience,
explore the current product marketplace or learn
more about what we're building.
</p>

<p>
<Link
className="font-semibold text-emerald-800 underline"
href="/"
>
Explore the marketplace
</Link>
{" "}or{" "}
<Link
className="font-semibold text-emerald-800 underline"
href="/about"
>
learn more about Gulime
</Link>.
</p>
</InfoSection>
</InfoPage>
);
}

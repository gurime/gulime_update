import Image from "next/image";
import { Check, Sparkles, Tag } from "lucide-react";
import PremiumMembershipAction from "../Components/PremiumMembershipAction";

const memberOffers = [
{
name: "Wireless Over-Ear Headphones",
discount: "10% Gulime Premium savings",
},
{
name: "Everyday Training Shoes",
discount: "10% Gulime Premium savings",
},
{
name: "Tesla Model 3 Long Range",
discount: "10% Gulime Premium savings",
},
];

export default function PremiumPage() {
return (
<div className="min-h-full bg-[#f7f8f5]">
<section className="bg-[#073b32] text-white">
<div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
<div>
<span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-emerald-500 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100">
<Sparkles aria-hidden="true" className="size-4" />
Member savings
</span>
<Image
src="/images/GPremium.png"
alt="Gulime Premium"
width={363}
height={100}
className="mt-6 h-auto w-64 max-w-full"
/>
<h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
More value on the finds you love.
</h1>
<p className="mt-5 max-w-xl text-base leading-7 text-white/75">
Gulime Premium members get special pricing on selected products and free standard shipping in demo checkout.
</p>
<PremiumMembershipAction />
</div>

<div className="rounded-3xl border border-white/10 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
<div className="flex items-center gap-3">
<span className="grid size-11 place-items-center rounded-full bg-emerald-500 text-emerald-100">
<Tag aria-hidden="true" className="size-5" />
</span>
<div>
<h2 className="font-semibold">Current Gulime Premium offers</h2>
<p className="text-sm text-slate-600">Special pricing on selected products</p>
</div>
</div>
<ul className="mt-6 divide-y divide-slate-100">
{memberOffers.map((offer) => (
<li
key={offer.name}
className="flex items-center justify-between gap-4 py-4"
>
<span className="text-sm font-medium text-slate-800">{offer.name}</span>
<span className="shrink-0 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-emerald-100">
{offer.discount}
</span>
</li>
))}
</ul>
<p className="mt-2 text-xs leading-5 text-slate-500">
The Tesla Model 3 Long Range.
</p>
</div>
</div>
</section>

<section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
<div className="grid gap-5 md:grid-cols-3">
{[
"Special pricing on products marked with the Gulime Premium badge.",
"Premium savings are shown in your cart when your membership is active.",
"Free standard shipping and waived vehicle delivery fees are available in demo checkout for active members. Express upgrades are not included.",
"More eligible products can be added as the catalog grows.",
].map((benefit) => (
<div
key={benefit}
className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5"
>
<Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-700" />
<p className="text-sm leading-6 text-slate-700">{benefit}</p>
</div>
))}
</div>
<p className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
The membership is free for 30 days. Activate it from your account;
there is no payment or automatic renewal. Shipping benefits are demo
estimates only; Gulime does not dispatch orders.
</p>
</section>
</div>
);
}

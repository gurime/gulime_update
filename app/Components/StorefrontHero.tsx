"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
ArrowLeft,
ArrowRight,
Heart,
ShoppingBag,
Sparkles,
type LucideIcon,
} from "lucide-react";

type SpotlightProduct = {
name: string;
slug: string;
description: string | null;
image_url: string | null;
};

type HeroSlide = {
eyebrow: string;
title: string;
description: string;
href: string;
action: string;
icon: LucideIcon;
product: SpotlightProduct | null;
artwork: string;
};

export default function StorefrontHero({
featuredProduct,
popularProduct,
}: {
featuredProduct: SpotlightProduct | null;
popularProduct: SpotlightProduct | null;
}) {
const [activeSlide, setActiveSlide] = useState(0);
const slides: HeroSlide[] = [
{
eyebrow: "The Gulime collection",
title: "Find a little more of what you love.",
description:
"Explore a growing range of products, save your favorites, and enjoy a more thoughtful way to browse.",
href: "/#products",
action: "Browse all products",
icon: ShoppingBag,
product: null,
artwork: "from-emerald-100 via-teal-100 to-amber-100",
},
{
eyebrow: "Featured products",
title: featuredProduct?.name ?? "A few finds worth a closer look.",
description:
featuredProduct?.description ??
"Explore a handpicked collection of products selected for the Gulime storefront.",
href: featuredProduct ? `/products/${featuredProduct.slug}` : "/featured",
action: "View Product",
icon: Sparkles,
product: featuredProduct,
artwork: "from-emerald-100 via-lime-100 to-yellow-100",
},
{
eyebrow: "Popular products",
title: popularProduct?.name ?? "See what stands out.",
description:
popularProduct?.description ??
"Browse the products highlighted in Gulime's popular collection.",
href: popularProduct ? `/products/${popularProduct.slug}` : "/popular",
action: "View Product",
icon: Heart,
product: popularProduct,
artwork: "from-rose-100 via-orange-100 to-amber-100",
},
];
const slide = slides[activeSlide];
const Icon = slide.icon;

const showPrevious = () => {
setActiveSlide((current) => (current - 1 + slides.length) % slides.length);
};
const showNext = () => {
setActiveSlide((current) => (current + 1) % slides.length);
};

return (
<section
aria-label="Gulime highlights"
aria-roledescription="carousel"
role="region"
className="relative isolate overflow-hidden bg-[#073b32] text-white"
>
<div
aria-hidden="true"
className="pointer-events-none absolute -right-32 -top-40 size-120 rounded-full bg-emerald-400/15 blur-3xl"
/>
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
<div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
<div
key={slide.eyebrow}
aria-live="polite"
aria-atomic="true"
role="group"
aria-label={`Highlight ${activeSlide + 1} of ${slides.length}`}
aria-roledescription="slide"
className="max-w-2xl"
>
<span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100">
<Icon aria-hidden="true" className="size-4" />
{slide.eyebrow}
</span>
<h1 className="mt-5 line-clamp-2 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
{slide.title}
</h1>
<p className="mt-4 line-clamp-3 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
{slide.description}
</p>
<Link
href={slide.href}
className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#20c979] px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
{slide.action}
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</div>

<div
key={`${slide.eyebrow}-art`}
className={`relative min-h-64 overflow-hidden rounded-3xl bg-linear-to-br ${slide.artwork} shadow-2xl sm:min-h-80`}
>
{slide.product?.image_url ? (
<Image
src={slide.product.image_url}
alt={slide.product.name}
fill
unoptimized
sizes="(max-width: 1024px) 100vw, 45vw"
className="object-cover"
/>
) : (
<>
<div
aria-hidden="true"
className="absolute -right-10 -top-16 size-64 rounded-full border-32 border-white/35"
/>
<div
aria-hidden="true"
className="absolute -bottom-24 -left-10 size-72 rounded-full bg-white/35 blur-2xl"
/>
<div className="absolute inset-0 grid place-items-center">
<div className="grid size-32 place-items-center rounded-4xl border border-white/60 bg-white/55 text-emerald-900 shadow-xl backdrop-blur-sm sm:size-40">
<Icon aria-hidden="true" className="size-16 sm:size-20" />
</div>
</div>
</>
)}
<div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-slate-950/75 to-transparent p-5 pt-16 sm:p-7 sm:pt-20">
<p className="text-xs font-semibold uppercase tracking-wider text-white/75">
{slide.product ? "Gulime pick" : "Discover something Amazing"}
</p>
<p className="mt-1 text-lg font-bold text-white sm:text-xl">
{slide.product?.name ?? "Browse the Gulime collection"}
</p>
</div>
</div>
</div>

<div className="mt-7 flex items-center justify-between gap-4">
<div role="group" aria-label="Choose a highlight" className="flex items-center gap-2">
{slides.map((item, index) => (
<button
key={item.eyebrow}
type="button"
aria-label={`Show ${item.eyebrow}`}
aria-current={index === activeSlide ? "true" : undefined}
onClick={() => setActiveSlide(index)}
className={`h-2.5 rounded-full transition-all ${
index === activeSlide
? "w-8 bg-[#38df91]"
: "w-2.5 bg-white/40 hover:bg-white/70"
}`}
/>
))}
</div>

<div className="flex gap-2">
<button
type="button"
aria-label="Previous highlight"
onClick={showPrevious}
className="grid size-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
>
<ArrowLeft aria-hidden="true" className="size-4" />
</button>
<button
type="button"
aria-label="Next highlight"
onClick={showNext}
className="grid size-10 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
>
<ArrowRight aria-hidden="true" className="size-4" />
</button>
</div>
</div>
</div>
</section>
);
}

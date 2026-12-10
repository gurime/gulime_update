import Link from "next/link";
import {
ArrowRight,
Car,
Crown,
Heart,
Info,
ShoppingBag,
Sparkles,
Truck,
} from "lucide-react";

export default function AboutPage() {
return (
<main className="min-h-screen bg-slate-50">
<section className="relative overflow-hidden bg-linear-to-br from-emerald-700 via-emerald-600 to-teal-600">
<div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />

<div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-20">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<ShoppingBag aria-hidden="true" className="h-4 w-4" />
About Gulime
</div>

<h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
A marketplace made for discovery
</h1>

<p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50/90">
From everyday finds to thoughtfully configured vehicles, Gulime
brings product discovery and the details of shopping together.
</p>
</div>
</section>

<section className="mx-auto max-w-6xl space-y-8 px-6 py-12 sm:py-16">
<div className="mx-auto max-w-4xl space-y-8">
<section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Sparkles aria-hidden="true" className="h-6 w-6" />
</div>

<h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
The idea behind Gulime
</h2>

<p className="mt-4 text-base leading-8 text-slate-600">
Gulime is an independent e-commerce project built around a
simple idea: shopping should be easy to explore and pleasant to
use. It brings a multi-category catalog together with the details
that make a storefront feel complete—from product pages and saved
favorites to checkout and order history.
</p>
</section>

<section>
<div className="mb-5">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Made to explore
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
More than browsing
</h2>
</div>

<div className="grid gap-5 sm:grid-cols-2">
<article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<ShoppingBag aria-hidden="true" className="h-5 w-5" />
</div>
<h3 className="mt-4 text-lg font-semibold text-slate-900">
Explore the catalog
</h3>
<p className="mt-2 text-sm leading-7 text-slate-600">
Browse across categories, compare product details, and find
something new at your own pace.
</p>
<Link
href="/#products"
className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
>
Browse products
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</article>

<article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
<Heart aria-hidden="true" className="size-5" />
</div>
<h3 className="mt-4 text-lg font-semibold text-slate-900">
Keep your favorites close
</h3>
<p className="mt-2 text-sm leading-7 text-slate-600">
Save products to your wishlist and come back to them whenever
you like.
</p>
<Link
href="/account/wishlist"
className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
>
Visit your wishlist
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</article>

<article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
<Car aria-hidden="true" className="size-5" />
</div>
<h3 className="mt-4 text-lg font-semibold text-slate-900">
Make it yours
</h3>
<p className="mt-2 text-sm leading-7 text-slate-600">
Explore vehicle options such as trim, exterior color, interior,
wheels, and driver assistance.
</p>
<Link
href="/#products"
className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
>
Explore vehicles
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</article>

<article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
<Truck aria-hidden="true" className="size-5" />
</div>
<h3 className="mt-4 text-lg font-semibold text-slate-900">
See the order journey
</h3>
<p className="mt-2 text-sm leading-7 text-slate-600">
Review checkout options, then find saved order details and
delivery estimates in your account.
</p>
<Link
href="/account/orders"
className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
>
View order history
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</article>
</div>
</section>

<section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
<div className="flex items-start gap-4">
<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
<Info aria-hidden="true" className="size-5" />
</div>
<div>
<h2 className="text-lg font-semibold text-amber-950">
A note about checkout and delivery
</h2>
<p className="mt-2 text-sm leading-7 text-amber-900">
Gulime lets you complete the checkout flow and save order
details to your account. No payment is collected, orders are
not fulfilled, and delivery dates and fees are estimates for
information only.
</p>
</div>
</div>
</section>

<section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Crown aria-hidden="true" className="size-6" />
</div>
<h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
Thoughtful perks with Gulime Premium
</h2>
<p className="mt-4 text-base leading-8 text-slate-600">
Explore member pricing on selected products, complimentary
standard shipping, and waived vehicle delivery fees in the
checkout experience. Vehicle delivery estimates are longer than
parcel estimates.
</p>
<Link
href="/premium"
className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-600"
>
Discover Gulime Premium
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</section>

<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-700 to-teal-600 p-7 shadow-sm sm:p-9">
<div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
<div className="relative">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-100">
An independent project
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
Always improving the experience
</h2>
<p className="mt-4 max-w-2xl text-base leading-8 text-emerald-50/90">
Gulime is a continuing effort to make product discovery,
shopping tools, and account features feel clear and enjoyable
from start to finish.
</p>
<div className="mt-7 flex flex-wrap gap-3">
<Link
href="/#products"
className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
>
Explore products
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
<Link
href="/help/shipping"
className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
>
Shipping information
</Link>
</div>
</div>
</section>
</div>
</section>
</main>
);
}


import Link from "next/link";
import {
ArrowRight,
ClipboardList,
Package,
Truck,
Info,
ShoppingBag,
Clock,
MessageCircle,
} from "lucide-react";

export default function OrdersPage() {
return (
<main className="min-h-screen bg-slate-50">
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

{/* Hero */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-12 text-white shadow-xl sm:px-10 sm:py-14">
<div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />

<div className="relative max-w-3xl">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<ClipboardList className="h-4 w-4" />
Orders & Tracking
</div>

<h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
Orders & tracking
</h1>

<p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
View your orders and their estimated delivery progress.
Learn where to find your order history and what tracking
information Gulime currently provides.
</p>

<div className="mt-8 flex flex-wrap gap-3">
<Link
href="/account/orders"
className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
>
View Order History
<ArrowRight className="h-4 w-4" />
</Link>

<Link
href="/"
className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
>
Browse Marketplace
<ShoppingBag className="h-4 w-4" />
</Link>
</div>
</div>
</section>

{/* Order Information */}
<section className="mt-10">
<div className="mb-6">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Order Information
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
Understanding your orders
</h2>
<p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
Here&apos;s how the current order experience works on Gulime.
</p>
</div>

<div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Package className="h-6 w-6" />
</div>

<div>
<h3 className="text-lg font-bold text-slate-900">
Order tracking
</h3>

<p className="mt-3 text-sm leading-7 text-slate-600">
Signed-in customers can place an order from checkout and
view its status and delivery estimates under Account →
Orders. Order details are saved to the account, but no
payment is collected, products are not dispatched, and
carrier tracking is not available.
</p>
</div>
</div>

<div className="my-7 border-t border-slate-100" />

<div className="grid gap-4 sm:grid-cols-2">
<div className="rounded-2xl bg-slate-50 p-5">
<div className="flex items-center gap-3">
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
<Clock className="h-5 w-5" />
</div>

<h4 className="font-semibold text-slate-900">
Delivery estimates
</h4>
</div>

<p className="mt-3 text-sm leading-6 text-slate-600">
Vehicle delivery estimates are longer, typically 3–6
weeks.
</p>
</div>

<div className="rounded-2xl bg-slate-50 p-5">
<div className="flex items-center gap-3">
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
<Truck className="h-5 w-5" />
</div>

<h4 className="font-semibold text-slate-900">
Mixed orders
</h4>
</div>

<p className="mt-3 text-sm leading-6 text-slate-600">
Parcel items in a mixed order may arrive earlier than
vehicle items.
</p>
</div>
</div>
</div>
</section>

{/* Important Notice */}
<section className="mt-8">
<div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
<div className="flex items-start gap-4">
<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-amber-700 shadow-sm">
<Info className="h-5 w-5" />
</div>

<div>
<h2 className="text-lg font-bold text-amber-950">
Important order information
</h2>

<p className="mt-2 text-sm leading-6 text-amber-900">
Order information and delivery estimates are provided
for the website experience only. Gulime does not currently
collect payments, dispatch products, or provide actual
carrier tracking.
</p>
</div>
</div>
</div>
</section>

{/* Helpful Links */}
<section className="mt-10">
<div className="mb-6">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
More Help
</p>

<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
Where would you like to go next?
</h2>
</div>

<div className="grid gap-5 sm:grid-cols-2">
<Link
href="/"
className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
>
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<ShoppingBag className="h-5 w-5" />
</div>

<h3 className="mt-4 font-bold text-slate-900 group-hover:text-emerald-700">
Gulime Marketplace
</h3>

<p className="mt-2 text-sm leading-6 text-slate-600">
Continue browsing products and exploring the marketplace.
</p>

<span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
Browse Marketplace
<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
</span>
</Link>

<Link
href="/help/faq"
className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
>
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<MessageCircle className="h-5 w-5" />
</div>

<h3 className="mt-4 font-bold text-slate-900 group-hover:text-emerald-700">
Frequently Asked Questions
</h3>

<p className="mt-2 text-sm leading-6 text-slate-600">
Find answers to common questions about Gulime and its
features.
</p>

<span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
Browse FAQs
<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
</span>
</Link>
</div>
</section>

{/* Footer Link */}
<div className="mt-10 text-center">
<Link
href="/help"
className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
>
Back to Help Center
<ArrowRight className="h-4 w-4" />
</Link>
</div>

</div>
</main>
);
}

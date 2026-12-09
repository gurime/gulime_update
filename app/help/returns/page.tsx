
import Link from "next/link";
import {
ArrowRight,
RefreshCcw,
Package,
CreditCard,
Info,
Truck,
ClipboardList,
MessageCircle,
} from "lucide-react";

export default function ReturnsPage() {
return (
<main className="min-h-screen bg-slate-50">
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

{/* Hero */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-12 text-white shadow-xl sm:px-10 sm:py-14">
<div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />

<div className="relative max-w-3xl">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<RefreshCcw className="h-4 w-4" />
Orders & Returns
</div>

<h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
Returns & Refunds
</h1>

<p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
Understand how returns and refunds work on Gulime and
learn what to expect from our current Gulime experience.
</p>
</div>
</section>

{/* Main Information */}
<section className="mt-10">
<div className="mb-6">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Returns Information
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
No real purchases are processed
</h2>
<p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
Gulime does not process real purchases. Here&apos;s what
that means for orders, payments, and returns.
</p>
</div>

<div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Package className="h-6 w-6" />
</div>

<div>
<h3 className="text-lg font-bold text-slate-900">
Orders, returns, and refunds
</h3>

<p className="mt-3 text-sm leading-7 text-slate-600">
Checkout can save an order, but it does not collect
payment or dispatch products.</p>
</div>
</div>

<div className="my-7 border-t border-slate-100" />

<div className="grid gap-4 sm:grid-cols-2">
<div className="rounded-2xl bg-slate-50 p-5">
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
<CreditCard className="h-5 w-5" />
</div>

<h4 className="mt-4 font-semibold text-slate-900">
No payment collected
</h4>

<p className="mt-2 text-sm leading-6 text-slate-600">
Gulime is a work-in-progress platform. The checkout does not process payments or charge
customers.
</p>
</div>

<div className="rounded-2xl bg-slate-50 p-5">
<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
<Truck className="h-5 w-5" />
</div>

<h4 className="mt-4 font-semibold text-slate-900">
No product dispatch
</h4>

<p className="mt-2 text-sm leading-6 text-slate-600">
We currently do not process real purchases or shipments, so returns and refunds are not available.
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
Important information
</h2>

<p className="mt-2 text-sm leading-6 text-amber-900">
Because Gulime does not currently process real purchases
or shipments, there are no actual transactions to return
or refund through our website.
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

<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
Explore other help topics
</h2>

<p className="mt-2 text-sm leading-6 text-slate-600">
Find more information about orders, delivery estimates,
and Gulime features.
</p>
</div>

<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

<Link
href="/help/shipping"
className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
>
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Truck className="h-5 w-5" />
</div>

<h3 className="mt-4 font-bold text-slate-900 group-hover:text-emerald-700">
Shipping & Delivery
</h3>

<p className="mt-2 text-sm leading-6 text-slate-600">
Learn about delivery estimates and the current shipping
experience.
</p>

<span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
Learn More
<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
</span>
</Link>

<Link
href="/help/orders"
className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
>
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<ClipboardList className="h-5 w-5" />
</div>

<h3 className="mt-4 font-bold text-slate-900 group-hover:text-emerald-700">
Order Tracking
</h3>

<p className="mt-2 text-sm leading-6 text-slate-600">
Find out where your orders appear in your account.
</p>

<span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
Learn More
<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
</span>
</Link>

<Link
href="/help/faq"
className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg sm:col-span-2 lg:col-span-1"
>
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<MessageCircle className="h-5 w-5" />
</div>

<h3 className="mt-4 font-bold text-slate-900 group-hover:text-emerald-700">
Frequently Asked Questions
</h3>

<p className="mt-2 text-sm leading-6 text-slate-600">
Get answers to common questions about Gulime.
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

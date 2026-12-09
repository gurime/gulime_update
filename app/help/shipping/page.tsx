
import Link from "next/link";
import {
Truck,
Package,
Zap,
Car,
Crown,
CalendarDays,
Info,
ArrowRight,
} from "lucide-react";

export default function ShippingPage() {
return (
<main className="min-h-screen bg-slate-50">
{/* Hero */}
<section className="relative overflow-hidden bg-linear-to-br from-emerald-700 via-emerald-600 to-teal-600">
<div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />

<div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-20">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<Truck className="h-4 w-4" />
Orders and returns
</div>

<h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
Shipping and delivery
</h1>

<p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50/90">
Review the delivery options shown during checkout.
</p>
</div>
</section>

{/* Content */}
<section className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
<div className="mx-auto max-w-4xl space-y-8">
{/* Delivery notice */}
<div className="flex gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
<Info className="h-5 w-5" />
</div>
<div>
<h2 className="font-semibold text-amber-950">
Delivery estimates
</h2>
<p className="mt-2 text-sm leading-7 text-amber-900">
Checkout saves order details, but Gulime does not collect
payment, dispatch packages, or provide carrier tracking.
The delivery estimates and fees below are for information
only and are not a shipping promise.
</p>
</div>
</div>

{/* Delivery options */}
<div>
<div className="mb-5">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Delivery options
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
Available delivery methods
</h2>
</div>

<div className="grid gap-5 md:grid-cols-2">
{/* Standard */}
<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="flex items-start justify-between gap-4">
<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Package className="h-6 w-6" />
</div>
<span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
Standard
</span>
</div>

<h3 className="mt-5 text-xl font-bold text-slate-900">
Standard parcel delivery
</h3>
<p className="mt-2 text-sm text-slate-500">
Estimated delivery: 5–8 days
</p>

<div className="mt-5 border-t border-slate-100 pt-5">
<p className="text-2xl font-bold text-slate-900">$7.99</p>
<div className="mt-2 flex items-center gap-2 text-sm text-emerald-700">
<Crown className="h-4 w-4" />
Complimentary for Premium members
</div>
</div>
</div>

{/* Express */}
<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<div className="flex items-start justify-between gap-4">
<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
<Zap className="h-6 w-6" />
</div>
<span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
Express
</span>
</div>

<h3 className="mt-5 text-xl font-bold text-slate-900">
Express parcel delivery
</h3>
<p className="mt-2 text-sm text-slate-500">
Estimated delivery: 2–3 days
</p>

<div className="mt-5 border-t border-slate-100 pt-5">
<p className="text-2xl font-bold text-slate-900">$19.99</p>
<p className="mt-2 text-sm text-slate-500">
Premium does not waive the express upgrade.
</p>
</div>
</div>

{/* Vehicle */}
<div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
<div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Car className="h-6 w-6" />
</div>
<div>
<h3 className="text-xl font-bold text-slate-900">
Vehicle delivery
</h3>
<p className="mt-2 text-sm text-slate-500">
Estimated delivery: 3–6 weeks
</p>
</div>
</div>

<span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
Premium delivery included
</span>
</div>

<div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
<div>
<p className="text-2xl font-bold text-slate-900">$499</p>
<p className="mt-1 text-sm text-slate-500">
Delivery fee, waived for Premium members.
</p>
</div>

<div className="flex items-start gap-3">
<CalendarDays className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
<p className="text-sm leading-6 text-slate-600">
A delivery appointment would be arranged.
</p>
</div>
</div>
</div>
</div>
</div>

{/* Additional information */}
<div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
<div className="flex items-center gap-3">
<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Info className="h-5 w-5" />
</div>
<h2 className="text-xl font-bold text-slate-900">
Additional delivery information
</h2>
</div>

<div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
<p>
Taxes are not calculated at checkout. Vehicles in a mixed
order can arrive separately from parcel items.
</p>
<p>
For the latest feature status, visit the{" "}
<Link
className="font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-600"
href="/help"
>
Help Center
</Link>.
</p>
</div>
</div>

{/* Back link */}
<div className="flex justify-center pt-2">
<Link
href="/help"
className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
>
Back to Help Center
<ArrowRight className="h-4 w-4" />
</Link>
</div>
</div>
</section>
</main>
);
}

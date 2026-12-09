import Link from "next/link";
import {
ArrowRight,
BookOpen,
ClipboardList,
RefreshCcw,
Truck,
MessageCircle,
ShieldCheck,
Info,
Headphones,
} from "lucide-react";

const helpTopics = [
{
title: "Orders & Tracking",
description:
"Learn how to view your orders, check delivery estimates, and understand tracking limitations.",
note: "Checkout saves order details without collecting payment or shipping products.",
href: "/help/orders",
icon: ClipboardList,
},
{
title: "Returns & Refunds",
description:
"Find information about return policies, refund procedures, and the current status of these features.",
href: "/help/returns",
icon: RefreshCcw,
},
{
title: "Shipping & Delivery",
description:
"Explore shipping information and learn what to expect when delivery features become available.",
href: "/help/shipping",
icon: Truck,
},
{
title: "Frequently Asked Questions",
description:
"Get answers to common questions about Gulime accounts, shopping carts, Premium membership, and website features.",
href: "/help/faq",
icon: MessageCircle,
},
];

export default function HelpCenterPage() {
return (
<main className="min-h-screen bg-slate-50">
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

{/* Hero */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-12 text-white shadow-xl sm:px-10 sm:py-16">
<div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />

<div className="relative max-w-3xl">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<Headphones className="h-4 w-4" />
Gulime Support
</div>

<h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
How can we help you?
</h1>

<p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
Find helpful information about shopping, orders, shipping,
returns, and your Gulime account.
</p>

<div className="mt-8 flex flex-wrap gap-3">
<Link
href="/help/faq"
className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
>
Browse FAQs
<ArrowRight className="h-4 w-4" />
</Link>

<Link
href="/contact"
className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
>
Contact Us
<MessageCircle className="h-4 w-4" />
</Link>
</div>
</div>
</section>

{/* Help Topics */}
<section className="mt-12">
<div className="mb-7">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Help & Resources
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
What do you need help with?
</h2>
<p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
Explore our help topics to learn more about Gulime and the
features available on our marketplace.
</p>
</div>

<div className="grid gap-5 sm:grid-cols-2">
{helpTopics.map((topic) => {
const Icon = topic.icon;

return (
<Link
key={topic.title}
href={topic.href}
className="group flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
>
<div className="flex items-start justify-between gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
<Icon className="h-6 w-6" />
</div>

<ArrowRight className="mt-1 h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
</div>

<h3 className="mt-5 text-lg font-bold text-slate-900 transition group-hover:text-emerald-700">
{topic.title}
</h3>

<p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
{topic.description}
</p>

{topic.note && (
<p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
{topic.note}
</p>
)}

<span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
Explore topic
<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
</span>
</Link>
);
})}
</div>
</section>

{/* Marketplace Information */}
<section className="mt-12">
<div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
<div className="grid gap-0 md:grid-cols-[1fr_1.5fr]">
<div className="flex flex-col justify-center bg-linear-to-br from-emerald-50 to-teal-50 p-7 sm:p-9">
<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
<BookOpen className="h-6 w-6" />
</div>

<h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
About the Gulime Marketplace
</h2>

<p className="mt-3 text-sm leading-6 text-slate-600">
We&apos;re building a better shopping experience. Here&apos;s what
you should know about the marketplace right now.
</p>
</div>

<div className="p-7 sm:p-9">
<div className="flex gap-4">
<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
<Info className="h-5 w-5" />
</div>

<div>
<h3 className="font-semibold text-slate-900">
Features currently in development
</h3>
<p className="mt-2 text-sm leading-6 text-slate-600">
Checkout, order processing, shipping, and refunds are
not active for purchases. Checkout can save orders to
your account, but no payment is collected and no products
are shipped.
</p>
</div>
</div>

<div className="my-6 border-t border-slate-100" />

<div className="flex gap-4">
<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
<ShieldCheck className="h-5 w-5" />
</div>

<div>
<h3 className="font-semibold text-slate-900">
Clear and helpful information
</h3>
<p className="mt-2 text-sm leading-6 text-slate-600">
Our help articles explain which features are currently
available and which are still under development.
</p>
</div>
</div>
</div>
</div>
</div>
</section>

{/* Contact Support */}
<section className="mt-8">
<div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-10">
<div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-50 blur-2xl" />

<div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<MessageCircle className="h-6 w-6" />
</div>

<div>
<h2 className="text-xl font-bold text-slate-900">
Still Need Assistance?
</h2>

<p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
Visit our contact page to send us a message. Your
submission is saved to our configured Supabase project,
but automated email notifications and support responses
are not currently configured.
</p>
</div>
</div>

<Link
href="/contact"
className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
>
Contact Support
<ArrowRight className="h-4 w-4" />
</Link>
</div>
</div>
</section>

{/* Bottom Link */}
<div className="mt-10 text-center">
<p className="text-sm text-slate-500">
Looking for quick answers?
<Link
href="/help/faq"
className="ml-1 font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline"
>
Visit our Frequently Asked Questions
</Link>
</p>
</div>

</div>
</main>
);
}
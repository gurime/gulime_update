import Link from "next/link";
import {
ArrowRight,
CheckCircle2,
ClipboardCheck,
PackagePlus,
ShieldCheck,
Store,
} from "lucide-react";

const steps = [
{
number: "01",
title: "Tell us about your store",
description:
"Share your store name, seller type, and what you plan to offer on Gulime.",
icon: Store,
},
{
number: "02",
title: "We review your application",
description:
"You can check your application status from the seller dashboard after submitting.",
icon: ClipboardCheck,
},
{
number: "03",
title: "Get ready to sell",
description:
"Once approved, your seller profile is ready. Product listing tools are being built.",
icon: PackagePlus,
},
];

const guidelines = [
"Use an accurate store name and description.",
"Describe the products you plan to offer clearly.",
"Provide contact details you can be reached at.",
"Keep your seller application information current.",
];

export default function SellOnGulimePage() {
return (
<main className="min-h-screen bg-slate-50">
<section className="relative overflow-hidden bg-linear-to-br from-emerald-950 via-emerald-800 to-emerald-600 text-white">
<div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-36 -left-20 size-96 rounded-full bg-teal-300/15 blur-3xl" />
<div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
<div>
<span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-emerald-50">
<Store aria-hidden="true" className="size-4" />
Gulime Marketplace
</span>
<h1 className="mt-6 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
Bring your store to Gulime
</h1>
<p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50/90">
Start with a seller application, follow its review status, and
get your store information ready for the Gulime marketplace.
</p>
<div className="mt-8 flex flex-wrap gap-3">
<Link
href="/seller/apply"
className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-emerald-900 transition hover:bg-emerald-50"
>
Apply to sell
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
<Link
href="/seller/dashboard"
className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/15"
>
Check application status
</Link>
</div>
</div>

<aside className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm sm:p-8">
<div className="flex size-12 items-center justify-center rounded-2xl bg-white/15 text-emerald-50">
<ShieldCheck aria-hidden="true" className="size-6" />
</div>
<h2 className="mt-5 text-xl font-bold">One account, one application</h2>
<p className="mt-3 text-sm leading-7 text-emerald-50/90">
Use your existing Gulime account. You don&apos;t need a separate
seller login or a Gulime Premium membership to apply.
</p>
<p className="mt-4 border-t border-white/15 pt-4 text-sm leading-6 text-emerald-50/80">
Applications are reviewed before seller access is approved.
Submitting an application does not guarantee acceptance.
</p>
</aside>
</div>
</section>

<div className="mx-auto max-w-6xl space-y-14 px-6 py-12 sm:py-16">
<section id="how-it-works" className="scroll-mt-32">
<div className="mx-auto max-w-2xl text-center">
<p className="text-sm font-bold uppercase tracking-wider text-emerald-700">
Getting started
</p>
<h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
How selling on Gulime works
</h2>
<p className="mt-3 leading-7 text-slate-600">
The seller journey starts with a short application and a clear
review process.
</p>
</div>

<div className="mt-8 grid gap-5 md:grid-cols-3">
{steps.map((step) => {
const Icon = step.icon;

return (
<article
key={step.number}
className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
>
<div className="flex items-center justify-between">
<span className="text-sm font-bold tracking-widest text-emerald-700">
{step.number}
</span>
<span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
<Icon aria-hidden="true" className="size-5" />
</span>
</div>
<h3 className="mt-5 text-lg font-bold text-slate-950">{step.title}</h3>
<p className="mt-2 text-sm leading-7 text-slate-600">
{step.description}
</p>
</article>
);
})}
</div>
</section>

<section
id="guidelines"
className="scroll-mt-32 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"
>
<div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
<div>
<p className="text-sm font-bold uppercase tracking-wider text-emerald-700">
Before you apply
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
Set your store up for success
</h2>
<p className="mt-3 text-sm leading-7 text-slate-600">
The application asks for a store name, seller type, and a
description of what you plan to sell. Contact details and an
existing website are optional.
</p>
</div>
<ul className="grid gap-3 sm:grid-cols-2">
{guidelines.map((guideline) => (
<li
key={guideline}
className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-700"
>
<CheckCircle2
aria-hidden="true"
className="mt-0.5 size-5 shrink-0 text-emerald-700"
/>
{guideline}
</li>
))}
</ul>
</div>
</section>

<section className="rounded-3xl bg-emerald-950 p-7 text-white sm:p-9">
<div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
<div>
<h2 className="text-2xl font-bold">Ready to get started?</h2>
<p className="mt-2 max-w-2xl text-sm leading-7 text-emerald-50/80">
Submit your information or sign in to review an application
you already sent.
</p>
</div>
<div className="flex shrink-0 flex-wrap gap-3">
<Link
href="/seller/apply"
className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50"
>
Start an application
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
<Link
href="/contact"
className="inline-flex items-center rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
>
Contact Gulime
</Link>
</div>
</div>
</section>
</div>
</main>
);
}

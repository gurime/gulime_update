import Link from "next/link";
import {
ArrowRight,
BriefcaseBusiness,
Sparkles,
Users,
} from "lucide-react";

const openRoles = [
{
title: "Frontend Engineer",
team: "Engineering",
type: "Full-time",
description:
"Build fast, accessible shopping experiences across the Gulime storefront, cart, and customer account.",
},
{
title: "Backend Engineer",
team: "Engineering",
type: "Full-time",
description:
"Develop reliable services and data systems that support our marketplace and customer experience.",
},
{
title: "Product Designer",
team: "Product & Design",
type: "Full-time",
description:
"Shape clear, thoughtful experiences from product discovery through checkout and order updates.",
},
{
title: "Product Manager",
team: "Product",
type: "Full-time",
description:
"Help set the product direction and work with teams to make shopping simpler and more useful.",
},
{
title: "Marketplace Operations Associate",
team: "Marketplace Operations",
type: "Full-time",
description:
"Keep product listings, catalog details, and day-to-day marketplace workflows accurate and organized.",
},
{
title: "Customer Experience Associate",
team: "Customer Experience",
type: "Part-time",
description:
"Help customers find answers, share feedback, and get the most from their Gulime experience.",
},
{
title: "Growth Marketing Specialist",
team: "Marketing",
type: "Full-time",
description:
"Plan campaigns and experiments that introduce more shoppers to Gulime and its product selection.",
},
{
title: "Content & Social Media Specialist",
team: "Marketing",
type: "Contract",
description:
"Create helpful, engaging content that brings product stories and the Gulime brand to life.",
},
{
title: "Merchandising Associate",
team: "Merchandising",
type: "Full-time",
description:
"Curate product collections and help make the catalog easy to browse and discover.",
},
{
title: "Data Analyst",
team: "Analytics",
type: "Contract",
description:
"Turn marketplace and customer trends into useful insights for teams across Gulime.",
},
];

export default function CareersPage() {
return (
<main className="min-h-screen bg-slate-50">
<section className="relative overflow-hidden bg-linear-to-br from-emerald-700 via-emerald-600 to-teal-600">
<div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />

<div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-20">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<BriefcaseBusiness className="h-4 w-4" />
Careers
</div>

<h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
Find your place at Gulime
</h1>

<p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50/90">
We&apos;re growing across engineering, product, operations,
marketing, and customer experience. Bring your perspective
and help shape what comes next.
</p>

<Link
href="#open-roles"
className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
>
Explore open positions
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</div>
</section>

<section
id="open-roles"
className="mx-auto max-w-6xl px-6 py-12 sm:py-16"
>
<div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
<div>
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Join the team
</p>
<h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
Open positions
</h2>
<p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
Explore opportunities across the teams building the Gulime
marketplace. To apply, use the contact form and mention the
role title.
</p>
</div>

<span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-900">
<span aria-hidden="true" className="size-2 rounded-full bg-emerald-600" />
{openRoles.length} open roles
</span>
</div>

<div className="grid gap-5 md:grid-cols-2">
{openRoles.map((role) => (
<article
key={role.title}
className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
>
<div className="flex items-start justify-between gap-4">
<div>
<p className="text-sm font-semibold text-emerald-800">
{role.team}
</p>
<h3 className="mt-2 text-xl font-bold text-slate-950">
{role.title}
</h3>
</div>
<BriefcaseBusiness
aria-hidden="true"
className="mt-1 size-5 shrink-0 text-slate-400"
/>
</div>

<div className="mt-4 flex flex-wrap gap-2">
<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
{role.type}
</span>
<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
Gulime
</span>
</div>

<p className="mt-4 flex-1 text-sm leading-6 text-slate-600">
{role.description}
</p>

<Link
href="/contact"
className="mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
>
Apply for this role
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</article>
))}
</div>

<div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
<div className="flex items-start gap-4">
<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-800 shadow-sm">
<Users aria-hidden="true" className="size-5" />
</div>
<div>
<h3 className="font-semibold text-emerald-950">
Don&apos;t see the right role?
</h3>
<p className="mt-1 text-sm leading-6 text-emerald-900">
Tell us what you do and how you&apos;d like to contribute.
</p>
</div>
</div>
<Link
href="/contact"
className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100 sm:mt-0"
>
Introduce yourself
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</div>

<div className="mt-12 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
<div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Sparkles aria-hidden="true" className="size-6" />
</div>
<h2 className="mt-5 text-xl font-bold text-slate-900">
Get to know Gulime
</h2>
<p className="mt-2 text-sm leading-7 text-slate-600">
Learn more{" "}
<Link
className="font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-600"
href="/about"
>
about Gulime
</Link>{" "}
or explore our{" "}
<Link
className="font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-600"
href="/"
>
marketplace
</Link>.
</p>
</div>
</section>
</main>
);
}

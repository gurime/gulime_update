
import Link from "next/link";
import {
ArrowRight,
Database,
FileText,
LockKeyhole,
Mail,
ShieldCheck,
UserRound,
Info,
} from "lucide-react";

const privacySections = [
{
title: "Information we may collect",
icon: UserRound,
content: (
<>
<p>
Depending on the features you use, Gulime may process account and
profile details, cart and saved-item data, newsletter email
addresses, and contact form submissions. A contact submission
includes your name, email address, subject, message, and submission
time. The catalog also contains product information.
</p>
<div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
<div className="flex items-start gap-3">
<Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
<div>
<h3 className="font-semibold text-amber-900">
Please don&apos;t submit sensitive information
</h3>
<p className="mt-1 text-sm leading-6 text-amber-800">
Do not include passwords, payment card details, government
identifiers, health information, or other sensitive data in a
message. Checkout and payment processing are not available, so
do not submit payment information through this site.
</p>
</div>
</div>
</div>
</>
),
},
{
title: "How we use information",
icon: FileText,
content: (
<p>
Information supports the features you choose to use, including
account and cart functionality, saving order and delivery
details, recording newsletter signups, and saving contact messages
for review. Newsletter delivery and contact email notifications are
not connected, so submitting a form does not guarantee a follow-up.
</p>
),
},
{
title: "Storage and service providers",
icon: Database,
content: (
<>
<p>
Gulime uses Supabase for database and authentication services.
Information submitted to the site is stored in the Supabase project
configured by the operator and may be accessible to authorized
project administrators. Supabase processes information to provide
those services under its own terms and privacy documentation.
</p>
<p>
Gulime does not process purchases or payments. Checkout may save
order and delivery details to the configured project, and
newsletter email is not enabled. We do not sell contact form
submissions.
</p>
</>
),
},
{
title: "Retention and your choices",
icon: UserRound,
content: (
<>
<p>
Contact messages and newsletter records remain in the configured
database until an authorized project administrator removes them;
an automatic deletion schedule has not been configured. Account
information can be edited in the{" "}
<Link
className="font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-600"
href="/account"
>
Account page
</Link>
. Self-service account deletion and automated access/deletion
request handling are not currently available.
</p>
<p>
You may use the{" "}
<Link
className="font-semibold text-emerald-800 underline underline-offset-4 hover:text-emerald-600"
href="/contact"
>
Contact Us form
</Link>{" "}
to submit a privacy request. Messages are saved, but email alerts
and a response workflow are not active.
</p>
</>
),
},
{
title: "Security and updates",
icon: ShieldCheck,
content: (
<p>
Database access controls limit public contact-form access to
submitting messages; public visitors cannot read submissions through
that form. No internet service can promise perfect security. This
notice may be updated as features change, and the latest draft will
appear here.
</p>
),
},
];

export default function PrivacyPage() {
return (
<main className="min-h-screen bg-slate-50">
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

{/* Hero */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-12 text-white shadow-xl sm:px-10 sm:py-14">
<div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />

<div className="relative max-w-3xl">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<LockKeyhole className="h-4 w-4" />
Privacy & Transparency
</div>

<h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
Your privacy matters.
</h1>

<p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
Learn how information is handled when you browse and use Gulime,
what information may be collected, and the choices available to
you.
</p>
</div>
</section>

{/* Intro */}
<section className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<ShieldCheck className="h-6 w-6" />
</div>
<div>
<h2 className="text-lg font-bold text-slate-900">
Privacy notice
</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">
This notice describes how Gulime handles information in
connection with the features currently available on the
marketplace. As features change, this notice may be updated.
</p>
</div>
</div>
</section>

{/* Privacy Sections */}
<section className="mt-10">
<div className="mb-6">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Your information
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
How information is handled
</h2>
</div>

<div className="space-y-5">
{privacySections.map((section, index) => {
const Icon = section.icon;

return (
<article
key={section.title}
className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-8"
>
<div className="flex items-start gap-4">
<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Icon className="h-5 w-5" />
</div>

<div className="min-w-0 flex-1">
<div className="flex flex-wrap items-center gap-3">
<h3 className="text-lg font-bold text-slate-900">
{section.title}
</h3>
<span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
{String(index + 1).padStart(2, "0")}
</span>
</div>

<div className="mt-4 space-y-4 text-sm leading-7 text-slate-600">
{section.content}
</div>
</div>
</div>
</article>
);
})}
</div>
</section>

{/* Contact Card */}
<section className="mt-10">
<div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-9">
<div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-50 blur-2xl" />

<div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<Mail className="h-6 w-6" />
</div>

<div>
<h2 className="text-xl font-bold text-slate-900">
Have a privacy question?
</h2>
<p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
You can submit a privacy request through our contact
page. Please remember that messages are saved, but email
alerts and a response workflow are not currently active.
</p>
</div>
</div>

<Link
href="/contact"
className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
>
Contact Us
<ArrowRight className="h-4 w-4" />
</Link>
</div>
</div>
</section>

{/* Footer Link */}
<div className="mt-10 text-center">
<Link
href="/help"
className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
>
Visit the Help Center
<ArrowRight className="h-4 w-4" />
</Link>
</div>

</div>
</main>
);
}

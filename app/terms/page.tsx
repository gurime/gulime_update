
import Link from "next/link";
import {
ArrowRight,
BookOpen,
UserRound,
ShoppingBag,
Crown,
ShieldCheck,
Copyright,
ExternalLink,
Settings,
AlertCircle,
Scale,
RefreshCcw,
Gavel,
Mail,
} from "lucide-react";

const termsSections = [
{
title: "1. Acceptance of These Terms",
icon: BookOpen,
content: (
<>
<p>
By accessing or using the Gulime website, you acknowledge
that you have read and understand these Terms of Use. If
you do not agree with these terms, please discontinue
using the website.
</p>
<p>
Gulime provides a product catalog and account features.
These terms describe the conditions under which visitors
may browse and interact with the features currently
available on the website.
</p>
</>
),
},
{
title: "2. Website Access and Account Responsibilities",
icon: UserRound,
content: (
<>
<p>
You may browse the product catalog and use available
website features for lawful, personal, and evaluation
purposes.
</p>
<p>
If you create an account, you are responsible for
maintaining the confidentiality of your login credentials
and for activity conducted through your account, subject
to any rights or protections that cannot legally be
limited.
</p>
<p>
You agree to provide accurate information when creating
or updating an account and to notify Gulime if you
believe your account has been accessed without
authorization.
</p>
<p>
Gulime reserves the right to restrict, suspend, or
terminate access to accounts when reasonably necessary
to protect the website, its users, or its operation.
</p>
</>
),
},
{
title: "3. Product Information and Marketplace Transactions",
icon: ShoppingBag,
content: (
<>
<p>
Product names, descriptions, images, prices, ratings,
inventory levels, discounts, and other catalog details
may change and are subject to availability.
</p>
<p>
Product information does not guarantee inventory or
pricing. Any final price and availability must be
confirmed before an order is submitted.
</p>
<p>
Gulime checkout can save orders to your account,
but it does not collect payment or create a real purchase.
Order statuses and delivery estimates are for demonstration
only. Gulime does not currently fulfill or ship orders, or
process returns, exchanges, or refunds.
</p>
<p>
No purchase agreement or retail transaction is created
by browsing the catalog, adding items to a shopping
cart, placing an order, or interacting with other
website features.
</p>
</>
),
},
{
title: "4. Gulime Premium Membership",
icon: Crown,
content: (
<>
<p>
Gulime Premium provides a complimentary 30-day
membership period with discounts on selected products.
</p>
<p>
Membership activation does not collect payment or
automatically renew.
</p>
<p>
Checkout may display Premium shipping benefits, but
it does not collect payment or arrange delivery. Any future
paid membership terms and pricing will be published
separately.
</p>
</>
),
},
{
title: "5. Acceptable Use",
icon: ShieldCheck,
content: (
<>
<p>
You agree to use Gulime responsibly and in compliance
with applicable laws. You must not:
</p>
<ul className="list-disc space-y-2 pl-5 marker:text-emerald-600">
<li>Use the website for unlawful, fraudulent, or deceptive purposes.</li>
<li>Attempt to gain unauthorized access to accounts, databases, systems, or restricted areas.</li>
<li>Interfere with website functionality, security, or availability.</li>
<li>Bypass authentication, access controls, or other security measures.</li>
<li>Upload, transmit, or distribute malicious software, harmful code, or unauthorized automated requests.</li>
<li>Access, collect, or misuse another person&apos;s information without authorization.</li>
<li>Submit content that infringes intellectual property, privacy, or other legal rights.</li>
<li>Use the website in a manner that could damage Gulime or negatively affect other users.</li>
</ul>
<p>
Gulime may investigate suspected misuse and restrict
access when reasonably necessary to protect the
website and its users.
</p>
</>
),
},
{
title: "6. Intellectual Property and Website Content",
icon: Copyright,
content: (
<>
<p>
Unless otherwise indicated, the Gulime website design,
original graphics, branding, software, layout, and
original written content are owned by or licensed to
Gulime and are protected by applicable intellectual
property laws.
</p>
<p>
You may browse and use the website for its intended
purposes, but you may not reproduce, redistribute,
modify, or commercially exploit protected website
content without appropriate authorization.
</p>
<p>
Product names, logos, trademarks, images, and other
materials belonging to third parties remain the
property of their respective owners. Their appearance
on Gulime does not imply ownership, sponsorship, or
endorsement.
</p>
</>
),
},
{
title: "7. Third-Party Services and Links",
icon: ExternalLink,
content: (
<>
<p>
Gulime relies on third-party services to support
certain website functions, including Supabase for
database and authentication services.
</p>
<p>
These services are provided and maintained by
independent third parties and may be subject to
separate terms, privacy policies, and operating
conditions.
</p>
<p>
Gulime is not responsible for the independent
policies, availability, or practices of third-party
services. Your use of those services may be subject
to their respective agreements.
</p>
</>
),
},
{
title: "8. Website Availability and Changes",
icon: Settings,
content: (
<>
<p>
Gulime may update, modify, suspend, or discontinue
website features or portions of the marketplace
as it evolves.
</p>
<p>
We do not guarantee uninterrupted access, continuous
availability, or that all website information and
features will always be accurate, complete, or error-free.
</p>
<p>
Features, product listings, promotional displays,
and account functionality may change without
advance notice.
</p>
</>
),
},
{
title: "9. Disclaimer of Warranties",
icon: AlertCircle,
content: (
<>
<p>
To the extent permitted by applicable law, Gulime
is provided on an &quot;as is&quot; and &quot;as available&quot; basis.
</p>
<p>
No guarantee or warranty is made regarding the
accuracy, reliability, availability, suitability,
or uninterrupted operation of the website or its
features.
</p>
<p>
Nothing in these terms excludes or limits any
warranty or consumer protection that cannot
legally be excluded or limited under applicable law.
</p>
</>
),
},
{
title: "10. Limitation of Liability",
icon: Scale,
content: (
<>
<p>
To the maximum extent permitted by applicable law,
Gulime and its operators will not be liable for
indirect, incidental, special, consequential, or
punitive damages arising from the use of, or
inability to use, the website.
</p>
<p>
This includes losses arising from website
interruptions, product information, unauthorized
access, or reliance on catalog content, except where
liability cannot legally be excluded or limited.
</p>
<p>
Nothing in these terms limits liability or
remedies that applicable law does not permit
us to exclude or restrict.
</p>
</>
),
},
{
title: "11. Changes to These Terms",
icon: RefreshCcw,
content: (
<>
<p>
These Terms of Use may be revised as Gulime
develops, introduces new features, or changes
how the website operates.
</p>
<p>
Updated terms will be published on this page.
Continued use of the website after changes
take effect may be subject to the revised
terms, to the extent permitted by applicable law.
</p>
</>
),
},
{
title: "12. Governing Law",
icon: Gavel,
content: (
<p>
These terms are intended to be interpreted
in accordance with applicable laws of the
jurisdiction in which Gulime operates,
subject to any mandatory consumer protection
laws that apply.
</p>
),
},
{
title: "13. Questions and Contact Information",
icon: Mail,
content: (
<>
<p>
If you have questions about these Terms of Use
or the operation of Gulime, please visit our{" "}
<Link
className="font-semibold text-emerald-800 underline underline-offset-4 transition hover:text-emerald-600"
href="/contact"
>
Contact Us page
</Link>.
</p>
<p>
Contact form submissions are stored for review,
but automated email notifications and a formal
response workflow are not currently configured.
</p>
</>
),
},
];

export default function TermsPage() {
return (
<main className="min-h-screen bg-slate-50">
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

{/* Hero */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800 px-6 py-12 text-white shadow-xl sm:px-10 sm:py-14">
<div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
<div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl" />

<div className="relative max-w-3xl">
<div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-50 backdrop-blur">
<Scale className="h-4 w-4" />
Legal & Policies
</div>

<h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
Terms of Use
</h1>

<p className="mt-4 max-w-2xl text-base leading-7 text-emerald-50 sm:text-lg">
Please review these terms before using Gulime. They explain
the conditions for accessing and interacting with our
marketplace.
</p>
</div>
</section>

{/* Introduction */}
<section className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-4">
<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
<BookOpen className="h-6 w-6" />
</div>

<div>
<h2 className="text-lg font-bold text-slate-900">
Important information
</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">
These Terms of Use explain the rules and responsibilities
associated with accessing Gulime and using its available
website features. Please read each section carefully.
</p>
</div>
</div>
</section>

{/* Terms Sections */}
<section className="mt-10">
<div className="mb-6">
<p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
Terms & Conditions
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
Website terms and policies
</h2>
<p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
The following sections outline the terms that apply when
browsing and interacting with the Gulime marketplace.
</p>
</div>

<div className="space-y-5">
{termsSections.map((section, index) => {
const Icon = section.icon;

return (
<article
key={section.title}
className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:border-emerald-200 hover:shadow-md sm:p-8"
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
Questions about our terms?
</h2>
<p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
If you need clarification about these Terms of Use
or Gulime&apos;s website features, you can visit our
contact page.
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

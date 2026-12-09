
"use client";

import { useState } from "react";
import Link from "next/link";
import {
ArrowRight,
ChevronDown,
ShoppingBag,
UserRound,
ShieldCheck,
MessageCircleQuestion,
Headphones,
PackageSearch,
Store,
CreditCard,
} from "lucide-react";

const categories = [
{
title: "Shopping & Orders",
description: "Ordering, delivery, tracking, and returns.",
icon: ShoppingBag,
questions: [
{
question: "Can I place an order?",
answer:
"Yes, you can place a demo order and view it in your account. Checkout does not collect payment, and no products are shipped.",
},
{
question: "How do shipping, tracking, returns, and refunds work?",
answer:
"Demo orders include estimated delivery details, but no real shipment, carrier tracking, return, or refund is processed. See the Shipping and Delivery, Track an Order, and Returns pages for details.",
links: [
{ href: "/help/shipping", label: "Shipping and Delivery" },
{ href: "/help/orders", label: "Order Tracking" },
{ href: "/help/returns", label: "Returns" },
],
},
{
question: "Are product ratings written reviews?",
answer:
"No. Product pages display rating averages and counts only. Written reviews and review submission are not available.",
},
],
},
{
title: "Account & Privacy",
description: "Your profile, personal information, and account security.",
icon: UserRound,
questions: [
{
question: "What happens to information I submit?",
answer:
"Account, cart, saved-item, newsletter, and contact form data may be stored in the project's Supabase database. Review the Privacy page for details about data use.",
links: [
{ href: "/privacy", label: "Read the Privacy page" },
],
},
{
question: "How do I close my account or change my information?",
answer:
"You can update profile details from the Account page. Self-service account deletion is not currently available; use the Contact Us form for a request. Replies are not guaranteed.",
links: [
{ href: "/account", label: "Go to Account" },
],
},
],
},
{
title: "Gulime Membership",
description: "Learn about Premium benefits and selling on Gulime.",
icon: ShieldCheck,
questions: [
{
question: "How does Gulime Premium work?",
answer:
"You can activate a complimentary 30-day membership from your account to access discounts on selected products. It does not collect payment or renew automatically.",
links: [
{ href: "/premium", label: "Explore Gulime Premium" },
],
},
{
question: "Can I sell products on Gulime?",
answer:
"Seller onboarding is not available yet. Visit Sell on Gulime for the current status.",
links: [
{ href: "/sell", label: "Learn about selling" },
],
},
],
},
{
title: "Contact & Support",
description: "Get in touch with the Gulime team.",
icon: Headphones,
questions: [
{
question: "How do I contact Gulime?",
answer:
"Use the Contact Us form to save a message to our configured Supabase project. Email notifications and a reply workflow are not connected yet, so a response is not guaranteed. Do not send passwords, payment details, or sensitive information.",
links: [
{ href: "/contact", label: "Open the contact form" },
],
},
],
},
];

export default function FAQPage() {
const [openQuestion, setOpenQuestion] = useState<string | null>(null);

return (
<main className="min-h-screen bg-[#f7f8f5]">
<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">

{/* FAQ Hero */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-950 via-emerald-800 to-emerald-600 px-6 py-10 shadow-lg sm:px-10 sm:py-12">
<div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full border border-white/10 bg-white/5" />
<div className="pointer-events-none absolute -bottom-32 right-40 size-72 rounded-full border border-white/10 bg-white/5" />

<div className="relative z-10 max-w-2xl">
<span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-100">
<MessageCircleQuestion className="size-3.5" />
Customer Support
</span>

<h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
How can we help?
</h1>

<p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50 sm:text-base">
Find answers to common questions about shopping,
your account, privacy, and everything Gulime has to offer.
</p>

<div className="mt-7 flex flex-wrap gap-3">
<span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
<ShoppingBag className="size-4 text-emerald-200" />
Shopping help
</span>

<span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
<UserRound className="size-4 text-emerald-200" />
Account support
</span>
</div>
</div>

<div className="pointer-events-none absolute bottom-8 right-10 hidden sm:block">
<div className="flex size-32 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-sm">
<MessageCircleQuestion className="size-16 text-white/90" />
</div>
</div>
</section>

{/* FAQ Content */}
<div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">

{/* Questions */}
<div className="min-w-0 space-y-6">
{categories.map((category) => {
const CategoryIcon = category.icon;

return (
<section
key={category.title}
className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
>
{/* Category Header */}
<div className="flex items-center gap-3 border-b border-slate-100 bg-linear-to-r from-emerald-50 to-white px-6 py-5 sm:px-8">
  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
    <CategoryIcon className="size-5 text-emerald-800" />
  </div>

  <div>
    <h2 className="text-lg font-bold text-slate-950">
      {category.title}
    </h2>
    <p className="text-sm text-slate-600">
      {category.description}
    </p>
  </div>
</div>

{/* Accordion Questions */}
<div className="divide-y divide-slate-100 px-6 sm:px-8">
  {category.questions.map((item) => {
    const isOpen = openQuestion === item.question;
    const answerId = `faq-${categories.indexOf(category)}-${category.questions.indexOf(item)}`;

    return (
      <div key={item.question} className="py-1">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={() =>
            setOpenQuestion(isOpen ? null : item.question)
          }
          className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left transition group"
        >
          <span className="text-sm font-semibold leading-6 text-slate-800 transition group-hover:text-emerald-800 sm:text-base">
            {item.question}
          </span>

          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
              isOpen
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-800"
            }`}
          >
            <ChevronDown
              className={`size-5 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {isOpen && (
          <div
            id={answerId}
            className="pb-5 pr-2"
          >
            <div className="rounded-2xl bg-slate-50 p-4 sm:p-5">
              <p className="text-sm leading-7 text-slate-600">
                {item.answer}
              </p>

              {item.links && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
                    >
                      {link.label}
                      <ArrowRight className="size-3.5" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  })}
</div>
</section>
);
})}
</div>

{/* Support Sidebar */}
<aside className="space-y-6 lg:sticky lg:top-6">

{/* Contact Card */}
<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#073b32] via-emerald-900 to-emerald-700 p-6 shadow-lg">
<div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full border border-white/10 bg-white/5" />

<div className="relative z-10">
<span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-100">
<Headphones className="size-3.5" />
We&apos;re here to help
</span>

<div className="mt-6 flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
<MessageCircleQuestion className="size-7 text-white" />
</div>

<h2 className="mt-5 text-2xl font-bold text-white">
Still have questions?
</h2>

<p className="mt-3 text-sm leading-7 text-emerald-50">
Can&apos;t find the answer you&apos;re looking for?
Send us a message through our Contact Us form.
</p>

<Link
href="/contact"
className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50"
>
Contact Gulime
<ArrowRight className="size-4" />
</Link>
</div>
</section>

{/* Quick Links */}
<section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
<h2 className="font-bold text-slate-950">
Helpful links
</h2>

<p className="mt-1 text-sm text-slate-500">
Explore more Gulime resources.
</p>

<nav className="mt-4 space-y-1">
{[
{
  href: "/help",
  label: "Help Center",
  icon: Headphones,
},
{
  href: "/account",
  label: "My Account",
  icon: UserRound,
},
{
  href: "/account/orders",
  label: "Order History",
  icon: PackageSearch,
},
{
  href: "/premium",
  label: "Gulime Premium",
  icon: ShieldCheck,
},
{
  href: "/sell",
  label: "Sell on Gulime",
  icon: Store,
},
{
  href: "/privacy",
  label: "Privacy Policy",
  icon: CreditCard,
},
].map((link) => {
const Icon = link.icon;

return (
  <Link
    key={link.href}
    href={link.href}
    className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
  >
    <span className="flex items-center gap-3">
      <Icon className="size-4" />
      {link.label}
    </span>
    <ArrowRight className="size-4" />
  </Link>
);
})}
</nav>
</section>

{/* Support Information */}
<section className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
<div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50">
<ShieldCheck className="size-5 text-emerald-800" />
</div>

<h2 className="mt-4 text-lg font-bold text-slate-950">
Shopping with confidence
</h2>

<p className="mt-2 text-sm leading-7 text-slate-600">
Explore Gulime, save your favorite products,
and discover special offers through Gulime Premium.
</p>

<Link
href="/#products"
className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
>
Browse products
<ArrowRight className="size-4" />
</Link>
</section>

</aside>
</div>
</div>
</main>
);
}


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
Store,
Package,
ShoppingBag,
ChartNoAxesCombined,
Settings,
ExternalLink,
ArrowRight,
LoaderCircle,
ShieldCheck,
Clock,
} from "lucide-react";
import { createClient, hasSupabaseConfig } from "../../utils/supabase/client";

type SellerApplication = {
id: string;
store_name: string;
seller_type: "individual" | "business";
description: string;
status: "pending" | "approved" | "rejected" | "suspended";
created_at: string;
};

export default function SellerDashboardPage() {
const configured = hasSupabaseConfig();

const [loading, setLoading] = useState(configured);
const [seller, setSeller] = useState<SellerApplication | null>(null);
const [error, setError] = useState<string | null>(null);
const [signedIn, setSignedIn] = useState(false);

useEffect(() => {
if (!configured) {
return;
}

const supabase = createClient();
let active = true;

async function loadSeller() {
try {
const {
data: { user },
error: authError,
} = await supabase.auth.getUser();

if (authError) throw authError;

if (!active) return;

if (!user) {
setSignedIn(false);
return;
}

setSignedIn(true);

const { data, error: queryError } = await supabase
.from("seller_applications")
.select("id, store_name, seller_type, description, status, created_at")
.eq("user_id", user.id)
.maybeSingle();

if (queryError) throw queryError;

if (active) {
setSeller(data as SellerApplication | null);
}
} catch (err) {
console.error("Seller dashboard error:", err);
if (active) {
setError("We couldn't load your seller dashboard.");
}
} finally {
if (active) setLoading(false);
}
}

void loadSeller();

return () => {
active = false;
};
}, [configured]);

if (loading) {
return (
<main className="grid min-h-screen place-items-center bg-[#f7f8f5]">
<LoaderCircle className="size-8 animate-spin text-emerald-700" />
</main>
);
}

if (!configured) {
return (
<main className="min-h-screen bg-[#f7f8f5] p-8">
<p className="mx-auto max-w-xl rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-800">
Supabase is not configured.
</p>
</main>
);
}

if (!signedIn) {
return (
<main className="min-h-screen bg-[#f7f8f5] px-4 py-16">
<section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
<Store className="mx-auto size-12 text-emerald-700" />
<h1 className="mt-5 text-2xl font-bold text-slate-950">
Seller sign in required
</h1>
<p className="mt-3 text-sm leading-7 text-slate-600">
Sign in with your Gulime account to access your seller workspace.
</p>
<Link
href="/login?redirect=%2Fseller%2Fdashboard"
className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
>
Sign in <ArrowRight className="size-4" />
</Link>
</section>
</main>
);
}

if (!seller || seller.status !== "approved") {
return (
<main className="min-h-screen bg-[#f7f8f5] px-4 py-12">
<section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
<div className="grid size-14 place-items-center rounded-2xl bg-emerald-50">
<ShieldCheck className="size-7 text-emerald-800" />
</div>

<h1 className="mt-6 text-2xl font-bold text-slate-950">
Seller access is not available yet.
</h1>

<p className="mt-3 text-sm leading-7 text-slate-600">
You need an approved seller application to access the Gulime
Seller Dashboard.
</p>

{seller && (
<div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
<div className="flex items-center gap-2 font-bold text-amber-900">
<Clock className="size-5" />
Application: {seller.status}
</div>
<p className="mt-2 text-sm text-amber-800">
{seller.status === "pending"
? "Your application is waiting for review."
: seller.status === "rejected"
? "Your seller application was not approved."
: "Your seller privileges are currently suspended."}
</p>
</div>
)}

{!seller && (
<Link
href="/seller/apply"
className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
>
Apply to become a seller <ArrowRight className="size-4" />
</Link>
)}

<Link
href="/account"
className="mt-5 block text-sm font-semibold text-emerald-800 hover:underline"
>
Return to my Gulime account
</Link>
</section>
</main>
);
}

const sellerTools = [
{
title: "Product listings",
description: "Product listing tools are not available yet.",
icon: Package,
status: "In development",
},
{
title: "Order management",
description: "Seller order management is not available yet.",
icon: ShoppingBag,
status: "In development",
},
{
title: "Sales insights",
description: "Seller analytics are not available yet.",
icon: ChartNoAxesCombined,
status: "In development",
},
{
title: "Store settings",
description: "Store settings can be updated after these tools are available.",
icon: Settings,
status: "In development",
},
];

return (
<main className="min-h-screen bg-[#f7f8f5]">
<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">

<section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-950 via-emerald-800 to-emerald-600 p-8 text-white shadow-lg sm:p-12">
<div className="relative z-10 max-w-2xl">
<span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-100">
<Store className="size-4" />
Gulime Seller Center
</span>

<h1 className="mt-6 text-3xl font-bold sm:text-5xl">
Welcome to your seller dashboard.
</h1>

<p className="mt-4 text-sm leading-7 text-emerald-50 sm:text-base">
Manage your store, organize your products, and grow your
presence on the Gulime marketplace.
</p>

<div className="mt-6 flex flex-wrap gap-3">
<span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold">
<ShieldCheck className="size-4 text-emerald-200" />
Approved Seller
</span>
<span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold">
{seller.store_name}
</span>
</div>
</div>
</section>

{error && (
<div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
{error}
</div>
)}

<section id="seller-tools" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
{sellerTools.map((card) => {
const Icon = card.icon;

return (
<article
key={card.title}
className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
>
<div className="grid size-12 place-items-center rounded-xl bg-emerald-50">
<Icon className="size-6 text-emerald-800" />
</div>

<h2 className="mt-5 font-bold text-slate-950">
{card.title}
</h2>

<p className="mt-2 text-sm leading-6 text-slate-600">
{card.description}
</p>

<span className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
{card.status}
</span>
</article>
);
})}
</section>

<section className="mt-8 grid gap-6 lg:grid-cols-3">
<div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-2">
<h2 className="text-xl font-bold text-slate-950">
Store overview
</h2>
<p className="mt-2 text-sm leading-7 text-slate-600">
Your seller account is active. Here&apos;s an overview of your
store information.
</p>

<div className="mt-6 grid gap-5 sm:grid-cols-2">
<div className="rounded-xl bg-slate-50 p-5">
<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
Store name
</p>
<p className="mt-2 font-bold text-slate-950">
{seller.store_name}
</p>
</div>

<div className="rounded-xl bg-slate-50 p-5">
<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
Seller type
</p>
<p className="mt-2 font-bold capitalize text-slate-950">
{seller.seller_type}
</p>
</div>

<div className="rounded-xl bg-slate-50 p-5 sm:col-span-2">
<p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
Store description
</p>
<p className="mt-2 text-sm leading-7 text-slate-700">
{seller.description}
</p>
</div>
</div>
</div>

<div className="rounded-3xl border border-emerald-200 bg-white p-7 shadow-sm">
<div className="grid size-12 place-items-center rounded-xl bg-emerald-50">
<Store className="size-6 text-emerald-800" />
</div>

<h2 className="mt-5 text-lg font-bold text-slate-950">
Your storefront
</h2>

<p className="mt-2 text-sm leading-7 text-slate-600">
Your Gulime storefront is where shoppers can discover your
products and learn about your business.
</p>

<p className="mt-4 text-xs text-slate-500">
Your store profile is saved with your seller application.
Product listings are not available yet.
</p>
</div>
</section>

<section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
<h2 className="text-xl font-bold text-slate-950">
Seller resources
</h2>

<div className="mt-5 grid gap-4 sm:grid-cols-3">
<Link href="/help" className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700 hover:bg-emerald-50">
Help Center <ExternalLink className="size-4" />
</Link>
<Link href="/contact" className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700 hover:bg-emerald-50">
Contact Gulime <ExternalLink className="size-4" />
</Link>
<Link href="/sell#guidelines" className="flex items-center justify-between rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700 hover:bg-emerald-50">
Seller Information <ExternalLink className="size-4" />
</Link>
</div>
</section>

</div>
</main>
);
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { usePremiumStatus } from "../utils/usePremiumStatus";

export default function PremiumMembershipAction() {
const { isPremium, isPremiumLoading } = usePremiumStatus();

if (isPremiumLoading) {
return (
<p role="status" className="mt-8 flex items-center gap-2 text-sm text-white/75">
<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
Your Gulime membership status is being verified. Please wait while we check your account.</p>
);
}

if (isPremium) {
return (
<div className="mt-8">
<div className="inline-flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-slate-950 shadow-sm">
<ShieldCheck aria-hidden="true" className="size-5 text-emerald-800" />
<Image
src="/images/GPremium.png"
alt="Gulime Premium"
width={72}
height={18}
className="h-4 w-auto"
/>
<span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-900">
Active
</span>
</div>
<p className="mt-3 text-sm text-white/75">
Your Gulime membership is active. Enjoy Gulime Premium pricing on eligible products.
</p>
<div className="mt-5 flex flex-wrap gap-3">
<Link
href="/account"
className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#20c979] px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
Manage membership
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
<Link
href="/#products"
className="inline-flex min-h-11 items-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
>
Shop Gulime Premium products
</Link>
</div>
</div>
);
}

return (
<div className="mt-8">
<p className="max-w-xl text-sm leading-6 text-white/75">
Get 30 days of Gulime Premium pricing on selected products. No payment
details or recurring billing.
</p>
<div className="mt-5 flex flex-wrap gap-3">
<Link
href="/account"
className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#20c979] px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
Join Gulime Premium
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
<Link
href="/#products"
className="inline-flex min-h-11 items-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
>
Browse the Gulime Premium offers
</Link>
</div>
<p className="mt-4 text-sm text-white/75">
Already have an account?{" "}
<Link
href="/login?redirect=%2Faccount"
className="font-semibold text-white underline underline-offset-2"
>
Sign in
</Link>
</p>
</div>
);
}

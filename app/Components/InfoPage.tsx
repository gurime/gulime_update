import type { ReactNode } from "react";
import Link from "next/link";

export default function InfoPage({
eyebrow = "Gulime",
title,
description,
children,
}: {
eyebrow?: string;
title: string;
description: string;
children: ReactNode;
}) {
return (
<div className="min-h-full bg-[#f7f8f5]">
<section className="bg-[#073b32] text-white">
<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
<p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">
{eyebrow}
</p>
<h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
{title}
</h1>
<p className="mt-4 max-w-3xl text-base leading-7 text-white/75 sm:text-lg">
{description}
</p>
</div>
</section>
<div className="mx-auto max-w-5xl space-y-5 px-4 py-10 sm:px-6 sm:py-14">
{children}
</div>
</div>
);
}

export function InfoSection({
title,
children,
}: {
title: string;
children: ReactNode;
}) {
return (
<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<h2 className="text-xl font-semibold tracking-tight text-slate-900">
{title}
</h2>
<div className="mt-3 space-y-3 text-sm leading-7 text-slate-600">
{children}
</div>
</section>
);
}

export function InfoLinkCard({
href,
title,
description,
}: {
href: string;
title: string;
description: string;
}) {
return (
<Link
href={href}
className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-emerald-700 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<h3 className="font-semibold text-slate-900">{title}</h3>
<p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
</Link>
);
}

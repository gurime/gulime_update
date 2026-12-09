"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowRight, LoaderCircle, PackageSearch } from "lucide-react";
import {
formatDeliveryRange,
getOrderItemImageUrl,
formatOrderDate,
formatOrderPrice,
getOrderStatusLabel,
type Order,
} from "../../utils/orders";
import { createClient, hasSupabaseConfig } from "../../utils/supabase/client";

export default function OrdersPage() {
const configured = hasSupabaseConfig();
const [user, setUser] = useState<User | null>(null);
const [orders, setOrders] = useState<Order[]>([]);
const [loading, setLoading] = useState(configured);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
if (!configured) return;

let isMounted = true;
let request = 0;
const supabase = createClient();

const loadOrders = async (nextUser: User | null) => {
const currentRequest = ++request;
setUser(nextUser);
setOrders([]);
setError(null);
setLoading(Boolean(nextUser));
if (!nextUser) {
setLoading(false);
return;
}

try {
const { data, error: queryError } = await supabase
.from("orders")
.select(
"id, order_number, status, shipping_method, subtotal, shipping_amount, tax_amount, total, premium_shipping_applied, estimated_delivery_from, estimated_delivery_to, created_at, order_items(id, product_name, product_slug, variant_id, image_url, quantity, unit_price, delivery_type, estimated_delivery_from, estimated_delivery_to)",
)
.eq("user_id", nextUser.id)
.order("created_at", { ascending: false });
if (queryError) throw queryError;
if (!isMounted || currentRequest !== request) return;
setOrders(
((data ?? []) as unknown as Order[]).map((order) => ({
...order,
order_items: order.order_items?.map((item) => ({
...item,
image_url: getOrderItemImageUrl(item.image_url),
})),
})),
);
} catch (loadError: unknown) {
if (!isMounted || currentRequest !== request) return;
console.error("Could not load the account order history.", loadError);
setError("We couldn't load your orders. Please try again.");
} finally {
if (isMounted && currentRequest === request) setLoading(false);
}
};

const {
data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
void loadOrders(session?.user ?? null);
});
void supabase.auth.getSession().then(({ data, error: sessionError }) => {
if (sessionError) throw sessionError;
void loadOrders(data.session?.user ?? null);
}).catch((sessionError: unknown) => {
if (!isMounted) return;
console.error("Could not check the order history session.", sessionError);
setError("We couldn't check your account. Please refresh and try again.");
setLoading(false);
});

return () => {
isMounted = false;
request += 1;
subscription.unsubscribe();
};
}, [configured]);

return (
<main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
<Link href="/account" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">Back to account</Link>
<div className="mt-5">
<p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-800">Account</p>
<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Your orders</h1>
<p className="mt-2 text-sm leading-6 text-slate-600">View order details, delivery estimates, and progress.</p>
</div>
{error && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{error}</p>}
{!configured ? (
<p className="mt-8 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Order history is not connected to Supabase yet.</p>
) : loading ? (
<div role="status" className="mt-8 flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white">
<LoaderCircle aria-label="Loading orders" className="size-7 animate-spin text-emerald-700" />
</div>
) : !user ? (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<h2 className="text-xl font-semibold text-slate-950">Sign in to see your orders</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">Your order history is saved to your Gulime account.</p>
<Link href="/login?redirect=%2Faccount%2Forders" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-[#38df91]">Sign in</Link>
</section>
) : orders.length ? (
<ul className="mt-8 space-y-4">
{orders.map((order) => {
const items = order.order_items ?? [];
return (
<li key={order.id}>
<article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
<div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
<div>
<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order {order.order_number}</p>
<p className="mt-1 text-sm text-slate-700">Placed {formatOrderDate(order.created_at)}</p>
</div>
<div className="text-right">
<p className="font-semibold text-slate-950">{getOrderStatusLabel(order.status)}</p>
<p className="mt-1 text-xs text-slate-600">Estimated delivery {formatDeliveryRange(order.estimated_delivery_from, order.estimated_delivery_to)}</p>
</div>
</div>
<div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
<div className="flex min-w-0 flex-1 items-center gap-3">
{items.slice(0, 3).map((item) => {
const href = `/products/${encodeURIComponent(item.product_slug)}${
item.variant_id ? `?variant=${encodeURIComponent(item.variant_id)}` : ""
}`;
return (
<div key={item.id} className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
<Link href={href} className="absolute inset-0 z-10">
{item.image_url ? <Image src={item.image_url} alt="" fill unoptimized sizes="56px" className="object-cover" /> : <PackageSearch aria-hidden="true" className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-slate-400" />}
</Link>
</div>

);
})}
<p className="min-w-0 text-sm text-slate-700">
{items.length ? `${items.length} ${items.length === 1 ? "item" : "items"} · ${items.slice(0, 2).map((item) => item.product_name).join(", ")}${items.length > 2 ? ", and more" : ""}` : "Order details"}
</p>
</div>
<div className="flex items-center justify-between gap-4 sm:justify-end">
<p className="font-bold text-slate-950">{formatOrderPrice(order.total)}</p>
<Link href={`/account/orders/${encodeURIComponent(order.id)}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50">
Details
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</div>
</div>
</article>
</li>
);
})}
</ul>
) : (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
<PackageSearch aria-hidden="true" className="mx-auto size-9 text-emerald-700" />
<h2 className="mt-4 text-xl font-semibold text-slate-950">No orders yet</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">When you place a demo order, its delivery details will appear here.</p>
<Link href="/#products" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-[#38df91]">
Explore products
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</section>
)}
</main>
);
}

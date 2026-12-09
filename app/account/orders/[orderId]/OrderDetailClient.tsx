"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
ArrowLeft,
Check,
Clock3,
LoaderCircle,
MapPin,
PackageCheck,
Truck,
} from "lucide-react";
import {
formatDeliveryRange,
getOrderItemImageUrl,
formatOrderDate,
formatOrderPrice,
getOrderStatusLabel,
type Order,
} from "../../../utils/orders";
import { createClient, hasSupabaseConfig } from "../../../utils/supabase/client";

const ORDER_STEPS = [
{ status: "placed", label: "Order placed", description: "Your demo order is confirmed." },
{ status: "processing", label: "Preparing order", description: "The items are being prepared for delivery." },
{ status: "shipped", label: "On the way", description: "Tracking details will appear when the order is dispatched." },
{ status: "delivered", label: "Delivered", description: "Your order has arrived." },
] as const;

const STATUS_PROGRESS: Record<Order["status"], number> = {
placed: 0,
processing: 1,
shipped: 2,
delivered: 3,
};

function getAddressLines(address: Record<string, string>) {
return [
address.full_name,
address.address1,
address.address2,
[address.city, address.region, address.postal_code].filter(Boolean).join(", "),
address.country,
].filter(Boolean);
}

function getDeliveryDetails(type: "standard" | "express" | "vehicle") {
if (type === "vehicle") {
return {
label: "Vehicle delivery",
description: "Vehicle preparation and delivery typically take 3–6 weeks. A delivery appointment will be arranged.",
};
}
return type === "express"
? { label: "Express delivery", description: "Estimated delivery in 2–3 days." }
: { label: "Standard delivery", description: "Estimated delivery in 5–8 days." };
}

export default function OrderDetailClient({ orderId }: { orderId: string }) {
const configured = hasSupabaseConfig();
const [user, setUser] = useState<User | null>(null);
const [order, setOrder] = useState<Order | null>(null);
const [loading, setLoading] = useState(configured);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
if (!configured || !orderId) return;

let isMounted = true;
let request = 0;
const supabase = createClient();

const loadOrder = async (nextUser: User | null) => {
const currentRequest = ++request;
setUser(nextUser);
setOrder(null);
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
"id, order_number, status, shipping_method, shipping_address, subtotal, shipping_amount, tax_amount, total, premium_shipping_applied, estimated_delivery_from, estimated_delivery_to, created_at, order_items(id, product_id, product_name, product_slug, image_url, quantity, unit_price, delivery_type, estimated_delivery_from, estimated_delivery_to)",
)
.eq("id", orderId)
.eq("user_id", nextUser.id)
.maybeSingle();
if (queryError) throw queryError;
if (!isMounted || currentRequest !== request) return;
if (!data) {
setError("We couldn't find that order in your account.");
return;
}
const loadedOrder = data as unknown as Order;
setOrder({
...loadedOrder,
order_items: loadedOrder.order_items?.map((item) => ({
...item,
image_url: getOrderItemImageUrl(item.image_url),
})),
});
} catch (loadError: unknown) {
if (!isMounted || currentRequest !== request) return;
console.error("Could not load the order details.", loadError);
setError("We couldn't load this order. Please try again.");
} finally {
if (isMounted && currentRequest === request) setLoading(false);
}
};

const {
data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
void loadOrder(session?.user ?? null);
});
void supabase.auth.getSession().then(({ data, error: sessionError }) => {
if (sessionError) throw sessionError;
void loadOrder(data.session?.user ?? null);
}).catch((sessionError: unknown) => {
if (!isMounted) return;
console.error("Could not check the order session.", sessionError);
setError("We couldn't check your account. Please refresh and try again.");
setLoading(false);
});

return () => {
isMounted = false;
request += 1;
subscription.unsubscribe();
};
}, [configured, orderId]);

return (
<main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
<Link href="/account/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950">
<ArrowLeft aria-hidden="true" className="size-4" />
All orders
</Link>
{error && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{error}</p>}
{!configured ? (
<p className="mt-8 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Order details are not connected to Supabase yet.</p>
) : loading ? (
<div role="status" className="mt-8 flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
<LoaderCircle aria-label="Loading order" className="size-7 animate-spin text-emerald-700" />
</div>
) : !user ? (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<h1 className="text-xl font-semibold text-slate-950">Sign in to view this order</h1>
<Link href={`/login?redirect=${encodeURIComponent(`/account/orders/${orderId}`)}`} className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-[#38df91]">Sign in</Link>
</section>
) : order ? (
<>
<section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-7">
<div className="flex items-start gap-3">
<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"><Check aria-hidden="true" className="size-5" /></span>
<div className="min-w-0">
<p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">Demo order placed</p>
<h1 className="mt-1 text-2xl font-semibold text-slate-950">Thanks for your order</h1>
<p className="mt-2 text-sm leading-6 text-slate-700">Order <strong>{order.order_number}</strong> was saved on {formatOrderDate(order.created_at)}. No payment was collected.</p>
</div>
</div>
</section>

<div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
<div className="space-y-6">
<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
<div className="flex items-start justify-between gap-4">
<div>
<h2 className="text-lg font-semibold text-slate-950">Delivery progress</h2>
<p className="mt-1 text-sm text-slate-600">Current status: {getOrderStatusLabel(order.status)}</p>
</div>
<Truck aria-hidden="true" className="size-5 text-emerald-800" />
</div>
<p className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-700">
Estimated arrival: <strong>{formatDeliveryRange(order.estimated_delivery_from, order.estimated_delivery_to)}</strong>
{order.order_items?.some((item) => item.delivery_type === "vehicle") && " · Vehicle delivery typically takes 3–6 weeks."}
</p>
<ol className="mt-6 space-y-5">
{ORDER_STEPS.map((step, index) => {
const complete = STATUS_PROGRESS[order.status] >= index;
const current = STATUS_PROGRESS[order.status] === index;
return (
<li key={step.status} className="flex gap-3">
<span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${complete ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-400"}`}>
{complete ? <Check aria-hidden="true" className="size-4" /> : <Clock3 aria-hidden="true" className="size-4" />}
</span>
<span className="pt-1">
<span className={`block text-sm font-semibold ${current ? "text-emerald-900" : "text-slate-900"}`}>{step.label}</span>
<span className="mt-1 block text-sm leading-5 text-slate-600">{step.description}</span>
</span>
</li>
);
})}
</ol>
</section>

<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
<div className="border-b border-slate-100 px-5 py-4 sm:px-6">
<h2 className="text-lg font-semibold text-slate-950">Items in this order</h2>
</div>
<ul className="divide-y divide-slate-100">
{(order.order_items ?? []).map((item) => {
const delivery = getDeliveryDetails(item.delivery_type);
return (
<li key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:p-6">
<div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
{item.image_url ? (
<Link href={`/products/${encodeURIComponent(item.product_slug)}`} className="absolute inset-0">
<Image src={item.image_url} alt={item.product_name} fill unoptimized sizes="80px" className="object-cover" />
</Link>
) : (
<PackageCheck aria-hidden="true" className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 text-slate-400" />
)}
</div>
<div className="min-w-0 flex-1">
<Link href={`/products/${encodeURIComponent(item.product_slug)}`} className="font-semibold text-slate-950 hover:text-emerald-800">{item.product_name}</Link>
<p className="mt-1 text-sm text-slate-600">Quantity: {item.quantity}</p>
<p className="mt-2 text-sm font-medium text-emerald-800">{delivery.label}</p>
<p className="mt-1 text-sm text-slate-600">
{item.delivery_type === "vehicle"
? delivery.description
: `${delivery.description} ${formatDeliveryRange(item.estimated_delivery_from, item.estimated_delivery_to)}`}
</p>
</div>
<p className="shrink-0 font-semibold text-slate-950">{formatOrderPrice(item.unit_price * item.quantity)}</p>
</li>
);
})}
</ul>
</section>
</div>

<aside className="space-y-5">
<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
<div className="flex items-center gap-2">
<MapPin aria-hidden="true" className="size-4 text-emerald-800" />
<h2 className="font-semibold text-slate-950">Delivering to</h2>
</div>
<address className="mt-3 space-y-1 text-sm not-italic leading-5 text-slate-600">
{getAddressLines(order.shipping_address ?? {}).map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}
</address>
{order.premium_shipping_applied && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">A complimentary Premium shipping benefit was applied to this order.</p>}
</section>
<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
<h2 className="font-semibold text-slate-950">Order summary</h2>
<dl className="mt-4 space-y-3 text-sm">
<div className="flex justify-between gap-3 text-slate-600"><dt>Subtotal</dt><dd>{formatOrderPrice(order.subtotal)}</dd></div>
<div className="flex justify-between gap-3 text-slate-600"><dt>Shipping</dt><dd>{order.shipping_amount ? formatOrderPrice(order.shipping_amount) : "Free"}</dd></div>
<div className="flex justify-between gap-3 text-slate-600"><dt>Taxes</dt><dd>{order.tax_amount ? formatOrderPrice(order.tax_amount) : "Not calculated"}</dd></div>
<div className="border-t border-slate-200 pt-3 text-base font-bold text-slate-950"><div className="flex justify-between gap-3"><dt>Total</dt><dd>{formatOrderPrice(order.total)}</dd></div></div>
</dl>
<p className="mt-3 text-xs leading-5 text-slate-500">Demo order only. This order has not been paid for.</p>
</section>
</aside>
</div>
</>
) : (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
<h1 className="text-xl font-semibold text-slate-950">Order unavailable</h1>
<p className="mt-2 text-sm text-slate-600">This order may have been removed or belongs to another account.</p>
</section>
)}
</main>
);
}

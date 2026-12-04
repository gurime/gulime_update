"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
ArrowLeft,
Bookmark,
BookmarkCheck,
LoaderCircle,
Minus,
Plus,
ShoppingBag,
Trash2,
} from "lucide-react";
import PremiumPrice from "../Components/PremiumPrice";
import { getPremiumPrice, hasActivePremiumSubscription } from "../utils/premium";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type CartProduct = {
id: string;
name: string;
slug: string;
description: string | null;
price: number;
inventory_count: number;
image_url: string | null;
premium_discount_percent: number;
};

type CartLine = {
product_id: string;
quantity: number;
saved_for_later: boolean;
products: CartProduct | CartProduct[] | null;
};

function getProduct(line: CartLine) {
return Array.isArray(line.products)
? line.products[0] ?? null
: line.products;
}

function formatPrice(price: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(price);
}

export default function CartPage() {
const supabaseConfigured = hasSupabaseConfig();
const [lines, setLines] = useState<CartLine[]>([]);
const [userId, setUserId] = useState<string | null>(null);
const [isPremium, setIsPremium] = useState(false);
const [loading, setLoading] = useState(supabaseConfigured);
const [busyProductId, setBusyProductId] = useState<string | null>(null);
const [error, setError] = useState<string | null>(null);
const [status, setStatus] = useState<string | null>(null);
const [requiresSignIn, setRequiresSignIn] = useState(false);
const pageError =
error ?? (!supabaseConfigured ? "The cart is not connected yet." : null);

useEffect(() => {
if (!supabaseConfigured) return;

let isMounted = true;
let cartRequest = 0;
let premiumRequest = 0;
let currentUserId: string | null = null;
const supabase = createClient();

const loadCart = async (activeUserId: string) => {
const request = ++cartRequest;
const { data, error: cartError } = await supabase
.from("cart_items")
.select(
"product_id, quantity, saved_for_later, products(id, name, slug, description, price, inventory_count, image_url, premium_discount_percent)",
)
.eq("user_id", activeUserId)
.order("created_at", { ascending: false });

if (!isMounted || request !== cartRequest) return;
if (cartError) throw cartError;
setLines((data ?? []) as unknown as CartLine[]);
setLoading(false);
setError(null);
};

const loadPremiumStatus = async (activeUserId: string) => {
const request = ++premiumRequest;

try {
const active = await hasActivePremiumSubscription(activeUserId);
if (!isMounted || request !== premiumRequest) return;
setIsPremium(active);
} catch (loadError: unknown) {
if (!isMounted || request !== premiumRequest) return;
console.error("Could not load the user's subscription status.", loadError);
setIsPremium(false);
}
};

const handleAuthChange = (
_event: string,
session: { user: { id: string } } | null,
) => {
if (!isMounted) return;
const activeUserId = session?.user.id ?? null;
const userChanged = currentUserId !== activeUserId;
currentUserId = activeUserId;
cartRequest += 1;
if (userChanged) {
premiumRequest += 1;
setIsPremium(false);
}
setUserId(activeUserId);
setRequiresSignIn(!activeUserId);
setLoading(Boolean(activeUserId));
setError(null);
setLines([]);

if (!activeUserId) {
premiumRequest += 1;
setIsPremium(false);
return;
}

window.setTimeout(() => {
void loadCart(activeUserId).catch((loadError: unknown) => {
if (!isMounted) return;
console.error("Could not load the cart.", loadError);
setError("We couldn't load your cart. Please try again.");
setLoading(false);
});
void loadPremiumStatus(activeUserId);
}, 0);
};

const handlePremiumUpdated = () => {
if (currentUserId) void loadPremiumStatus(currentUserId);
};

const {
data: { subscription },
} = supabase.auth.onAuthStateChange(handleAuthChange);
window.addEventListener("premium-updated", handlePremiumUpdated);

void supabase.auth.getSession().then(({ data, error: sessionError }) => {
if (!isMounted) return;
if (sessionError) throw sessionError;

const activeUserId = data.session?.user.id ?? null;
currentUserId = activeUserId;
setUserId(activeUserId);
setRequiresSignIn(!activeUserId);
if (!activeUserId) {
premiumRequest += 1;
setIsPremium(false);
setLoading(false);
return;
}

void loadPremiumStatus(activeUserId);
return loadCart(activeUserId);
}).catch((loadError: unknown) => {
if (!isMounted) return;
console.error("Could not initialize the cart.", loadError);
setError("We couldn't load your cart. Please try again.");
setLoading(false);
});

return () => {
isMounted = false;
premiumRequest += 1;
window.removeEventListener("premium-updated", handlePremiumUpdated);
subscription.unsubscribe();
};
}, [supabaseConfigured]);

const cartLines = lines.filter((line) => !line.saved_for_later);
const savedLines = lines.filter((line) => line.saved_for_later);
const subtotal = cartLines.reduce((total, line) => {
const product = getProduct(line);
const unitPrice =
product && isPremium && product.premium_discount_percent > 0
? getPremiumPrice(product.price, product.premium_discount_percent)
: product?.price ?? 0;
return total + unitPrice * line.quantity;
}, 0);
const regularSubtotal = cartLines.reduce((total, line) => {
const product = getProduct(line);
return total + (product?.price ?? 0) * line.quantity;
}, 0);
const premiumSavings = regularSubtotal - subtotal;
const hasPremiumEligibleItems = cartLines.some((line) => {
const product = getProduct(line);
return (product?.premium_discount_percent ?? 0) > 0;
});
const itemCount = cartLines.reduce((total, line) => total + line.quantity, 0);

const updateLine = async (
line: CartLine,
changes: Partial<Pick<CartLine, "quantity" | "saved_for_later">>,
) => {
if (!userId) return;

setBusyProductId(line.product_id);
setError(null);
setStatus(null);

try {
const supabase = createClient();
const { error: updateError } = await supabase
.from("cart_items")
.update(changes)
.eq("user_id", userId)
.eq("product_id", line.product_id);
if (updateError) throw updateError;

const { data, error: cartError } = await supabase
.from("cart_items")
.select(
"product_id, quantity, saved_for_later, products(id, name, slug, description, price, inventory_count, image_url, premium_discount_percent)",
)
.eq("user_id", userId)
.order("created_at", { ascending: false });
if (cartError) throw cartError;

setLines((data ?? []) as unknown as CartLine[]);
setStatus(
changes.saved_for_later === undefined
? "Cart updated."
: changes.saved_for_later
? "Item saved for later."
: "Item moved back to your cart.",
);
window.dispatchEvent(new Event("cart-updated"));
} catch (updateError: unknown) {
console.error("Could not update the cart item.", updateError);
setError("We couldn't update that item. Please try again.");
} finally {
setBusyProductId(null);
}
};

const removeLine = async (line: CartLine) => {
if (!userId) return;

setBusyProductId(line.product_id);
setError(null);
setStatus(null);

try {
const supabase = createClient();
const { error: deleteError } = await supabase
.from("cart_items")
.delete()
.eq("user_id", userId)
.eq("product_id", line.product_id);
if (deleteError) throw deleteError;

setLines((current) =>
current.filter((item) => item.product_id !== line.product_id),
);
setStatus("Item removed.");
window.dispatchEvent(new Event("cart-updated"));
} catch (deleteError: unknown) {
console.error("Could not remove the cart item.", deleteError);
setError("We couldn't remove that item. Please try again.");
} finally {
setBusyProductId(null);
}
};

return (
<div className="min-h-full bg-[#f7f8f5]">
<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
<Link
href="/"
className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
>
<ArrowLeft aria-hidden="true" className="size-4" />
Continue shopping
</Link>

<div className="mt-6 flex flex-wrap items-end justify-between gap-3">
<div>
<p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-800">
Your Gulime
</p>
<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
Shopping cart
</h1>
</div>
{!loading && !requiresSignIn && (
<p className="text-sm text-slate-600">
{itemCount} {itemCount === 1 ? "item" : "items"} in your cart
</p>
)}
</div>

{pageError && (
<p
role="alert"
className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
>
{pageError}
</p>
)}
{status && (
<p
role="status"
className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
>
{status}
</p>
)}
{!loading && !isPremium && hasPremiumEligibleItems && (
<p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
Selected items have member pricing.{" "}
<Link href="/premium" className="font-semibold underline underline-offset-2">
Explore Gulime Premium
</Link>
</p>
)}

{loading ? (
<div className="mt-8 flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
<LoaderCircle
aria-label="Loading cart"
className="size-7 animate-spin text-emerald-700"
/>
</div>
) : requiresSignIn ? (
<div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
<ShoppingBag
aria-hidden="true"
className="mx-auto size-10 text-emerald-700"
/>
<h2 className="mt-4 text-xl font-semibold text-slate-950">
Sign in to see your cart
</h2>
<p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
Your cart and saved items are kept with your Gulime account.
</p>
<Link
href="/login?redirect=%2Fcart"
className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
Sign in or create an account
</Link>
</div>
) : !pageError && !lines.length ? (
<div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
<ShoppingBag
aria-hidden="true"
className="mx-auto size-10 text-emerald-700"
/>
<h2 className="mt-4 text-xl font-semibold text-slate-950">
Your cart is waiting for something good.
</h2>
<p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
Browse the demo collection and add something you love. You can
move items to “Saved for later” whenever you like.
</p>
<Link
href="/#products"
className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
Explore products
</Link>
</div>
) : !pageError ? (
<div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
<div className="space-y-6">
<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
<div className="border-b border-slate-200 px-5 py-4 sm:px-6">
<h2 className="text-lg font-semibold text-slate-950">
Cart items
</h2>
</div>
{cartLines.length ? (
<ul className="divide-y divide-slate-200">
{cartLines.map((line) => {
const product = getProduct(line);
const busy = busyProductId === line.product_id;
const unitPrice =
product && isPremium && product.premium_discount_percent > 0
? getPremiumPrice(product.price, product.premium_discount_percent)
: product?.price ?? 0;

return (
<li
key={line.product_id}
className="flex flex-col gap-4 p-5 sm:flex-row sm:p-6"
>
<div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-32">
{product?.image_url && (
<Link href={`/products/${encodeURIComponent(product.slug)}`} className="absolute inset-0"><Image
src={product.image_url}
alt={product.name}
fill
unoptimized
sizes="(max-width: 640px) 100vw, 128px"
className="object-cover"
/>
</Link>
)}
</div>
<div className="flex min-w-0 flex-1 flex-col">
<div className="flex flex-wrap items-start justify-between gap-2">
<div>
<h3 className="font-semibold text-slate-950">
{product?.name ?? "Unavailable item"}
</h3>
<p className="mt-1 text-sm text-slate-600">
{product
? product.inventory_count > 0
? `${product.inventory_count} available`
: "Currently out of stock"
: "This product is no longer available."}
</p>
</div>
{product && (
<div className="text-right">
<p className="text-lg font-bold text-slate-950">
{formatPrice(unitPrice * line.quantity)}
</p>
{product.premium_discount_percent > 0 && isPremium ? (
<p className="text-xs text-slate-500 line-through">
{formatPrice(product.price * line.quantity)}
</p>
) : null}
</div>
)}
</div>
<div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
{product && (
<div
role="group"
aria-label={`Quantity: ${line.quantity}`}
className="inline-flex items-center rounded-lg border border-slate-300"
>
<button
type="button"
aria-label="Decrease quantity"
disabled={busy || line.quantity <= 1}
onClick={() =>
void updateLine(line, {
quantity: line.quantity - 1,
})
}
className="grid size-9 place-items-center rounded-l-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
>
<Minus aria-hidden="true" className="size-4" />
</button>
<span className="min-w-9 text-center text-sm font-semibold">
{line.quantity}
</span>
<button
type="button"
aria-label="Increase quantity"
disabled={
busy ||
line.quantity >= product.inventory_count
}
onClick={() =>
void updateLine(line, {
quantity: line.quantity + 1,
})
}
className="grid size-9 place-items-center rounded-r-lg text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
>
<Plus aria-hidden="true" className="size-4" />
</button>
</div>
)}
<button
type="button"
disabled={busy}
onClick={() =>
void updateLine(line, { saved_for_later: true })
}
className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 transition hover:text-emerald-950 disabled:opacity-50"
>
<Bookmark
aria-hidden="true"
className="size-4"
/>
Save for later
</button>
<button
type="button"
disabled={busy}
onClick={() => void removeLine(line)}
className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-rose-700 disabled:opacity-50"
>
<Trash2 aria-hidden="true" className="size-4" />
Remove
</button>
{busy && (
<LoaderCircle
aria-label="Updating item"
className="size-4 animate-spin text-emerald-700"
/>
)}
</div>
</div>
</li>
);
})}
</ul>
) : (
<div className="px-5 py-8 text-sm text-slate-600 sm:px-6">
Your cart is empty. Your saved items are still below.
</div>
)}
</section>

<section
id="saved-for-later"
className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
>
<div className="border-b border-slate-200 px-5 py-4 sm:px-6">
<h2 className="text-lg font-semibold text-slate-950">
Saved for later
<span className="ml-2 text-sm font-medium text-slate-500">
({savedLines.length})
</span>
</h2>
</div>
{savedLines.length ? (
<ul className="divide-y divide-slate-200">
{savedLines.map((line) => {
const product = getProduct(line);
const busy = busyProductId === line.product_id;

return (
<li
key={line.product_id}
className="flex flex-col gap-4 p-5 sm:flex-row sm:p-6"
>
<div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-28">
{product?.image_url && (
<Link href={`/products/${encodeURIComponent(product.slug)}`} className="absolute inset-0">
<Image
src={product.image_url}
alt={product.name}
title={product.name}
fill
unoptimized
sizes="(max-width: 640px) 100vw, 112px"
className="object-cover"
/>
</Link>
)}
</div>
<div className="flex min-w-0 flex-1 flex-col">
<div className="flex flex-wrap items-start justify-between gap-2">
<div>
<h3 className="font-semibold text-slate-950">
{product?.name ?? "Unavailable item"}
</h3>
<p className="mt-1 text-sm text-slate-600">
{product
? product.inventory_count > 0
? `${product.inventory_count} available`
: "Currently out of stock"
: "This product is no longer available."}
</p>
</div>
{product && (
<div>
<p className="text-lg font-bold text-slate-950">
{formatPrice(product.price)}
</p>
{isPremium && product.premium_discount_percent > 0 && (
<PremiumPrice
price={product.price}
discountPercent={product.premium_discount_percent}
/>
)}
</div>
)}
</div>
<div className="mt-auto flex flex-wrap items-center gap-4 pt-5">
<button
type="button"
disabled={
busy ||
!product ||
product.inventory_count <= 0
}
onClick={() =>
void updateLine(line, {
saved_for_later: false,
quantity: Math.min(
line.quantity,
product?.inventory_count ?? 0,
),
})
}
className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950 disabled:opacity-50"
>
<BookmarkCheck
aria-hidden="true"
className="size-4"
/>
Move to cart
</button>
<button
type="button"
disabled={busy}
onClick={() => void removeLine(line)}
className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-rose-700 disabled:opacity-50"
>
<Trash2 aria-hidden="true" className="size-4" />
Remove
</button>
</div>
</div>
</li>
);
})}
</ul>
) : (
<p className="px-5 py-8 text-sm text-slate-600 sm:px-6">
Items you save will be kept here for next time.
</p>
)}
</section>
</div>

<aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-36">
<h2 className="text-lg font-semibold text-slate-950">
Order summary
</h2>
<div className="mt-5 flex justify-between text-sm text-slate-600">
<span>Items ({itemCount})</span>
<span className="font-semibold text-slate-900">
{formatPrice(subtotal)}
</span>
</div>
<div className="mt-3 flex justify-between text-sm text-slate-600">
<span>Shipping</span>
<span>Calculated at checkout</span>
</div>
{premiumSavings > 0 && (
<div className="mt-3 flex justify-between text-sm font-semibold text-emerald-800">
<span>Premium savings</span>
<span>-{formatPrice(premiumSavings)}</span>
</div>
)}
<div className="my-5 border-t border-slate-200" />
<div className="flex justify-between text-base font-bold text-slate-950">
<span>Subtotal</span>
<span>{formatPrice(subtotal)}</span>
</div>
<button
type="button"
disabled
title="Checkout is not connected yet."
className="mt-5 min-h-11 w-full cursor-not-allowed rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-bold text-slate-500"
>
Checkout coming soon
</button>
<p className="mt-3 text-xs leading-5 text-slate-500">
Checkout and payment processing have not been set up yet. No
payment can be made from this cart.
</p>
<Link
href="/"
className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
>
<ArrowLeft aria-hidden="true" className="size-4" />
Keep shopping
</Link>
</aside>
</div>
) : null}
</div>
</div>
);
}

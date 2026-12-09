"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
AlertCircle,
ArrowLeft,
ArrowRight,
CheckCircle2,
Heart,
LoaderCircle,
LockKeyhole,
ShoppingBag,
ShoppingCart,
Trash2,
} from "lucide-react";
import { createClient, hasSupabaseConfig } from "../../utils/supabase/client";

type WishlistProduct = {
id: string;
name: string;
slug: string;
price: number;
inventory_count: number;
image_url: string | null;
premium_discount_percent: number;
};

type WishlistLine = {
product_id: string;
quantity: number;
products: WishlistProduct | WishlistProduct[] | null;
};

function getProduct(line: WishlistLine) {
return Array.isArray(line.products) ? line.products[0] ?? null : line.products;
}

export default function WishlistPage() {
const configured = hasSupabaseConfig();
const [user, setUser] = useState<User | null>(null);
const [lines, setLines] = useState<WishlistLine[]>([]);
const [loading, setLoading] = useState(configured);
const [busyProductId, setBusyProductId] = useState<string | null>(null);
const [error, setError] = useState<string | null>(null);
const [status, setStatus] = useState<string | null>(null);

useEffect(() => {
if (!configured) return;

let isMounted = true;
let request = 0;
const supabase = createClient();

const loadWishlist = async (userId: string) => {
const currentRequest = ++request;
setLoading(true);
const { data, error: queryError } = await supabase
.from("cart_items")
.select("product_id, quantity, products(id, name, slug, price, inventory_count, image_url, premium_discount_percent)")
.eq("user_id", userId)
.eq("saved_for_later", true)
.order("created_at", { ascending: false });

if (!isMounted || currentRequest !== request) return;
if (queryError) throw queryError;
setLines((data ?? []) as unknown as WishlistLine[]);
};

const handleSession = (nextUser: User | null) => {
if (!isMounted) return;
setUser(nextUser);
setError(null);
setStatus(null);
if (!nextUser) {
setLines([]);
setLoading(false);
return;
}
void loadWishlist(nextUser.id).catch((loadError: unknown) => {
if (!isMounted) return;
console.error("Could not load the wishlist.", loadError);
setError("We couldn't load your wishlist. Please try again.");
}).finally(() => {
if (isMounted) setLoading(false);
});
};

const {
data: { subscription: authSubscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
handleSession(session?.user ?? null);
});

void supabase.auth.getSession().then(({ data, error: sessionError }) => {
if (sessionError) throw sessionError;
handleSession(data.session?.user ?? null);
}).catch((sessionError: unknown) => {
if (!isMounted) return;
console.error("Could not check the wishlist session.", sessionError);
setError("We couldn't check your account. Please refresh and try again.");
setLoading(false);
});

return () => {
isMounted = false;
request += 1;
authSubscription.unsubscribe();
};
}, [configured]);

const reloadWishlist = async (userId: string) => {
const supabase = createClient();
const { data, error: queryError } = await supabase
.from("cart_items")
.select("product_id, quantity, products(id, name, slug, price, inventory_count, image_url, premium_discount_percent)")
.eq("user_id", userId)
.eq("saved_for_later", true)
.order("created_at", { ascending: false });
if (queryError) throw queryError;
setLines((data ?? []) as unknown as WishlistLine[]);
};

const moveToCart = async (line: WishlistLine) => {
if (!user) return;
const product = getProduct(line);
if (!product || product.inventory_count <= 0) return;

setBusyProductId(line.product_id);
setError(null);
setStatus(null);
try {
const supabase = createClient();
const { error: updateError } = await supabase
.from("cart_items")
.update({ saved_for_later: false, quantity: Math.max(1, Math.min(line.quantity, product.inventory_count)) })
.eq("user_id", user.id)
.eq("product_id", line.product_id);
if (updateError) throw updateError;
await reloadWishlist(user.id);
setStatus("Item moved to your cart.");
window.dispatchEvent(new Event("cart-updated"));
} catch (updateError: unknown) {
console.error("Could not move the wishlist item.", updateError);
setError("We couldn't move that item. Please try again.");
} finally {
setBusyProductId(null);
}
};

const removeItem = async (line: WishlistLine) => {
if (!user) return;
setBusyProductId(line.product_id);
setError(null);
setStatus(null);
try {
const supabase = createClient();
const { error: deleteError } = await supabase
.from("cart_items")
.delete()
.eq("user_id", user.id)
.eq("product_id", line.product_id);
if (deleteError) throw deleteError;
await reloadWishlist(user.id);
setStatus("Item removed from your wishlist.");
window.dispatchEvent(new Event("cart-updated"));
} catch (deleteError: unknown) {
console.error("Could not remove the wishlist item.", deleteError);
setError("We couldn't remove that item. Please try again.");
} finally {
setBusyProductId(null);
}
};

return (

<main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">

{/* Back navigation */}
<Link
href="/account"
className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
>
<ArrowLeft aria-hidden="true" className="size-4" />
Back to account
</Link>

{/* Promotional announcement */}
<div className="mt-6 flex flex-wrap items-center justify-center gap-2 rounded-xl bg-emerald-950 px-4 py-3 text-center text-sm font-medium text-white">
<Heart aria-hidden="true" className="size-4 text-emerald-300" />
<span>Good things are worth saving. Keep your favorite finds close.</span>
</div>

{/* Hero banner */}
<section className="relative mt-6 overflow-hidden rounded-3xl bg-linear-to-br from-emerald-950 via-emerald-800 to-emerald-600 px-6 py-10 shadow-lg sm:px-10 sm:py-14">
<div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full border border-white/10 bg-white/5" />
<div className="pointer-events-none absolute -bottom-36 right-28 size-72 rounded-full border border-white/10 bg-white/5" />

<div className="relative z-10 max-w-2xl">
<span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-100">
<Heart className="size-3.5" />
Your personal collection
</span>

<h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
Your favorites,<br className="hidden sm:block" /> all in one place.
</h1>

<p className="mt-4 max-w-lg text-sm leading-7 text-emerald-50 sm:text-base">
Save the things you love and come back whenever you&apos;re ready.
Your next favorite find might be waiting here.
</p>

<div className="mt-7 flex flex-wrap items-center gap-3">
<Link
href="/#products"
className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50"
>
Explore products
<ArrowRight className="size-4" />
</Link>

{user && (
<span className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
<Heart className="size-4 text-emerald-200" />
{lines.length} {lines.length === 1 ? "saved item" : "saved items"}
</span>
)}
</div>
</div>

<div className="pointer-events-none absolute bottom-5 right-8 hidden sm:block">
<div className="flex size-32 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-sm">
<Heart className="size-16 fill-white/15 text-white/90" />
</div>
</div>
</section>

{/* Error message */}
{error && (
<div
role="alert"
className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-900"
>
<AlertCircle className="mt-0.5 size-5 shrink-0" />
{error}
</div>
)}

{/* Success message */}
{status && (
<div
role="status"
className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900"
>
<CheckCircle2 className="mt-0.5 size-5 shrink-0" />
{status}
</div>
)}

{/* Configuration warning */}
{!configured ? (
<section className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
<AlertCircle className="size-8 text-amber-500" />
<h2 className="mt-4 text-xl font-bold text-slate-950">
Wishlist connection unavailable
</h2>
<p className="mt-2 text-sm leading-7 text-slate-600">
Wishlist services are not connected to Supabase yet.
</p>
</section>

) : loading ? (
/* Loading state */
<section
role="status"
className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white shadow-sm"
>
<div className="flex size-16 items-center justify-center rounded-full bg-emerald-50">
<LoaderCircle
aria-label="Loading wishlist"
className="size-8 animate-spin text-emerald-700"
/>
</div>
<p className="mt-4 font-semibold text-slate-900">
Gathering your favorites...
</p>
<p className="mt-1 text-sm text-slate-500">
Just a moment while we load your wishlist.
</p>
</section>

) : !user ? (
/* Sign-in state */
<section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
<div className="grid items-center gap-8 p-7 sm:grid-cols-2 sm:p-10">
<div>
<span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
<LockKeyhole className="size-3.5" />
Members only
</span>

<h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
Your wishlist is waiting for you.
</h2>

<p className="mt-3 text-sm leading-7 text-slate-600">
Sign in or create a Gulime account to save your favorite
products and access them whenever you shop.
</p>

<div className="mt-7 flex flex-wrap gap-3">
<Link
href="/login?tab=signup&redirect=%2Faccount%2Fwishlist"
className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
>
Create account
<ArrowRight className="size-4" />
</Link>

<Link
href="/login?redirect=%2Faccount%2Fwishlist"
className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
>
Sign in
</Link>
</div>
</div>

<div className="flex min-h-52 items-center justify-center rounded-3xl bg-linear-to-br from-emerald-50 to-green-100">
<div className="flex size-32 items-center justify-center rounded-full bg-white shadow-sm">
<Heart className="size-16 text-emerald-600" />
</div>
</div>
</div>
</section>

) : (
/* Wishlist content */
<section className="mt-8">

<div className="mb-5 flex flex-wrap items-end justify-between gap-4">
<div>
<p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
Your collection
</p>
<h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
Saved for later
</h2>
<p className="mt-2 text-sm text-slate-600">
Everything you&apos;ve been keeping an eye on.
</p>
</div>

<span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">
{lines.length} {lines.length === 1 ? "item" : "items"}
</span>
</div>

{lines.length ? (
<div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
<ul className="divide-y divide-slate-100">
{lines.map((line) => {
const product = getProduct(line);
const busy = busyProductId === line.product_id;

return (
<li
key={line.product_id}
className="group flex flex-col gap-5 p-5 transition hover:bg-emerald-50/30 sm:flex-row sm:items-center sm:p-6"
>
{/* Product image */}
<div className="relative size-32 shrink-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50 sm:size-36">
{product?.image_url ? (
<Link
href={`/products/${encodeURIComponent(product.slug)}`}
className="absolute inset-0"
>
<Image
src={product.image_url}
alt={product.name}
fill
unoptimized
sizes="(max-width: 640px) 128px, 144px"
className="object-cover transition duration-500 group-hover:scale-105"
/>
</Link>
) : (
<div className="flex h-full items-center justify-center">
<Heart className="size-9 text-slate-300" />
</div>
)}
</div>

{/* Product information */}
<div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
<div className="flex flex-wrap items-start justify-between gap-3">
<div className="min-w-0">
{product ? (
<Link
href={`/products/${encodeURIComponent(product.slug)}`}
className="text-lg font-bold text-slate-950 transition hover:text-emerald-700"
>
{product.name}
</Link>
) : (
<p className="text-lg font-bold text-slate-950">
Unavailable item
</p>
)}

{product && (
<div className="mt-2">
{product.inventory_count > 0 ? (
<span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
<span className="size-1.5 rounded-full bg-emerald-500" />
{product.inventory_count} available
</span>
) : (
<span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
<span className="size-1.5 rounded-full bg-amber-500" />
Currently out of stock
</span>
)}
</div>
)}

{!product && (
<p className="mt-2 text-sm text-slate-500">
This product is no longer available.
</p>
)}
</div>

{product && (
<p className="text-xl font-extrabold tracking-tight text-emerald-800">
${product.price.toFixed(2)}
</p>
)}
</div>

{/* Actions */}
<div className="flex flex-wrap items-center gap-3 pt-1">
<button
type="button"
disabled={
busy ||
!product ||
product.inventory_count <= 0
}
onClick={() => void moveToCart(line)}
className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
>
{busy ? (
<LoaderCircle className="size-4 animate-spin" />
) : (
<ShoppingCart className="size-4" />
)}
Move to cart
</button>

<button
type="button"
disabled={busy}
onClick={() => void removeItem(line)}
className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
>
<Trash2 className="size-4" />
Remove
</button>
</div>
</div>
</li>
);
})}
</ul>

{/* Bottom collection footer */}
<div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
<p className="text-sm text-slate-600">
Keep exploring and discover something new.
</p>
<Link
href="/#products"
className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
>
Continue shopping
<ArrowRight className="size-4" />
</Link>
</div>
</div>

) : (
/* Empty wishlist */
<div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
<div className="flex flex-col items-center px-6 py-14 text-center sm:py-20">
<div className="flex size-24 items-center justify-center rounded-full bg-emerald-50">
<Heart className="size-11 text-emerald-600" />
</div>

<span className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
Your collection starts here
</span>

<h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
Your wishlist is looking a little empty.
</h3>

<p className="mt-3 max-w-md text-sm leading-7 text-slate-600">
Browse Gulime and save the products you love.
They&apos;ll be right here waiting when you return.
</p>

<Link
href="/#products"
className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
>
<ShoppingBag className="size-4" />
Browse products
<ArrowRight className="size-4" />
</Link>
</div>

<div className="border-t border-emerald-100 bg-emerald-50/60 px-5 py-4 text-center">
<p className="text-xs font-medium text-emerald-900">
Discover something you love. Save it for later. Shop when you&apos;re ready.
</p>
</div>
</div>
)}
</section>
)}

</main>

);
}

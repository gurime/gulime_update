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
import StarRating from "../Components/StarRating";
import { addProductToCart } from "../utils/cart";
import { getActiveDealPrices, getBestProductPrice } from "../utils/deals";
import {
getDefaultTeslaExteriorColor,
getTeslaExteriorColorName,
} from "../utils/teslaColors";
import {
formatTeslaBuildOptions,
getTeslaBuildMonthlyEstimate,
getTeslaBuildPurchasePrice,
parseTeslaBuildConfiguration,
} from "../utils/teslaConfigurator";
import { hasActivePremiumSubscription } from "../utils/premium";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type CartProduct = {
id: string;
category_id: string | null;
name: string;
slug: string;
description: string | null;
price: number;
inventory_count: number;
image_url: string | null;
premium_discount_percent: number;
deal_price: number | null;
deal_discount_percent: number;
product_images: {
image_url: string;
exterior_color: string | null;
sort_order: number;
inventory_count: number | null;
}[] | null;
};

type CartLine = {
product_id: string;
exterior_color: string;
quantity: number;
saved_for_later: boolean;
vehicle_configuration: unknown;
products: CartProduct | CartProduct[] | null;
};

type CartCategory = {
name: string;
};

type RelatedProduct = {
id: string;
name: string;
slug: string;
description: string | null;
price: number;
inventory_count: number;
image_url: string | null;
premium_discount_percent: number;
rating_average: number;
rating_count: number;
deal_price: number | null;
deal_discount_percent: number;
};

type RelatedProductsState = {
requestKey: string | null;
categoryName: string | null;
status: "success" | "error";
products: RelatedProduct[];
};

function getProduct(line: CartLine) {
return Array.isArray(line.products)
? line.products[0] ?? null
: line.products;
}

function getCartProductImage(line: CartLine, product: CartProduct) {
const colorImage = product.product_images
?.filter((image) => image.exterior_color === line.exterior_color)
.sort((first, second) => first.sort_order - second.sort_order)[0];

return colorImage?.image_url || product.image_url;
}

function getCartBuildConfiguration(line: CartLine) {
return parseTeslaBuildConfiguration(line.vehicle_configuration);
}

function getCartLineRegularPrice(
line: CartLine,
product: CartProduct,
configuration = getCartBuildConfiguration(line),
) {
return configuration
? getTeslaBuildPurchasePrice(configuration)
: product.price;
}

function getCartLinePrice(
line: CartLine,
product: CartProduct,
isPremium: boolean,
) {
const configuration = getCartBuildConfiguration(line);
return getBestProductPrice({
price: getCartLineRegularPrice(line, product, configuration),
dealPrice: configuration ? null : product.deal_price,
isPremium,
premiumDiscountPercent: product.premium_discount_percent,
});
}

function getCartLineInventory(line: CartLine, product: CartProduct) {
if (!line.exterior_color || !product.product_images?.length) {
return product.inventory_count;
}

return (
[...product.product_images]
.filter((image) => image.exterior_color === line.exterior_color)
.sort((first, second) => first.sort_order - second.sort_order)
.find((image) => image.inventory_count !== null)?.inventory_count ??
product.inventory_count
);
}

async function loadCartLines(userId: string): Promise<CartLine[]> {
const supabase = createClient();
const { data, error } = await supabase
.from("cart_items")
.select(
"product_id, exterior_color, vehicle_configuration, quantity, saved_for_later, products(id, category_id, name, slug, description, price, inventory_count, image_url, premium_discount_percent, product_images(image_url, exterior_color, sort_order, inventory_count))",
)
.eq("user_id", userId)
.order("created_at", { ascending: false });

if (error) throw error;

const lines = (data ?? []) as unknown as CartLine[];
const dealPrices = await getActiveDealPrices(
lines.map((line) => line.product_id),
);
const addDealPrice = (product: CartProduct) => {
const deal = dealPrices.get(product.id);
return {
...product,
product_images:
product.product_images?.map((image) => ({
...image,
image_url:
image.image_url.startsWith("http://") ||
image.image_url.startsWith("https://")
? image.image_url
: supabase.storage
.from("images")
.getPublicUrl(image.image_url).data.publicUrl,
})) ?? null,
deal_price: deal?.deal_price ?? null,
deal_discount_percent: deal?.discount_percent ?? 0,
};
};

return lines.map((line) => ({
...line,
products: Array.isArray(line.products)
? line.products.map(addDealPrice)
: line.products
? addDealPrice(line.products)
: null,
}));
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
const [relatedProductsState, setRelatedProductsState] =
useState<RelatedProductsState>({
requestKey: null,
categoryName: null,
status: "success",
products: [],
});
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
const cartLines = await loadCartLines(activeUserId);

if (!isMounted || request !== cartRequest) return;
setLines(cartLines);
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
const relatedCategoryProduct = cartLines
.map(getProduct)
.find((product) => product?.category_id) ?? null;
const relatedCategoryId = relatedCategoryProduct?.category_id ?? null;
const relatedProductIds = lines.map((line) => line.product_id).join(",");
const relatedRequestKey = `${userId ?? ""}:${relatedCategoryId ?? ""}:${relatedProductIds}`;
const relatedProductsLoading = Boolean(
userId &&
relatedCategoryId &&
relatedProductsState.requestKey !== relatedRequestKey,
);

useEffect(() => {
if (!supabaseConfigured || !userId || !relatedCategoryId) {
return;
}

let isMounted = true;

const loadRelatedProducts = async () => {
const supabase = createClient();
const [categoryResult, productsResult] = await Promise.all([
supabase
.from("categories")
.select("name")
.eq("id", relatedCategoryId)
.maybeSingle(),
supabase
.from("products")
.select(
"id, name, slug, description, price, inventory_count, image_url, premium_discount_percent, rating_average, rating_count",
)
.eq("category_id", relatedCategoryId)
.eq("is_active", true)
.not("id", "in", `(${relatedProductIds})`)
.order("created_at", { ascending: false })
.limit(4),
]);

if (!isMounted) return;
if (categoryResult.error) throw categoryResult.error;
if (productsResult.error) throw productsResult.error;

const loadedProducts = (productsResult.data ?? []) as RelatedProduct[];
const dealPrices = await getActiveDealPrices(
loadedProducts.map((product) => product.id),
);
if (!isMounted) return;

setRelatedProductsState({
requestKey: relatedRequestKey,
categoryName: (categoryResult.data as CartCategory | null)?.name ?? null,
status: "success",
products: loadedProducts.map((product) => {
const deal = dealPrices.get(product.id);
return {
...product,
deal_price: deal?.deal_price ?? null,
deal_discount_percent: deal?.discount_percent ?? 0,
};
}),
});
};

void loadRelatedProducts().catch((relatedError: unknown) => {
if (!isMounted) return;
console.error("Could not load cart-related products.", relatedError);
setRelatedProductsState({
requestKey: relatedRequestKey,
categoryName: null,
status: "error",
products: [],
});
});

return () => {
isMounted = false;
};
}, [relatedCategoryId, relatedProductIds, relatedRequestKey, supabaseConfigured, userId]);

const subtotal = cartLines.reduce((total, line) => {
const product = getProduct(line);
const unitPrice = product ? getCartLinePrice(line, product, isPremium) : 0;
return total + unitPrice * line.quantity;
}, 0);
const regularSubtotal = cartLines.reduce((total, line) => {
const product = getProduct(line);
return (
total +
(product ? getCartLineRegularPrice(line, product) : 0) * line.quantity
);
}, 0);
const totalSavings = regularSubtotal - subtotal;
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
const product = getProduct(line);
if (
changes.quantity !== undefined &&
product &&
changes.quantity > getCartLineInventory(line, product)
) {
setError("That quantity exceeds this item's available stock.");
return;
}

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

const cartLines = await loadCartLines(userId);

setLines(cartLines);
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

const addRelatedProduct = async (product: RelatedProduct) => {
if (!userId) {
setError("Sign in to add products to your cart.");
return;
}

setBusyProductId(product.id);
setError(null);
setStatus(null);

try {
const result = await addProductToCart(
product.id,
1,
product.inventory_count,
getDefaultTeslaExteriorColor(product),
);

if (result === "sign-in-required") {
setError("Your session expired. Sign in again to add this product.");
return;
}
if (result === "insufficient-stock") {
setError("There is not enough stock to add this product.");
return;
}

let cartLines: CartLine[];
try {
cartLines = await loadCartLines(userId);
} catch (cartError: unknown) {
console.error("Product added, but the cart could not be refreshed.", cartError);
setError("Product added, but we couldn't refresh your cart. Reload the page to see it.");
return;
}

setLines(cartLines);
setStatus(
result === "variant-updated"
? `${product.name}'s color was updated in your cart.`
: `${product.name} added to your cart.`,
);
} catch (addError: unknown) {
console.error("Could not add the related product to the cart.", addError);
setError("We couldn't add that product. Please try again.");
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
Browse the Gulime collection and add something you love. You can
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
const buildConfiguration = getCartBuildConfiguration(line);
const regularPrice = product
? getCartLineRegularPrice(line, product, buildConfiguration)
: 0;
const unitPrice = product
? getCartLinePrice(line, product, isPremium)
: 0;
const availableInventory = product
? getCartLineInventory(line, product)
: 0;
const dealPriceApplied =
!buildConfiguration &&
product?.deal_price !== null &&
product?.deal_price !== undefined &&
product.deal_price === unitPrice &&
product.deal_price < regularPrice;

return (
<li
key={line.product_id}
className="flex flex-col gap-4 p-5 sm:flex-row sm:p-6"
>
<div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-32">
{product && getCartProductImage(line, product) && (
<Link href={`/products/${encodeURIComponent(product.slug)}`} className="absolute inset-0"><Image
src={getCartProductImage(line, product) ?? product.image_url ?? ""}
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
{line.exterior_color && (
<p className="mt-1 text-sm text-slate-600">
Exterior: {getTeslaExteriorColorName(line.exterior_color)}
</p>
)}
{buildConfiguration && (
<div className="mt-2 space-y-1 text-sm text-slate-600">
{formatTeslaBuildOptions(buildConfiguration).map((option) => (
<p key={option}>{option}</p>
))}
<p className="font-medium text-slate-700">
Estimated monthly payment:{" "}
{formatPrice(getTeslaBuildMonthlyEstimate(buildConfiguration))}/mo
</p>
</div>
)}
<p className="mt-1 text-sm text-slate-600">
{product
? availableInventory > 0
? `${availableInventory} available in this configuration`
: "Currently out of stock"
: "This product is no longer available."}
</p>
</div>
{product && (
<div className="text-right">
<p className="text-lg font-bold text-slate-950">
{formatPrice(unitPrice * line.quantity)}
</p>
{unitPrice < regularPrice ? (
<p className="text-xs text-slate-500 line-through">
{formatPrice(regularPrice * line.quantity)}
</p>
) : null}
{dealPriceApplied && (
<p className="text-xs font-semibold text-rose-700">
{product.deal_discount_percent}% deal
</p>
)}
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
line.quantity >= availableInventory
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
Your cart is empty. save items for later or{" "}

<Link href="/#products" className="font-semibold text-emerald-800 underline">
Explore our products
</Link>
</div>
)}
</section>

<section
id="saved-for-later"
className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
>
<div className="border-b border-slate-200 px-5 py-4 sm:px-6">
<h2 className="text-lg font-semibold text-black">
Saved for later
<span className="ml-2 text-sm font-medium text-black">
({savedLines.length})
</span>
</h2>
</div>
{savedLines.length ? (
<ul className="divide-y divide-slate-200">
{savedLines.map((line) => {
const product = getProduct(line);
const busy = busyProductId === line.product_id;
const buildConfiguration = getCartBuildConfiguration(line);
const regularPrice = product
? getCartLineRegularPrice(line, product, buildConfiguration)
: 0;
const savedPrice = product
? getCartLinePrice(line, product, isPremium)
: 0;
const availableInventory = product
? getCartLineInventory(line, product)
: 0;

return (
<li
key={line.product_id}
className="flex flex-col gap-4 p-5 sm:flex-row sm:p-6"
>
<div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:size-28">
{product && getCartProductImage(line, product) && (
<Link href={`/products/${encodeURIComponent(product.slug)}`} className="absolute inset-0">
<Image
src={getCartProductImage(line, product) ?? product.image_url ?? ""}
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
{line.exterior_color && (
<p className="mt-1 text-sm text-slate-600">
Exterior: {getTeslaExteriorColorName(line.exterior_color)}
</p>
)}
{buildConfiguration && (
<div className="mt-2 space-y-1 text-sm text-slate-600">
{formatTeslaBuildOptions(buildConfiguration).map((option) => (
<p key={option}>{option}</p>
))}
<p className="font-medium text-slate-700">
monthly estimate:{" "}
{formatPrice(getTeslaBuildMonthlyEstimate(buildConfiguration))}/mo
</p>
</div>
)}
<p className="mt-1 text-sm text-slate-600">
{product
? availableInventory > 0
? `${availableInventory} available in this configuration`
: "Currently out of stock"
: "This product is no longer available."}
</p>
</div>
{product && (
<div>
<p className="text-lg font-bold text-slate-950">
{formatPrice(savedPrice)}
</p>
{savedPrice < regularPrice && (
<p className="text-xs text-slate-500 line-through">
{formatPrice(regularPrice)}
</p>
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
availableInventory <= 0
}
onClick={() =>
void updateLine(line, {
saved_for_later: false,
quantity: Math.min(
line.quantity,
availableInventory,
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
<div className="px-5 py-8 text-sm text-slate-600 sm:px-6">
Haven&apos;t saved anything yet? Explore our products and save your favorites to easily find them later.{" "}

<Link href="/#products" className="font-semibold text-emerald-800 underline">
Discover products
</Link>
</div>
)}
</section>
</div>

{/* checkout section */}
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
{totalSavings > 0 && (
<div className="mt-3 flex justify-between text-sm font-semibold text-emerald-800">
<span>Your savings</span>
<span>-{formatPrice(totalSavings)}</span>
</div>
)}
<div className="my-5 border-t border-slate-200" />
<div className="flex justify-between text-base font-bold text-slate-950">
<span>Subtotal</span>
<span className="text-red-700">{formatPrice(subtotal)}</span>
</div>
{cartLines.length > 0 ? (
<Link
href="/checkout"
className="mt-5 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#20c979] px-4 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
Continue to checkout
</Link>
) : (
<p className="mt-5 rounded-lg bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-500">
Add an item to your cart to check out.
</p>
)}
<p className="mt-3 text-xs leading-5 text-slate-500">
Demo checkout saves an order but does not collect payment.
{isPremium
? " Premium members get free standard shipping."
: " Standard shipping is free for Premium members."}
{" "}Vehicle delivery takes longer.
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
{/* checkout section */}

{/* related products section */}
{!pageError &&
!loading &&
!requiresSignIn &&
relatedCategoryId &&
(relatedProductsLoading ||
(relatedProductsState.requestKey === relatedRequestKey &&
(relatedProductsState.status === "error" ||
relatedProductsState.products.length > 0))) && (
<section
aria-labelledby="related-products-heading"
className="mx-auto mt-8 max-w-7xl px-4 sm:px-6"
>
<h2
id="related-products-heading"
className="text-xl font-semibold text-slate-950"
>
{relatedProductsState.requestKey === relatedRequestKey &&
relatedProductsState.categoryName
? `More in ${relatedProductsState.categoryName}`
: "More products for your cart"}
</h2>
{relatedProductsLoading ? (
<p role="status" className="mt-3 text-sm text-slate-600">
Finding products related to your selection…
</p>
) : relatedProductsState.status === "error" ? (
<p role="status" className="mt-3 text-sm text-slate-600">
We couldn&apos;t load related products right now.
</p>
) : (
<div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
{relatedProductsState.products.map((relatedProduct) => {
const isOutOfStock = relatedProduct.inventory_count <= 0;
const isPending = busyProductId === relatedProduct.id;
const displayedPrice = getBestProductPrice({
price: relatedProduct.price,
dealPrice: relatedProduct.deal_price,
isPremium,
premiumDiscountPercent: relatedProduct.premium_discount_percent,
});
const dealPriceApplied =
relatedProduct.deal_price !== null &&
relatedProduct.deal_price === displayedPrice &&
relatedProduct.deal_price < relatedProduct.price;

return (
<article
key={relatedProduct.id}
className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
>
<Link
href={`/products/${encodeURIComponent(relatedProduct.slug)}`}
aria-label={`View ${relatedProduct.name}`}
title={relatedProduct.name}
className="relative block aspect-4/3 overflow-hidden bg-linear-to-br from-emerald-50 via-slate-50 to-amber-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700"
>
{relatedProduct.image_url && (
<Image
src={relatedProduct.image_url}
alt={relatedProduct.name}
fill
unoptimized
sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
className="object-cover transition duration-500 group-hover:scale-105"
/>
)}
<span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-sm">
{relatedProductsState.categoryName ?? "Featured"}
</span>
{dealPriceApplied && (
<span className="absolute right-3 top-3 rounded-full bg-rose-700 px-3 py-1 text-xs font-bold text-white shadow-sm">
{relatedProduct.deal_discount_percent}% off
</span>
)}
</Link>
<div className="flex flex-1 flex-col p-4">
<h3 className="text-base font-semibold leading-6 text-slate-950">
<Link
href={`/products/${encodeURIComponent(relatedProduct.slug)}`}
className="rounded-sm hover:text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
{relatedProduct.name}
</Link>
</h3>
{relatedProduct.rating_count > 0 && (
<Link
href={`/products/${encodeURIComponent(relatedProduct.slug)}`}
aria-label={`${relatedProduct.rating_average.toFixed(1)} out of 5 from ${relatedProduct.rating_count.toLocaleString("en-US")} ratings. View ${relatedProduct.name}`}
className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-sm text-sm text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<StarRating value={relatedProduct.rating_average} />
<span className="font-medium text-slate-700">
{relatedProduct.rating_average.toFixed(1)}
</span>
<span>({relatedProduct.rating_count.toLocaleString("en-US")})</span>
</Link>
)}
<p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
{relatedProduct.description || "A great find from the Gulime collection."}
</p>
<div className="mt-4 flex items-end justify-between gap-3">
<div>
<p className="text-xl font-bold tracking-tight text-slate-950">
{formatPrice(displayedPrice)}
</p>
{displayedPrice < relatedProduct.price && (
<p className="text-sm text-slate-500 line-through">
{formatPrice(relatedProduct.price)}
</p>
)}
</div>
<p
className={`text-xs font-medium ${
isOutOfStock ? "text-rose-700" : "text-emerald-800"
}`}
>
{isOutOfStock
? "Out of stock"
: `${relatedProduct.inventory_count} in stock`}
</p>
</div>
<button
type="button"
disabled={isOutOfStock || isPending}
onClick={() => void addRelatedProduct(relatedProduct)}
className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#20c979] px-4 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
>
{isPending ? (
<LoaderCircle
aria-hidden="true"
className="size-4 animate-spin"
/>
) : (
<ShoppingBag aria-hidden="true" className="size-4" />
)}
{isPending ? "Adding…" : "Add to cart"}
</button>
</div>
</article>
);
})}
</div>
)}
</section>
)}
{/* related products section */}
</div>
);
}

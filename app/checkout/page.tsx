"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { ArrowLeft, LoaderCircle, LockKeyhole, Truck } from "lucide-react";
import {
formatTeslaBuildOptions,
getTeslaBuildPurchasePrice,
parseTeslaBuildConfiguration,
} from "../utils/teslaConfigurator";
import { getActiveDealPrices, getBestProductPrice } from "../utils/deals";
import { hasActivePremiumSubscription } from "../utils/premium";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type CheckoutProduct = {
id: string;
name: string;
slug: string;
price: number;
inventory_count: number;
image_url: string | null;
premium_discount_percent: number;
categories: { slug: string } | { slug: string }[] | null;
};

type CheckoutLine = {
product_id: string;
quantity: number;
exterior_color: string;
vehicle_configuration: unknown;
products: CheckoutProduct | CheckoutProduct[] | null;
};

type ShippingMethod = "standard" | "express";
type ShippingAddress = {
full_name: string;
email: string;
phone: string;
address1: string;
address2: string;
city: string;
region: string;
postal_code: string;
country: string;
};

const EMPTY_ADDRESS: ShippingAddress = {
full_name: "",
email: "",
phone: "",
address1: "",
address2: "",
city: "",
region: "",
postal_code: "",
country: "United States",
};

function getProduct(line: CheckoutLine) {
return Array.isArray(line.products) ? line.products[0] ?? null : line.products;
}

function getCategorySlug(product: CheckoutProduct) {
const category = Array.isArray(product.categories)
? product.categories[0] ?? null
: product.categories;
return category?.slug ?? null;
}

function formatPrice(value: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(value);
}

function getOrderErrorInfo(error: unknown) {
if (typeof error !== "object" || error === null) {
return { code: null, message: null, details: null, hint: null };
}

const errorRecord = error as Record<string, unknown>;
const getString = (key: string) => {
const value = errorRecord[key];
return typeof value === "string" ? value : null;
};

return {
code: getString("code"),
message: getString("message"),
details: getString("details"),
hint: getString("hint"),
};
}

export default function CheckoutPage() {
const router = useRouter();
const configured = hasSupabaseConfig();
const [user, setUser] = useState<User | null>(null);
const [lines, setLines] = useState<CheckoutLine[]>([]);
const [dealPrices, setDealPrices] = useState<Map<string, number>>(new Map());
const [isPremium, setIsPremium] = useState(false);
const [loading, setLoading] = useState(configured);
const [placingOrder, setPlacingOrder] = useState(false);
const [error, setError] = useState<string | null>(null);
const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");
const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);

useEffect(() => {
if (!configured) return;

let isMounted = true;
let request = 0;
const supabase = createClient();

const loadCheckout = async (nextUser: User | null) => {
const currentRequest = ++request;
setUser(nextUser);
setLines([]);
setDealPrices(new Map());
setIsPremium(false);
setError(null);
setLoading(Boolean(nextUser));
setAddress((current) => ({
...current,
full_name:
typeof nextUser?.user_metadata.full_name === "string"
? nextUser.user_metadata.full_name
: typeof nextUser?.user_metadata.name === "string"
? nextUser.user_metadata.name
: current.full_name,
email: nextUser?.email ?? current.email,
}));

if (!nextUser) {
setLoading(false);
return;
}

try {
const [cartResult, premium] = await Promise.all([
supabase
.from("cart_items")
.select(
"product_id, quantity, exterior_color, vehicle_configuration, products(id, name, slug, price, inventory_count, image_url, premium_discount_percent, categories(slug))",
)
.eq("user_id", nextUser.id)
.eq("saved_for_later", false)
.order("created_at", { ascending: true }),
hasActivePremiumSubscription(nextUser.id),
]);

if (cartResult.error) throw cartResult.error;
const loadedLines = (cartResult.data ?? []) as unknown as CheckoutLine[];
const activeDeals = await getActiveDealPrices(
loadedLines.map((line) => line.product_id),
);
if (!isMounted || currentRequest !== request) return;
setLines(loadedLines);
setDealPrices(
new Map(
Array.from(activeDeals, ([productId, deal]) => [
productId,
deal.deal_price,
]),
),
);
setIsPremium(premium);
} catch (loadError: unknown) {
if (!isMounted || currentRequest !== request) return;
console.error("Could not load checkout details.", loadError);
setError("We couldn't load your cart for checkout. Please try again.");
} finally {
if (isMounted && currentRequest === request) setLoading(false);
}
};

const {
data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
void loadCheckout(session?.user ?? null);
});
void supabase.auth.getSession().then(({ data, error: sessionError }) => {
if (sessionError) throw sessionError;
void loadCheckout(data.session?.user ?? null);
}).catch((sessionError: unknown) => {
if (!isMounted) return;
console.error("Could not check the checkout session.", sessionError);
setError("We couldn't check your account. Please refresh and try again.");
setLoading(false);
});

return () => {
isMounted = false;
request += 1;
subscription.unsubscribe();
};
}, [configured]);

const hasVehicle = lines.some((line) => {
const product = getProduct(line);
return product ? getCategorySlug(product) === "vehicles" : false;
});
const subtotal = lines.reduce((total, line) => {
const product = getProduct(line);
if (!product) return total;
const configuration = parseTeslaBuildConfiguration(line.vehicle_configuration);
const regularPrice = configuration
? getTeslaBuildPurchasePrice(configuration)
: product.price;
const unitPrice = getBestProductPrice({
price: regularPrice,
dealPrice: configuration ? null : dealPrices.get(product.id) ?? null,
isPremium,
premiumDiscountPercent: product.premium_discount_percent,
});
return total + unitPrice * line.quantity;
}, 0);
const shippingAmount =
(shippingMethod === "standard"
? isPremium
? 0
: 7.99
: 19.99) + (hasVehicle && !isPremium ? 499 : 0);
const total = subtotal + shippingAmount;

const updateAddress = (field: keyof ShippingAddress, value: string) => {
setAddress((current) => ({ ...current, [field]: value }));
};

const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
event.preventDefault();
if (!user) return;
if (!lines.length) {
setError("Your cart is empty. Add an item before checking out.");
return;
}

setPlacingOrder(true);
setError(null);
try {
const { data, error: orderError } = await createClient().rpc(
"place_demo_order",
{
p_shipping_address: address,
p_shipping_method: shippingMethod,
},
);
if (orderError) throw orderError;
if (typeof data !== "string" || !data) {
throw new Error("The order service did not return an order reference.");
}
window.dispatchEvent(new Event("cart-updated"));
router.push(`/account/orders/${encodeURIComponent(data)}?placed=1`);
} catch (placeError: unknown) {
const errorInfo = getOrderErrorInfo(placeError);
console.error("Could not place the demo order.", errorInfo);
const errorMessage = errorInfo.message?.toLowerCase() ?? "";
if (
errorInfo.code === "PGRST202" ||
errorMessage.includes("place_demo_order")
) {
setError(
"The Supabase order service is missing or not in the API schema cache. Apply the demo checkout migration and reload the Supabase API schema cache.",
);
} else if (errorInfo.code === "42P01") {
setError(
"The order tables are missing from Supabase. Apply the demo checkout migration, then try again.",
);
} else if (errorInfo.code === "42501") {
setError(
"Supabase denied order creation. Check that the migration granted authenticated users access to the order service.",
);
} else if (
errorInfo.code === "42883" &&
errorMessage.includes("text > integer")
) {
setError(
"Supabase has a Premium discount column stored as text. Apply the numeric Premium discount migration, then try again.",
);
} else if (errorMessage.includes("stock")) {
setError(
"An item in your cart is no longer available in the requested quantity. Update your cart and try again.",
);
} else {
setError(
`We couldn't place your order${errorInfo.code ? ` (${errorInfo.code})` : ""}. ${errorInfo.message ?? "Please review your cart and try again."}`,
);
}
setPlacingOrder(false);
}
};

return (
<main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
<Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950">
<ArrowLeft aria-hidden="true" className="size-4" />
Back to cart
</Link>
<div className="mt-5">
<p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-800">Secure checkout</p>
<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Delivery details</h1>
</div>
<div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
<LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
<p><strong>Demo checkout:</strong> this creates a sample order only. No payment information is requested or collected, and no charge is made.</p>
</div>

{error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{error}</p>}

{!configured ? (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
<p className="text-sm leading-6 text-slate-600">Checkout services are not connected to Supabase yet.</p>
</section>
) : loading ? (
<div role="status" className="mt-8 flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
<LoaderCircle aria-label="Loading checkout" className="size-7 animate-spin text-emerald-700" />
</div>
) : !user ? (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<h2 className="text-xl font-semibold text-slate-950">Sign in to check out</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">Sign in to place this demo order and save it to your order history.</p>
<Link href="/login?redirect=%2Fcheckout" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-[#38df91]">Sign in</Link>
</section>
) : !lines.length ? (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<h2 className="text-xl font-semibold text-slate-950">Your cart is empty</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">Add something to your cart before checking out.</p>
<Link href="/#products" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-[#38df91]">Browse products</Link>
</section>
) : (
<form onSubmit={handlePlaceOrder} className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
<div className="space-y-6">
<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
<h2 className="text-lg font-semibold text-slate-950">Shipping address</h2>
<p className="mt-1 text-sm text-slate-600">Where should your order be delivered?</p>
<div className="mt-5 grid gap-4 sm:grid-cols-2">
{([
["full_name", "Full name", true, "text"],
["email", "Email address", true, "email"],
["phone", "Phone (optional)", false, "tel"],
["address1", "Street address", true, "text"],
["address2", "Apartment, suite, etc. (optional)", false, "text"],
["city", "City", true, "text"],
["region", "State / province", true, "text"],
["postal_code", "ZIP / postal code", true, "text"],
["country", "Country", true, "text"],
] as const).map(([field, label, required, type]) => (
<label key={field} className={`block text-sm font-medium text-slate-700 ${field === "address1" || field === "address2" ? "sm:col-span-2" : ""}`}>
{label}
<input
type={type}
name={field}
autoComplete={field === "address1" ? "address-line1" : field === "address2" ? "address-line2" : field === "full_name" ? "name" : field === "email" ? "email" : field === "phone" ? "tel" : field === "postal_code" ? "postal-code" : field === "region" ? "address-level1" : field === "city" ? "address-level2" : field === "country" ? "country-name" : "off"}
required={required}
value={address[field]}
onChange={(event) => updateAddress(field, event.target.value)}
className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
/>
</label>
))}
</div>
</section>

<section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
<h2 className="text-lg font-semibold text-slate-950">Delivery method</h2>
{hasVehicle && (
<p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-950">
Vehicle delivery is arranged separately and usually takes 3–6 weeks. The parcel delivery option below applies to other items in your order.
</p>
)}
<div className="mt-4 grid gap-3 sm:grid-cols-2">
<label className={`cursor-pointer rounded-xl border p-4 transition ${shippingMethod === "standard" ? "border-emerald-700 bg-emerald-50" : "border-slate-200 hover:border-slate-300"}`}>
<span className="flex items-start gap-3">
<input type="radio" name="shipping_method" value="standard" checked={shippingMethod === "standard"} onChange={() => setShippingMethod("standard")} className="mt-1 accent-emerald-700" />
<span>
<span className="block font-semibold text-slate-950">Standard delivery</span>
<span className="mt-1 block text-sm text-slate-600">Estimated 5–8 days</span>
<span className="mt-2 block text-sm font-semibold text-emerald-800">{isPremium ? "Free with Premium" : "$7.99"}</span>
</span>
</span>
</label>
<label className={`cursor-pointer rounded-xl border p-4 transition ${shippingMethod === "express" ? "border-emerald-700 bg-emerald-50" : "border-slate-200 hover:border-slate-300"}`}>
<span className="flex items-start gap-3">
<input type="radio" name="shipping_method" value="express" checked={shippingMethod === "express"} onChange={() => setShippingMethod("express")} className="mt-1 accent-emerald-700" />
<span>
<span className="block font-semibold text-slate-950">Express delivery</span>
<span className="mt-1 block text-sm text-slate-600">Estimated 2–3 days</span>
<span className="mt-2 block text-sm font-semibold text-slate-800">$19.99</span>
</span>
</span>
</label>
</div>
{hasVehicle && (
<p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600">
<Truck aria-hidden="true" className="mt-1 size-4 shrink-0 text-emerald-800" />
Vehicle delivery fee: {isPremium ? "complimentary with Gulime Premium" : "$499"}.
</p>
)}
{isPremium && <p className="mt-3 text-sm leading-6 text-emerald-800">Your Premium membership includes free standard shipping.</p>}
</section>
</div>

<aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-28">
<h2 className="text-lg font-semibold text-slate-950">Order summary</h2>
<ul className="mt-4 max-h-72 space-y-4 overflow-y-auto border-b border-slate-200 pb-4">
{lines.map((line) => {
const product = getProduct(line);
if (!product) return <li key={line.product_id} className="text-sm text-slate-600">An unavailable item will be excluded from this order.</li>;
const configuration = parseTeslaBuildConfiguration(line.vehicle_configuration);
const unitPrice = getBestProductPrice({
price: configuration ? getTeslaBuildPurchasePrice(configuration) : product.price,
dealPrice: configuration ? null : dealPrices.get(product.id) ?? null,
isPremium,
premiumDiscountPercent: product.premium_discount_percent,
});
return (
<li key={line.product_id} className="flex gap-3">
<div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
{product.image_url && <Image src={product.image_url} alt="" fill unoptimized sizes="56px" className="object-cover" />}
</div>
<div className="min-w-0 flex-1">
<p className="line-clamp-2 text-sm font-medium text-slate-900">{product.name}</p>
<p className="mt-1 text-xs text-slate-500">Qty {line.quantity}</p>
{configuration && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{formatTeslaBuildOptions(configuration).join(" · ")}</p>}
</div>
<p className="shrink-0 text-sm font-semibold text-slate-900">{formatPrice(unitPrice * line.quantity)}</p>
</li>
);
})}
</ul>
<div className="mt-4 space-y-3 text-sm">
<div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
<div className="flex justify-between text-slate-600"><span>Shipping</span><span>{shippingAmount === 0 ? "Free" : formatPrice(shippingAmount)}</span></div>
<div className="flex justify-between text-slate-600"><span>Taxes</span><span>Not calculated in demo</span></div>
</div>
<div className="my-4 border-t border-slate-200" />
<div className="flex justify-between text-base font-bold text-slate-950"><span>Order total</span><span>{formatPrice(total)}</span></div>
<p className="mt-2 text-xs leading-5 text-slate-500">Displayed total excludes tax. This demo order does not collect payment.</p>
<button type="submit" disabled={placingOrder || !lines.length} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#20c979] px-4 py-3 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:opacity-60">
{placingOrder && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
{placingOrder ? "Placing demo order…" : "Place demo order"}
</button>
</aside>
</form>
)}
</main>
);
}

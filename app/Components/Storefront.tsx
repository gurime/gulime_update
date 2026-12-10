"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
LoaderCircle,
RotateCcw,
SlidersHorizontal,
ShoppingBag,
} from "lucide-react";
import { addProductToCart } from "../utils/cart";
import { getActiveDealPrices, getBestProductPrice } from "../utils/deals";
import { getDefaultTeslaExteriorColor } from "../utils/teslaColors";
import { usePremiumStatus } from "../utils/usePremiumStatus";
import PremiumBadge from "./PremiumBadge";
import StarRating from "./StarRating";
import StorefrontHero from "./StorefrontHero";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type StorefrontCollection = "all" | "featured" | "popular";

type StoreCategory = {
id: string;
name: string;
slug: string;
description: string | null;
};

type StoreProduct = {
id: string;
category_id: string | null;
name: string;
slug: string;
description: string | null;
price: number;
inventory_count: number;
image_url: string | null;
specs: Record<string, string> | null;
is_active: boolean;
premium_discount_percent: number;
rating_average: number;
rating_count: number;
deal_price: number | null;
deal_discount_percent: number;
is_featured: boolean;
featured_rank: number;
is_popular: boolean;
popular_rank: number;
};

type CatalogProduct = Omit<
StoreProduct,
| "deal_price"
| "deal_discount_percent"
| "is_featured"
| "featured_rank"
| "is_popular"
| "popular_rank"
>;

type VehicleSpecKey = "Make" | "Year" | "Condition" | "Drivetrain";

type VehicleFilters = {
make: string;
year: string;
condition: string;
drivetrain: string;
maxPrice: string;
};

const EMPTY_VEHICLE_FILTERS: VehicleFilters = {
make: "",
year: "",
condition: "",
drivetrain: "",
maxPrice: "",
};

function getVehicleSpec(product: StoreProduct, key: VehicleSpecKey) {
return product.specs?.[key]?.trim() ?? "";
}

function getVehicleFilterOptions(
products: StoreProduct[],
key: VehicleSpecKey,
) {
return Array.from(
new Set(products.map((product) => getVehicleSpec(product, key)).filter(Boolean)),
).sort((first, second) =>
first.localeCompare(second, undefined, { numeric: true }),
);
}

function formatPrice(price: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(price);
}

export default function Storefront({
collection = "all",
}: {
collection?: StorefrontCollection;
}) {
const router = useRouter();
const searchParams = useSearchParams();
const [categories, setCategories] = useState<StoreCategory[]>([]);
const [products, setProducts] = useState<StoreProduct[]>([]);
const [loading, setLoading] = useState(hasSupabaseConfig());
const [error, setError] = useState<string | null>(null);
const [collectionError, setCollectionError] = useState<string | null>(null);
const [pendingProductId, setPendingProductId] = useState<string | null>(null);
const [notice, setNotice] = useState<string | null>(null);
const [vehicleFilters, setVehicleFilters] =
useState<VehicleFilters>(EMPTY_VEHICLE_FILTERS);
const activeCategory = searchParams.get("category") ?? "";
const search = searchParams.get("search")?.trim() ?? "";
const isNewArrivals = searchParams.get("collection") === "new-arrivals";
const supabaseConfigured = hasSupabaseConfig();
const { isPremium } = usePremiumStatus();

useEffect(() => {
if (!supabaseConfigured) return;

let isMounted = true;
const supabase = createClient();

const loadCatalog = async () => {
const [categoryResult, productResult, collectionResult] = await Promise.all([
supabase
.from("categories")
.select("id, name, slug, description")
.order("name"),
supabase
.from("products")
.select(
"id, category_id, name, slug, description, price, inventory_count, image_url, specs, is_active, premium_discount_percent, rating_average, rating_count",
)
.eq("is_active", true)
.order("created_at", { ascending: false }),
supabase
.from("products")
.select("id, is_featured, featured_rank, is_popular, popular_rank")
.eq("is_active", true),
]);

if (!isMounted) return;

if (categoryResult.error || productResult.error) {
const queryError = categoryResult.error ?? productResult.error;
console.error("Could not load the product catalog.", queryError);
setError("We couldn't load the catalog. Please try again later.");
} else {
const loadedProducts = (productResult.data ?? []) as CatalogProduct[];
const collectionFlags = new Map(
(collectionResult.data ?? []).map((product) => [product.id, product]),
);
if (collectionResult.error) {
console.error("Could not load featured and popular product collections.", collectionResult.error);
setCollectionError(
"Featured and popular lists are being set up. You can still browse all available products.",
);
} else {
setCollectionError(null);
}
const dealPrices = await getActiveDealPrices(
loadedProducts.map((product) => product.id),
);
if (!isMounted) return;
setCategories((categoryResult.data ?? []) as StoreCategory[]);
setProducts(
loadedProducts.map((product) => {
const deal = dealPrices.get(product.id);
return {
...product,
is_featured: collectionFlags.get(product.id)?.is_featured ?? false,
featured_rank: collectionFlags.get(product.id)?.featured_rank ?? 0,
is_popular: collectionFlags.get(product.id)?.is_popular ?? false,
popular_rank: collectionFlags.get(product.id)?.popular_rank ?? 0,
deal_price: deal?.deal_price ?? null,
deal_discount_percent: deal?.discount_percent ?? 0,
};
}),
);
}

setLoading(false);
};

void loadCatalog().catch((loadError: unknown) => {
if (!isMounted) return;
console.error("Could not load the product catalog.", loadError);
setError("We couldn't load the catalog. Please try again later.");
setLoading(false);
});

return () => {
isMounted = false;
};
}, [supabaseConfigured]);

const vehicleProducts = useMemo(() => {
const vehicleCategoryIds = new Set(
categories
.filter((category) => category.slug === "vehicles")
.map((category) => category.id),
);
return products.filter(
(product) =>
product.category_id !== null && vehicleCategoryIds.has(product.category_id),
);
}, [categories, products]);

const vehicleFilterOptions = useMemo(
() => ({
makes: getVehicleFilterOptions(vehicleProducts, "Make"),
years: getVehicleFilterOptions(vehicleProducts, "Year"),
conditions: getVehicleFilterOptions(vehicleProducts, "Condition"),
drivetrains: getVehicleFilterOptions(vehicleProducts, "Drivetrain"),
}),
[vehicleProducts],
);

const filteredProducts = useMemo(() => {
const normalizedSearch = search.toLocaleLowerCase();
const maxPrice =
vehicleFilters.maxPrice === "" ? null : Number(vehicleFilters.maxPrice);

const matchingProducts = products.filter((product) => {
const category = categories.find(
(candidate) => candidate.id === product.category_id,
);
const matchesCategory =
!activeCategory || category?.slug === activeCategory;
const searchableText = [
product.name,
product.description ?? "",
category?.name ?? "",
]
.join(" ")
.toLocaleLowerCase();
const matchesVehicleFilters =
activeCategory !== "vehicles" ||
((!vehicleFilters.make ||
getVehicleSpec(product, "Make") === vehicleFilters.make) &&
(!vehicleFilters.year ||
getVehicleSpec(product, "Year") === vehicleFilters.year) &&
(!vehicleFilters.condition ||
getVehicleSpec(product, "Condition") === vehicleFilters.condition) &&
(!vehicleFilters.drivetrain ||
getVehicleSpec(product, "Drivetrain") === vehicleFilters.drivetrain) &&
(maxPrice === null ||
(Number.isFinite(maxPrice) && product.price <= maxPrice)));

return (
matchesCategory &&
searchableText.includes(normalizedSearch) &&
matchesVehicleFilters
);
});
const collectionProducts =
collection === "featured"
? matchingProducts
    .filter((product) => product.is_featured)
    .sort((first, second) => first.featured_rank - second.featured_rank)
: collection === "popular"
? matchingProducts
    .filter((product) => product.is_popular)
    .sort((first, second) => first.popular_rank - second.popular_rank)
: matchingProducts;
return isNewArrivals ? collectionProducts.slice(0, 8) : collectionProducts;
}, [
activeCategory,
categories,
collection,
isNewArrivals,
products,
search,
vehicleFilters,
]);

const addToCart = async (product: StoreProduct) => {
setPendingProductId(product.id);
setNotice(null);

try {
const result = await addProductToCart(
product.id,
1,
product.inventory_count,
getDefaultTeslaExteriorColor(product),
);
if (result === "sign-in-required") {
router.push(`/login?redirect=${encodeURIComponent("/cart")}`);
return;
}
if (result === "insufficient-stock") {
setNotice("You’ve reached the available stock for this item.");
return;
}

setNotice(
result === "variant-updated"
? `${product.name} updated to Pearl White in your cart.`
: `${product.name} added to your cart.`,
);
} catch (addError: unknown) {
console.error("Could not add the product to the cart.", addError);
setNotice("We couldn't add that item. Please try again.");
} finally {
setPendingProductId(null);
}
};

const activeCategoryName = categories.find(
(category) => category.slug === activeCategory,
)?.name;
const activeCategoryDescription = categories.find(
(category) => category.slug === activeCategory,
)?.description;
const catalogError =
error ?? (!supabaseConfigured ? "The product catalog is not connected yet." : null);
const featuredSpotlight = useMemo(
() =>
products
.filter((product) => product.is_featured)
.sort((first, second) => first.featured_rank - second.featured_rank)[0] ?? null,
[products],
);
const popularSpotlight = useMemo(
() =>
products
.filter((product) => product.is_popular)
.sort((first, second) => first.popular_rank - second.popular_rank)[0] ?? null,
[products],
);
const catalogHref = (categorySlug?: string) => {
const params = new URLSearchParams();
if (search) params.set("search", search);
if (categorySlug) params.set("category", categorySlug);
const query = params.toString();
return `/${query ? `?${query}` : ""}#products`;
};

return (
<div className="min-h-full bg-[#f7f8f5]">
{collection === "all" && (
<StorefrontHero
featuredProduct={featuredSpotlight}
popularProduct={popularSpotlight}
/>
)}
{collection !== "all" && (
<section className="border-b border-slate-200 bg-white">
<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
<p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-800">
{collection === "featured" ? "Curated collection" : "Gulime highlights"}
</p>
<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
{collection === "featured" ? "Featured Products" : "Popular Products"}
</h1>
<p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
{collection === "featured"
? "Explore a handpicked selection from across the Gulime catalog."
: "Browse products selected for the Gulime popular collection."}
</p>
</div>
</section>
)}
{collectionError && (
<p
role="status"
className="mx-auto max-w-7xl px-4 pt-5 text-sm text-amber-900 sm:px-6"
>
{collectionError}
</p>
)}

<section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 ">
<div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
<div>
<p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-800">
Browse departments
</p>
<h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
What type of product or item are you looking to purchase?
</h2>
</div>
{search && (
<p className="text-sm text-slate-600">
Search results for{" "}
<span className="font-semibold text-slate-900">“{search}”</span>
</p>
)}
</div>

<div className="mt-6 flex gap-2 overflow-x-auto pb-2">
<Link
href={catalogHref()}
aria-current={!activeCategory ? "page" : undefined}
className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 py-2 text-sm font-semibold transition ${
activeCategory
? "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
: "bg-[#073b32] text-white"
}`}
>
All departments
</Link>
{categories.map((category) => (
<Link
href={catalogHref(category.slug)}
key={category.id}
aria-current={activeCategory === category.slug ? "page" : undefined}
className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 py-2 text-sm font-semibold transition ${
activeCategory === category.slug
? "bg-[#073b32] text-white"
: "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
}`}
>
{category.name}
</Link>
))}
</div>
{activeCategoryDescription && (
<p className="mt-2 text-sm leading-6 text-emerald-800 sm:text-base">
{activeCategoryDescription}
</p>
)}
{activeCategory === "vehicles" && (
<section
aria-labelledby="vehicle-filters-heading"
className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
>
<div className="flex flex-wrap items-center justify-between gap-3">
<div>
<h3
id="vehicle-filters-heading"
className="flex items-center gap-2 font-semibold text-slate-950"
>
<SlidersHorizontal
aria-hidden="true"
className="size-4 text-emerald-800"
/>
Filter vehicles
</h3>
<p className="mt-1 text-sm text-slate-600">
Filter listings based on their specifications and price range.
</p>
</div>
<button
type="button"
onClick={() => setVehicleFilters(EMPTY_VEHICLE_FILTERS)}
disabled={Object.values(vehicleFilters).every((value) => value === "")}
className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
>
<RotateCcw aria-hidden="true" className="size-4" />
Clear filters
</button>
</div>
<div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
{(
[
["Make", "make", vehicleFilterOptions.makes],
["Year", "year", vehicleFilterOptions.years],
["Condition", "condition", vehicleFilterOptions.conditions],
["Drivetrain", "drivetrain", vehicleFilterOptions.drivetrains],
] as const
).map(([label, key, options]) => (
<label
key={key}
className="grid gap-1.5 text-sm font-medium text-slate-700"
>
{label}
<select
value={vehicleFilters[key]}
onChange={(event) => {
const value = event.currentTarget.value;
setVehicleFilters((current) => ({
...current,
[key]: value,
}));
}}
className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
>
<option value="">All {label.toLocaleLowerCase()}s</option>
{options.map((option) => (
<option key={option} value={option}>
{option}
</option>
))}
</select>
</label>
))}
<label className="grid gap-1.5 text-sm font-medium text-slate-700">
Max price
<div className="relative">
<span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
$
</span>
<input
type="number"
min="0"
step="1000"
inputMode="decimal"
value={vehicleFilters.maxPrice}
onChange={(event) => {
const maxPrice = event.currentTarget.value;
setVehicleFilters((current) => ({
...current,
maxPrice,
}));
}}
placeholder="Any price"
className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-7 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
/>
</div>
</label>
</div>
</section>
)}
<div
id="products"
className="mt-10 scroll-mt-40"
>
<div className="mb-5 flex items-center justify-between gap-4">
<div>
<h2 className="text-xl font-semibold text-slate-950">
{collection === "featured"
? "Featured Products"
: collection === "popular"
? "Popular Products"
: isNewArrivals
? "New Arrivals"
: activeCategoryName || (search ? "Search results" : "Gulime Collection")}
</h2>
<p className="mt-1 text-sm text-slate-600">
{loading
? "Loading the collection…"
: `${filteredProducts.length} ${
filteredProducts.length === 1 ? "item" : "items"
} to explore`}
</p>
</div>
<span className="hidden rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200 sm:inline-flex">
Gulime Collection 
</span>
</div>

{notice && (
<p
role="status"
className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
>
{notice}
</p>
)}

{catalogError ? (
<div
role="alert"
className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900"
>
{catalogError}
</div>
) : loading ? (
<div className="flex flex-col min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
<LoaderCircle
aria-label="Loading products"
className="size-7 animate-spin text-emerald-700"
/>
<p className="text-sm m-1 font-medium text-slate-600">
Loading your Gulime experience…
</p>
</div>
) : filteredProducts.length ? (
<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
{filteredProducts.map((product) => {
const category = categories.find(
(candidate) => candidate.id === product.category_id,
);
const isOutOfStock = product.inventory_count <= 0;
const isPending = pendingProductId === product.id;
const displayedPrice = getBestProductPrice({
price: product.price,
dealPrice: product.deal_price,
isPremium,
premiumDiscountPercent: product.premium_discount_percent,
});
const isDealPrice =
product.deal_price !== null &&
product.deal_price < product.price &&
product.deal_price <= displayedPrice;

return (
<article
key={product.id}
className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
>
<Link
href={`/products/${encodeURIComponent(product.slug)}`}
aria-label={`View ${product.name}`}
title={product.name}

className="relative block aspect-4/3 overflow-hidden bg-linear-to-br from-emerald-50 via-slate-50 to-amber-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700"
>
{product.image_url && (
<Image
src={product.image_url}
alt={product.name}
fill
unoptimized
loading="eager"
sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
className="object-cover transition duration-500 group-hover:scale-105"
/>
)}
<span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-sm">
{category?.name ?? "Featured"}
</span>
</Link>
<div className="flex flex-1 flex-col p-4">
<h3 className="text-base font-semibold leading-6 text-slate-950">
<Link
href={`/products/${encodeURIComponent(product.slug)}`}
className="rounded-sm hover:text-emerald-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
{product.name}
</Link>
</h3>
{product.rating_count > 0 && (
<Link
href={`/products/${encodeURIComponent(product.slug)}`}
aria-label={`${product.rating_average.toFixed(1)} out of 5 from ${product.rating_count.toLocaleString("en-US")} ratings. View ${product.name}`}
className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-sm text-sm text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<StarRating value={product.rating_average} />
<span className="font-medium text-slate-700">
{product.rating_average.toFixed(1)}
</span>
<span>({product.rating_count.toLocaleString("en-US")})</span>
</Link>
)}
<p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
{product.description || "A great find from the Gulime collection."}
</p>
<div className="mt-4 flex items-end justify-between gap-3">
<div>
<p
className={`text-xl font-bold tracking-tight ${
isDealPrice ? "text-rose-700" : "text-slate-950"
}`}
>
{formatPrice(displayedPrice)}
</p>
{displayedPrice < product.price && (
<div className="flex flex-wrap items-center gap-2">
<p className="text-sm text-slate-500 line-through">
{formatPrice(product.price)}
</p>
{isDealPrice ? (
<span className="text-xs font-semibold text-rose-700">
{product.deal_discount_percent}% Gulime Deal
</span>
) : (
<PremiumBadge />
)}
</div>
)}
</div>
<p
className={`text-xs font-medium ${
isOutOfStock ? "text-rose-700" : "text-emerald-800"
}`}
>
{isOutOfStock
? "Out of stock"
: `${product.inventory_count} in stock`}
</p>
</div>
<button
type="button"
disabled={isOutOfStock || isPending}
onClick={() => void addToCart(product)}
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
) : (
<div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
<ShoppingBag
aria-hidden="true"
className="mx-auto size-9 text-slate-400"
/>
<h3 className="mt-4 text-lg font-semibold text-slate-950">
{products.length
? collection === "featured"
? "No products are featured right now."
: collection === "popular"
? "No popular products are available right now."
: activeCategory === "vehicles"
? "No vehicles match those filters."
: "No items match that search."
: "We're stocking the shelves."}
</h3>
<p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
{products.length
? collection === "featured" || collection === "popular"
? "Check back soon, or browse the full Gulime collection."
 : activeCategory === "vehicles"
? "Adjust the vehicle filters or clear them to see more listings."
: "Try another search or browse all departments."
: "The Gulime Collection will appear here once it has been added to the catalog."}
</p>
{collection !== "all" ? (
<Link
href="/#products"
className="mt-5 inline-flex rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
>
Browse all products
</Link>
) : (activeCategory || search) ? (
<button
type="button"
onClick={() => {
router.push("/");
}}
className="mt-5 rounded-lg px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
>
Browse all departments
</button>
): null}
</div>
)}
</div>
</section>
</div>
);
}

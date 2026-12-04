"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
ArrowLeft,
Check,
LoaderCircle,
Package,
ShoppingBag,
} from "lucide-react";
import { addProductToCart } from "../utils/cart";
import { usePremiumStatus } from "../utils/usePremiumStatus";
import PremiumPrice from "./PremiumPrice";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type Product = {
id: string;
category_id: string | null;
name: string;
slug: string;
description: string | null;
price: number;
inventory_count: number;
image_url: string | null;
premium_discount_percent: number;
product_images: ProductImage[] | null;
};

type ProductImage = {
id: string;
image_url: string;
alt_text: string | null;
sort_order: number;
};

type ProductCategory = {
name: string;
slug: string;
};

function formatPrice(price: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(price);
}

export default function ProductDetail({ slug }: { slug: string }) {
const router = useRouter();
const [product, setProduct] = useState<Product | null>(null);
const [category, setCategory] = useState<ProductCategory | null>(null);
const [loading, setLoading] = useState(true);
const [notFound, setNotFound] = useState(false);
const [error, setError] = useState<string | null>(null);
const [quantity, setQuantity] = useState("1");
const [selectedImageIndex, setSelectedImageIndex] = useState(0);
const [addingToCart, setAddingToCart] = useState(false);
const [notice, setNotice] = useState<string | null>(null);
const [addedToCart, setAddedToCart] = useState(false);
const { isPremium } = usePremiumStatus();
const isOutOfStock = product ? product.inventory_count <= 0 : false;
const selectedQuantity = Number(quantity);
const validQuantity =
product !== null &&
Number.isInteger(selectedQuantity) &&
selectedQuantity >= 1 &&
selectedQuantity <= product.inventory_count;

useEffect(() => {
let isMounted = true;

const loadProduct = async () => {
if (!hasSupabaseConfig()) {
setError("The product catalog is not connected yet.");
setLoading(false);
return;
}

const supabase = createClient();
const { data, error: productError } = await supabase
.from("products")
.select(
"id, category_id, name, slug, description, price, inventory_count, image_url, premium_discount_percent, product_images(id, image_url, alt_text, sort_order)",
)
.eq("slug", slug)
.eq("is_active", true)
.maybeSingle();

if (!isMounted) return;
if (productError) throw productError;
if (!data) {
setNotFound(true);
setLoading(false);
return;
}

const loadedProduct = data as Product;
setProduct(loadedProduct);
setSelectedImageIndex(0);

if (loadedProduct.category_id) {
const { data: categoryData, error: categoryError } = await supabase
.from("categories")
.select("name, slug")
.eq("id", loadedProduct.category_id)
.maybeSingle();
if (!isMounted) return;
if (categoryError) throw categoryError;
setCategory(categoryData as ProductCategory | null);
}

setLoading(false);
};

void loadProduct().catch((loadError: unknown) => {
if (!isMounted) return;
console.error("Could not load the product details.", loadError);
setError("We couldn't load this product. Please try again later.");
setLoading(false);
});

return () => {
isMounted = false;
};
}, [slug]);

const galleryImages = product
? [
    ...(product.image_url
      ? [{ src: product.image_url, alt: product.name }]
      : []),
    ...[...(product.product_images ?? [])]
      .sort((first, second) => first.sort_order - second.sort_order)
      .filter((image) => image.image_url !== product.image_url)
      .map((image) => ({
        src: image.image_url,
        alt: image.alt_text?.trim() || product.name,
      })),
  ]
: [];
const selectedImage =
galleryImages[selectedImageIndex] ?? galleryImages[0] ?? null;

const handleAddToCart = async () => {
if (!product || !validQuantity) return;

setAddingToCart(true);
setNotice(null);
setAddedToCart(false);

try {
const result = await addProductToCart(
product.id,
selectedQuantity,
product.inventory_count,
);
if (result === "sign-in-required") {
const returnPath = `/products/${encodeURIComponent(product.slug)}`;
router.push(`/login?redirect=${encodeURIComponent(returnPath)}`);
return;
}
if (result === "insufficient-stock") {
setNotice("That quantity is no longer available. Please choose fewer.");
return;
}

setNotice(`${product.name} added to your cart.`);
setAddedToCart(true);
} catch (addError: unknown) {
console.error("Could not add the product to the cart.", addError);
setNotice("We couldn't add that item. Please try again.");
} finally {
setAddingToCart(false);
}
};

return (
<div className="min-h-full bg-[#f7f8f5]">
<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
<Link
href="/#products"
className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-emerald-900 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
>
<ArrowLeft aria-hidden="true" className="size-4" />
Back to shopping
</Link>

{loading ? (
<div
role="status"
className="mt-6 flex min-h-96 items-center justify-center rounded-3xl border border-slate-200 bg-white"
>
<LoaderCircle
aria-label="Loading product"
className="size-8 animate-spin text-emerald-700"
/>
</div>
) : error ? (
<div
role="alert"
className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900"
>
{error}
</div>
) : notFound || !product ? (
<div className="mt-6 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center">
<Package
aria-hidden="true"
className="mx-auto size-10 text-slate-400"
/>
<h1 className="mt-4 text-2xl font-semibold text-slate-950">
We couldn&apos;t find that product.
</h1>
<p className="mt-2 text-sm text-slate-600">
It may have been removed or is no longer available.
</p>
<Link
href="/#products"
className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#20c979] px-5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
>
Browse products
</Link>
</div>
) : (
<>
<nav aria-label="Breadcrumb" className="mt-6 text-sm text-slate-600">
<ol className="flex flex-wrap items-center gap-2">
<li>
<Link href="/#products" className="hover:text-emerald-800">
Home
</Link>
</li>
{category && (
<>
<li aria-hidden="true">/</li>
<li>
<Link
href={`/?category=${encodeURIComponent(category.slug)}#products`}
className="hover:text-emerald-800"
>
{category.name}
</Link>
</li>
</>
)}
<li aria-hidden="true">/</li>
<li aria-current="page" className="truncate font-medium text-slate-900">
{product.name}
</li>
</ol>
</nav>

<div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:items-start">
<div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
<div className="relative aspect-square bg-linear-to-br from-emerald-50 via-slate-50 to-amber-50">
{selectedImage ? (
<Image
key={selectedImage.src}
src={selectedImage.src}
alt={selectedImage.alt}
fill
unoptimized
priority
sizes="(max-width: 1024px) 100vw, 55vw"
className="object-contain p-5 sm:p-10"
/>
) : (
<div className="flex h-full flex-col items-center justify-center gap-3 text-slate-500">
<Package aria-hidden="true" className="size-14" />
<span className="text-sm">Product image coming soon</span>
</div>
)}
</div>
{galleryImages.length > 1 && (
<div
role="group"
aria-label="Product images"
className="flex gap-3 overflow-x-auto border-t border-slate-100 p-4"
>
{galleryImages.map((image, index) => (
<button
key={`${image.src}-${index}`}
type="button"
aria-label={`View product image ${index + 1}`}
aria-pressed={selectedImageIndex === index}
onClick={() => setSelectedImageIndex(index)}
className={`relative size-20 shrink-0 overflow-hidden rounded-lg border bg-white transition ${
selectedImageIndex === index
? "border-emerald-700 ring-2 ring-emerald-700/20"
: "border-slate-200 hover:border-slate-400"
}`}
>
<Image
src={image.src}
alt=""
fill
unoptimized
sizes="80px"
className="object-contain p-1"
/>
</button>
))}
</div>
)}
</div>

<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
{category && (
<p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
{category.name}
</p>
)}
<h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl">
{product.name}
</h1>
<p className="mt-5 text-3xl font-bold tracking-tight text-slate-950">
{formatPrice(product.price)}
</p>
{isPremium && product.premium_discount_percent > 0 && (
<PremiumPrice
price={product.price}
discountPercent={product.premium_discount_percent}
/>
)}
<div className="mt-5 border-t border-slate-200 pt-5">
<h2 className="text-sm font-semibold text-slate-950">
About this item
</h2>
<p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
{product.description || "Product details haven’t been added yet."}
</p>
</div>

<div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 p-4">
{isOutOfStock ? (
<Package
aria-hidden="true"
className="mt-0.5 size-5 shrink-0 text-rose-700"
/>
) : (
<Check
aria-hidden="true"
className="mt-0.5 size-5 shrink-0 text-emerald-700"
/>
)}
<div>
<p
className={`text-sm font-semibold ${
isOutOfStock ? "text-rose-800" : "text-emerald-900"
}`}
>
{isOutOfStock
? "Currently unavailable"
: "In stock"}
</p>
<p className="mt-1 text-xs leading-5 text-slate-600">
{isOutOfStock
? "Check back later for availability."
: `${product.inventory_count} available in the demo catalog.`}
</p>
</div>
</div>

<div className="mt-5 flex flex-wrap items-center gap-3">
<label
htmlFor="product-quantity"
className="text-sm font-medium text-slate-700"
>
Quantity
</label>
<input
id="product-quantity"
type="number"
min="1"
max={product.inventory_count}
step="1"
value={quantity}
onChange={(event) => setQuantity(event.currentTarget.value)}
disabled={isOutOfStock || addingToCart}
className="h-10 w-20 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 disabled:bg-slate-100"
/>
</div>

<button
type="button"
disabled={isOutOfStock || addingToCart || !validQuantity}
onClick={() => void handleAddToCart()}
className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#20c979] px-5 py-3 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
>
{addingToCart ? (
<LoaderCircle
aria-hidden="true"
className="size-4 animate-spin"
/>
) : (
<ShoppingBag aria-hidden="true" className="size-4" />
)}
{addingToCart ? "Adding…" : "Add to cart"}
</button>

{notice && (
<div
role="status"
className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
>
<p>{notice}</p>
{addedToCart && (
<Link
href="/cart"
className="mt-1 inline-block font-semibold underline underline-offset-2 hover:text-emerald-700"
>
View your cart
</Link>
)}
</div>
)}

<p className="mt-4 text-xs leading-5 text-slate-500">
Demo catalog item. Prices and availability are examples;
checkout is not enabled yet.
</p>
</section>
</div>
</>
)}
</div>
</div>
);
}

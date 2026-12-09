"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
ArrowLeft,
Check,
ChevronLeft,
ChevronRight,
Expand,
LoaderCircle,
Package,
ShoppingBag,
Truck,
X,
} from "lucide-react";
import { addProductToCart } from "../utils/cart";
import { getActiveDealPrices, getBestProductPrice } from "../utils/deals";
import {
TESLA_EXTERIOR_COLORS,
type TeslaExteriorColorId,
} from "../utils/teslaColors";
import {
DEFAULT_TESLA_BUILD,
getTeslaExteriorPriceDelta,
getTeslaBuildHighlights,
getTeslaBuildMonthlyEstimate,
getTeslaBuildPurchasePrice,
getTeslaBuildSpecifications,
TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE,
TESLA_INTERIOR_OPTIONS,
TESLA_TRIM_OPTIONS,
TESLA_WHEEL_OPTIONS,
type TeslaBuildConfiguration,
type TeslaInteriorId,
type TeslaTrimId,
type TeslaWheelId,
} from "../utils/teslaConfigurator";
import { usePremiumStatus } from "../utils/usePremiumStatus";
import PremiumBadge from "./PremiumBadge";
import StarRating from "./StarRating";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";
import GoBack from "./GoBack";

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
features: string[] | null;
specs: Record<string, string> | null;
list_price: number | null;
rating_average: number;
rating_count: number;
product_images: ProductImage[] | null;
deal_price: number | null;
deal_discount_percent: number;
};

type ProductImage = {
id: string;
image_url: string;
alt_text: string | null;
sort_order: number;
exterior_color: string | null;
interior_color: TeslaInteriorId | null;
inventory_count: number | null;
};

type ProductCategory = {
name: string;
slug: string;
};

type RelatedProduct = {
id: string;
name: string;
slug: string;
description: string | null;
price: number;
image_url: string | null;
};

type RelatedProductsState = {
status: "idle" | "success" | "error";
products: RelatedProduct[];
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
const [relatedProductsState, setRelatedProductsState] =
useState<RelatedProductsState>({ status: "idle", products: [] });
const [loading, setLoading] = useState(true);
const [notFound, setNotFound] = useState(false);
const [error, setError] = useState<string | null>(null);
const [quantity, setQuantity] = useState("1");
const [selectedImageIndex, setSelectedImageIndex] = useState(0);
const [selectedTeslaColorId, setSelectedTeslaColorId] =
useState<TeslaExteriorColorId>(DEFAULT_TESLA_BUILD.exteriorColor);
const [selectedTeslaTrimId, setSelectedTeslaTrimId] =
useState<TeslaTrimId>(DEFAULT_TESLA_BUILD.trimId);
const [selectedTeslaInteriorId, setSelectedTeslaInteriorId] =
useState<TeslaInteriorId>(DEFAULT_TESLA_BUILD.interiorId);
const [selectedTeslaWheelId, setSelectedTeslaWheelId] =
useState<TeslaWheelId>(DEFAULT_TESLA_BUILD.wheelId);
const [hasDriverAssistance, setHasDriverAssistance] = useState(
DEFAULT_TESLA_BUILD.driverAssistance,
);
const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
const imageViewerRef = useRef<HTMLDialogElement>(null);
const [addingToCart, setAddingToCart] = useState(false);
const [notice, setNotice] = useState<string | null>(null);
const [addedToCart, setAddedToCart] = useState(false);
const { isPremium } = usePremiumStatus();
const isTeslaModel3 =
product !== null &&
(product.slug.includes("tesla-model-3") ||
product.name.toLocaleLowerCase().includes("tesla model 3"));
const selectedTeslaColor =
TESLA_EXTERIOR_COLORS.find((color) => color.id === selectedTeslaColorId) ??
TESLA_EXTERIOR_COLORS[0];
const selectedTeslaInterior =
TESLA_INTERIOR_OPTIONS.find(
(interior) => interior.id === selectedTeslaInteriorId,
) ?? TESLA_INTERIOR_OPTIONS[0];
const teslaBuildConfiguration: TeslaBuildConfiguration = {
trimId: selectedTeslaTrimId,
exteriorColor: selectedTeslaColor.id,
interiorId: selectedTeslaInteriorId,
wheelId: selectedTeslaWheelId,
driverAssistance: hasDriverAssistance,
};
const selectedTeslaColorImages =
product?.product_images?.filter(
(image) => image.exterior_color === selectedTeslaColor.id,
) ?? [];
const selectedTeslaInteriorImages = selectedTeslaColorImages.filter(
(image) => image.interior_color === selectedTeslaInteriorId,
);
const selectedTeslaGalleryColorImages = selectedTeslaColorImages.filter(
(image) =>
image.interior_color === null ||
image.interior_color === selectedTeslaInteriorId,
);
const selectedTeslaColorInventory = [...selectedTeslaColorImages]
.sort((first, second) => first.sort_order - second.sort_order)
.find((image) => image.inventory_count !== null)?.inventory_count;
const availableInventory = product
? isTeslaModel3
? selectedTeslaColorInventory ?? product.inventory_count
: product.inventory_count
: 0;
const isOutOfStock = availableInventory <= 0;
const configuredPurchasePrice = isTeslaModel3
? getTeslaBuildPurchasePrice(teslaBuildConfiguration)
: product?.price ?? 0;
const displayedPrice = product
? getBestProductPrice({
price: configuredPurchasePrice,
dealPrice: isTeslaModel3 ? null : product.deal_price,
isPremium,
premiumDiscountPercent: product.premium_discount_percent,
})
: 0;
const isDealPrice =
!isTeslaModel3 &&
product?.deal_price !== null &&
product?.deal_price !== undefined &&
product.deal_price < product.price &&
product.deal_price <= displayedPrice;
const selectedQuantity = Number(quantity);
const validQuantity =
product !== null &&
Number.isInteger(selectedQuantity) &&
selectedQuantity >= 1 &&
selectedQuantity <= availableInventory;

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
"id, category_id, name, slug, description, price, list_price, inventory_count, image_url, premium_discount_percent, features, specs, rating_average, rating_count, product_images(id, image_url, alt_text, sort_order, exterior_color, interior_color, inventory_count)",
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

const productData = data as Omit<
Product,
"deal_price" | "deal_discount_percent"
>;
const productImages =
productData.product_images?.map((image) => ({
...image,
image_url:
image.image_url.startsWith("http://") ||
image.image_url.startsWith("https://")
? image.image_url
: supabase.storage.from("images").getPublicUrl(image.image_url).data.publicUrl,
})) ?? null;
const activeDealPrices = await getActiveDealPrices([productData.id]);
if (!isMounted) return;
const activeDeal = activeDealPrices.get(productData.id);
const loadedProduct: Product = {
...productData,
product_images: productImages,
deal_price: activeDeal?.deal_price ?? null,
deal_discount_percent: activeDeal?.discount_percent ?? 0,
};
setProduct(loadedProduct);
setSelectedImageIndex(0);
setSelectedTeslaColorId(TESLA_EXTERIOR_COLORS[0].id);
setQuantity("1");
setCategory(null);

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

useEffect(() => {
if (!product?.category_id || !hasSupabaseConfig()) return;

let isMounted = true;

const loadRelatedProducts = async () => {
const { data, error: relatedError } = await createClient()
.from("products")
.select("id, name, slug, description, price, image_url")
.eq("category_id", product.category_id)
.eq("is_active", true)
.neq("id", product.id)
.order("created_at", { ascending: false })
.limit(4);

if (!isMounted) return;
if (relatedError) throw relatedError;
setRelatedProductsState({
status: "success",
products: (data ?? []) as RelatedProduct[],
});
};

void loadRelatedProducts()
.catch((relatedError: unknown) => {
if (!isMounted) return;
console.error("Could not load related products.", relatedError);
setRelatedProductsState({ status: "error", products: [] });
});

return () => {
isMounted = false;
};
}, [product?.category_id, product?.id]);

const features =
isTeslaModel3
? getTeslaBuildHighlights(teslaBuildConfiguration)
: product?.features
?.filter((feature) => feature.trim())
.map((feature) =>
feature.toLocaleLowerCase().includes("exterior finish")
? `${selectedTeslaColor.name} exterior finish`
: feature,
) ?? [];
const specEntries = isTeslaModel3
? getTeslaBuildSpecifications(teslaBuildConfiguration)
: Object.entries(product?.specs ?? {}).map(
([label, value]) => [
label,
label.toLocaleLowerCase() === "exterior"
? selectedTeslaColor.name
: value,
] as const,
);
const relatedProductsLoading = relatedProductsState.status === "idle";
const hasSelectedTeslaColorPhotos =
selectedTeslaColor.id === "pearl-white" ||
selectedTeslaGalleryColorImages.length > 0;
const productImageRecord = product?.product_images?.find(
(image) => image.image_url === product.image_url,
);
const canShowProductImage =
!productImageRecord ||
productImageRecord.interior_color === null ||
productImageRecord.interior_color === selectedTeslaInteriorId;
const pearlWhiteGalleryImages = product
? [
...(product.image_url && canShowProductImage
? [{ src: product.image_url, alt: product.name }]
: []),
...[...(product.product_images ?? [])]
.sort((first, second) => first.sort_order - second.sort_order)
.filter(
(image) =>
image.image_url !== product.image_url &&
(image.exterior_color === "pearl-white" ||
image.exterior_color === null) &&
(image.interior_color === null ||
image.interior_color === selectedTeslaInteriorId),
)
.map((image) => ({
src: image.image_url,
alt: image.alt_text?.trim() || product.name,
})),
]
: [];

const productGalleryImages = product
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
const selectedTeslaGalleryImages =
selectedTeslaGalleryColorImages.length === 0
? pearlWhiteGalleryImages
: [
...(selectedTeslaColor.id === "pearl-white" &&
product?.image_url &&
canShowProductImage
? [{ src: product.image_url, alt: product.name }]
: []),
...[...selectedTeslaGalleryColorImages]
.sort((first, second) => first.sort_order - second.sort_order)
.filter((image) => image.image_url !== product?.image_url)
.map((image) => ({
src: image.image_url,
alt: image.alt_text?.trim() || product?.name || "Vehicle",
})),
];
const galleryImages = isTeslaModel3
? selectedTeslaGalleryImages
: productGalleryImages;
const selectedImage =
galleryImages[selectedImageIndex] ?? galleryImages[0] ?? null;

useEffect(() => {
  const imageViewer = imageViewerRef.current;
  if (!imageViewer) return;

  if (isImageViewerOpen && !imageViewer.open) {
    imageViewer.showModal();
  } else if (!isImageViewerOpen && imageViewer.open) {
    imageViewer.close();
  }
}, [isImageViewerOpen]);

const changeSelectedImage = (direction: -1 | 1) => {
  if (galleryImages.length < 2) return;

  setSelectedImageIndex((currentIndex) => {
    return (
      (currentIndex + direction + galleryImages.length) % galleryImages.length
    );
  });
};

const handleAddToCart = async () => {
if (!product || !validQuantity) return;

setAddingToCart(true);
setNotice(null);
setAddedToCart(false);

try {
const result = await addProductToCart(
product.id,
selectedQuantity,
availableInventory,
isTeslaModel3 ? selectedTeslaColor.id : "",
isTeslaModel3 ? teslaBuildConfiguration : null,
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
if (result === "variant-updated") {
setNotice(
`${product.name} configuration updated in your cart.`,
);
setAddedToCart(true);
return;
}

setNotice(
`${product.name}${isTeslaModel3 ? ` (${selectedTeslaColor.name})` : ""} added to your cart.`,
);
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
<div className="mb-6 flex items-center justify-between">
<Link
href="/#products"
className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-emerald-900 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
>
<ArrowLeft aria-hidden="true" className="size-4" />
Continue Shopping
</Link>
<GoBack />
  </div>


{loading ? (
<div
role="status"
className="mt-6 flex min-h-96 items-center justify-center rounded-3xl border border-slate-200 bg-white"
>
<div className="flex flex-col min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
<LoaderCircle
aria-label="Loading products"
className="size-7 animate-spin text-emerald-700"
/>
<p className="text-sm m-1 font-medium text-slate-600">
Loading your Product…
</p>
</div>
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
<div className="relative aspect-square bg-slate-50">
{selectedImage ? (
<>
<Image
key={selectedImage.src}
src={selectedImage.src}
alt={selectedImage.alt}
fill
unoptimized
loading="eager"
sizes="(max-width: 1024px) 100vw, 55vw"
className="object-contain p-2 sm:p-4"
/>
<button
type="button"
onClick={() => setIsImageViewerOpen(true)}
aria-label={`Zoom in on ${selectedImage.alt}`}
className="group absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm transition group-hover:bg-white">
<Expand aria-hidden="true" className="size-4" />
Click to zoom
</span>
</button>
<span
aria-live="polite"
aria-atomic="true"
className="absolute right-4 top-4 z-20 rounded-full bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white"
>
{selectedImageIndex + 1} / {galleryImages.length}
</span>
{galleryImages.length > 1 && (
<>
<button
type="button"
aria-label="Previous product image"
onClick={() => changeSelectedImage(-1)}
className="absolute left-3 top-1/2 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<ChevronLeft aria-hidden="true" className="size-5" />
</button>
<button
type="button"
aria-label="Next product image"
onClick={() => changeSelectedImage(1)}
className="absolute right-3 top-1/2 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<ChevronRight aria-hidden="true" className="size-5" />
</button>
</>
)}
</>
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
aria-label={`View ${image.alt}, image ${index + 1} of ${galleryImages.length}`}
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
  loading="eager"
  sizes="80px"
  className="object-contain p-1"
/>
</button>
))}
</div>
)}
</div>
<dialog
ref={imageViewerRef}
aria-labelledby="product-image-viewer-title"
onClose={() => setIsImageViewerOpen(false)}
onCancel={(event) => {
  event.preventDefault();
  setIsImageViewerOpen(false);
}}
onClick={(event) => {
  if (event.target === event.currentTarget) {
    setIsImageViewerOpen(false);
  }
}}
onKeyDown={(event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    changeSelectedImage(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    changeSelectedImage(1);
  } else if (event.key === "Escape") {
    event.preventDefault();
    setIsImageViewerOpen(false);
  }
}}
className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-slate-950/95 p-4 text-white backdrop:bg-slate-950/80 sm:p-8"
>
<h2 id="product-image-viewer-title" className="sr-only">
{selectedImage
  ? `${selectedImage.alt}, image ${selectedImageIndex + 1} of ${galleryImages.length}`
  : "Product image viewer"}
</h2>
<button
type="button"
autoFocus
aria-label="Close image viewer"
onClick={() => setIsImageViewerOpen(false)}
className="absolute right-4 top-4 z-30 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8 sm:top-8"
>
<X aria-hidden="true" className="size-6" />
</button>
{selectedImage && (
<div className="relative mx-auto h-[calc(100dvh-8rem)] max-w-6xl">
<Image
key={selectedImage.src}
src={selectedImage.src}
alt={selectedImage.alt}
fill
unoptimized
loading="eager"
sizes="100vw"
className="object-contain"
/>
{galleryImages.length > 1 && (
<>
<button
type="button"
aria-label="Previous product image"
onClick={() => changeSelectedImage(-1)}
className="absolute left-2 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-4"
>
<ChevronLeft aria-hidden="true" className="size-6" />
</button>
<button
type="button"
aria-label="Next product image"
onClick={() => changeSelectedImage(1)}
className="absolute right-2 top-1/2 z-20 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4"
>
<ChevronRight aria-hidden="true" className="size-6" />
</button>
</>
)}
<span className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-sm font-medium text-white">
{selectedImageIndex + 1} / {galleryImages.length}
</span>
</div>
)}
</dialog>

<section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
{category && (
<p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
{category.name}
</p>
)}
<h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-3xl">
{isTeslaModel3 ? "Build your Model 3" : product.name}
</h1>
{product.rating_count > 0 && (
<div
className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-700"
>
<span className="font-semibold">
{product.rating_average.toFixed(1)} out of 5
</span>
<StarRating value={product.rating_average} />
<span>{product.rating_count.toLocaleString("en-US")} ratings</span>
</div>
)}
{isTeslaModel3 && (
<fieldset className="mt-5 border-t border-slate-200 pt-5">
<legend className="text-sm font-semibold text-slate-950">
Choose trim and drivetrain
</legend>
<div className="mt-3 grid gap-2 sm:grid-cols-2">
{TESLA_TRIM_OPTIONS.map((trim) => {
const isSelected = selectedTeslaTrimId === trim.id;

return (
<button
key={trim.id}
type="button"
aria-pressed={isSelected}
onClick={() => setSelectedTeslaTrimId(trim.id)}
className={`flex min-h-20 flex-col items-start justify-center rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
isSelected
? "border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700/20"
: "border-slate-200 bg-white hover:border-slate-400"
}`}
>
<span className="font-semibold text-slate-950">
{trim.name} · {trim.drivetrain}
</span>
<span className="mt-1 text-sm text-slate-600">
 {formatPrice(trim.purchasePrice)} ·{" "}
{formatPrice(trim.monthlyEstimate)}/mo estimate
</span>
</button>
);
})}
</div>
</fieldset>
)}
{isTeslaModel3 ? (
<div className="mt-5 rounded-xl bg-slate-50 p-4">
<p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
 One-time purchase total
</p>
<p className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
{formatPrice(displayedPrice)}
</p>
<p className="mt-2 text-sm font-medium text-slate-800">
 Monthly estimate:{" "}
{formatPrice(getTeslaBuildMonthlyEstimate(teslaBuildConfiguration))}/mo
</p>
{hasDriverAssistance && (
<p className="mt-1 text-xs text-slate-600">
Includes the ${TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE}/mo
driver-assistance subscription estimate.
</p>
)}
<p className="mt-2 text-xs leading-5 text-black">
  Prices are estimates and are subject to change. Actual offers and financing terms may vary.
</p>
</div>
) : (
<>
<p className="mt-5 text-3xl font-bold tracking-tight text-slate-950">
{formatPrice(displayedPrice)}
</p>
{displayedPrice < product.price ? (
<div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
<span className="sr-only">Regular price: </span>
<s>{formatPrice(product.price)}</s>
{isDealPrice ? (
<span className="font-semibold text-rose-700">
{product.deal_discount_percent}% Gulime Deal
</span>
) : (
<PremiumBadge />
)}
</div>
) : product.list_price != null && product.list_price > product.price ? (
<p className="mt-1 text-sm text-slate-600">
<span className="sr-only">List price: </span>
<s>{formatPrice(product.list_price)}</s>
</p>
) : null}
                </>
)}
{isTeslaModel3 && (
<fieldset className="mt-5 border-t border-slate-200 pt-5">
<legend className="text-sm font-semibold text-slate-950">
Exterior color
</legend>
<div className="mt-3 flex flex-wrap gap-2">
{TESLA_EXTERIOR_COLORS.map((color) => {
const isSelected = selectedTeslaColorId === color.id;
const hasColorPhotos =
color.id === "pearl-white" ||
(product?.product_images?.some(
(image) => image.exterior_color === color.id,
) ??
false);

return (
<button
key={color.id}
type="button"
aria-pressed={isSelected}
aria-label={`Select ${color.name}${hasColorPhotos ? "" : " (coming soon)"}`}
disabled={!hasColorPhotos}
onClick={() => {
setSelectedTeslaColorId(color.id);
setSelectedImageIndex(0);
setQuantity("1");
}}
className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
isSelected
? "border-emerald-700 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-700/20"
: hasColorPhotos
? "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
: "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
}`}
>
<span
aria-hidden="true"
className="size-4 shrink-0 rounded-full border border-slate-300"
style={{ backgroundColor: color.swatch }}
/>
{color.name}
{getTeslaExteriorPriceDelta(color.id) > 0 && (
<span className="text-xs text-slate-500">
+{formatPrice(getTeslaExteriorPriceDelta(color.id))}
</span>
)}
{!hasColorPhotos && (
<span className="text-xs text-slate-500">coming soon</span>
)}
</button>
);
})}
</div>
<p className="mt-2 text-xs leading-5 text-slate-600">
{hasSelectedTeslaColorPhotos
? `Selected exterior: ${selectedTeslaColor.name}. This color will be saved with your cart item.`
: `No ${selectedTeslaColor.name} photos are linked yet, so Pearl White photos are shown.`}
</p>
</fieldset>
)}
{isTeslaModel3 && (
<>
<fieldset className="mt-5 border-t border-slate-200 pt-5">
<legend className="text-sm font-semibold text-slate-950">
Interior
</legend>
<div className="mt-3 grid gap-2 sm:grid-cols-2">
{TESLA_INTERIOR_OPTIONS.map((interior) => {
const isSelected = selectedTeslaInteriorId === interior.id;

return (
<button
key={interior.id}
type="button"
aria-pressed={isSelected}
onClick={() => {
setSelectedTeslaInteriorId(interior.id);
setSelectedImageIndex(0);
}}
className={`flex min-h-16 items-center justify-between gap-3 rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
isSelected
? "border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700/20"
: "border-slate-200 bg-white hover:border-slate-400"
}`}
>
<span className="font-medium text-slate-900">{interior.name}</span>
<span className="text-sm text-slate-600">
{interior.purchasePrice
? `+${formatPrice(interior.purchasePrice)}`
: "Included"}
</span>
</button>
);
})}
</div>
<p className="mt-2 text-xs leading-5 text-slate-600">
{selectedTeslaInteriorImages.length > 0
? `Showing ${selectedTeslaInterior.name} interior photos for ${selectedTeslaColor.name}.`
: `No tagged ${selectedTeslaInterior.name} interior photos are linked to ${selectedTeslaColor.name}; compatible exterior photos are shown.`}
</p>
</fieldset>
<fieldset className="mt-5 border-t border-slate-200 pt-5">
<legend className="text-sm font-semibold text-slate-950">
Wheels
</legend>
<div className="mt-3 grid gap-2 sm:grid-cols-2">
{TESLA_WHEEL_OPTIONS.map((wheel) => {
const isSelected = selectedTeslaWheelId === wheel.id;

return (
<button
key={wheel.id}
type="button"
aria-pressed={isSelected}
onClick={() => setSelectedTeslaWheelId(wheel.id)}
className={`flex min-h-16 items-center justify-between gap-3 rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
isSelected
? "border-emerald-700 bg-emerald-50 ring-2 ring-emerald-700/20"
: "border-slate-200 bg-white hover:border-slate-400"
}`}
>
<span className="font-medium text-slate-900">{wheel.name}</span>
<span className="text-sm text-slate-600">
{wheel.purchasePrice
? `+${formatPrice(wheel.purchasePrice)}`
: "Included"}
</span>
</button>
);
})}
</div>
</fieldset>
<label className="mt-5 flex cursor-pointer items-start gap-3 border-t border-slate-200 pt-5">
<input
type="checkbox"
checked={hasDriverAssistance}
onChange={(event) =>
setHasDriverAssistance(event.currentTarget.checked)
}
className="mt-1 size-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
/>
<span>
<span className="block text-sm font-semibold text-slate-950">
Full Self-Driving (Supervised)
</span>
<span className="mt-1 block text-sm text-slate-600">
Optional estimate: $
{TESLA_DRIVER_ASSISTANCE_MONTHLY_ESTIMATE}/month. Not included in
the one-time vehicle total.
</span>
<span className="mt-1 block text-xs text-black">
Your vehicle will be able to drive itself almost anywhere with minimal driver intervention. 
Full Self-Driving capability is designed for active supervision and does not make the vehicle autonomous. 
The availability of features may vary by country and state. Learn more about Full Self-Driving capability.
</span>
</span>
</label>
</>
)}
<div className="mt-5 border-t border-slate-200 pt-5">
<h2 className="text-sm font-semibold text-slate-950">About this item</h2>
{features.length > 0 ? (
<ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700 marker:text-slate-400">
{features.map((feature) => (
<li key={feature}>{feature}</li>
))}
</ul>
) : (
<p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
{product.description || "Product details haven’t been added yet."}
</p>
)}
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
isOutOfStock
? "text-rose-800"
: "text-emerald-600"
}`}
>
{isOutOfStock
? "Currently unavailable"
: availableInventory <= 5
? `Only ${availableInventory} left in stock - order soon`
: "In stock"}
</p>
<p className="mt-1 text-xs leading-5 text-gray-600">
  {isOutOfStock
    ? "We’re working to restock this product."
    : "Available for immediate purchase."}
</p>
</div>
</div>
{!isOutOfStock && (
<div className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
<Truck
aria-hidden="true"
className="mt-0.5 size-5 shrink-0 text-emerald-700"
/>
<div>
<p className="text-sm font-semibold text-slate-900">
Estimated delivery
</p>
<p className="mt-1 text-sm font-medium text-slate-800">
{category?.slug === "vehicles"
? "7–14 business days"
: isPremium
? "2 business days with Gulime Premium"
: "2–4 business days"}
</p>
<p className="mt-1 text-xs leading-5 text-slate-600">
{category?.slug === "vehicles"
? "Vehicle delivery estimates apply to all shoppers."
: isPremium
? "Your Premium delivery estimate; shipping charges are unchanged."
: "Gulime Premium members see a 2-business-day estimate on eligible products."}
</p>
<p className="mt-4 text-xs leading-5 text-slate-500">
  Product information, pricing, and availability are provided
  to help customers explore their options.
</p>
</div>
</div>
)}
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
max={availableInventory}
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

<p className="mt-1 text-xs leading-5 text-slate-500">
  Product purchases are completed directly through the respective
  manufacturer&apos;s or authorized retailer&apos;s website.
</p>
</section>
</div>
{specEntries.length > 0 && (
<section
aria-labelledby="product-information-heading"
className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
>
<h2
id="product-information-heading"
className="text-lg font-semibold text-slate-950"
>
Product information
</h2>
<dl className="mt-4 grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2 lg:grid-cols-3">
{specEntries.map(([label, value]) => (
<div
key={label}
className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b border-slate-100 py-3 last:border-b-0"
>
<dt className="font-semibold text-slate-700">
{label}
</dt>
<dd className="min-w-0 wrap-break-word text-slate-800">{value}</dd>
</div>
))}
</dl>
</section>
)}
{category &&
(relatedProductsLoading ||
relatedProductsState.status === "error" ||
relatedProductsState.products.length > 0) && (
<section
aria-labelledby="related-products-heading"
className="mt-8"
>
<h2
id="related-products-heading"
className="text-xl font-semibold text-slate-950"
>
See More {category.name} Products</h2>
{relatedProductsLoading ? (
<p role="status" className="mt-3 text-sm text-slate-600">
Loading related products…
</p>
) : relatedProductsState.status === "error" ? (
<p role="status" className="mt-3 text-sm text-slate-600">
We couldn&apos;t load related products right now.
</p>
) : (
<div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
{relatedProductsState.products.map((relatedProduct) => (
<article
key={relatedProduct.id}
className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
>
<Link
href={`/products/${encodeURIComponent(relatedProduct.slug)}`}
className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<div className="relative aspect-4/3 bg-linear-to-br from-emerald-50 via-slate-50 to-amber-50">
{relatedProduct.image_url ? (
<Image
src={relatedProduct.image_url}
alt={relatedProduct.name}
fill
unoptimized
sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
className="object-cover transition duration-300 group-hover:scale-105"
/>
) : (
<div className="flex h-full items-center justify-center">
<Package
aria-hidden="true"
className="size-10 text-slate-400"
/>
</div>
)}
</div>
<div className="p-4">
<h3 className="line-clamp-2 text-sm font-semibold text-slate-950 group-hover:text-emerald-800">
{relatedProduct.name}
</h3>
<p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-600">
{relatedProduct.description}
</p>
<p className="mt-3 text-lg font-bold text-slate-950">
{formatPrice(relatedProduct.price)}
</p>
</div>
</Link>
</article>
))}
</div>
)}
</section>
)}
</>
)}
</div>
</div>
);
}

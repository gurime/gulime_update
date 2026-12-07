"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Search, ShoppingBag } from "lucide-react";
import { getPremiumPrice } from "../utils/premium";
import { usePremiumStatus } from "../utils/usePremiumStatus";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type SearchProduct = {
id: string;
name: string;
price: number;
image_url: string | null;
premium_discount_percent: number;
};

function formatPrice(price: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(price);
}

export default function StoreSearch() {
const router = useRouter();
const searchRef = useRef<HTMLDivElement>(null);
const [query, setQuery] = useState("");
const [suggestions, setSuggestions] = useState<SearchProduct[]>([]);
const [searchOpen, setSearchOpen] = useState(false);
const [searching, setSearching] = useState(false);
const [searchError, setSearchError] = useState<string | null>(null);
const configured = hasSupabaseConfig();
const { isPremium } = usePremiumStatus();
const term = query.trim();

useEffect(() => {
if (term.length < 2 || !configured) return;

let isCurrent = true;
const timer = window.setTimeout(() => {
const findProducts = async () => {
const { data, error } = await createClient()
.from("products")
.select("id, name, price, image_url, premium_discount_percent")
.eq("is_active", true)
.ilike("name", `%${term}%`)
.order("name")
.limit(6);

if (!isCurrent) return;
if (error) {
console.error("Could not search the product catalog.", error);
setSearchError("Search is temporarily unavailable.");
setSuggestions([]);
} else {
setSearchError(null);
setSuggestions((data ?? []) as SearchProduct[]);
}
setSearching(false);
};

void findProducts().catch((error: unknown) => {
if (!isCurrent) return;
console.error("Could not search the product catalog.", error);
setSearchError("Search is temporarily unavailable.");
setSuggestions([]);
setSearching(false);
});
}, 250);

return () => {
isCurrent = false;
window.clearTimeout(timer);
};
}, [configured, term]);

useEffect(() => {
const closeOnOutsideClick = (event: PointerEvent) => {
if (
event.target instanceof Node &&
!searchRef.current?.contains(event.target)
) {
setSearchOpen(false);
}
};

document.addEventListener("pointerdown", closeOnOutsideClick);
return () =>
document.removeEventListener("pointerdown", closeOnOutsideClick);
}, []);

const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
event.preventDefault();
const params = new URLSearchParams();
if (term) params.set("search", term);
const queryString = params.toString();
setSearchOpen(false);
router.push(`/${queryString ? `?${queryString}` : ""}#products`);
};

return (
<div
ref={searchRef}
className="relative order-last w-full md:order-0 md:mx-auto md:max-w-2xl"
>
<form
onSubmit={handleSubmit}
role="search"
className="flex h-11 w-full overflow-hidden rounded-lg bg-white focus-within:ring-2 focus-within:ring-emerald-300"
>
<label htmlFor="store-search" className="sr-only">
Search Gulime 
</label>
<input
id="store-search"
name="search"
type="search"
value={query}
onChange={(event) => {
const value = event.currentTarget.value;
setQuery(value);
setSearchError(null);
setSearchOpen(value.trim().length >= 2);
setSearching(value.trim().length >= 2 && configured);
if (value.trim().length < 2) setSuggestions([]);
}}
onFocus={() => setSearchOpen(term.length >= 2)}
onKeyDown={(event) => {
if (event.key === "Escape") setSearchOpen(false);
}}
aria-autocomplete="list"
autoComplete="off"
placeholder="Search Gulime"
className="min-w-0 flex-1 px-4 text-sm text-slate-900 outline-none placeholder:text-slate-500"
/>
<button
type="submit"
aria-label="Search"
className="flex w-12 shrink-0 items-center justify-center bg-[#20c979] text-emerald-950 transition hover:bg-[#38df91]"
>
<Search aria-hidden="true" className="size-5" />
</button>
</form>

{searchOpen && term.length >= 2 && (
<div
id="store-search-suggestions"
aria-label="Product search suggestions"
className="absolute left-0 right-0 top-full z-60 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
>
{searching ? (
<p
role="status"
className="flex items-center gap-2 px-4 py-4 text-sm text-slate-600"
>
<LoaderCircle
aria-hidden="true"
className="size-4 animate-spin text-emerald-700"
/>
Searching Gulime...
</p>
) : searchError ? (
<p role="alert" className="px-4 py-4 text-sm text-rose-800">
{searchError}
</p>
) : suggestions.length ? (
<ul aria-label="Matching products" className="divide-y divide-slate-100">
{suggestions.map((product) => (
<li key={product.id}>
<Link
href={`/?search=${encodeURIComponent(product.name)}#products`}
onClick={() => setSearchOpen(false)}
className="flex items-center gap-3 px-4 py-3 text-sm transition hover:bg-emerald-50"
>
{product.image_url ? (
<Image
src={product.image_url}
alt=""
width={48}
height={48}
unoptimized
className="size-12 shrink-0 rounded-md object-cover"
/>
) : (
<span
aria-hidden="true"
className="flex size-12 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700"
>
<ShoppingBag className="size-5" />
</span>
)}
<span className="min-w-0 flex-1 truncate font-medium">
{product.name}
</span>
<span className="shrink-0 text-right">
<span className="block text-slate-600">
{formatPrice(product.price)}
</span>
{isPremium && product.premium_discount_percent > 0 && (
<span className="block text-xs font-semibold text-emerald-800">
Premium {formatPrice(
getPremiumPrice(product.price, product.premium_discount_percent),
)}
</span>
)}
</span>
</Link>
</li>
))}
</ul>
) : configured ? (
<p role="status" className="px-4 py-4 text-sm text-slate-600">
No matching products yet. Try another search or check that the
 Gulime Collection has been added to Supabase.
</p>
) : (
<p role="status" className="px-4 py-4 text-sm text-slate-600">
Product search is unavailable until the Gulime Collection is connected.
</p>
)}
</div>
)}
</div>
);
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
CarFront,
BadgePercent,
ChevronDown,
ChevronRight,
Heart,
LogOut,
MapPin,
Menu,
Package,
ShoppingBag,
ShoppingCart,
Sparkles,
UserRound,
X,
Crown,
Star,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import type { NavMenuItem } from "../utils/Types";
import { hasActivePremiumSubscription } from "../utils/premium";
import { createClient } from "../utils/supabase/client";
import { navMenuItems } from "./NavigationData";
import StoreSearch from "./StoreSearch";

function isSupabaseConfigured() {
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) return false;

try {
const protocol = new URL(url).protocol;
return protocol === "http:" || protocol === "https:";
} catch {
return false;
}
}

function getUserDisplayName(user: User) {
const metadataName = user.user_metadata.full_name ?? user.user_metadata.name;
if (typeof metadataName === "string" && metadataName.trim()) {
return metadataName.trim();
}

return user.email?.split("@")[0] || "Account";
}

type Department = {
id: string;
name: string;
slug: string;
};

function CategoryMenu({
item,
isOpen,
onToggle,
onNavigate,
}: {
item: NavMenuItem;
isOpen: boolean;
onToggle: () => void;
onNavigate: () => void;
}) {
const panelId = `category-panel-${item.id}`;
const sectionCount = item.sections.length;
const menuRef = useRef<HTMLDivElement>(null);
const triggerRef = useRef<HTMLButtonElement>(null);
const panelRef = useRef<HTMLDivElement>(null);
const panelLayout =
sectionCount <= 1
? "md:w-[min(18rem,calc(100vw-2rem))] md:grid-cols-1"
: sectionCount === 2
? "md:w-[min(27rem,calc(100vw-2rem))] md:grid-cols-2"
: sectionCount === 3
? "md:w-[min(36rem,calc(100vw-2rem))] md:grid-cols-3"
: "md:w-[min(45rem,calc(100vw-2rem))] md:grid-cols-4";

useEffect(() => {
if (!isOpen) return;

const positionPanel = () => {
const menu = menuRef.current;
const trigger = triggerRef.current;
const panel = panelRef.current;
if (!menu || !trigger || !panel) return;

if (!window.matchMedia("(min-width: 768px)").matches) {
panel.style.left = "";
return;
}

const menuLeft = menu.getBoundingClientRect().left;
const triggerLeft = trigger.getBoundingClientRect().left;
const panelWidth = panel.getBoundingClientRect().width;
const viewportWidth = document.documentElement.clientWidth;
const left = Math.max(
16,
Math.min(triggerLeft, viewportWidth - panelWidth - 16),
);

panel.style.left = `${left - menuLeft}px`;
};

positionPanel();
window.addEventListener("resize", positionPanel);
return () => window.removeEventListener("resize", positionPanel);
}, [isOpen]);

return (
<div ref={menuRef} className="relative" data-category-menu>
<button
ref={triggerRef}
type="button"
aria-expanded={isOpen}
aria-controls={panelId}
onClick={onToggle}
className="flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white md:w-auto"
>
{item.label}
<ChevronDown
aria-hidden="true"
className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
/>
</button>
{isOpen && (
<div
ref={panelRef}
id={panelId}
className={`z-50 mt-2 grid w-full grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-white p-5 text-slate-800 shadow-xl md:absolute md:left-0 md:top-full md:mt-1 md:p-6 ${panelLayout}`}
>
{item.sections.map((section) => (
<section key={section.id} aria-labelledby={`${panelId}-${section.id}`}>
<h3
id={`${panelId}-${section.id}`}
className="mb-2 text-sm font-bold text-emerald-800 md:mb-3 md:text-base"
>
{section.label}
</h3>
<ul className="space-y-1">
{section.links.map((link) => (
<li key={link.href}>
<Link
href={link.href}
onClick={onNavigate}
className="block rounded px-2 py-1.5 text-sm text-black transition hover:bg-emerald-50 hover:text-emerald-800"
>
{link.label}
</Link>
</li>
))}
</ul>
</section>
))}
</div>
)}
</div>
);
}

export default function Navbar() {
const supabaseConfigured = isSupabaseConfigured();
const [activeMenu, setActiveMenu] = useState<string | null>(null);
const [accountMenuOpen, setAccountMenuOpen] = useState(false);
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const [user, setUser] = useState<User | null>(null);
const [isPremium, setIsPremium] = useState(false);
const [departments, setDepartments] = useState<Department[]>([]);
const [authReady, setAuthReady] = useState(!supabaseConfigured);
const [cartCount, setCartCount] = useState<number | null>(null);
const [accountError, setAccountError] = useState<string | null>(null);
const headerRef = useRef<HTMLElement>(null);
const userDisplayName = user ? getUserDisplayName(user) : null;

useEffect(() => {
if (!supabaseConfigured) {
console.error(
"Supabase account services need a valid public URL and publishable key.",
);
return;
}

let isMounted = true;
let cartRequest = 0;
let premiumRequest = 0;
let currentUserId: string | null = null;
const supabase = createClient();

const loadPremiumStatus = async (userId: string) => {
const request = ++premiumRequest;

try {
const active = await hasActivePremiumSubscription(userId);
if (!isMounted || request !== premiumRequest) return;
setIsPremium(active);
} catch (error) {
if (!isMounted || request !== premiumRequest) return;
console.error("Could not load the user's subscription status.", error);
setIsPremium(false);
}
};

const loadCartCount = async (userId: string) => {
const request = ++cartRequest;
setCartCount(null);

const { data, error } = await supabase
.from("cart_items")
.select("quantity")
.eq("user_id", userId)
.eq("saved_for_later", false);

if (!isMounted || request !== cartRequest) return;

if (error) {
console.error("Could not load the user's cart count.", error);
setCartCount(null);
return;
}

setCartCount(
(data ?? []).reduce((total, item) => total + item.quantity, 0),
);
};

const refreshCartCount = (userId: string) => {
void loadCartCount(userId).catch((error: unknown) => {
if (!isMounted) return;
console.error("Could not load the user's cart count.", error);
setCartCount(null);
});
};

const handleCartUpdated = () => {
if (currentUserId) refreshCartCount(currentUserId);
};

const handlePremiumUpdated = () => {
if (currentUserId) void loadPremiumStatus(currentUserId);
};

const loadDepartments = async () => {
const { data, error } = await supabase
.from("categories")
.select("id, name, slug")
.order("name");

if (!isMounted) return;
if (error) {
console.error("Could not load store departments.", error);
return;
}

setDepartments((data ?? []) as Department[]);
};
void loadDepartments().catch((error: unknown) => {
if (!isMounted) return;
console.error("Could not load store departments.", error);
});

window.addEventListener("cart-updated", handleCartUpdated);
window.addEventListener("premium-updated", handlePremiumUpdated);

const {
data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
if (!isMounted) return;

const nextUser = session?.user ?? null;
const nextUserId = nextUser?.id ?? null;
const userChanged = currentUserId !== nextUserId;
currentUserId = nextUserId;
if (userChanged) {
premiumRequest += 1;
setIsPremium(false);
}
setUser(nextUser);
setAuthReady(true);
setAccountError(null);

if (nextUser) {
refreshCartCount(nextUser.id);
if (userChanged) void loadPremiumStatus(nextUser.id);
} else {
cartRequest += 1;
premiumRequest += 1;
setIsPremium(false);
setCartCount(0);
}
});

return () => {
isMounted = false;
cartRequest += 1;
premiumRequest += 1;
window.removeEventListener("cart-updated", handleCartUpdated);
window.removeEventListener("premium-updated", handlePremiumUpdated);
subscription.unsubscribe();
};
}, [supabaseConfigured]);

const handleSignOut = async () => {
setAccountError(null);

try {
const { error } = await createClient().auth.signOut();
if (error) {
console.error("Could not sign out.", error);
setAccountError("Could not sign out. Please try again.");
}
} catch (error) {
console.error("Could not sign out.", error);
setAccountError("Could not sign out. Please try again.");
}
};

useEffect(() => {
const closeOnEscape = (event: KeyboardEvent) => {
if (event.key === "Escape") {
setActiveMenu(null);
setAccountMenuOpen(false);
setMobileMenuOpen(false);
}
};

const closeOnOutsideClick = (event: PointerEvent) => {
if (!(event.target instanceof Element)) return;

if (!headerRef.current?.contains(event.target)) {
setActiveMenu(null);
setAccountMenuOpen(false);
setMobileMenuOpen(false);
} else {
if (!event.target.closest("[data-category-menu]")) {
setActiveMenu(null);
}
if (!event.target.closest("[data-account-menu]")) {
setAccountMenuOpen(false);
}
}
};

window.addEventListener("keydown", closeOnEscape);
document.addEventListener("pointerdown", closeOnOutsideClick);
return () => {
window.removeEventListener("keydown", closeOnEscape);
document.removeEventListener("pointerdown", closeOnOutsideClick);
};
}, []);

const closeMenus = () => {
setActiveMenu(null);
setAccountMenuOpen(false);
setMobileMenuOpen(false);
};
const departmentMenu: NavMenuItem | null = departments.length
? {
id: "departments",
label: "Departments",
sections: [
{
id: "all-departments",
label: "Shop by department",
links: departments.map((department) => ({
label: department.name,
href: `/?category=${encodeURIComponent(department.slug)}#products`,
})),
},
],
}
: null;
const categoryMenus = departmentMenu
? [departmentMenu, ...navMenuItems]
: navMenuItems;

return (
<header
id="top"
ref={headerRef}
className="sticky top-0 z-40 bg-[#073b32] text-white shadow-md"
>
<div className="mx-auto  px-4 sm:px-6">
<div className="flex min-h-20 flex-wrap items-center gap-3 py-3 md:gap-5">
<button
type="button"
aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
aria-expanded={mobileMenuOpen}
onClick={() => setMobileMenuOpen((open) => !open)}
className="rounded-md p-2 text-white transition hover:bg-white/10 md:hidden"
>
{mobileMenuOpen ? (
<X aria-hidden="true" className="size-6" />
) : (
<Menu aria-hidden="true" className="size-6" />
)}
</button>

<Link
href="/"
aria-label="Gulime home"
onClick={closeMenus}
className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
>
<Image
src="/images/Gulime_logo.png"
alt="Gulime"
width={996}
height={237}
className="h-auto w-28 sm:w-32"
/>
</Link>

<div className="hidden shrink-0 items-center gap-2 px-2 py-1.5 text-left lg:flex">
<MapPin aria-hidden="true" className="size-5 text-emerald-300" />
<span className="leading-tight">
<span className="block text-xs text-white/70">Deliver to</span>
<span className="block text-sm font-semibold">Your location</span>
</span>
</div>

<StoreSearch />

<nav aria-label="Account and cart" className="ml-auto flex shrink-0 items-center gap-1">
{authReady ? (
<div
className="relative hidden sm:block"
data-account-menu
onMouseEnter={() => {
setActiveMenu(null);
setAccountMenuOpen(true);
}}
onMouseLeave={() => setAccountMenuOpen(false)}
>
<button
type="button"
onClick={() => {
setActiveMenu(null);
setAccountMenuOpen(true);
}}
aria-expanded={accountMenuOpen}
aria-controls="account-menu"
id="account-menu-trigger"
className="flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-left leading-tight transition hover:border-white/25 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
>
<UserRound aria-hidden="true" className="size-5" />
<span className="max-w-36 truncate text-sm leading-tight">
<span className="block text-xs text-white/70">
Hello, {user ? userDisplayName?.split(" ")[0] : "sign in"}
</span>
<span className="block font-semibold">
Account &amp; Lists

</span>{isPremium && (
<span className="ml-2 rounded-full bg-emerald-800  py-0.5 text-[10px] font-bold uppercase text-shadow-emerald-500">
Premium
</span>
)}
</span>
<ChevronDown
aria-hidden="true"
className={`size-4 transition-transform ${accountMenuOpen ? "rotate-180" : ""}`}
/>
</button>
{accountMenuOpen && (
<div
id="account-menu"
role="region"
aria-labelledby="account-menu-trigger"
className="absolute right-0 top-full z-50 mt-0 w-88 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-2xl shadow-slate-950/20 ring-1 ring-black/5"
>
{user ? (
<>
<div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 p-4">
<span
aria-hidden="true"
className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-900"
>
{userDisplayName?.charAt(0).toUpperCase() || <UserRound className="size-5" />}
</span>
<div className="min-w-0">
<p className="truncate text-sm font-semibold text-slate-950">
Hello, {userDisplayName}
{isPremium && (
<span className="ml-2 inline-flex items-center rounded-md bg-[#073b32] px-2 py-1 align-middle">
<Image
src="/images/GPremium.png"
alt="Gulime Premium"
width={72}
height={18}
className="h-3 w-auto"
/>
</span>
)}
</p>
</div>
</div>
<div className="grid grid-cols-2 divide-x divide-slate-100">
<section aria-labelledby="account-shopping-heading" className="p-4">
<h3 id="account-shopping-heading" className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
Shopping
</h3>
<div className="space-y-1">
<Link
href="/account"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<UserRound aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Account overview</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
<Link
href="/cart"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<ShoppingCart aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Your cart</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
<Link
href="/#products"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<ShoppingBag aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Browse products</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
<Link
href="/?category=vehicles#products"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<CarFront aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Shop vehicles</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
<Link
href="/premium"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<BadgePercent aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Gulime Premium</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
</div>
</section>
<section aria-labelledby="account-lists-heading" className="p-4">
<h3 id="account-lists-heading" className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
Lists
</h3>
<div className="space-y-1">
<Link
href="/account/wishlist"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<Heart aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Wishlist</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
<Link
href="/account/orders"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<Package aria-hidden="true" className="size-4 text-emerald-700" />
<span className="flex-1">Orders &amp; delivery</span>
<ChevronRight aria-hidden="true" className="size-4 text-slate-400 transition group-hover:translate-x-0.5" />
</Link>
</div>
</section>
</div>
<div className="border-t border-slate-200 bg-slate-50 p-3">
<button
type="button"
onClick={() => {
setAccountMenuOpen(false);
void handleSignOut();
}}
className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<LogOut aria-hidden="true" className="size-4" />
Sign out
</button>
</div>
</>
) : (
<>
<div className="border-b border-slate-200 bg-slate-50 p-4">
<p className="text-sm font-semibold text-slate-950">Welcome to Gulime</p>
<p className="mt-1 text-xs text-slate-600">Sign in to access your account and shopping lists.</p>
<Link
href="/login"
onClick={closeMenus}
className="mt-3 flex min-h-10 items-center justify-center rounded-lg bg-[#20c979] px-4 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
>
Sign in
</Link>
<p className="mt-2 text-center text-xs text-slate-600">
New to Gulime?{" "}
<Link
href="/login?tab=signup"
onClick={closeMenus}
className="font-semibold text-emerald-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
Create an account
</Link>
</p>
<Link
href="/premium"
onClick={closeMenus}
className="mt-3 flex min-h-10 items-center justify-center gap-2 rounded-lg border border-emerald-200 px-4 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
>
<BadgePercent aria-hidden="true" className="size-4" />
Explore Gulime Premium
</Link>
</div>
<section aria-labelledby="account-explore-heading" className="p-4">
<h3 id="account-explore-heading" className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
Explore Gulime
</h3>
<div className="grid grid-cols-2 gap-2">
<Link
href="/#products"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<ShoppingBag aria-hidden="true" className="size-4 text-emerald-700" />
Browse products
</Link>
<Link
href="/?category=vehicles#products"
onClick={closeMenus}
className="group flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-emerald-50 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
>
<CarFront aria-hidden="true" className="size-4 text-emerald-700" />
Shop vehicles
</Link>
</div>
</section>
</>
)}
</div>
)}
</div>
) : (
<span
aria-label="Checking account"
className="hidden items-center gap-2 rounded-md px-2 py-2 sm:flex"
>
<UserRound aria-hidden="true" className="size-5" />
<span className="text-sm font-semibold">Account</span>
</span>
)}
<Link
href="/cart"
className="relative flex items-center gap-2 rounded-md px-2 py-2 transition hover:bg-white/10"
aria-label={
cartCount === null ? "Cart, count unavailable" : `Cart, ${cartCount} items`
}
>
<ShoppingCart aria-hidden="true" className="size-6 text-emerald-300" />
<span className="hidden text-sm font-semibold sm:inline">Cart</span>
{cartCount !== null && (
<>
<span className="sr-only">, {cartCount} items</span>
<span
aria-hidden="true"
className="absolute left-5 top-0 flex size-4 items-center justify-center rounded-full bg-[#20c979] text-[10px] font-bold text-emerald-950 sm:left-6"
>
{cartCount > 99 ? "99+" : cartCount}
</span>
</>
)}
</Link>
{accountError && (
<span role="alert" className="max-w-40 text-xs text-rose-200">
{accountError}
</span>
)}
</nav>
</div>

<div className="hidden flex-wrap items-center gap-1 border-t border-white/15 py-1 md:flex">
<Link
href="/#products"
className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
>
Shop All
</Link>
<Link
href="/?collection=new-arrivals#products"
className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
>
New Arrivals
</Link>
{categoryMenus.map((item) => (
<CategoryMenu
key={item.id}
item={item}
isOpen={activeMenu === item.id}
onToggle={() =>
{
setAccountMenuOpen(false);
setActiveMenu((current) => (current === item.id ? null : item.id));
}
}
onNavigate={closeMenus}
/>
))}
{user && isPremium ? (
<Link
href="/account"
className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#0b9655] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#38df91] hover:text-black"
>
<Crown aria-hidden="true" className="size-4" />
Gulime Premium
</Link>
) : (
<Link
href="/premium"
className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#0b9655] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#38df91] hover:text-black"
>
<Star aria-hidden="true" className="size-4" />
Sign Up for Gulime Premium
</Link>
)}
</div>

{mobileMenuOpen && (
<div className="border-t border-white/15 py-3 md:hidden">
{authReady && user ? (
<div className="mb-2 flex items-center justify-between gap-3 rounded-md px-3 py-2 sm:hidden">
<Link
href="/account"
onClick={closeMenus}
className="min-w-0 truncate text-sm font-semibold hover:text-emerald-300"
>
Hello, {userDisplayName}
{isPremium && (
<span className="ml-2 rounded-full bg-emerald-800 px-2 py-0.5 text-[10px] font-bold uppercase text-shadow-emerald-500">
Gulime Premium
</span>
)}
</Link>
<button
type="button"
onClick={() => {
closeMenus();
void handleSignOut();
}}
className="flex shrink-0 items-center gap-2 text-sm font-semibold hover:text-emerald-300"
>
<LogOut aria-hidden="true" className="size-4" />
Sign out
</button>
</div>
) : authReady ? (
<Link
href="/login"
onClick={closeMenus}
className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10 sm:hidden"
>
<UserRound aria-hidden="true" className="size-5" />
Account
</Link>
) : null}
{user ? (
<Link
href="/account/wishlist"
onClick={closeMenus}
className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10"
>
<Heart aria-hidden="true" className="size-4 text-emerald-300" />
Wishlist
</Link>
) : null}
{user ? (
<Link
href="/account/orders"
onClick={closeMenus}
className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10"
>
<Package aria-hidden="true" className="size-4 text-emerald-300" />
Orders &amp; delivery
</Link>
) : null}
{user && isPremium ? (
<Link
href="/account"
className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-white/10 hover:text-white"
>
<Crown aria-hidden="true" className="size-4" />
Gulime Premium
</Link>
) : (
<Link
href="/premium"
    className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#0b9655] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#38df91] hover:text-black"
>
<Star aria-hidden="true" className="size-4" />
Sign Up for Gulime Premium
</Link>
)}
<Link
href="/#products"
onClick={closeMenus}
className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10"
>
<ShoppingBag aria-hidden="true" className="size-4 text-emerald-300" />
Shop All
</Link>
<Link
href="/?collection=new-arrivals#products"
onClick={closeMenus}
className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10"
>
<Sparkles aria-hidden="true" className="size-4 text-emerald-300" />
New Arrivals
</Link>
<div className="mb-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-white/80">
<MapPin aria-hidden="true" className="size-5 text-emerald-300" />
Deliver to your location
</div>
{categoryMenus.map((item) => (
<CategoryMenu
key={item.id}
item={item}
isOpen={activeMenu === item.id}
onToggle={() =>
{
setAccountMenuOpen(false);
setActiveMenu((current) => (current === item.id ? null : item.id));
}
}
onNavigate={closeMenus}
/>
))}
</div>
)}
</div>
</header>
);
}

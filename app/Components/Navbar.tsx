"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
ChevronDown,
LogOut,
MapPin,
Menu,
Search,
ShoppingCart,
UserRound,
X,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import type { NavMenuItem } from "../utils/Types";
import { createClient } from "../utils/supabase/client";
import { navMenuItems } from "./NavigationData";

function isSupabaseConfigured() {
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) return false;

try {
const protocol = new URL(url).protocol;
return protocol === "http:" || protocol === "https:";
} catch {
return false;
}
}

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
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const [user, setUser] = useState<User | null>(null);
const [authReady, setAuthReady] = useState(!supabaseConfigured);
const [cartCount, setCartCount] = useState<number | null>(null);
const [accountError, setAccountError] = useState<string | null>(null);
const headerRef = useRef<HTMLElement>(null);

useEffect(() => {
if (!supabaseConfigured) {
console.error(
"Supabase account services need a valid public URL and anon key.",
);
return;
}

let isMounted = true;
let cartRequest = 0;
const supabase = createClient();

const loadCartCount = async (userId: string) => {
const request = ++cartRequest;
setCartCount(null);

const { data, error } = await supabase
.from("cart_items")
.select("quantity")
.eq("user_id", userId);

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

const {
data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
if (!isMounted) return;

const nextUser = session?.user ?? null;
setUser(nextUser);
setAuthReady(true);
setAccountError(null);

if (nextUser) {
void loadCartCount(nextUser.id).catch((error: unknown) => {
if (!isMounted) return;
console.error("Could not load the user's cart count.", error);
setCartCount(null);
});
} else {
cartRequest += 1;
setCartCount(0);
}
});

return () => {
isMounted = false;
cartRequest += 1;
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
setMobileMenuOpen(false);
}
};

const closeOnOutsideClick = (event: PointerEvent) => {
if (!(event.target instanceof Element)) return;

if (!headerRef.current?.contains(event.target)) {
setActiveMenu(null);
setMobileMenuOpen(false);
} else if (!event.target.closest("[data-category-menu]")) {
setActiveMenu(null);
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
setMobileMenuOpen(false);
};

return (
<header
id="top"
ref={headerRef}
className="sticky top-0 z-40 bg-[#073b32] text-white shadow-md"
>
<div className="mx-auto max-w-7xl px-4 sm:px-6">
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
priority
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

<form
action="/"
role="search"
className="order-last flex h-11 w-full overflow-hidden rounded-lg bg-white focus-within:ring-2 focus-within:ring-emerald-300 md:order-0 md:mx-auto md:max-w-2xl"
>
<label htmlFor="store-search" className="sr-only">
Search Gulime
</label>
<input
id="store-search"
name="search"
type="search"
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

<nav aria-label="Account and cart" className="ml-auto flex shrink-0 items-center gap-1">
{authReady ? (
user ? (
<button
type="button"
onClick={() => void handleSignOut()}
aria-label="Sign out"
title={user.email ?? "Sign out"}
className="hidden items-center gap-2 rounded-md px-2 py-2 transition hover:bg-white/10 sm:flex"
>
<UserRound aria-hidden="true" className="size-5" />
<span className="max-w-32 truncate text-sm font-semibold">
{user.email ?? "Account"}
</span>
<LogOut aria-hidden="true" className="size-4" />
</button>
) : (
<Link
href="/login"
className="hidden items-center gap-2 rounded-md px-2 py-2 transition hover:bg-white/10 sm:flex"
>
<UserRound aria-hidden="true" className="size-5" />
<span className="text-sm font-semibold">Account</span>
</Link>
)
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
{navMenuItems.map((item) => (
<CategoryMenu
key={item.id}
item={item}
isOpen={activeMenu === item.id}
onToggle={() =>
setActiveMenu((current) => (current === item.id ? null : item.id))
}
onNavigate={closeMenus}
/>
))}
</div>

{mobileMenuOpen && (
<div className="border-t border-white/15 py-3 md:hidden">
{authReady && user ? (
<button
type="button"
onClick={() => {
closeMenus();
void handleSignOut();
}}
className="mb-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10 sm:hidden"
>
<LogOut aria-hidden="true" className="size-5" />
Sign out
</button>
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
<div className="mb-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-white/80">
<MapPin aria-hidden="true" className="size-5 text-emerald-300" />
Deliver to your location
</div>
{navMenuItems.map((item) => (
<CategoryMenu
key={item.id}
item={item}
isOpen={activeMenu === item.id}
onToggle={() =>
setActiveMenu((current) => (current === item.id ? null : item.id))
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

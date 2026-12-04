"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
ArrowRight,
BadgePercent,
Bookmark,
KeyRound,
LoaderCircle,
PackageSearch,
Save,
ShieldCheck,
UserRound,
} from "lucide-react";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type DemoSubscription = {
status: string;
current_period_end: string;
};

type SavedItem = {
product_id: string;
products:
| { name: string; slug: string }
| { name: string; slug: string }[]
| null;
};

function getSavedProduct(item: SavedItem) {
return Array.isArray(item.products)
? item.products[0] ?? null
: item.products;
}

function formatPeriodEnd(value: string) {
return new Intl.DateTimeFormat("en-US", {
dateStyle: "long",
}).format(new Date(value));
}

function getActivationErrorMessage(error: unknown) {
const code =
typeof error === "object" &&
error !== null &&
"code" in error &&
typeof error.code === "string"
? error.code
: null;
const message =
error instanceof Error
? error.message
: typeof error === "object" &&
error !== null &&
"message" in error &&
typeof error.message === "string"
? error.message
: "Unknown Supabase error.";

if (code === "PGRST202" || message.includes("start_demo_premium")) {
return "The demo signup function is missing from Supabase. Run migration 20261203000004_demo_premium_signup.sql; if it is already applied, reload the Supabase API schema cache.";
}

if (code === "42P01") {
return "The subscriptions table is missing from Supabase. Run migration 20261203000002_subscriptions.sql before the demo signup migration.";
}

return `Could not activate Premium: ${message}`;
}

export default function AccountPage() {
const configured = hasSupabaseConfig();
const [user, setUser] = useState<User | null>(null);
const [subscription, setSubscription] = useState<DemoSubscription | null>(null);
const [loading, setLoading] = useState(configured);
const [joining, setJoining] = useState(false);
const [error, setError] = useState<string | null>(null);
const [notice, setNotice] = useState<string | null>(null);
const [displayName, setDisplayName] = useState("");
const [profileSaving, setProfileSaving] = useState(false);
const [resetSending, setResetSending] = useState(false);
const [isRecoveryMode, setIsRecoveryMode] = useState(false);
const [newPassword, setNewPassword] = useState("");
const [confirmNewPassword, setConfirmNewPassword] = useState("");
const [passwordSaving, setPasswordSaving] = useState(false);
const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
const [savedItemCount, setSavedItemCount] = useState(0);
const [savedItemsLoading, setSavedItemsLoading] = useState(configured);
const [savedItemsError, setSavedItemsError] = useState<string | null>(null);
const accountError =
error ?? (!configured ? "Account services are not connected to Supabase yet." : null);

useEffect(() => {
if (!configured) return;

let isMounted = true;
let subscriptionRequest = 0;
const supabase = createClient();

const loadSubscription = async (
userId: string,
request: number,
) => {
const { data, error: queryError } = await supabase
.from("subscriptions")
.select("status, current_period_end")
.eq("user_id", userId)
.in("status", ["active", "trialing"])
.gt("current_period_end", new Date().toISOString())
.maybeSingle();

if (queryError) throw queryError;
if (!isMounted || request !== subscriptionRequest) return null;

const currentSubscription = data as DemoSubscription | null;
setSubscription(currentSubscription);
return currentSubscription;
};

const loadSavedItems = async (userId: string, request: number) => {
const { data, count, error: savedItemsQueryError } = await supabase
.from("cart_items")
.select("product_id, products(name, slug)", { count: "exact" })
.eq("user_id", userId)
.eq("saved_for_later", true)
.order("created_at", { ascending: false })
.limit(3);

if (savedItemsQueryError) throw savedItemsQueryError;
if (!isMounted || request !== subscriptionRequest) return;

setSavedItems((data ?? []) as unknown as SavedItem[]);
setSavedItemCount(count ?? 0);
};

const handleSession = (nextUser: User | null, event?: string) => {
if (!isMounted) return;

const request = ++subscriptionRequest;
setUser(nextUser);
setDisplayName(
typeof nextUser?.user_metadata.full_name === "string"
? nextUser.user_metadata.full_name
: typeof nextUser?.user_metadata.name === "string"
? nextUser.user_metadata.name
: "",
);
setSubscription(null);
setError(null);
setNotice(null);
setSavedItems([]);
setSavedItemCount(0);
setSavedItemsError(null);
setSavedItemsLoading(Boolean(nextUser));
if (
event === "PASSWORD_RECOVERY" ||
new URLSearchParams(window.location.search).get("recovery") === "1"
) {
setIsRecoveryMode(true);
}

if (!nextUser) {
setLoading(false);
setSavedItemsLoading(false);
return;
}

setLoading(true);
window.setTimeout(() => {
if (!isMounted || request !== subscriptionRequest) return;
void loadSubscription(nextUser.id, request)
.catch((loadError: unknown) => {
if (!isMounted || request !== subscriptionRequest) return;
console.error("Could not load the account subscription.", loadError);
setError("We couldn't load your Premium status. Please try again.");
})
.finally(() => {
if (isMounted && request === subscriptionRequest) {
setLoading(false);
}
});
void loadSavedItems(nextUser.id, request)
.catch((loadError: unknown) => {
if (!isMounted || request !== subscriptionRequest) return;
console.error("Could not load the saved items.", loadError);
setSavedItemsError("We couldn't load your saved items. Please try again.");
})
.finally(() => {
if (isMounted && request === subscriptionRequest) {
setSavedItemsLoading(false);
}
});
}, 0);
};

const {
data: { subscription: authSubscription },
} = supabase.auth.onAuthStateChange((event, session) => {
handleSession(session?.user ?? null, event);
});

void supabase.auth.getSession().then(({ data, error: sessionError }) => {
if (sessionError) throw sessionError;
handleSession(data.session?.user ?? null);
}).catch((sessionError: unknown) => {
if (!isMounted) return;
console.error("Could not check the account session.", sessionError);
setError("We couldn't check your account. Please refresh and try again.");
setLoading(false);
});

return () => {
isMounted = false;
subscriptionRequest += 1;
authSubscription.unsubscribe();
};
}, [configured]);

const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
event.preventDefault();
if (!user) return;

const nextName = displayName.trim();
if (!nextName) {
setError("Enter a name before saving your profile.");
return;
}

setProfileSaving(true);
setError(null);
setNotice(null);

try {
const supabase = createClient();
const { data, error: updateError } = await supabase.auth.updateUser({
data: { full_name: nextName },
});
if (updateError) throw updateError;

if (data.user) setUser(data.user);
setDisplayName(nextName);
setNotice("Your profile details have been updated.");
} catch (updateError: unknown) {
console.error("Could not update the account profile.", updateError);
setError("We couldn't save your profile details. Please try again.");
} finally {
setProfileSaving(false);
}
};

const handleSendPasswordReset = async () => {
if (!user?.email) {
setError("A verified email address is required to reset your password.");
return;
}

setResetSending(true);
setError(null);
setNotice(null);

try {
const supabase = createClient();
const { error: resetError } = await supabase.auth.resetPasswordForEmail(
user.email,
{ redirectTo: `${window.location.origin}/account?recovery=1` },
);
if (resetError) throw resetError;

setNotice(`Password reset instructions were sent to ${user.email}.`);
} catch (resetError: unknown) {
console.error("Could not send the password reset email.", resetError);
setError("We couldn't send a password reset email. Please try again.");
} finally {
setResetSending(false);
}
};

const handleUpdatePassword = async (
event: React.FormEvent<HTMLFormElement>,
) => {
event.preventDefault();
if (newPassword.length < 6) {
setError("Your password must be at least 6 characters.");
return;
}
if (newPassword !== confirmNewPassword) {
setError("The password fields do not match.");
return;
}

setPasswordSaving(true);
setError(null);
setNotice(null);

try {
const supabase = createClient();
const { error: updateError } = await supabase.auth.updateUser({
password: newPassword,
});
if (updateError) throw updateError;

setNewPassword("");
setConfirmNewPassword("");
setIsRecoveryMode(false);
const url = new URL(window.location.href);
url.searchParams.delete("recovery");
window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
setNotice("Your password has been updated.");
} catch (updateError: unknown) {
console.error("Could not update the account password.", updateError);
setError("We couldn't update your password. Please try again.");
} finally {
setPasswordSaving(false);
}
};

const handleJoinPremium = async () => {
if (!user) return;

setJoining(true);
setError(null);
setNotice(null);

try {
const supabase = createClient();
const { error: joinError } = await supabase.rpc("start_demo_premium");
if (joinError) throw joinError;

const { data, error: subscriptionError } = await supabase
.from("subscriptions")
.select("status, current_period_end")
.eq("user_id", user.id)
.in("status", ["active", "trialing"])
.gt("current_period_end", new Date().toISOString())
.maybeSingle();

if (subscriptionError) throw subscriptionError;
const currentSubscription = data as DemoSubscription | null;
if (!currentSubscription) {
throw new Error("The demo subscription could not be confirmed.");
}

setSubscription(currentSubscription);
setNotice("Your Gulime Premium demo membership is active for 30 days.");
window.dispatchEvent(new Event("premium-updated"));
} catch (joinError: unknown) {
console.error("Could not start the demo Premium subscription.", joinError);
setError(getActivationErrorMessage(joinError));
} finally {
setJoining(false);
}
};

return (
<div className="min-h-full bg-[#f7f8f5]">
<div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
<p className="text-sm font-semibold uppercase tracking-[0.15em] text-emerald-800">
Your Gulime account
</p>
<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
Account and membership
</h1>

{accountError && (
<p
role="alert"
className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
>
{accountError}
</p>
)}
{notice && (
<p
role="status"
className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
>
{notice}
</p>
)}

{loading ? (
<div
role="status"
className="mt-8 flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white"
>
<LoaderCircle
aria-label="Loading account"
className="size-7 animate-spin text-emerald-700"
/>
</div>
) : !user ? (
<section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<h2 className="text-xl font-semibold text-slate-950">
Sign in to manage your account
</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">
Sign in or create a Gulime account to manage your profile, saved items,
and Premium membership.
</p>
<div className="mt-6 flex flex-wrap gap-3">
<Link
href="/login?tab=signup&redirect=%2Faccount"
className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
>
Create account
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
<Link
href="/login?redirect=%2Faccount"
className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
>
Sign in
</Link>
</div>
</section>
) : (
<div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
<div className="space-y-6">
<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-3">
<UserRound aria-hidden="true" className="mt-0.5 size-5 text-emerald-800" />
<div>
<h2 className="text-lg font-semibold text-slate-950">Profile details</h2>
<p className="mt-1 text-sm leading-6 text-slate-600">
Update the name shown on your Gulime account.
</p>
</div>
</div>
<form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
<div>
<label
htmlFor="account-display-name"
className="mb-1.5 block text-sm font-medium text-slate-700"
>
Display name
</label>
<input
id="account-display-name"
autoComplete="name"
required
value={displayName}
onChange={(event) => setDisplayName(event.target.value)}
className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
/>
</div>
<div>
<span className="mb-1.5 block text-sm font-medium text-slate-700">
Account email
</span>
<p className="break-all text-sm text-slate-600">{user.email}</p>
</div>
<button
type="submit"
disabled={profileSaving || !displayName.trim()}
className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:opacity-60"
>
{profileSaving ? (
<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
) : (
<Save aria-hidden="true" className="size-4" />
)}
{profileSaving ? "Saving…" : "Save profile"}
</button>
</form>
</section>

<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-3">
<KeyRound aria-hidden="true" className="mt-0.5 size-5 text-emerald-800" />
<div>
<h2 className="text-lg font-semibold text-slate-950">Password and security</h2>
<p className="mt-1 text-sm leading-6 text-slate-600">
{isRecoveryMode
? "Choose a new password for your Gulime account."
: "We’ll email you a secure link to reset your password."}
</p>
</div>
</div>
{isRecoveryMode ? (
<form onSubmit={handleUpdatePassword} className="mt-5 space-y-4">
<div>
<label
htmlFor="new-password"
className="mb-1.5 block text-sm font-medium text-slate-700"
>
New password
</label>
<input
id="new-password"
type="password"
autoComplete="new-password"
minLength={6}
required
value={newPassword}
onChange={(event) => setNewPassword(event.target.value)}
className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
/>
</div>
<div>
<label
htmlFor="confirm-new-password"
className="mb-1.5 block text-sm font-medium text-slate-700"
>
Confirm new password
</label>
<input
id="confirm-new-password"
type="password"
autoComplete="new-password"
minLength={6}
required
value={confirmNewPassword}
onChange={(event) => setConfirmNewPassword(event.target.value)}
className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
/>
</div>
<button
type="submit"
disabled={passwordSaving}
className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:opacity-60"
>
{passwordSaving && (
<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
)}
{passwordSaving ? "Updating…" : "Update password"}
</button>
</form>
) : (
<button
type="button"
disabled={resetSending || !user.email}
onClick={() => void handleSendPasswordReset()}
className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
>
{resetSending ? (
<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
) : (
<KeyRound aria-hidden="true" className="size-4" />
)}
{resetSending ? "Sending…" : "Send password reset link"}
</button>
)}
</section>

<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<div className="flex flex-wrap items-start justify-between gap-3">
<div className="flex items-start gap-3">
<Bookmark aria-hidden="true" className="mt-0.5 size-5 text-emerald-800" />
<div>
<h2 className="text-lg font-semibold text-slate-950">Wishlist</h2>
<p className="mt-1 text-sm leading-6 text-slate-600">
Your wishlist uses the items you’ve saved for later.
</p>
</div>
</div>
<span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
{savedItemCount} {savedItemCount === 1 ? "item" : "items"}
</span>
</div>
{savedItemsError ? (
<p role="alert" className="mt-4 text-sm text-rose-800">
{savedItemsError}
</p>
) : savedItemsLoading ? (
<div role="status" className="mt-5 flex items-center gap-2 text-sm text-slate-600">
<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
Loading saved items…
</div>
) : savedItems.length ? (
<>
<ul className="mt-4 divide-y divide-slate-200">
{savedItems.map((item) => {
const product = getSavedProduct(item);
return (
<li key={item.product_id} className="py-3">
{product ? (
<Link
href={`/products/${encodeURIComponent(product.slug)}`}
className="flex items-center justify-between gap-3 text-sm font-medium text-slate-800 transition hover:text-emerald-800"
>
{product.name}
<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
</Link>
) : (
<span className="text-sm text-slate-600">Unavailable item</span>
)}
</li>
);
})}
</ul>
<Link
href="/cart#saved-for-later"
className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
>
View saved items
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</>
) : (
<div className="mt-4">
<p className="text-sm leading-6 text-slate-600">
No saved items yet. Save products for later and they’ll appear here.
</p>
<Link
href="/#products"
className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
>
Browse products
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</div>
)}
</section>

<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-start gap-3">
<PackageSearch aria-hidden="true" className="mt-0.5 size-5 text-emerald-800" />
<div>
<h2 className="text-lg font-semibold text-slate-950">Orders</h2>
<p className="mt-1 text-sm leading-6 text-slate-600">
Order history will appear here when checkout and order processing
are available. No orders can be placed in this demo yet.
</p>
</div>
</div>
</section>

<section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
<div className="flex items-center gap-3">
<ShieldCheck aria-hidden="true" className="size-6 text-emerald-800" />
<h2 className="text-lg font-semibold text-slate-950">Gulime Premium</h2>
</div>
{subscription ? (
<div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
<div className="flex flex-wrap items-center gap-2">
<Image
src="/images/GPremium.png"
alt="Gulime Premium"
width={80}
height={20}
className="h-4 w-auto"
/>
<span className="rounded-full bg-[#073b32] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
Active
</span>
</div>
<p className="mt-2 text-sm text-emerald-950">
Demo membership through {formatPeriodEnd(subscription.current_period_end)}
</p>
</div>
) : (
<div className="mt-4">
<p className="text-sm leading-6 text-slate-600">
Start a 30-day demo membership for member pricing on selected
products. No payment details are collected.
</p>
<button
type="button"
disabled={joining}
onClick={() => void handleJoinPremium()}
className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:opacity-60"
>
{joining ? (
<LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
) : (
<BadgePercent aria-hidden="true" className="size-4" />
)}
{joining ? "Activating…" : "Start my 30-day demo"}
</button>
</div>
)}
</section>
</div>

<aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
<h2 className="font-semibold text-slate-950">About the demo</h2>
<p className="mt-2 text-sm leading-6 text-slate-600">
Premium membership lasts 30 days and unlocks discounts on selected
demo products. This mock signup does not charge you or start a
renewing plan.
</p>
<Link
href="/premium"
className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
>
See Premium offers
<ArrowRight aria-hidden="true" className="size-4" />
</Link>
</aside>
</div>
)}
</div>
</div>
);
}

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "../utils/supabase/client";

const MIN_PASSWORD_LENGTH = 8;

const inputClass =
"w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const labelClass = "mb-1 block text-sm font-semibold text-slate-700";

/** Only allow same-site paths so ?redirect= can't send people to another domain. */
function getSafeRedirect(value: string | null): string {
if (
value &&
value.startsWith("/") &&
!value.startsWith("//") &&
!value.startsWith("/\\")
) {
return value;
}
return "/";
}

function getErrorMessage(error: unknown, fallback: string): string {
return error instanceof Error && error.message ? error.message : fallback;
}

type FieldProps = {
id: string;
label: string;
type?: "text" | "email" | "password";
value: string;
onChange: (value: string) => void;
autoComplete: string;
placeholder: string;
disabled: boolean;
minLength?: number;
trailing?: React.ReactNode;
};

function Field({
id,
label,
type = "text",
value,
onChange,
autoComplete,
placeholder,
disabled,
minLength,
trailing,
}: FieldProps) {
return (
<div>
<label htmlFor={id} className={labelClass}>
{label}
</label>
<div className="relative">
<input
id={id}
name={id}
type={type}
value={value}
onChange={(e) => onChange(e.target.value)}
autoComplete={autoComplete}
placeholder={placeholder}
disabled={disabled}
minLength={minLength}
required
className={`${inputClass} ${trailing ? "pr-12" : ""}`}
/>
{trailing}
</div>
</div>
);
}

function LoginForm() {
const router = useRouter();
const searchParams = useSearchParams();
const supabase = useMemo(() => createClient(), []);

const redirectTo = getSafeRedirect(searchParams.get("redirect"));
const tab = searchParams.get("tab");

// Mode: the URL decides the starting tab, clicking a tab overrides it.
const [modeOverride, setModeOverride] = useState<boolean | null>(null);
const isLoginMode = modeOverride ?? tab !== "signup";

const [checkingSession, setCheckingSession] = useState(true);
const [submitting, setSubmitting] = useState(false);

const [fullName, setFullName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);

const [error, setError] = useState("");
const [notice, setNotice] = useState("");

// Skip the form if the person is already signed in.
useEffect(() => {
let isActive = true;

(async () => {
try {
const {
data: { session },
error,
} = await supabase.auth.getSession();
if (error) throw error;
if (!isActive) return;

if (session) {
router.replace(redirectTo);
} else {
setCheckingSession(false);
}
} catch (err) {
console.error("Could not check the Supabase session.", err);
if (!isActive) return;
setError("We couldn't check your session. Please refresh and try again.");
setCheckingSession(false);
}
})();

return () => {
isActive = false;
};
}, [supabase, redirectTo, router]);

const clearMessages = () => {
setError("");
setNotice("");
};

// Wraps a field setter so typing clears any stale message.
const edit =
(setter: (value: string) => void) => (value: string) => {
if (error || notice) clearMessages();
setter(value);
};

const switchMode = (login: boolean) => {
if (login === isLoginMode) return;
setModeOverride(login);
setPassword("");
setConfirmPassword("");
setShowPassword(false);
clearMessages();
};

const handleSubmit = async (e: React.FormEvent) => {
e.preventDefault();
if (submitting) return;

clearMessages();

if (!isLoginMode) {
if (password !== confirmPassword) {
setError("Passwords don't match.");
return;
}
if (password.length < MIN_PASSWORD_LENGTH) {
setError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`);
return;
}
}

setSubmitting(true);
const cleanEmail = email.trim();

try {
if (isLoginMode) {
const { error } = await supabase.auth.signInWithPassword({
email: cleanEmail,
password,
});
if (error) throw error;

router.refresh();
router.replace(redirectTo);
return; // keep the button disabled while we navigate
}

const { data, error } = await supabase.auth.signUp({
email: cleanEmail,
password,
options: {
data: { full_name: fullName.trim() },
emailRedirectTo: window.location.origin,
},
});
if (error) throw error;

if (data.session) {
router.refresh();
router.replace(redirectTo);
return;
}

// Email confirmation is on: send them to the login tab with a clear next step.
setPassword("");
setConfirmPassword("");
setShowPassword(false);
setModeOverride(true);
setNotice(`We sent a confirmation link to ${cleanEmail}. Open it, then sign in.`);
} catch (err) {
setError(
getErrorMessage(
err,
isLoginMode
? "Unable to sign in. Please try again."
: "Unable to create your account. Please try again."
)
);
}

setSubmitting(false);
};

if (checkingSession) {
return (
<div className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4">
<div
role="status"
className="size-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600"
/>
<span className="sr-only">Checking your account...</span>
</div>
);
}

const passwordToggle = (
<button
type="button"
onClick={() => setShowPassword((v) => !v)}
aria-label={showPassword ? "Hide password" : "Show password"}
aria-pressed={showPassword}
className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 transition hover:text-slate-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700"
>
{showPassword ? (
<EyeOff aria-hidden="true" className="size-5" />
) : (
<Eye aria-hidden="true" className="size-5" />
)}
</button>
);

const tabClass = (active: boolean) =>
`flex-1 cursor-pointer rounded-md px-4 py-2 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
active
? "bg-[#20c979] text-emerald-950 shadow-sm"
: "text-slate-600 hover:text-slate-900"
}`;

return (
<div className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12 sm:py-16">
<div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
<div className="bg-[#073b32] px-6 py-7 text-center sm:px-8">
<Link
href="/"
aria-label="Gulime home"
className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
>
<Image
src="/images/Gulime_logo.png"
alt="Gulime"
width={200}
height={48}
className="mx-auto h-auto w-36 sm:w-40"
priority
/>
</Link>

<h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
{isLoginMode ? "Welcome back" : "Join Gulime"}
</h1>
<p className="mt-2 text-sm text-white/75">
{isLoginMode
? "Sign in to continue shopping."
: "Create an account and start shopping."}
</p>
</div>

<div className="px-6 py-7 sm:px-8">
<div
role="tablist"
aria-label="Account options"
className="mb-6 flex gap-2 rounded-lg bg-slate-100 p-1"
>
<button
type="button"
role="tab"
aria-selected={isLoginMode}
disabled={submitting}
onClick={() => switchMode(true)}
className={tabClass(isLoginMode)}
>
Login
</button>
<button
type="button"
role="tab"
aria-selected={!isLoginMode}
disabled={submitting}
onClick={() => switchMode(false)}
className={tabClass(!isLoginMode)}
>
Sign Up
</button>
</div>

{error && (
<div
role="alert"
className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
>
{error}
</div>
)}

{notice && (
<div
role="status"
className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
>
{notice}
</div>
)}

<form onSubmit={handleSubmit} className="space-y-4">
{!isLoginMode && (
<Field
id="fullName"
label="Full name"
value={fullName}
onChange={edit(setFullName)}
autoComplete="name"
placeholder="John Doe"
disabled={submitting}
/>
)}

<Field
id="email"
label="Email address"
type="email"
value={email}
onChange={edit(setEmail)}
autoComplete="email"
placeholder="you@example.com"
disabled={submitting}
/>

<Field
id="password"
label="Password"
type={showPassword ? "text" : "password"}
value={password}
onChange={edit(setPassword)}
autoComplete={isLoginMode ? "current-password" : "new-password"}
placeholder="••••••••"
disabled={submitting}
minLength={isLoginMode ? undefined : MIN_PASSWORD_LENGTH}
trailing={passwordToggle}
/>

{!isLoginMode && (
<Field
id="confirmPassword"
label="Confirm password"
type={showPassword ? "text" : "password"}
value={confirmPassword}
onChange={edit(setConfirmPassword)}
autoComplete="new-password"
placeholder="••••••••"
disabled={submitting}
/>
)}

{isLoginMode && (
<div className="text-right">
<Link
href="/forgot-password"
className="text-sm font-medium text-emerald-800 transition hover:text-emerald-700 hover:underline"
>
Forgot password?
</Link>
</div>
)}

<button
type="submit"
disabled={submitting}
className="w-full cursor-pointer rounded-lg bg-[#20c979] py-3 font-bold text-emerald-950 shadow-sm transition hover:bg-[#38df91] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
>
{submitting ? (
<span role="status" className="flex items-center justify-center">
<LoaderCircle
aria-hidden="true"
className="mr-2 size-5 animate-spin"
/>
{isLoginMode ? "Signing in..." : "Creating account..."}
</span>
) : isLoginMode ? (
"Sign In"
) : (
"Create Account"
)}
</button>
</form>

{!isLoginMode && (
<p className="mt-4 text-center text-xs leading-5 text-slate-500">
By signing up, you agree to our{" "}
<Link
href="/terms"
className="font-medium text-emerald-800 hover:underline"
>
Terms of Service
</Link>{" "}
and{" "}
<Link
href="/privacy"
className="font-medium text-emerald-800 hover:underline"
>
Privacy Policy
</Link>
.
</p>
)}
</div>

<div className="border-t border-slate-100 px-6 py-4 text-center sm:px-8">
<Link
href="/"
className="text-sm font-medium text-slate-600 transition hover:text-emerald-800"
>
← Back to Gulime
</Link>
</div>
</div>
</div>
);
}

export default function Login() {
return (
<Suspense fallback={null}>
<LoginForm />
</Suspense>
);
}
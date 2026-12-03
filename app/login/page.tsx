"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { createClient } from "../utils/supabase/client";
import { LoaderCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";

function LoginForm() {
const router = useRouter();
const searchParams = useSearchParams();
const tab = searchParams.get("tab");
const redirectTo = searchParams.get("redirect") || "/";

// UI State
const [isLogin, setIsLogin] = useState<boolean | null>(null);
const isLoginMode = isLogin ?? tab !== "signup";

// Loading States
const [initialLoading, setInitialLoading] = useState(true);
const [loading, setLoading] = useState(false);

// Form State
const [fullName, setFullName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [error, setError] = useState("");

useEffect(() => {
let isActive = true;

const checkUser = async () => {
try {
const supabase = createClient();
const {
data: { session },
error,
} = await supabase.auth.getSession();
if (error) throw error;
if (!isActive) return;

if (session) {
router.replace(redirectTo);
} else {
setInitialLoading(false);
}
} catch (error) {
console.error("Could not check the Supabase session.", error);
if (!isActive) return;
setError("We couldn't check your session. Please refresh and try again.");
setInitialLoading(false);
}
};
void checkUser();

return () => {
isActive = false;
};
}, [redirectTo, router]);

const handleLogin = async (e: React.FormEvent) => {
e.preventDefault();
setLoading(true);
setError("");

try {
const supabase = createClient();
const { error } = await supabase.auth.signInWithPassword({
email,
password,
});
if (error) throw error;
toast.success("Login successful!");
router.refresh();
router.replace(redirectTo);
} catch (error: unknown) {
setError(
error instanceof Error
? error.message
: "Unable to sign in. Please try again."
);
} finally {
setLoading(false);
}
};

const handleSignup = async (e: React.FormEvent) => {
e.preventDefault();
setLoading(true);
setError("");

if (password !== confirmPassword) {
setError("Passwords do not match");
setLoading(false);
return;
}

if (password.length < 6) {
setError("Password must be at least 6 characters");
setLoading(false);
return;
}

try {
const supabase = createClient();
const { data, error } = await supabase.auth.signUp({
email,
password,
options: {
data: { full_name: fullName },
emailRedirectTo: `${window.location.origin}/auth/callback`,
},
});
if (error) throw error;

setFullName("");
setPassword("");
setConfirmPassword("");

if (data.session) {
toast.success("Account created successfully!");
router.refresh();
router.replace(redirectTo);
} else {
toast.success(
"Account created. Check your email to confirm your address."
);
setIsLogin(true);
}
} catch (error: unknown) {
setError(
error instanceof Error
? error.message
: "Unable to create your account. Please try again."
);
} finally {
setLoading(false);
}
};

if (initialLoading) {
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

return (
<div className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-4 py-12 sm:py-16">
<Toaster
position="top-center"
toastOptions={{
style: { background: "#073b32", color: "#fff" },
success: {
iconTheme: { primary: "#20c979", secondary: "#073b32" },
},
}}
/>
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
{/* Toggle Buttons */}
<div className="mb-6 flex gap-2 rounded-lg bg-slate-100 p-1">
<button
type="button"
aria-pressed={isLoginMode}
onClick={() => {
setIsLogin(true);
setError("");
}}
className={`flex-1 cursor-pointer rounded-md px-4 py-2 font-semibold transition ${
isLoginMode
? "bg-[#20c979] text-emerald-950 shadow-sm"
: "text-slate-600 hover:text-slate-900"
}`}
>
Login
</button>
<button
type="button"
aria-pressed={!isLoginMode}
onClick={() => {
setIsLogin(false);
setError("");
}}
className={`flex-1 cursor-pointer rounded-md px-4 py-2 font-semibold transition ${
!isLoginMode
? "bg-[#20c979] text-emerald-950 shadow-sm"
: "text-slate-600 hover:text-slate-900"
}`}
>
Sign Up
</button>
</div>

{/* Error Messages */}
{error && (
<div
role="alert"
className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
>
{error}
</div>
)}

{/* Form */}
<form
onSubmit={isLoginMode ? handleLogin : handleSignup}
className="space-y-4"
>
{/* Full Name Input */}
{!isLoginMode && (
<div>
<label
htmlFor="fname"
className="mb-1 block text-sm font-semibold text-slate-700"
>
Full Name
</label>
<input
id="fname"
type="text"
name="name"
autoComplete="name"
value={fullName}
onChange={(e) => setFullName(e.target.value)}
required
onFocus={() => setError("")}
className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
placeholder="John Doe"
/>
</div>
)}

{/* Email Input */}
<div>
<label
htmlFor="email"
className="mb-1 block text-sm font-semibold text-slate-700"
>
Email Address
</label>
<input
id="email"
type="email"
name="email"
autoComplete="email"
value={email}
onChange={(e) => setEmail(e.target.value)}
required
onFocus={() => setError("")}
className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
placeholder="you@example.com"
/>
</div>

{/* Password Input */}
<div>
<label
htmlFor="password"
className="mb-1 block text-sm font-semibold text-slate-700"
>
Password
</label>
<input
id="password"
type="password"
name="password"
autoComplete={isLoginMode ? "current-password" : "new-password"}
value={password}
onChange={(e) => setPassword(e.target.value)}
required
className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
placeholder="••••••••"
/>
</div>

{/* Confirm Password (Signup only) */}
{!isLoginMode && (
<div>
<label
htmlFor="confirmPassword"
className="mb-1 block text-sm font-semibold text-slate-700"
>
Confirm Password
</label>
<input
id="confirmPassword"
type="password"
name="confirmPassword"
autoComplete="new-password"
value={confirmPassword}
onChange={(e) => setConfirmPassword(e.target.value)}
required
className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 transition placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
placeholder="••••••••"
/>
</div>
)}

{/* Forgot Password Link (Login only) */}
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

{/* Submit Button */}
<button
disabled={loading}
type="submit"
className="w-full cursor-pointer rounded-lg bg-[#20c979] py-3 font-bold text-emerald-950 shadow-sm transition hover:bg-[#38df91] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
>
{loading ? (
<span role="status" className="flex items-center justify-center">
<LoaderCircle aria-hidden="true" className="mr-2 size-5 animate-spin" />
{isLoginMode ? "Signing in..." : "Creating account..."}
</span>
) : isLoginMode ? (
"Sign In"
) : (
"Create Account"
)}
</button>
</form>

{/* Terms (Signup only) */}
{!isLoginMode && (
<p className="mt-4 text-center text-xs leading-5 text-slate-500">
By signing up, you agree to our{" "}
<Link href="/terms" className="font-medium text-emerald-800 hover:underline">
Terms of Service
</Link>{" "}
and{" "}
<Link href="/privacy" className="font-medium text-emerald-800 hover:underline">
Privacy Policy
</Link>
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { createClient, hasSupabaseConfig } from "../../utils/supabase/client";

type Application = {
  id: string;
  store_name: string;
  seller_type: "individual" | "business";
  description: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  created_at: string;
  admin_notes: string | null;
};

export default function SellerApplyPage() {
  const configured = hasSupabaseConfig();

  const [loading, setLoading] = useState(configured);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [application, setApplication] = useState<Application | null>(null);

  const [storeName, setStoreName] = useState("");
  const [sellerType, setSellerType] = useState<"individual" | "business">("individual");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
      return;
    }

    const supabase = createClient();
    let active = true;

    async function loadApplication() {
      try {
        const { data: { user }, error: authError } =
          await supabase.auth.getUser();

        if (authError) throw authError;

        if (!active) return;

        if (!user) {
          setLoading(false);
          return;
        }

        setUserId(user.id);

        const { data, error: queryError } = await supabase
          .from("seller_applications")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (queryError) throw queryError;

        if (!active) return;

        if (data) {
          setApplication(data as Application);
        }
      } catch (err) {
        console.error("Seller application loading error:", err);
        if (active) {
          setError("We couldn't load your seller application.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadApplication();

    return () => {
      active = false;
    };
  }, [configured]);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!userId) return;

    if (storeName.trim().length < 2) {
      setError("Please enter a valid store name.");
      return;
    }

    if (description.trim().length < 20) {
      setError("Your store description must be at least 20 characters.");
      return;
    }

    if (
      website.trim() &&
      !/^https?:\/\/.+/i.test(website.trim())
    ) {
      setError("Please enter a website beginning with https:// or http://.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const supabase = createClient();

      const { data, error: insertError } = await supabase
        .from("seller_applications")
        .insert({
          user_id: userId,
          store_name: storeName.trim(),
          seller_type: sellerType,
          description: description.trim(),
          phone: phone.trim() || null,
          website: website.trim() || null,
        })
        .select("*")
        .single();

      if (insertError) throw insertError;

      setApplication(data as Application);
      setNotice("Your seller application has been submitted!");
    } catch (err) {
      console.error("Seller application submission error:", err);
      setError(
        "We couldn't submit your application. You may already have an application on file."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusStyles = {
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
    rejected: "bg-rose-50 text-rose-800 border-rose-200",
    suspended: "bg-slate-100 text-slate-700 border-slate-200",
  };

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f8f5]">
        <LoaderCircle className="size-8 animate-spin text-emerald-700" />
      </main>
    );
  }

  if (!configured) {
    return (
      <main className="min-h-screen bg-[#f7f8f5] p-8">
        <p className="mx-auto max-w-xl rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-800">
          Supabase is not configured.
        </p>
      </main>
    );
  }

  if (!userId) {
    return (
      <main className="min-h-screen bg-[#f7f8f5] px-4 py-16">
        <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Store className="mx-auto size-12 text-emerald-700" />
          <h1 className="mt-5 text-2xl font-bold text-slate-950">
            Sign in to become a seller
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Use your existing Gulime account to apply for seller privileges.
            You don&apos;t need a separate account.
          </p>
          <Link
            href="/login?redirect=%2Fseller%2Fapply"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
          >
            Sign in <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">

        <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-950 via-emerald-800 to-emerald-600 p-8 text-white shadow-lg sm:p-12">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-100">
              <Store className="size-4" />
              Gulime Marketplace
            </span>

            <h1 className="mt-6 text-3xl font-bold sm:text-5xl">
              Become a Gulime Seller.
            </h1>

            <p className="mt-4 text-sm leading-7 text-emerald-50 sm:text-base">
              Bring your products to Gulime and connect with shoppers.
              Apply using your existing Gulime account.
            </p>
          </div>
        </section>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        {notice && (
          <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        {application ? (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-xl bg-emerald-50">
                <ShieldCheck className="size-6 text-emerald-800" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-950">
                  Your seller application
                </h2>
                <p className="text-sm text-slate-500">
                  {application.store_name}
                </p>
              </div>
            </div>

            <div className={`mt-7 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold capitalize ${statusStyles[application.status]}`}>
              {application.status === "pending" && <Clock className="size-4" />}
              {application.status === "approved" && <CheckCircle2 className="size-4" />}
              {application.status}
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              {application.status === "pending" &&
                "Your application has been received and is waiting for review. We'll update your application status when a decision is made."}

              {application.status === "approved" &&
                "Congratulations! Your seller application has been approved. You can now access your seller dashboard."}

              {application.status === "rejected" &&
                "Your application was not approved. Please contact Gulime support if you have questions."}

              {application.status === "suspended" &&
                "Your seller privileges are currently suspended. Please contact Gulime support for assistance."}
            </p>

            {application.status === "approved" && (
              <Link
                href="/seller/dashboard"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-800"
              >
                Open Seller Dashboard <ArrowRight className="size-4" />
              </Link>
            )}

            {application.admin_notes && (
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-900">
                  Message from Gulime
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {application.admin_notes}
                </p>
              </div>
            )}
          </section>
        ) : (
          <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-950">
                Seller application
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Tell us about your store and what you plan to sell.
                Gulime will review your application before granting seller access.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="storeName" className="mb-2 block text-sm font-semibold text-slate-800">
                  Store or business name *
                </label>
                <input
                  id="storeName"
                  required
                  minLength={2}
                  maxLength={100}
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Your store name"
                />
              </div>

              <div>
                <label htmlFor="sellerType" className="mb-2 block text-sm font-semibold text-slate-800">
                  Seller type *
                </label>
                <select
                  id="sellerType"
                  value={sellerType}
                  onChange={(e) => setSellerType(e.target.value as "individual" | "business")}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-600"
                >
                  <option value="individual">Individual seller</option>
                  <option value="business">Registered business</option>
                </select>
              </div>

              <div>
                <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-800">
                  Tell us about your store *
                </label>
                <textarea
                  id="description"
                  required
                  minLength={20}
                  maxLength={1000}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-emerald-600"
                  placeholder="Describe your business, products, and what you plan to offer on Gulime."
                />
                <p className="mt-1 text-xs text-slate-500">
                  At least 20 characters.
                </p>
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-slate-800">
                  Business contact phone
                </label>
                <input
                  id="phone"
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-emerald-600"
                  placeholder="Optional"
                />
              </div>

              <div>
                <label htmlFor="website" className="mb-2 block text-sm font-semibold text-slate-800">
                  Website or existing store
                </label>
                <input
                  id="website"
                  type="url"
                  maxLength={300}
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-emerald-600"
                  placeholder="https://example.com"
                />
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <ShieldCheck className="size-5" />
                  Your account stays the same.
                </p>
                <p className="mt-2 text-sm leading-6 text-emerald-800">
                  Applying does not require a separate seller login or
                  Gulime Premium membership. Seller access is granted
                  only after approval.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting ? (
                  <LoaderCircle className="size-5 animate-spin" />
                ) : (
                  <ArrowRight className="size-5" />
                )}
                {submitting ? "Submitting..." : "Submit seller application"}
              </button>
            </form>
          </section>
        )}

        <p className="mt-6 text-center text-xs leading-6 text-slate-500">
          Submitting an application does not guarantee acceptance.
          Seller approval is handled by Gulime.
        </p>

      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type SignupStatus = {
  kind: "success" | "error";
  message: string;
} | null;

export default function NewsletterSignup() {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<SignupStatus>(null);
  const configured = hasSupabaseConfig();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const emailValue = formData.get("email");

    if (typeof emailValue !== "string" || !emailValue.trim()) {
      setStatus({ kind: "error", message: "Enter a valid email address." });
      return;
    }

    if (!formData.get("consent")) {
      setStatus({
        kind: "error",
        message: "Please confirm you want to receive email updates.",
      });
      return;
    }

    if (!configured) {
      setStatus({
        kind: "error",
        message: "Newsletter signup is not connected yet.",
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const { error } = await createClient()
        .from("newsletter_subscribers")
        .insert({ email: emailValue.trim().toLowerCase() });

      if (error && error.code !== "23505") throw error;

      form.reset();
      setStatus({
        kind: "success",
        message:
          "Thanks for signing up. Your address is saved; email delivery will begin when our newsletter service is connected.",
      });
    } catch (error: unknown) {
      console.error("Could not save the newsletter signup.", error);
      setStatus({
        kind: "error",
        message: "We couldn't save your signup. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={!configured || submitting}
            placeholder="Enter your email address"
            className="min-h-12 min-w-0 flex-1 rounded-lg border border-white/20 bg-white px-4 text-sm text-slate-950 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
          />
          <button
            type="submit"
            disabled={!configured || submitting}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#20c979] px-5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />
            ) : (
              <Send aria-hidden="true" className="size-4" />
            )}
            {submitting ? "Signing up…" : "Sign me up"}
          </button>
        </div>
        <label className="flex items-start gap-2 text-xs leading-5 text-white/75">
          <input
            type="checkbox"
            name="consent"
            required
            disabled={!configured || submitting}
            className="mt-1 accent-[#20c979]"
          />
          <span>
            I agree to receive occasional Gulime product news and store updates
            by email.
          </span>
        </label>
      </form>
      {!configured && (
        <p role="status" className="mt-3 text-sm text-amber-100">
          Newsletter signup is unavailable until Supabase is connected.
        </p>
      )}
      {status && (
        <p
          role={status.kind === "error" ? "alert" : "status"}
          className={`mt-3 text-sm ${
            status.kind === "success" ? "text-emerald-100" : "text-rose-200"
          }`}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}

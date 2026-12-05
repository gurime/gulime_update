"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";
import Link from "next/link";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";

type FormStatus = {
  kind: "success" | "error";
  message: string;
} | null;

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<FormStatus>(null);
  const configured = hasSupabaseConfig();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = formData.get("name");
    const email = formData.get("email");
    const subject = formData.get("subject");
    const message = formData.get("message");

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      setStatus({ kind: "error", message: "Complete each field and try again." });
      return;
    }

    const cleanedName = name.trim();
    const cleanedEmail = email.trim().toLowerCase();
    const cleanedSubject = subject.trim();
    const cleanedMessage = message.trim();

    if (
      cleanedName.length < 1 ||
      cleanedName.length > 100 ||
      cleanedEmail.length > 254 ||
      cleanedSubject.length < 1 ||
      cleanedSubject.length > 120 ||
      cleanedMessage.length < 10 ||
      cleanedMessage.length > 5000
    ) {
      setStatus({
        kind: "error",
        message: "Check the field lengths and enter a message of at least 10 characters.",
      });
      return;
    }

    if (!configured) {
      setStatus({
        kind: "error",
        message: "The contact form is unavailable until Supabase is connected.",
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const { error } = await createClient().from("contact_messages").insert({
        name: cleanedName,
        email: cleanedEmail,
        subject: cleanedSubject,
        message: cleanedMessage,
      });

      if (error) throw error;

      form.reset();
      setStatus({
        kind: "success",
        message:
          "Your message was saved. Email notifications are not connected, so a reply is not guaranteed.",
      });
    } catch (error: unknown) {
      console.error("Could not save the contact message.", error);
      setStatus({
        kind: "error",
        message: "We couldn't save your message. Please try again later.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="mb-2 block text-sm font-medium text-slate-800"
            >
              Your name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              disabled={!configured || submitting}
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="mb-2 block text-sm font-medium text-slate-800"
            >
              Email address
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              disabled={!configured || submitting}
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-2 block text-sm font-medium text-slate-800"
          >
            What can we help with?
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            maxLength={120}
            disabled={!configured || submitting}
            className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-4 text-sm text-slate-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
        <div>
          <label
            htmlFor="contact-message"
            className="mb-2 block text-sm font-medium text-slate-800"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={6}
            disabled={!configured || submitting}
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Please don’t include passwords, payment details, or other sensitive
            information. Your details are stored in Supabase for review; see
            the{" "}
            <Link
              className="font-semibold text-emerald-800 underline"
              href="/privacy"
            >
              Privacy notice
            </Link>
            .
          </p>
        </div>
        <button
          type="submit"
          disabled={!configured || submitting}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Send aria-hidden="true" className="size-4" />
          )}
          {submitting ? "Sending…" : "Send message"}
        </button>
      </form>
      {!configured && (
        <p role="status" className="mt-4 text-sm text-amber-800">
          Contact form is unavailable until Supabase is connected.
        </p>
      )}
      {status && (
        <p
          role={status.kind === "error" ? "alert" : "status"}
          className={`mt-4 text-sm leading-6 ${
            status.kind === "success" ? "text-emerald-800" : "text-rose-700"
          }`}
        >
          {status.message}
        </p>
      )}
    </div>
  );
}

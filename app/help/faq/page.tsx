import Link from "next/link";
import InfoPage, { InfoSection } from "../../Components/InfoPage";

const questions = [
  {
    question: "Can I place an order?",
    answer:
      "Not yet. Gulime is currently a shopping demo. You can browse products and use the cart, but checkout and payment are not configured. Product prices and availability shown here are for demonstration and cannot be purchased.",
  },
  {
    question: "How do shipping, tracking, returns, and refunds work?",
    answer:
      "These services are not active because the demo does not accept purchases. See the Shipping and Delivery, Track an Order, and Returns pages for their current status.",
    links: [
      { href: "/help/shipping", label: "shipping" },
      { href: "/help/orders", label: "order tracking" },
      { href: "/help/returns", label: "returns" },
    ],
  },
  {
    question: "How do I contact Gulime?",
    answer:
      "Use the Contact Us form to save a message to our configured Supabase project. Email notifications and a reply workflow are not connected yet, so a response is not guaranteed. Do not send passwords, payment details, or sensitive information.",
    links: [{ href: "/contact", label: "Open the contact form" }],
  },
  {
    question: "What happens to information I submit?",
    answer:
      "Account, cart, saved-item, newsletter, and contact form data may be stored in the project's Supabase database. Review the Privacy page for the demo's data-use overview and limitations.",
    links: [{ href: "/privacy", label: "Read the Privacy page" }],
  },
  {
    question: "How does Gulime Premium work?",
    answer:
      "The demo can activate a 30-day membership from your account and show discounts on selected products. It is currently free, does not collect payment, and does not renew automatically.",
    links: [{ href: "/premium", label: "Explore Gulime Premium" }],
  },
  {
    question: "Are product ratings written reviews?",
    answer:
      "No. Product pages display rating averages and counts only. Written reviews and review submission are not available.",
  },
  {
    question: "Can I sell products on Gulime?",
    answer:
      "Seller onboarding is not available yet. Visit Sell on Gulime for the current status.",
    links: [{ href: "/sell", label: "Learn about selling" }],
  },
  {
    question: "How do I close my account or change my information?",
    answer:
      "You can update profile details from the Account page. Self-service account deletion is not currently available; use the Contact Us form for a request, noting that replies are not guaranteed while the demo support workflow is being set up.",
    links: [{ href: "/account", label: "Go to Account" }],
  },
];

export default function FAQPage() {
  return (
    <InfoPage
      eyebrow="Customer service"
      title="Frequently asked questions"
      description="Answers about shopping, accounts, privacy, and the services currently available."
    >
      {questions.map(({ question, answer, links }) => (
        <InfoSection key={question} title={question}>
          <p>
            {answer}
            {links?.length ? " " : ""}
            {links?.map((link, index) => (
              <span key={link.href}>
                {index > 0 ? (index === links.length - 1 ? ", and " : ", ") : ""}
                <Link
                  className="font-semibold text-emerald-800 underline"
                  href={link.href}
                >
                  {link.label}
                </Link>
                {index === links.length - 1 ? "." : ""}
              </span>
            ))}
          </p>
        </InfoSection>
      ))}
      <InfoSection title="More help">
        <p>
          See the <Link className="font-semibold text-emerald-800 underline" href="/help">Help Center</Link>, or read about <Link className="font-semibold text-emerald-800 underline" href="/contact">contacting Gulime</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

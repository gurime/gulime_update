import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";
import ContactForm from "../Components/ContactForm";

export default function ContactPage() {
return (
<InfoPage
eyebrow="We're Here to Help"
title="Contact Gulime"
description="Have a question, need assistance, or want to share feedback? We'd love to hear from you. Send our team a message using the form below."
>
<InfoSection title="Get in Touch">
<p>
Whether you have a question about your account, need help
understanding a website feature, or simply want to share
a suggestion, we're happy to receive your message.
</p>
<p>
Complete the contact form below with as much relevant
detail as possible so your submission can be reviewed.
</p>
<ContactForm />
</InfoSection>

<InfoSection title="Need Help With Something Specific?">
<p>
You may be able to find the information you're looking
for without submitting a message. Explore our support
resources for additional information about Gulime.
</p>
<ul>
<li>
<Link
className="font-semibold text-emerald-800 underline"
href="/help"
>
Help Center
</Link>
{" "}— Browse information about website features and functionality.
</li>
<li>
<Link
className="font-semibold text-emerald-800 underline"
href="/help/faq"
>
Frequently Asked Questions
</Link>
{" "}— Find answers to common questions about Gulime.
</li>
</ul>
</InfoSection>

<InfoSection title="What Happens After You Submit?">
<p>
Your contact form submission is saved in the Supabase
project configured for Gulime. Authorized project
administrators may access submitted messages for review.
</p>
<p>
Please note that automated email notifications and
a dedicated customer support response system are not
currently configured. Submitting a message does not
guarantee a response or confirmation email.
</p>
</InfoSection>

<InfoSection title="Protecting Your Information">
<p>
Please provide only the information necessary to
describe your question or concern.
</p>
<p>
For your protection, never include passwords, payment
card numbers, bank account details, government
identification numbers, or other sensitive personal
information in your message.
</p>
<p>
For additional information about how submitted
information is handled, please review our{" "}
<Link
className="font-semibold text-emerald-800 underline"
href="/privacy"
>
Privacy Policy
</Link>.
</p>
</InfoSection>
</InfoPage>
);
}

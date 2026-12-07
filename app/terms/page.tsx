import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function TermsPage() {
return (
<InfoPage
eyebrow="Legal & Policies"
title="Terms of Use"
description="Please review these terms before using Gulime. They explain the conditions for accessing and interacting with our demonstration marketplace."
>
<InfoSection title="1. Acceptance of These Terms">
<p>
By accessing or using the Gulime website, you acknowledge
that you have read and understand these Terms of Use. If
you do not agree with these terms, please discontinue
using the website.
</p>
<p>
Gulime currently operates as a demonstration marketplace.
These terms describe the conditions under which visitors
may browse and interact with the features currently
available on the website.
</p>
</InfoSection>

<InfoSection title="2. Website Access and Account Responsibilities">
<p>
You may browse the product catalog and use available
website features for lawful, personal, and evaluation
purposes.
</p>
<p>
If you create an account, you are responsible for
maintaining the confidentiality of your login credentials
and for activity conducted through your account, subject
to any rights or protections that cannot legally be
limited.
</p>
<p>
You agree to provide accurate information when creating
or updating an account and to notify Gulime if you
believe your account has been accessed without
authorization.
</p>
<p>
Gulime reserves the right to restrict, suspend, or
terminate access to accounts when reasonably necessary
to protect the website, its users, or its operation.
</p>
</InfoSection>

<InfoSection title="3. Product Information and Marketplace Transactions">
<p>
Product names, descriptions, images, prices, ratings,
inventory levels, discounts, and other catalog details
displayed on Gulime may contain sample, simulated, or
demonstration information.
</p>
<p>
Product information is provided for demonstration and
evaluation purposes only. Listings do not represent
confirmed inventory, guaranteed pricing, or an offer
to sell actual merchandise.
</p>
<p>
Gulime does not currently support active checkout,
payment processing, order placement, order fulfillment,
shipping, returns, exchanges, or refunds.
</p>
<p>
No purchase agreement or retail transaction is created
by browsing the catalog, adding items to a shopping
cart, or interacting with other demonstration features.
</p>
</InfoSection>

<InfoSection title="4. Gulime Premium Membership">
<p>
Gulime Premium is currently a demonstration feature
designed to illustrate a potential membership experience.
</p>
<p>
Depending on the available demonstration functionality,
activating Premium may display a 30-day membership
period and promotional discounts on selected sample
products.
</p>
<p>
No membership fee is charged through the current demo,
and no recurring billing, automatic renewal, or payment
collection is configured.
</p>
<p>
Demonstration membership benefits and discounts have
no monetary value and do not apply to actual purchases.
Any future paid membership program will be subject
to separately published terms and pricing.
</p>
</InfoSection>

<InfoSection title="5. Acceptable Use">
<p>
You agree to use Gulime responsibly and in compliance
with applicable laws. You must not:
</p>
<ul>
<li>Use the website for unlawful, fraudulent, or deceptive purposes.</li>
<li>Attempt to gain unauthorized access to accounts, databases, systems, or restricted areas.</li>
<li>Interfere with website functionality, security, or availability.</li>
<li>Bypass authentication, access controls, or other security measures.</li>
<li>Upload, transmit, or distribute malicious software, harmful code, or unauthorized automated requests.</li>
<li>Access, collect, or misuse another person's information without authorization.</li>
<li>Submit content that infringes intellectual property, privacy, or other legal rights.</li>
<li>Use the website in a manner that could damage Gulime or negatively affect other users.</li>
</ul>
<p>
Gulime may investigate suspected misuse and restrict
access when reasonably necessary to protect the
website and its users.
</p>
</InfoSection>

<InfoSection title="6. Intellectual Property and Website Content">
<p>
Unless otherwise indicated, the Gulime website design,
original graphics, branding, software, layout, and
original written content are owned by or licensed to
Gulime and are protected by applicable intellectual
property laws.
</p>
<p>
You may browse and use the website for its intended
purposes, but you may not reproduce, redistribute,
modify, or commercially exploit protected website
content without appropriate authorization.
</p>
<p>
Product names, logos, trademarks, images, and other
materials belonging to third parties remain the
property of their respective owners. Their appearance
on Gulime does not imply ownership, sponsorship, or
endorsement.
</p>
</InfoSection>

<InfoSection title="7. Third-Party Services and Links">
<p>
Gulime relies on third-party services to support
certain website functions, including Supabase for
database and authentication services.
</p>
<p>
These services are provided and maintained by
independent third parties and may be subject to
separate terms, privacy policies, and operating
conditions.
</p>
<p>
Gulime is not responsible for the independent
policies, availability, or practices of third-party
services. Your use of those services may be subject
to their respective agreements.
</p>
</InfoSection>

<InfoSection title="8. Website Availability and Changes">
<p>
Gulime may update, modify, suspend, or discontinue
website features or portions of the demonstration
marketplace at any time as development continues.
</p>
<p>
We do not guarantee uninterrupted access, continuous
availability, or that all website information and
demonstration features will always be accurate,
complete, or error-free.
</p>
<p>
Features, product listings, promotional displays,
and account functionality may change without
advance notice.
</p>
</InfoSection>

<InfoSection title="9. Disclaimer of Warranties">
<p>
To the extent permitted by applicable law, Gulime
is provided on an "as is" and "as available" basis
for demonstration and evaluation purposes.
</p>
<p>
No guarantee or warranty is made regarding the
accuracy, reliability, availability, suitability,
or uninterrupted operation of the website or its
demonstration features.
</p>
<p>
Nothing in these terms excludes or limits any
warranty or consumer protection that cannot
legally be excluded or limited under applicable law.
</p>
</InfoSection>

<InfoSection title="10. Limitation of Liability">
<p>
To the maximum extent permitted by applicable law,
Gulime and its operators will not be liable for
indirect, incidental, special, consequential, or
punitive damages arising from the use of, or
inability to use, the demonstration website.
</p>
<p>
This includes losses arising from website
interruptions, demonstration product information,
unauthorized access, or reliance on sample
content, except where liability cannot legally
be excluded or limited.
</p>
<p>
Nothing in these terms limits liability or
remedies that applicable law does not permit
us to exclude or restrict.
</p>
</InfoSection>

<InfoSection title="11. Changes to These Terms">
<p>
These Terms of Use may be revised as Gulime
develops, introduces new features, or changes
how the website operates.
</p>
<p>
Updated terms will be published on this page.
Continued use of the website after changes
take effect may be subject to the revised
terms, to the extent permitted by applicable law.
</p>
</InfoSection>

<InfoSection title="12. Governing Law">
<p>
These terms are intended to be interpreted
in accordance with applicable laws of the
jurisdiction in which Gulime operates,
subject to any mandatory consumer protection
laws that apply.
</p>
</InfoSection>

<InfoSection title="13. Questions and Contact Information">
<p>
If you have questions about these Terms of Use
or the operation of Gulime, please visit our{" "}
<Link
className="font-semibold text-emerald-800 underline"
href="/contact"
>
Contact Us page
</Link>.
</p>
<p>
Contact form submissions are stored for review,
but automated email notifications and a formal
response workflow are not currently configured.
</p>
</InfoSection>
</InfoPage>
);
}

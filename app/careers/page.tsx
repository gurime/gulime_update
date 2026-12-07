import Link from "next/link";
import InfoPage, { InfoSection } from "../Components/InfoPage";

export default function CareersPage() {
return (
<InfoPage
eyebrow="Careers"
title="Help shape what comes next"
description="We’re building Gulime one thoughtful step at a time."
>
<InfoSection title="No open roles right now">
<p>
Gulime is always looking ahead for talented people who share our passion for discovering great products and creating better shopping experiences.

While we aren't accepting applications at this time, we're excited about the possibility of growing our team in the future. Check back here for updates on career opportunities and ways to get involved.
</p>
<p>
In the meantime, you can learn{" "}
<Link className="font-semibold text-emerald-800 underline" href="/about">
about Gulime
</Link>{" "}
or return to the <Link className="font-semibold text-emerald-800 underline" href="#products">Products</Link>.
</p>
</InfoSection>
</InfoPage>
);
}

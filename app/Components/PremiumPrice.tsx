import Image from "next/image";
import { getPremiumPrice } from "../utils/premium";

export default function PremiumPrice({
price,
discountPercent,
}: {
price: number;
discountPercent: number;
}) {
return (
<div className="mt-2">
<div className="flex items-center gap-2">
<span className="inline-flex items-center rounded-full bg-[#0f8773] px-2 py-1">
<Image
src="/images/GPremium.png"
alt="Gulime Premium"
width={64}
height={16}
className="h-3 w-auto"
/>
</span>
<span className="text-xs font-semibold text-emerald-800">
{discountPercent}% off
</span>
</div>
<p className="mt-1 text-sm font-semibold text-emerald-600">
Premium member price: {new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(getPremiumPrice(price, discountPercent))}
</p>
</div>
);
}

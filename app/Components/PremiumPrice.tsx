import { getPremiumPrice } from "../utils/premium";
import PremiumBadge from "./PremiumBadge";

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
<PremiumBadge />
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

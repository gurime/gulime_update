import { Star } from "lucide-react";

export default function StarRating({ value }: { value: number }) {
return (
<span className="inline-flex" aria-hidden="true">
{[1, 2, 3, 4, 5].map((star) => {
const fill = Math.max(0, Math.min(1, value - (star - 1)));
return (
<span key={star} className="relative inline-block size-4">
<span className="absolute inset-0 text-slate-300" aria-hidden="true">
<Star className="size-4" />
</span>
<span
className="absolute inset-0 overflow-hidden"
style={{ width: `${fill * 100}%` }}
>
<Star className="size-4 fill-amber-400 text-amber-400" />
</span>
</span>
);
})}
</span>
);
}

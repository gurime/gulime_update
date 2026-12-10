import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import Storefront from "../Components/Storefront";

export default function PopularProductsPage() {
return (
<Suspense
fallback={
<div className="grid min-h-96 place-items-center bg-[#f7f8f5]">
<LoaderCircle
aria-label="Loading popular products"
className="size-8 animate-spin text-emerald-700"
/>
</div>
}
>
<Storefront collection="popular" />
</Suspense>
);
}

import { Suspense } from "react";
import OrderDetailClient from "./OrderDetailClient";

export default function OrderDetailPage({
params,
}: {
params: Promise<{ orderId: string }>;
}) {
return (
<Suspense
fallback={
<main className="mx-auto flex min-h-56 max-w-5xl items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
<span className="text-sm text-slate-600">Loading order details…</span>
</main>
}
>
{params.then(({ orderId }) => (
<OrderDetailClient orderId={orderId} />
))}
</Suspense>
);
}

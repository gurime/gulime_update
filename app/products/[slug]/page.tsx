import { Suspense } from "react";
import ProductDetail from "../../Components/ProductDetail";

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-full bg-[#f7f8f5] px-4 py-8">
          <div
            role="status"
            className="mx-auto flex min-h-96 max-w-7xl items-center justify-center rounded-3xl border border-slate-200 bg-white"
          >
            <span className="text-sm text-slate-600">Loading product…</span>
          </div>
        </div>
      }
    >
      {params.then(({ slug }) => (
        <ProductDetail key={slug} slug={slug} />
      ))}
    </Suspense>
  );
}

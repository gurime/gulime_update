
import { Suspense } from "react";
import Storefront from "./Components/Storefront";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-96 max-w-7xl items-center justify-center px-4">
          <p className="text-sm font-medium text-slate-600">
            Loading the Gulime storefront…
          </p>
        </div>
      }
    >
      <Storefront />
    </Suspense>
  );
}


import { Suspense } from "react";
import Storefront from "./Components/Storefront";
import { LoaderCircle } from "lucide-react";

export default function Home() {
return (
<Suspense
fallback={
<div className="mx-auto flex min-h-96 max-w-7xl items-center justify-center px-4">
<div className="flex flex-col items-center gap-3">
<LoaderCircle className="h-8 w-8 animate-spin text-slate-600" />
<p className="text-sm font-medium text-slate-600">
Loading your Gulime experience…
</p>
</div>
</div>
}
>
<Storefront />
</Suspense>
);
}

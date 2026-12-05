"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoaderCircle, ShoppingBag } from "lucide-react";
import { addProductToCart } from "../utils/cart";
import { getActiveDealPrices } from "../utils/deals";
import { createClient, hasSupabaseConfig } from "../utils/supabase/client";
import { usePremiumStatus } from "../utils/usePremiumStatus";
import StarRating from "./StarRating";

type DealProduct = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  inventory_count: number;
  image_url: string | null;
  premium_discount_percent: number;
  rating_average: number;
  rating_count: number;
  category: { name: string } | null;
  deal_price: number;
  discount_percent: number;
};

type DealRow = {
  discount_percent: number;
  display_order: number;
  product: DealProduct;
};

type Deal = {
  id: string;
  slug: string;
  title: string;
  description: string;
  ends_at: string | null;
  display_order: number;
  deal_products: DealRow[];
};

type UnpricedDeal = Omit<Deal, "deal_products"> & {
  deal_products: Array<
    Omit<DealRow, "product"> & {
      product: Omit<DealProduct, "deal_price" | "discount_percent">;
    }
  >;
};

type DealViewState = {
  key: string;
  status: "success" | "error";
  error?: string;
  deals: Deal[];
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function formatEndDate(value: string | null) {
  if (!value) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function DealsBrowser({ slug }: { slug?: string }) {
  const router = useRouter();
  const [viewState, setViewState] = useState<DealViewState | null>(null);
  const [pendingProductId, setPendingProductId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const supabaseConfigured = hasSupabaseConfig();
  const requestKey = slug ?? "all";
  const loading = supabaseConfigured && viewState?.key !== requestKey;
  const { isPremium } = usePremiumStatus();

  useEffect(() => {
    if (!supabaseConfigured) return;

    let isMounted = true;

    const loadDeals = async () => {
      let query = createClient()
        .from("deals")
        .select(
          "id, slug, title, description, ends_at, display_order, deal_products(discount_percent, display_order, product:products!inner(id, category_id, name, slug, description, price, inventory_count, image_url, premium_discount_percent, rating_average, rating_count, category:categories(name)))",
        )
        .eq("is_active", true)
        .order("display_order");

      if (slug) query = query.eq("slug", slug);

      const { data, error } = await query;
      if (error) throw error;

      const deals = (data ?? []) as unknown as UnpricedDeal[];
      const productIds = deals.flatMap((deal) =>
        deal.deal_products.map((row) => row.product.id),
      );
      const activePrices = await getActiveDealPrices(productIds);
      const hydratedDeals = deals.map((deal) => ({
        ...deal,
        deal_products: [...deal.deal_products]
          .sort((a, b) => a.display_order - b.display_order)
          .map((row) => {
            const activePrice = activePrices.get(row.product.id);
            if (!activePrice) {
              throw new Error(
                `Missing active deal price for product ${row.product.slug}.`,
              );
            }
            return {
              ...row,
              product: {
                ...row.product,
                deal_price: activePrice.deal_price,
                discount_percent: activePrice.discount_percent,
              },
            };
          }),
      }));

      if (!isMounted) return;
      setViewState({
        key: requestKey,
        status: "success",
        deals: hydratedDeals,
      });
    };

    void loadDeals().catch((loadError: unknown) => {
      if (!isMounted) return;
      console.error("Could not load active deals.", loadError);
      setViewState({
        key: requestKey,
        status: "error",
        error: "We couldn't load current deals. Please try again later.",
        deals: [],
      });
    });

    return () => {
      isMounted = false;
    };
  }, [requestKey, slug, supabaseConfigured]);

  const addToCart = async (product: DealProduct) => {
    setPendingProductId(product.id);
    setRequestError(null);
    setNotice(null);

    try {
      const result = await addProductToCart(
        product.id,
        1,
        product.inventory_count,
      );

      if (result === "sign-in-required") {
        router.push(`/login?redirect=${encodeURIComponent(slug ? `/deals/${slug}` : "/deals")}`);
        return;
      }
      if (result === "insufficient-stock") {
        setRequestError("There is not enough stock to add this product.");
        return;
      }

      setNotice(`${product.name} added to your cart.`);
    } catch (addError: unknown) {
      console.error("Could not add the deal product to the cart.", addError);
      setRequestError("We couldn't add that product. Please try again.");
    } finally {
      setPendingProductId(null);
    }
  };

  const deals =
    viewState?.key === requestKey && viewState.status === "success"
      ? viewState.deals
      : [];
  const error =
    !supabaseConfigured
      ? "Deals aren't connected yet. Configure Supabase to view current offers."
      : viewState?.key === requestKey && viewState.status === "error"
        ? viewState.error
        : null;

  return (
    <main className="min-h-full bg-[#f7f8f5]">
      <section className="bg-[#073b32] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-200">
            Gulime offers
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            {slug ? deals[0]?.title ?? "Current deals" : "Deals worth a look"}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-emerald-50 sm:text-base">
            Browse current offers across the Gulime collection. Deal prices are
            shown before adding an item to your cart.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Continue shopping
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {notice && (
          <p
            role="status"
            className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            {notice}
          </p>
        )}
        {requestError && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            {requestError}
          </p>
        )}
        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900"
          >
            {error}
          </p>
        ) : loading ? (
          <div className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <LoaderCircle
              aria-label="Loading deals"
              className="size-7 animate-spin text-emerald-700"
            />
          </div>
        ) : deals.length ? (
          <div className="space-y-12">
            {deals.map((deal) => (
              <section key={deal.id}>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                      {deal.title}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                      {deal.description}
                    </p>
                    {deal.ends_at && (
                      <p className="mt-2 text-xs font-medium text-slate-500">
                        Offers end {formatEndDate(deal.ends_at)}.
                      </p>
                    )}
                  </div>
                  {!slug && (
                    <Link
                      href={`/deals/${deal.slug}`}
                      className="text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline"
                    >
                      View offer
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {deal.deal_products.map(({ product }) => {
                    const isOutOfStock = product.inventory_count <= 0;
                    const isPending = pendingProductId === product.id;

                    return (
                      <article
                        key={`${deal.id}-${product.id}`}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                      >
                        <Link
                          href={`/products/${encodeURIComponent(product.slug)}`}
                          aria-label={`View ${product.name}`}
                          className="relative block aspect-4/3 overflow-hidden bg-linear-to-br from-emerald-50 via-slate-50 to-amber-50"
                        >
                          {product.image_url && (
                            <Image
                              src={product.image_url}
                              alt={product.name}
                              fill
                              unoptimized
                              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                              className="object-cover transition duration-500 group-hover:scale-105"
                            />
                          )}
                          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-sm">
                            {product.category?.name ?? "Featured"}
                          </span>
                          <span className="absolute right-3 top-3 rounded-full bg-rose-700 px-3 py-1 text-xs font-bold text-white shadow-sm">
                            {product.discount_percent}% off
                          </span>
                        </Link>
                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="text-base font-semibold leading-6 text-slate-950">
                            <Link
                              href={`/products/${encodeURIComponent(product.slug)}`}
                              className="rounded-sm hover:text-emerald-800 hover:underline"
                            >
                              {product.name}
                            </Link>
                          </h3>
                          {product.rating_count > 0 && (
                            <div className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-600">
                              <StarRating value={product.rating_average} />
                              <span className="font-medium text-slate-700">
                                {product.rating_average.toFixed(1)}
                              </span>
                              <span>
                                ({product.rating_count.toLocaleString("en-US")})
                              </span>
                            </div>
                          )}
                          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
                            {product.description ||
                              "A great find from the Gulime collection."}
                          </p>
                          <div className="mt-4 flex items-end justify-between gap-3">
                            <div>
                              <p className="text-xl font-bold tracking-tight text-rose-700">
                                {formatPrice(product.deal_price)}
                              </p>
                              <p className="text-sm text-slate-500 line-through">
                                <span className="sr-only">Regular price: </span>
                                {formatPrice(product.price)}
                              </p>
                            </div>
                            <p
                              className={`text-xs font-medium ${
                                isOutOfStock
                                  ? "text-rose-700"
                                  : "text-emerald-800"
                              }`}
                            >
                              {isOutOfStock
                                ? "Out of stock"
                                : `${product.inventory_count} in stock`}
                            </p>
                          </div>
                          {isPremium &&
                            product.premium_discount_percent > 0 &&
                            product.deal_price >
                              product.price *
                                (1 - product.premium_discount_percent / 100) && (
                              <p className="mt-2 text-xs font-medium text-emerald-800">
                                Your Premium price may be lower.
                              </p>
                            )}
                          <button
                            type="button"
                            disabled={isOutOfStock || isPending}
                            onClick={() => void addToCart(product)}
                            className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#20c979] px-4 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                          >
                            {isPending ? (
                              <LoaderCircle
                                aria-hidden="true"
                                className="size-4 animate-spin"
                              />
                            ) : (
                              <ShoppingBag
                                aria-hidden="true"
                                className="size-4"
                              />
                            )}
                            {isPending ? "Adding…" : "Add to cart"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <h2 className="text-xl font-semibold text-slate-950">
              No current deals found
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Check back later or browse all current offers.
            </p>
            <Link
              href="/deals"
              className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#20c979] px-5 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-[#38df91]"
            >
              See all deals
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

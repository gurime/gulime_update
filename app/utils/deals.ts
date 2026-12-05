import { createClient } from "./supabase/client";
import { getPremiumPrice } from "./premium";

export type ActiveDealPrice = {
  product_id: string;
  deal_price: number;
  discount_percent: number;
};

export function getBestProductPrice({
  price,
  dealPrice,
  isPremium,
  premiumDiscountPercent,
}: {
  price: number;
  dealPrice: number | null;
  isPremium: boolean;
  premiumDiscountPercent: number;
}) {
  const premiumPrice =
    isPremium && premiumDiscountPercent > 0
      ? getPremiumPrice(price, premiumDiscountPercent)
      : price;
  const activeDealPrice =
    dealPrice !== null && dealPrice < price ? dealPrice : price;
  return Math.min(price, activeDealPrice, premiumPrice);
}

export async function getActiveDealPrices(productIds: string[]) {
  const uniqueProductIds = Array.from(new Set(productIds));
  if (!uniqueProductIds.length) return new Map<string, ActiveDealPrice>();

  const { data, error } = await createClient()
    .from("active_deal_prices")
    .select("product_id, deal_price, discount_percent")
    .in("product_id", uniqueProductIds);

  if (error) throw error;

  return new Map(
    ((data ?? []) as ActiveDealPrice[]).map((dealPrice) => [
      dealPrice.product_id,
      dealPrice,
    ]),
  );
}

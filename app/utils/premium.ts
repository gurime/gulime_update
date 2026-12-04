import { createClient } from "./supabase/client";

export async function hasActivePremiumSubscription(userId: string) {
const { data, error } = await createClient()
.from("subscriptions")
.select("user_id")
.eq("user_id", userId)
.in("status", ["active", "trialing"])
.gt("current_period_end", new Date().toISOString())
.maybeSingle();

if (error) throw error;

return data !== null;
}

export function getPremiumPrice(price: number, discountPercent: number) {
return Math.round(price * (100 - discountPercent)) / 100;
}

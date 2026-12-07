import { createClient } from "./supabase/client";
import { parseTeslaBuildConfiguration } from "./teslaConfigurator";
import type { TeslaBuildConfiguration } from "./teslaConfigurator";

export type AddProductToCartResult =
| "added"
| "variant-updated"
| "sign-in-required"
| "insufficient-stock";

export async function addProductToCart(
productId: string,
quantity: number,
inventoryCount: number,
exteriorColor = "",
vehicleConfiguration: TeslaBuildConfiguration | null = null,
): Promise<AddProductToCartResult> {
if (!Number.isInteger(quantity) || quantity < 1) {
throw new RangeError("Cart quantity must be a positive whole number.");
}

const supabase = createClient();
const {
data: { session },
error: sessionError,
} = await supabase.auth.getSession();
if (sessionError) throw sessionError;

const user = session?.user ?? null;
if (!user) return "sign-in-required";

const { data: existingItem, error: existingItemError } = await supabase
.from("cart_items")
.select("exterior_color, quantity, vehicle_configuration")
.eq("user_id", user.id)
.eq("product_id", productId)
.maybeSingle();
if (existingItemError) throw existingItemError;

const existingConfiguration = existingItem
? parseTeslaBuildConfiguration(existingItem.vehicle_configuration)
: null;
const hasSameConfiguration =
existingItem?.vehicle_configuration == null
? vehicleConfiguration === null
: existingConfiguration !== null &&
JSON.stringify(existingConfiguration) ===
JSON.stringify(vehicleConfiguration);
const variantChanged =
existingItem !== null &&
(
existingItem.exterior_color !== exteriorColor ||
!hasSameConfiguration
);
const nextQuantity =
(variantChanged ? quantity : (existingItem?.quantity ?? 0) + quantity);
if (nextQuantity > inventoryCount) return "insufficient-stock";

const { error: saveError } = await supabase.from("cart_items").upsert(
{
user_id: user.id,
product_id: productId,
exterior_color: exteriorColor,
vehicle_configuration: vehicleConfiguration,
quantity: nextQuantity,
saved_for_later: false,
},
{ onConflict: "user_id,product_id" },
);
if (saveError) throw saveError;

window.dispatchEvent(new Event("cart-updated"));
return variantChanged ? "variant-updated" : "added";
}

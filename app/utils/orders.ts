import { createClient } from "./supabase/client";

export type OrderItem = {
id: string;
product_id: string | null;
product_name: string;
product_slug: string;
image_url: string | null;
quantity: number;
unit_price: number;
delivery_type: "standard" | "express" | "vehicle";
estimated_delivery_from: string;
estimated_delivery_to: string;
variant_id: string | null;

};

export type Order = {
id: string;
order_number: string;
status: "placed" | "processing" | "shipped" | "delivered";
shipping_method: "standard" | "express";
shipping_address?: Record<string, string>;
subtotal: number;
shipping_amount: number;
tax_amount: number;
total: number;
premium_shipping_applied: boolean;
estimated_delivery_from: string;
estimated_delivery_to: string;
created_at: string;
order_items?: OrderItem[];
};

export function formatOrderPrice(value: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
}).format(value);
}

export function getOrderItemImageUrl(imageUrl: string | null) {
if (
!imageUrl ||
imageUrl.startsWith("http://") ||
imageUrl.startsWith("https://")
) {
return imageUrl;
}

return createClient().storage.from("images").getPublicUrl(imageUrl).data.publicUrl;
}

export function formatOrderDate(value: string) {
return new Intl.DateTimeFormat("en-US", {
dateStyle: "long",
}).format(new Date(value));
}

export function formatDeliveryDate(value: string) {
return new Intl.DateTimeFormat("en-US", {
dateStyle: "medium",
}).format(new Date(`${value}T12:00:00`));
}

export function formatDeliveryRange(from: string, to: string) {
return `${formatDeliveryDate(from)} – ${formatDeliveryDate(to)}`;
}

export function getOrderStatusLabel(status: Order["status"]) {
switch (status) {
case "placed":
return "Order placed";
case "processing":
return "Preparing your order";
case "shipped":
return "On the way";
case "delivered":
return "Delivered";
}
}

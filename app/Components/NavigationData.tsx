
import type { NavMenuItem } from "../utils/Types";

export const navMenuItems: NavMenuItem[] = [
{
id: "deals",
label: "Deals",
sections: [
{
id: "seasonal-offers",
label: "Seasonal Offers",
links: [
{ label: "Seasonal Picks", href: "/deals/seasonal" },
{ label: "Holiday Savings", href: "/deals/holiday" },
],
},
{
id: "todays-deals",
label: "Today's Deals",
links: [
{ label: "All Deals", href: "/deals" },
{ label: "Limited-Time Deals", href: "/deals/limited-time" },
{ label: "Top Deals", href: "/deals/top" },
],
},
{
id: "clearance",
label: "Clearance",
links: [
{ label: "Clearance", href: "/deals/clearance" },
{ label: "Last Chance", href: "/deals/last-chance" },
],
},
],
},
{
id: "marketplace",
label: "Marketplace",
panelWidth: "w-96",
sections: [
{
id: "discover",
label: "Discover",
links: [
{ label: "Browse All Products", href: "/#products" },
{ label: "Browse New Arrivals", href: "/?collection=new-arrivals#products" },
{ label: "Featured Products", href: "/featured" },
{ label: "Popular Products", href: "/popular" },
],
},
{
id: "shopping",
label: "Shopping",
links: [
{ label: "Shopping Cart", href: "/cart" },
{ label: "My Wishlist", href: "/wishlist" },
{ label: "My Orders", href: "/account/orders" },
],
},
{
id: "sell",
label: "Sell on Gulime",
links: [
{ label: "Start Selling", href: "/sell" },
{ label: "Seller Dashboard", href: "/seller/dashboard" },
{ label: "Seller Guidelines", href: "/sell#guidelines" },
],
},
{
id: "marketplace-support",
label: "Marketplace Resources",
links: [
{ label: "How It Works", href: "/sell#how-it-works" },
{ label: "Seller Support", href: "/contact" },
],
},
],
},
{
id: "customer-service",
label: "Customer Service",
sections: [
{
id: "orders-returns",
label: "Orders & Returns",
links: [
{ label: "Order Status", href: "/help/orders" },
{ label: "Returns & Refunds", href: "/help/returns" },
{ label: "Shipping & Delivery", href: "/help/shipping" },
],
},
{
id: "get-help",
label: "Get Help",
links: [
{ label: "Help Center", href: "/help" },
{ label: "Contact Us", href: "/contact" },
{ label: "Frequently Asked Questions", href: "/help/faq" },
],
},
],
},
];

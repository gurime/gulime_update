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
id: "pharmacy",
label: "Pharmacy",
sections: [
{
id: "prescription-services",
label: "Prescription Services",
links: [
{ label: "Refill a Prescription", href: "/pharmacy/refill" },
{ label: "Transfer a Prescription", href: "/pharmacy/transfer" },
{ label: "Pharmacy FAQs", href: "/pharmacy/faq" },
],
},
{
id: "health-essentials",
label: "Health Essentials",
links: [
{ label: "Over-the-Counter", href: "/pharmacy/over-the-counter" },
{ label: "First Aid", href: "/pharmacy/first-aid" },
{ label: "Vitamins & Supplements", href: "/health/vitamins" },
{ label: "Personal Care", href: "/pharmacy/personal-care" },
],
},
],
},
{
id: "electronics",
label: "Electronics",
panelWidth: "w-[52rem]",
sections: [
{
id: "computers",
label: "Computers & Tablets",
links: [
{ label: "Laptops", href: "/electronics/laptops" },
{ label: "Desktop PCs", href: "/electronics/desktops" },
{ label: "Gaming PCs", href: "/electronics/gaming-pcs" },
{ label: "Tablets", href: "/electronics/tablets" },
{ label: "Monitors", href: "/electronics/monitors" },
],
},

{
id: "mobile",
label: "Phones & Accessories",
links: [
{ label: "Smartphones", href: "/electronics/phones" },
{ label: "Cases", href: "/electronics/cases" },
{ label: "Chargers", href: "/electronics/chargers" },
{ label: "Screen Protectors", href: "/electronics/screen-protectors" },
],
},
{
id: "gaming",
label: "Gaming",
links: [
{ label: "PlayStation", href: "/gaming/playstation" },
{ label: "Xbox", href: "/gaming/xbox" },
{ label: "Nintendo", href: "/gaming/nintendo" },
{ label: "PC Gaming", href: "/gaming/pc" },
{ label: "Games", href: "/gaming/games" },
],
},
],
},

{
id: "vehicles",
label: "Vehicles",
panelWidth: "w-[60rem]",
sections: [
{
id: "cars",
label: "Cars",
links: [
{ label: "New Cars", href: "/vehicles/new-cars" },
{ label: "Used Cars", href: "/vehicles/used-cars" },
{ label: "Luxury Cars", href: "/vehicles/luxury-cars" },
{ label: "Electric Vehicles", href: "/vehicles/electric" },
{ label: "Sports Cars", href: "/vehicles/sports-cars" },
],
},
{
id: "trucks",
label: "Trucks & SUVs",
links: [
{ label: "Pickup Trucks", href: "/vehicles/trucks" },
{ label: "SUVs", href: "/vehicles/suvs" },
{ label: "Off-Road", href: "/vehicles/off-road" },
],
},
{
id: "motorcycles",
label: "Motorcycles",
links: [
{ label: "Sport Bikes", href: "/vehicles/motorcycles/sport" },
{ label: "Cruisers", href: "/vehicles/motorcycles/cruisers" },
{ label: "ATVs & UTVs", href: "/vehicles/atv-utv" },
],
},
{
id: "auto-parts",
label: "Parts & Accessories",
links: [
{ label: "Wheels & Tires", href: "/auto/tires" },
{ label: "Performance Parts", href: "/auto/performance" },
{ label: "Car Audio", href: "/auto/audio" },
{ label: "Tools", href: "/auto/tools" },
],
},
],
},

{
id: "home",
label: "Home & Furniture",
panelWidth: "w-[52rem]",
sections: [
{
id: "living-room",
label: "Living Room",
links: [
{ label: "Sofas", href: "/home/sofas" },
{ label: "TV Stands", href: "/home/tv-stands" },
{ label: "Coffee Tables", href: "/home/coffee-tables" },
],
},
{
id: "bedroom",
label: "Bedroom",
links: [
{ label: "Beds", href: "/home/beds" },
{ label: "Mattresses", href: "/home/mattresses" },
{ label: "Dressers", href: "/home/dressers" },
],
},
{
id: "appliances",
label: "Appliances",
links: [
{ label: "Refrigerators", href: "/appliances/refrigerators" },
{ label: "Washers", href: "/appliances/washers" },
{ label: "Dryers", href: "/appliances/dryers" },
{ label: "Dishwashers", href: "/appliances/dishwashers" },
],
},
],
},

{
id: "fashion",
label: "Fashion",
panelWidth: "w-[48rem]",
sections: [
{
id: "men",
label: "Men",
links: [
{ label: "Shirts", href: "/fashion/men/shirts" },
{ label: "Jeans", href: "/fashion/men/jeans" },
{ label: "Shoes", href: "/fashion/men/shoes" },
],
},
{
id: "women",
label: "Women",
links: [
{ label: "Dresses", href: "/fashion/women/dresses" },
{ label: "Tops", href: "/fashion/women/tops" },
{ label: "Handbags", href: "/fashion/women/handbags" },
],
},
{
id: "kids",
label: "Kids",
links: [
{ label: "Clothing", href: "/fashion/kids/clothing" },
{ label: "Shoes", href: "/fashion/kids/shoes" },
{ label: "School Supplies", href: "/fashion/kids/school" },
],
},
],
},

{
id: "sports",
label: "Sports & Outdoors",
panelWidth: "w-[48rem]",
sections: [
{
id: "fitness",
label: "Fitness",
links: [
{ label: "Treadmills", href: "/fitness/treadmills" },
{ label: "Steppers", href: "/fitness/steppers" },
{ label: "Dumbbells", href: "/fitness/dumbbells" },
{ label: "Exercise Bikes", href: "/fitness/bikes" },
],
},
{
id: "outdoor",
label: "Outdoor",
links: [
{ label: "Camping", href: "/outdoor/camping" },
{ label: "Fishing", href: "/outdoor/fishing" },
{ label: "Hiking", href: "/outdoor/hiking" },
{ label: "Hunting", href: "/outdoor/hunting" },
],
},
],
},

{
id: "beauty",
label: "Beauty & Health",
panelWidth: "w-80",
sections: [
{
id: "beauty-products",
label: "Beauty",
links: [
{ label: "Makeup", href: "/beauty/makeup" },
{ label: "Skincare", href: "/beauty/skincare" },
{ label: "Hair Care", href: "/beauty/hair" },
{ label: "Fragrances", href: "/beauty/fragrances" },
],
},
{
id: "health",
label: "Health",
links: [
{ label: "Vitamins", href: "/health/vitamins" },
{ label: "Medical Supplies", href: "/health/medical" },
{ label: "Supplements", href: "/health/supplements" },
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
id: "sell",
label: "Buy & Sell",
links: [
{ label: "Sell Products", href: "/sell" },
{ label: "Sell Your Car", href: "/sell/car" },
{ label: "Seller Dashboard", href: "/seller" },
{ label: "Affiliate Program", href: "/affiliate" },
{ label: "Business Accounts", href: "/business" },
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
{ label: "Track an Order", href: "/help/orders" },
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

{
id: "about",
label: "About",
sections: [
{
id: "about-gulime",
label: "About Gulime",
links: [
{ label: "Our Story", href: "/about" },
{ label: "Careers", href: "/careers" },
{ label: "Sell on Gulime", href: "/sell" },
{ label: "Privacy & Terms", href: "/legal" },
],
},
],
},
];
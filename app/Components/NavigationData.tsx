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
];

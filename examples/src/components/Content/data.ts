export const sampleStorefrontBranding = {
  clientName: "Northstar Outfitters",
  homePageHtml: "<h1>Welcome to Northstar Outfitters</h1>",
  storefrontFeatures: ["VIEW_ORDERS", "ADDRESS_BOOK", "PAYMENT_BOOK", "HOME_PAGE"],
};

export const storefrontFooterProps = {
  branding: sampleStorefrontBranding,
  domain: "northstar.simplishelf.com",
  brandLogoUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=160&q=80",
  brandLogoAccessibilityLabel: "Northstar Outfitters",
  brandDescription:
    "Reliable outdoor apparel, technical gear, and expedition essentials engineered for every season and shipped worldwide.",
  backgroundColor: "#f7faf8",
  borderColor: "#dce8e0",
  headingColor: "#122b20",
  textColor: "#4a6357",
  mutedTextColor: "#6b8075",
  linkColor: "#087d70",
  trustItemBackgroundColor: "#eaf6f0",
  contentMaxWidth: 1200,
  sections: [
    {
      id: "shop",
      title: "Shop",
      links: [
        { label: "Outerwear & Jackets", href: "/collections/outerwear" },
        { label: "Performance Layers", href: "/collections/layers" },
        { label: "Footwear", href: "/collections/footwear" },
        { label: "Backpacks & Gear", href: "/collections/gear" },
      ],
    },
    {
      id: "help",
      title: "Help & Support",
      links: [
        { label: "Contact support", href: "mailto:support@northstar.example" },
        { label: "Shipping information", href: "/shipping" },
        { label: "Returns & exchanges", href: "/returns" },
        { label: "Track an order", href: "/track" },
      ],
    },
    {
      id: "company",
      title: "Company",
      links: [
        { label: "About Northstar", href: "/about" },
        { label: "Retail locations", href: "/stores" },
        { label: "Wholesale & B2B", href: "/wholesale" },
        { label: "Careers", href: "/careers" },
      ],
    },
    {
      id: "legal",
      title: "Legal",
      links: [
        { label: "Privacy policy", href: "/privacy" },
        { label: "Terms of service", href: "/terms" },
        { label: "Accessibility", href: "/accessibility" },
        { label: "Warranty terms", href: "/warranty" },
      ],
    },
  ],
  trustItems: [
    { id: "secure", icon: "✓", label: "Secure checkout" },
    { id: "delivery", icon: "↗", label: "Tracked delivery" },
    { id: "returns", icon: "↺", label: "30-day returns" },
  ],
  copyrightText: "© 2026 Northstar Outfitters. All rights reserved.",
  poweredBy: { label: "Powered by OpsCards", href: "https://opscards.com" },
};

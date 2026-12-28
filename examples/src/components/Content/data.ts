export const sampleStorefrontBranding = {
  clientName: "Northstar Outfitters",
  homePageHtml: "<h1>Welcome to Northstar Outfitters</h1>",
  storefrontFeatures: ["VIEW_ORDERS", "ADDRESS_BOOK", "PAYMENT_BOOK", "HOME_PAGE"],
};

export const storefrontFooterProps = {
  branding: sampleStorefrontBranding,
  domain: "northstar.simplishelf.com",
  brandDescription: "Reliable outdoor essentials, thoughtfully selected for every journey.",
  backgroundColor: "#f5f8f5",
  sectionBackgroundColor: "#ffffff",
  borderColor: "#dce7dd",
  headingColor: "#1f3327",
  textColor: "#52645a",
  mutedTextColor: "#728176",
  linkColor: "#087f5b",
  trustItemBackgroundColor: "#e7f3ec",
  contentMaxWidth: 1180,
  sections: [
    {
      id: "help",
      title: "Help & Support",
      links: [
        { label: "Contact support", href: "mailto:support@northstar.example" },
        { label: "Shipping information", href: "/shipping" },
        { label: "Returns & exchanges", href: "/returns" },
      ],
    },
    {
      id: "company",
      title: "Company",
      links: [
        { label: "About Northstar", href: "/about" },
        { label: "Privacy policy", href: "/privacy" },
        { label: "Terms of service", href: "/terms" },
      ],
    },
  ],
  trustItems: [
    { id: "secure", icon: "✓", label: "Secure checkout" },
    { id: "delivery", icon: "↗", label: "Tracked delivery" },
  ],
  copyrightText: "© 2026 Northstar Outfitters. All rights reserved.",
  poweredBy: { label: "Powered by OpsCards", href: "https://opscards.com" },
};


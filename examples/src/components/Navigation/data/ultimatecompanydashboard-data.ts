import type { NavigationEntry, NavigationSection } from "@simplishelf/opscards";

// Sample counts for the navigation preview.
export const ultimateDashboardSections: NavigationSection[] = [
  { id: "workspace", label: "Workspace", entries: [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "users", label: "Users", icon: "users", count: 24 },
    { id: "groups", label: "User Groups", icon: "groups", count: 8 },
    { id: "messages", label: "Messages", icon: "messages", count: 36 },
    { id: "leads", label: "Leads", icon: "leads", count: 18 },
  ] },
  { id: "catalog", label: "Catalog", entries: [
    { id: "products", label: "Products", icon: "products", count: 142 },
    { id: "packages", label: "Packages", icon: "package", count: 32 },
    { id: "pickup-locations", label: "Pickup Locations", icon: "location", count: 12 },
    { id: "promos", label: "Promotions", icon: "promos", count: 9 },
  ] },
  { id: "fulfillment", label: "Orders & fulfillment", entries: [
    { id: "purchase-orders", label: "Purchase Orders", icon: "orders", count: 42 },
    { id: "orders", label: "Orders", icon: "orders", count: 118 },
    { id: "shipments", label: "Shipments", icon: "shipments", count: 64 },
    { id: "payments", label: "Payments", icon: "payments", count: 87 },
  ] },
  { id: "content", label: "Content", entries: [
    { id: "email-templates", label: "Email/Receipt Templates", icon: "email", count: 16 },
    { id: "web-templates", label: "Web Templates", icon: "templates", count: 7 },
  ] },
];

export const ultimateDashboardFooter: NavigationEntry[] = [
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "support", label: "Support", icon: "help", count: 5 },
  { id: "developer-docs", label: "Developer Docs", icon: "file" },
];

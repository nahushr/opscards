import type { NavigationEntry, NavigationSection, OpsCardNavigationProps } from "@simplishelf/opscards";

// Sample counts for the navigation preview.
const sections: NavigationSection[] = [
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

const footerEntries: NavigationEntry[] = [
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "support", label: "Support", icon: "help", count: 5 },
  { id: "developer-docs", label: "Developer Docs", icon: "file" },
];

export const opsCardNavigationProps: OpsCardNavigationProps = {
  brand: { name: "Ultimate Company", mark: "U" },
  sections,
  footerEntries,
  topBar: {
    accountLabel: "Account settings",
    actions: [
      { id: "assistant", label: "AI assistant", icon: "assistant" },
      { id: "todo", label: "Todo list", icon: "todo" },
      { id: "calendar", label: "Calendar", icon: "calendar" },
      { id: "messages", label: "Messages", icon: "messages", count: 6 },
    ],
    profile: {
      name: "Alex Morgan", email: "alex@example.com", role: "Administrator",
      items: [
        { id: "profile", label: "User profile", icon: "profile" },
        { id: "security", label: "Security", icon: "security" },
        { id: "appearance", label: "Appearance", icon: "appearance" },
        { id: "logout", label: "Logout", icon: "logout", danger: true },
      ],
    },
  },
  activeEntryId: "dashboard",
  labels: { navigation: "Main navigation", collapse: "Collapse sidebar", expand: "Expand sidebar", brandMarkAlt: "Ultimate Company mark" },
};

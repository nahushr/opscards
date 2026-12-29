import type { OpsCardFeatureSidebarProps, OpsCardFeatureSidebarSection } from "@simplishelf/opscards";
import { FeatureIcon } from "../../FeatureIcon";

const entry = (id: string, label: string, icon: string, count: number, reviewed = true, mcpEnabled = false) => ({
  id,
  label,
  icon: <FeatureIcon name={icon} size={16} />,
  count,
  reviewed,
  mcpEnabled,
});

const sections: OpsCardFeatureSidebarSection[] = [
  { id: "commerce", label: "Commerce & Operations", entries: [
    entry("Product", "Products", "products", 14), entry("Packaging", "Packaging", "package", 6),
    entry("FulfillmentCenters", "Fulfillment Centers", "shipping", 6), entry("Order", "Orders", "orders", 10),
    entry("Shipments", "Shipments", "shipping", 8), entry("Payments", "Payments", "payments", 10), entry("Promotions", "Promotions", "products", 3),
  ] },
  { id: "customers", label: "Customers & Communication", entries: [
    entry("Customer", "Customer/Leads", "customers", 20), entry("User", "User & Identity", "users", 13),
    entry("Chat", "Chat & Discussions", "chat", 8), entry("SupportContactUs", "Support/Contact Us", "chat", 5),
  ] },
  { id: "storefront", label: "Meetings & Storefront", entries: [
    entry("Events", "Meetings", "events", 4, true, true), entry("EmailReceiptTemplates", "Email & Receipt Templates", "email", 2, true, true),
    entry("Content", "Content & Storefront", "content", 4, true, true),
  ] },
  { id: "analytics", label: "Analytics", entries: [entry("Metrics", "Metrics & KPIs", "metrics", 17, true, true), entry("Charts", "Charts & Graphs", "charts", 26, true, true)] },
  { id: "platform", label: "Platform & Components", entries: [
    entry("Dialog", "Dialogs & Modals", "dialog", 5, false), entry("Miscellaneous", "Miscellaneous", "table", 3, true, true),
    entry("Integrations", "Integrations & APIs", "integrations", 6, false), entry("Navigation", "Navigation", "navigation", 6, true, true),
    entry("Primitives", "Primitives & Typography", "table", 2, true, true), entry("toast", "Toast", "help", 1, true, true),
  ] },
];

const navigationQuickLinks = [
  { id: "opscard-feature-sidebar", label: "OpsCardFeatureSidebar" },
  { id: "email-template-sidebar-navigation", label: "EmailTemplateSidebarNavigation" },
  { id: "horizontal-tabs-navigation", label: "HorizontalTabsNavigation" },
  { id: "website-project-sidebar-navigation", label: "WebsiteProjectEditor Sidebar" },
  { id: "ops-card-navigation", label: "OpsCardNavigation" },
  { id: "grid-views-panel", label: "GridViewsPanel" },
];

export const opsCardFeatureSidebarProps: OpsCardFeatureSidebarProps = {
  introduction: { id: "introduction", label: "Introduction", icon: <FeatureIcon name="introduction" size={16} /> },
  sections,
  activeEntryId: "Navigation",
  quickLinks: navigationQuickLinks,
  labels: {
    navigation: "Feature modules grouped by area",
    featureModules: "Feature Modules",
    inThisFeature: "In this feature",
    reviewed: "Reviewed and finalized",
    mcpEnabled: "MCP server available — Claude can connect to this tab",
  },
};

export const opsCardFeatureSidebarDataPreview = {
  introduction: { id: "introduction", label: "Introduction" },
  sections: sections.map((section) => ({
    id: section.id,
    label: section.label,
    entries: section.entries.map(({ id, label, count, reviewed, mcpEnabled }) => ({ id, label, count, reviewed, mcpEnabled })),
  })),
  activeEntryId: "Navigation",
  quickLinks: navigationQuickLinks,
};

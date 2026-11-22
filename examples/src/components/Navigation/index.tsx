import { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  EmailTemplateSidebarNavigation,
  GridViewsPanel,
  OpsCardsSidebarNavigation,
  ProductModalTopNavigationBar,
  UltimateCompanySidebarNavigation,
  type EmailTemplateSidebarNavigationProps,
  type NavigationSection,
  type OpsCardsSidebarNavigationProps,
  type ProductModalTopNavigationBarProps,
  type UltimateCompanySidebarNavigationProps,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { GridLogicOperator } from "@mui/x-data-grid";
import { tableGridLabels } from "../Tables/data";

const ultimateSections: NavigationSection[] = [
  { id: "workspace", label: "Workspace", entries: [
    { id: "overview", label: "Overview", icon: "dashboard" },
    { id: "users", label: "Users", icon: "users", count: 24 },
    { id: "groups", label: "User groups", icon: "users", count: 8 },
    { id: "messages", label: "Messages", icon: "inbox", count: 6 },
  ] },
  { id: "operations", label: "Operations", entries: [
    { id: "products", label: "Products", icon: "products", count: 142 },
    { id: "locations", label: "Pickup locations", icon: "location", count: 12 },
    { id: "orders", label: "Orders", icon: "orders", count: 18 },
  ] },
];

const emailSections: NavigationSection[] = [
  { id: "campaigns", label: "Campaigns", entries: [
    { id: "welcome", label: "Welcome series", icon: "email", count: 4 },
    { id: "abandoned", label: "Abandoned cart", icon: "email", count: 3 },
    { id: "product-launch", label: "Product launch", icon: "email", count: 2 },
  ] },
  { id: "transactional", label: "Transactional", entries: [
    { id: "order-confirmation", label: "Order confirmation", icon: "file" },
    { id: "shipping-update", label: "Shipping update", icon: "file" },
    { id: "return-confirmation", label: "Return confirmation", icon: "file" },
  ] },
];

const opsSections: NavigationSection[] = [
  { id: "modules", entries: [
    { id: "product-packaging", label: "Product & Packaging", icon: "products", count: 13 },
    { id: "order-fulfillment", label: "Order & Fulfillment", icon: "orders", count: 9 },
    { id: "customer-crm", label: "Customer & CRM", icon: "users", count: 4 },
    { id: "user-identity", label: "User & Identity", icon: "users", count: 9 },
    { id: "data-grid", label: "Data Grid & Tables", icon: "dashboard", count: 11 },
  ] },
];

function UltimateSidebarPreview(): JSX.Element {
  const [activeEntryId, setActiveEntryId] = useState("overview");
  return <UltimateCompanySidebarNavigation brand={{ name: "Ultimate Company", mark: "U" }} sections={ultimateSections} footerEntries={[{ id: "settings", label: "Settings", icon: "settings" }, { id: "help", label: "Help center", icon: "help" }]} activeEntryId={activeEntryId} onNavigate={entry => setActiveEntryId(entry.id)} labels={{ navigation: "Main navigation", collapse: "Collapse sidebar", expand: "Expand sidebar", brandMarkAlt: "Ultimate Company mark" }} />;
}

function EmailSidebarPreview(): JSX.Element {
  const [activeEntryId, setActiveEntryId] = useState("welcome");
  return <EmailTemplateSidebarNavigation title="Template library" sections={emailSections} activeEntryId={activeEntryId} onNavigate={entry => setActiveEntryId(entry.id)} labels={{ navigation: "Email template navigation", searchPlaceholder: "Search templates", searchAriaLabel: "Search email templates", emptySearch: "No templates match this search.", clearSearch: "Clear search" }} />;
}

function OpsSidebarPreview(): JSX.Element {
  const [activeEntryId, setActiveEntryId] = useState("order-fulfillment");
  return <OpsCardsSidebarNavigation title="OpsCards" sections={opsSections} quickLinks={[{ id: "review-thread", label: "ReviewThread", icon: "chat" }, { id: "product-allocation", label: "ProductAllocationQueue", icon: "products" }]} activeEntryId={activeEntryId} completedEntryIds={["product-packaging"]} onNavigate={entry => setActiveEntryId(entry.id)} labels={{ navigation: "OpsCards feature navigation", modules: "Feature modules", quickLinks: "In this feature", completed: "Reviewed" }} />;
}

const sampleGridViews: SuperDataGridView[] = [
  { id: "outerwear", name: "Outerwear", filterModel: { items: [{ id: "category", field: "category", operator: "contains", value: "Outerwear" }], logicOperator: GridLogicOperator.And } },
  { id: "standard-tax", name: "Standard tax", filterModel: { items: [{ id: "tax", field: "taxCategory", operator: "equals", value: "Standard" }], logicOperator: GridLogicOperator.And } },
];

function GridViewsPanelPreview(): JSX.Element {
  const [views, setViews] = useState(sampleGridViews);
  const [selected, setSelected] = useState<string | null>(null);
  return <div style={{ width: 280, height: 430, border: "1px solid #dce8df", borderRadius: 14, overflow: "hidden" }}>
    <GridViewsPanel labels={tableGridLabels.savedViews} views={views} selectedViewId={selected} showAllView
      onSelect={view => setSelected(view?.id ?? null)}
      onAdd={() => setViews(current => [...current, { id: `view-${Date.now()}`, name: "New view", filterModel: { items: [] } }])}
      onEdit={view => setViews(current => current.map(item => item.id === view.id ? { ...item, name: `${item.name} (edited)` } : item))}
      onDelete={view => { setViews(current => current.filter(item => item.id !== view.id)); if (selected === view.id) setSelected(null); }} />
  </div>;
}

const modalBarProps: ProductModalTopNavigationBarProps = {
  title: "Product mappings",
  subtitle: "Map supplier items to your product catalog",
  count: 12,
  labels: { close: "Close product mappings", countTemplate: "{count} products" },
};

function ProductModalPreview(): JSX.Element {
  return <div style={{ width: "100%", maxWidth: 780 }}><ProductModalTopNavigationBar {...modalBarProps} onClose={() => console.log("Close product modal")} /></div>;
}

const components: ComponentDoc[] = [
  {
    id: "ultimate-company-sidebar-navigation", name: "UltimateCompanySidebarNavigation", category: "Navigation",
    description: "Configurable dashboard navigation inspired by Ultimate Company, with a brand header, grouped routes, counts, footer links, active state, and a collapsible rail.",
    tags: ["Navigation", "Sidebar", "Ultimate Company", "Dashboard"],
    props: [
      { name: "brand", type: "{ name: string; mark?: string; logoUrl?: string }", required: true, description: "Brand title and optional logo image or text mark shown in the sidebar header." },
      { name: "sections", type: "NavigationSection[]", required: true, description: "Ordered navigation groups and entries. Each entry supplies its id, label, optional icon key, count, badge, and disabled state." },
      { name: "labels", type: "{ navigation; collapse; expand; brandMarkAlt }", required: true, description: "Accessible navigation and collapse labels plus logo alt text." },
      { name: "activeEntryId", type: "string", required: false, description: "Controlled active route. When omitted, the component keeps the selected route internally." },
      { name: "collapsed", type: "boolean", required: false, description: "Controlled compact-rail state. If omitted, the collapse button manages this state internally." },
      { name: "footerEntries", type: "NavigationEntry[]", required: false, description: "Optional secondary routes rendered in a separate footer group." },
      { name: "onNavigate", type: "(entry: NavigationEntry) => void", required: false, description: "Receives the selected navigation entry for host routing." },
      { name: "onCollapsedChange", type: "(collapsed: boolean) => void", required: false, description: "Notifies the host when the sidebar rail changes size." },
      { name: "theme", type: "NavigationTheme", required: false, description: "Overrides accent, active background, text, muted, border, and surface colors." },
    ],
    dataSchema: { name: "NavigationSection", description: "The sidebar structure is entirely caller-supplied.", typescriptInterface: "interface NavigationEntry { id: string; label: string; icon?: string; count?: string | number; badge?: string; disabled?: boolean }\ninterface NavigationSection { id: string; label?: string; entries: NavigationEntry[] }", fields: [
      { name: "id", type: "string", required: true, description: "Stable navigation identity used for selection." },
      { name: "label", type: "string", required: true, description: "Visible group or route label." },
      { name: "entries", type: "NavigationEntry[]", required: true, description: "Ordered entries within a group." },
    ] },
    code: `import React, { useState } from "react";
import { UltimateCompanySidebarNavigation, type NavigationSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const sections: NavigationSection[] = ${JSON.stringify(ultimateSections, null, 2)};

export default function SidebarExample() {
  const [activeEntryId, setActiveEntryId] = useState("overview");
  return <UltimateCompanySidebarNavigation
    brand={{ name: "Ultimate Company", mark: "U" }}
    sections={sections}
    footerEntries={[{ id: "settings", label: "Settings", icon: "settings" }, { id: "help", label: "Help center", icon: "help" }]}
    activeEntryId={activeEntryId}
    onNavigate={(entry) => setActiveEntryId(entry.id)}
    labels={{ navigation: "Main navigation", collapse: "Collapse sidebar", expand: "Expand sidebar", brandMarkAlt: "Ultimate Company mark" }}
  />;
}`,
    render: () => <UltimateSidebarPreview />,
  },
  {
    id: "email-template-sidebar-navigation", name: "EmailTemplateSidebarNavigation", category: "Navigation",
    description: "Grouped template-library navigation inspired by Ultimate Company's email template workspace, with caller-provided sections, live local search, active selection, and count badges.",
    tags: ["Navigation", "Email", "Templates", "Sidebar"],
    props: [
      { name: "title", type: "string", required: true, description: "Sidebar heading supplied by the host." },
      { name: "sections", type: "NavigationSection[]", required: true, description: "Ordered groups and template entries to display." },
      { name: "labels", type: "{ navigation; searchPlaceholder; searchAriaLabel; emptySearch; clearSearch }", required: true, description: "All visible and accessible navigation search copy." },
      { name: "activeEntryId", type: "string", required: false, description: "Controls which template is highlighted; selection is internal when omitted." },
      { name: "searchValue / onSearchChange", type: "string / (value: string) => void", required: false, description: "Provide both to control the search query. Without searchValue, local search state is used." },
      { name: "onNavigate", type: "(entry: NavigationEntry) => void", required: false, description: "Receives the chosen template entry." },
      { name: "theme", type: "NavigationTheme", required: false, description: "Overrides accent, active background, text, muted, border, and surface colors." },
    ],
    code: `import React, { useState } from "react";
import { EmailTemplateSidebarNavigation, type NavigationSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const sections: NavigationSection[] = ${JSON.stringify(emailSections, null, 2)};

export default function TemplateNavigationExample() {
  const [activeEntryId, setActiveEntryId] = useState("welcome");
  return <EmailTemplateSidebarNavigation
    title="Template library" sections={sections} activeEntryId={activeEntryId}
    onNavigate={(entry) => setActiveEntryId(entry.id)}
    labels={{ navigation: "Email template navigation", searchPlaceholder: "Search templates", searchAriaLabel: "Search email templates", emptySearch: "No templates match this search.", clearSearch: "Clear search" }}
  />;
}`,
    render: () => <EmailSidebarPreview />,
  },
  {
    id: "opscards-sidebar-navigation", name: "OpsCardsSidebarNavigation", category: "Navigation",
    description: "A reusable OpsCards feature sidebar with active module styling, item counts, completion marks, and an optional quick-jump list.",
    tags: ["Navigation", "Sidebar", "OpsCards", "Feature Modules"],
    props: [
      { name: "title", type: "string", required: true, description: "Sidebar workspace or product title." },
      { name: "sections", type: "NavigationSection[]", required: true, description: "Ordered feature groups and their navigation entries." },
      { name: "labels", type: "{ navigation; modules; quickLinks; completed }", required: true, description: "Visible section headings and accessible navigation label." },
      { name: "activeEntryId", type: "string", required: false, description: "Active item id; selection is locally managed when omitted." },
      { name: "completedEntryIds", type: "string[]", required: false, description: "Entry ids that should display the green completion indicator." },
      { name: "quickLinks", type: "NavigationEntry[]", required: false, description: "Optional lower sidebar list for links inside the selected feature." },
      { name: "onNavigate", type: "(entry: NavigationEntry) => void", required: false, description: "Receives the clicked item for host-controlled navigation." },
      { name: "theme", type: "NavigationTheme", required: false, description: "Overrides accent, active background, text, muted, border, and surface colors." },
    ],
    code: `import React, { useState } from "react";
import { OpsCardsSidebarNavigation, type NavigationSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const sections: NavigationSection[] = ${JSON.stringify(opsSections, null, 2)};

export default function OpsCardsSidebarExample() {
  const [activeEntryId, setActiveEntryId] = useState("order-fulfillment");
  return <OpsCardsSidebarNavigation
    title="OpsCards" sections={sections} activeEntryId={activeEntryId}
    completedEntryIds={["product-packaging"]}
    quickLinks={[{ id: "review-thread", label: "ReviewThread", icon: "chat" }, { id: "product-allocation", label: "ProductAllocationQueue", icon: "products" }]}
    onNavigate={(entry) => setActiveEntryId(entry.id)}
    labels={{ navigation: "OpsCards feature navigation", modules: "Feature modules", quickLinks: "In this feature", completed: "Reviewed" }}
  />;
}`,
    render: () => <OpsSidebarPreview />,
  },
  {
    id: "product-modal-top-navigation-bar", name: "ProductModalTopNavigationBar", category: "Navigation",
    description: "A compact product-modal header with a configurable title, context line, item count, leading icon, and close action.",
    tags: ["Navigation", "Product Modal", "Header"],
    props: [
      { name: "title", type: "string", required: true, description: "Modal title supplied by the parent view." },
      { name: "labels", type: "{ close; countTemplate }", required: true, description: "Accessible close action and optional count text template; countTemplate accepts {count}." },
      { name: "count", type: "string | number", required: false, description: "Optional item count rendered as a compact chip." },
      { name: "subtitle", type: "string", required: false, description: "Optional contextual description below the title." },
      { name: "icon", type: "ReactNode", required: false, description: "Optional caller-supplied leading icon; a product glyph is shown when omitted." },
      { name: "onClose", type: "() => void", required: false, description: "Close action supplied by the parent modal." },
      { name: "theme", type: "NavigationTheme", required: false, description: "Overrides accent, text, muted, border, and surface colors." },
    ],
    code: `import React from "react";
import { ProductModalTopNavigationBar } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductModalHeaderExample() {
  return <div style={{ width: "100%", maxWidth: 780 }}><ProductModalTopNavigationBar
    title="Product mappings" subtitle="Map supplier items to your product catalog" count={12}
    labels={{ close: "Close product mappings", countTemplate: "{count} products" }}
    onClose={() => console.log("Close product modal")}
  /></div>;
}`,
    render: () => <ProductModalPreview />,
  },
  {
    id: "grid-views-panel", name: "GridViewsPanel", category: "Navigation",
    description: "Reusable saved-views sidebar for selecting, adding, editing, and deleting caller-owned grid views.",
    tags: ["Navigation", "Grid", "Saved views"],
    props: [
      { name: "labels", type: "SuperDataGridLabels['savedViews']", required: true, description: "All panel headings, empty-state copy, and accessible action labels." },
      { name: "views", type: "readonly SuperDataGridView[]", required: true, description: "Caller-owned view names, notes, and filter models." },
      { name: "selectedViewId", type: "string | null", required: true, description: "Selected view ID; null selects all rows." },
      { name: "showAllView", type: "boolean", required: false, default: "true", description: "Show or hide the all-rows entry." },
      { name: "onSelect / onAdd / onEdit / onDelete", type: "callbacks", required: true, description: "Host callbacks for choosing and managing saved views." },
      { name: "canAdd / canEdit / canDelete", type: "boolean", required: false, default: "true", description: "Show or hide each management action." },
      { name: "accentColor", type: "string", required: false, default: "#087d70", description: "Panel accent color." },
    ],
    code: `import React, { useState } from "react";
import { GridViewsPanel, type SuperDataGridView } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels = ${JSON.stringify(tableGridLabels.savedViews, null, 2)};
const initialViews: SuperDataGridView[] = ${JSON.stringify(sampleGridViews, null, 2)};
export default function GridViewsExample() {
  const [views, setViews] = useState(initialViews);
  const [selected, setSelected] = useState<string | null>(null);
  return <div style={{ width: 280, height: 430, border: "1px solid #dce8df", borderRadius: 14, overflow: "hidden" }}>
    <GridViewsPanel labels={labels} views={views} selectedViewId={selected} showAllView
      onSelect={view => setSelected(view?.id ?? null)}
      onAdd={() => setViews(current => [...current, { id: String(Date.now()), name: "New view", filterModel: { items: [] } }])}
      onEdit={view => setViews(current => current.map(item => item.id === view.id ? { ...item, name: item.name + " (edited)" } : item))}
      onDelete={view => { setViews(current => current.filter(item => item.id !== view.id)); if (selected === view.id) setSelected(null); }} />
  </div>;
}`,
    render: () => <GridViewsPanelPreview />,
  },
];

export const navigationComponents = components;
export const navigationCategory: FeatureGroup = {
  id: "Navigation", name: "Navigation", icon: "navigation", badge: `${components.length} Components`,
  description: "Reusable application sidebars and modal navigation patterns.", components,
};

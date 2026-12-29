import { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { propDrivenComponentCode } from "../propDrivenComponentCode";
import {
  DEFAULT_SUPER_DATA_GRID_LABELS as tableGridLabels,
  GridViewsPanel,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { GridLogicOperator } from "@mui/x-data-grid";
import { makeMcpGuide } from "../mcpGuides";
import OpsCardNavigationExample from "./components/OpsCardNavigationExample";
import opsCardNavigationCode from "./components/OpsCardNavigationExample.tsx?raw";
import { opsCardNavigationProps } from "./data/opscardnavigation-data";
import EmailTemplateSidebarNavigationExample from "./components/EmailTemplateSidebarNavigationExample";
import emailTemplateSidebarNavigationCode from "./components/EmailTemplateSidebarNavigationExample.tsx?raw";
import { emailTemplateSidebarData } from "./data/emailtemplatesidebarnavigation-data";
import OpsCardFeatureSidebarExample from "./components/OpsCardFeatureSidebarExample";
import opsCardFeatureSidebarCode from "./components/OpsCardFeatureSidebarExample.tsx?raw";
import { opsCardFeatureSidebarDataPreview } from "./data/opscard-feature-sidebar-data";
import WebsiteProjectSidebarNavigationExample from "./components/WebsiteProjectSidebarNavigationExample";
import websiteProjectSidebarNavigationCode from "./components/WebsiteProjectSidebarNavigationExample.tsx?raw";
import { initialWebTemplateData } from "../EmailReceiptTemplates/data/web-template-data";
import HorizontalTabsNavigationExample from "./components/HorizontalTabsNavigationExample";
import horizontalTabsNavigationCode from "./components/HorizontalTabsNavigationExample.tsx?raw";
import { horizontalTabsNavigationData } from "./data/horizontal-tabs-navigation-data";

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
      onAdd={() => undefined}
      onEdit={() => undefined}
      onRenameView={(view, name) => setViews(current => current.map(item => item.id === view.id ? { ...item, name } : item))}
      onDelete={view => { setViews(current => current.filter(item => item.id !== view.id)); if (selected === view.id) setSelected(null); }} />
  </div>;
}

export const emailReceiptTemplateComponent: ComponentDoc = {
  id: "email-template-sidebar-navigation",
  name: "EmailTemplateSidebarNavigation",
  category: "Navigation",
  description: "A compact, grouped email and receipt template library with selection and a scrollable list.",
  tags: ["Email", "Receipt", "Templates"],
  props: [
    { name: "data", type: "EmailTemplateSidebarNavigationData", required: true, description: "Template groups with IDs and display labels." },
    { name: "labels", type: "{ title; navigation; empty }", required: true, description: "Library heading, accessible navigation label, and empty message." },
    { name: "selectedId", type: "string", required: true, description: "Selected template ID." },
    { name: "onSelect", type: "(id: string) => void", required: true, description: "Called when a template is selected." },
    { name: "disabled", type: "boolean", required: false, description: "Disables template selection." },
    { name: "maxHeight", type: "number | string", required: false, default: "min(68vh, 640px)", description: "Maximum height of the scrollable template list." },
  ],
  dataSchema: { name: "EmailTemplateSidebarNavigationData", description: "Caller-provided template groups.", typescriptInterface: "interface EmailTemplateSidebarNavigationData { groups: Array<{ id: string; label: string; templates: Array<{ id: string; label: string }> }> }", fields: [
    { name: "groups", type: "TemplateGroup[]", required: true, description: "Ordered groups of templates." },
  ] },
  dataPreview: emailTemplateSidebarData,
  code: emailTemplateSidebarNavigationCode,
  render: () => <EmailTemplateSidebarNavigationExample />,
};

const components: ComponentDoc[] = [
  emailReceiptTemplateComponent,
  {
    id: "horizontal-tabs-navigation",
    name: "HorizontalTabsNavigation",
    category: "Navigation",
    description: "Responsive horizontal section tabs with caller-supplied icons and counts, a Company Settings style active state, and keyboard navigation.",
    tags: ["Navigation", "Tabs", "Company settings"],
    props: [
      { name: "tabs", type: "readonly HorizontalTabsNavigationItem[]", required: true, description: "Ordered tabs with an ID, label, optional icon and badge, and optional disabled state." },
      { name: "ariaLabel", type: "string", required: true, description: "Accessible name for the tab list." },
      { name: "selectedId", type: "string | null", required: true, description: "ID of the active tab, controlled by the host." },
      { name: "onSelect", type: "(id: string) => void", required: true, description: "Called when a tab is clicked or selected with the keyboard." },
      { name: "testId", type: "string", required: false, default: "horizontal-tabs-navigation", description: "Prefix for tab data-testid attributes." },
    ],
    dataSchema: {
      name: "HorizontalTabsNavigationItem",
      description: "Tab labels, icons, badges, and disabled states are supplied by the host application.",
      typescriptInterface: "interface HorizontalTabsNavigationItem { id: string; label: string; icon?: ReactNode; badge?: string | number; disabled?: boolean }",
      fields: [
        { name: "id", type: "string", required: true, description: "Stable tab identity." },
        { name: "label", type: "string", required: true, description: "Visible tab text." },
        { name: "icon", type: "ReactNode", required: false, description: "Optional caller-provided icon." },
        { name: "badge", type: "string | number", required: false, description: "Optional count or status badge." },
        { name: "disabled", type: "boolean", required: false, description: "Prevents selection when true." },
      ],
    },
    dataPreview: {
      tabs: horizontalTabsNavigationData,
      ariaLabel: "Company settings",
      selectedId: "profile",
    },
    code: horizontalTabsNavigationCode,
    render: () => <HorizontalTabsNavigationExample />,
  },
  {
    id: "website-project-sidebar-navigation",
    name: "WebsiteProjectEditor Sidebar",
    category: "Navigation",
    description: "The file explorer from WebsiteProjectEditor, including project actions, file selection, and project statistics.",
    tags: ["Website project", "File explorer", "Sidebar", "Navigation"],
    props: [
      { name: "value", type: "WebsiteProject", required: true, description: "Project folders and files shown in the editor's explorer." },
      { name: "onChange", type: "(project: WebsiteProject) => void", required: true, description: "Receives project changes from file and folder actions." },
      { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables project editing." },
    ],
    dataSchema: {
      name: "WebsiteProject",
      description: "Website project passed to WebsiteProjectEditor.",
      typescriptInterface: "interface WebsiteProject { folders: string[]; files: WebsiteProjectFile[] }",
      fields: [
        { name: "folders", type: "readonly string[]", required: true, description: "Project folder paths. Parent folders are inferred from nested paths." },
        { name: "files", type: "WebsiteProjectFile[]", required: true, description: "Project files including their paths and contents." },
      ],
    },
    dataPreview: {
      value: initialWebTemplateData.websiteProject,
    },
    code: websiteProjectSidebarNavigationCode,
    render: () => <WebsiteProjectSidebarNavigationExample />,
  },
  {
    id: "opscard-feature-sidebar",
    name: "OpsCardFeatureSidebar",
    category: "Navigation",
    description: "The OpsCards example sidebar with grouped feature links, review markers, counts, active state, and component quick links.",
    tags: ["Navigation", "Sidebar", "Feature modules", "Quick links"],
    props: [
      { name: "sections", type: "readonly OpsCardFeatureSidebarSection[]", required: true, description: "Caller-defined section headings and their ordered navigation entries." },
      { name: "introduction", type: "OpsCardFeatureSidebarEntry", required: false, description: "Optional standalone introduction destination above the feature groups." },
      { name: "activeEntryId", type: "string | null", required: false, description: "Controlled active route. Pass null to clear the active state while searching." },
      { name: "quickLinks", type: "readonly OpsCardFeatureSidebarLink[]", required: false, description: "Optional component links shown below the feature groups." },
      { name: "labels", type: "OpsCardFeatureSidebarProps['labels']", required: true, description: "Navigation accessibility label and the section and quick-link headings." },
      { name: "maxHeight", type: "number | string", required: false, default: "min(78vh, 900px)", description: "Maximum sidebar height before its contents scroll." },
      { name: "onNavigate / onQuickLinkNavigate", type: "callbacks", required: false, description: "Host callbacks for feature selection and component quick links." },
    ],
    dataSchema: {
      name: "OpsCardFeatureSidebarSection",
      description: "All labels, counts, reviewed states, and icon nodes come from the host application.",
      typescriptInterface: "interface OpsCardFeatureSidebarEntry { id: string; label: string; icon?: ReactNode; count?: string | number; reviewed?: boolean; disabled?: boolean }\ninterface OpsCardFeatureSidebarSection { id: string; label: string; entries: readonly OpsCardFeatureSidebarEntry[] }\ninterface OpsCardFeatureSidebarLink { id: string; label: string }",
      fields: [
        { name: "id", type: "string", required: true, description: "Stable section or route identity." },
        { name: "label", type: "string", required: true, description: "Visible section, route, or component label." },
        { name: "icon", type: "ReactNode", required: false, description: "Optional caller-provided route icon." },
        { name: "count", type: "string | number", required: false, description: "Optional count badge on a route." },
        { name: "reviewed", type: "boolean", required: false, description: "Shows the green reviewed marker when true." },
        { name: "entries", type: "readonly OpsCardFeatureSidebarEntry[]", required: true, description: "Ordered routes in this navigation section." },
      ],
    },
    dataPreview: opsCardFeatureSidebarDataPreview,
    code: opsCardFeatureSidebarCode,
    render: () => <OpsCardFeatureSidebarExample />,
  },
  {
    id: "ops-card-navigation", name: "OpsCardNavigation", category: "Navigation",
    description: "Application navigation with a top bar, collapsible sidebar, grouped destinations, and page content.",
    tags: ["Navigation", "Sidebar", "Toolbar", "Dashboard"],
    props: [
      { name: "brand", type: "{ name: string; mark?: string; logoUrl?: string }", required: true, description: "Brand title and optional logo image or text mark shown in the top bar." },
      { name: "sections", type: "NavigationSection[]", required: true, description: "Ordered navigation groups and entries. Each entry supplies its id, label, optional icon key, count, badge, and disabled state." },
      { name: "labels", type: "{ navigation; collapse; expand; brandMarkAlt }", required: true, description: "Accessible navigation and collapse labels plus logo alt text." },
      { name: "activeEntryId", type: "string", required: false, description: "Controlled active route. When omitted, the component keeps the selected route internally." },
      { name: "sidebarMaxHeight", type: "number | string", required: false, default: "min(70vh, 640px)", description: "Maximum sidebar height before the navigation list scrolls." },
      { name: "collapsed", type: "boolean", required: false, description: "Controlled compact-rail state. If omitted, the collapse button manages this state internally." },
      { name: "footerEntries", type: "NavigationEntry[]", required: false, description: "Optional secondary routes rendered in a separate footer group." },
      { name: "onNavigate", type: "(entry: NavigationEntry) => void", required: false, description: "Receives the selected navigation entry for host routing." },
      { name: "onCollapsedChange", type: "(collapsed: boolean) => void", required: false, description: "Notifies the host when the sidebar rail changes size." },
      { name: "topBar", type: "OpsCardNavigationBarOptions", required: false, description: "Toolbar actions, account menu, icon overrides, and callbacks." },
      { name: "children", type: "ReactNode", required: false, description: "Content displayed alongside the sidebar." },
      { name: "theme", type: "NavigationTheme", required: false, description: "Overrides accent, active background, text, muted, border, and surface colors." },
    ],
    dataSchema: { name: "NavigationSection", description: "The sidebar structure is entirely caller-supplied.", typescriptInterface: "interface NavigationEntry { id: string; label: string; icon?: string; count?: string | number; badge?: string; disabled?: boolean }\ninterface NavigationSection { id: string; label?: string; entries: NavigationEntry[] }", fields: [
      { name: "id", type: "string", required: true, description: "Stable navigation identity used for selection." },
      { name: "label", type: "string", required: true, description: "Visible group or route label." },
      { name: "entries", type: "NavigationEntry[]", required: true, description: "Ordered entries within a group." },
    ] },
    dataPreview: opsCardNavigationProps,
    code: opsCardNavigationCode,
    render: () => <OpsCardNavigationExample />,
  },
  {
    id: "grid-views-panel", name: "GridViewsPanel", category: "Navigation",
    description: "Reusable saved-views sidebar. When inline create or rename callbacks are supplied, Add opens a name field and Edit changes the selected title into a textbox; saving delegates changes to the host.",
    tags: ["Navigation", "Grid", "Saved views"],
    props: [
      { name: "labels", type: "SuperDataGridLabels['savedViews']", required: true, description: "All panel headings, empty-state copy, and accessible action labels." },
      { name: "views", type: "readonly SuperDataGridView[]", required: true, description: "Caller-owned view names, notes, and filter models." },
      { name: "selectedViewId", type: "string | null", required: true, description: "Selected view ID; null selects all rows." },
      { name: "showAllView", type: "boolean", required: false, default: "true", description: "Show or hide the all-rows entry." },
      { name: "onSelect / onAdd / onEdit / onDelete", type: "callbacks", required: true, description: "Host callbacks for choosing, adding, editing, and deleting saved views. onAdd and onEdit remain the modal fallback." },
      { name: "onCreateView", type: "(name: string) => void", required: false, description: "When supplied, Add opens an inline textbox and calls this only after the host saves the entered name." },
      { name: "onRenameView", type: "(view, name: string) => void", required: false, description: "When supplied, Edit replaces the saved view title with an inline textbox and calls this after Save." },
      { name: "canAdd / canEdit / canDelete", type: "boolean", required: false, default: "true", description: "Show or hide each management action." },
      { name: "accentColor", type: "string", required: false, default: "#087d70", description: "Panel accent color." },
    ],
    dataPreview: { labels: tableGridLabels.savedViews, views: sampleGridViews, selectedViewId: null, showAllView: true },
    code: propDrivenComponentCode("GridViewsPanel"),
    render: () => <GridViewsPanelPreview />,
  },
];

export const navigationComponents = components;
export const navigationCategory: FeatureGroup = {
  id: "Navigation", name: "Navigation", icon: "navigation", badge: `${components.length} Components`,
  description: "Reusable application sidebars and modal navigation patterns.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "navigation",
    "opscards-navigation",
    "Navigation covers all six reusable navigation components: feature navigation, email template navigation, horizontal tabs, website project sidebars, application navigation, and saved grid views. Connect Claude or another AI client to this tab only (--scope navigation) or the entire OpsCards project (--scope all).",
    [
      "get_module_overview",
      "list_navigation_components",
      "get_navigation_component_info",
      "search_navigation_components",
      "list_feature_modules",
      "list_all_mcp_servers",
    ],
  ),
  components,
};

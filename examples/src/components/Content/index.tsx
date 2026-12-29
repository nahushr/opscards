import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";
import { storefrontTemplateCardApiDoc } from "../Customer/apiDoc/storefronttemplatecard-api";
import { storefrontTemplateItems } from "../Customer/data/storefronttemplatecard-data";
import StorefrontTemplateCardExample from "../Customer/components/StorefrontTemplateCardExample";
import storefrontTemplateCardCode from "../Customer/components/StorefrontTemplateCardExample.tsx?raw";
import StorefrontFooterExample from "./components/StorefrontFooterExample";
import storefrontFooterCode from "./components/StorefrontFooterExample.tsx?raw";
import { storefrontFooterProps } from "./data";
import WebsiteProjectEditorExample from "./components/WebsiteProjectEditorExample";
import websiteProjectEditorCode from "./components/WebsiteProjectEditorExample.tsx?raw";
import { webTemplateEditorComponent } from "../EmailReceiptTemplates";
import { initialWebTemplateData } from "../EmailReceiptTemplates/data/web-template-data";

export const contentComponents: ComponentDoc[] = [
  {
    ...storefrontTemplateCardApiDoc,
    category: "Content",
    dataPreview: { items: storefrontTemplateItems },
    code: storefrontTemplateCardCode,
    render: () => <StorefrontTemplateCardExample />,
  },
  {
    id: "storefront-footer",
    name: "StorefrontFooter",
    category: "Content",
    description: "Professional responsive storefront footer with configurable brand content, navigation sections, trust badges, and color styling.",
    tags: ["Storefront Footer", "Dynamic Sections", "Branding"],
    props: [
      { name: "sections", type: "StorefrontFooterSection[]", required: false, description: "Footer columns are prop-driven: each section accepts a title, description, links with href or onPress handlers, and an optional backgroundColor." },
      { name: "brandName", type: "string", required: false, description: "Store name override. Defaults to the name in branding or the provided domain." },
      { name: "brandDescription", type: "string", required: false, description: "Optional brand description shown alongside the store name or logo." },
      { name: "brandLogoUrl", type: "string", required: false, description: "Optional logo URL override for the storefront brand." },
      { name: "brandHref", type: "string", required: false, description: "Optional safe destination for the brand logo or name." },
      { name: "trustItems", type: "StorefrontFooterTrustItem[]", required: false, description: "Optional trust and service badges." },
      { name: "copyrightText", type: "string", required: false, description: "Optional copyright line." },
      { name: "poweredBy", type: "StorefrontFooterLink", required: false, description: "Optional linked attribution in the bottom bar." },
      { name: "backgroundColor / sectionBackgroundColor", type: "string", required: false, description: "Set the overall footer background and navigation section card background." },
      { name: "borderColor / headingColor / textColor / mutedTextColor", type: "string", required: false, description: "Customize dividers, section headings, body copy, and copyright colors." },
      { name: "linkColor / trustItemBackgroundColor", type: "string", required: false, description: "Customize navigation link and trust badge colors." },
      { name: "themeColor", type: "string", required: false, description: "Fallback accent color. Defaults to storefront branding or OpsCards teal." },
      { name: "contentMaxWidth", type: "number", required: false, description: "Maximum width for the centered footer content." },
      { name: "styles", type: "StorefrontStyles", required: false, description: "Optional style overrides; the component includes responsive default styling." },
    ],
    dataPreview: storefrontFooterProps,
    code: storefrontFooterCode,
    render: () => <StorefrontFooterExample />,
  },
  webTemplateEditorComponent,
  {
    id: "website-project-editor",
    name: "WebsiteProjectEditor",
    category: "Content",
    description: "Standalone emerald-themed storefront file explorer, code editor, and live HTML preview without any outer card border or redundant header.",
    tags: ["Website Project", "Code Editor", "Live Preview", "Storefront"],
    props: [
      { name: "value", type: "WebsiteProject", required: true, description: "Current folders and files in the storefront project." },
      { name: "onChange", type: "(next: WebsiteProject) => void", required: true, description: "Called whenever files or folders are created, edited, renamed, or deleted." },
      { name: "previewValues", type: "Record<string, string>", required: false, description: "Template merge values injected into the live preview iframe." },
      { name: "disabled", type: "boolean", required: false, description: "Disables editing and file actions when true." },
    ],
    dataPreview: { value: initialWebTemplateData.websiteProject, previewValues: initialWebTemplateData.previewValues },
    code: websiteProjectEditorCode,
    render: () => <WebsiteProjectEditorExample />,
  },
];

export const contentCategory: FeatureGroup = {
  id: "Content",
  name: "Content & Storefront",
  icon: "layout",
  badge: `${contentComponents.length} Cards`,
  description: "Storefront templates, address books, and storefront footers.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "content-storefront",
    "opscards-content-storefront",
    "Content & Storefront covers storefront template summaries, responsive storefront footers, the AddEditWebTemplate form, and the website project editor with live preview. Connect Claude or another AI client to this tab only (--scope content-storefront) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: contentComponents,
};

import type { ComponentDoc, FeatureGroup } from "../../types";
import { storefrontTemplateCardApiDoc } from "../Customer/apiDoc/storefronttemplatecard-api";
import { storefrontTemplateCardProps } from "../Customer/data/legacy-data";
import StorefrontTemplateCardExample from "../Customer/components/StorefrontTemplateCardExample";
import storefrontTemplateCardCode from "../Customer/components/StorefrontTemplateCardExample.tsx?raw";
import { storefrontAddressBookCardApiDoc } from "../User/apiDoc/storefrontaddressbookcard-api";
import { storefrontAddressBookCardProps } from "../User/data";
import StorefrontAddressBookCardExample from "../User/components/StorefrontAddressBookCardExample";
import storefrontAddressBookCardCode from "../User/components/StorefrontAddressBookCardExample.tsx?raw";
import StorefrontFooterExample from "./components/StorefrontFooterExample";
import storefrontFooterCode from "./components/StorefrontFooterExample.tsx?raw";
import { storefrontFooterProps } from "./data";
import { webTemplateEditorComponent } from "../EmailReceiptTemplates";

export const contentComponents: ComponentDoc[] = [
  {
    ...storefrontTemplateCardApiDoc,
    category: "Content",
    dataPreview: { ...storefrontTemplateCardProps },
    code: storefrontTemplateCardCode,
    render: () => <StorefrontTemplateCardExample />,
  },
  {
    ...storefrontAddressBookCardApiDoc,
    category: "Content",
    dataPreview: { ...storefrontAddressBookCardProps },
    code: storefrontAddressBookCardCode,
    render: () => <StorefrontAddressBookCardExample />,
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
];

export const contentCategory: FeatureGroup = {
  id: "Content",
  name: "Content & Storefront",
  icon: "layout",
  badge: `${contentComponents.length} Cards`,
  description: "Storefront templates, address books, and storefront footers.",
  components: contentComponents,
};

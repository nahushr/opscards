import type { ComponentDoc } from "../../../types";

export const storefrontTemplateCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-template-card",
  name: "StorefrontTemplateCard",
  description: "Storefront identity card with a configurable icon, linked website, status chip, and PolyForm action buttons.",
  tags: ["Storefront", "Web Templates", "Website", "Actions"],
  props: [
    { name: "data", type: "StorefrontTemplateCardData", required: true, description: "Template title, website, optional status, leading icon, and row actions." },
    { name: "data.statusColor / data.statusOnClick", type: "string / MouseEventHandler", required: false, description: "Customize the status chip color and optional status action." },
    { name: "data.actions", type: "GridActionDefinition[]", required: false, description: "Optional icon actions rendered with PolyForm buttons." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "StorefrontTemplateCardProps",
    description: "Storefront template summary card contract.",
    typescriptInterface: `export interface StorefrontTemplateCardProps {
  data: StorefrontTemplateCardData;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "data.title / website", type: "string", required: true, description: "Storefront template title and live URL." },
    ],
  },
};

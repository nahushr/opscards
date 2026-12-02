import type { ComponentDoc } from "../../../types";

export const clientCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "client-card",
  name: "ClientCard",
  description: "Responsive client account cards with optional client logos, location, account details, performance metrics, and built-in default labels.",
  tags: ["CRM", "Client Account", "B2B Accounts"],
  props: [
    { name: "data", type: "ClientCardData | readonly ClientCardData[]", required: true, description: "One client record or a list of client records. Each record can provide a logoUrl." },
    { name: "labels", type: "Partial<ClientCardLabels>", required: false, description: "Optional overrides for workspace action text and selected-state accessibility templates." },
    { name: "onClick / onHover", type: "(data: ClientCardData) => void", required: false, description: "Card interaction callbacks." },
    { name: "selectedClientId / selected / compact", type: "string / boolean", required: false, description: "Selection highlight and compact picker sizing." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "ClientCardProps",
    description: "Client account summary card payload.",
    typescriptInterface: `export type ClientCardProps = Omit<OpsCardProps<ClientCardData>, "data"> & {
  data: ClientCardData | readonly ClientCardData[];
  labels?: Partial<ClientCardLabels>;
  selectedClientId?: string;
  compact?: boolean;
  testId?: string;
};`,
    fields: [
      { name: "data.name / clientCode / industry / metrics", type: "string / array", required: false, description: "Account identity and KPI metrics." },
    ],
  },
};

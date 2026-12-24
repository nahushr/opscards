import type { ComponentDoc, FeatureGroup } from "../../types";
import DeveloperDocsExample from "./components/DeveloperDocsExample";
import developerDocsCode from "./components/DeveloperDocsExample.tsx?raw";
import DeveloperDocsEndpointCardExample from "./components/DeveloperDocsEndpointCardExample";
import developerDocsEndpointCardCode from "./components/DeveloperDocsEndpointCardExample.tsx?raw";
import DeveloperDocsFieldTableExample from "./components/DeveloperDocsFieldTableExample";
import developerDocsFieldTableCode from "./components/DeveloperDocsFieldTableExample.tsx?raw";
import DeveloperDocsCodeBlockExample from "./components/DeveloperDocsCodeBlockExample";
import developerDocsCodeBlockCode from "./components/DeveloperDocsCodeBlockExample.tsx?raw";
import {
  developerDocsCodePreview,
  developerDocsDataPreview,
  developerDocsEndpointPreview,
  developerDocsFieldsPreview,
} from "./data/developer-docs-data";

const developerDocsComponent: ComponentDoc = {
  id: "developer-docs",
  name: "DeveloperDocs",
  category: "Developer Docs",
  description: "A searchable API reference with grouped feature navigation, endpoint details, request fields, validation rules, cURL examples, and JSON responses.",
  tags: ["API", "Documentation", "Developer tools", "Search"],
  props: [
    { name: "data", type: "DeveloperDocsData", required: true, description: "Caller supplied navigation groups and API sections." },
    { name: "labels", type: "DeveloperDocsLabels", required: true, description: "All page, endpoint, field table, and code panel copy." },
    { name: "initialSectionId / initialEndpointId", type: "string", required: false, description: "Optional initial selection for the docs browser." },
    { name: "title / description / searchPlaceholder", type: "string", required: false, description: "Page heading and search copy." },
    { name: "onSectionChange", type: "(section) => void", required: false, description: "Called when a documentation section is selected." },
    { name: "onEndpointChange", type: "(endpoint) => void", required: false, description: "Called when an endpoint is selected." },
    { name: "onCopy", type: "(code, label) => void", required: false, description: "Called when an endpoint code sample is copied." },
  ],
  dataSchema: {
    name: "DeveloperDocsData",
    description: "API definitions and all visible documentation copy are host supplied.",
    typescriptInterface: "interface DeveloperDocsData { groups: readonly DeveloperDocsSectionGroup[]; sections: readonly DeveloperDocsSection[] }\ninterface DeveloperDocsSectionGroup { id: string; label: string; sectionIds: readonly string[] }\ninterface DeveloperDocsSection { id: string; label: string; description?: string; endpoints: readonly DeveloperDocsEndpoint[] }\ninterface DeveloperDocsEndpoint { id: string; title: string; summary: string; method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; path: string; auth: 'none' | 'bearer'; feature: string; permission?: string; requestFields?: DeveloperDocsField[]; pathParams?: DeveloperDocsField[]; queryParams?: DeveloperDocsField[]; guardrails?: DeveloperDocsGuardrail[]; curl: string; responseStatus: string; responseBody: string }\ninterface DeveloperDocsLabels { pageEyebrow: string; title: string; description: string; searchPlaceholder: string; endpoint: DeveloperDocsEndpointCardLabels; ... }",
    fields: [
      { name: "groups", type: "DeveloperDocsSectionGroup[]", required: true, description: "Navigation groups and the IDs of their sections." },
      { name: "sections", type: "DeveloperDocsSection[]", required: true, description: "Section descriptions and endpoint collections." },
      { name: "endpoint", type: "DeveloperDocsEndpoint", required: true, description: "Route metadata, auth, request fields, validation, and response examples." },
      { name: "labels", type: "DeveloperDocsLabels", required: true, description: "Localized page and endpoint interface copy." },
    ],
  },
  dataPreview: developerDocsDataPreview,
  code: developerDocsCode,
  render: () => <DeveloperDocsExample />,
};

const components: ComponentDoc[] = [
  developerDocsComponent,
  {
    id: "developer-docs-endpoint-card",
    name: "DeveloperDocsEndpointCard",
    category: "Developer Docs",
    description: "A complete endpoint reference card with route metadata, auth requirements, request fields, guardrails, and code examples.",
    tags: ["API", "Endpoint", "Reference"],
    props: [
      { name: "endpoint", type: "DeveloperDocsEndpoint", required: true, description: "The endpoint and its request and response documentation." },
      { name: "labels", type: "DeveloperDocsEndpointCardLabels", required: true, description: "All status, section, field table, and code panel copy." },
      { name: "onCopy", type: "(code, label) => void", required: false, description: "Called after a cURL or JSON code sample is copied." },
    ],
    dataSchema: { name: "DeveloperDocsEndpoint", description: "One documented API route.", typescriptInterface: "interface DeveloperDocsEndpoint { id: string; title: string; summary: string; method: DeveloperDocsHttpMethod; path: string; auth: 'none' | 'bearer'; feature: string; permission?: string; requestFields?: DeveloperDocsField[]; pathParams?: DeveloperDocsField[]; queryParams?: DeveloperDocsField[]; guardrails?: DeveloperDocsGuardrail[]; curl: string; responseStatus: string; responseBody: string }", fields: [
      { name: "method", type: "DeveloperDocsHttpMethod", required: true, description: "HTTP method displayed on the endpoint route." },
      { name: "path", type: "string", required: true, description: "API route, including path parameters." },
      { name: "requestFields", type: "DeveloperDocsField[]", required: false, description: "Request body fields." },
      { name: "guardrails", type: "DeveloperDocsGuardrail[]", required: false, description: "Validation rules shown with the request." },
      { name: "curl / responseBody", type: "string", required: true, description: "Copyable cURL and JSON examples." },
    ] },
    dataPreview: developerDocsEndpointPreview,
    code: developerDocsEndpointCardCode,
    render: () => <DeveloperDocsEndpointCardExample />,
  },
  {
    id: "developer-docs-field-table",
    name: "DeveloperDocsFieldTable",
    category: "Developer Docs",
    description: "A horizontally scrollable field reference table with types, required state, descriptions, and examples.",
    tags: ["API", "Fields", "Schema"],
    props: [
      { name: "fields", type: "readonly DeveloperDocsField[]", required: true, description: "Documented request, path, or query fields." },
      { name: "labels", type: "DeveloperDocsFieldTableLabels", required: true, description: "Column headings, requirement statuses, and empty state." },
    ],
    dataSchema: { name: "DeveloperDocsField", fields: [
      { name: "name", type: "string", required: true, description: "Field key." },
      { name: "type", type: "string", required: true, description: "Data type or format." },
      { name: "required", type: "boolean", required: true, description: "Whether the endpoint requires this value." },
      { name: "description / example", type: "string", required: true, description: "Purpose and sample value." },
    ] },
    dataPreview: developerDocsFieldsPreview,
    code: developerDocsFieldTableCode,
    render: () => <DeveloperDocsFieldTableExample />,
  },
  {
    id: "developer-docs-code-block",
    name: "DeveloperDocsCodeBlock",
    category: "Developer Docs",
    description: "A labeled, syntax-tagged code panel with a copy action for API requests and responses.",
    tags: ["API", "Code", "Copy"],
    props: [
      { name: "label", type: "string", required: true, description: "Visible code sample label." },
      { name: "code", type: "string", required: true, description: "The code or JSON text to display." },
      { name: "language", type: "string", required: false, default: "text", description: "Language badge shown in the toolbar." },
      { name: "labels", type: "DeveloperDocsCodeBlockLabels", required: true, description: "Copy action label." },
      { name: "onCopy", type: "(code, label) => void", required: false, description: "Called when the user presses Copy." },
    ],
    dataPreview: developerDocsCodePreview,
    code: developerDocsCodeBlockCode,
    render: () => <DeveloperDocsCodeBlockExample />,
  },
];

export const developerDocsCategory: FeatureGroup = {
  id: "DeveloperDocs",
  name: "Developer Docs",
  icon: "developer-docs",
  badge: `${components.length} Components`,
  description: "API documentation, endpoint references, request schemas, and copyable code examples.",
  components,
};

export { developerDocsComponent };
export const developerDocsComponents = components;

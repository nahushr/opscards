import type {
  DeveloperDocsEndpoint,
  DeveloperDocsField,
  DeveloperDocsSection,
  DeveloperDocsSectionGroup,
} from "@simplishelf/opscards";

const authField: DeveloperDocsField = {
  name: "Authorization",
  type: "Bearer token",
  required: true,
  description: "Access token issued after the user signs in.",
  example: "Bearer eyJhbGci…",
};

const productList: DeveloperDocsEndpoint = {
  id: "products-list",
  title: "List products",
  summary: "Returns a paginated list of products available to the authenticated workspace.",
  method: "GET",
  path: "/api/products",
  auth: "bearer",
  feature: "PRODUCTS",
  permission: "ViewProducts",
  queryParams: [
    { name: "page", type: "integer", required: false, description: "One-based page number.", example: "1" },
    { name: "limit", type: "integer", required: false, description: "Maximum number of records to return.", example: "25" },
    { name: "search", type: "string", required: false, description: "Matches product names and SKUs.", example: "trail jacket" },
  ],
  guardrails: [
    { rule: "Page size", detail: "The limit is capped at 100 records per request." },
    { rule: "Workspace scope", detail: "Only products visible to the current workspace are returned." },
  ],
  curl: "curl --request GET \\\n  --url \"https://api.example.com/api/products?page=1&limit=25\" \\\n  --header \"Authorization: Bearer $TOKEN\"",
  responseStatus: "200 OK",
  responseBody: JSON.stringify({
    data: [
      { id: "prd_2048", name: "Alpine Shell Jacket", sku: "ASJ-2048", status: "ACTIVE", price: 189 },
    ],
    pagination: { page: 1, limit: 25, total: 148 },
  }, null, 2),
};

const productCreate: DeveloperDocsEndpoint = {
  id: "products-create",
  title: "Create product",
  summary: "Creates a product and returns its saved record with generated identifiers.",
  method: "POST",
  path: "/api/products",
  auth: "bearer",
  feature: "PRODUCTS",
  permission: "InsertProducts",
  requestFields: [
    { name: "name", type: "string", required: true, description: "Customer-facing product name.", example: "Alpine Shell Jacket" },
    { name: "sku", type: "string", required: true, description: "Unique stock keeping unit within the workspace.", example: "ASJ-2048" },
    { name: "price", type: "number", required: true, description: "Unit price in the selected currency.", example: "189.00" },
    { name: "currency", type: "string", required: false, description: "ISO 4217 currency code. Defaults to the workspace currency.", example: "USD" },
  ],
  guardrails: [
    { rule: "Unique SKU", detail: "A SKU cannot be reused by another active product in this workspace." },
    { rule: "Price", detail: "Price must be zero or greater and use no more than two decimal places." },
  ],
  curl: "curl --request POST \\\n  --url \"https://api.example.com/api/products\" \\\n  --header \"Authorization: Bearer $TOKEN\" \\\n  --header \"Content-Type: application/json\" \\\n  --data '{\"name\":\"Alpine Shell Jacket\",\"sku\":\"ASJ-2048\",\"price\":189,\"currency\":\"USD\"}'",
  responseStatus: "201 Created",
  responseBody: JSON.stringify({ id: "prd_2048", name: "Alpine Shell Jacket", sku: "ASJ-2048", status: "ACTIVE" }, null, 2),
};

const orderDetails: DeveloperDocsEndpoint = {
  id: "orders-details",
  title: "Get order details",
  summary: "Returns the order, its line items, payment state, and fulfillment summary.",
  method: "GET",
  path: "/api/orders/{orderId}",
  auth: "bearer",
  feature: "VIEW_ORDERS",
  permission: "ViewOrders",
  pathParams: [
    { name: "orderId", type: "string", required: true, description: "Stable order identifier.", example: "ord_70129" },
  ],
  curl: "curl --request GET \\\n  --url \"https://api.example.com/api/orders/ord_70129\" \\\n  --header \"Authorization: Bearer $TOKEN\"",
  responseStatus: "200 OK",
  responseBody: JSON.stringify({ id: "ord_70129", status: "PROCESSING", currency: "USD", total: 248, lineItems: [{ sku: "ASJ-2048", quantity: 1 }] }, null, 2),
};

const orderUpdate: DeveloperDocsEndpoint = {
  id: "orders-update",
  title: "Update fulfillment note",
  summary: "Updates editable order fields and records the change in the order activity log.",
  method: "PATCH",
  path: "/api/orders/{orderId}",
  auth: "bearer",
  feature: "MODIFY_ORDERS",
  permission: "UpdateOrders",
  pathParams: [
    { name: "orderId", type: "string", required: true, description: "Stable order identifier.", example: "ord_70129" },
  ],
  requestFields: [
    { name: "fulfillmentNote", type: "string", required: false, description: "Internal note for the fulfillment team.", example: "Ship with the next carrier pickup." },
  ],
  guardrails: [{ rule: "Order state", detail: "Cancelled orders cannot be edited." }],
  curl: "curl --request PATCH \\\n  --url \"https://api.example.com/api/orders/ord_70129\" \\\n  --header \"Authorization: Bearer $TOKEN\" \\\n  --header \"Content-Type: application/json\" \\\n  --data '{\"fulfillmentNote\":\"Ship with the next carrier pickup.\"}'",
  responseStatus: "200 OK",
  responseBody: JSON.stringify({ id: "ord_70129", status: "PROCESSING", fulfillmentNote: "Ship with the next carrier pickup." }, null, 2),
};

const ticketList: DeveloperDocsEndpoint = {
  id: "support-list",
  title: "List support tickets",
  summary: "Returns tickets visible to the current agent, optionally filtered by queue and category.",
  method: "GET",
  path: "/api/support/tickets",
  auth: "bearer",
  feature: "SUPPORT",
  permission: "ViewTickets",
  queryParams: [
    { name: "queueId", type: "string", required: false, description: "Filters results to a support queue.", example: "queue_returns" },
    { name: "category", type: "string", required: false, description: "Filters by a configured ticket category.", example: "Shipping" },
  ],
  curl: "curl --request GET \\\n  --url \"https://api.example.com/api/support/tickets?queueId=queue_returns\" \\\n  --header \"Authorization: Bearer $TOKEN\"",
  responseStatus: "200 OK",
  responseBody: JSON.stringify({ data: [{ id: "tkt_8801", subject: "Shipment delay", category: "Shipping", status: "OPEN" }], total: 18 }, null, 2),
};

const ticketComment: DeveloperDocsEndpoint = {
  id: "support-comment",
  title: "Add a ticket reply",
  summary: "Adds a public reply or an internal note to the ticket conversation.",
  method: "POST",
  path: "/api/support/tickets/{ticketId}/comments",
  auth: "bearer",
  feature: "SUPPORT",
  permission: "PostComments",
  pathParams: [
    { name: "ticketId", type: "string", required: true, description: "Stable support ticket identifier.", example: "tkt_8801" },
  ],
  requestFields: [
    { name: "body", type: "string", required: true, description: "Plain text or rendered rich-text reply.", example: "I have confirmed the carrier pickup." },
    { name: "internal", type: "boolean", required: false, description: "When true, the reply is visible to agents only.", example: "false" },
  ],
  curl: "curl --request POST \\\n  --url \"https://api.example.com/api/support/tickets/tkt_8801/comments\" \\\n  --header \"Authorization: Bearer $TOKEN\" \\\n  --header \"Content-Type: application/json\" \\\n  --data '{\"body\":\"I have confirmed the carrier pickup.\",\"internal\":false}'",
  responseStatus: "201 Created",
  responseBody: JSON.stringify({ id: "cmt_12345", ticketId: "tkt_8801", internal: false, createdAt: "2026-12-17T17:30:00Z" }, null, 2),
};

const authCheck: DeveloperDocsEndpoint = {
  id: "auth-session",
  title: "Verify current session",
  summary: "Returns the signed-in user and the permissions granted to the active token.",
  method: "GET",
  path: "/api/auth/session",
  auth: "bearer",
  feature: "USER",
  permission: "ViewUser",
  requestFields: [authField],
  curl: "curl --request GET \\\n  --url \"https://api.example.com/api/auth/session\" \\\n  --header \"Authorization: Bearer $TOKEN\"",
  responseStatus: "200 OK",
  responseBody: JSON.stringify({ user: { id: "usr_204", name: "Alex Morgan" }, permissions: ["ViewProducts", "ViewOrders", "ViewTickets"] }, null, 2),
};

export const developerDocsGroups: readonly DeveloperDocsSectionGroup[] = [
  { id: "platform", label: "Platform", sectionIds: ["authentication"] },
  { id: "commerce", label: "Commerce", sectionIds: ["products", "orders"] },
  { id: "operations", label: "Operations", sectionIds: ["support"] },
];

export const developerDocsSections: readonly DeveloperDocsSection[] = [
  { id: "authentication", label: "Authentication", description: "Session and access token reference.", endpoints: [authCheck] },
  { id: "products", label: "Products", description: "Product catalog routes for listing and maintaining inventory records.", endpoints: [productList, productCreate] },
  { id: "orders", label: "Orders", description: "Order lookup and editable fulfillment details.", endpoints: [orderDetails, orderUpdate] },
  { id: "support", label: "Support tickets", description: "Support queue and customer conversation endpoints.", endpoints: [ticketList, ticketComment] },
];

export const developerDocsFieldsPreview = productCreate.requestFields ?? [];
export const developerDocsEndpointPreview = productCreate;
export const developerDocsCodePreview = {
  label: "cURL",
  language: "bash",
  code: productCreate.curl,
};

export const developerDocsFieldTableLabels = {
  field: "Field",
  type: "Type",
  requirement: "Requirement",
  description: "Description",
  example: "Example",
  required: "Required",
  optional: "Optional",
  empty: "This endpoint has no documented fields.",
};

export const developerDocsCodeBlockLabels = { copy: "Copy" };

export const developerDocsEndpointLabels = {
  publicAccess: "Public",
  bearerAccess: "Bearer token",
  featurePrefix: "Feature",
  permissionPrefix: "Permission",
  noPermission: "None",
  requestFields: "Request fields",
  guardrails: "Validation guardrails",
  requestExample: "Request example",
  response: "Response",
  curlLabel: "cURL",
  curlLanguage: "bash",
  jsonLanguage: "json",
  noResponseBody: "Empty response body",
  fieldTable: developerDocsFieldTableLabels,
  codeBlock: developerDocsCodeBlockLabels,
};

export const developerDocsLabels = {
  pageEyebrow: "Platform · API reference",
  title: "Developer documentation",
  description: "API routes, authentication, request fields, validation rules, and response examples.",
  searchPlaceholder: "Search endpoints, paths, and descriptions…",
  clearSearch: "Clear",
  sectionCount: "sections",
  endpointCount: "endpoints",
  endpointCountSingular: "endpoint",
  endpointCountPlural: "endpoints",
  searchResultsCount: "{count} matching endpoints",
  noSearchResults: "No API endpoints match this search.",
  apiAreas: "API areas",
  documentationSection: "Documentation section",
  noEndpoints: "No endpoints documented.",
  noSections: "No documentation sections have been provided.",
  endpoint: developerDocsEndpointLabels,
};

export const developerDocsDataPreview = {
  data: { groups: developerDocsGroups, sections: developerDocsSections },
  labels: developerDocsLabels,
  initialSectionId: "products",
};

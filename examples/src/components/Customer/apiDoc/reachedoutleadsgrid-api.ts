import type { ComponentDoc } from "../../../types";

export const reachedOutLeadsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "reached-out-leads-grid",
  name: "ReachedOutLeadsGrid",
  description: "Server-paginated 500-row prospect grid with grouped Google Maps and Apify details, plus a Purchase Order-style resources modal for email, phone, lead enrichment, actor response, location, reviews, and outreach activity.",
  tags: ["Prospects", "Outreach", "Email", "SMS", "DataGrid"],
  props: [
    { name: "endpoints.fetchData", type: "(request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<Row>>", required: true, description: "Loads contacted businesses with server-side pagination, sorting, and filtering. The showcase sources 498 mock rows from mockLeadService and keeps the two pasted Apify records first." },
    { name: "rows / refreshKey", type: "GridValidRowModel[] / string | number", required: false, description: "Optional controlled records and a key that triggers a fresh server query after outreach." },
    { name: "columns / cellComponents", type: "GridColDef[] / Record<string, ComponentType>", required: false, description: "Override the business card with embedded profile/status details, Google Maps, consolidated resources and activity, and action columns." },
    { name: "resourcesLabels", type: "Partial<ReachedOutLeadsGridLabels>", required: false, description: "Overrides email, phone, lead, actor response, location, and reviews chip labels, shared modal tab labels, email/phone/lead search copy, the Show more action, title, empty states, and close copy. actorResponseJsonLabels customizes the expandable JSON tree shown in the Actor response tab." },
    { name: "contactHistory", type: "ContactHistoryItem[]", required: true, description: "Each EMAIL or SMS entry includes its sent recipient, content, sent time, and optional subject." },
    { name: "minHeight / height", type: "number", required: false, default: "720 / auto", description: "Grid frame sizing. The showcase uses a taller scrollable grid for browsing many contacted leads." },
  ],
  dataSchema: {
    name: "ReachedOutLeadsGridProps",
    description: "Inherits ProspectFinderGrid server grid contracts. The Business column uses ClientCard to show company identity and categories with embedded profile status, ranking, pricing, identifiers, and nested business-specific fields. Clickable email, phone, lead enrichment, actor response JSON, location, reviews, and contact history are consolidated in Resources & activity. Email, phone, and lead detail lists show 20 entries per page with search and a Show more action. Actor response uses the shared expandable TableAsJson viewer with expand, collapse, and copy controls. Detail tabs use the same OpsModalWithTabs shell and tab styling as Purchase Order resources.",
    typescriptInterface: `export interface ReachedOutLeadsGridProps extends ProspectFinderGridProps {
  columns?: GridColDef[];
  cellComponents?: Record<string, React.ComponentType<SuperDataGridCellProps>>;
  refreshKey?: string | number;
  resourcesLabels?: Partial<ReachedOutLeadsGridLabels>;
  // Optional TableAsJson copy and field labels nested in resourcesLabels.
  // resourcesLabels.actorResponseJsonLabels?: Partial<TableAsJsonLabels>;
}`,
    fields: [
      { name: "contactHistory[].channel", type: "'EMAIL' | 'SMS'", required: true, description: "Outreach method used for the record." },
      { name: "contactHistory[].recipient / countryCode / subject / content / sentAt", type: "string / string | null / string | null / string | null / string | Date | null", required: false, description: "Clickable email or phone recipient, optional phone country code for its flag, email subject, sent message body, and timestamp." },
    ],
  },
};

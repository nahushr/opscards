import type { ComponentDoc } from "../../../types";

export const supportGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "support-grid",
  name: "SupportGrid",
  description: "Prop-driven customer support ticket DataGrid with server pagination/sorting/filtering, saved views, ticket creation/export actions, and a built-in ticket-detail modal with an attachment-capable conversation thread.",
  tags: ["Support", "Tickets", "Customer Service", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: SupportGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddTicket / onExportTickets", type: "() => void", required: false, description: "Renders built-in New Ticket / Export Tickets header actions." },
    { name: "getTicketDetails", type: "(row) => SupportTicketDetailsData | undefined", required: false, description: "Resolves the full description, SLA metadata, attachments, and conversation data for a row's View ticket action." },
    { name: "onViewTicket / onSubmitTicketComment / onReactToTicketComment", type: "callbacks", required: false, description: "Observe ticket opens and handle support replies or reactions from the built-in modal." },
    { name: "columnsConfig", type: "SupportGridColumnsConfig", required: false, description: "Subset or extend canonical support ticket columns (`OpsGridColumnsConfig<SupportGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Ticket rows when controlled directly without server `endpoints`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_SUPPORT_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "SupportGrid Endpoints & Ticket Schema",
    description: "80-ticket mock support service (`gridType: 'support'`) and saved view CRUD contract.",
    typescriptInterface: `export interface SupportGridProps extends EntityGridProps {
  columnsConfig?: SupportGridColumnsConfig;
  onAddTicket?: () => void;
  onExportTickets?: () => void;
  onServerRequest?: (request: SupportGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated support tickets." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved support queue views (`gridType: 'support'`)." },
    ],
  },
};

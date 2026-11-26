import type { ComponentDoc } from "../../../types";

export const productGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-grid",
  name: "ProductGrid",
  description: "Enterprise product catalog grid with expandable variant details, server pagination/sorting/filtering, saved views CRUD endpoints (`getViews`, `addEditView`, `deleteView`, `fetchData`), and database column query translation.",
  tags: ["Catalog", "Products", "Variants", "DataGrid", "Saved Views"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / (req: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse>", required: false, description: "Server query endpoint receiving page, pageSize, filterModel (or null when viewId is active), sortModel, includeDeleted, and viewId." },
    { name: "getViews / addEditView / deleteView", type: "View CRUD callbacks", required: false, description: "Managed saved-view endpoints: list views, create or edit (when viewId is passed) a view, and delete a view." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Visible product rows when controlled manually rather than via fetchData." },
    { name: "labels", type: "SuperDataGridLabels", required: true, description: "Localization copy for toolbar, filters, views, pagination, and dialogs." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Image modal and thumbnail labels for catalog rows." },
    { name: "variantDetails", type: "ProductGridVariantOptions", required: false, description: "Expandable variant matrix configuration." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler (view, edit, share, delete)." },
    { name: "checkboxSelection", type: "boolean", required: false, default: "true", description: "Displays multi-row checkboxes and bulk actions." },
    { name: "cardHeaderActions", type: "ReactNode", required: false, description: "Host action buttons (Add Product, Import Products) inside the toolbar." },
  ],
  dataSchema: {
    name: "ProductGrid Endpoints & Server Contract",
    description: "Main grid server contract: when viewId is supplied, fetchData ignores ad-hoc filterModel and filters using the saved view while honoring pagination.",
    typescriptInterface: `export interface SuperDataGridEndpoints<Row = GridValidRowModel> {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<Row>>;
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, totalCount }>", required: false, description: "Receives { paginationModel, sortModel, filterModel, viewId, includeDeleted }." },
      { name: "getViews()", type: "Promise<SuperDataGridView[]>", required: false, description: "Fetches saved views for the product grid." },
      { name: "addEditView({ viewId?, name, filterModel })", type: "Promise<SuperDataGridView>", required: false, description: "Creates a new view or edits the view matching viewId." },
      { name: "deleteView(viewId)", type: "Promise<void>", required: false, description: "Removes a saved view by ID." },
    ],
  },
};

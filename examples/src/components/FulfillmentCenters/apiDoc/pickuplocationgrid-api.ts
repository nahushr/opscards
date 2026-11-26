import type { ComponentDoc } from "../../../types";

export const pickupLocationGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "pickup-location-grid",
  name: "PickupLocationGrid",
  description: "Pickup location grid with reusable facility detail cards, scrollable external carrier identifiers, inventory popup inspection, saved views CRUD (`getViews`, `addEditView`, `deleteView`), and server DB filtering.",
  tags: ["Fulfillment", "Locations", "Inventory", "Carrier IDs", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring viewId." },
    { name: "getViews / addEditView / deleteView", type: "View CRUD callbacks", required: false, description: "Saved view list, create/update (by viewId), and deletion endpoints." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Pickup location rows when controlled directly." },
    { name: "labels / imageGalleryLabels", type: "SuperDataGridLabels / ProductImageGalleryLabels", required: true, description: "Required toolbar, dialog, filter, and gallery labels." },
    { name: "locationDetailsLabels / externalIdentifierOptions / inventoryDialog", type: "Facility/Carrier/Inventory configs", required: false, description: "Facility card labels, carrier badge config, and modal inventory preview options." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler (view, edit, share, delete)." },
  ],
  dataSchema: {
    name: "PickupLocationGrid Endpoints & Data",
    description: "500-location mock dataset, DB column mappings, and View CRUD endpoint signatures.",
    typescriptInterface: `export interface PickupLocationGridProps extends EntityGridProps {
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  externalIdentifierOptions?: GridExternalIdentifiersCellOptions;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, totalCount }>", required: false, description: "Returns paginated fulfillment hubs." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved warehouse filter views." },
    ],
  },
};

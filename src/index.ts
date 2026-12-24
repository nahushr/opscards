import "./styles/index.scss";
import "@simplishelf/polyform/style.css";

// Functional Feature Modules
export * from "./models";
export * from "./components/Products";
export * from "./components/Packaging";
export * from "./components/FulfillmentCenters";
export * from "./components/OrderAndShipments";
export * from "./components/Payments";
export * from "./components/Promotions";
export * from "./components/Customer";
export * from "./components/User";
export * from "./components/Metrics";
export * from "./components/Charts";
export * from "./components/Content";
export * from "./components/Dialog";
// Compatibility exports used by SheetIngest and existing Admin imports.
export {
  OpsModal as OpsModalDialog,
  type OpsModalProps as OpsModalDialogProps,
} from "./components/Dialog/OpsModal";
export { default as AppTypography } from "@mui/material/Typography";
export * from "./components/Grid";
export * from "./components/Tables";
export * from "./components/Miscellaneous";
export * from "./components/Integrations";
export * from "./components/Chat";
export * from "./components/Events";
export * from "./components/Navigation";
export * from "./components/DeveloperDocs";
export * from "./components/EmailReceiptTemplates";
export * from "./components/Primitives";
export * from "./components/Toast";
export * from "./integrations";

// Utilities & formatters
export {
  formatOpsCurrency,
  formatOpsDateTime,
  formatOpsNumber,
  formatOpsPhone,
  formatOpsPhoneDisplay,
} from "./utils/formatters";
export type { OpsPhoneDisplay } from "./utils/formatters";

// Storefront types & utilities
export { GridLocationStockCell, type GridLocationStockCellProps } from "./components/Grid/GridLocationStockCell";
export {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_SUPER_DATA_GRID_LABELS,
  DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
} from "./components/Tables/defaultGridLabels";
export * from "./components/Content/storefrontTypes";
export * from "./components/Metrics/metricsTypes";
export * from "./components/Content/utils/storefront";
export * from "./components/OrderAndShipments/utils/cart";

// Shared core types
export type {
  EventAttendee,
  EventDetailsCardData,
  ClientCardBusinessProfileData,
  ClientCardData,
  ClientCardMetric,
  ClientCardSocialLinks,
  MetricCardData,
  OpsCardProps,
  ProductCardData,
  ProductCardVariantData,
  ProductImage,
  RegionFormat,
  SupportTicketCardData,
} from "./types";

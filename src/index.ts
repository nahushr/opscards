import "./styles/index.scss";
import "@simplishelf/polyform/style.css";

// Functional Feature Modules
export * from "./components/Products";
export * from "./components/Packaging";
export * from "./components/FulfillmentCenters";
export * from "./components/Order";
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
export * from "./components/Navigation";
export * from "./components/Primitives";
export * from "./components/Toast";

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
export * from "./types/storefront";
export * from "./types/metrics";
export * from "./utils/storefront";
export * from "./utils/cart";

// Shared core types
export type {
  EventAttendee,
  EventDetailsCardData,
  ClientCardData,
  ClientCardMetric,
  InventoryLocationCardData,
  MetricCardData,
  OpsCardProps,
  PackageCardData,
  ProductCardData,
  ProductCardVariantData,
  ProductImage,
  RegionFormat,
  SupportTicketCardData,
} from "./types";

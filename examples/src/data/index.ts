import type { FeatureGroup } from "../types";
import { productCategory } from "../components/Product";
import { orderCategory } from "../components/Order";
import { paymentsCategory } from "../components/Payments";
import { shippingCategory } from "../components/Shipping";
import { customerCategory } from "../components/Customer";
import { userCategory } from "../components/User";
import { metricsCategory } from "../components/Metrics";
import { contentCategory } from "../components/Content";
import { dialogCategory } from "../components/Dialog";
import { gridCategory } from "../components/Grid";
import { integrationsCategory } from "../components/Integrations";
import { chatCategory } from "../components/Chat";
import { primitivesCategory } from "../components/Primitives";
import { toastCategory } from "../components/Toast";

export const FEATURE_GROUPS: FeatureGroup[] = [
  productCategory,
  orderCategory,
  paymentsCategory,
  shippingCategory,
  customerCategory,
  userCategory,
  metricsCategory,
  contentCategory,
  dialogCategory,
  gridCategory,
  integrationsCategory,
  chatCategory,
  primitivesCategory,
  toastCategory,
];

export const TOTAL_COMPONENTS_COUNT = FEATURE_GROUPS.reduce(
  (total, group) => total + group.components.length,
  0,
);

export const TOTAL_CARDS_COUNT = TOTAL_COMPONENTS_COUNT;

export {
  productCategory,
  orderCategory,
  paymentsCategory,
  shippingCategory,
  customerCategory,
  userCategory,
  metricsCategory,
  contentCategory,
  dialogCategory,
  gridCategory,
  integrationsCategory,
  chatCategory,
  primitivesCategory,
  toastCategory,
};

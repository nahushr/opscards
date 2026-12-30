import type { FeatureGroup } from "../types";
import { productCategory } from "../components/Products";
import { packagingCategory } from "../components/Packaging";
import { fulfillmentCentersCategory } from "../components/FulfillmentCenters";
import { orderCategory, shipmentsCategory } from "../components/OrderAndShipments";
import { paymentsCategory } from "../components/Payments";
import { promotionsCategory } from "../components/Promotions";
import { customerCategory } from "../components/Customer";
import { userCategory } from "../components/User";
import { metricsCategory } from "../components/Metrics";
import { chartsCategory } from "../components/Charts";
import { contentCategory } from "../components/Content";
import { miscellaneousCategory } from "../components/Miscellaneous";
import { chatCategory } from "../components/Chat";
import { eventsCategory } from "../components/Events";
import { emailReceiptTemplatesCategory } from "../components/EmailReceiptTemplates";
import { supportContactUsCategory } from "../components/SupportContactUs";
import { developerDocsCategory } from "../components/DeveloperDocs";

export const FEATURE_GROUPS: FeatureGroup[] = [
  productCategory,
  packagingCategory,
  fulfillmentCentersCategory,
  orderCategory,
  shipmentsCategory,
  paymentsCategory,
  promotionsCategory,
  customerCategory,
  userCategory,
  chatCategory,
  eventsCategory,
  emailReceiptTemplatesCategory,
  contentCategory,
  supportContactUsCategory,
  metricsCategory,
  chartsCategory,
  miscellaneousCategory,
  developerDocsCategory,
];

export const TOTAL_COMPONENTS_COUNT = FEATURE_GROUPS.reduce(
  (total, group) => total + group.components.length,
  0,
);

export const TOTAL_CARDS_COUNT = TOTAL_COMPONENTS_COUNT;

export {
  productCategory,
  packagingCategory,
  fulfillmentCentersCategory,
  orderCategory,
  shipmentsCategory,
  paymentsCategory,
  promotionsCategory,
  customerCategory,
  userCategory,
  metricsCategory,
  chartsCategory,
  contentCategory,
  miscellaneousCategory,
  chatCategory,
  eventsCategory,
  emailReceiptTemplatesCategory,
  supportContactUsCategory,
  developerDocsCategory,
};

import type { FeatureGroup } from "../../types";
import { fulfillmentIds, productComponents } from "../Products";
import { pickupLocationGridDoc } from "../Tables";

const components = [...productComponents.filter(component => fulfillmentIds.has(component.id)), pickupLocationGridDoc].map(component => ({ ...component, category: "FulfillmentCenters" }));
export const fulfillmentCentersCategory: FeatureGroup = { id: "FulfillmentCenters", name: "Fulfillment Centers", icon: "shipping", badge: `${components.length} Cards`, description: "Pickup locations, fulfillment centers, and inventory by location.", components };

import type { FeatureGroup } from "../../types";
import { packagingIds, productComponents } from "../Products";

const components = productComponents.filter(component => packagingIds.has(component.id)).map(component => ({ ...component, category: "Packaging" }));
export const packagingCategory: FeatureGroup = { id: "Packaging", name: "Packaging", icon: "package", badge: `${components.length} Cards`, description: "Package cards, allocation, catalog grids, and package details.", components };

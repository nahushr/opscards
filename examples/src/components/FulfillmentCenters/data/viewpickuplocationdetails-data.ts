import type { ViewPickupLocationData, ViewPickupLocationDetailsProps, ViewPickupLocationLabels } from "@simplishelf/opscards";
import {
  createLocationInventoryEndpoints,
  fetchPickupLocations,
} from "../../../mockservices";
import { sampleInventoryLocationCardLabels } from "./inventorylocationcard-data";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryProductGridOptions,
} from "./pickuplocationgrid-data";

/** Fetches the complete view payload from mockPickupLocationService. */
function getSampleViewPickupLocationData(): ViewPickupLocationData {
  const loc = fetchPickupLocations({ start: 0, end: 1 })[0];
  if (!loc) {
    throw new Error("mockPickupLocationService returned no pickup location records.");
  }
  return loc.viewPickupLocationData;
}

export const sampleViewPickupLocationData: ViewPickupLocationData = getSampleViewPickupLocationData();

const viewLocationInventoryEndpoints = createLocationInventoryEndpoints();

export const viewPickupLocationDetailsTestId = "view-pickup-location-details";

export const sampleViewPickupLocationLabels: ViewPickupLocationLabels = {
  title: "Location details",
  subtitle: "Specifications, facility type, status, and external carrier IDs",
  addressTitle: "Pickup location inventory",
  addressSubtitle: "Address, on-hand stock, package counts, and primary facility contact",
  productsTitle: "Products at this location",
  productsSubtitle: "Inventory SKUs, stock levels, and replenishment status currently assigned to this hub",
  packagesTitle: "Packages at this location",
  packagesSubtitle: "Available shipping cartons and protective packaging material inventory",
  inventoryLocationCard: sampleInventoryLocationCardLabels,
  notesTitle: "Operating Instructions & Notes",
  notesSubtitle: "Facility delivery windows, gate security, and dock receiving guidelines",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  locationName: "Location name",
  facilityType: "Facility type",
  status: "Status",
  shipRocketId: "ShipRocket ID",
  shippoId: "Shippo ID",
  country: "Operating country",
  currency: "Currency",
  empty: "—",
};

export const viewPickupLocationDetailsProps: ViewPickupLocationDetailsProps = {
  data: sampleViewPickupLocationData,
  labels: sampleViewPickupLocationLabels,
  icons: {
    details: "warehouse",
    locationName: "location",
    facilityType: "warehouse",
    status: "availability",
    shipRocketId: "shipping",
    shippoId: "packages",
    country: "location",
    currency: "currency",
    address: "location",
    products: "inventory",
    packages: "package",
    notes: "notes",
    audit: "history",
  },
  productGrid: {
    ...pickupLocationInventoryProductGridOptions,
    rows: undefined,
    endpoints: viewLocationInventoryEndpoints.products,
    gridPreferenceDefaultPageSize: 10,
    dataTestId: "view-pickup-location-products-grid",
  },
  packageGrid: {
    ...pickupLocationInventoryPackageGridOptions,
    rows: undefined,
    endpoints: viewLocationInventoryEndpoints.packages,
    gridPreferenceDefaultPageSize: 10,
    dataTestId: "view-pickup-location-packages-grid",
  },
  testId: viewPickupLocationDetailsTestId,
  style: { width: "100%" },
};

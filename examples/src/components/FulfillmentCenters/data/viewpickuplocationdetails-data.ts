import type { ViewPickupLocationData, ViewPickupLocationDetailsProps, ViewPickupLocationLabels } from "@simplishelf/opscards";
import { fetchPickupLocations, mockPackageService, mockProductService } from "../../../services";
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
    address: "location",
    products: "inventory",
    packages: "package",
    notes: "notes",
    audit: "history",
  },
  productGrid: {
    ...pickupLocationInventoryProductGridOptions,
    paginationMode: "server",
    filterMode: "server",
    sortingMode: "server",
    gridPreferenceDefaultPageSize: 5,
    dataTestId: "view-pickup-location-products-grid",
    endpoints: { fetchData: (request) => mockProductService.fetchData(request) },
  },
  packageGrid: {
    ...pickupLocationInventoryPackageGridOptions,
    paginationMode: "server",
    filterMode: "server",
    sortingMode: "server",
    gridPreferenceDefaultPageSize: 5,
    dataTestId: "view-pickup-location-packages-grid",
    endpoints: { fetchData: (request) => mockPackageService.fetchData(request) },
  },
  testId: viewPickupLocationDetailsTestId,
  style: { width: "100%" },
};

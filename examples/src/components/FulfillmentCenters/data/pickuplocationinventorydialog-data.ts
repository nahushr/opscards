import type { GridColDef } from "@mui/x-data-grid";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_SUPER_DATA_GRID_LABELS,
  type PickupLocationInventoryDialogOptions,
  type ProductStockLocationListLabels,
} from "@simplishelf/opscards";
import {
  fetchPackageGridRowsByPickupLocation,
  fetchProductGridRowsByPickupLocation,
} from "../../../mockservices";

export const sampleProductStockLocationLabels: ProductStockLocationListLabels = {
  title: "Inventory",
  locationSingular: "location",
  locationPlural: "locations",
  productSingular: "product",
  productPlural: "products",
  packageSingular: "package",
  packagePlural: "packages",
  productsLabel: "Products",
  packagesLabel: "Packages",
  unavailableProductSummary: "Product count unavailable",
  incompletePackageSummary: "Package count incomplete",
  unknownCount: "—",
  emptyText: "No locations assigned",
  summarySeparator: " · ",
  inventoryAriaLabel: "Inventory",
  dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
  productCountAtLocationAriaLabel: "{count} products at {location}",
  unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
  packageCountAtLocationAriaLabel: "{count} packages at {location}",
};

const pickupLocationInventoryProductGridOptions: Omit<
  PickupLocationInventoryDialogOptions["productGrid"],
  "rows"
> = {
  labels: DEFAULT_SUPER_DATA_GRID_LABELS,
  imageGalleryLabels: DEFAULT_IMAGE_GALLERY_LABELS,
  disableViews: true,
  hideIncludeDeleted: true,
};

const pickupLocationInventoryPackageGridOptions: Omit<
  PickupLocationInventoryDialogOptions["packageGrid"],
  "rows"
> = {
  columns: [
    { field: "packageDetails", flex: 3.1, minWidth: 680 },
    { field: "pickupLocations", flex: 1.7, minWidth: 440 },
    { field: "createdByUserInfo", type: "string", flex: 1.2, minWidth: 360 },
  ] as GridColDef[],
  labels: DEFAULT_SUPER_DATA_GRID_LABELS,
  imageGalleryLabels: DEFAULT_IMAGE_GALLERY_LABELS,
  disableViews: true,
  hideIncludeDeleted: true,
  columnOptions: {
    packageDetails: {
      packageDetails: {
        labels: {
          maxWeight: "Max weight",
          pricePerUnit: "Price per unit",
          capacity: "Total units",
          capacityUnit: "units",
        },
        dimensionUnit: "cm",
        showMetricCards: true,
      },
    },
    pickupLocations: {
      packageLocations: {
        labels: sampleProductStockLocationLabels,
        maxHeight: 176,
        chipColor: "#7c3aed",
      },
    },
    createdByUserInfo: { audit: { showAvatar: true } },
  },
};

export {
  pickupLocationInventoryProductGridOptions as pickupLocationInventoryDialogProductGridOptions,
  pickupLocationInventoryPackageGridOptions as pickupLocationInventoryDialogPackageGridOptions,
};

/** Shared showcase configuration; each click resolves rows from that location's stock mappings. */
export const pickupLocationInventoryDialog: PickupLocationInventoryDialogOptions = {
  labels: {
    titleTemplate: "Inventory · {location}",
    tabsAriaLabel: "Location inventory",
    productsTab: "Products",
    packagesTab: "Packages",
    closeButtonLabel: "Close location inventory",
  },
  productGrid: {
    ...pickupLocationInventoryProductGridOptions,
    rows: (location) => fetchProductGridRowsByPickupLocation(
      Number(location.pickupLocationId ?? location.id),
    ),
  },
  packageGrid: {
    ...pickupLocationInventoryPackageGridOptions,
    rows: (location) => fetchPackageGridRowsByPickupLocation(
      Number(location.pickupLocationId ?? location.id),
    ),
  },
};

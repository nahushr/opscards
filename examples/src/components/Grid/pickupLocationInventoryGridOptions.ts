import type { PickupLocationInventoryDialogOptions } from "@simplishelf/opscards";
import { mockProductService } from "../../services";
import { productGridLabels, tableGridLabels } from "./entityGridData";
import { sampleGridProductItemLabels, sampleProductImageGalleryLabels } from "../Products/data";
import { sampleProductStockLocationLabels } from "../FulfillmentCenters/data";

const packageLocationNames = ["Austin Distribution Center", "Denver Fulfillment Hub", "Toronto North Warehouse", "Seattle Regional Depot", "Chicago Lakeside Hub", "Atlanta Distribution Center", "Phoenix Valley Warehouse", "Boston Harbor Depot", "Portland Returns Center", "Miami South Logistics Hub"];
const packageCreatorFirstNames = ["Sofia", "Jordan", "Avery", "Maya", "Luca", "Noah", "Priya", "Elliot"];
const packageCreatorLastNames = ["Bennett", "Lee", "Chen", "Patel", "Vargas", "Kim", "Nair", "Brooks"];

export const pickupLocationInventoryProductRows = mockProductService.getAllRowsSnapshot().slice(0, 12);

export const pickupLocationInventoryPackageRows = Array.from({ length: 20 }, (_, index) => ({
  id: index + 1,
  packageId: index + 1,
  packageName: `Shipping carton ${index + 1}`,
  packageType: index % 2 ? "STANDARD" : "FRAGILE",
  isDeleted: index >= 18,
  length: 60,
  breadth: 40,
  height: 35,
  maxWeight: 2 + index,
  weightUnit: "kg",
  pricePerUnit: 5 + index,
  currency: "USD",
  capacity: 24 + index * 2,
  capacityUnit: "units",
  images: [
    "/products/packing-kit.svg",
    "/products/quilted-jacket.jpg",
    "/products/outerwear-rack.jpg",
    "/products/field-jacket.svg",
    "/products/packing-kit.svg",
  ],
  pickupLocations: Array.from({ length: 30 }, (_, locationIndex) => ({
    id: `${index + 1}-${locationIndex + 1}`,
    name: `${packageLocationNames[locationIndex % packageLocationNames.length]} · ${String(locationIndex + 1).padStart(2, "0")}`,
    packageQuantity: 1 + ((index + locationIndex) % 8),
  })),
  createdByUserInfo: {
    firstName: packageCreatorFirstNames[index % packageCreatorFirstNames.length],
    lastName: packageCreatorLastNames[index % packageCreatorLastNames.length],
    email: "packaging@example.com",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: new Date(Date.UTC(2026, 9, index + 1, 12)).toISOString(),
  actions: ["view", "edit", "share", "delete"],
}));

export const pickupLocationInventoryProductVariantDetails = {
  productItemLabels: sampleGridProductItemLabels,
  locationLabels: sampleProductStockLocationLabels,
  expandLabelTemplate: "Expand variants for {product}",
  collapseLabelTemplate: "Collapse variants for {product}",
};

export const pickupLocationInventoryProductGridOptions: Omit<PickupLocationInventoryDialogOptions["productGrid"], "rows"> = {
  labels: productGridLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  variantDetails: pickupLocationInventoryProductVariantDetails,
};

export const pickupLocationInventoryPackageGridOptions: Omit<PickupLocationInventoryDialogOptions["packageGrid"], "rows"> = {
  labels: tableGridLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  columnOptions: {
    packageDetails: {
      packageDetails: {
        labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" },
        dimensionUnit: "cm",
      },
    },
    packageMetrics: {
      packageDetails: {
        labels: {
          maxWeight: "Max weight",
          pricePerUnit: "Price per unit",
          capacity: "Total units",
          capacityUnit: "units",
        },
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

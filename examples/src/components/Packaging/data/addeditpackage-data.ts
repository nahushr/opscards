import { createElement } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import { FieldType } from "@simplishelf/polyform";
import {
  AddEditProductFieldType,
  type AddEditPackageValues,
  type AddEditProductCardConfig,
  type PickupLocationGridProps,
} from "@simplishelf/opscards";
import { createLocationInventoryEndpoints, fetchPickupLocations, mockPackageService } from "../../../services";

const handlePackageFieldChange = (_value: unknown, _name: string): void => {};

const PACKAGE_TYPE_OPTIONS = [
  { value: "STANDARD", label: "Standard" },
  { value: "FRAGILE", label: "Fragile" },
  { value: "OVERSIZED", label: "Oversized" },
  { value: "ENVELOPE", label: "Envelope" },
  { value: "BOX", label: "Box" },
  { value: "TUBE", label: "Tube" },
  { value: "CUSTOM", label: "Custom" },
];

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD · US Dollar" },
  { value: "INR", label: "INR · Indian Rupee" },
  { value: "CAD", label: "CAD · Canadian Dollar" },
  { value: "EUR", label: "EUR · Euro" },
  { value: "GBP", label: "GBP · British Pound" },
];

const ATTACHMENT_SLOTS = [
  ["attachment1", "Image 1"],
  ["attachment2", "Image 2"],
  ["attachment3", "Image 3"],
  ["attachment4", "Image 4"],
  ["attachment5", "Image 5"],
] as const;

/** Fetches sample package form values from mockPackageService and mockPickupLocationService. */
export function getAddEditPackageTestData(): Partial<AddEditPackageValues> {
  const pkg = mockPackageService.getAllRowsSnapshot()[0];
  if (!pkg) {
    throw new Error("mockPackageService returned no package records.");
  }
  const allLocations = fetchPickupLocations({ start: 0, end: 500 });
  return {
    packageName: pkg.packageName,
    packageType: pkg.packageType as AddEditPackageValues["packageType"],
    length: pkg.length,
    breadth: pkg.breadth,
    height: pkg.height,
    maxWeight: pkg.maxWeight,
    standardCapacity: pkg.capacity,
    packingWeightLimit: pkg.packingWeightLimit,
    currency: pkg.currency as AddEditPackageValues["currency"],
    pricePerUnit: pkg.pricePerUnit,
    notes: pkg.notes,
    attachment1: pkg.images[0],
    attachment2: pkg.images[1],
    attachment3: pkg.images[2],
    attachment4: pkg.images[3],
    attachment5: pkg.images[4],
    pickupLocationQuantities: Object.fromEntries(
      allLocations.map((loc) => [
        loc.pickupLocationId,
        {
          quantity: loc.packageQuantity,
          lastRestockDate: loc.lastRestockDate,
        },
      ]),
    ),
  };
}

export const packageFormTestData: Partial<AddEditPackageValues> = getAddEditPackageTestData();
export const addEditPackageTestData: Partial<AddEditPackageValues> = packageFormTestData;

/** Caller-owned prop-driven schema for AddEditPackage. */
const packageFormCardDefinitions: AddEditProductCardConfig[] = [
  {
    id: "package-details",
    title: "Package details",
    subtitle: "Package name, type, and handling notes.",
    icon: createElement(LocalShippingOutlinedIcon),
    sections: [
      {
        id: "identity",
        fields: [
          { name: "packageName", label: "Package name", required: true, type: FieldType.Text, placeholder: "e.g. Heavy-Duty Double-Wall Box", defaultValue: "" },
          { name: "packageType", label: "Package type", required: true, type: FieldType.Select, data: PACKAGE_TYPE_OPTIONS, defaultValue: "STANDARD" },
          { name: "notes", label: "Internal notes", type: FieldType.Textarea, fullRow: true, rows: 3, placeholder: "Handling, stacking, or carrier instructions", defaultValue: "" },
        ],
      },
    ],
  },
  {
    id: "package-dimensions",
    title: "Dimensions & weight",
    subtitle: "Outer dimensions, weight limits, and item capacity.",
    icon: createElement(Inventory2OutlinedIcon),
    sections: [
      {
        id: "measurements",
        fields: [
          { name: "length", label: "Length (cm)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0.01, defaultValue: "" },
          { name: "breadth", label: "Breadth (cm)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0.01, defaultValue: "" },
          { name: "height", label: "Height (cm)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0.01, defaultValue: "" },
          { name: "maxWeight", label: "Max weight (kg)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0.01, defaultValue: "" },
          { name: "standardCapacity", label: "Standard capacity", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 1, integer: true, defaultValue: 5 },
          { name: "packingWeightLimit", label: "Packing weight limit (kg)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0.01, defaultValue: "" },
        ],
      },
    ],
  },
  {
    id: "package-pricing",
    title: "Pricing",
    subtitle: "Unit cost and currency for this package.",
    icon: createElement(SellOutlinedIcon),
    sections: [
      {
        id: "cost",
        fields: [
          { name: "currency", label: "Currency", required: true, type: FieldType.Select, data: CURRENCY_OPTIONS, defaultValue: "USD" },
          { name: "pricePerUnit", label: "Price per unit", required: true, type: FieldType.Number, currencyFieldName: "currency", preserveEmptyNumber: true, minimum: 0, defaultValue: "" },
        ],
      },
    ],
  },
  {
    id: "package-images",
    title: "Images",
    subtitle: "Optional package photos (up to 5 slots).",
    icon: createElement(Inventory2OutlinedIcon),
    sections: [
      {
        id: "attachments",
        fields: ATTACHMENT_SLOTS.map(([key, label]) => ({
          name: key,
          label,
          required: false,
          type: FieldType.Image,
          fullRow: false,
          gridSize: { xs: 12, sm: 4 },
          defaultValue: "",
          maxSizeMB: 5,
          accept: "image/*",
        })),
      },
    ],
  },
  {
    id: "package-pickup-locations",
    title: "Stock & pickup locations",
    subtitle: "Set package inventory and the most recent restock date for each location.",
    icon: createElement(LocationOnOutlinedIcon),
    sections: [
      {
        id: "location-inventory",
        fields: [
          {
            name: "pickupLocationQuantities",
            label: "Package stock by pickup location",
            type: AddEditProductFieldType.DataGrid,
            fullRow: true,
            defaultValue: {},
          },
        ],
      },
    ],
  },
];

export const packageFormCards: AddEditProductCardConfig[] = packageFormCardDefinitions.map((card) => ({
  ...card,
  sections: card.sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => ({
      required: false,
      fullRow: false,
      defaultValue: "",
      onChange: handlePackageFieldChange,
      ...field,
    })),
  })),
}));

/** JSON shown in the AddEditPackage showcase { } Data tab. */
export const addEditPackageDataExample = {
  cards: packageFormCards,
};

export const addEditPackagePickupLocationGridProps: Partial<PickupLocationGridProps> = {
  dataTestId: "package-pickup-location-grid",
  hideIncludeDeleted: true,
  inventoryEndpoints: createLocationInventoryEndpoints(),
};

export const addEditPackageData = {
  cards: packageFormCards,
  testData: addEditPackageTestData,
  preview: addEditPackageDataExample,
  pickupLocationGridProps: addEditPackagePickupLocationGridProps,
};

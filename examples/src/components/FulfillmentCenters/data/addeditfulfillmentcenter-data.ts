import { createElement } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import { FieldType } from "@simplishelf/polyform";
import {
  AddEditProductFieldType,
  type AddEditFulfillmentCenterValues,
  type AddEditProductCardConfig,
} from "@simplishelf/opscards";
import { fetchPickupLocations, mockPackageService, mockPickupLocationService, mockProductService } from "../../../services";

const handleFulfillmentCenterFieldChange = (_value: unknown, _name: string): void => {};

/** Fetches sample fulfillment center form values from mockPickupLocationService (serverPickupLocations500.json). */
export function getAddEditFulfillmentCenterTestData(): Partial<AddEditFulfillmentCenterValues> {
  const loc = mockPickupLocationService.getAllRowsSnapshot()[0] ?? fetchPickupLocations({ start: 0, end: 1 })[0];
  if (!loc) {
    throw new Error("mockPickupLocationService returned no pickup location records.");
  }
  const contactName = [loc.contact?.firstName, loc.contact?.lastName].filter(Boolean).join(" ");
  const restockDate = typeof loc.inventory?.restockDate === "string"
    ? loc.inventory.restockDate.slice(0, 10)
    : String(loc.createdAt).slice(0, 10);
  const pkgRestockDate = typeof loc.inventory?.packageRestockDate === "string"
    ? loc.inventory.packageRestockDate.slice(0, 10)
    : restockDate;

  const productStock = Object.fromEntries(
    mockProductService.getAllRowsSnapshot().map((product, index) => {
      const id = String(product.productId ?? product.id);
      const firstVariant = Array.isArray(product.variants) ? product.variants[0] : undefined;
      return [
        id,
        {
          quantity: Number(firstVariant?.availableQuantity ?? 10 + (index % 40)),
          lastRestockDate: restockDate,
        },
      ];
    }),
  );

  const packageStock = Object.fromEntries(
    mockPackageService.getAllRowsSnapshot().map((pkg, index) => {
      const id = String(pkg.packageId ?? pkg.id);
      const mapped = Array.isArray(pkg.pickupLocations)
        ? pkg.pickupLocations.find(
            (item: { pickupLocationId?: number | string; id?: number | string }) =>
              String(item.pickupLocationId ?? item.id) === String(loc.pickupLocationId),
          )
        : undefined;
      return [
        id,
        {
          quantity: Number(mapped?.packageQuantity ?? 5 + (index % 30)),
          lastRestockDate: pkgRestockDate,
        },
      ];
    }),
  );

  return {
    addressNickName: String(loc.locationName),
    address: {
      streetAddress: String(loc.address.streetAddress),
      streetAddress2: String(loc.address.streetAddress2 ?? ""),
      streetAddress3: String(loc.address.streetAddress3 ?? ""),
      city: String(loc.address.city),
      state: String(loc.address.state),
      postalCode: String(loc.address.postalCode),
      country: String(loc.address.country),
      addressType: "OFFICE",
      nameOnAddress: String(loc.address.nameOnAddress || contactName),
      emailOnAddress: String(loc.address.emailOnAddress || loc.contact.email),
      phoneOnAddress: String(loc.address.phoneOnAddress || loc.contact.phone),
    },
    notes: String(loc.notes),
    productStock,
    packageStock,
  };
}

export const fulfillmentCenterFormTestData: Partial<AddEditFulfillmentCenterValues> =
  getAddEditFulfillmentCenterTestData();
export const addEditFulfillmentCenterTestData: Partial<AddEditFulfillmentCenterValues> =
  fulfillmentCenterFormTestData;

/** Caller-owned prop-driven schema for AddEditFulfillmentCenter. */
const fulfillmentCenterFormCardDefinitions: AddEditProductCardConfig[] = [
  {
    id: "fulfillment-center-details",
    title: "Location details",
    subtitle: "Give this fulfillment center a clear name for your team.",
    icon: createElement(WarehouseOutlinedIcon),
    sections: [
      {
        id: "identity",
        fields: [
          {
            name: "addressNickName",
            label: "Location name",
            required: true,
            type: FieldType.Text,
            fullRow: true,
            maxLength: 36,
            placeholder: "e.g. Main warehouse, Austin distribution center",
            defaultValue: "",
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-address",
    title: "Address & contact",
    subtitle: "Add the address and optional contact details used for pickup and shipping.",
    icon: createElement(PlaceOutlinedIcon),
    sections: [
      {
        id: "address",
        fields: [
          {
            name: "address",
            label: "Address",
            required: true,
            type: FieldType.Address,
            fullRow: true,
            allowedCountries: ["United States", "India", "Canada"],
            defaultValue: {
              streetAddress: "",
              streetAddress2: "",
              streetAddress3: "",
              city: "",
              state: "",
              postalCode: "",
              country: "United States",
              addressType: "OFFICE",
              nameOnAddress: "",
              emailOnAddress: "",
              phoneOnAddress: "",
            },
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-notes",
    title: "Notes",
    subtitle: "Keep access details and other internal instructions with this location.",
    icon: createElement(NotesOutlinedIcon),
    sections: [
      {
        id: "notes",
        fields: [
          {
            name: "notes",
            label: "Internal notes",
            type: FieldType.Textarea,
            fullRow: true,
            rows: 4,
            placeholder: "Add receiving hours, access instructions, or operating notes",
            defaultValue: "",
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-products",
    title: "Products",
    subtitle: "Manage product quantities and restock dates at this location.",
    icon: createElement(Inventory2OutlinedIcon),
    sections: [
      {
        id: "product-stock",
        fields: [
          {
            name: "productStock",
            label: "Product inventory",
            type: AddEditProductFieldType.DataGrid,
            fullRow: true,
            defaultValue: {},
          },
        ],
      },
    ],
  },
  {
    id: "fulfillment-center-packages",
    title: "Packages",
    subtitle: "Manage package quantities and restock dates at this location.",
    icon: createElement(LocalShippingOutlinedIcon),
    sections: [
      {
        id: "package-stock",
        fields: [
          {
            name: "packageStock",
            label: "Package inventory",
            type: AddEditProductFieldType.DataGrid,
            fullRow: true,
            defaultValue: {},
          },
        ],
      },
    ],
  },
];

export const fulfillmentCenterFormCards: AddEditProductCardConfig[] = fulfillmentCenterFormCardDefinitions.map((card) => ({
  ...card,
  sections: card.sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => ({
      required: false,
      fullRow: false,
      defaultValue: "",
      onChange: handleFulfillmentCenterFieldChange,
      ...field,
    })),
  })),
}));

/** JSON shown in the AddEditFulfillmentCenter showcase { } Data tab. */
export const addEditFulfillmentCenterDataExample = {
  cards: fulfillmentCenterFormCards,
};

export const addEditFulfillmentCenterData = {
  cards: fulfillmentCenterFormCards,
  testData: addEditFulfillmentCenterTestData,
  preview: addEditFulfillmentCenterDataExample,
};

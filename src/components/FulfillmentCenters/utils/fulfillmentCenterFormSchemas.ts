import { createElement } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import { FieldType } from "@simplishelf/polyform";
import { fulfillmentCenterFormTestData } from "./fulfillmentCenterFormTestData";
import {
  AddEditProductFieldType,
  type AddEditProductCardConfig,
  type AddEditProductValues,
} from "../../Products/AddEditProduct";

const handleFulfillmentCenterFieldChange = (_value: unknown, _name: string): void => {};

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
            endpoint: "/api/v1/warehouse/fulfillment-center/products",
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
            endpoint: "/api/v1/warehouse/fulfillment-center/packages",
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

export const addEditFulfillmentCenterTestData: AddEditProductValues = {
  ...fulfillmentCenterFormTestData,
};

/** JSON shown in the AddEditFulfillmentCenter showcase { } Data tab. */
export const addEditFulfillmentCenterDataExample = {
  cards: fulfillmentCenterFormCards,
};

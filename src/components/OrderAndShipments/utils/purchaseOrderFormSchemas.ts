import { createElement } from "react";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { FieldType } from "@simplishelf/polyform";
import {
  AddEditProductFieldType,
  type AddEditProductCardConfig,
} from "../../Products/AddEditProduct";

const handlePurchaseOrderFieldChange = (_value: unknown, _name: string): void => {};

const STATUS_OPTIONS = [
  "Draft",
  "Pending Approval",
  "Approved",
  "Rejected",
  "Partially Received",
  "Received",
  "Closed",
  "Cancelled",
].map((value) => ({ value, label: value }));

const PRIORITY_OPTIONS = ["Low", "Normal", "High", "Urgent"].map((value) => ({ value, label: value }));

/** Caller-owned prop-driven schema for AddEditPurchaseOrder. */
const purchaseOrderFormCardDefinitions: AddEditProductCardConfig[] = [
  {
    id: "purchase-order",
    title: "Purchase order",
    subtitle: "Set the vendor, delivery date, status, and terms for this order.",
    icon: createElement(AssignmentOutlinedIcon),
    sections: [
      {
        id: "order-details",
        title: "Order details",
        fields: [
          { name: "vendorNumber", label: "Vendor number", required: true, type: FieldType.Text, placeholder: "e.g. VEND-8811", defaultValue: "" },
          { name: "expectedDeliveryDate", label: "Expected delivery", type: FieldType.Date, defaultValue: "" },
          { name: "purchaseOrderStatus", label: "Status", required: true, type: FieldType.Select, data: STATUS_OPTIONS, defaultValue: "Draft" },
          { name: "priority", label: "Priority", required: true, type: FieldType.Select, data: PRIORITY_OPTIONS, defaultValue: "Normal" },
          { name: "termsConditionsHtml", label: "Terms & conditions", type: FieldType.RichText, fullRow: true, placeholder: "Enter terms and conditions...", defaultValue: "" },
        ],
      },
    ],
  },
  {
    id: "purchase-order-delivery",
    title: "Delivery destination",
    subtitle: "Set the receiving address and on-site contact for this order.",
    icon: createElement(PlaceOutlinedIcon),
    sections: [
      {
        id: "delivery-address",
        fields: [
          {
            name: "deliveryAddress",
            label: "Delivery address",
            required: true,
            type: FieldType.Address,
            fullRow: true,
            allowedCountries: ["US", "CA", "GB", "IN"],
            defaultValue: {
              nickname: "",
              nameOnAddress: "",
              streetAddress: "",
              streetAddress2: "",
              city: "",
              state: "",
              postalCode: "",
              country: "",
              emailOnAddress: "",
              phoneOnAddress: "",
            },
          },
        ],
      },
    ],
  },
  {
    id: "purchase-order-items",
    title: "Products & items",
    subtitle: "Add SKUs, variants, quantities, and unit pricing.",
    icon: createElement(ShoppingCartOutlinedIcon),
    sections: [
      {
        id: "items",
        fields: [
          {
            name: "products",
            label: "Products",
            required: true,
            type: AddEditProductFieldType.Custom,
            fullRow: true,
            defaultValue: [],
          },
        ],
      },
    ],
  },
  {
    id: "purchase-order-financials",
    title: "Financials",
    subtitle: "Review the order total and fulfillment costs.",
    icon: createElement(ReceiptLongOutlinedIcon),
    sections: [
      {
        id: "summary",
        fields: [
          {
            name: "orderSummary",
            label: "Order summary",
            type: AddEditProductFieldType.Custom,
            fullRow: true,
            defaultValue: {},
          },
        ],
      },
    ],
  },
  {
    id: "purchase-order-shipments",
    title: "Shipments",
    subtitle: "Confirmed fulfillment shipments and selected couriers.",
    icon: createElement(LocalShippingOutlinedIcon),
    sections: [
      {
        id: "shipments",
        fields: [
          {
            name: "shippingAllocations",
            label: "Shipments",
            type: AddEditProductFieldType.Custom,
            fullRow: true,
            defaultValue: [],
          },
        ],
      },
    ],
  },
  {
    id: "purchase-order-notes",
    title: "Notes",
    subtitle: "Add optional internal context for your purchasing team.",
    icon: createElement(NotesOutlinedIcon),
    sections: [
      {
        id: "internal-notes",
        fields: [
          {
            name: "notes",
            label: "Internal notes",
            type: FieldType.Textarea,
            fullRow: true,
            rows: 4,
            placeholder: "Any additional notes about this purchase order (optional)",
            defaultValue: "",
          },
        ],
      },
    ],
  },
];

export const purchaseOrderFormCards: AddEditProductCardConfig[] = purchaseOrderFormCardDefinitions.map((card) => ({
  ...card,
  sections: card.sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => ({
      required: false,
      fullRow: false,
      defaultValue: "",
      onChange: handlePurchaseOrderFieldChange,
      ...field,
    })),
  })),
}));

/** JSON shown in the AddEditPurchaseOrder showcase { } Data tab. */
export const addEditPurchaseOrderDataExample = {
  cards: purchaseOrderFormCards,
};

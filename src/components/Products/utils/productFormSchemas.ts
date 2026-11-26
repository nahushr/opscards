import { createElement } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import { FieldType } from "@simplishelf/polyform";
import { productFormTestData as catalogProductTestData } from "./productFormTestData";
import {
  AddEditProductFieldType,
  type AddEditProductCardConfig,
  type AddEditProductValues,
} from "../AddEditProduct";

const handleProductFieldChange = (_value: unknown, _name: string): void => {};

const TAX_OPTIONS = [
  { value: "general", label: "General" },
  { value: "clothing", label: "Clothing" },
  { value: "groceries", label: "Groceries" },
  { value: "prescription_drugs", label: "Prescription drugs" },
  { value: "prepared_food", label: "Prepared food" },
  { value: "digital_goods", label: "Digital goods" },
];

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD · US Dollar" },
  { value: "INR", label: "INR · Indian Rupee" },
  { value: "CAD", label: "CAD · Canadian Dollar" },
  { value: "EUR", label: "EUR · Euro" },
  { value: "GBP", label: "GBP · British Pound" },
];

const variantImages = [
  ["main", "Main image", true],
  ["top", "Top image", true],
  ["bottom", "Bottom image", true],
  ["front", "Front image", true],
  ["back", "Back image", true],
  ["right", "Right image", true],
  ["left", "Left image", true],
  ["details", "Details image", true],
  ["defect", "Defect image", false],
  ["additional1", "Additional image 1", false],
  ["additional2", "Additional image 2", false],
  ["additional3", "Additional image 3", false],
] as const;

/** Sample form schema. Hosts can replace every card and field with their own definitions. */
const productFormCardDefinitions: AddEditProductCardConfig[] = [
  {
    id: "product-details",
    title: "Product details",
    subtitle: "Basic information, requirements, and policies.",
    icon: createElement(Inventory2OutlinedIcon),
    sections: [
      {
        id: "identity",
        fields: [
          { name: "title", label: "Product title", required: true, type: FieldType.Text, fullRow: true, placeholder: "Enter product title", defaultValue: "" },
          { name: "brand", label: "Brand", required: true, type: FieldType.Text, placeholder: "e.g. Patagonia", defaultValue: "" },
          { name: "taxCategory", label: "Tax category", required: true, type: FieldType.Select, data: TAX_OPTIONS, defaultValue: "general" },
          {
            name: "categoryId",
            label: "Product category",
            required: true,
            type: AddEditProductFieldType.Category,
            fullRow: true,
            displayPathName: "categoryFullPath",
            placeholder: "Search or browse product categories",
            helperText: "Select a leaf category from the catalog taxonomy.",
            defaultValue: 0,
          },
          { name: "descriptionHtml", label: "Product description", type: FieldType.RichText, fullRow: true, placeholder: "Describe the product and its key features", defaultValue: "" },
        ],
      },
      {
        id: "requirements",
        fields: [
          { name: "minOrderQuantity", label: "Minimum order quantity", required: true, type: FieldType.Number, defaultValue: 1 },
          { name: "maxOrderQuantity", label: "Maximum order quantity", required: true, type: FieldType.Number, defaultValue: 50 },
          { name: "returnWindowDays", label: "Return window (days)", required: true, type: FieldType.Number, defaultValue: 30 },
          { name: "requiresShipping", label: "Requires shipping", type: FieldType.Switch, defaultValue: true },
          { name: "isFragile", label: "Handle as fragile", type: FieldType.Switch, defaultValue: false },
          { name: "isHazardous", label: "Contains hazardous material", type: FieldType.Switch, defaultValue: false },
          { name: "isAlcohol", label: "Contains alcohol", type: FieldType.Switch, defaultValue: false },
        ],
      },
      {
        id: "policies",
        fields: [
          { name: "warrantyInformation", label: "Warranty information", type: FieldType.RichText, fullRow: true, placeholder: "Optional warranty details", defaultValue: "" },
          { name: "returnPolicy", label: "Return policy", type: FieldType.RichText, fullRow: true, placeholder: "Describe return conditions and process", defaultValue: "" },
        ],
      },
    ],
  },
  {
    id: "product-variants",
    title: "Product variants",
    subtitle: "Variant specifications, pricing, availability, and inventory.",
    icon: createElement(SellOutlinedIcon),
    repeatable: { path: "variants", itemTitle: "Variant {index}", addLabel: "Add variant", minItems: 1, testItemCount: [6, 10] },
    sections: [
      {
        id: "variant-details",
        fields: [
          { name: "variants.{index}.sizeLabel", label: "Size / option", required: true, type: FieldType.Text, placeholder: "e.g. Medium", defaultValue: "" },
          { name: "variants.{index}.colorLabel", label: "Color name", type: FieldType.Text, placeholder: "e.g. Midnight Black", defaultValue: "" },
          { name: "variants.{index}.color", label: "Color", type: FieldType.Color, defaultValue: "" },
          { name: "variants.{index}.sku", label: "SKU", required: true, type: FieldType.Text, placeholder: "e.g. ARC-TS-089-M-BLK", defaultValue: "" },
          { name: "variants.{index}.condition", label: "Condition", required: true, type: FieldType.Select, data: [{ value: "New", label: "New" }, { value: "Like New", label: "Like new" }, { value: "Used", label: "Used" }, { value: "Refurbished", label: "Refurbished" }], defaultValue: "New" },
          { name: "variants.{index}.countryOfManufacture", label: "Country of manufacture", type: FieldType.Text, placeholder: "e.g. Canada", defaultValue: "" },
        ],
      },
      {
        id: "variant-pricing-inventory",
        fields: [
          { name: "variants.{index}.currency", label: "Currency", required: true, type: FieldType.Select, data: CURRENCY_OPTIONS, defaultValue: "USD" },
          { name: "variants.{index}.price", label: "Price", required: true, type: FieldType.Number, currencyFieldName: "variants.{index}.currency", preserveEmptyNumber: true, minimum: 0, defaultValue: "" },
          { name: "variants.{index}.discount", label: "Discount", type: FieldType.Number, currencyFieldName: "variants.{index}.currency", percentToggleFieldName: "variants.{index}.isDiscountPercent", minimum: 0, defaultValue: 0 },
          { name: "variants.{index}.isDiscountPercent", label: "Discount is a percentage", type: FieldType.Switch, defaultValue: false },
          { name: "variants.{index}.availableQuantity", label: "Available quantity", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0, integer: true, defaultValue: "" },
        ],
      },
      {
        id: "variant-fulfillment-media",
        fields: [
          { name: "variants.{index}.material", label: "Material", type: FieldType.Text, fullRow: true, placeholder: "e.g. 100% merino wool", defaultValue: "" },
          { name: "variants.{index}.weightKgs", label: "Item weight (kg)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0, defaultValue: "" },
          { name: "variants.{index}.length", label: "Item length (cm)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0, defaultValue: "" },
          { name: "variants.{index}.breadth", label: "Item breadth (cm)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0, defaultValue: "" },
          { name: "variants.{index}.height", label: "Item height (cm)", required: true, type: FieldType.Number, preserveEmptyNumber: true, minimum: 0, defaultValue: "" },
          ...variantImages.map(([key, label, required]) => ({
            name: `variants.{index}.images.${key}`,
            label,
            required,
            type: FieldType.Image,
            fullRow: false,
            gridSize: { xs: 12, sm: 4 },
            defaultValue: "",
            maxSizeMB: 5,
            accept: "image/*",
          })),
          { name: "variants.{index}.descriptionHtml", label: "Variant description", type: FieldType.RichText, fullRow: true, placeholder: "Describe this size or color variant", defaultValue: "" },
        ],
      },
      {
        id: "variant-pickup-locations",
        fields: [{
          name: "variants.{index}.pickupLocationQuantities",
          label: "Variant stock by pickup location",
          type: AddEditProductFieldType.DataGrid,
          fullRow: true,
          endpoint: "/api/v1/warehouse/pickup-locations",
          defaultValue: {},
        }],
      },
    ],
  },
  {
    id: "product-notes",
    title: "Product notes",
    subtitle: "Additional information for this product.",
    icon: createElement(NotesOutlinedIcon),
    sections: [{
      id: "internal-notes",
      fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, fullRow: true, rows: 4, placeholder: "Additional notes for the product team", defaultValue: "" }],
    }],
  },
];

export const productFormCards: AddEditProductCardConfig[] = productFormCardDefinitions.map((card) => ({
  ...card,
  sections: card.sections.map((section) => ({
    ...section,
    fields: section.fields.map((field) => ({
      required: false,
      fullRow: false,
      defaultValue: "",
      onChange: handleProductFieldChange,
      ...field,
    })),
  })),
}));

const createVariantPickupLocationStock = (variantIndex: number) =>
  Object.fromEntries(Array.from({ length: 24 }, (_, index) => [81 + index, {
    quantity: 12 + ((index * 13 + variantIndex * 7) % 140),
    lastRestockDate: `2026-10-${String(1 + ((index + variantIndex) % 26)).padStart(2, "0")}`,
  }]));

export const addEditProductTestData: AddEditProductValues = {
  ...catalogProductTestData,
  variants: (catalogProductTestData.variants ?? []).map((variant: Record<string, any>, variantIndex: number) => ({
    ...variant,
    pickupLocationQuantities: createVariantPickupLocationStock(variantIndex),
  })),
};

/** JSON shown in the AddEditProduct showcase { } Data tab. */
export const addEditProductDataExample = {
  cards: productFormCards,
};


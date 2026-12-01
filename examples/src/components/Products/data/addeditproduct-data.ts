import { createElement } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import { ALL_COUNTRIES, FieldType } from "@simplishelf/polyform";
import {
  AddEditProductFieldType,
  PACKAGE_GRID_COLUMNS,
  PICKUP_LOCATION_GRID_COLUMNS,
  PRODUCT_GRID_COLUMNS,
  type AddEditProductCardConfig,
  type AddEditProductValues,
  type FulfillmentCenterDetailsCardLabels,
  type PickupLocationGridProps,
  type ProductImageGalleryLabels,
} from "@simplishelf/opscards";
import { fetchPickupLocations, fetchProducts, mockPackageService, mockProductService } from "../../../services";
import { sampleFulfillmentCenterDetailsCardLabels } from "../../FulfillmentCenters/data/fulfillmentcenterdetailscard-data";
import { pickupLocationExternalIdentifierOptions, tableGridLabels } from "../../Tables/data";
import { sampleProductImageGalleryLabels } from "./productimagegallery-data";

/** Fetches sample product form values from mockProductService (serverProducts.json + serverProductVariants.json). */
export function getAddEditProductTestData(): AddEditProductValues {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const allLocations = fetchPickupLocations({ start: 0, end: 500 });
  return {
    title: product.title,
    brand: product.brand,
    taxCategory: product.taxCategory,
    categoryId: product.categoryId,
    categoryFullPath: product.categoryFullPath,
    descriptionHtml: product.descriptionHtml,
    isFragile: product.isFragile,
    requiresShipping: product.requiresShipping,
    isHazardous: product.isHazardous,
    isAlcohol: product.isAlcohol,
    minOrderQuantity: product.minOrderQuantity,
    maxOrderQuantity: product.maxOrderQuantity,
    returnWindowDays: product.returnWindowDays,
    warrantyInformation: product.warrantyInformation,
    returnPolicy: product.returnPolicy,
    notes: product.notes,
    variants: product.variants.map((variant) => {
      const mappedById = new Map(variant.pickupLocations.map((loc) => [loc.pickupLocationId, loc]));
      const pickupLocationQuantities = Object.fromEntries(
        allLocations.map((loc) => {
          const mapped = mappedById.get(loc.pickupLocationId);
          return [
            loc.pickupLocationId,
            {
              quantity: mapped?.availableStock ?? loc.availableStock,
              lastRestockDate: mapped?.lastRestockDate ?? loc.lastRestockDate ?? null,
            },
          ];
        }),
      );
      return {
        sizeLabel: variant.sizeLabel,
        colorLabel: variant.colorLabel,
        color: variant.color,
        sku: variant.sku,
        price: variant.price,
        discount: variant.discount,
        isDiscountPercent: variant.isDiscountPercent,
        currency: variant.currency,
        availableQuantity: variant.availableQuantity,
        countryOfManufacture: variant.countryOfManufacture,
        condition: variant.condition,
        material: variant.material,
        descriptionHtml: variant.descriptionHtml,
        weightKgs: variant.weightKgs,
        length: variant.length,
        breadth: variant.breadth,
        height: variant.height,
        packageWeightKgs: variant.packageWeightKgs,
        packageLength: variant.packageLength,
        packageBreadth: variant.packageBreadth,
        packageHeight: variant.packageHeight,
        images: variant.images,
        pickupLocationQuantities,
      };
    }),
  };
}

export interface ProductSelectOption {
  value: string;
  label: string;
}

export interface AddEditProductPreviewConfig {
  cards: AddEditProductCardConfig[];
}

export interface AddEditProductShowcaseData {
  cards: AddEditProductCardConfig[];
  testData: AddEditProductValues;
  preview: AddEditProductPreviewConfig;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationDetailsLabels: FulfillmentCenterDetailsCardLabels;
  pickupLocationGridProps: Partial<PickupLocationGridProps>;
}

export const productFormTestData: AddEditProductValues = getAddEditProductTestData();

const handleProductFieldChange = (_value: unknown, _name: string): void => {};

const TAX_OPTIONS: ProductSelectOption[] = [
  { value: "general", label: "General" },
  { value: "clothing", label: "Clothing" },
  { value: "groceries", label: "Groceries" },
  { value: "prescription_drugs", label: "Prescription drugs" },
  { value: "prepared_food", label: "Prepared food" },
  { value: "digital_goods", label: "Digital goods" },
];

const CURRENCY_OPTIONS: ProductSelectOption[] = [
  { value: "USD", label: "USD · US Dollar" },
  { value: "INR", label: "INR · Indian Rupee" },
  { value: "CAD", label: "CAD · Canadian Dollar" },
  { value: "EUR", label: "EUR · Euro" },
  { value: "GBP", label: "GBP · British Pound" },
];

const COUNTRY_OPTIONS: ProductSelectOption[] = ALL_COUNTRIES.map((country) => ({
  value: country.name,
  label: `${country.flag} ${country.name}`,
}));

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
          { name: "variants.{index}.countryOfManufacture", label: "Country of manufacture", type: FieldType.Select, data: COUNTRY_OPTIONS, defaultValue: "" },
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
          columns: [
            PICKUP_LOCATION_GRID_COLUMNS.LOCATION_NAME,
            PICKUP_LOCATION_GRID_COLUMNS.EXTERNAL_IDS,
            PICKUP_LOCATION_GRID_COLUMNS.INVENTORY,
            PICKUP_LOCATION_GRID_COLUMNS.CREATED_AT,
            PICKUP_LOCATION_GRID_COLUMNS.PRODUCT_STOCK,
            PICKUP_LOCATION_GRID_COLUMNS.LAST_RESTOCKED_AT,
          ],
          inventoryEndpoints: {
            products: {
              endpoint: "/api/v1/products",
              fetchData: (request) => mockProductService.fetchData(request),
              columns: [
                PRODUCT_GRID_COLUMNS.PRODUCT_DETAILS,
                PRODUCT_GRID_COLUMNS.TAX_CATEGORY,
                PRODUCT_GRID_COLUMNS.TAGS,
                PRODUCT_GRID_COLUMNS.ORDER_WARRANTY_RETURNS,
                PRODUCT_GRID_COLUMNS.CREATED_BY_USER_INFO,
              ],
            },
            packages: {
              endpoint: "/api/v1/packages",
              fetchData: (request) => mockPackageService.fetchData(request),
              columns: [
                PACKAGE_GRID_COLUMNS.PACKAGE_DETAILS,
                PACKAGE_GRID_COLUMNS.PACKAGE_METRICS,
                PACKAGE_GRID_COLUMNS.PICKUP_LOCATIONS,
                PACKAGE_GRID_COLUMNS.CREATED_BY_USER_INFO,
              ],
            },
          },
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

export const addEditProductTestData: AddEditProductValues = {
  ...productFormTestData,
};

export const addEditProductDataExample: AddEditProductPreviewConfig = {
  cards: productFormCards,
};

export const addEditProductPickupLocationGridProps: Partial<PickupLocationGridProps> = {
  labels: tableGridLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  locationDetailsLabels: sampleFulfillmentCenterDetailsCardLabels,
  externalIdentifierOptions: pickupLocationExternalIdentifierOptions,
  showRestockDateColumn: true,
};

export const addEditProductData: AddEditProductShowcaseData = {
  cards: productFormCards,
  testData: addEditProductTestData,
  preview: addEditProductDataExample,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  locationDetailsLabels: sampleFulfillmentCenterDetailsCardLabels,
  pickupLocationGridProps: addEditProductPickupLocationGridProps,
};

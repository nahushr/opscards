import type { ComponentDoc } from "../../../types";

export const productPickerCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-picker-card",
  name: "ProductPickerCard",
  description: "Compact select-and-add card with variant, color, size, and packaging type dropdown selectors; accepts single products or arrays for multi-product grids.",
  tags: ["Selection", "Picker", "PO Builder", "Packaging Dropdown"],
  props: [
    { name: "product", type: "ProductPickerProduct", required: false, description: "Single product record with variants and stock levels." },
    { name: "products / items", type: "readonly ProductPickerProduct[]", required: false, description: "Array of products rendered as multiple picker cards in a responsive grid." },
    { name: "packagingOptions", type: "readonly (string | ProductPickerPackagingOption)[]", required: false, description: "Packaging type dropdown choices populated when picking a product for a purchase order or shipment." },
    { name: "labels", type: "Partial<ProductPickerCardLabels>", required: false, description: "Visible labels for packaging dropdown, stock badges, variant controls, quantity, price, and add actions." },
    { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "List of currently selected product/variant lines." },
    { name: "onAdd", type: "(productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void", required: true, description: "Callback when a variant and packaging configuration are added." },
    { name: "onPackagingChange", type: "(packagingType: string, productId: number, variantId?: number) => void", required: false, description: "Fires when the user selects a packaging type from the dropdown." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives variant, packaging, quantity, price, and add interaction telemetry." },
    { name: "renderImage", type: "(params: { variant; images }) => ReactNode", required: false, description: "Optional host-rendered image gallery for the selected variant." },
  ],
  dataSchema: {
    name: "ProductPickerCardProps",
    description: "Product picker schema supporting multi-product arrays, variant selection, and packaging type dropdown options.",
    typescriptInterface: `export interface ProductPickerCardProps {
  product?: ProductPickerProduct;
  products?: readonly ProductPickerProduct[];
  items?: readonly ProductPickerProduct[];
  packagingOptions?: readonly (string | { value: string; label: string })[];
  labels?: Partial<ProductPickerCardLabels>;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
  onAdd: (productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void;
  onPackagingChange?: (packagingType: string, productId: number, variantId?: number) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "products / items", type: "ProductPickerProduct[]", required: false, description: "Array of catalog items displayed as multi-card pickers." },
      { name: "packagingOptions", type: "Array<{ value: string; label: string } | string>", required: false, description: "Dropdown choices for container/packaging type." },
      { name: "products[].variants[]", type: "ProductPickerVariant[]", required: true, description: "Variants with SKU, size, color, price, discount, and stock." },
    ],
  },
};

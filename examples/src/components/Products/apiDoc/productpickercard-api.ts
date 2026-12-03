import type { ComponentDoc } from "../../../types";

export const productPickerCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-picker-card",
  name: "ProductPickerCard",
  description: "Compact select-and-add card extending OpsBaseComponentProps with cascading Size -> Color -> Packaging selectors driven directly by variant combinations.",
  tags: ["Selection", "Picker", "PO Builder", "Variants"],
  props: [
    { name: "product / products / items", type: "ProductPickerProduct | readonly ProductPickerProduct[]", required: false, description: "Single product or array rendered in a responsive picker grid." },
    { name: "labels", type: "Partial<ProductPickerCardLabels>", required: false, description: "Labels for stock badges, Size/Color/Packaging selectors, quantity, price, and add actions." },
    { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "Currently selected product/variant lines." },
    { name: "onAdd", type: "(productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void", required: true, description: "Callback when a variant is added." },
    { name: "onPackagingChange / renderImage", type: "callbacks", required: false, description: "Packaging dropdown change handler and optional custom image gallery renderer." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Hides outer white background card frame (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, CatalogVariantCore

export interface ProductPickerCardProps extends OpsBaseComponentProps {
  product?: ProductPickerProduct;
  products?: readonly ProductPickerProduct[];
  items?: readonly ProductPickerProduct[];
  labels?: Partial<ProductPickerCardLabels>;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
  onAdd: (productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void;
  onPackagingChange?: (packagingType: string, productId: number, variantId?: number) => void;
  renderImage?: (params: { variant: { id: number; label: string }; images: Array<{ url: string; label: string }> }) => ReactNode;
}

export interface ProductPickerVariant extends Partial<CatalogVariantCore> {
  productVariantId: number;
  images?: Record<string, string>;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
  testId?: string;
}

export interface ProductPickerProduct extends Partial<Omit<CatalogVariantCore, "currency">> {
  productId: number;
  title: string;
  currency: string;
  brand?: string;
  variants: ProductPickerVariant[];
  testId?: string;
}`,
  },
};

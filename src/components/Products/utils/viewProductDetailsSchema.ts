import { OpsViewFieldType, type OpsViewCardConfig } from "../../Content/OpsViewSchemaRenderer";

export const viewProductDetailsSchemaCards: OpsViewCardConfig[] = [
  {
    id: "product-details",
    title: "Product details",
    subtitle: "Basic information, requirements, and policies",
    icon: "inventory",
    sections: [
      {
        fields: [
          { name: "title", label: "Title", type: OpsViewFieldType.Text },
          { name: "brand", label: "Brand", type: OpsViewFieldType.Text },
          { name: "taxCategory", label: "Tax category", type: OpsViewFieldType.Text },
          { name: "categoryFullPath", label: "Category", type: OpsViewFieldType.Text },
          { name: "minOrderQuantity", label: "Minimum order quantity", type: OpsViewFieldType.Number },
          { name: "maxOrderQuantity", label: "Maximum order quantity", type: OpsViewFieldType.Number },
          { name: "returnWindowDays", label: "Return window (days)", type: OpsViewFieldType.Number },
        ],
      },
      {
        layout: "chips",
        fields: [
          { name: "isFragile", label: "Fragile", type: OpsViewFieldType.Chip },
          { name: "requiresShipping", label: "Requires shipping", type: OpsViewFieldType.Chip },
          { name: "isHazardous", label: "Hazardous", type: OpsViewFieldType.Chip },
          { name: "isAlcohol", label: "Alcohol", type: OpsViewFieldType.Chip },
        ],
      },
      {
        layout: "rich",
        fields: [
          { name: "warrantyInformation", label: "Warranty information", icon: "warranty", type: OpsViewFieldType.RichText },
          { name: "returnPolicy", label: "Return policy", icon: "returns", type: OpsViewFieldType.RichText },
        ],
      },
    ],
  },
  {
    id: "product-variants",
    title: "Product variants",
    subtitle: "Variant specifications, pricing, availability, and inventory",
    icon: "sell",
    repeatable: {
      path: "variants",
      idField: "productVariantId",
      itemTitleTemplate: "Variant {index} · {size} · {color}",
      expandAriaTemplate: "Expand {variant}",
      collapseAriaTemplate: "Collapse {variant}",
      emptyMessage: "No variants available",
    },
    sections: [
      {
        title: "Variant details",
        icon: "info",
        fields: [
          { name: "sizeLabel", label: "Size", type: OpsViewFieldType.Text },
          { name: "sku", label: "SKU", type: OpsViewFieldType.Text },
          { name: "colorLabel", label: "Color", type: OpsViewFieldType.Text },
          { name: "color", label: "Color value", type: OpsViewFieldType.Color },
          { name: "hsCode", label: "HS code", type: OpsViewFieldType.Text },
          { name: "condition", label: "Condition", type: OpsViewFieldType.Text },
          { name: "price", label: "Price", type: OpsViewFieldType.Currency, currencyFieldName: "currency" },
          { name: "modificationHtml", label: "Modification details", icon: "editNote", type: OpsViewFieldType.RichText },
          { name: "descriptionHtml", label: "Description", icon: "description", type: OpsViewFieldType.RichText },
        ],
      },
      { fields: [{ name: "images", label: "Images", icon: "images", type: OpsViewFieldType.ImageGallery }] },
      { fields: [{ name: "pickupLocations", label: "Inventory", icon: "warehouse", type: OpsViewFieldType.Locations }] },
    ],
  },
  {
    id: "product-notes",
    title: "Product notes",
    subtitle: "Additional information for this product",
    icon: "notes",
    sections: [{ fields: [{ name: "notes", label: "Product notes", type: OpsViewFieldType.Text }] }],
  },
  {
    id: "product-audit",
    title: "Record activity",
    icon: "history",
    sections: [{ fields: [{ name: "", type: OpsViewFieldType.AuditTrail }] }],
  },
];

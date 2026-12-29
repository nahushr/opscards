import { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsModal,
  OpsModalWithTabs,
  OpsProductVariantModal,
  OpsPressable,
} from "@simplishelf/opscards";
import { sampleDialogConfig, sampleProductVariantTabs, sampleLargeProductVariants } from "./data";
import { sampleProductImageGalleryLabels } from "../Products/data";
import { propDrivenComponentCode } from "../propDrivenComponentCode";

const opsModalWithTabsCode = propDrivenComponentCode("OpsModalWithTabs");
const opsProductVariantModalCode = propDrivenComponentCode("OpsProductVariantModal");

export const dialogComponents: ComponentDoc[] = [
  {
    id: "ops-modal",
    name: "OpsModal",
    category: "Dialog",
    description: "Plain modal with a close control and scrollable content. It has no action buttons by default.",
    tags: ["Modal", "Dialog", "Tabs"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Whether modal is visible." },
      { name: "onClose", type: "(event, reason) => void", required: false, description: "Dismiss callback for backdrop, escape, or close button." },
      { name: "title / subtitle", type: "ReactNode", required: false, description: "Optional heading content." },
      { name: "children", type: "ReactNode", required: true, description: "Modal body." },
      { name: "actions", type: "ReactNode", required: false, description: "Optional caller-provided footer actions; none are shown by default." },
      { name: "tabs / activeTab / onTabChange", type: "OpsModalTab[] / string / (id) => void", required: false, description: "Optional accessible tab navigation for modal content." },
      { name: "wrapContent", type: "boolean", required: false, default: "false", description: "Wrap modal children in the standard scrollable content area." },
    ],
    dataPreview: {
      open: true,
      closeButtonLabel: "Close modal",
      title: "Dispatch details",
      subtitle: "Warehouse transfer WH-2048",
      children: "Transfer is ready for carrier pickup at the Toronto West Hub.",
      wrapContent: true,
    },
    code: propDrivenComponentCode("OpsModal"),
    render: function RenderOpsModal() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <OpsPressable
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Base OpsModal
          </OpsPressable>
          <OpsModal
            open={open}
            onClose={() => setOpen(false)}
            closeButtonLabel="Close modal"
            title="Dispatch details"
            subtitle="Warehouse transfer WH-2048"
            wrapContent
          >
            <p style={{ margin: 0 }}>
              Transfer is ready for carrier pickup at the Toronto West Hub.
            </p>
          </OpsModal>
        </div>
      );
    },
  },
  {
    id: "ops-modal-with-tabs",
    name: "OpsModalWithTabs",
    category: "Dialog",
    description: "Accessible tabbed modal with scrollable product variant tabs, preview thumbnails, high-resolution media stage, previous/next controls, and interactive thumbnail filmstrip.",
    tags: ["Modal", "Dialog", "Tabs", "Product Photos", "Variants", "Gallery"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Whether modal is visible." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback for backdrop, escape, or close button." },
      { name: "labels", type: "OpsModalWithTabsLabels", required: true, description: "All visible image labels, modal controls, alt text, image counts, and accessible names." },
      { name: "title / subtitle", type: "ReactNode", required: false, description: "Optional modal heading. If title is omitted, labels.galleryTitle is used." },
      { name: "tabs", type: "OpsModalWithTabsTab[]", required: true, description: "List of tabs with title (size), subtitle (color), color dot, preview thumbnail, images, or custom content." },
      { name: "activeTabId / onTabChange", type: "string | number / (id) => void", required: false, description: "Controlled selected tab identifier and change handler." },
      { name: "activeImageIndex / onImageIndexChange", type: "number / (index) => void", required: false, description: "Controlled active image index within the selected variant and change handler." },
      { name: "maxWidth / fullWidth", type: "OpsModalMaxWidth / boolean", required: false, default: "'lg' / true", description: "Modal container dimensions and responsiveness." },
    ],
    dataPreview: {
      open: true,
      title: "Product photos",
      subtitle: "Quilted Arctic Parka · 4 Variants",
      labels: sampleProductImageGalleryLabels,
      tabs: sampleProductVariantTabs,
    },
    code: opsModalWithTabsCode,
    render: function RenderOpsModalWithTabs() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <OpsPressable
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch OpsModalWithTabs
          </OpsPressable>
          <OpsModalWithTabs
            open={open}
            onClose={() => setOpen(false)}
            title="Product photos"
            subtitle="Quilted Arctic Parka · 4 Variants"
            labels={sampleProductImageGalleryLabels}
            tabs={sampleProductVariantTabs}
          />
        </div>
      );
    },
  },
  {
    id: "ops-product-variant-modal",
    name: "OpsProductVariantModal",
    category: "Dialog",
    description: "Scalable multi-attribute variant & packaging modal with dedicated searchable dropdowns for 50-100+ sizes, colors with swatches, and packaging types/quantities, quick SKU search, high-res photo stage, and inventory breakdown.",
    tags: ["Modal", "Dialog", "Variants", "Packaging", "Colors", "Sizes", "Dropdown", "Scale 100+"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Whether modal is visible." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback for backdrop, escape, or close button." },
      { name: "variants", type: "OpsProductVariantItem[]", required: true, description: "Full list of variants (supports 100+ items) with size, color, packageType, sku, price, stock, and photos." },
      { name: "labels", type: "OpsProductVariantModalLabels", required: true, description: "Caller-owned copy and formatting: selector names, empty states, image labels and controls, quantity wording, search prompts, and fallback labels." },
      { name: "title / subtitle", type: "ReactNode", required: false, description: "Optional heading content. If omitted, title and subtitle use labels.variantInspectorTitle and labels.variantInspectorSubtitleTemplate." },
      { name: "selectedVariantId / onVariantChange", type: "string | number / (variant) => void", required: false, description: "Controlled active variant ID and change handler." },
      { name: "initialVariantId", type: "string | number", required: false, description: "Pre-fills color, size, and packaging to match this variant on open." },
      { name: "maxWidth / fullWidth", type: "OpsModalMaxWidth / boolean", required: false, default: "'lg' / true", description: "Modal container dimensions and responsiveness." },
    ],
    dataSchema: {
      name: "OpsProductVariantModalLabels",
      description: "Required caller-supplied copy used by the variant and package selector, quick search, image browser, empty states, and accessible controls.",
      typescriptInterface: `export interface OpsProductVariantModalLabels extends OpsModalWithTabsLabels {
  variantInspectorTitle: string;
  variantInspectorSubtitleTemplate: string; // {count}
  emptyVariantsMessage: string;
  unprovidedAttributeLabel: string;
  singleUnitPackageLabel: string;
  packageQuantityTemplate: string; // {quantity}
  colorSelectorLabel: string;
  sizeSelectorLabel: string;
  packagingSelectorLabel: string;
  selectPlaceholder: string;
  noSearchResultsTemplate: string; // {query}
  optionCountTemplate: string; // {count}
  availableLabel: string;
  noMatchLabel: string;
  packageUnitBadgeTemplate: string; // {count}
  packageSearchTemplate: string; // {count}
  colorSearchTemplate: string; // {count}
  sizeSearchTemplate: string; // {count}
  skuSearchPlaceholder: string;
  clearSkuSearchAriaLabel: string;
  noPhotographyTemplate: string; // {variantLabel}
}`,
      fields: [
        { name: "variantInspectorTitle", type: "string", required: true, description: "Fallback dialog title when title is omitted." },
        { name: "variantInspectorSubtitleTemplate", type: "string", required: true, description: "Fallback subtitle; supports {count} for the number of variant combinations." },
        { name: "emptyVariantsMessage", type: "string", required: true, description: "Shown when variants is an empty array; no synthetic variant is generated." },
        { name: "unprovidedAttributeLabel", type: "string", required: true, description: "Fallback value for missing color or size values in supplied variant records." },
        { name: "singleUnitPackageLabel / packageQuantityTemplate", type: "string", required: true, description: "Package display fallback. Quantity template supports {quantity}." },
        { name: "colorSelectorLabel / sizeSelectorLabel / packagingSelectorLabel", type: "string", required: true, description: "Visible names for the three attribute selectors." },
        { name: "selectPlaceholder", type: "string", required: true, description: "Selector prompt shown when there is no selected option." },
        { name: "noSearchResultsTemplate", type: "string", required: true, description: "Empty search result message; supports {query}." },
        { name: "optionCountTemplate", type: "string", required: true, description: "Option count badge; supports {count}." },
        { name: "availableLabel / noMatchLabel", type: "string", required: true, description: "Selector status badges for available and unmatched combinations." },
        { name: "packageUnitBadgeTemplate", type: "string", required: true, description: "Package quantity badge; supports {count}." },
        { name: "packageSearchTemplate / colorSearchTemplate / sizeSearchTemplate", type: "string", required: true, description: "Search placeholders for each selector; support {count}." },
        { name: "skuSearchPlaceholder / clearSkuSearchAriaLabel", type: "string", required: true, description: "Quick SKU/UPC input prompt and its clear control's accessible name." },
        { name: "noPhotographyTemplate", type: "string", required: true, description: "Missing-image message; supports {variantLabel}." },
        { name: "OpsModalWithTabsLabels fields", type: "OpsModalWithTabsLabels", required: true, description: "The inherited gallery title, modal controls, image descriptions, counters, and image-type labels." },
      ],
    },
    dataPreview: {
      open: true,
      title: "Thermal Shell Heavyweight Parka",
      subtitle: "Variant & Packaging Photo Inspector · 144 Combinations",
      labels: sampleProductImageGalleryLabels,
      variants: sampleLargeProductVariants,
      initialVariantId: "var-olv-m-1",
    },
    code: opsProductVariantModalCode,
    render: function RenderOpsProductVariantModal() {
      const [open, setOpen] = useState(false);

      return (
        <div style={{ padding: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "8px" }}>
            <OpsPressable
              type="button"
              className="sandbox-btn"
              style={{
                padding: "9px 18px",
                cursor: "pointer",
                backgroundColor: "#087d70",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "14px",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 2px 4px rgba(8, 125, 112, 0.2)",
              }}
              onClick={() => setOpen(true)}
              data-test-id="launch-product-variant-modal-btn"
            >
              <span>Launch Variant & Packaging Inspector</span>
              <span style={{ backgroundColor: "rgba(255,255,255,0.2)", padding: "1px 7px", borderRadius: "10px", fontSize: "12px" }}>
                144 SKUs
              </span>
            </OpsPressable>
          </div>
          <OpsProductVariantModal
            open={open}
            onClose={() => setOpen(false)}
            title="Thermal Shell Heavyweight Parka"
            subtitle="Variant & Packaging Photo Inspector · 144 Combinations"
            labels={sampleProductImageGalleryLabels}
            variants={sampleLargeProductVariants}
            initialVariantId="var-olv-m-1"
          />
        </div>
      );
    },
  },
];

export const dialogCategory: FeatureGroup = {
  id: "Dialog",
  name: "Dialogs & Modals",
  icon: "dialog",
  badge: `${dialogComponents.length} Cards`,
  description: "A composable modal, product variant tabbed modal, and reusable delete confirmations.",
  components: dialogComponents,
};

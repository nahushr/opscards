import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsModal,
  OpsConfirmDialog,
  ConfirmationDialog,
  OpsModalWithTabs,
  OpsProductVariantModal,
  OpsPressable,
} from "@simplishelf/opscards";
import { sampleDialogConfig, sampleProductVariantTabs, sampleLargeProductVariants } from "./data";
import { sampleProductImageGalleryLabels } from "../Products/data";

const opsModalWithTabsCode = `import React, { useState } from "react";
import { OpsModalWithTabs, OpsPressable, type OpsModalWithTabsTab, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const tabs: OpsModalWithTabsTab[] = ${JSON.stringify(sampleProductVariantTabs, null, 2)};
const labels: ProductImageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};

export default function OpsModalWithTabsExample() {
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
        labels={labels}
        tabs={tabs}
      />
    </div>
  );
}`;

const opsProductVariantModalCode = `import React, { useState } from "react";
import { OpsProductVariantModal, OpsPressable, type OpsProductVariantItem, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const variants: OpsProductVariantItem[] = ${JSON.stringify(sampleLargeProductVariants)};
const labels: ProductImageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels)};

export default function OpsProductVariantModalExample() {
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
        labels={labels}
        variants={variants}
        initialVariantId="var-olv-m-1"
      />
    </div>
  );
}`;

export const dialogComponents: ComponentDoc[] = [
  {
    id: "ops-confirm-dialog",
    name: "OpsConfirmDialog",
    category: "Dialog",
    description: "Accessible yes/no confirmation dialog with customizable button labels and async pending state.",
    tags: ["Confirm", "Yes / No", "Critical Action"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Visibility state." },
      { name: "title", type: "string", required: true, description: "Dialog title headline." },
      { name: "message", type: "string | ReactNode", required: true, description: "Confirmation explanation message." },
      { name: "confirmLabel", type: "string", required: true, description: "Caller-supplied text for the affirmative button." },
      { name: "cancelLabel", type: "string", required: true, description: "Caller-supplied text for the negative button." },
      { name: "closeButtonLabel", type: "string", required: true, description: "Accessible label for the modal close control." },
      { name: "processingLabel", type: "string", required: true, description: "Caller-supplied button text while the confirmation is pending." },
      { name: "onConfirm", type: "() => void", required: true, description: "Confirm click callback." },
      { name: "onClose", type: "() => void", required: true, description: "Cancel/close callback." },
    ],
    code: `import React, { useState } from "react";
import { OpsConfirmDialog, OpsPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsConfirmDialogExample() {
  const config = ${JSON.stringify(sampleDialogConfig, null, 2)};
  const [open, setOpen] = useState(false);

  return (
    <div>
      <OpsPressable
        type="button"
        style={{ padding: "10px 18px", borderRadius: "8px", backgroundColor: "#dc2626", color: "#fff", border: "none", cursor: "pointer" }}
        onClick={() => setOpen(true)}
      >
        {config.triggerLabel}
      </OpsPressable>

      <OpsConfirmDialog
        open={open}
        title={config.title}
        message={config.content}
        confirmLabel={config.confirmLabel}
        cancelLabel={config.cancelLabel}
        closeButtonLabel={config.closeButtonLabel}
        processingLabel={config.processingLabel}
        onConfirm={() => {
          alert(config.confirmationAlert);
          setOpen(false);
        }}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}`,
    render: function RenderOpsConfirmDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <OpsPressable
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer", borderColor: "#fca5a5", color: "#b91c1c" }}
            onClick={() => setOpen(true)}
          >
            {sampleDialogConfig.triggerLabel}
          </OpsPressable>
          <OpsConfirmDialog
            open={open}
            title={sampleDialogConfig.title}
            message={sampleDialogConfig.content}
            confirmLabel={sampleDialogConfig.confirmLabel}
            cancelLabel={sampleDialogConfig.cancelLabel}
            closeButtonLabel={sampleDialogConfig.closeButtonLabel}
            processingLabel={sampleDialogConfig.processingLabel}
            onConfirm={() => {
              alert(sampleDialogConfig.confirmationAlert);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        </div>
      );
    },
  },
  {
    id: "confirmation-dialog",
    name: "ConfirmationDialog",
    category: "Dialog",
    description: "Industry-standard workflow confirmation and rejection dialog with severity tones, item details, structured reason selection, and audit notes.",
    tags: ["Confirmation", "Reject", "Approval", "Workflow", "Dialog"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Visibility state." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback." },
      { name: "onConfirm", type: "(data: { reason?: string; notes?: string }) => void", required: true, description: "Confirm callback." },
      { name: "title", type: "string", required: true, description: "Dialog title headline." },
      { name: "tone", type: "danger | warning | info | success", required: false, default: "danger", description: "Severity tone." },
      { name: "itemDetails", type: "ConfirmationDialogItemDetail[]", required: false, description: "Contextual metadata rows." },
      { name: "showReason", type: "boolean", required: false, description: "Whether to render structured reason select." },
      { name: "showNotes", type: "boolean", required: false, description: "Whether to show internal audit notes textarea." },
      { name: "showCancelButton", type: "boolean", required: false, default: "true", description: "Whether to show the secondary cancel button." },
      { name: "confirmLabel", type: "string", required: false, description: "Confirm button text." },
      { name: "cancelLabel", type: "string", required: false, description: "Cancel button text." },
    ],
    code: `import React, { useState } from "react";
import { ConfirmationDialog, OpsPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ConfirmationDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <OpsPressable
        type="button"
        style={{ padding: "8px 16px", borderRadius: "8px", backgroundColor: "#dc2626", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
        onClick={() => setOpen(true)}
      >
        Reject Purchase Order
      </OpsPressable>

      <ConfirmationDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Reject Purchase Order · PO-1003"
        tone="danger"
        message="Are you sure you want to reject purchase order PO-1003 from Black Diamond Supplies? This action will mark the purchase order as rejected, prevent further fulfillment, and notify the vendor."
        itemDetails={[
          { label: "Purchase Order", value: "PO-1003" },
          { label: "Vendor", value: "Black Diamond Supplies" },
          { label: "Order Total", value: "$4,850.00" },
        ]}
        showReason
        showNotes
        confirmLabel="Reject Purchase Order"
        showCancelButton={false}
        onConfirm={({ reason, notes }) => {
          alert(\`Rejected with reason: \${reason}, notes: \${notes}\`);
          setOpen(false);
        }}
      />
    </div>
  );
}`,
    render: function RenderConfirmationDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <OpsPressable
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer", backgroundColor: "#fef2f2", borderColor: "#fca5a5", color: "#b91c1c", fontWeight: 600 }}
            onClick={() => setOpen(true)}
          >
            Launch Reject Confirmation Dialog
          </OpsPressable>
          <ConfirmationDialog
            open={open}
            onClose={() => setOpen(false)}
            title="Reject Purchase Order · PO-1003"
            tone="danger"
            message="Are you sure you want to reject purchase order PO-1003 from Black Diamond Supplies? This action will mark the purchase order as rejected, prevent further fulfillment, and notify the vendor."
            itemDetails={[
              { label: "Purchase Order", value: "PO-1003" },
              { label: "Vendor", value: "Black Diamond Supplies" },
              { label: "Order Total", value: "$4,850.00" },
            ]}
            showReason
            showNotes
            confirmLabel="Reject Purchase Order"
            showCancelButton={false}
            onConfirm={() => {
              setOpen(false);
            }}
          />
        </div>
      );
    },
  },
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
    code: `import React, { useState } from "react";
import { OpsModal, OpsPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <OpsPressable type="button" onClick={() => setOpen(true)}>Open Modal</OpsPressable>
      <OpsModal
        open={open}
        onClose={() => setOpen(false)}
        title="Dispatch details"
        subtitle="Warehouse transfer WH-2048"
        wrapContent
      >
        <p>Transfer is ready for carrier pickup at the Toronto West Hub.</p>
      </OpsModal>
    </div>
  );
}`,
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

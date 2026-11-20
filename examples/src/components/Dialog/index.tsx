import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsModal,
  OpsConfirmDialog,
  OpsModalWithTabs,
  OpsProductVariantModal,
  type OpsModalWithTabsTab,
  type OpsProductVariantItem,
} from "@simplishelf/opscards";
import { sampleDialogConfig, sampleProductVariantTabs, sampleLargeProductVariants } from "./data";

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
      { name: "confirmLabel", type: "string", required: false, default: "'Yes'", description: "Custom text for the affirmative button." },
      { name: "cancelLabel", type: "string", required: false, default: "'No'", description: "Custom text for the negative button." },
      { name: "onConfirm", type: "() => void", required: true, description: "Confirm click callback." },
      { name: "onClose", type: "() => void", required: true, description: "Cancel/close callback." },
    ],
    code: `import React, { useState } from "react";
import { OpsConfirmDialog } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsConfirmDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        style={{ padding: "10px 18px", borderRadius: "8px", backgroundColor: "#dc2626", color: "#fff", border: "none", cursor: "pointer" }}
        onClick={() => setOpen(true)}
      >
        Delete Consignment
      </button>

      <OpsConfirmDialog
        open={open}
        title="Cancel Freight Dispatch?"
        message="This will void tracking #FX-9918230912 and notify the carrier. This cannot be undone."
        confirmLabel="Yes, Void Consignment"
        onConfirm={() => {
          alert("Consignment voided!");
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
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer", borderColor: "#fca5a5", color: "#b91c1c" }}
            onClick={() => setOpen(true)}
          >
            Launch Confirmation Dialog
          </button>
          <OpsConfirmDialog
            open={open}
            title={sampleDialogConfig.title}
            message={sampleDialogConfig.content}
            confirmLabel={sampleDialogConfig.confirmLabel}
            cancelLabel={sampleDialogConfig.cancelLabel}
            onConfirm={() => {
              alert("Action confirmed!");
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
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
import { OpsModal } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Open Modal</button>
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
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Base OpsModal
          </button>
          <OpsModal
            open={open}
            onClose={() => setOpen(false)}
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
      { name: "title / subtitle", type: "ReactNode", required: false, default: "'Product photos'", description: "Modal title headline and optional subtitle." },
      { name: "tabs", type: "OpsModalWithTabsTab[]", required: true, description: "List of tabs with title (size), subtitle (color), color dot, preview thumbnail, images, or custom content." },
      { name: "activeTabId / onTabChange", type: "string | number / (id) => void", required: false, description: "Controlled selected tab identifier and change handler." },
      { name: "activeImageIndex / onImageIndexChange", type: "number / (index) => void", required: false, description: "Controlled active image index within the selected variant and change handler." },
      { name: "maxWidth / fullWidth", type: "OpsModalMaxWidth / boolean", required: false, default: "'lg' / true", description: "Modal container dimensions and responsiveness." },
    ],
    code: `import React, { useState } from "react";
import { OpsModalWithTabs, type OpsModalWithTabsTab } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const sampleTabs: OpsModalWithTabsTab[] = [
  {
    id: "var-s-blk",
    title: "Small",
    subtitle: "Black",
    colorHex: "#17191b",
    previewUrl: "/products/quilted-jacket.jpg",
    images: [
      { key: "main", label: "Main", url: "/products/quilted-jacket.jpg" },
      { key: "front", label: "Front", url: "/products/outerwear-rack.jpg" },
    ],
  },
  {
    id: "var-m-grn",
    title: "Medium",
    subtitle: "Forest Green",
    colorHex: "#1f5d42",
    previewUrl: "/products/outerwear-rack.jpg",
    images: [
      { key: "main", label: "Main", url: "/products/outerwear-rack.jpg" },
      { key: "front", label: "Front", url: "/products/quilted-jacket.jpg" },
    ],
  },
];

export default function OpsModalWithTabsExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Open Variant Photos</button>
      <OpsModalWithTabs
        open={open}
        onClose={() => setOpen(false)}
        title="Product photos"
        subtitle="Quilted Arctic Parka · 4 Variants"
        tabs={sampleTabs}
      />
    </div>
  );
}`,
    render: function RenderOpsModalWithTabs() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch OpsModalWithTabs
          </button>
          <OpsModalWithTabs
            open={open}
            onClose={() => setOpen(false)}
            title="Product photos"
            subtitle="Quilted Arctic Parka · 4 Variants"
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
      { name: "title / subtitle", type: "ReactNode", required: false, default: "'Product Variant & Packaging Inspector'", description: "Modal title headline and optional subtitle." },
      { name: "selectedVariantId / onVariantChange", type: "string | number / (variant) => void", required: false, description: "Controlled active variant ID and change handler." },
      { name: "initialVariantId", type: "string | number", required: false, description: "Pre-fills color, size, and packaging to match this variant on open." },
      { name: "maxWidth / fullWidth", type: "OpsModalMaxWidth / boolean", required: false, default: "'lg' / true", description: "Modal container dimensions and responsiveness." },
    ],
    code: `import React, { useState } from "react";
import { OpsProductVariantModal, type OpsProductVariantItem } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsProductVariantModalExample() {
  const [open, setOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<OpsProductVariantItem | undefined>();

  return (
    <div>
      <button onClick={() => setOpen(true)}>
        Open Variant & Packaging Inspector (144 Combinations)
      </button>

      <OpsProductVariantModal
        open={open}
        onClose={() => setOpen(false)}
        title="Thermal Shell Heavyweight Parka"
        variants={sampleLargeProductVariants}
        initialVariantId="var-olv-m-1"
        onVariantChange={(variant) => {
          setSelectedVariant(variant);
          console.log("Selected variant:", variant.sku);
        }}
      />
    </div>
  );
}`,
    render: function RenderOpsProductVariantModal() {
      const [open, setOpen] = useState(false);
      const [activeVariant, setActiveVariant] = useState<OpsProductVariantItem | undefined>();

      return (
        <div style={{ padding: "16px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <button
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
            </button>
            {activeVariant && (
              <span style={{ fontSize: "13px", color: "#475569" }}>
                Active selection: <strong>{activeVariant.sku}</strong> ({activeVariant.colorLabel} · {activeVariant.sizeLabel} · {activeVariant.packageType})
              </span>
            )}
          </div>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            Accommodates 50–100+ sizes, colors, and package quantities with searchable dropdowns, color swatches, quick SKU search, and high-res photo gallery without horizontal tab clutter.
          </p>
          <OpsProductVariantModal
            open={open}
            onClose={() => setOpen(false)}
            title="Thermal Shell Heavyweight Parka"
            subtitle="Variant & Packaging Photo Inspector · 144 Combinations"
            variants={sampleLargeProductVariants}
            initialVariantId="var-olv-m-1"
            onVariantChange={(variant) => setActiveVariant(variant)}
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

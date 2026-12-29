import { useState } from "react";
import { OpsModal, OpsModalWithTabs, OpsPressable } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { sampleProductVariantTabs } from "../Dialog/data";
import { sampleProductImageGalleryLabels } from "../Products/data";
import { makeMcpGuide } from "../mcpGuides";
import { propDrivenComponentCode } from "../propDrivenComponentCode";
import { primitivesComponents } from "../Primitives";
import { toastComponents } from "../Toast";

const opsModalComponent: ComponentDoc = {
  id: "ops-modal",
  name: "OpsModal",
  category: "UIPrimitives",
  description: "Plain composable modal with a close control, optional tabs, and scrollable content. No action buttons are shown by default.",
  tags: ["Modal", "Dialog", "Tabs", "Overlay"],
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
};

const opsModalWithTabsComponent: ComponentDoc = {
  id: "ops-modal-with-tabs",
  name: "OpsModalWithTabs",
  category: "UIPrimitives",
  description: "Reusable tabbed modal shared by Products, Packages, and other modules — scrollable tabs, preview thumbnails, high-resolution media stage, prev/next controls, and interactive filmstrip.",
  tags: ["Modal", "Dialog", "Tabs", "Gallery", "Shared"],
  props: [
    { name: "open", type: "boolean", required: true, description: "Whether modal is visible." },
    { name: "onClose", type: "() => void", required: true, description: "Dismiss callback for backdrop, escape, or close button." },
    { name: "labels", type: "OpsModalWithTabsLabels", required: true, description: "All visible image labels, modal controls, alt text, image counts, and accessible names." },
    { name: "title / subtitle", type: "ReactNode", required: false, description: "Optional modal heading." },
    { name: "tabs", type: "OpsModalWithTabsTab[]", required: true, description: "List of tabs with title, subtitle, color dot, preview thumbnail, images, or custom content." },
    { name: "activeTabId / onTabChange", type: "string | number / (id) => void", required: false, description: "Controlled active tab ID and change handler." },
    { name: "activeImageIndex / onImageIndexChange", type: "number / (index) => void", required: false, description: "Controlled active image index within the selected tab." },
  ],
  dataPreview: {
    open: true,
    title: "Product photos",
    subtitle: "Quilted Arctic Parka · 4 Variants",
    labels: sampleProductImageGalleryLabels,
    tabs: sampleProductVariantTabs,
  },
  code: propDrivenComponentCode("OpsModalWithTabs"),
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
};

export const uiPrimitivesComponents: ComponentDoc[] = [
  opsModalComponent,
  opsModalWithTabsComponent,
  ...toastComponents.map((component) => ({ ...component, category: "UIPrimitives" })),
  ...primitivesComponents
    .filter((component) => component.id !== "storefront-pressable")
    .map((component) => ({ ...component, category: "UIPrimitives" })),
];

export const uiPrimitivesCategory: FeatureGroup = {
  id: "UIPrimitives",
  name: "UI Primitives & Feedback",
  icon: "cube",
  badge: `${uiPrimitivesComponents.length} Cards`,
  description: "Core UI building blocks shared across modules: OpsModal, OpsModalWithTabs, Toast notifications, and semantic OpsText typography.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "ui-primitives",
    "opscards-ui-primitives",
    "UI Primitives & Feedback unifies the shared foundational UI atoms for OpsCards — OpsModal, OpsModalWithTabs, ToastContainer notifications, and OpsText typography scale. Connect AI to just this module (--scope ui-primitives) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: uiPrimitivesComponents,
};

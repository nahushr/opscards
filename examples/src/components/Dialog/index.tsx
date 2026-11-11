import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsModal,
  OpsConfirmDialog,
} from "@simplishelf/opscards";
import { sampleDialogConfig } from "./data";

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
];

export const dialogCategory: FeatureGroup = {
  id: "Dialog",
  name: "Dialogs & Modals",
  icon: "dialog",
  badge: `${dialogComponents.length} Cards`,
  description: "A composable modal and reusable delete confirmations.",
  components: dialogComponents,
};

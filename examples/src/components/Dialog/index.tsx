import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsModalDialog,
  OpsModal,
  OpsModalButton,
  OpsConfirmDialog,
} from "@simplishelf/opscards";
import { sampleDialogConfig } from "./data";

export const dialogComponents: ComponentDoc[] = [
  {
    id: "ops-modal-dialog",
    name: "OpsModalDialog",
    category: "Dialog",
    description: "Standard operations modal dialog wrapper featuring title header, close icon, scrollable body area, and primary/cancel action buttons.",
    tags: ["Modal", "Dialog", "Actions"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Whether the dialog is visible." },
      { name: "onClose", type: "() => void", required: true, description: "Close event callback." },
      { name: "title", type: "string", required: true, description: "Dialog title." },
      { name: "children", type: "ReactNode", required: true, description: "Body contents." },
    ],
    code: `import React, { useState } from "react";
import { OpsModalDialog } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsModalDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        style={{ padding: "10px 18px", borderRadius: "8px", backgroundColor: "#0284c7", color: "#fff", border: "none", cursor: "pointer" }}
        onClick={() => setOpen(true)}
      >
        Open Operations Dialog
      </button>

      <OpsModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Adjust Inventory Allocation"
      >
        <div style={{ padding: "16px 0" }}>
          <p>Select destination warehouse hub to reallocate 50 units of Thermal Shell Parkas.</p>
        </div>
      </OpsModalDialog>
    </div>
  );
}`,
    render: function RenderOpsModalDialog() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Operations Dialog
          </button>
          <OpsModalDialog
            open={open}
            onClose={() => setOpen(false)}
            title="Adjust Inventory Allocation"
          >
            <div style={{ padding: "16px 0", color: "#334155" }}>
              <p style={{ margin: 0 }}>Select destination warehouse hub to reallocate 50 units of Thermal Shell Parkas.</p>
            </div>
          </OpsModalDialog>
        </div>
      );
    },
  },
  {
    id: "ops-confirm-dialog",
    name: "OpsConfirmDialog",
    category: "Dialog",
    description: "Destructive or critical action confirmation dialog with warning icon, customizable confirm/cancel labels, and async pending state.",
    tags: ["Confirm", "Warning", "Critical Action"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Visibility state." },
      { name: "title", type: "string", required: true, description: "Dialog title headline." },
      { name: "content", type: "ReactNode", required: true, description: "Confirmation explanation message." },
      { name: "confirmLabel", type: "string", required: false, default: "'Confirm'", description: "Submit button text." },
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
        content="This will void tracking #FX-9918230912 and notify the carrier. This cannot be undone."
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
            content={sampleDialogConfig.content}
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
    description: "Low-level modal surface component supporting custom transition animations, backdrop blur, and escape key dismissal.",
    tags: ["Modal", "Primitive", "Backdrop"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Whether modal is visible." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback." },
      { name: "children", type: "ReactNode", required: true, description: "Modal body." },
    ],
    code: `import React, { useState } from "react";
import { OpsModal } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(true)}>Open Modal</button>
      <OpsModal open={open} onClose={() => setOpen(false)}>
        <div style={{ padding: 24, background: "#fff", borderRadius: 12 }}>
          <h3>Custom Modal Container</h3>
          <p>Full control over layout and styling.</p>
        </div>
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
          <OpsModal open={open} onClose={() => setOpen(false)}>
            <div style={{ padding: 24, background: "#fff", borderRadius: 12, minWidth: 320 }}>
              <h3 style={{ margin: "0 0 8px" }}>Custom Modal Container</h3>
              <p style={{ margin: "0 0 16px", color: "#64748b" }}>Full control over layout and styling.</p>
              <button
                type="button"
                className="sandbox-btn"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
          </OpsModal>
        </div>
      );
    },
  },
  {
    id: "ops-modal-button",
    name: "OpsModalButton",
    category: "Dialog",
    description: "Action button styled specifically for dialog footer button rows (contained primary, outlined cancel, text dismiss).",
    tags: ["Button", "Dialog Footer", "Actions"],
    props: [
      { name: "label", type: "string", required: true, description: "Button label." },
      { name: "variant", type: "'primary' | 'secondary' | 'danger'", required: false, default: "'primary'", description: "Color style." },
      { name: "onClick", type: "() => void", required: true, description: "Click handler." },
    ],
    code: `import React from "react";
import { OpsModalButton } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsModalButtonExample() {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <OpsModalButton label="Save Changes" variant="primary" onClick={() => alert("Saved")} />
      <OpsModalButton label="Cancel" variant="secondary" onClick={() => alert("Cancelled")} />
      <OpsModalButton label="Delete" variant="danger" onClick={() => alert("Deleted")} />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <OpsModalButton label="Save Changes" variant="primary" onClick={() => alert("Saved")} />
        <OpsModalButton label="Cancel" variant="secondary" onClick={() => alert("Cancelled")} />
        <OpsModalButton label="Delete" variant="danger" onClick={() => alert("Deleted")} />
      </div>
    ),
  },
];

export const dialogCategory: FeatureGroup = {
  id: "Dialog",
  name: "Dialogs & Modals",
  icon: "dialog",
  badge: "4 Cards",
  description: "Modal dialogs, delete confirmations, custom backdrop surfaces, and standardized action button groups.",
  components: dialogComponents,
};

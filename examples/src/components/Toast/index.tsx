import React from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { ToastContainer, toast, ToastItem } from "@simplishelf/opscards";

export const toastComponents: ComponentDoc[] = [
  {
    id: "toast-container",
    name: "ToastContainer",
    category: "Toast",
    description: "Global floating notification host mounting portals for success, error, warning, and info alerts across operations workflows.",
    tags: ["Notification", "Alert", "Portal"],
    props: [
      { name: "position", type: "'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'", required: false, default: "'top-right'", description: "Screen anchor position." },
      { name: "autoClose", type: "number | false", required: false, default: "5000", description: "Auto dismiss duration in milliseconds." },
      { name: "theme", type: "'colored' | 'light' | 'dark'", required: false, default: "'colored'", description: "Visual appearance theme." },
      { name: "limit", type: "number", required: false, description: "Maximum concurrent active toasts." },
    ],
    code: `import React from "react";
import { ToastContainer, toast } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ToastContainerExample() {
  return (
    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
      <button
        type="button"
        onClick={() => toast.success("Purchase order #PO-9402 successfully approved.")}
        style={{ padding: "8px 14px", borderRadius: "6px", background: "#10b981", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
      >
        Trigger Success Toast
      </button>
      <button
        type="button"
        onClick={() => toast.error("Carrier rate lookup failed: API timeout.")}
        style={{ padding: "8px 14px", borderRadius: "6px", background: "#ef4444", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
      >
        Trigger Error Toast
      </button>
      <button
        type="button"
        onClick={() => toast.info("Syncing 1,420 warehouse SKU inventory levels...")}
        style={{ padding: "8px 14px", borderRadius: "6px", background: "#3b82f6", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
      >
        Trigger Info Toast
      </button>
      <ToastContainer position="top-right" autoClose={4000} />
    </div>
  );
}`,
    render: function RenderToastContainer() {
      return (
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => toast.success("Purchase order #PO-9402 successfully approved.")}
            style={{ padding: "8px 14px", borderRadius: "6px", background: "#10b981", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
          >
            Trigger Success Toast
          </button>
          <button
            type="button"
            onClick={() => toast.error("Carrier rate lookup failed: API timeout.")}
            style={{ padding: "8px 14px", borderRadius: "6px", background: "#ef4444", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
          >
            Trigger Error Toast
          </button>
          <button
            type="button"
            onClick={() => toast.info("Syncing 1,420 warehouse SKU inventory levels...")}
            style={{ padding: "8px 14px", borderRadius: "6px", background: "#3b82f6", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600 }}
          >
            Trigger Info Toast
          </button>
          <ToastContainer position="top-right" autoClose={4000} />
        </div>
      );
    },
  },
  {
    id: "toast-item",
    name: "ToastItem",
    category: "Toast",
    description: "Rendered notification banner element with status color badges, message body, dismiss trigger, and countdown progress indicators.",
    tags: ["Banner", "Alert Element", "Progress Bar"],
    props: [
      { name: "toast", type: "ToastRecord", required: true, description: "Active toast state record containing message, type, and options." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss action handler." },
    ],
    code: `import React from "react";
import { ToastItem } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ToastItemExample() {
  return (
    <div style={{ maxWidth: "400px" }}>
      <ToastItem
        toast={{
          id: "preview-toast-1",
          message: "Inventory allocation updated for 12 order packages.",
          type: "success",
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          theme: "colored",
          createdAt: Date.now(),
        }}
        onClose={() => {}}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: "420px" }}>
        <ToastItem
          toast={{
            id: "preview-toast-1",
            message: "Inventory allocation updated for 12 order packages.",
            type: "success",
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            theme: "colored",
            createdAt: Date.now(),
          }}
          onClose={() => {}}
        />
      </div>
    ),
  },
];

export const toastCategory: FeatureGroup = {
  id: "toast",
  name: "Toast",
  badge: "Notifications",
  icon: "🔔",
  description: "Global toast alert system with reactive triggers, animated dismiss timers, multiple screen positions, and operations-styled color schemes.",
  components: toastComponents,
};


import React from "react";
import { AppButton } from "@simplishelf/polyform/mui";
import { ToastContainer, toast } from "@simplishelf/opscards";
import type { ToastPosition } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";

const positions: Array<{ position: ToastPosition; label: string }> = [
  { position: "top-right", label: "Top right" },
  { position: "top-left", label: "Top left" },
  { position: "bottom-right", label: "Bottom right" },
  { position: "bottom-left", label: "Bottom left" },
];

const toastCloseButtonAriaLabel = "Close notification";

const toastExamples = {
  success: "Purchase order #PO-9402 was approved.",
  error: "Carrier rate lookup failed: API timeout.",
  info: "Syncing 1,420 warehouse SKU inventory levels.",
  warning: "Only 3 units remain in the Newark warehouse.",
};

type ToastDemoType = keyof typeof toastExamples;

const toastTypes: Array<{ type: ToastDemoType; label: string }> = [
  { type: "success", label: "Success" },
  { type: "error", label: "Error" },
  { type: "info", label: "Info" },
  { type: "warning", label: "Warning" },
];

const showToast = (type: ToastDemoType, position: ToastPosition): void => {
  toast[type](toastExamples[type], { position });
};

const ToastPositionDemo = (): React.JSX.Element => (
  <>
    <div style={{ width: "100%", maxWidth: 920, margin: "0 auto", padding: "clamp(16px, 3vw, 24px)", background: "#fff", border: "1px solid #e3ebe2", borderRadius: 18, boxShadow: "0 12px 30px rgba(25, 36, 28, 0.06)" }}>
      <p style={{ margin: "0 0 14px", color: "#64748b", fontSize: 14 }}>
        Choose a corner, then preview each notification type individually.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 12, maxWidth: 680 }}>
        {positions.map(({ position, label }) => (
          <section
            key={position}
            style={{ padding: 14, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 14 }}
          >
            <h4 style={{ margin: "0 0 10px", color: "#334155", fontSize: 13, fontWeight: 800 }}>{label}</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
              {toastTypes.map(({ type, label: typeLabel }) => (
                <AppButton
                  key={type}
                  color={type}
                  variant="outlined"
                  size="small"
                  onClick={() => showToast(type, position)}
                >
                  {typeLabel}
                </AppButton>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
    {positions.map(({ position }) => (
      <ToastContainer key={position} position={position} closeButtonAriaLabel={toastCloseButtonAriaLabel} autoClose={4500} limit={4} newestOnTop />
    ))}
  </>
);

export const toastComponents: ComponentDoc[] = [
  {
    id: "toast-container",
    name: "ToastContainer",
    category: "Toast",
    description: "Global floating notification host for success, error, warning, and info alerts with configurable screen-corner placement.",
    tags: ["Notification", "Alert", "Portal"],
    props: [
      { name: "closeButtonAriaLabel", type: "string", required: true, description: "Accessible name for each toast close control." },
      { name: "position", type: "'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'", required: false, default: "'top-right'", description: "Screen anchor position." },
      { name: "autoClose", type: "number | false", required: false, default: "5000", description: "Auto dismiss duration in milliseconds." },
      { name: "theme", type: "'colored' | 'light' | 'dark'", required: false, default: "'colored'", description: "Visual appearance theme." },
      { name: "limit", type: "number", required: false, description: "Maximum concurrent active toasts." },
    ],
    code: `import React from "react";
import { AppButton } from "@simplishelf/polyform/mui";
import { ToastContainer, toast } from "@simplishelf/opscards";
import type { ToastPosition } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const positions: Array<{ position: ToastPosition; label: string }> = [
  { position: "top-right", label: "Top right" },
  { position: "top-left", label: "Top left" },
  { position: "bottom-right", label: "Bottom right" },
  { position: "bottom-left", label: "Bottom left" },
];

const toastCloseButtonAriaLabel = "Close notification";
const toastExamples = ${JSON.stringify(toastExamples, null, 2)};
type ToastDemoType = keyof typeof toastExamples;
const toastTypes: Array<{ type: ToastDemoType; label: string }> = [
  { type: "success", label: "Success" },
  { type: "error", label: "Error" },
  { type: "info", label: "Info" },
  { type: "warning", label: "Warning" },
];

function showToast(type: ToastDemoType, position: ToastPosition): void {
  toast[type](toastExamples[type], { position });
}

export default function ToastContainerExample() {
  return (
    <>
      <div style={{ width: "100%", maxWidth: 920, margin: "0 auto", padding: "clamp(16px, 3vw, 24px)", background: "#fff", border: "1px solid #e3ebe2", borderRadius: 18, boxShadow: "0 12px 30px rgba(25, 36, 28, 0.06)" }}>
        <p style={{ margin: "0 0 14px", color: "#64748b", fontSize: 14 }}>
          Choose a corner, then preview each notification type individually.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 12, maxWidth: 680 }}>
          {positions.map(({ position, label }) => (
            <section
              key={position}
              style={{ padding: 14, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 14 }}
            >
              <h4 style={{ margin: "0 0 10px", color: "#334155", fontSize: 13, fontWeight: 800 }}>{label}</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                {toastTypes.map(({ type, label: typeLabel }) => (
                  <AppButton
                    key={type}
                    color={type}
                    variant="outlined"
                    size="small"
                    onClick={() => showToast(type, position)}
                  >
                    {typeLabel}
                  </AppButton>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      {positions.map(({ position }) => (
        <ToastContainer key={position} position={position} closeButtonAriaLabel={toastCloseButtonAriaLabel} autoClose={4500} limit={4} newestOnTop />
      ))}
    </>
  );
}`,
    render: () => <ToastPositionDemo />,
  },
];

export const toastCategory: FeatureGroup = {
  id: "toast",
  name: "Toast",
  badge: "Notifications",
  icon: "bell",
  description: "Global toast alert system with reactive triggers, animated dismiss timers, multiple screen positions, and operations-styled color schemes.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "toast",
    "opscards-toast",
    "Toast contains the shared notification component and its supported positions, themes, and queue behavior. Connect AI to Toast metadata only (--scope toast) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: toastComponents,
};

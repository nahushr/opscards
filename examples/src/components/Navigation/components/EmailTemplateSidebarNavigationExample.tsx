import { useMemo, useState } from "react";
import { EmailTemplateSidebarNavigation } from "@simplishelf/opscards";
import { emailTemplatePreviews, emailTemplateSidebarData } from "../data/emailtemplatesidebarnavigation-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function EmailTemplateSidebarNavigationExample(): JSX.Element {
  const [selectedId, setSelectedId] = useState("order_receipt");

  const selectedEntry = useMemo(() => {
    for (const group of emailTemplateSidebarData.groups) {
      const template = group.templates.find((item) => item.id === selectedId);
      if (template) {
        return { group: group.label, template };
      }
    }
    return null;
  }, [selectedId]);

  const preview = emailTemplatePreviews[selectedId] ?? {
    subject: `${selectedEntry?.template.label ?? "Template"} · {{order_number}}`,
    preview: `Automated notification for "${selectedEntry?.template.label ?? selectedId}" sent from OpsCards Operations with live order and shipment context.`,
    variables: ["{{recipient_name}}", "{{order_number}}", "{{tracking_url}}"],
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(240px, 280px) minmax(0, 1fr)",
        gap: 16,
        alignItems: "stretch",
        width: "100%",
      }}
    >
      <EmailTemplateSidebarNavigation
        data={emailTemplateSidebarData}
        labels={{ title: "Template library", navigation: "Email and receipt templates", empty: "No templates configured." }}
        selectedId={selectedId}
        maxHeight={420}
        onSelect={(id) => {
          setSelectedId(id);
          logToShowcaseConsole(`[EmailTemplateSidebarNavigation] selected ${id}`);
        }}
      />

      <section
        aria-label="Template preview"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          padding: 20,
          border: "1px solid #dce7df",
          borderRadius: 14,
          background: "#fff",
          minWidth: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", borderBottom: "1px solid #eaf1ec", paddingBottom: 12 }}>
          <div>
            <div style={{ fontSize: "0.74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#087d70" }}>
              {selectedEntry?.group ?? "Template"}
            </div>
            <h3 style={{ margin: "4px 0 0", fontSize: "1.05rem", fontWeight: 700, color: "#192b31" }}>
              {selectedEntry?.template.label ?? selectedId}
            </h3>
          </div>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: "1px solid #cce6da",
              background: "#eaf7f1",
              color: "#087d70",
              fontSize: "0.75rem",
              fontWeight: 700,
            }}
          >
            {selectedId}
          </span>
        </div>

        <div style={{ display: "grid", gap: 6 }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#5f746b" }}>SUBJECT</span>
          <div style={{ padding: "10px 12px", borderRadius: 9, border: "1px solid #dce7df", background: "#f7fbf8", color: "#192b31", fontWeight: 600, fontSize: "0.88rem" }}>
            {preview.subject}
          </div>
        </div>

        <div style={{ display: "grid", gap: 6, flex: 1 }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#5f746b" }}>BODY PREVIEW</span>
          <div style={{ padding: 14, borderRadius: 10, border: "1px solid #dce7df", background: "#fcfefd", color: "#2d423b", fontSize: "0.9rem", lineHeight: 1.6 }}>
            {preview.preview}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", paddingTop: 6 }}>
          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#5f746b" }}>VARIABLES:</span>
          {preview.variables.map((token) => (
            <code
              key={token}
              style={{
                padding: "3px 8px",
                borderRadius: 6,
                border: "1px solid #cce6da",
                background: "#eaf7f1",
                color: "#087d70",
                fontSize: "0.76rem",
                fontWeight: 600,
              }}
            >
              {token}
            </code>
          ))}
        </div>
      </section>
    </div>
  );
}

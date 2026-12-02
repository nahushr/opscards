import type { ComponentDoc } from "../../../types";

export const gridAuditCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-audit-cell",
  name: "GridAuditCell",
  description: "Audit card or cell displaying actor identity and localized UTC timestamp for created or modified records.",
  tags: ["Audit", "Created By", "Updated By", "Date Time", "Card", "Grid Cells"],
  props: [
    { name: "actor", type: "GridAuditActor | string", required: false, description: "Name, email, and optional avatar for the audited actor." },
    { name: "timestamp / formattedTimestamp", type: "string | number | Date / string", required: false, description: "Timestamp formatted with locale and timezone or explicit display override." },
    { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps the cell in a standalone OpsCards card surface." },
    { name: "locale / timeZone / emptyText", type: "string", required: false, description: "Formatting locale ('en-US'), IANA timezone ('UTC'), and missing-value fallback." },
  ],
};

import { GridAuditCell } from "@simplishelf/opscards";
import { sampleGridAudit } from "../data";

export default function GridAuditCellExample() {
  return (
    <div style={{ width: "min(100%, 560px)" }}>
      <GridAuditCell actor={sampleGridAudit.actor} timestamp={sampleGridAudit.timestamp} card />
    </div>
  );
}

import { GridSessionTelemetryCell } from "@simplishelf/opscards";
import { gridSessionTelemetryCellItems } from "../data";

export default function GridSessionTelemetryCellExample() {
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 540 }}>
      {gridSessionTelemetryCellItems.map(({ id, ...props }) => (
        <div key={id} style={{ padding: "8px 16px", borderRadius: 12, border: "1px solid #d5e2dd", background: "#fff" }}>
          <GridSessionTelemetryCell {...props} />
        </div>
      ))}
    </div>
  );
}

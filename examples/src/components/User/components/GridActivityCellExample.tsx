import { GridActivityCell } from "@simplishelf/opscards";
import { gridActivityCellItems } from "../data";

export default function GridActivityCellExample() {
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 540 }}>
      {gridActivityCellItems.map(({ id, ...props }) => (
        <div key={id} style={{ padding: "8px 16px", borderRadius: 12, border: "1px solid #d5e2dd", background: "#fff" }}>
          <GridActivityCell {...props} />
        </div>
      ))}
    </div>
  );
}

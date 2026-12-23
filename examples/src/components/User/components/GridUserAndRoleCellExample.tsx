import { GridUserAndRoleCell } from "@simplishelf/opscards";
import { gridUserAndRoleCellItems } from "../data";

export default function GridUserAndRoleCellExample() {
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 460 }}>
      {gridUserAndRoleCellItems.map(({ id, ...props }) => (
        <div key={id} style={{ padding: 16, borderRadius: 12, border: "1px solid #d5e2dd", background: "#fff" }}>
          <GridUserAndRoleCell {...props} />
        </div>
      ))}
    </div>
  );
}

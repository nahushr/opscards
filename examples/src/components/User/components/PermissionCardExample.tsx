import { PermissionCard } from "@simplishelf/opscards";
import { samplePermissions } from "../data";

export default function PermissionCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <PermissionCard permissions={samplePermissions} />
    </div>
  );
}
